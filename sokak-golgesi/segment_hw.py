"""Bina ve yol verisinden sokak kesiti (H/W) ve gökyüzü görünürlüğü (SVF) hesaplar.

Kullanım:
    python segment_hw.py binalar.gpkg yollar.gpkg cikti.gpkg --yukseklik yukseklik_m
Veriler metre birimli aynı koordinat sisteminde olmalı. Bina yüksekliği yoksa --kat ile kat sayısı sütunu
verilir ve kat başına 3 m sayılır (varsayım). Her segment 10 m'de bir iki yana kesilir, sonuçların ortancası alınır.
"""
from __future__ import annotations

import argparse

import geopandas as gpd
import numpy as np
from shapely import STRtree
from shapely.geometry import LineString, Point


def kesit(p, yon, agac, geo, h, azami):
    """p noktasından yon doğrultusunda ilk binaya uzaklık ve o binanın yüksekliği."""
    isin = LineString([p, (p[0] + yon[0] * azami, p[1] + yon[1] * azami)])
    en, hh = None, None
    for i in agac.query(isin, predicate="intersects"):
        d = Point(p).distance(isin.intersection(geo[i]))
        if en is None or d < en:
            en, hh = d, h[i]
    return en, hh


def segment(cizgi, agac, geo, h, adim=10.0, azami=40.0):
    hw, svf, tek, n = [], [], 0, 0
    for s in np.arange(min(adim, cizgi.length) / 2, cizgi.length, adim):
        a, b = cizgi.interpolate(max(0, s - .5)), cizgi.interpolate(min(cizgi.length, s + .5))
        u = np.array([b.x - a.x, b.y - a.y])
        u /= np.hypot(*u)
        c = cizgi.interpolate(s)
        p = (c.x, c.y)
        n += 1
        (d1, h1), (d2, h2) = kesit(p, (-u[1], u[0]), agac, geo, h, azami), kesit(p, (u[1], -u[0]), agac, geo, h, azami)
        if d1 is None or d2 is None:  # iki yanı da binalı olmayan kesit kanyon değildir
            tek += 1
            continue
        w = max(d1 + d2, .5)
        hw.append((h1 + h2) / 2 / w)
        svf.append(.5 * (d1 / np.hypot(d1, h1) + d2 / np.hypot(d2, h2)))
    if not hw:
        return dict(hw=np.nan, svf=np.nan, kesit=n, kanyon_payi=0.0)
    return dict(hw=round(float(np.median(hw)), 3), svf=round(float(np.median(svf)), 3), kesit=n, kanyon_payi=round(1 - tek / n, 2))


def hesapla(bina: gpd.GeoDataFrame, yol: gpd.GeoDataFrame, h) -> gpd.GeoDataFrame:
    if bina.crs != yol.crs or bina.crs is None or not bina.crs.is_projected:
        raise SystemExit("Bina ve yol aynı, metre birimli koordinat sisteminde olmalı.")
    h = np.asarray(h, float)
    iyi = np.isfinite(h) & (h > 0)
    geo = bina.geometry.values[iyi]
    agac, yol = STRtree(geo), yol.explode(index_parts=False).reset_index(drop=True)
    s = [segment(g, agac, geo, h[iyi]) for g in yol.geometry]
    for k in ("hw", "svf", "kesit", "kanyon_payi"):
        yol[k] = [x[k] for x in s]
    return yol


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("bina"), a.add_argument("yol"), a.add_argument("cikti")
    g = a.add_mutually_exclusive_group(required=True)
    g.add_argument("--yukseklik", help="bina yüksekliği sütunu (m)")
    g.add_argument("--kat", help="kat sayısı sütunu (kat başına 3 m varsayılır)")
    o = a.parse_args()
    b = gpd.read_file(o.bina)
    r = hesapla(b, gpd.read_file(o.yol), b[o.yukseklik] if o.yukseklik else b[o.kat].astype(float) * 3)
    r.to_file(o.cikti, driver="GPKG")
    print(f"{len(r)} segment, {int(r.hw.notna().sum())} tanesi kanyon. H/W ortancası {r.hw.median():.2f}")
