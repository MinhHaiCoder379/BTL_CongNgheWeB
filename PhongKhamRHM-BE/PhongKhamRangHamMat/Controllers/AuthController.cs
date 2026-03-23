using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.Auth;
using PhongKhamRangHamMat.Models;
using PhongKhamRangHamMat.Services;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(PhongKhamDbContext db, JwtTokenService jwt) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest req, CancellationToken ct)
    {
        var user = await db.TaiKhoan.AsNoTracking()
            .FirstOrDefaultAsync(x => x.TenDangNhap == req.Username && x.IsActive, ct);

        if (user is null) return Unauthorized();
        if (!PasswordHasher.Verify(req.Password, user.MatKhauHash)) return Unauthorized();

        return new AuthResponse(jwt.CreateAccessToken(user));
    }

    [HttpPost("register")]
    public async Task<ActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Username) || string.IsNullOrWhiteSpace(req.Password))
            return BadRequest("Username/password required.");

        var username = req.Username.Trim();
        var exists = await db.TaiKhoan.AnyAsync(x => x.TenDangNhap == username, ct);
        if (exists) return Conflict("Username already exists.");

        var user = new TaiKhoan
        {
            TenDangNhap = username,
            MatKhauHash = PasswordHasher.Hash(req.Password),
            VaiTro = req.Role,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        db.TaiKhoan.Add(user);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict("Username already exists.");
        }

        return CreatedAtAction(nameof(Login), new { username = user.TenDangNhap }, null);
    }
}

