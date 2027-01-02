// Adil Dönüşüm hesap motorunu tarayıcıda çalıştıran Web Worker (Pyodide).
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const durum = metin => postMessage({ tur: "durum", metin });

async function kur() {
  durum("Python tarayıcıya yükleniyor…");
  const { loadPyodide } = await import(PYODIDE + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: PYODIDE });
  durum("Hesap kütüphaneleri yükleniyor…");
  await py.loadPackage(["numpy", "scipy", "shapely", "matplotlib", "pydantic"]);
  const r = await fetch(new URL("paket.zip", self.location.href));
  if (!r.ok) throw new Error("Hesap paketi indirilemedi.");
  py.unpackArchive(await r.arrayBuffer(), "zip", { extractDir: "/adil" });
  durum("Hesap motoru hazırlanıyor…");
  py.runPython(`
import os, sys, json
os.environ["MPLBACKEND"] = "Agg"
sys.path.insert(0, "/adil/src")
from pydantic import ValidationError
from adil_donusum import analysis as _a

def _cevapla(yol, govde):
    """(kod, json metni ya da None, dosya ya da None) döndürür."""
    try:
        if yol.startswith("default?dataset="):
            return 200, json.dumps(_a.default_payload(yol.split("=", 1)[1]), default=float), None
        istek = _a.SimulateRequest(**json.loads(govde or "{}"))
        veri = _a.load_dataset(istek.dataset_id)
        if yol == "simulate":
            return 200, json.dumps(_a.simulate(veri, istek), default=float), None
        if yol == "report.pdf":
            return 200, None, _a.report_pdf(veri, istek)
        if yol == "export.csv":
            return 200, None, _a.export_csv(veri, istek)
        return 404, json.dumps({"detail": "Bu özellik deneme sürümünde yok."}), None
    except ValidationError:
        return 422, json.dumps({"detail": "Girilen değer geçersiz."}), None
    except KeyError as exc:
        return 404, json.dumps({"detail": str(exc.args[0])}), None
    except (ValueError, RuntimeError) as exc:
        return 400, json.dumps({"detail": str(exc)}), None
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
      durum("Hesaplanıyor…");
      const sonuc = py.globals.get("_cevapla")(data.yol, data.govde || "");
      const [kod, metin, dosya] = sonuc.toJs();
      sonuc.destroy();
      durum("");
      postMessage({ tur: "cevap", no: data.no, kod, govde: metin ?? dosya });
    } catch (e) {
      console.error(e);
      durum("");
      postMessage({ tur: "cevap", no: data.no, kod: 500,
        govde: JSON.stringify({ detail: "Hesap motoru çalışmadı. Sayfayı yenile; sürerse güncel bir Chrome, Edge, Firefox ya da Safari ile dene." }) });
    }
  });
};
