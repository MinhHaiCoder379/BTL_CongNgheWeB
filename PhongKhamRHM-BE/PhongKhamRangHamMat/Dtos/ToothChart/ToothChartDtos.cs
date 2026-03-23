namespace PhongKhamRangHamMat.Dtos.ToothChart;

public record ChiTietSoDoRangDto(int Id, int MaRang, string TrangThai, string? MoTa);

public record SoDoRangDto(
    int Id,
    int BenhNhanId,
    int? PhieuKhamId,
    int? BacSiId,
    DateTime NgayGhi,
    string? GhiChu,
    IReadOnlyList<ChiTietSoDoRangDto> ChiTiet
);

public record ChiTietSoDoRangRequest(int MaRang, string TrangThai, string? MoTa);

public record SaveSoDoRangRequest(
    int BenhNhanId,
    int? PhieuKhamId,
    int? BacSiId,
    string? GhiChu,
    List<ChiTietSoDoRangRequest> ChiTiet
);
