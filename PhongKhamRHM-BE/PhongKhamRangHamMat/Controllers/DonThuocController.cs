using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Dtos.DonThuoc;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DonThuocController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<DonThuocDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] int? phieuKhamId = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        IQueryable<DonThuoc> query = db.DonThuoc.AsNoTracking();
        if (phieuKhamId is not null) query = query.Where(x => x.PhieuKhamId == phieuKhamId.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.NgayKe)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new DonThuocDto(
                x.Id,
                x.PhieuKhamId,
                x.NgayKe,
                x.GhiChu,
                x.ChiTietDonThuocList
                    .OrderBy(d => d.Id)
                    .Select(d => new ChiTietDonThuocDto(d.Id, d.TenThuoc, d.SoLuong, d.DonVi, d.CachDung))
                    .ToList()
            ))
            .ToListAsync(ct);

        return new PagedResult<DonThuocDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<DonThuocDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.DonThuoc.AsNoTracking()
            .Include(x => x.ChiTietDonThuocList)
            .Where(x => x.Id == id)
            .Select(x => new DonThuocDto(
                x.Id,
                x.PhieuKhamId,
                x.NgayKe,
                x.GhiChu,
                x.ChiTietDonThuocList
                    .OrderBy(d => d.Id)
                    .Select(d => new ChiTietDonThuocDto(d.Id, d.TenThuoc, d.SoLuong, d.DonVi, d.CachDung))
                    .ToList()
            ))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<DonThuocDto>> Create([FromBody] CreateDonThuocRequest req, CancellationToken ct)
    {
        if (req.ChiTiet is null || req.ChiTiet.Count == 0) return BadRequest("ChiTiet required.");

        var phieuKhamExists = await db.PhieuKham.AnyAsync(x => x.Id == req.PhieuKhamId, ct);
        if (!phieuKhamExists) return BadRequest("PhieuKhamId not found.");

        var entity = new DonThuoc
        {
            PhieuKhamId = req.PhieuKhamId,
            NgayKe = req.NgayKe,
            GhiChu = req.GhiChu
        };

        foreach (var d in req.ChiTiet)
        {
            if (string.IsNullOrWhiteSpace(d.TenThuoc)) return BadRequest("TenThuoc required.");
            if (d.SoLuong <= 0) return BadRequest("SoLuong must be > 0.");

            entity.ChiTietDonThuocList.Add(new ChiTietDonThuoc
            {
                TenThuoc = d.TenThuoc.Trim(),
                SoLuong = d.SoLuong,
                DonVi = d.DonVi,
                CachDung = d.CachDung
            });
        }

        db.DonThuoc.Add(entity);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, new DonThuocDto(
            entity.Id,
            entity.PhieuKhamId,
            entity.NgayKe,
            entity.GhiChu,
            entity.ChiTietDonThuocList.Select(d => new ChiTietDonThuocDto(d.Id, d.TenThuoc, d.SoLuong, d.DonVi, d.CachDung)).ToList()
        ));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateDonThuocRequest req, CancellationToken ct)
    {
        var entity = await db.DonThuoc.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        entity.NgayKe = req.NgayKe;
        entity.GhiChu = req.GhiChu;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.DonThuoc.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.DonThuoc.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

