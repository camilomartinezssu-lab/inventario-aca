const url = process.env.URL || 'http://localhost:3000/productos';
const tiempos = []; let errores = 0; const inicio = performance.now();
await Promise.all(Array.from({ length: 20 }, async () => {
  for (let i = 0; i < 100; i++) {
    const t = performance.now();
    try { const r = await fetch(url); await r.text(); if (!r.ok) errores++; } catch { errores++; }
    tiempos.push(performance.now() - t);
  }
}));
tiempos.sort((a, b) => a - b);
console.log({ peticiones: tiempos.length, errores, p95_ms: +tiempos[Math.floor(tiempos.length * 0.95)].toFixed(1),
  rps: Math.round(tiempos.length / ((performance.now() - inicio) / 1000)) });
