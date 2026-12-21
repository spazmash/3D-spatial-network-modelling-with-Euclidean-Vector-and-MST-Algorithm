export function parsePoints(text) {
  const rows = text.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  return rows.map((line, index) => {
    const values = line.split(/[\s,;]+/).map(Number);
    if (values.length !== 3 || values.some(Number.isNaN)) {
      throw new Error(`Titik ke-${index + 1} tidak valid: "${line}". Format: x y z`);
    }
    return values;
  });
}
