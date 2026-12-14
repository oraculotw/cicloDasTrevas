import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarWardsAnoch } from '../src/puzzle-anoch.js';

test('discos vazios não contam como wards encaixadas', () => {
  assert.deepEqual(avaliarWardsAnoch([-1, -1, -1]), {
    corretos: [false, false, false], preenchidos: 0, completo: false,
  });
});

test('marca cada posição correta para dar feedback parcial', () => {
  assert.deepEqual(avaliarWardsAnoch([0, 2, 1]), {
    corretos: [true, false, false], preenchidos: 3, completo: false,
  });
});

test('reconhece a sequência indicada pelo mapa', () => {
  assert.deepEqual(avaliarWardsAnoch([0, 1, 2]), {
    corretos: [true, true, true], preenchidos: 3, completo: true,
  });
});

test('permite avaliar discos parcialmente preenchidos', () => {
  assert.deepEqual(avaliarWardsAnoch([0, -1, 2]), {
    corretos: [true, false, true], preenchidos: 2, completo: false,
  });
});
