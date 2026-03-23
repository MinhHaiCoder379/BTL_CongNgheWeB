using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Dtos.PhieuKham;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PhieuKhamController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<PhieuKhamDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] int? benhNhanId = null,
        [FromQuery] int? bacSiId = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = db.PhieuKham.AsNoTracking();
        if (benhNhanId is not null) query = query.Where(x => x.BenhNhanId == benhNhanId.Value);
        if (bacSiId is not null) query = query.Where(x => x.BacSiId == bacSiId.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.NgayKham)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new PhieuKhamDto(
                x.Id, x.BenhNhanId, x.BacSiId, x.LichHenId, x.NgayKham, x.TrieuChung, x.ChanDoan, x.KetLuan, x.GhiChu, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<PhieuKhamDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PhieuKhamDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.PhieuKham.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new PhieuKhamDto(
                x.Id, x.BenhNhanId, x.BacSiId, x.LichHenId, x.NgayKham, x.TrieuChung, x.ChanDoan, x.KetLuan, x.GhiChu, x.CreatedAt))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<PhieuKhamDto>> Create([FromBody] CreatePhieuKhamRequest req, CancellationToken ct)
    {
        var benhNhanExists = await db.BenhNhan.AnyAsync(x => x.Id == req.BenhNhanId, ct);
        if (!benhNhanExists) return BadRequest("BenhNhanId not found.");

        var bacSiExists = await db.BacSi.AnyAsync(x => x.Id == req.BacSiId, ct);
        if (!bacSiExists) return BadRequest("BacSiId not found.");

        if (req.LichHenId is not null)
        {
            var lichHenExists = await db.LichHen.AnyAsync(x => x.Id == req.LichHenId.Value, ct);
            if (!lichHenExists) return BadRequest("LichHenId not found.");
        }

        var entity = new PhieuKham
        {
            BenhNhanId = req.BenhNhanId,
            BacSiId = req.BacSiId,
            LichHenId = req.LichHenId,
            NgayKham = req.NgayKham,
            TrieuChung = req.TrieuChung,
            ChanDoan = req.ChanDoan,
            KetLuan = req.KetLuan,
            GhiChu = req.GhiChu,
            CreatedAt = DateTime.UtcNow
        };

        db.PhieuKham.Add(entity);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, new PhieuKhamDto(
            entity.Id, entity.BenhNhanId, entity.BacSiId, entity.LichHenId, entity.NgayKham,
            entity.TrieuChung, entity.ChanDoan, entity.KetLuan, entity.GhiChu, entity.CreatedAt));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdatePhieuKhamRequest req, CancellationToken ct)
    {
        var entity = await db.PhieuKham.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        entity.NgayKham = req.NgayKham;
        entity.TrieuChung = req.TrieuChung;
        entity.ChanDoan = req.ChanDoan;
        entity.KetLuan = req.KetLuan;
        entity.GhiChu = req.GhiChu;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.PhieuKham.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.PhieuKham.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

