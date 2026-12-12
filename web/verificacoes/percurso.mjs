import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const servidor = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let navegador;
try {
  navegador = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  const pagina = await navegador.newPage();
  const erros = [];
  pagina.on('pageerror', erro => erros.push(erro.message));
  pagina.on('response', resposta => {
    if (resposta.status() >= 400) erros.push(resposta.url());
  });
  await pagina.goto('http://127.0.0.1:' + servidor.httpServer.address().port);
  async function conferirTela(nome) {
    const canvas = pagina.locator('canvas');
    try {
      await pagina.waitForFunction(rotulo => document.querySelector('canvas')?.getAttribute('aria-label') === rotulo,
        nome, { timeout: 20000 });
    } catch (erro) {
      const atual = await canvas.getAttribute('aria-label');
      throw new Error(`Tela esperada: ${nome}. Tela atual: ${atual}. Erros: ${erros.join(', ')}`, { cause: erro });
    }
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
  for (let fala = 2; fala <= 4; fala += 1) {
    await pagina.keyboard.press('Enter');
    await conferirTela(`Diálogo no Forte Miln · ${fala}/4`);
  }

  const oficina = 'Miln · Oficina de Cob · ';
  const biblioteca = 'Miln · Biblioteca do Duque · ';
  async function escolher(indice, tela) {
    for (let i = 0; i < indice; i += 1) await pagina.keyboard.press('ArrowRight', { delay: 50 });
    await pagina.keyboard.press('Enter', { delay: 50 });
    await conferirTela(tela);
  }

  await escolher(0, oficina + 'Observe a ward');
  await escolher(0, oficina + 'Reproduza a ward · 0/5');
  await escolher(0, oficina + 'Reproduza a ward · 1/5');
  await escolher(1, oficina + 'Corrija o próximo ponto · 1/5');
  await escolher(3, oficina + 'Reproduza a ward · 2/5');
  await escolher(2, oficina + 'Reproduza a ward · 3/5');
  await escolher(1, oficina + 'Reproduza a ward · 4/5');
  await escolher(0, oficina + 'Restaure a dobradiça');
  await escolher(0, oficina + 'Teste a proteção');
  await escolher(0, oficina + 'Proteção verificada');
  await escolher(0, biblioteca + 'Consulte os livros da Era da Ciência');
  await escolher(3, biblioteca + 'Conclua as leituras para abrir o atlas');
  await escolher(0, biblioteca + 'Leitura · Máquinas');
  await escolher(1, biblioteca + 'Leitura · Química');
  await escolher(2, biblioteca + 'Leitura · Medicina');
  await escolher(3, biblioteca + 'Abra o mapa de Thesa');
  await escolher(0, biblioteca + 'Localize Miln');
  await escolher(0, biblioteca + 'Tente outro marco para Miln');
  await escolher(2, biblioteca + 'Localize Newkirk');
  await escolher(3, biblioteca + 'Localize Tibbet');
  await escolher(1, biblioteca + 'Reconhecimento de Tibbet');
  await conferirTela(biblioteca + 'Reconhecimento de Tibbet · Voltar ao mapa');
  await escolher(0, biblioteca + 'Localize Angiers');
  await escolher(0, biblioteca + 'Copie o mapa para o diário');
  await escolher(0, biblioteca + 'Ronnell · A advertência');
  await escolher(0, biblioteca + 'Mery · O Cânone');
  await escolher(0, 'Transição · 1/2');
  await pagina.keyboard.press('Escape');
  await conferirTela('Fim da prévia · caminho para Krasia');
  await pagina.keyboard.press('j');
  await conferirTela('Diário de Arlen · Miln');
  await pagina.keyboard.press('Escape');
  await conferirTela('Fim da prévia · caminho para Krasia');
  assert.deepEqual(erros, []);
  console.log('Percurso pelo build de produção confirmado da abertura à saída de Miln, após oficina e biblioteca.');
} finally {
  await navegador?.close();
  await new Promise(resolve => servidor.httpServer.close(resolve));
}
