import assert from 'node:assert/strict';
import test from 'node:test';
import { criarAprendiz, DURACAO_ESTACA, passoAprendiz } from '../src/regras/aprendiz.js';

function estrada() {
  return passoAprendiz(criarAprendiz(), { avancar: true });
}

test('o diálogo inicial pausa a simulação e consome Espaço sem plantar estaca', () => {
  const inicial = criarAprendiz();
  assert.equal(passoAprendiz(inicial, { dx: 1 }).arlen.x, 85);
  const emJogo = passoAprendiz(inicial, { plantar: true });
  assert.equal(emJogo.dialogo, null);
  assert.equal(emJogo.estoque, 4);
  assert.equal(emJogo.estacas.length, 0);
  assert.equal(passoAprendiz(emJogo, { interagir: true }).dialogo.titulo, inicial.dialogo.titulo);
});

test('quatro estacas são consumidas e a quinta tentativa sinaliza estoque vazio', () => {
  const inicial = estrada();
  let estado = inicial;
  for (let unidade = 1; unidade <= 4; unidade += 1) {
    estado = passoAprendiz(estado, { plantar: true, dx: 1 });
    assert.equal(estado.estoque, 4 - unidade);
    assert.equal(estado.estacas.length, unidade);
    assert.equal(estado.evento, 'runa');
  }
  assert.equal(passoAprendiz(estado, { plantar: true }).evento, 'sem-estacas');
  assert.equal(inicial.estoque, 4);
  assert.equal(inicial.estacas.length, 0);
});

test('a estaca expira antes da colisão no 660º passo contado desde a colocação', () => {
  const inicial = { ...estrada(), demonios: [] };
  let estado = passoAprendiz(inicial, { plantar: true });
  assert.deepEqual(estado.estacas[0], { x: 102, y: 361, tempo: DURACAO_ESTACA - 1 });
  assert.equal(estado.protegido, true);
  for (let passo = 1; passo < DURACAO_ESTACA - 1; passo += 1) {
    estado = passoAprendiz(estado);
  }
  assert.equal(estado.estacas[0].tempo, 1);
  const demonio = { x: 82, y: 341, w: 40, h: 40, vel: 1.65 };
  estado = passoAprendiz({ ...estado, demonios: [demonio] });
  assert.equal(estado.estacas.length, 0);
  assert.equal(estado.protegido, false);
  assert.equal(estado.vida, 75);
});

test('os raios de proteção e repulsão excluem a borda', () => {
  const estado = estrada();
  const demonio = { x: 187, y: 341, w: 40, h: 40, vel: 1.65 };
  const comEstaca = (x) => ({ ...estado, demonios: [demonio], estacas: [{ x, y: 361, tempo: 4 }] });

  assert.equal(passoAprendiz(comEstaca(8)).protegido, true);
  assert.equal(passoAprendiz(comEstaca(7)).protegido, false);
  assert.equal(passoAprendiz(comEstaca(103)).demonios[0].x, 190);
  assert.equal(passoAprendiz(comEstaca(102)).demonios[0].x, 187);
});

test('Arlen para na muralha e chega por dentro do portão, acionando o diálogo uma vez', () => {
  const inicial = estrada();
  let estado = { ...inicial, arlen: { ...inicial.arlen, x: 701, y: 220 } };
  estado = passoAprendiz(estado, { dx: 1 });
  assert.equal(estado.arlen.x, 701);
  assert.equal(estado.chegou, false);
  estado = { ...estado, arlen: { ...estado.arlen, x: 710, y: 315 } };
  estado = passoAprendiz(estado, { dx: 1 });
  assert.equal(estado.chegou, true);
  assert.equal(estado.evento, 'nucleo');
  assert.equal(estado.protegido, true);
  assert.equal(estado.ragen.x, 795);
  const titulos = [];
  while (estado.dialogo) {
    titulos.push(estado.dialogo.titulo);
    estado = passoAprendiz(estado, { avancar: true });
  }
  assert.deepEqual(titulos, [
    'RAGEN (MENSAGEIRO)',
    'RAGEN — A PRIMEIRA GUERRA',
    'RAGEN — AS GUARDAS PERDIDAS',
    'RAGEN — O CAMINHO DE ARLEN',
  ]);
  assert.equal(estado.concluiu, true);
  assert.equal(estado.evento, 'reliquia');
  assert.equal(passoAprendiz(estado, { avancar: true }).evento, null);
});

test('o dano tem intervalo de 60 passos e reiniciar recompõe a fase após derrota', () => {
  const inicial = estrada();
  const demonio = { x: 82, y: 341, w: 40, h: 40, vel: 0 };
  let estado = { ...inicial, demonios: [demonio] };
  estado = passoAprendiz(estado);
  assert.equal(estado.vida, 75);
  assert.equal(estado.invulneravel, 60);

  for (let passo = 0; passo < 59; passo += 1) {
    estado = passoAprendiz(estado);
  }
  assert.equal(estado.vida, 75);
  assert.equal(passoAprendiz(estado).vida, 50);

  for (let passo = 0; passo < 121; passo += 1) {
    estado = passoAprendiz(estado);
  }
  assert.equal(estado.vida, 0);
  assert.equal(passoAprendiz(estado, { plantar: true }).estoque, 4);
  assert.deepEqual(passoAprendiz(estado, { reiniciar: true }), {
    ...criarAprendiz(),
    evento: 'reinicio',
  });
});

test('é possível chegar a Miln pelo caminho da estrada com o estado inicial', () => {
  let estado = estrada();
  for (let passo = 0; passo < 250 && !estado.chegou; passo += 1) {
    estado = passoAprendiz(estado, { dx: 1, plantar: passo === 130 });
  }
  assert.equal(estado.chegou, true);
  assert.equal(estado.estoque, 3);
  assert.ok(estado.vida > 0);
});
