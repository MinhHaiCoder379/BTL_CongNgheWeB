using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Models;

public class LichHen
{
    public int Id { get; set; }
    public int BenhNhanId { get; set; }
    public int BacSiId { get; set; }
    public int? DichVuId { get; set; }
    public DateTime NgayGio { get; set; }
    /// <summary>Độ dài slot phút (mặc định 30) — dùng kiểm tra trùng lịch.</summary>
    public int ThoiLuongPhut { get; set; } = 30;
    public string? MoTaDichVu { get; set; }
    public TrangThaiLichHen TrangThai { get; set; } = TrangThaiLichHen.Cho;
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public BenhNhan BenhNhan { get; set; } = null!;
    public BacSi BacSi { get; set; } = null!;
    public DichVu? DichVu { get; set; }
    public PhieuKham? PhieuKham { get; set; }
}

