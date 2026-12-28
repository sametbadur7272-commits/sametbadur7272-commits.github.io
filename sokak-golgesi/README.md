# Sokak gölgesi ve ısıl konfor hazırlık araçları

Konak'ta sokak kanyonu ve yaya ısıl konforu üzerine TÜBİTAK 2209-A başvurum için hazırladığım açık araçlar. **Başvuru aşamasında; ölçüm sonucu ya da bulgu yok.**

- Canlı sayfa: https://sametbadur.vercel.app/sokak-golgesi/
- Proje: https://sametbadur.vercel.app/projeler/konak-isil-konfor/

| Dosya | İş |
|---|---|
| `index.html`, `kanyon.js` | Gölge, H/W, gökyüzü görünürlüğü (SVF) ve Tmrt hesabı |
| `segment_hw.py` | Bina ve yol verisinden her sokağın H/W ve SVF değeri |
| `olcum_sablonu.csv` | Saha ölçüm şablonu (6 nokta, 10 dakikalık kayıt düzeni) |
| `olcum_kontrol.py` | Ölçüm dosyasını denetler, Tmrt ekler |
| `testler/` | 9 test |

```bash
pip install geopandas pandas pytest
python segment_hw.py binalar.gpkg yollar.gpkg sokaklar.gpkg --kat kat_sayisi
python olcum_kontrol.py olcum.csv sonuc.csv
node --test testler/kanyon.test.js && python -m pytest -q testler
```

**Yöntem:** güneş konumu NOAA yaklaşık bağıntıları; SVF sonsuz uzun kanyon; Tmrt ISO 7726 ve Thorsson ve ark. (2007); LCZ aralıkları Stewart ve Oke (2012).

**Sınırlılık:** Ağaç, tente, kavşak ve hava sıcaklığı gölge hesabında yok. UTCI ve model karşılaştırması ölçüm sonrasına bırakıldı.

Kod: MIT. Yapay zekâ desteğiyle yazıldı.
