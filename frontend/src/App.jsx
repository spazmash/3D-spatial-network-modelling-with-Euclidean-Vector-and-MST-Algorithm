import { useEffect, useState } from "react";
import Scene, { COLORS } from "./Scene.jsx";
import { api } from "./lib/api.js";
import { parsePoints } from "./lib/parsePoints.js";
import GeneratePointsPanel from "./components/GeneratePointsPanel.jsx";
import PointInputPanel from "./components/PointInputPanel.jsx";

const btn = "rounded px-3 py-2 text-sm font-semibold transition disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const section = "border-t border-ink/10 px-5 py-4";
const h = "mb-2 text-sm font-bold";

export default function App() {
  const [dist, setDist] = useState("random");
  const [n, setN] = useState(30);
  const [text, setText] = useState("0 0 0\n4 1 2\n-3 5 1\n6 -2 -4\n-5 -4 3\n2 6 -5");
  const [points, setPoints] = useState(() => parsePoints("0 0 0\n4 1 2\n-3 5 1\n6 -2 -4\n-5 -4 3\n2 6 -5"));
  const [result, setResult] = useState(null);
  const [distInfo, setDistInfo] = useState(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = (pts, txt) => {
    setPoints(pts); setText(txt); setResult(null); setDistInfo(null); setStep(0); setPlaying(false);
  };

  const guard = (fn) => async () => {
    setError(""); setBusy(true);
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const generate = guard(async () => {
    const { points } = await api("generate", { n, distribution: dist });
    reset(points, points.map((p) => p.join(" ")).join("\n"));
  });

  const applyText = () => {
    try {
      const pts = parsePoints(text);
      if (pts.length < 2) throw new Error("Minimal 2 titik.");
      setError(""); reset(pts, text);
    } catch (e) { setError(e.message); }
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const t = await f.text();
    setText(t);
    try { const pts = parsePoints(t); setError(""); reset(pts, t); } catch (err) { setError(err.message); }
    e.target.value = "";
  };

  const computeDistances = guard(async () => setDistInfo(await api("distances", { points })));

  const runMst = (algo) => guard(async () => {
    const r = await api(`mst/${algo}`, { points });
    setResult(r); setStep(0); setPlaying(true);
  })();

  useEffect(() => {
    if (!playing || !result) return;
    if (step >= result.edges.length) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), Math.max(30, 1500 / result.edges.length));
    return () => clearTimeout(t);
  }, [playing, step, result]);

  const algo = result?.algorithm;
  const accent = algo === "kruskal" ? "text-kruskal" : "text-prim";

  return (
    <div className="grid h-full lg:grid-cols-[380px_1fr]">
      <aside className="max-h-full overflow-y-auto border-r border-ink/10 bg-white lg:h-full">
        <header className="px-5 py-5">
          <h1 className="text-xl font-bold leading-tight">Minimum Spanning Tree di R³</h1>
          <p className="mt-1 text-sm text-ink/60">Hubungkan semua titik dengan total jarak Euclidean terpendek.</p>
        </header>

        <GeneratePointsPanel distribution={dist} setDistribution={setDist} count={n} setCount={setN} onGenerate={generate} busy={busy} />
        <PointInputPanel text={text} setText={setText} pointCount={points.length} onApply={applyText} onFile={onFile} />

        <div className={section}>
          <h2 className={h}>Hitung dan jalankan</h2>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={computeDistances} disabled={busy} className={`${btn} border border-ink/20 hover:bg-paper`}>Hitung jarak</button>
            <button onClick={() => runMst("prim")} disabled={busy} className={`${btn} bg-prim text-white hover:brightness-110`}>Prim</button>
            <button onClick={() => runMst("kruskal")} disabled={busy} className={`${btn} bg-kruskal text-white hover:brightness-110`}>Kruskal</button>
          </div>
          {error && <p role="alert" className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        </div>

        {distInfo && (
          <div className={section}>
            <h2 className={h}>Jarak antar titik</h2>
            <p className="text-sm">{distInfo.pairs} pasangan · min {distInfo.min} · maks {distInfo.max} · rata-rata {distInfo.mean}</p>
            {distInfo.matrix ? (
              <div className="mt-2 max-h-56 overflow-auto rounded border border-ink/10">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-paper"><tr><th className="p-1" />{distInfo.matrix.map((_, j) => <th key={j} className="p-1 font-semibold">{j}</th>)}</tr></thead>
                  <tbody>{distInfo.matrix.map((row, i) => (
                    <tr key={i} className="odd:bg-paper/50"><th className="bg-paper p-1 font-semibold">{i}</th>{row.map((v, j) => <td key={j} className={`p-1 text-right ${i === j ? "text-ink/30" : ""}`}>{v}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <p className="mt-1 text-xs text-ink/55">Matriks lengkap hanya ditampilkan untuk 30 titik atau kurang.</p>}
          </div>
        )}

        {result && (
          <div className={section}>
            <h2 className={`${h} ${accent}`}>Hasil {result.algorithm === "prim" ? "Prim" : "Kruskal"}</h2>
            <dl className="mb-3 grid grid-cols-3 gap-2 text-sm">
              <div><dt className="text-xs text-ink/55">Total bobot</dt><dd className="text-lg font-bold">{result.total_weight}</dd></div>
              <div><dt className="text-xs text-ink/55">Waktu</dt><dd className="text-lg font-bold">{result.time_ms} ms</dd></div>
              <div><dt className="text-xs text-ink/55">Sisi diperiksa</dt><dd className="text-lg font-bold">{result.edges_examined}</dd></div>
            </dl>
            <div className="max-h-56 overflow-auto rounded border border-ink/10">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-paper"><tr><th className="p-1 text-left">Urutan</th><th className="p-1">Sisi</th><th className="p-1 text-right">Jarak</th></tr></thead>
                <tbody>{result.edges.map((e, i) => (
                  <tr key={i} className={`odd:bg-paper/50 ${i === step - 1 ? "font-bold text-hot" : ""}`} style={i === step - 1 ? { color: COLORS.hot } : undefined}>
                    <td className="p-1">{i + 1}</td><td className="p-1 text-center">{e.source} – {e.target}</td><td className="p-1 text-right">{e.weight}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}
      </aside>

      <main className="relative h-[70vh] lg:h-full">
        <Scene points={points} edges={result?.edges ?? []} step={step} algorithm={algo} />
        <div className="pointer-events-none absolute left-4 top-4 rounded bg-white/85 px-3 py-2 text-xs shadow-sm">
          Seret untuk memutar · scroll untuk zoom · klik kanan untuk menggeser
        </div>
        {result && (
          <div className="absolute bottom-4 left-4 right-28 flex items-center gap-3 rounded bg-white/90 px-4 py-3 shadow-sm">
            <button onClick={() => { if (step >= result.edges.length) setStep(0); setPlaying((p) => !p); }}
              className={`${btn} bg-ink text-white`}>{playing ? "Jeda" : step >= result.edges.length ? "Ulangi" : "Putar"}</button>
            <input type="range" min={0} max={result.edges.length} value={step} aria-label="Langkah"
              onChange={(e) => { setPlaying(false); setStep(+e.target.value); }} className="flex-1" />
            <span className="w-20 text-right text-sm">{step} / {result.edges.length}</span>
          </div>
        )}
      </main>
    </div>
  );
}
