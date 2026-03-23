using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Dtos.LichHen;
using PhongKhamRangHamMat.Models;
using PhongKhamRangHamMat.Services;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LichHenController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<LichHenDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] int? bacSiId = null,
        [FromQuery] int? benhNhanId = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = db.LichHen.AsNoTracking();
        if (from is not null) query = query.Where(x => x.NgayGio >= from.Value);
        if (to is not null) query = query.Where(x => x.NgayGio <= to.Value);
        if (bacSiId is not null) query = query.Where(x => x.BacSiId == bacSiId.Value);
        if (benhNhanId is not null) query = query.Where(x => x.BenhNhanId == benhNhanId.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.NgayGio)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new LichHenDto(x.Id, x.BenhNhanId, x.BacSiId, x.DichVuId, x.NgayGio, x.ThoiLuongPhut,
                x.MoTaDichVu, x.TrangThai, x.GhiChu, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<LichHenDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<LichHenDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.LichHen.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new LichHenDto(x.Id, x.BenhNhanId, x.BacSiId, x.DichVuId, x.NgayGio, x.ThoiLuongPhut,
                x.MoTaDichVu, x.TrangThai, x.GhiChu, x.CreatedAt))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<LichHenDto>> Create([FromBody] CreateLichHenRequest req, CancellationToken ct)
    {
        var benhNhanExists = await db.BenhNhan.AnyAsync(x => x.Id == req.BenhNhanId, ct);
        if (!benhNhanExists) return BadRequest("BenhNhanId not found.");

        var bacSiExists = await db.BacSi.AnyAsync(x => x.Id == req.BacSiId, ct);
        if (!bacSiExists) return BadRequest("BacSiId not found.");

        if (req.DichVuId is not null &&
            !await db.DichVu.AnyAsync(x => x.Id == req.DichVuId.Value && x.Active, ct))
            return BadRequest("DichVuId not found or inactive.");

        var duration = req.ThoiLuongPhut <= 0 ? 30 : req.ThoiLuongPhut;

        if (await AppointmentOverlapService.HasOverlapAsync(db, req.BacSiId, req.NgayGio, duration, null, ct))
            return Conflict("Time slot overlaps another appointment for this doctor.");

        var entity = new LichHen
        {
            BenhNhanId = req.BenhNhanId,
            BacSiId = req.BacSiId,
            DichVuId = req.DichVuId,
            NgayGio = req.NgayGio,
            ThoiLuongPhut = duration,
            MoTaDichVu = req.MoTaDichVu,
            GhiChu = req.GhiChu,
            CreatedAt = DateTime.UtcNow
        };

        db.LichHen.Add(entity);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, new LichHenDto(
            entity.Id, entity.BenhNhanId, entity.BacSiId, entity.DichVuId, entity.NgayGio, entity.ThoiLuongPhut,
            entity.MoTaDichVu, entity.TrangThai, entity.GhiChu, entity.CreatedAt));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateLichHenRequest req, CancellationToken ct)
    {
        var entity = await db.LichHen.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        if (req.DichVuId is not null &&
            !await db.DichVu.AnyAsync(x => x.Id == req.DichVuId.Value && x.Active, ct))
            return BadRequest("DichVuId not found or inactive.");

        var duration = req.ThoiLuongPhut <= 0 ? 30 : req.ThoiLuongPhut;

        if (await AppointmentOverlapService.HasOverlapAsync(db, entity.BacSiId, req.NgayGio, duration, id, ct))
            return Conflict("Time slot overlaps another appointment for this doctor.");

        entity.DichVuId = req.DichVuId;
        entity.NgayGio = req.NgayGio;
        entity.ThoiLuongPhut = duration;
        entity.MoTaDichVu = req.MoTaDichVu;
        entity.TrangThai = req.TrangThai;
        entity.GhiChu = req.GhiChu;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.LichHen.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.LichHen.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
