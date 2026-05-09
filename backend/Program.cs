using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using MedicareIntelligence.Data;
using MedicareIntelligence.Middleware;
using MedicareIntelligence.Services;

var builder = WebApplication.CreateBuilder(args);

// ── Database (PostgreSQL) ──────────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── HTTP Client (for OpenAI) ───────────────────────────────────────
builder.Services.AddHttpClient();

// ── Services (DI) ─────────────────────────────────────────────────
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<DoctorService>();
builder.Services.AddScoped<AppointmentService>();
builder.Services.AddScoped<PrescriptionService>();
builder.Services.AddScoped<MedicalRecordService>();
builder.Services.AddScoped<PaymentService>();
builder.Services.AddScoped<ChatService>();

// ── JWT Authentication ─────────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key not configured.");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer           = true,
            ValidIssuer              = builder.Configuration["Jwt:Issuer"],
            ValidateAudience         = true,
            ValidAudience            = builder.Configuration["Jwt:Audience"],
            ValidateLifetime         = true,
            ClockSkew                = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// ── Swagger with JWT support ───────────────────────────────────────
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title       = "Medicare Intelligence API",
        Version     = "v1",
        Description = "Complete Hospital Management REST API — JWT authenticated, PostgreSQL backed."
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Enter: Bearer {your-token}"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            []
        }
    });
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath);
});

// ── CORS ───────────────────────────────────────────────────────────
builder.Services.AddCors(opt =>
    opt.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod()));

// ══════════════════════════════════════════════════════════════════
var app = builder.Build();
// ══════════════════════════════════════════════════════════════════

// ── Global error handling ──────────────────────────────────────────
app.UseMiddleware<ExceptionMiddleware>();

// ── Swagger UI ─────────────────────────────────────────────────────
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Medicare Intelligence v1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "Medicare Intelligence API";
});

// ── Serve Frontend Static Files (no .html extensions needed) ───────
// Serves everything in /frontend from the root URL
var frontendPath = Path.GetFullPath(
    Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend"));

if (Directory.Exists(frontendPath))
{
    // ── Serve JS, CSS, images and other assets (NOT .html files) ──────
    // HTML pages are served below via routing so .html never appears in URL
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(frontendPath),
        RequestPath  = "",
        ServeUnknownFileTypes = false,
    });
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// ── API Controllers ────────────────────────────────────────────────
app.MapControllers();

// ══════════════════════════════════════════════════════════════════
// CLEAN URLs — .html extensions are completely hidden from the browser
// ══════════════════════════════════════════════════════════════════

// Helper: serve an HTML file from the frontend directory
string HtmlFile(string name) => Path.Combine(frontendPath, name);

// ── Forward: clean URL → serves HTML file content directly ─────────
//   /              → index.html   (Welcome / Home page)
//   /home          → index.html
//   /login         → login.html   (Login & Register)
//   /register      → login.html
//   /dashboard     → app.html     (Dashboard)

app.MapGet("/",          () => Results.File(HtmlFile("index.html"), "text/html"));
app.MapGet("/home",      () => Results.File(HtmlFile("index.html"), "text/html"));
app.MapGet("/login",     () => Results.File(HtmlFile("login.html"), "text/html"));
app.MapGet("/register",  () => Results.File(HtmlFile("register.html"), "text/html"));
app.MapGet("/dashboard", () => Results.File(HtmlFile("app.html"),   "text/html"));
app.MapGet("/payment",   () => Results.File(HtmlFile("payment.html"), "text/html"));
app.MapGet("/receipt",   () => Results.File(HtmlFile("receipt.html"), "text/html"));

// ── Reverse: if anyone types .html → 301 redirect to clean URL ─────
//   /index.html    → /
//   /login.html    → /login
//   /app.html      → /dashboard
//   /home.html     → /

app.MapGet("/index.html",  ctx => { ctx.Response.Redirect("/",          permanent: true); return Task.CompletedTask; });
app.MapGet("/login.html",  ctx => { ctx.Response.Redirect("/login",     permanent: true); return Task.CompletedTask; });
app.MapGet("/register.html", ctx => { ctx.Response.Redirect("/register",  permanent: true); return Task.CompletedTask; });
app.MapGet("/payment.html", ctx => { ctx.Response.Redirect("/payment" + ctx.Request.QueryString, permanent: true); return Task.CompletedTask; });
app.MapGet("/receipt.html", ctx => { ctx.Response.Redirect("/receipt" + ctx.Request.QueryString, permanent: true); return Task.CompletedTask; });
app.MapGet("/app.html",    ctx => { ctx.Response.Redirect("/dashboard",  permanent: true); return Task.CompletedTask; });
app.MapGet("/home.html",   ctx => { ctx.Response.Redirect("/",          permanent: true); return Task.CompletedTask; });

// ── Auto-migrate on startup ────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db  = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var log = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        db.Database.Migrate();
        log.LogInformation("Database migration completed successfully.");
    }
    catch (Exception ex)
    {
        log.LogError(ex, "Database migration failed: {Message}", ex.Message);
    }
}

app.Run();
