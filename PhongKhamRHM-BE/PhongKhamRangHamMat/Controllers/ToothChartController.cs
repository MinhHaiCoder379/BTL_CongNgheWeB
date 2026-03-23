using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.ToothChart;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ToothChartController(PhongKhamDbContext db) : ControllerBase
{
    private static bool IsValidFdiTooth(int maRang)
    {
        var q = maRang / 10;
        var t = maRang % 10;
        return q is >= 1 and <= 4 && t is >= 1 and <= 8;
    }

    /// <summary>Lưu sơ đồ răng (tạo bản ghi mới + toàn bộ chi tiết).</summary>
    [HttpPost]
    public async Task<ActionResult<SoDoRangDto>> Save([FromBody] SaveSoDoRangRequest req, CancellationToken ct)
    {
        if (req.ChiTiet is null || req.ChiTiet.Count == 0)
            return BadRequest("ChiTiet required.");

        var bn = await db.BenhNhan.AnyAsync(x => x.Id == req.BenhNhanId, ct);
        if (!bn) return BadRequest("BenhNhanId not found.");

        if (req.PhieuKhamId is not null &&
            !await db.PhieuKham.AnyAsync(x => x.Id == req.PhieuKhamId.Value, ct))
            return BadRequest("PhieuKhamId not found.");

        if (req.BacSiId is not null &&
            !await db.BacSi.AnyAsync(x => x.Id == req.BacSiId.Value, ct))
            return BadRequest("BacSiId not found.");

        foreach (var c in req.ChiTiet)
        {
            if (string.IsNullOrWhiteSpace(c.TrangThai))
                return BadRequest("TrangThai required for each tooth.");
            if (!IsValidFdiTooth(c.MaRang))
                return BadRequest($"MaRang {c.MaRang} is not valid FDI (11-18, 21-28, 31-38, 41-48).");
        }

        var entity = new SoDoRang
        {
            BenhNhanId = req.BenhNhanId,
            PhieuKhamId = req.PhieuKhamId,
            BacSiId = req.BacSiId,
            NgayGhi = DateTime.UtcNow,
            GhiChu = req.GhiChu
        };

        foreach (var c in req.ChiTiet)
        {
            entity.ChiTietList.Add(new ChiTietSoDoRang
            {
                MaRang = c.MaRang,
                TrangThai = c.TrangThai.Trim(),
                MoTa = string.IsNullOrWhiteSpace(c.MoTa) ? null : c.MoTa.Trim()
            });
        }

        db.SoDoRang.Add(entity);
        await db.SaveChangesAsync(ct);

        var dto = await MapDto(entity.Id, ct);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, dto);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SoDoRangDto>> GetById(int id, CancellationToken ct)
    {
        var dto = await MapDto(id, ct);
        return dto is null ? NotFound() : dto;
    }

    [HttpGet("benh-nhan/{benhNhanId:int}")]
    public async Task<ActionResult<IReadOnlyList<SoDoRangDto>>> GetByBenhNhan(int benhNhanId, CancellationToken ct)
    {
        var ids = await db.SoDoRang.AsNoTracking()
            .Where(x => x.BenhNhanId == benhNhanId)
            .OrderByDescending(x => x.NgayGhi)
            .Select(x => x.Id)
            .ToListAsync(ct);

        var list = new List<SoDoRangDto>();
        foreach (var id in ids)
        {
            var d = await MapDto(id, ct);
            if (d is not null) list.Add(d);
        }

        return list;
    }

    [HttpGet("phieu-kham/{phieuKhamId:int}")]
    public async Task<ActionResult<IReadOnlyList<SoDoRangDto>>> GetByPhieuKham(int phieuKhamId, CancellationToken ct)
    {
        var ids = await db.SoDoRang.AsNoTracking()
            .Where(x => x.PhieuKhamId == phieuKhamId)
            .OrderByDescending(x => x.NgayGhi)
            .Select(x => x.Id)
            .ToListAsync(ct);

        var list = new List<SoDoRangDto>();
        foreach (var id in ids)
        {
            var d = await MapDto(id, ct);
            if (d is not null) list.Add(d);
        }

        return list;
    }

    private async Task<SoDoRangDto?> MapDto(int id, CancellationToken ct)
    {
        return await db.SoDoRang.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new SoDoRangDto(
                x.Id,
                x.BenhNhanId,
                x.PhieuKhamId,
                x.BacSiId,
                x.NgayGhi,
                x.GhiChu,
                x.ChiTietList
                    .OrderBy(c => c.MaRang)
                    .Select(c => new ChiTietSoDoRangDto(c.Id, c.MaRang, c.TrangThai, c.MoTa))
                    .ToList()
            ))
            .FirstOrDefaultAsync(ct);
    }
}
