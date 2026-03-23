using Microsoft.EntityFrameworkCore;
using PhongKhamRangHamMat.Models;

namespace PhongKhamRangHamMat.Data;

public class PhongKhamDbContext(DbContextOptions<PhongKhamDbContext> options)
    : DbContext(options)
{
    public DbSet<TaiKhoan> TaiKhoan => Set<TaiKhoan>();
    public DbSet<NhanVien> NhanVien => Set<NhanVien>();
    public DbSet<BacSi> BacSi => Set<BacSi>();
    public DbSet<BenhNhan> BenhNhan => Set<BenhNhan>();
    public DbSet<LichHen> LichHen => Set<LichHen>();
    public DbSet<HoaDon> HoaDon => Set<HoaDon>();
    public DbSet<ChiTietHoaDon> ChiTietHoaDon => Set<ChiTietHoaDon>();
    public DbSet<PhieuKham> PhieuKham => Set<PhieuKham>();
    public DbSet<DonThuoc> DonThuoc => Set<DonThuoc>();
    public DbSet<ChiTietDonThuoc> ChiTietDonThuoc => Set<ChiTietDonThuoc>();
    public DbSet<DichVu> DichVu => Set<DichVu>();
    public DbSet<SoDoRang> SoDoRang => Set<SoDoRang>();
    public DbSet<ChiTietSoDoRang> ChiTietSoDoRang => Set<ChiTietSoDoRang>();
    public DbSet<PhacDoDieuTri> PhacDoDieuTri => Set<PhacDoDieuTri>();
    public DbSet<BuocPhacDo> BuocPhacDo => Set<BuocPhacDo>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TaiKhoan>()
            .HasOne(x => x.NhanVien)
            .WithOne(x => x.TaiKhoan)
            .HasForeignKey<TaiKhoan>(x => x.NhanVienId)
            .IsRequired(false);

        modelBuilder.Entity<TaiKhoan>()
            .HasOne(x => x.BacSi)
            .WithOne(x => x.TaiKhoan)
            .HasForeignKey<TaiKhoan>(x => x.BacSiId)
            .IsRequired(false);

        modelBuilder.Entity<TaiKhoan>().HasIndex(x => x.TenDangNhap).IsUnique();
        modelBuilder.Entity<NhanVien>().HasIndex(x => x.MaNhanVien).IsUnique();
        modelBuilder.Entity<BacSi>().HasIndex(x => x.MaBacSi).IsUnique();
        modelBuilder.Entity<BenhNhan>().HasIndex(x => x.MaBenhNhan).IsUnique();
        modelBuilder.Entity<HoaDon>().HasIndex(x => x.MaHoaDon).IsUnique();
        modelBuilder.Entity<DichVu>().HasIndex(x => x.MaDichVu).IsUnique();

        modelBuilder.Entity<LichHen>()
            .HasOne(x => x.DichVu)
            .WithMany(x => x.LichHenList)
            .HasForeignKey(x => x.DichVuId)
            .IsRequired(false);

        modelBuilder.Entity<SoDoRang>()
            .HasOne(x => x.BenhNhan)
            .WithMany()
            .HasForeignKey(x => x.BenhNhanId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<SoDoRang>()
            .HasOne(x => x.PhieuKham)
            .WithMany(p => p.SoDoRangList)
            .HasForeignKey(x => x.PhieuKhamId)
            .IsRequired(false);

        modelBuilder.Entity<SoDoRang>()
            .HasOne(x => x.BacSi)
            .WithMany()
            .HasForeignKey(x => x.BacSiId)
            .IsRequired(false);

        modelBuilder.Entity<ChiTietSoDoRang>()
            .HasOne(x => x.SoDoRang)
            .WithMany(x => x.ChiTietList)
            .HasForeignKey(x => x.SoDoRangId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PhacDoDieuTri>()
            .HasOne(x => x.PhieuKham)
            .WithMany(p => p.PhacDoDieuTriList)
            .HasForeignKey(x => x.PhieuKhamId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<BuocPhacDo>()
            .HasOne(x => x.PhacDoDieuTri)
            .WithMany(x => x.BuocList)
            .HasForeignKey(x => x.PhacDoDieuTriId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<NhanVien>().Property(x => x.HoTen).HasMaxLength(200);
        modelBuilder.Entity<BacSi>().Property(x => x.HoTen).HasMaxLength(200);
        modelBuilder.Entity<BenhNhan>().Property(x => x.HoTen).HasMaxLength(200);
        modelBuilder.Entity<HoaDon>().Property(x => x.MaHoaDon).HasMaxLength(50);
    }
}

