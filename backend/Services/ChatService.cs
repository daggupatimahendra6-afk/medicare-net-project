using System.IdentityModel.Tokens.Jwt;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using MedicareIntelligence.Data;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Models;

namespace MedicareIntelligence.Services;

// ══════════════════════════════════════════════════════════════════
//  Chat Service  –  Comprehensive Medical AI (rule-based + optional OpenAI)
// ══════════════════════════════════════════════════════════════════
public record ChatRequest(string Message, int? UserId = null, string? SessionId = null, string? Role = null);
public record ChatResponse(string Reply, string SessionId, DateTime Timestamp, string? Category = null);

public class ChatService(AppDbContext db, IConfiguration config, IHttpClientFactory http)
{
    // ── Medicine Knowledge Base ───────────────────────────────────
    private static readonly Dictionary<string, string> MedInfo = new(StringComparer.OrdinalIgnoreCase)
    {
        ["paracetamol"] = "💊 **Paracetamol**\n• **Uses:** Fever, mild-to-moderate pain (headache, toothache, cold)\n• **Dosage:** 500–1000mg every 4–6 hrs (max 4g/day)\n• **Side effects:** Safe at recommended dose; overdose harms liver\n• **Instructions:** Take with water. Do not exceed dose.\n• **Storage:** Room temperature, away from moisture.\n\n⚠️ *Follow your doctor's prescription, not general guidelines.*",
        ["ibuprofen"]   = "💊 **Ibuprofen**\n• **Uses:** Pain, fever, inflammation (arthritis, muscle pain, headache)\n• **Dosage:** 200–400mg every 4–6 hrs after meals (max 1200mg/day OTC)\n• **Side effects:** Stomach upset, ulcers (long-term), kidney effects\n• **Instructions:** Always take after food. Avoid with blood thinners.\n\n⚠️ *Consult your doctor, especially if you have stomach issues.*",
        ["amoxicillin"] = "💊 **Amoxicillin**\n• **Uses:** Bacterial infections (throat, ear, urinary tract, chest)\n• **Dosage:** 250–500mg every 8 hrs (doctor-prescribed)\n• **Side effects:** Diarrhea, nausea, allergic rash\n• **Instructions:** Complete the FULL course even if you feel better.\n\n⚠️ *Prescription required. Do not use if allergic to penicillin.*",
        ["cetirizine"]  = "💊 **Cetirizine**\n• **Uses:** Allergies (hay fever, hives, runny nose, itching)\n• **Dosage:** 10mg once daily (adults)\n• **Side effects:** Drowsiness, dry mouth, headache\n• **Instructions:** Take at night if drowsy. Avoid alcohol.\n\n⚠️ *Avoid driving if you feel drowsy.*",
        ["pantoprazole"]= "💊 **Pantoprazole**\n• **Uses:** Acidity, GERD, peptic ulcers, heartburn\n• **Dosage:** 40mg once daily before breakfast\n• **Side effects:** Headache, diarrhea (usually mild)\n• **Instructions:** Swallow whole. Take 30–60 min before eating.\n\n⚠️ *Long-term use may affect magnesium/B12 levels.*",
        ["amlodipine"]  = "💊 **Amlodipine**\n• **Uses:** High blood pressure, angina\n• **Dosage:** 5–10mg once daily (as prescribed)\n• **Side effects:** Ankle swelling, flushing, palpitations\n• **Instructions:** Take at same time daily. Do NOT stop suddenly.\n\n⚠️ *Never stop blood pressure medication without doctor advice.*",
        ["metformin"]   = "💊 **Metformin**\n• **Uses:** Type 2 Diabetes control\n• **Dosage:** 500–2000mg/day with meals (doctor-prescribed)\n• **Side effects:** Nausea, diarrhea (improves over time)\n• **Instructions:** Take with food. Stay hydrated.\n\n⚠️ *Monitor blood sugar regularly. Report muscle pain to doctor.*",
        ["topiramate"]  = "💊 **Topiramate**\n• **Uses:** Migraine prevention, epilepsy\n• **Dosage:** 25–200mg/day in divided doses (as prescribed)\n• **Side effects:** Drowsiness, cognitive slowing, tingling\n• **Instructions:** Drink plenty of water. Do not stop suddenly.\n\n⚠️ *Taper under doctor supervision.*",
        ["salbutamol"]  = "💊 **Salbutamol (Albuterol)**\n• **Uses:** Asthma, bronchospasm, COPD\n• **Dosage:** 1–2 puffs every 4–6 hrs as needed (inhaler)\n• **Side effects:** Tremors, fast heartbeat, headache\n• **Instructions:** Shake inhaler, rinse mouth after use.\n\n⚠️ *Carry this rescue inhaler at all times.*",
        ["montelukast"]  = "💊 **Montelukast**\n• **Uses:** Asthma prevention, allergic rhinitis\n• **Dosage:** 10mg once daily in the evening\n• **Side effects:** Headache, mood changes (rare)\n• **Instructions:** Take regularly even when symptom-free.\n\n⚠️ *Report mood or behavior changes to your doctor.*",
    };

    // ── Symptom Knowledge Base ────────────────────────────────────
    private static readonly Dictionary<string, string> SymptomInfo = new(StringComparer.OrdinalIgnoreCase)
    {
        ["fever"]    = "🌡️ **Fever**\n• **Definition:** Temperature > 38°C / 100.4°F\n• **Causes:** Viral/bacterial infection, dehydration\n• **Home care:** Rest · Hydrate · Paracetamol · Light clothing\n• **See a doctor if:** > 39.5°C, lasts > 3 days, or with stiff neck/rash\n\n⚠️ *Not medical advice. Consult a doctor for persistent or high fever.*",
        ["headache"] = "🤕 **Headache**\n• **Types:** Tension · Migraine · Cluster · Sinus\n• **Causes:** Stress, dehydration, eye strain, poor posture\n• **Home care:** Rest in dark room · Hydrate · Paracetamol\n• **⚠️ Emergency:** Sudden severe 'thunderclap' headache, with vision changes or stiff neck\n\n⚠️ *A 'worst headache of your life' can be a medical emergency.*",
        ["cold"]     = "🤧 **Common Cold**\n• **Symptoms:** Runny nose, sore throat, mild fever, congestion\n• **Cause:** Rhinovirus — antibiotics do NOT help\n• **Home care:** Rest · Warm fluids · Steam · Honey-lemon · Paracetamol\n• **See doctor if:** High fever, difficulty breathing, symptoms > 10 days\n\n⚠️ *Antibiotics are not needed for a cold.*",
        ["cough"]    = "😷 **Cough**\n• **Dry cough:** Viral/allergic | **Wet cough:** Infection\n• **Causes:** Cold, flu, asthma, GERD, allergies, smoking\n• **Home care:** Honey-lemon tea · Steam · Stay hydrated\n• **See doctor if:** Blood in sputum, cough > 3 weeks, or breathing difficulty\n\n⚠️ *A persistent cough needs proper evaluation.*",
        ["stomach"]  = "🤢 **Stomach / Abdominal Pain**\n• **Causes:** Indigestion, gastritis, GERD, IBS, food poisoning\n• **Home care:** Bland diet · Avoid spicy food · Stay hydrated · Antacids\n• **See doctor if:** Severe pain, blood in stool, fever, or pain > 24 hrs\n\n⚠️ *Sudden severe abdominal pain can be an emergency.*",
        ["diabetes"] = "🍬 **Diabetes Tips**\n• **Warning signs:** Frequent urination, excessive thirst, fatigue, blurred vision\n• **Management:** Monitor blood sugar · Low-carb diet · Exercise · Medications\n• **Target HbA1c:** Usually < 7% (as per your doctor)\n\n⚠️ *Diabetes management is individualized — work with your doctor.*",
        ["back pain"]= "🦴 **Back Pain**\n• **Causes:** Muscle strain, poor posture, sedentary lifestyle\n• **Home care:** Warm/cold compress · Light stretching · Pain relievers\n• **Prevention:** Good posture · Core exercises · Lift correctly\n• **See doctor if:** Pain radiates to legs or with bladder/bowel issues\n\n⚠️ *Severe back pain with numbness needs immediate attention.*",
        ["anxiety"]  = "🧠 **Anxiety**\n• **Symptoms:** Excessive worry, rapid heartbeat, sweating, sleep issues\n• **Self-care:** Deep breathing · Exercise · Reduce caffeine · Mindfulness\n• **Seek help:** If anxiety affects daily life — therapy or medication may be needed\n\n⚠️ *Mental health is real health. A doctor or counselor can help.*",
        ["bp"]       = "❤️ **Blood Pressure**\n• **Normal:** < 120/80 mmHg | **High:** ≥ 130/80\n• **Risks:** Stroke, heart attack, kidney disease\n• **Lifestyle:** Reduce salt · Exercise · Reduce stress · Limit alcohol\n• **Emergency:** BP > 180/120 — go to hospital immediately\n\n⚠️ *Never stop BP medication without medical advice.*",
    };

    public async Task<ChatResponse> AskAsync(ChatRequest req)
    {
        var sessionId = req.SessionId ?? Guid.NewGuid().ToString("N")[..8];
        var msg       = req.Message.Trim();
        var msgL      = msg.ToLower();
        var userId    = req.UserId;

        // Persist user message
        if (userId.HasValue)
        {
            db.ChatMessages.Add(new ChatMessage { UserId = userId.Value, Role = "user", Message = msg, SessionId = sessionId });
            await db.SaveChangesAsync();
        }

        string reply; string category = "general";

        // ── EMERGENCY (highest priority) ──────────────────────────
        var emergKeywords = new[] { "chest pain", "heart attack", "stroke", "can't breathe", "cannot breathe", "suicidal", "suicide", "overdose", "unconscious", "seizure", "bleed heavily", "faint" };
        if (emergKeywords.Any(k => msgL.Contains(k)))
        {
            reply = "🚨 **EMERGENCY — Please act immediately!**\n\nCall **108** (India Emergency) or go to the nearest hospital ER now.\n\n❌ Do NOT wait or try home treatment.\n\n*This is an automated system — contact real emergency services immediately.*";
            category = "emergency";
            goto SaveAndReturn;
        }

        // ── GREETING ──────────────────────────────────────────────
        if (new[] { "hi", "hello", "hey", "hii", "good morning", "good afternoon", "good evening", "namaste", "namaskar" }.Any(k => msgL.Contains(k)))
        {
            var role = req.Role ?? "Patient";
            reply = role == "Doctor"
                ? "👋 Hello, Doctor! I'm your Medicare AI Assistant.\n\n**I can help with:**\n• 💊 Medicine info & dosages\n• 📋 Patient prescriptions\n• 📅 Appointment management\n\nWhat do you need today?"
                : role == "Admin"
                ? "👋 Hello, Admin! I'm your Medicare system assistant.\n\n**I can help with:**\n• 📊 System usage queries\n• 👥 User management guidance\n• 🔧 Configuration help"
                : "👋 **Hello! I'm your Medicare AI Medical Assistant.**\n\n**I can help you with:**\n• 🤒 Symptom information\n• 💊 Medicine explanations\n• 📋 Your prescription details\n• 🩺 When to see a doctor\n• 📅 Booking appointments\n\n*⚠️ I provide general health information — not a substitute for a real doctor.*";
            category = "greeting";
            goto SaveAndReturn;
        }

        // ── MY PRESCRIPTIONS ──────────────────────────────────────
        if (msgL.Contains("my prescription") || msgL.Contains("my medicine") || msgL.Contains("what am i taking") || msgL.Contains("last prescription") || msgL.Contains("my medication"))
        {
            category = "prescription";
            if (userId.HasValue)
            {
                var patient = await db.Patients.FirstOrDefaultAsync(p => p.UserId == userId.Value);
                if (patient != null)
                {
                    var rxList = await db.Prescriptions
                        .Include(p => p.Appointment).ThenInclude(a => a.Doctor)
                        .Where(p => p.Appointment.PatientId == patient.PatientId)
                        .OrderByDescending(p => p.CreatedAt).Take(3).ToListAsync();

                    reply = rxList.Any()
                        ? $"📋 **Your Recent Prescriptions:**\n\n{string.Join("\n\n", rxList.Select(rx => $"• **{rx.Medication}** — {rx.Dosage}, {rx.Frequency} for {rx.Duration}" + (rx.Instructions != null ? $"\n  📌 {rx.Instructions}" : "")))}\n\n💡 Ask me about any medicine (e.g. 'What is Pantoprazole?') for details.\n\n⚠️ *Always follow your doctor's instructions.*"
                        : "📋 No prescriptions found on your account yet. Visit our Prescriptions page or talk to your doctor.\n\n*⚠️ Please consult your doctor for any medications.*";
                }
                else reply = "📋 I couldn't find your patient profile. Please ensure your account is linked to a patient record.";
            }
            else reply = "🔐 Please log in to view your personal prescription information.";
            goto SaveAndReturn;
        }

        // ── MEDICINE LOOKUP ───────────────────────────────────────
        foreach (var kvp in MedInfo)
            if (msgL.Contains(kvp.Key.ToLower())) { reply = kvp.Value; category = "medicine"; goto SaveAndReturn; }

        // ── SYMPTOM LOOKUP ────────────────────────────────────────
        if (msgL.Contains("blood pressure") || msgL.Contains("hypertension") || msgL.Contains("high bp"))
            { reply = SymptomInfo["bp"]; category = "symptom"; goto SaveAndReturn; }

        foreach (var kvp in SymptomInfo)
            if (msgL.Contains(kvp.Key.ToLower())) { reply = kvp.Value; category = "symptom"; goto SaveAndReturn; }

        // ── DOCTORS ───────────────────────────────────────────────
        if (msgL.Contains("doctor") || msgL.Contains("specialist") || msgL.Contains("find doctor"))
        {
            var docs = await db.Doctors.Where(d => d.IsAvailable).Take(6).ToListAsync();
            reply    = docs.Any()
                ? $"🏥 **Available Doctors:**\n\n{string.Join("\n", docs.Select(d => $"• 👨‍⚕️ **Dr. {d.Name}** — {d.Specialization} (₹{d.ConsultantFee}/visit)"))}\n\n💡 Go to **Appointments** to book a consultation.\n\n⚠️ *Always consult a real doctor for diagnosis.*"
                : "👨‍⚕️ No doctors available right now. Please check back later.";
            category = "doctors"; goto SaveAndReturn;
        }

        // ── APPOINTMENT ───────────────────────────────────────────
        if (msgL.Contains("appointment") || msgL.Contains("book") || msgL.Contains("schedule") || msgL.Contains("consult"))
        {
            reply    = "📅 **Book an Appointment:**\n\n1️⃣ Go to **Appointments** in the sidebar\n2️⃣ Click **Book Appointment**\n3️⃣ Select your doctor and date/time\n4️⃣ Describe your symptoms and submit\n\n💡 Tell me which specialist you need and I'll show available doctors!";
            category = "appointment"; goto SaveAndReturn;
        }

        // ── DIET / WELLNESS ───────────────────────────────────────
        if (msgL.Contains("diet") || msgL.Contains("food") || msgL.Contains("nutrition") || msgL.Contains("weight"))
        {
            reply    = "🥗 **General Diet Tips:**\n\n• 🌾 Eat whole grains, fruits, and vegetables\n• 💧 Drink 8–10 glasses of water daily\n• 🚫 Limit sugar, salt, processed foods and alcohol\n• 🥩 Include lean proteins (legumes, fish, chicken)\n• 🏃 30 minutes of exercise 5 days a week\n\n*For medical diets (diabetes, heart disease), consult a dietitian.*\n\n⚠️ *Not personalized advice.*";
            category = "wellness"; goto SaveAndReturn;
        }

        // ── SLEEP ─────────────────────────────────────────────────
        if (msgL.Contains("sleep") || msgL.Contains("insomnia"))
        {
            reply    = "😴 **Sleep Health Tips:**\n\n• 🕙 7–9 hours per night consistently\n• 📵 No screens 1 hour before bed\n• ☕ Limit caffeine after 2 PM\n• 🌙 Keep bedroom cool, dark, and quiet\n• 🧘 Try breathing or meditation techniques\n\n*If sleep issues persist > 2 weeks, see a doctor.*\n\n⚠️ *Not medical advice.*";
            category = "wellness"; goto SaveAndReturn;
        }

        // ── SIDE EFFECTS ──────────────────────────────────────────
        if (msgL.Contains("side effect") || msgL.Contains("reaction"))
        {
            reply    = "⚠️ **Medication Side Effects:**\n\nAsk about a specific medicine for details (e.g. 'side effects of ibuprofen').\n\n**Serious reaction warning signs:**\n• Skin rash / hives / swelling\n• Difficulty breathing\n• Rapid heartbeat\n• Severe stomach pain\n\n🚨 *Stop the medicine and go to ER immediately for severe reactions.*";
            category = "medicine"; goto SaveAndReturn;
        }

        // ── THANKS ────────────────────────────────────────────────
        if (msgL.Contains("thank") || msgL.Contains("helpful"))
        {
            reply    = "😊 You're welcome! Stay healthy!\n\nI can also help with:\n• 💊 Medicine info\n• 🤒 Symptoms\n• 📋 Prescriptions\n• 📅 Appointments\n\n⚠️ *For any serious concern, see a real doctor.*";
            category = "general"; goto SaveAndReturn;
        }

        // ── WHO AM I ──────────────────────────────────────────────
        if (msgL.Contains("are you a doctor") || msgL.Contains("who are you") || msgL.Contains("what can you do"))
        {
            reply    = "🤖 **Medicare AI Assistant**\n\nI'm a medical information assistant — NOT a real doctor.\n\n**I can:** Provide medicine info, symptom guidance, prescription details, doctor listings & appointment help.\n\n**I cannot:** Diagnose diseases, prescribe medications, or replace real medical care.\n\n⚠️ *Always consult a qualified healthcare professional.*";
            category = "info"; goto SaveAndReturn;
        }

        // ── OpenAI (if configured) ────────────────────────────────
        var apiKey = config["OpenAI:ApiKey"];
        if (!string.IsNullOrWhiteSpace(apiKey) && apiKey != "YOUR_API_KEY")
        {
            try
            {
                var client = http.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
                var body = new { model = "gpt-3.5-turbo", messages = new[] { new { role = "system", content = "You are a safe medical information assistant for Medicare Intelligence hospital system. Be concise, friendly, and always end with a safety disclaimer. Never diagnose or prescribe." }, new { role = "user", content = req.Message } }, max_tokens = 300 };
                var res  = await client.PostAsync("https://api.openai.com/v1/chat/completions", new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json"));
                if (res.IsSuccessStatusCode)
                {
                    var json     = await JsonSerializer.DeserializeAsync<JsonDocument>(await res.Content.ReadAsStreamAsync());
                    var aiReply  = json?.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString();
                    if (!string.IsNullOrEmpty(aiReply)) { reply = aiReply; category = "ai"; goto SaveAndReturn; }
                }
            }
            catch { /* fallthrough */ }
        }

        // ── Default ───────────────────────────────────────────────
        reply = "🤔 I'm not sure about that.\n\n**Try asking me:**\n• 💊 'What is Paracetamol?'\n• 🤒 'Tell me about fever'\n• 📋 'Show my prescriptions'\n• 👨‍⚕️ 'Find a cardiologist'\n• 📅 'How to book an appointment'\n\n⚠️ *For serious medical concerns, please see a qualified doctor.*";
        category = "general";

    SaveAndReturn:
        if (userId.HasValue)
        {
            db.ChatMessages.Add(new ChatMessage { UserId = userId.Value, Role = "assistant", Message = reply, SessionId = sessionId });
            await db.SaveChangesAsync();
        }
        return new ChatResponse(reply, sessionId, DateTime.UtcNow, category);
    }
}
