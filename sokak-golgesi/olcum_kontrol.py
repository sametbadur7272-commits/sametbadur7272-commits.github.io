"""Saha ölçüm dosyasını (olcum_sablonu.csv biçimi) denetler ve ortalama ışıma sıcaklığını (Tmrt) ekler.

    python olcum_kontrol.py olcum.csv sonuc.csv
Tmrt: ISO 7726, zorlanmış taşınım. Küre çapı ve yayma katsayısı dosyadan okunur.
"""
import sys

import pandas as pd

SINIR = {"hava_c": (-10, 50), "bagil_nem": (1, 100), "ruzgar_ms": (0, 25), "kure_c": (-10, 80), "kure_cap_m": (.03, .16), "kure_eps": (.8, 1)}


def tmrt(tg, ta, v, cap, eps):
    return ((tg + 273.15) ** 4 + 1.1e8 * v ** .6 / (eps * cap ** .4) * (tg - ta)) ** .25 - 273.15


def denetle(d: pd.DataFrame) -> tuple[pd.DataFrame, list[str]]:
    eksik = {"nokta", "zaman", *SINIR} - set(d.columns)
    if eksik:
        raise SystemExit("Eksik sütun: " + ", ".join(sorted(eksik)))
    d, u = d.copy(), []
    d["zaman"] = pd.to_datetime(d.zaman, errors="coerce")
    d["gecerli"] = d.zaman.notna()
    if (~d.gecerli).any():
        u.append(f"{int((~d.gecerli).sum())} satırda zaman okunamadı")
    for k, (a, b) in SINIR.items():
        x = pd.to_numeric(d[k], errors="coerce")
        kotu = ~x.between(a, b)
        d[k], d["gecerli"] = x, d.gecerli & ~kotu
        if kotu.any():
            u.append(f"{k}: {int(kotu.sum())} değer boş ya da {a}–{b} dışında")
    for n, g in d.sort_values("zaman").groupby("nokta"):
        f = g.zaman.diff().dt.total_seconds().div(60)
        if (f == 0).any():
            u.append(f"{n}: aynı zaman birden çok kez yazılmış")
        if (f > 10.5).any():
            u.append(f"{n}: 10 dakikadan uzun {int((f > 10.5).sum())} boşluk")
    d["tmrt_c"] = tmrt(d.kure_c, d.hava_c, d.ruzgar_ms, d.kure_cap_m, d.kure_eps).where(d.gecerli).round(2)
    return d, u


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    s, uyari = denetle(pd.read_csv(sys.argv[1]))
    s.to_csv(sys.argv[2], index=False)
    print(f"{len(s)} satır, {int(s.gecerli.sum())} geçerli")
    print("\n".join("Uyarı: " + x for x in uyari) or "Uyarı yok")
