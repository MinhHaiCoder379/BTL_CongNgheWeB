namespace PhongKhamRangHamMat.Dtos.DonThuoc;

public record ChiTietDonThuocDto(int Id, string TenThuoc, int SoLuong, string? DonVi, string? CachDung);

public record DonThuocDto(
    int Id,
    int PhieuKhamId,
    DateTime NgayKe,
    string? GhiChu,
    IReadOnlyList<ChiTietDonThuocDto> ChiTiet
);

public record CreateChiTietDonThuocRequest(string TenThuoc, int SoLuong, string? DonVi, string? CachDung);

public record CreateDonThuocRequest(
    int PhieuKhamId,
    DateTime NgayKe,
    string? GhiChu,
    List<CreateChiTietDonThuocRequest> ChiTiet
);

public record UpdateDonThuocRequest(DateTime NgayKe, string? GhiChu);

