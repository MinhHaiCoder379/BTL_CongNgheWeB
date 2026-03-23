using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Dashboard;
using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController(PhongKhamDbContext db) : ControllerBase
{
    /// <summary>Thống kê nhanh theo ngày UTC (00:00–24:00 UTC).</summary>
    [HttpGet("stats")]
    public async Task<ActionResult<DashboardStatsDto>> Stats(CancellationToken ct)
    {
        var start = DateTime.UtcNow.Date;
        var end = start.AddDays(1);

        var todayAppointments = await db.LichHen.CountAsync(
            x => x.NgayGio >= start && x.NgayGio < end && x.TrangThai != TrangThaiLichHen.Huy,
            ct);

        var todayRevenue = await db.HoaDon
            .Where(x => x.NgayLap >= start && x.NgayLap < end)
            .SumAsync(x => (decimal?)x.DaThanhToan, ct) ?? 0m;

        var totalDebt = await db.HoaDon
            .SumAsync(x => (decimal?)(x.TongTien - x.DaThanhToan), ct) ?? 0m;

        return new DashboardStatsDto(todayAppointments, todayRevenue, totalDebt);
    }
}
