namespace PhongKhamRangHamMat.Models;

public class BuocPhacDo
{
    public int Id { get; set; }
    public int PhacDoDieuTriId { get; set; }
    public int ThuTu { get; set; }
    public string MoTa { get; set; } = string.Empty;
    public DateTime? NgayThucHien { get; set; }
    public string? VatTuTieuHaoJson { get; set; }

    public PhacDoDieuTri PhacDoDieuTri { get; set; } = null!;
}
