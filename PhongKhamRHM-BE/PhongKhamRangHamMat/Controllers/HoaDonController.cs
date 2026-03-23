using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Dtos.HoaDon;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HoaDonController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<HoaDonDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] int? benhNhanId = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        IQueryable<HoaDon> query = db.HoaDon.AsNoTracking();
        if (benhNhanId is not null) query = query.Where(x => x.BenhNhanId == benhNhanId.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.NgayLap)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new HoaDonDto(
                x.Id,
                x.MaHoaDon,
                x.BenhNhanId,
                x.NgayLap,
                x.TongTien,
                x.DaThanhToan,
                x.ConNo,
                x.TrangThaiThanhToan,
                x.GhiChu,
                x.CreatedAt,
                x.ChiTietHoaDonList
                    .OrderBy(d => d.Id)
                    .Select(d => new ChiTietHoaDonDto(d.Id, d.TenDichVuVatTu, d.SoLuong, d.DonGia, d.ThanhTien))
                    .ToList()
            ))
            .ToListAsync(ct);

        return new PagedResult<HoaDonDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<HoaDonDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.HoaDon.AsNoTracking()
            .Include(x => x.ChiTietHoaDonList)
            .Where(x => x.Id == id)
            .Select(x => new HoaDonDto(
                x.Id,
                x.MaHoaDon,
                x.BenhNhanId,
                x.NgayLap,
                x.TongTien,
                x.DaThanhToan,
                x.ConNo,
                x.TrangThaiThanhToan,
                x.GhiChu,
                x.CreatedAt,
                x.ChiTietHoaDonList
                    .OrderBy(d => d.Id)
                    .Select(d => new ChiTietHoaDonDto(d.Id, d.TenDichVuVatTu, d.SoLuong, d.DonGia, d.ThanhTien))
                    .ToList()
            ))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<HoaDonDto>> Create([FromBody] CreateHoaDonRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.MaHoaDon)) return BadRequest("MaHoaDon required.");
        if (req.ChiTiet is null || req.ChiTiet.Count == 0) return BadRequest("ChiTiet required.");

        var ma = req.MaHoaDon.Trim();
        var exists = await db.HoaDon.AsNoTracking().AnyAsync(x => x.MaHoaDon == ma, ct);
        if (exists) return Conflict($"MaHoaDon '{ma}' already exists.");

        var benhNhanExists = await db.BenhNhan.AnyAsync(x => x.Id == req.BenhNhanId, ct);
        if (!benhNhanExists) return BadRequest("BenhNhanId not found.");

        var entity = new HoaDon
        {
            MaHoaDon = ma,
            BenhNhanId = req.BenhNhanId,
            NgayLap = req.NgayLap,
            DaThanhToan = req.DaThanhToan,
            TrangThaiThanhToan = req.TrangThaiThanhToan,
            GhiChu = req.GhiChu,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var d in req.ChiTiet)
        {
            if (string.IsNullOrWhiteSpace(d.TenDichVuVatTu)) return BadRequest("TenDichVuVatTu required.");
            if (d.SoLuong <= 0) return BadRequest("SoLuong must be > 0.");
            if (d.DonGia < 0) return BadRequest("DonGia must be >= 0.");

            entity.ChiTietHoaDonList.Add(new ChiTietHoaDon
            {
                TenDichVuVatTu = d.TenDichVuVatTu.Trim(),
                SoLuong = d.SoLuong,
                DonGia = d.DonGia
            });
        }

        entity.TongTien = entity.ChiTietHoaDonList.Sum(x => x.SoLuong * x.DonGia);
        if (entity.DaThanhToan > entity.TongTien) entity.DaThanhToan = entity.TongTien;

        db.HoaDon.Add(entity);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict($"MaHoaDon '{ma}' already exists.");
        }

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, new HoaDonDto(
            entity.Id,
            entity.MaHoaDon,
            entity.BenhNhanId,
            entity.NgayLap,
            entity.TongTien,
            entity.DaThanhToan,
            entity.ConNo,
            entity.TrangThaiThanhToan,
            entity.GhiChu,
            entity.CreatedAt,
            entity.ChiTietHoaDonList.Select(d => new ChiTietHoaDonDto(d.Id, d.TenDichVuVatTu, d.SoLuong, d.DonGia, d.ThanhTien)).ToList()
        ));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateHoaDonRequest req, CancellationToken ct)
    {
        var entity = await db.HoaDon.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        entity.NgayLap = req.NgayLap;
        entity.DaThanhToan = Math.Clamp(req.DaThanhToan, 0, entity.TongTien);
        entity.TrangThaiThanhToan = req.TrangThaiThanhToan;
        entity.GhiChu = req.GhiChu;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.HoaDon.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.HoaDon.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

