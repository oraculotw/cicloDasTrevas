import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const servidor = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let navegador;
try {
  navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  const erros = [];
  pagina.on('pageerror', erro => erros.push(erro.message));
  pagina.on('response', resposta => {
    if (resposta.status() >= 400) erros.push(resposta.url());
  });
  await pagina.goto('http://127.0.0.1:' + servidor.httpServer.address().port);
  async function conferirTela(nome) {
    await pagina.waitForFunction(rotulo => document.querySelector('canvas')?.getAttribute('aria-label') === rotulo,
      nome, { timeout: 20000 });
  }
  await conferirTela('Ciclo das Trevas — abertura');
  await pagina.keyboard.press('Enter');
  await conferirTela('Ciclo das Trevas — menu');
  await pagina.keyboard.press('Enter');
  await conferirTela('Prólogo · 1/3');
  await pagina.keyboard.press('Escape');
  await conferirTela('Estrada de Miln · instruções de Ragen');
  await pagina.keyboard.press('Enter');
  await conferirTela('Estrada de Miln · estacas 4/4');
  await pagina.keyboard.press('Space');
  await pagina.keyboard.down('ArrowRight');
  await conferirTela('Diálogo no Forte Miln · 1/4');
  await pagina.keyboard.up('ArrowRight');
  assert.deepEqual(erros, []);
  console.log('Percurso pelo build de produção confirmado até o diálogo em Forte Miln.');
} finally {
  await navegador?.close();
  await new Promise(resolve => servidor.httpServer.close(resolve));
}
