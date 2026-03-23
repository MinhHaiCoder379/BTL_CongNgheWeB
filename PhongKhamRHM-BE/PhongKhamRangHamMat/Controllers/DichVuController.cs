using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.DichVu;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DichVuController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult<IReadOnlyList<DichVuDto>>> GetAll(CancellationToken ct)
    {
        var items = await db.DichVu.AsNoTracking()
            .OrderBy(x => x.Ten)
            .Select(x => new DichVuDto(x.Id, x.MaDichVu, x.Ten, x.MoTa, x.Gia, x.Active))
            .ToListAsync(ct);
        return items;
    }

    [HttpPost]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult<DichVuDto>> Create([FromBody] CreateDichVuRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.MaDichVu) || string.IsNullOrWhiteSpace(req.Ten))
            return BadRequest("MaDichVu/Ten required.");

        var ma = req.MaDichVu.Trim();
        if (await db.DichVu.AnyAsync(x => x.MaDichVu == ma, ct))
            return Conflict($"MaDichVu '{ma}' exists.");

        var e = new DichVu
        {
            MaDichVu = ma,
            Ten = req.Ten.Trim(),
            MoTa = req.MoTa,
            Gia = req.Gia,
            Active = req.Active
        };
        db.DichVu.Add(e);
        await db.SaveChangesAsync(ct);
        return new DichVuDto(e.Id, e.MaDichVu, e.Ten, e.MoTa, e.Gia, e.Active);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateDichVuRequest req, CancellationToken ct)
    {
        var e = await db.DichVu.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (e is null) return NotFound();
        e.Ten = req.Ten.Trim();
        e.MoTa = req.MoTa;
        e.Gia = req.Gia;
        e.Active = req.Active;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
