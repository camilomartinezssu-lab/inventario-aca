import http from 'node:http';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';

const hash = (s) => createHash('sha256').update(String(s)).digest();
const log = (level, msg, extra = {}) => console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));
const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });

async function leerJson(req) {
  let cuerpo = '';
  for await (const parte of req) {
    cuerpo += parte;
    if (cuerpo.length > 10_000) throw fallo(413, 'Cuerpo demasiado grande');
  }
  try { return JSON.parse(cuerpo) ?? {}; } catch { throw fallo(400, 'JSON inválido'); }
}

export function validar({ nombre, cantidad, precio } = {}) {
  if (typeof nombre !== 'string' || !nombre.trim() || nombre.length > 80) throw fallo(400, 'Nombre inválido');
  if (!Number.isInteger(cantidad) || cantidad < 0) throw fallo(400, 'Cantidad inválida');
  if (!Number.isFinite(precio) || precio < 0) throw fallo(400, 'Precio inválido');
  return { nombre: nombre.trim(), cantidad, precio };
}

export function crearApp({ clave, silencio = false }) {
  const productos = new Map();
  const tokens = new Set();
  const intentos = new Map();
  let siguiente = 1;

  async function login(req) {
    const ip = req.socket.remoteAddress;
    if ((intentos.get(ip) ?? 0) >= 5) throw fallo(429, 'Demasiados intentos');
    const datos = await leerJson(req);
    if (!timingSafeEqual(hash(datos.clave), hash(clave))) {
      intentos.set(ip, (intentos.get(ip) ?? 0) + 1);
      throw fallo(401, 'Credenciales inválidas');
    }
    intentos.delete(ip);
    const token = randomBytes(24).toString('hex');
    tokens.add(token);
    return [200, { token }];
  }

  async function escribir(req, method, id) {
    if (!tokens.has(req.headers.authorization?.replace('Bearer ', ''))) throw fallo(401, 'No autorizado');
    if (id && !productos.has(id)) throw fallo(404, 'Producto no existe');
    if (method === 'DELETE') { productos.delete(id); return [200, { eliminado: id }]; }
    const producto = { id: id || siguiente, ...validar(await leerJson(req)) };
    if (!id) siguiente++;
    productos.set(producto.id, producto);
    return [id ? 200 : 201, producto];
  }

  const fijas = {
    'GET /health': () => [200, { estado: 'ok', uptime: process.uptime() }],
    'GET /productos': () => [200, [...productos.values()]],
    'POST /login': login,
    'POST /productos': (req) => escribir(req, 'POST', 0),
  };

  async function rutas(req) {
    const { method, url } = req;
    const fija = fijas[`${method} ${url}`];
    if (fija) return fija(req);
    const id = Number(/^\/productos\/(\d+)$/.exec(url)?.[1]);
    if (id && ['PUT', 'DELETE'].includes(method)) return escribir(req, method, id);
    throw fallo(404, 'No encontrado');
  }

  return http.createServer(async (req, res) => {
    let status, cuerpo;
    try { [status, cuerpo] = await rutas(req); } catch (e) {
      status = e.status ?? 500;
      cuerpo = { error: e.status ? e.message : 'Error interno' };
    }
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(cuerpo));
    if (!silencio) log(status >= 500 ? 'error' : 'info', 'request', { method: req.method, url: req.url, status });
  });
}
