// Kanyon-HVAC hesap motorunu tarayıcıda çalıştıran Web Worker (Pyodide).
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const durum = metin => postMessage({ tur: "durum", metin });

async function kur() {
  durum("Python tarayıcıya yükleniyor…");
  const { loadPyodide } = await import(PYODIDE + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: PYODIDE });
  durum("Hesap kütüphaneleri yükleniyor…");
  await py.loadPackage(["numpy", "pandas", "scipy", "shapely", "matplotlib", "fastapi", "pydantic"]);
  durum("İzmir hava ve bina verisi yükleniyor…");
  const r = await fetch(new URL("paket.zip", self.location.href));
  if (!r.ok) throw new Error("Hesap paketi indirilemedi.");
  py.unpackArchive(await r.arrayBuffer(), "zip", { extractDir: "/kanyon" });
  durum("Hesap motoru hazırlanıyor…");
  py.runPython(`
import os, sys, json, urllib.error, urllib.request
os.environ["MPLBACKEND"] = "Agg"
sys.path.insert(0, "/kanyon/src")
import js

class _Yanit:
    def __init__(self, metin): self._b = metin.encode("utf-8")
    def read(self): return self._b
    def __enter__(self): return self
    def __exit__(self, *a): return False

def _urlopen(req, timeout=45):
    # Worker içinde eşzamanlı istek: kütüphane kodu değişmeden çalışır
    x = js.XMLHttpRequest.new()
    x.open("POST" if req.data else "GET", req.full_url, False)
    x.timeout = int(timeout * 1000)
    if req.data:
        x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded")
    try:
        x.send(req.data.decode() if req.data else None)
    except Exception as exc:
        raise urllib.error.URLError(str(exc)) from exc
    if x.status != 200:
        raise urllib.error.URLError(f"HTTP {x.status}")
    return _Yanit(x.responseText)

urllib.request.urlopen = _urlopen
from fastapi import HTTPException
from pydantic import ValidationError
from kanyon_hvac import web_app as _w

def _cevapla(yol, govde):
    try:
        if yol == "catalogs":
            return json.dumps([200, _w.api_catalogs()])
        return json.dumps([200, _w.api_analyze(_w.AnalyzeRequest(**json.loads(govde)))], default=float)
    except ValidationError as exc:
        return json.dumps([422, {"detail": json.loads(exc.json(include_url=False, include_context=False))}])
    except HTTPException as exc:
        return json.dumps([exc.status_code, {"detail": exc.detail}])

def _dosya(run_id, tur):
    return str(_w._RUNS_DIR / run_id / _w._ARTIFACTS[tur][0])
`);
  return py;
}

const hazir = kur();
hazir.catch(() => {});
let sira = Promise.resolve();

onmessage = ({ data }) => {
  sira = sira.then(async () => {
    try {
      const py = await hazir;
      durum(data.yol === "analyze" ? "Hesaplanıyor…" : "");
      const [kod, govde] = JSON.parse(py.globals.get("_cevapla")(data.yol, data.govde || ""));
      const dosyalar = {};
      if (kod === 200 && data.yol === "analyze") {
        for (const tur of ["pdf", "epw", "idf"]) {
          const yol = py.globals.get("_dosya")(govde.run_id, tur);
          dosyalar[tur] = { ad: yol.split("/").pop(), veri: py.FS.readFile(yol) };
        }
      }
      durum("");
      postMessage({ tur: "cevap", no: data.no, kod, govde, dosyalar });
    } catch (e) {
      console.error(e);
      durum("");
      postMessage({ tur: "cevap", no: data.no, kod: 500, dosyalar: {},
        govde: { detail: "Hesap motoru çalışmadı. Sayfayı yenile; sürerse güncel bir Chrome, Edge, Firefox ya da Safari ile dene." } });
    }
  });
};
