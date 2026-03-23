using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Data;
using PhongKhamRangHamMat.Dtos.BacSi;
using PhongKhamRangHamMat.Dtos.Common;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BacSiController(PhongKhamDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<BacSiDto>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? q = null,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = db.BacSi.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
        {
            q = q.Trim();
            query = query.Where(x => x.HoTen.Contains(q) || x.MaBacSi.Contains(q));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new BacSiDto(x.Id, x.MaBacSi, x.HoTen, x.SoDienThoai, x.ChuyenMon))
            .ToListAsync(ct);

        return new PagedResult<BacSiDto>(items, total, page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BacSiDto>> GetById(int id, CancellationToken ct)
    {
        var item = await db.BacSi.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new BacSiDto(x.Id, x.MaBacSi, x.HoTen, x.SoDienThoai, x.ChuyenMon))
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult<BacSiDto>> Create([FromBody] CreateBacSiRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.MaBacSi) || string.IsNullOrWhiteSpace(req.HoTen))
            return BadRequest("MaBacSi/HoTen required.");

        var entity = new BacSi
        {
            MaBacSi = req.MaBacSi.Trim(),
            HoTen = req.HoTen.Trim(),
            SoDienThoai = req.SoDienThoai,
            ChuyenMon = req.ChuyenMon
        };

        db.BacSi.Add(entity);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id },
            new BacSiDto(entity.Id, entity.MaBacSi, entity.HoTen, entity.SoDienThoai, entity.ChuyenMon));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Update(int id, [FromBody] UpdateBacSiRequest req, CancellationToken ct)
    {
        var entity = await db.BacSi.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        if (string.IsNullOrWhiteSpace(req.HoTen)) return BadRequest("HoTen required.");

        entity.HoTen = req.HoTen.Trim();
        entity.SoDienThoai = req.SoDienThoai;
        entity.ChuyenMon = req.ChuyenMon;

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Owner")]
    public async Task<ActionResult> Delete(int id, CancellationToken ct)
    {
        var entity = await db.BacSi.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound();

        db.BacSi.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

