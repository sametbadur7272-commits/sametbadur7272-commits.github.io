const t = require('node:test'), e = require('node:assert'), K = require('../kanyon.js');
const yakin = (a, b, h) => e.ok(Math.abs(a - b) <= h, `${a} ~ ${b}`);
t('yaz gündönümünde öğle güneşi: 90 - enlem + 23,44', () => { let m = 0; for (let s = 11; s < 15; s += 1 / 60) m = Math.max(m, K.gunes(2027, 6, 21, s, 38.419, 27.129, 3).yukseklik); yakin(m, 90 - 38.419 + 23.44, .2); });
t('ekinoksta güneş doğudan doğar', () => { let p = -1; for (let s = 5; s < 9; s += 1 / 60) { const g = K.gunes(2027, 3, 21, s, 38.419, 27.129, 3); if (p < 0 && g.yukseklik >= 0) yakin(g.azimut, 90, 1.5); p = g.yukseklik; } });
t('sabah doğuda, akşam batıda', () => { e.ok(K.gunes(2027, 7, 15, 9, 38.4, 27.1, 3).azimut < 180); e.ok(K.gunes(2027, 7, 15, 18, 38.4, 27.1, 3).azimut > 180); });
t('45° dik güneşte gölge bina boyu kadar', () => { const r = K.golge(10, 4, 20, 0, { yukseklik: 45, azimut: 270 }); yakin(r.genislik, 10, 1e-9); e.equal(r.soldan, true); e.equal(K.golgede(r, 9, 20), true); e.equal(K.golgede(r, 11, 20), false); });
t('sokak boyunca gelen güneş gölge düşürmez', () => yakin(K.golge(10, 10, 20, 90, { yukseklik: 40, azimut: 90 }).genislik, 0, 1e-9));
t('H/W 1 kanyonda ortadaki SVF 0,447', () => { yakin(K.svf(10, 10, 10, 5), Math.cos(Math.atan(2)), 1e-12); e.equal(K.svf(0, 0, 10, 5), 1); });
t('küre hava ile aynı sıcaklıktaysa Tmrt de aynı', () => { yakin(K.tmrt(30, 30, 1, .15, .95), 30, 1e-9); e.ok(K.tmrt(45, 32, 1, .15, .95) > 45); });
