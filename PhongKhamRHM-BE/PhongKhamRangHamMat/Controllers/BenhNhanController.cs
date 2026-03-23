using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.BenhNhan;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BenhNhanController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<BenhNhanDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? q = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = db.BenhNhan.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
        {
            q = q.Trim();
            query = query.Where(x => x.HoTen.Contains(q) || x.MaBenhNhan.Contains(q));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new BenhNhanDto(
                x.Id, x.MaBenhNhan, x.HoTen, x.SoDienThoai, x.Email, x.DiaChi, x.NgaySinh, x.GhiChu, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<BenhNhanDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BenhNhanDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.BenhNhan.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new BenhNhanDto(
                x.Id, x.MaBenhNhan, x.HoTen, x.SoDienThoai, x.Email, x.DiaChi, x.NgaySinh, x.GhiChu, x.CreatedAt))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<BenhNhanDto>> Create([FromBody] CreateBenhNhanRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.MaBenhNhan) || string.IsNullOrWhiteSpace(req.HoTen))
            return BadRequest("MaBenhNhan/HoTen required.");

        var ma = req.MaBenhNhan.Trim();
        var exists = await db.BenhNhan.AsNoTracking().AnyAsync(x => x.MaBenhNhan == ma, ct);
        if (exists) return Conflict($"MaBenhNhan '{ma}' already exists.");

        var entity = new BenhNhan
        {
            MaBenhNhan = ma,
            HoTen = req.HoTen.Trim(),
            SoDienThoai = req.SoDienThoai,
            Email = req.Email,
            DiaChi = req.DiaChi,
            NgaySinh = req.NgaySinh,
            GhiChu = req.GhiChu,
            CreatedAt = DateTime.UtcNow
        };

        db.BenhNhan.Add(entity);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict($"MaBenhNhan '{ma}' already exists.");
        }

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, new BenhNhanDto(
            entity.Id, entity.MaBenhNhan, entity.HoTen, entity.SoDienThoai, entity.Email, entity.DiaChi,
            entity.NgaySinh, entity.GhiChu, entity.CreatedAt));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateBenhNhanRequest req, CancellationToken ct)
    {
        var entity = await db.BenhNhan.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        if (string.IsNullOrWhiteSpace(req.HoTen)) return BadRequest("HoTen required.");

        entity.HoTen = req.HoTen.Trim();
        entity.SoDienThoai = req.SoDienThoai;
        entity.Email = req.Email;
        entity.DiaChi = req.DiaChi;
        entity.NgaySinh = req.NgaySinh;
        entity.GhiChu = req.GhiChu;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.BenhNhan.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.BenhNhan.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

