namespace PhongKhamRangHamMat.Models;

public class PhieuKham
{
    public int Id { get; set; }
    public int BenhNhanId { get; set; }
    public int BacSiId { get; set; }
    public int? LichHenId { get; set; }
    public DateTime NgayKham { get; set; }
    public string? TrieuChung { get; set; }
    public string? ChanDoan { get; set; }
    public string? KetLuan { get; set; }
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public BenhNhan BenhNhan { get; set; } = null!;
    public BacSi BacSi { get; set; } = null!;
    public LichHen? LichHen { get; set; }
    public ICollection<DonThuoc> DonThuocList { get; set; } = new List<DonThuoc>();
    public ICollection<PhacDoDieuTri> PhacDoDieuTriList { get; set; } = new List<PhacDoDieuTri>();
    public ICollection<SoDoRang> SoDoRangList { get; set; } = new List<SoDoRang>();
}

