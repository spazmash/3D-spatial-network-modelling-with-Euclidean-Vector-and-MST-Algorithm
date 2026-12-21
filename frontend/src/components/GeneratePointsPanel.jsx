const distributions = [
  { id: "random", label: "Acak", hint: "Seragam di dalam kubus" },
  { id: "cluster", label: "Mengelompok", hint: "Beberapa gugus padat" },
  { id: "elongated", label: "Memanjang", hint: "Sebaran di sekitar satu garis" },
];

const button = "rounded px-3 py-2 text-sm font-semibold transition disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function GeneratePointsPanel({ distribution, setDistribution, count, setCount, onGenerate, busy }) {
  return (
    <section className="border-t border-ink/10 px-5 py-4">
      <h2 className="mb-2 text-sm font-bold">Buat titik acak</h2>
      <div className="mb-3 grid grid-cols-[1fr_1.25fr_1fr] gap-2">
        {distributions.map((item) => (
          <button key={item.id} title={item.hint} onClick={() => setDistribution(item.id)}
            className={`${button} w-full text-center border ${distribution === item.id ? "border-ink bg-ink text-white" : "border-ink/20 hover:bg-paper"}`}>
            {item.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-3 text-sm">
        Jumlah titik
        <input type="number" min={2} max={1000} value={count}
          onChange={(event) => setCount(Math.max(2, Math.min(1000, +event.target.value || 2)))}
          className="w-20 rounded border border-ink/20 px-2 py-1" />
        <button onClick={onGenerate} disabled={busy} className={`${button} ml-auto bg-ink text-white hover:bg-ink/85`}>Buat titik</button>
      </label>
    </section>
  );
}
