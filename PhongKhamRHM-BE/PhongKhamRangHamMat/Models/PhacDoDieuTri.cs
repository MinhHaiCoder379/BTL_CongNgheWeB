namespace PhongKhamRangHamMat.Models;

public class PhacDoDieuTri
{
    public int Id { get; set; }
    public int PhieuKhamId { get; set; }
    public string TrangThai { get; set; } = "Đang thực hiện";
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public PhieuKham PhieuKham { get; set; } = null!;
    public ICollection<BuocPhacDo> BuocList { get; set; } = new List<BuocPhacDo>();
}
