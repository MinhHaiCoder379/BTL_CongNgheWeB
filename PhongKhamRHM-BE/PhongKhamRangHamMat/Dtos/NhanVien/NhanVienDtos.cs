namespace PhongKhamRangHamMat.Dtos.NhanVien;

public record NhanVienDto(
    int Id,
    string MaNhanVien,
    string HoTen,
    string? SoDienThoai,
    string? Email,
    DateTime? NgayVaoLam
);

public record CreateNhanVienRequest(
    string MaNhanVien,
    string HoTen,
    string? SoDienThoai,
    string? Email,
    DateTime? NgayVaoLam
);

public record UpdateNhanVienRequest(
    string HoTen,
    string? SoDienThoai,
    string? Email,
    DateTime? NgayVaoLam
);

