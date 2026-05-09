using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Dashboard ─────────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class DashboardController(DashboardService svc) : ControllerBase
{
    /// <summary>Get overall system statistics</summary>
    [HttpGet]
    public async Task<IActionResult> GetStats() => Ok(await svc.GetStatsAsync());
}
