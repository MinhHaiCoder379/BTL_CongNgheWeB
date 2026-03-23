using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using PhongKhamRangHamMat.Helpers;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Services;

public class JwtTokenService(IOptions<AppSettings> options)
{
    private readonly AppSettings _settings = options.Value;

    public string CreateAccessToken(TaiKhoan user)
    {
        if (string.IsNullOrWhiteSpace(_settings.Secret))
            throw new InvalidOperationException("AppSettings:Secret is required to issue JWTs.");

        var key = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(_settings.Secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.TenDangNhap),
            new(ClaimTypes.Role, user.VaiTro.ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(Math.Max(1, _settings.AccessTokenMinutes)),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

