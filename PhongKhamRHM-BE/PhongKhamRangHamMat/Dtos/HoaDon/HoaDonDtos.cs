using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Dtos.HoaDon;

public record ChiTietHoaDonDto(int Id, string TenDichVuVatTu, int SoLuong, decimal DonGia, decimal ThanhTien);

public record HoaDonDto(
    int Id,
    string MaHoaDon,
    int BenhNhanId,
    DateTime NgayLap,
    decimal TongTien,
    decimal DaThanhToan,
    decimal ConNo,
    TrangThaiThanhToan TrangThaiThanhToan,
    string? GhiChu,
    DateTime CreatedAt,
    IReadOnlyList<ChiTietHoaDonDto> ChiTiet
);

public record CreateChiTietHoaDonRequest(string TenDichVuVatTu, int SoLuong, decimal DonGia);

public record CreateHoaDonRequest(
    string MaHoaDon,
    int BenhNhanId,
    DateTime NgayLap,
    decimal DaThanhToan,
    TrangThaiThanhToan TrangThaiThanhToan,
    string? GhiChu,
    List<CreateChiTietHoaDonRequest> ChiTiet
);

public record UpdateHoaDonRequest(
    DateTime NgayLap,
    decimal DaThanhToan,
    TrangThaiThanhToan TrangThaiThanhToan,
    string? GhiChu
);

