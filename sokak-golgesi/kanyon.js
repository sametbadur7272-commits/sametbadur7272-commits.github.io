/* Sokak kanyonu hesapları (MIT). Tarayıcı ve Node. Açılar derece, uzunluklar m. */
(function (kok) {
  'use strict';
  const R = Math.PI / 180;
  // Güneşin yüksekliği ve kuzeyden saat yönünde açısı (NOAA yaklaşık bağıntıları, hata yaklaşık 0,5°'nin altında)
  function gunes(yil, ay, gun, saat, enlem, boylam, utc) {
    const n = Math.round((Date.UTC(yil, ay - 1, gun) - Date.UTC(yil, 0, 1)) / 864e5) + 1, g = 2 * Math.PI / 365 * (n - 1 + (saat - 12) / 24);
    const et = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const d = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const h = ((saat * 60 + et + 4 * boylam - 60 * utc) / 4 - 180) * R, f = enlem * R;
    const yuk = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h));
    const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(h));
    return { yukseklik: yuk / R, azimut: (az / R + 360) % 360 };
  }
  /* Kesit: sokağın "yon" doğrultusuna bakınca solda hSol, sağda hSag yüksekliğinde sürekli bina, aralarında w.
     Dönüş: gölge soldan mı düşüyor, z yüksekliğinde gölgenin genişliği (m) ve payı (0-1). */
  function golge(hSol, hSag, w, yon, g, z) {
    if (g.yukseklik <= 0) return { gece: true, pay: 1, genislik: w, soldan: true };
    const s = Math.sin((g.azimut - yon) * R), soldan = s < 0; // güneş solda ise gölgeyi soldaki bina düşürür
    const b = Math.max(0, (soldan ? hSol : hSag) - (z || 0)) * Math.abs(s) / Math.tan(g.yukseklik * R), t = Math.min(w, b);
    return { gece: false, soldan, genislik: t, pay: t / w };
  }
  const golgede = (r, x, w) => r.gece || (r.soldan ? x < r.genislik : w - x < r.genislik);
  // Gökyüzü görünürlüğü: sonsuz uzun kanyonda, sol duvardan x uzaktaki zemin noktası
  const svf = (hSol, hSag, w, x) => 0.5 * (x / Math.hypot(x, hSol) + (w - x) / Math.hypot(w - x, hSag));
  // Küre termometreden ortalama ışıma sıcaklığı. iso: ISO 7726 zorlanmış taşınım; gri: Thorsson ve ark. 2007 (38 mm gri küre)
  function tmrt(tg, ta, v, cap, eps, yontem) {
    const k = yontem === 'gri' ? 1.335e8 * Math.pow(v, 0.71) : 1.1e8 * Math.pow(v, 0.6);
    return Math.pow(Math.pow(tg + 273.15, 4) + k / (eps * Math.pow(cap, 0.4)) * (tg - ta), 0.25) - 273.15;
  }
  // Stewart ve Oke 2012: yalnızca H/W ve bina yüksekliği aralıkları
  const LCZ = [['1 · sık, yüksek', 2, 99, 25, 999], ['2 · sık, orta yükseklik', .75, 2, 10, 25], ['3 · sık, alçak', .75, 1.5, 3, 10], ['4 · açık, yüksek', .75, 1.25, 25, 999], ['5 · açık, orta yükseklik', .3, .75, 10, 25], ['6 · açık, alçak', .3, .75, 3, 10], ['7 · hafif yapı, alçak', 1, 2, 2, 4], ['8 · geniş, alçak', .1, .3, 3, 10], ['9 · seyrek', .1, .25, 3, 10]];
  const lcz = (hw, h) => LCZ.filter(l => hw >= l[1] && hw <= l[2] && h >= l[3] && h <= l[4]).map(l => l[0]);
  const api = { gunes, golge, golgede, svf, tmrt, lcz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Kanyon = api;
})(typeof self !== 'undefined' ? self : this);
