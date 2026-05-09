using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Prescriptions ─────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class PrescriptionsController(PrescriptionService svc) : ControllerBase
{
    /// <summary>Get all prescriptions for a patient</summary>
    [HttpGet("patient/{patientId:int}")]
    public async Task<IActionResult> GetByPatient(int patientId)
        => Ok(await svc.GetByPatientAsync(patientId));

    /// <summary>Get prescription by appointment</summary>
    [HttpGet("appointment/{appointmentId:int}")]
    public async Task<IActionResult> GetByAppointment(int appointmentId)
    {
        var p = await svc.GetByAppointmentAsync(appointmentId);
        return p is null ? NotFound(new { error = "No prescription for this appointment." }) : Ok(p);
    }

    /// <summary>Get prescription by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var p = await svc.GetByIdAsync(id);
        return p is null ? NotFound(new { error = "Prescription not found." }) : Ok(p);
    }

    /// <summary>Create a prescription [Doctor, Admin]</summary>
    [HttpPost, Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Create([FromBody] CreatePrescriptionRequest req)
    {
        var p = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = p.PrescriptionId }, p);
    }

    /// <summary>Update a prescription [Doctor, Admin]</summary>
    [HttpPut("{id:int}"), Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePrescriptionRequest req)
    {
        var p = await svc.UpdateAsync(id, req);
        return p is null ? NotFound(new { error = "Prescription not found." }) : Ok(p);
    }

    /// <summary>Delete a prescription [Admin]</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? NoContent() : NotFound(new { error = "Prescription not found." });
    }
}
