namespace PhongKhamRangHamMat.Models;

/// <summary>Bản ghi sơ đồ răng (một lần ghi nhận).</summary>
public class SoDoRang
{
    public int Id { get; set; }
    public int BenhNhanId { get; set; }
    public int? PhieuKhamId { get; set; }
    public int? BacSiId { get; set; }
    public DateTime NgayGhi { get; set; } = DateTime.UtcNow;
    public string? GhiChu { get; set; }

    public BenhNhan BenhNhan { get; set; } = null!;
    public PhieuKham? PhieuKham { get; set; }
    public BacSi? BacSi { get; set; }
    public ICollection<ChiTietSoDoRang> ChiTietList { get; set; } = new List<ChiTietSoDoRang>();
}
