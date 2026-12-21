const button = "rounded px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function PointInputPanel({ text, setText, pointCount, onApply, onFile }) {
  return (
    <section className="border-t border-ink/10 px-5 py-4">
      <h2 className="mb-2 text-sm font-bold">Input manual ({pointCount} titik)</h2>
      <textarea value={text} onChange={(event) => setText(event.target.value)} rows={7} spellCheck={false}
        placeholder={"x y z\n1.5 2 -3\n..."} className="w-full rounded border border-ink/20 p-2 text-sm" />
      <p className="mt-1 text-xs text-ink/55">Satu titik per baris: x y z (pisah spasi, koma, atau titik koma). Baris berawalan # diabaikan.</p>
      <div className="mt-2 flex gap-2">
        <button onClick={onApply} className={`${button} bg-ink text-white hover:bg-ink/85`}>Terapkan</button>
        <label className={`${button} cursor-pointer border border-ink/20 hover:bg-paper`}>
          Unggah .txt
          <input type="file" accept=".txt,text/plain" onChange={onFile} className="hidden" />
        </label>
      </div>
    </section>
  );
}
