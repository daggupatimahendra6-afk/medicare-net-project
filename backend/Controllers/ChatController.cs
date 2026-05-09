using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MedicareIntelligence.Data;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ══════════════════════════════════════════════════════════════════
//  Chat Controller
// ══════════════════════════════════════════════════════════════════
[ApiController, Route("api/[controller]")]
public class ChatController(ChatService chat, AppDbContext db) : ControllerBase
{
    private int? CurrentUserId =>
        User.Identity?.IsAuthenticated == true
            ? int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)
            : null;

    private string? CurrentRole =>
        User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue(ClaimTypes.Role)
            : null;

    /// <summary>Send a message to the AI medical assistant</summary>
    [HttpPost("ask")]
    public async Task<IActionResult> Ask([FromBody] ChatRequest req)
    {
        var enriched = req with { UserId = req.UserId ?? CurrentUserId, Role = req.Role ?? CurrentRole };
        return Ok(await chat.AskAsync(enriched));
    }

    /// <summary>Get chat history for the logged-in user</summary>
    [HttpGet("history"), Authorize]
    public async Task<IActionResult> GetHistory([FromQuery] string? sessionId = null, [FromQuery] int limit = 50)
    {
        var uid = CurrentUserId;
        if (uid == null) return Unauthorized();

        var query = db.ChatMessages
            .Where(m => m.UserId == uid.Value)
            .AsQueryable();

        if (!string.IsNullOrEmpty(sessionId))
            query = query.Where(m => m.SessionId == sessionId);

        var messages = await query
            .OrderByDescending(m => m.Timestamp)
            .Take(limit)
            .OrderBy(m => m.Timestamp)
            .Select(m => new { m.MessageId, m.Role, m.Message, m.SessionId, m.Timestamp })
            .ToListAsync();

        return Ok(messages);
    }

    /// <summary>Clear chat history for the logged-in user</summary>
    [HttpDelete("history"), Authorize]
    public async Task<IActionResult> ClearHistory()
    {
        var uid = CurrentUserId;
        if (uid == null) return Unauthorized();

        var msgs = db.ChatMessages.Where(m => m.UserId == uid.Value);
        db.ChatMessages.RemoveRange(msgs);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
