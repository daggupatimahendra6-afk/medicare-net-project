using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.IO;

namespace MedicareIntelligence.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OnboardingController : ControllerBase
{
    private readonly string _dataFile = Path.Combine(Directory.GetCurrentDirectory(), "Data", "mock_onboarding_data.json");

    public OnboardingController()
    {
        // Ensure mock data file exists
        if (!System.IO.File.Exists(_dataFile))
        {
            Directory.CreateDirectory(Path.GetDirectoryName(_dataFile));
            System.IO.File.WriteAllText(_dataFile, "{\"Users\":[], \"Payments\":[]}");
        }
    }

    private class MockDb
    {
        public List<RegistrationDto> Users { get; set; } = new();
        public List<PaymentDto> Payments { get; set; } = new();
    }

    private MockDb ReadDb()
    {
        var json = System.IO.File.ReadAllText(_dataFile);
        return JsonSerializer.Deserialize<MockDb>(json) ?? new MockDb();
    }

    private void WriteDb(MockDb db)
    {
        var json = JsonSerializer.Serialize(db, new JsonSerializerOptions { WriteIndented = true });
        System.IO.File.WriteAllText(_dataFile, json);
    }

    // ── 1. Register User ──────────────────────────────────────────────
    [HttpPost("register")]
    public IActionResult Register([FromBody] RegistrationRequest req)
    {
        var db = ReadDb();
        var newUser = new RegistrationDto
        {
            UserId = Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
            Name = req.Name,
            Username = req.Username,
            Password = req.Password,
            Email = req.Email,
            Phone = req.Phone,
            Address = req.Address,
            Dob = req.Dob,
            Gender = req.Gender,
            CityState = req.CityState,
            Pincode = req.Pincode,
            EmergencyContact = req.EmergencyContact,
            BloodGroup = req.BloodGroup,
            MedicalHistory = req.MedicalHistory,
            RegistrationDate = DateTime.UtcNow
        };

        db.Users.Add(newUser);
        WriteDb(db);

        return Ok(new { success = true, userId = newUser.UserId });
    }

    // ── 2. Create Payment ──────────────────────────────────────────────
    [HttpPost("pay")]
    public IActionResult Pay([FromBody] PaymentRequest req)
    {
        var db = ReadDb();
        var user = db.Users.FirstOrDefault(u => u.UserId == req.UserId);
        
        if (user == null)
            return NotFound(new { error = "User not found." });

        // Prevent duplicate payment for this user flow context
        if (db.Payments.Any(p => p.UserId == req.UserId && p.Status == "Success"))
            return BadRequest(new { error = "Payment already completed for this session." });

        var newPayment = new PaymentDto
        {
            PaymentId = "PAY" + DateTime.UtcNow.Ticks.ToString().Substring(8, 8),
            UserId = req.UserId,
            UserName = user.Name,
            Amount = req.Amount,
            PaymentMode = string.IsNullOrEmpty(req.PaymentMode) ? "UPI" : req.PaymentMode,
            Status = "Success", // Simulate success 
            PaymentDate = DateTime.UtcNow
        };

        db.Payments.Add(newPayment);
        WriteDb(db);

        return Ok(new { success = true, paymentId = newPayment.PaymentId });
    }

    // ── 3. Fetch Receipt ───────────────────────────────────────────────
    [HttpGet("receipt/{paymentId}")]
    public IActionResult GetReceipt(string paymentId)
    {
        var db = ReadDb();
        var payment = db.Payments.FirstOrDefault(p => p.PaymentId == paymentId);
        
        if (payment == null)
            return NotFound(new { error = "Receipt not found." });

        return Ok(payment);
    }

    // Models
    public class RegistrationRequest
    {
        public string Name { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Address { get; set; }
        public string Dob { get; set; }
        public string Gender { get; set; }
        public string CityState { get; set; }
        public string Pincode { get; set; }
        public string EmergencyContact { get; set; }
        public string BloodGroup { get; set; }
        public string MedicalHistory { get; set; }
    }

    public class PaymentRequest
    {
        public string UserId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMode { get; set; }
    }

    public class RegistrationDto
    {
        public string UserId { get; set; }
        public string Name { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Address { get; set; }
        public string Dob { get; set; }
        public string Gender { get; set; }
        public string CityState { get; set; }
        public string Pincode { get; set; }
        public string EmergencyContact { get; set; }
        public string BloodGroup { get; set; }
        public string MedicalHistory { get; set; }
        public DateTime RegistrationDate { get; set; }
    }

    public class PaymentDto
    {
        public string PaymentId { get; set; }
        public string UserId { get; set; }
        public string UserName { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMode { get; set; }
        public string Status { get; set; }
        public DateTime PaymentDate { get; set; }
    }
}
