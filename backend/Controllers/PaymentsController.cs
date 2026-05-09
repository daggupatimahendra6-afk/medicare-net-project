using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Payments ──────────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class PaymentsController(PaymentService svc) : ControllerBase
{
    /// <summary>Get all payments</summary>
    [HttpGet, Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll() => Ok(await svc.GetAllAsync());

    /// <summary>Get payment by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var p = await svc.GetByIdAsync(id);
        return p is null ? NotFound(new { error = "Payment not found." }) : Ok(p);
    }

    /// <summary>Get payment for a specific appointment</summary>
    [HttpGet("appointment/{appointmentId:int}")]
    public async Task<IActionResult> GetByAppointment(int appointmentId)
    {
        var p = await svc.GetByAppointmentAsync(appointmentId);
        return p is null ? NotFound(new { error = "No payment for this appointment." }) : Ok(p);
    }

    /// <summary>Process a payment</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePaymentRequest req)
    {
        try
        {
            var p = await svc.CreateAsync(req);
            return CreatedAtAction(nameof(Get), new { id = p.PaymentId }, p);
        }
        catch (Exception ex) { return BadRequest(new { error = ex.Message }); }
    }

    /// <summary>Update payment status [Admin]</summary>
    [HttpPatch("{id:int}/status"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdatePaymentStatusRequest req)
    {
        var p = await svc.UpdateStatusAsync(id, req);
        return p is null ? NotFound(new { error = "Payment not found." }) : Ok(p);
    }
}
