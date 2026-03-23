using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.BacSi;
using PhongKhamRangHamMat.Dtos.DichVu;
using PhongKhamRangHamMat.Dtos.LichHen;
using PhongKhamRangHamMat.Dtos.Public;
using PhongKhamRangHamMat.Models;
using PhongKhamRangHamMat.Models.Enums;
using PhongKhamRangHamMat.Services;

namespace PhongKhamRangHamMat.Controllers;

/// <summary>API công khai cho trang đặt lịch (không cần đăng nhập).</summary>
[ApiController]
[Route("api/public")]
[AllowAnonymous]
public class PublicCatalogController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet("bac-si")]
    public async Task<ActionResult<IReadOnlyList<BacSiDto>>> BacSi(CancellationToken ct)
    {
        var items = await db.BacSi.AsNoTracking()
            .OrderBy(x => x.HoTen)
            .Select(x => new BacSiDto(x.Id, x.MaBacSi, x.HoTen, x.SoDienThoai, x.ChuyenMon))
            .ToListAsync(ct);
        return items;
    }

    [HttpGet("dich-vu")]
    public async Task<ActionResult<IReadOnlyList<DichVuDto>>> DichVu(CancellationToken ct)
    {
        var items = await db.DichVu.AsNoTracking()
            .Where(x => x.Active)
            .OrderBy(x => x.Ten)
            .Select(x => new DichVuDto(x.Id, x.MaDichVu, x.Ten, x.MoTa, x.Gia, x.Active))
            .ToListAsync(ct);
        return items;
    }

    /// <summary>Slot đã có lịch của bác sĩ (không lộ thông tin bệnh nhân).</summary>
    [HttpGet("bac-si/{id:int}/busy-slots")]
    public async Task<ActionResult<IReadOnlyList<BusySlotDto>>> BusySlots(
        int id,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to,
        CancellationToken ct)
    {
        if (to <= from) return BadRequest("'to' must be after 'from'.");

        var exists = await db.BacSi.AsNoTracking().AnyAsync(x => x.Id == id, ct);
        if (!exists) return NotFound();

        var rows = await db.LichHen.AsNoTracking()
            .Where(x => x.BacSiId == id
                        && x.TrangThai != TrangThaiLichHen.Huy
                        && x.NgayGio >= from
                        && x.NgayGio < to)
            .OrderBy(x => x.NgayGio)
            .Select(x => new { x.NgayGio, x.ThoiLuongPhut })
            .ToListAsync(ct);

        var list = rows.Select(x =>
        {
            var m = x.ThoiLuongPhut <= 0 ? 30 : x.ThoiLuongPhut;
            return new BusySlotDto(x.NgayGio, x.NgayGio.AddMinutes(m));
        }).ToList();

        return list;
    }

    /// <summary>Đặt lịch khách: tìm BN theo SĐT hoặc tạo mới (mã BN-KH-…).</summary>
    [HttpPost("dat-lich")]
    public async Task<ActionResult<LichHenDto>> DatLich([FromBody] PublicDatLichRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.HoTen) || string.IsNullOrWhiteSpace(req.SoDienThoai))
            return BadRequest("HoTen/SoDienThoai required.");

        var phone = req.SoDienThoai.Trim();
        var hoTen = req.HoTen.Trim();

        var bacSiExists = await db.BacSi.AnyAsync(x => x.Id == req.BacSiId, ct);
        if (!bacSiExists) return BadRequest("BacSiId not found.");

        if (req.DichVuId is not null &&
            !await db.DichVu.AnyAsync(x => x.Id == req.DichVuId.Value && x.Active, ct))
            return BadRequest("DichVuId not found or inactive.");

        var duration = req.ThoiLuongPhut <= 0 ? 30 : req.ThoiLuongPhut;

        if (await AppointmentOverlapService.HasOverlapAsync(db, req.BacSiId, req.NgayGio, duration, null, ct))
            return Conflict("Time slot overlaps another appointment for this doctor.");

        var bn = await db.BenhNhan
            .FirstOrDefaultAsync(x => x.SoDienThoai == phone, ct);

        if (bn is null)
        {
            string ma;
            do
            {
                ma = $"BN-KH-{DateTime.UtcNow:yyyyMMddHHmmss}-{Random.Shared.Next(1000, 9999)}";
            } while (await db.BenhNhan.AnyAsync(x => x.MaBenhNhan == ma, ct));

            bn = new BenhNhan
            {
                MaBenhNhan = ma,
                HoTen = hoTen,
                SoDienThoai = phone,
                Email = string.IsNullOrWhiteSpace(req.Email) ? null : req.Email.Trim(),
                CreatedAt = DateTime.UtcNow
            };
            db.BenhNhan.Add(bn);
            await db.SaveChangesAsync(ct);
        }
        else
        {
            bn.HoTen = hoTen;
            if (!string.IsNullOrWhiteSpace(req.Email))
                bn.Email = req.Email.Trim();
        }

        var dichVuTen = req.DichVuId is null
            ? null
            : await db.DichVu.AsNoTracking()
                .Where(x => x.Id == req.DichVuId.Value)
                .Select(x => x.Ten)
                .FirstOrDefaultAsync(ct);

        var entity = new LichHen
        {
            BenhNhanId = bn.Id,
            BacSiId = req.BacSiId,
            DichVuId = req.DichVuId,
            NgayGio = req.NgayGio,
            ThoiLuongPhut = duration,
            MoTaDichVu = dichVuTen,
            GhiChu = string.IsNullOrWhiteSpace(req.GhiChu) ? "Đặt lịch web khách" : req.GhiChu.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        db.LichHen.Add(entity);
        await db.SaveChangesAsync(ct);

        return new LichHenDto(
            entity.Id,
            entity.BenhNhanId,
            entity.BacSiId,
            entity.DichVuId,
            entity.NgayGio,
            entity.ThoiLuongPhut,
            entity.MoTaDichVu,
            entity.TrangThai,
            entity.GhiChu,
            entity.CreatedAt);
    }
}
