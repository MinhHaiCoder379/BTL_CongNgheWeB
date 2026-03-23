using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Services;

public static class AppointmentOverlapService
{
    /// <summary>Kiểm tra trùng slot: cùng bác sĩ, lịch không Hủy, khoảng thời gian giao nhau.</summary>
    public static async Task<bool> HasOverlapAsync(
        PhongKhamDbContext db,
        int bacSiId,
        DateTime startUtc,
        int durationMinutes,
        int? excludeLichHenId,
        CancellationToken ct)
    {
        if (durationMinutes <= 0) durationMinutes = 30;
        var endUtc = startUtc.AddMinutes(durationMinutes);

        var query = db.LichHen.AsNoTracking()
            .Where(x => x.BacSiId == bacSiId && x.TrangThai != TrangThaiLichHen.Huy);

        if (excludeLichHenId is not null)
            query = query.Where(x => x.Id != excludeLichHenId.Value);

        var candidates = await query.Select(x => new { x.Id, x.NgayGio, x.ThoiLuongPhut }).ToListAsync(ct);

        foreach (var c in candidates)
        {
            var dur = c.ThoiLuongPhut <= 0 ? 30 : c.ThoiLuongPhut;
            var exEnd = c.NgayGio.AddMinutes(dur);
            if (startUtc < exEnd && c.NgayGio < endUtc)
                return true;
        }

        return false;
    }
}
