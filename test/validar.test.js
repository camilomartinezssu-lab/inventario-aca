import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validar } from '../src/app.js';

test('unitaria: limpia el nombre y acepta datos válidos', () => {
  assert.deepEqual(validar({ nombre: '  Sal  ', cantidad: 0, precio: 900 }), { nombre: 'Sal', cantidad: 0, precio: 900 });
});
test('unitaria: rechaza nombre largo y cantidad decimal', () => {
  assert.throws(() => validar({ nombre: 'a'.repeat(81), cantidad: 1, precio: 1 }), /Nombre/);
  assert.throws(() => validar({ nombre: 'a', cantidad: 1.5, precio: 1 }), /Cantidad/);
});
