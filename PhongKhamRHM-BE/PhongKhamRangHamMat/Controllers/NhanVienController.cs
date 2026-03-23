using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Dtos.NhanVien;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NhanVienController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<NhanVienDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? q = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = db.NhanVien.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
        {
            q = q.Trim();
            query = query.Where(x => x.HoTen.Contains(q) || x.MaNhanVien.Contains(q));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new NhanVienDto(x.Id, x.MaNhanVien, x.HoTen, x.SoDienThoai, x.Email, x.NgayVaoLam))
            .ToListAsync(ct);

        return new PagedResult<NhanVienDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<NhanVienDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.NhanVien.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new NhanVienDto(x.Id, x.MaNhanVien, x.HoTen, x.SoDienThoai, x.Email, x.NgayVaoLam))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult<NhanVienDto>> Create([FromBody] CreateNhanVienRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.MaNhanVien) || string.IsNullOrWhiteSpace(req.HoTen))
            return BadRequest("MaNhanVien/HoTen required.");

        var ma = req.MaNhanVien.Trim();
        var exists = await db.NhanVien.AsNoTracking().AnyAsync(x => x.MaNhanVien == ma, ct);
        if (exists) return Conflict($"MaNhanVien '{ma}' already exists.");

        var entity = new NhanVien
        {
            MaNhanVien = ma,
            HoTen = req.HoTen.Trim(),
            SoDienThoai = req.SoDienThoai,
            Email = req.Email,
            NgayVaoLam = req.NgayVaoLam
        };

        db.NhanVien.Add(entity);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict($"MaNhanVien '{ma}' already exists.");
        }

        return CreatedAtAction(nameof(GetById), new { id = entity.Id },
            new NhanVienDto(entity.Id, entity.MaNhanVien, entity.HoTen, entity.SoDienThoai, entity.Email, entity.NgayVaoLam));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateNhanVienRequest req, CancellationToken ct)
    {
        var entity = await db.NhanVien.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        if (string.IsNullOrWhiteSpace(req.HoTen)) return BadRequest("HoTen required.");

        entity.HoTen = req.HoTen.Trim();
        entity.SoDienThoai = req.SoDienThoai;
        entity.Email = req.Email;
        entity.NgayVaoLam = req.NgayVaoLam;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.NhanVien.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.NhanVien.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

