using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/health")]
public class DbHealthController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet("db")]
    [AllowAnonymous]
    public async Task<ActionResult> CheckDb(CancellationToken ct)
    {
        var canConnect = await db.Database.CanConnectAsync(ct);
        return canConnect ? Ok(new { ok = true }) : StatusCode(503, new { ok = false });
    }
}

