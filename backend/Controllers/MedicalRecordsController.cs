using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Medical Records ───────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class MedicalRecordsController(MedicalRecordService svc) : ControllerBase
{
    /// <summary>Get all records for a patient</summary>
    [HttpGet("patient/{patientId:int}")]
    public async Task<IActionResult> GetByPatient(int patientId)
        => Ok(await svc.GetByPatientAsync(patientId));

    /// <summary>Get record by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var r = await svc.GetByIdAsync(id);
        return r is null ? NotFound(new { error = "Medical record not found." }) : Ok(r);
    }

    /// <summary>Create a medical record [Doctor, Admin]</summary>
    [HttpPost, Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Create([FromBody] CreateMedicalRecordRequest req)
    {
        var r = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = r.RecordId }, r);
    }

    /// <summary>Update a medical record [Doctor, Admin]</summary>
    [HttpPut("{id:int}"), Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMedicalRecordRequest req)
    {
        var r = await svc.UpdateAsync(id, req);
        return r is null ? NotFound(new { error = "Medical record not found." }) : Ok(r);
    }

    /// <summary>Delete a record [Admin]</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? NoContent() : NotFound(new { error = "Medical record not found." });
    }
}
