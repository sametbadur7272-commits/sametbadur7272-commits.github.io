import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import pytest
from shapely.geometry import LineString, box

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import olcum_kontrol as o
import segment_hw as s


def test_bilinen_kanyon():
    b = gpd.GeoDataFrame({"h": [12, 12]}, geometry=[box(0, 5, 100, 15), box(0, -15, 100, -5)], crs=5253)
    y = gpd.GeoDataFrame(geometry=[LineString([(0, 0), (100, 0)]), LineString([(300, 0), (400, 0)])], crs=5253)
    r = s.hesapla(b, y, b.h)
    assert r.hw[0] == pytest.approx(1.2) and r.svf[0] == pytest.approx(5 / np.hypot(5, 12), abs=1e-3)
    assert np.isnan(r.hw[1]) and r.kanyon_payi[1] == 0


def test_olcum_denetimi():
    t = pd.read_csv(Path(o.__file__).parent / "olcum_sablonu.csv").columns
    d = pd.DataFrame([dict(nokta="N1", zaman=z, hava_c=h, bagil_nem=50, ruzgar_ms=1, kure_c=40, kure_cap_m=.15, kure_eps=.95) for z, h in [("2027-07-01 12:00", 30), ("2027-07-01 12:10", 99), ("2027-07-01 12:40", 31)]])
    assert set(d.columns) <= set(t)
    r, u = o.denetle(d)
    assert list(r.gecerli) == [True, False, True] and np.isnan(r.tmrt_c[1]) and r.tmrt_c[0] > 40
    assert any("boşluk" in x for x in u) and any("hava_c" in x for x in u)
