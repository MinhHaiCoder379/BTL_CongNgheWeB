using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Dtos.Auth;

public record RegisterRequest(string Username, string Password, VaiTro Role);

