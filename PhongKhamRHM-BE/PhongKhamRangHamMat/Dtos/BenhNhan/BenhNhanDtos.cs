namespace PhongKhamRangHamMat.Dtos.BenhNhan;

public record BenhNhanDto(
    int Id,
    string MaBenhNhan,
    string HoTen,
    string? SoDienThoai,
    string? Email,
    string? DiaChi,
    DateTime? NgaySinh,
    string? GhiChu,
    DateTime CreatedAt
);

public record CreateBenhNhanRequest(
    string MaBenhNhan,
    string HoTen,
    string? SoDienThoai,
    string? Email,
    string? DiaChi,
    DateTime? NgaySinh,
    string? GhiChu
);

public record UpdateBenhNhanRequest(
    string HoTen,
    string? SoDienThoai,
    string? Email,
    string? DiaChi,
    DateTime? NgaySinh,
    string? GhiChu
);

