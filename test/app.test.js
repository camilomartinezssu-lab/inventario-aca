import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { crearApp } from '../src/app.js';

const app = crearApp({ clave: 'prueba', silencio: true });
let base, token;
const pedir = (ruta, method = 'GET', body, t = token) => fetch(base + ruta, { method,
  headers: { authorization: `Bearer ${t}` }, body: typeof body === 'object' ? JSON.stringify(body) : body });
before(async () => { await new Promise((r) => app.listen(0, r)); base = `http://localhost:${app.address().port}`; });
after(() => app.close());

test('health y rutas desconocidas', async () => {
  assert.equal((await pedir('/health')).status, 200);
  assert.equal((await pedir('/nada')).status, 404);
});
test('flujo completo: login, crear, editar, borrar', async () => {
  token = (await (await pedir('/login', 'POST', { clave: 'prueba' })).json()).token;
  const p = { nombre: 'Arroz', cantidad: 10, precio: 2500 };
  assert.equal((await pedir('/productos', 'POST', p)).status, 201);
  assert.equal((await pedir('/productos/1', 'PUT', { ...p, cantidad: 4 })).status, 200);
  assert.equal((await (await pedir('/productos')).json())[0].cantidad, 4);
  assert.equal((await pedir('/productos/1', 'DELETE')).status, 200);
  assert.equal((await pedir('/productos/1', 'DELETE')).status, 404);
});
test('rechaza entradas inválidas y accesos sin permiso', async () => {
  const casos = [['{', 400], [{ nombre: '' }, 400], [{ nombre: 'a', cantidad: -1 }, 400],
    [{ nombre: 'a', cantidad: 1, precio: -1 }, 400], ['x'.repeat(11000), 413]];
  for (const [body, status] of casos) assert.equal((await pedir('/productos', 'POST', body)).status, status);
  assert.equal((await pedir('/productos', 'POST', {}, 'falso')).status, 401);
});
test('bloquea fuerza bruta en login', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await pedir('/login', 'POST', { clave: 'mal' })).status, 401);
  assert.equal((await pedir('/login', 'POST', { clave: 'mal' })).status, 429);
});
