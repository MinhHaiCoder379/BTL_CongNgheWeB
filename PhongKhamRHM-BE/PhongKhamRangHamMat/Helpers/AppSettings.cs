namespace PhongKhamRangHamMat.Helpers;

public class AppSettings
{
    public string Secret { get; set; } = string.Empty;
    public string? Issuer { get; set; }
    public string? Audience { get; set; }
    public int AccessTokenMinutes { get; set; } = 60;
}

