// Hesap denetimi: yapay zekâ kullanmaz, yalnızca rapordaki sayıları karşılaştırır.
const Sayi = (() => {
  const oku = s => { const n = s.lastIndexOf('.'), v = s.lastIndexOf(','); if (n >= 0 && v >= 0) { const o = n > v ? '.' : ','; return +s.split(o === '.' ? ',' : '.').join('').replace(',', '.') } const a = n >= 0 ? '.' : v >= 0 ? ',' : ''; if (!a) return +s; const p = s.split(a); return p.length > 2 || (p[1].length === 3 && p[0].length < 4 && p[0] !== '0') ? +p.join('') : +p.join('.') };
  const N = '\\d+(?:[.,]\\d+)*', yaz = (v, k = 2) => v.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
  const kes = (t, a, b) => { a = Math.max(0, a); while (a > 0 && t[a - 1] !== ' ') a--; while (b < t.length && t[b] !== ' ') b++; return (a ? '… ' : '') + t.slice(a, b).trim() + (b < t.length ? ' …' : '') };
  const dizi = t => [...t.matchAll(new RegExp(`(^|[^\\d.,:/])(-\\s?)?(${N})(?![\\d/:])`, 'g'))].map(m => ({ v: oku(m[3]), eksi: !!m[2], ham: m[3], a: m.index + m[1].length, b: m.index + m[0].length }));
  function denetle(T, sade) {
    const S = [], ekle = (tur, b, ...k) => S.push({ tur, b, kan: k.map(([p, a]) => ({ p, a, ok: true })) }), alan = [];
    T.forEach((t, i) => {
      const d = sade(t), n = dizi(t), p = i + 1;
      // 1. Planlama alanının toplam büyüklüğü
      for (const m of d.matchAll(new RegExp(`(?:planlama alani|konu alan|alani?nin)[^.;]{0,40}toplam (?:buyuklugu|alani|yuzolcumu)[^.;]{0,60}?(${N}) ?m ?2`, 'g'))) alan.push({ v: oku(m[1]), p, a: kes(t, m.index, m.index + m[0].length) });
      // 2. Alan ile oran: toplamı 100 olan tabloda her satır yeniden hesaplanır
      const Tp = [...d.matchAll(/toplam (?=\d)/g)].flatMap(m => [...d.slice(m.index + 7, m.index + 100).matchAll(new RegExp(`(${N})(?: ?m ?2)?[*]?\\s*%?\\s*100(?:[.,]0+)?(?![\\d.,]*\\d)`, 'g'))].map(q => [oku(q[1]), m.index]));
      for (const [T0, son] of new Map(Tp)) { let iyi = 0; const kotu = []; for (let j = 0; j + 1 < n.length; j++) { const a = n[j], o = n[j + 1]; if (!/^\s?(?:m\s?²)?[\s%*]{1,4}$/.test(t.slice(a.b, o.a)) || a.a > son || son - a.a > 2500 || a.v < 20 || a.v >= T0 || o.v <= 0 || o.v >= 100) continue; const e = a.v / T0 * 100, f = Math.abs(o.v - e); if (f < .11) iyi++; else if (f > .3 && f / e < .15) kotu.push([a, o, e]) } if (iyi >= 2) for (const [a, o, e] of kotu) ekle('oran', `${a.ham} m² için oran ${o.ham} yazılmış, hesapla %${yaz(e)} çıkıyor.`, [p, kes(t, a.a - 25, o.b)]) }
      // 3. Fark sütunu: öneri eksi mevcut
      let dogru = 0; const ters = []; for (let j = 0; j + 2 < n.length; j++) { const [a, b, c] = n.slice(j, j + 3); if (b.a - a.b > 3 || c.a - b.b > 3 || c.v < .5 || Math.abs(Math.abs(b.v - a.v) - c.v) > .03) continue; (b.v < a.v) === c.eksi ? dogru++ : ters.push([a, c]) } if (ters.length >= 2 && ters.length > dogru) ekle('isaret', 'Fark sütununun işaretleri ters: artan alanlar eksi, azalanlar artı yazılmış.', [p, kes(t, ters[0][0].a - 15, ters[0][1].b)]);
      // 4. Emsal x alan = emsale esas inşaat alanı
      let em = 0; const ek = []; for (let j = 0; j + 2 < n.length; j++) { const [e, a, c] = n.slice(j, j + 3); if (e.v < .05 || e.v > 5 || !/[.,]\d\d?$/.test(e.ham) || a.v < 200 || c.v < 50 || !/^\s+$/.test(t.slice(e.b, a.a)) || !/^\s+$/.test(t.slice(a.b, c.a)) || (n[j + 3] && Math.abs(Math.abs(a.v - c.v) - n[j + 3].v) < .03)) continue; const f = Math.abs(e.v * a.v - c.v) / c.v; if (f < 5e-4) em++; else if (f < .03) ek.push([e, a, c]) } if (em) for (const [e, a, c] of ek) ekle('emsal', `Emsal ${e.ham} ile ${a.ham} m² çarpımı ${yaz(e.v * a.v)} m² eder, tabloda ${c.ham} yazıyor.`, [p, kes(t, e.a - 20, c.b)]);
      // 5. Bütün = parça + parça (aynı cümlede)
      const m2 = [...t.matchAll(new RegExp(`(${N})\\s?m\\s?[²2](?!\\d)|(${N}) (?=ve ${N}\\s?m\\s?[²2])`, 'g'))].map(m => ({ v: oku(m[1] || m[2]), ham: m[1] || m[2], a: m.index, b: m.index + m[0].length }));
      for (let j = 0; j + 2 < m2.length; j++) { const [x, a, b] = m2.slice(j, j + 3), q = a.v + b.v, f = Math.abs(q - x.v); if (b.b - x.a < 320 && !/%|k[ıi]sm/i.test(t.slice(x.a, b.b + 20)) && !(m2[j + 3] && m2[j + 3].a - b.b < 60) && a.v < x.v && b.v < x.v && f > .05 && f / x.v < .01) ekle('parca', `${a.ham} ve ${b.ham} toplamı ${yaz(q)} m² eder, bütün için ${x.ham} m² yazılmış.`, [p, kes(t, x.a - 30, b.b)]) }
    });
    const en = alan[0], fr = en && alan.find(a => { const o = Math.abs(a.v - en.v) / en.v; return o > 1e-5 && o < .05 });
    if (fr) S.unshift({ tur: 'alan', b: `Planlama alanı iki yerde farklı: ${yaz(en.v)} m² ve ${yaz(fr.v)} m².`, kan: [en, fr].map(({ p, a }) => ({ p, a, ok: true })) });
// Aynı büyüklük bir yerde tek rakam farklı mı yazılmış?
    const G = new Map(); T.forEach((t, i) => { for (const m of t.matchAll(/(?<![\d.,])(\d{1,3}(?:[.,]\d{3})+[.,]\d{2}|\d{4,}[.,]\d{2})(?![\d.,]*\d)/g)) { const v = oku(m[1]), a = v.toFixed(2); if (v >= 1000 && !a.endsWith('.00')) (G.get(a) || G.set(a, []).get(a)).push({ p: i + 1, ham: m[1], son: t.slice(m.index + m[0].length, m.index + m[0].length + 6), a: kes(t, m.index - 55, m.index + m[0].length + 20) }) } });
    const K = [...G.keys()]; for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) { const x = K[a], y = K[b], f = Math.abs(x - y); if (x.length !== y.length || f < .015 || f / x > .01) continue; let d = 0; for (let j = 0; j < x.length; j++) if (x[j] !== y[j]) d++; if (d !== 1) continue;
      const [A, B] = [G.get(x), G.get(y)]; const mt = q => /^[^\d]{0,2}m\s?[²2]/.test(q.son); if (A.some(q => B.some(w => w.p === q.p)) && !(Math.max(A.length, B.length) > 2 && Math.min(A.length, B.length) === 1 && [...A, ...B].every(mt))) continue; // aynı sayfada yan yana iki ayrı değer olabilir
      const u = `Aynı büyüklük iki farklı yazılmış olabilir: ${A[0].ham} (s. ${A[0].p}) ve ${B[0].ham} (s. ${B[0].p}).`; if (!S.some(q => q.tur === 'alan' && q.b.includes(yaz(+x)) && q.b.includes(yaz(+y)))) S.push({ tur: 'yazim', b: u, kan: [A[0], B[0]].map(({ p, a }) => ({ p, a, ok: true })) }) }
        return S;
  }
  // Raporda geçen emsal ve kat değerleri
  const yapi = (T, sade) => { const o = new Map(); T.forEach((t, i) => { for (const m of sade(t).matchAll(/(?:emsal|\be|\bkaks) ?[=:] ?(\d(?:[.,]\d+)?)/g)) { const v = oku(m[1].replace(',', '.')); if (!o.has(v)) o.set(v, i + 1) } }); return [...o] };
  return { denetle, yapi, oku, yaz };
})();
if (typeof module !== 'undefined') module.exports = Sayi;
