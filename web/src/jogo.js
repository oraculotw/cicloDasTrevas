import * as Phaser from 'phaser/dist/phaser.esm.js';
import {
  criarAprendiz, passoAprendiz, LARGURA, ALTURA,
  OBSTACULOS, MURALHAS, ZONA_FORTE, RAIO_PROTECAO,
} from './regras/aprendiz.js';
import { avaliarWardsAnoch } from './puzzle-anoch.js';
import { criarCenaFormacaoMiln } from './formacao-miln.js';
import { criarCenaClareiraIsometrica } from './clareira-isometrica.js';
import { criarCenaJardir } from './jardir-campanha.js';

const FUNDO = new URL('../imagens/fundo_abertura_runas.png', import.meta.url).href;
const ARLEN = new URL('../imagens/arlen.jpeg', import.meta.url).href;
const FUNDO_ANOCH = new URL('../imagens/anoch-ruinas.png', import.meta.url).href;
const MANETA_SPRITESHEET = new URL('../imagens/maneta-spritesheet.png', import.meta.url).href;
const ESTRADA_MILN = new URL('../imagens/estrada-miln.png', import.meta.url).href;
const GUARDA_ESTACA = new URL('../imagens/guardas-estaca.png', import.meta.url).href;
const WARD_FORBIDDANCE = new URL('../imagens/wards/sprites/forbiddance-ward.png', import.meta.url).href;
const WARD_DEFENSE_KEY = new URL('../imagens/wards/sprites/defense-key-ward.png', import.meta.url).href;
const WARD_SILENCE = new URL('../imagens/wards/sprites/silence-ward.png', import.meta.url).href;
const ARLEN_ESTRADA_SPRITESHEET = new URL('../imagens/arlen-estrada-spritesheet.png', import.meta.url).href;
const ARLEN_PROTEGIDO_SPRITESHEET = new URL('../imagens/arlen-protegido-spritesheet.png', import.meta.url).href;
const FUNDO_CUTTER_HOLLOW = new URL('../imagens/cutters-hollow-dawn.png', import.meta.url).href;
const LEESHA_CUTTER_SPRITESHEET = new URL('../imagens/leesha-spritesheet.png', import.meta.url).href;
const ROJER_CUTTER_SPRITESHEET = new URL('../imagens/rojer-spritesheet.png', import.meta.url).href;
const MORADOR_FERIDO_SPRITESHEET = new URL('../imagens/cutter-morador-ferido.png', import.meta.url).href;
const TRABALHADOR_CUTTER_SPRITESHEET = new URL('../imagens/cutter-trabalhador.png', import.meta.url).href;
const RAGEN_ESTRADA = new URL('../imagens/ragen-estrada.png', import.meta.url).href;
const CUTSCENE_NOITE = new URL('../imagens/cutscene-noite.png', import.meta.url).href;
const CUTSCENE_TIBBET = new URL('../imagens/cutscene-tibbet.png', import.meta.url).href;
const CUTSCENE_TRAGEDIA = new URL('../imagens/cutscene-tragedia.png', import.meta.url).href;
const CUTSCENE_ANOCH = new URL('../imagens/cutscene-anoch.png', import.meta.url).href;
const PASSO = 1000 / 60;
const ANOCH_LARGURA = 1900;
const ANOCH_ALTURA = 1400;
const AZUL = '#84e8fa';
const GELO = '#ebf5ff';
const CINZA = '#accee2';
const OURO = '#f1cb87';
const VIDA_PROTEGIDO = 100;
const VIDA_ONE_ARM_ANOCH = VIDA_PROTEGIDO * 2;

function sobrepoeRetangulos(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function registrarAnimacoesCutter(cena) {
  const direcoes = [['baixo', 0], ['direita', 4], ['cima', 8], ['esquerda', 12]];
  const personagens = [
    ['leesha', 'cutter-leesha', 'leesha-spritesheet', 'andar'],
    ['rojer', 'cutter-rojer', 'rojer-spritesheet', 'andar'],
    ['ferido', 'cutter-ferido', 'cutter-morador-ferido', 'respirar'],
    ['trabalhador', 'cutter-trabalhador', 'cutter-trabalhador', 'reparar'],
  ];
  personagens.forEach(([, prefixo, textura, acao]) => direcoes.forEach(([direcao, inicio]) => {
    const chave = `${prefixo}-${acao}-${direcao}`;
    if (cena.anims.exists(chave)) return;
    const quadros = cena.anims.generateFrameNumbers(textura,
      { start: inicio, end: inicio + 3 });
    const sequencia = acao === 'respirar'
      ? [quadros[0], quadros[2]].flatMap((quadro) => Array.from({ length: 15 }, () => ({ ...quadro })))
      : quadros.flatMap((quadro) => Array.from({ length: 5 }, () => ({ ...quadro })));
    cena.anims.create({ key: chave, frames: sequencia, frameRate: 30, repeat: -1 });
  }));
}

function pontoDentroDoPoligono(ponto, vertices) {
  let dentro = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i, i += 1) {
    const [xi, yi] = vertices[i];
    const [xj, yj] = vertices[j];
    const cruza = (yi > ponto.y) !== (yj > ponto.y) &&
      ponto.x < ((xj - xi) * (ponto.y - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
}

const PROLOGO = [
  ['PRÓLOGO — O RETORNO DA NOITE', 'noite',
    'Todas as noites, quando o sol se põe sobre Thesa, uma névoa gélida ergue-se do solo trazendo os Terraítas — demônios de pedra, fogo e vento que caçam tudo o que vive.'],
  ['PRÓLOGO — O RANCHO DO TIBBET', 'rancho',
    'No isolado Rancho do Tibbet, o jovem Arlen cresceu entre lavouras e cercas de guardas pintadas por seu pai, Jeph — acreditando que as runas eram invencíveis.'],
  ['PRÓLOGO — O PREÇO DO MEDO', 'tragedia',
    'Certa noite, o cachorro da família ficou preso fora do círculo. Enquanto Jeph recuava paralisado pelo pavor, a mãe de Arlen correu para salvá-lo — e tombou diante de um Terraíta. Naquela noite, Arlen jurou nunca mais se esconder.'],
];

const TRANSICAO = [
  ['ATO II — O MENSAGEIRO', 'arlen',
    'Adulto jovem, depois de deixar Tibbet’s Brook ainda menino e passar anos aprendendo e viajando com Ragen, Arlen tornou-se um mensageiro experiente. Conhece as guardas defensivas, mas ainda não carrega runas de combate tatuadas no corpo.'],
  ['ATO II — O CAMINHO ATÉ KRASIA', 'arlen',
    'Antes de alcançar Anoch, Arlen precisa cruzar o deserto e chegar a Krasia. Lá, Abban pode ajudá-lo a encontrar mapas antigos — e Jardir verá o mensageiro lutar quando One Arm atacar os portões.'],
];

const QUADROS_NARRATIVOS = {
  noite: 'cutscene-noite',
  rancho: 'cutscene-tibbet',
  tragedia: 'cutscene-tragedia',
  arlen: 'cutscene-anoch',
};

const SONS = {
  dialogo: [440, 520, 0.05, 'triangle'],
  runa: [580, 920, 0.14, 'sine'],
  dano: [140, 55, 0.20, 'triangle'],
  nucleo: [520, 1040, 0.18, 'sine'],
  reliquia: [261, 784, 0.45, 'sine'],
};

const avancar = (codigo) => ['Enter', 'Space', 'KeyE'].includes(codigo);

function painel(cena, x, y, w, h) {
  return cena.add.rectangle(x, y, w, h, 0x091522, 0.96)
    .setOrigin(0).setStrokeStyle(1, 0x47768b);
}

function texto(cena, x, y, valor, estilo = {}) {
  return cena.add.text(x, y, valor, {
    color: GELO, fontSize: '17px', fontFamily: 'Arial, sans-serif', ...estilo,
  });
}

function titulo(cena, x, y, valor, estilo = {}) {
  return texto(cena, x, y, valor, {
    color: AZUL, fontFamily: 'Georgia, serif', fontSize: '25px', ...estilo,
  });
}

function poligono(g, cor, pontos, alpha = 1) {
  g.fillStyle(cor, alpha).fillPoints(pontos.map(([x, y]) => ({ x, y })), true);
}

function retangulo(g, corpo, cor, borda) {
  const { x, y, w, h } = corpo;
  g.fillStyle(cor).fillRect(x, y, w, h).lineStyle(1, borda).strokeRect(x, y, w, h);
}

function som(cena, nome) {
  const receita = SONS[nome];
  const contexto = cena.sound.context;
  if (!receita || cena.sound.mute || contexto?.state !== 'running') return;

  const [inicio, fim, duracao, tipo] = receita;
  const agora = contexto.currentTime;
  const oscilador = contexto.createOscillator();
  const volume = contexto.createGain();
  oscilador.type = tipo;
  oscilador.frequency.setValueAtTime(inicio, agora);
  oscilador.frequency.linearRampToValueAtTime(fim, agora + duracao);
  volume.gain.setValueAtTime(0.0001, agora);
  volume.gain.exponentialRampToValueAtTime(0.10, agora + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);
  oscilador.connect(volume);
  volume.connect(contexto.destination);
  const silenciar = (gerenciador, mudo) => {
    if (mudo) oscilador.stop();
  };
  cena.sound.on('mute', silenciar);
  oscilador.onended = () => {
    cena.sound.off('mute', silenciar);
    oscilador.disconnect();
    volume.disconnect();
  };
  oscilador.start(agora);
  oscilador.stop(agora + duracao);
}

class Tela extends Phaser.Scene {
  rotular(rotulo) {
    this.game.canvas.setAttribute('aria-label', rotulo);
  }

  teclado(acao) {
    const capturas = [
      Phaser.Input.Keyboard.KeyCodes.SPACE, Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN, Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
    ];
    this.input.keyboard.addCapture(capturas);
    const ouvir = (evento) => {
      if (evento.repeat || evento.ctrlKey || evento.metaKey || evento.altKey) return;
      if (evento.code === 'KeyM') {
        this.sound.setMute(!this.sound.mute);
        this.indicarSom();
        if (this.etapa === 'abertura') acao(evento.code);
        return;
      }
      acao(evento.code);
    };
    this.input.keyboard.on('keydown', ouvir);
    this.events.once('shutdown', () => this.input.keyboard.off('keydown', ouvir));
  }

  indicadorSom(x = 864, y = 619) {
    this.statusSom = texto(this, x, y, '', { fontSize: '13px', color: CINZA })
      .setOrigin(1, 0).setDepth(30);
    this.indicarSom();
  }

  indicarSom() {
    this.statusSom?.setText(this.sound.mute ? 'M · Som desligado' : 'M · Som ligado');
  }
}

class Menu extends Tela {
  constructor() {
    super('menu');
  }

  preload() {
    this.load.image('capa', FUNDO);
    this.load.image('arlen-folha', ARLEN);
  }

  create() {
    if (new URLSearchParams(window.location.search).get('cena') === 'clareira-isometrica'
      && !this.registry.get('atalhoClareiraVisitado')) {
      this.registry.set('atalhoClareiraVisitado', true);
      this.scene.start('clareira-isometrica', { previsualizacaoCombate: true });
      return;
    }
    this.etapa = 'abertura';
    this.rotular('Ciclo das Trevas — abertura');
    this.selecionado = 0;
    if (this.textures.exists('capa')) {
      this.add.image(0, 0, 'capa').setOrigin(0).setDisplaySize(LARGURA, ALTURA);
    } else {
      titulo(this, 450, 235, 'O Ciclo das Trevas', { fontSize: '60px' }).setOrigin(0.5);
    }
    this.add.rectangle(239, 532, 422, 46, 0x071321).setOrigin(0);
    this.opcoes = this.add.container().setVisible(false);
    this.opcoes.add(painel(this, 400, 325, 478, 301));
    this.itens = [
      'Iniciar jornada',
      'Controles',
      'Prévia de teste · O Protegido salva Leesha e Rojer',
      'Teste de área · Cutter’s Hollow',
      'Testes visuais',
      'Voltar à abertura',
    ].map((rotulo, i) => {
      const item = texto(this, 422, 340 + 47 * i, rotulo, {
        fontFamily: 'Georgia, serif', fontSize: i === 2 ? '15px' : i === 3 ? '18px' : '20px',
      }).setInteractive({ useHandCursor: true });
      item.on('pointerover', () => {
        this.selecionado = i;
        this.atualizarSelecao();
      });
      item.on('pointerdown', () => {
        this.selecionado = i;
        this.escolher();
      });
      this.opcoes.add(item);
      return { item, rotulo };
    });
    this.abertura = this.add.container();
    this.abertura.add(this.add.rectangle(228, 527, 444, 52, 0x071321, 0.98)
      .setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.abrir()));
    this.abertura.add(texto(this, 450, 553, 'Pressione uma tecla para abrir o menu', {
      color: AZUL, fontSize: '18px',
    }).setOrigin(0.5));
    this.testesVisuais = this.add.container().setVisible(false);
    this.testesVisuais.add(this.add.rectangle(0, 0, LARGURA, ALTURA, 0x090e13, 0.83).setOrigin(0));
    this.testesVisuais.add(painel(this, 190, 164, 520, 302));
    this.testesVisuais.add(titulo(this, 225, 198, 'Testes visuais · Cutter’s Hollow'));
    this.opcoesVisuais = ['Cena isométrica', 'Prévia atual', 'Voltar ao menu'].map((rotulo, indice) => {
      const y = 254 + 59 * indice;
      const area = painel(this, 222, y, 456, 48).setInteractive({ useHandCursor: true });
      const legenda = texto(this, 243, y + 13, rotulo);
      area.on('pointerdown', () => {
        this.selecionadoVisual = indice;
        this.escolherVisual();
      });
      this.testesVisuais.add([area, legenda]);
      return { area, legenda };
    });
    this.controles = this.add.container().setVisible(false);
    this.controles.add(this.add.rectangle(0, 0, LARGURA, ALTURA, 0x02070d, 0.84).setOrigin(0));
    this.controles.add(painel(this, 172, 153, 556, 356));
    this.controles.add(titulo(this, 204, 179, 'Controles da jornada'));
    [
      ['WASD / Setas', 'Mover Arlen'],
      ['Espaço', 'Plantar estaca rúnica'],
      ['E', 'Conversar com Ragen quando estiver perto'],
      ['Espaço / Enter / E', 'Avançar cenas e diálogos'],
      ['Esc', 'Pular uma sequência narrativa'],
      ['R', 'Recomeçar a estrada após a derrota'],
      ['M', 'Ligar ou desligar os efeitos sonoros'],
    ].forEach(([tecla, funcao], i) => {
      this.controles.add(texto(this, 204, 230 + i * 31, tecla, { color: AZUL, fontSize: '16px' }));
      this.controles.add(texto(this, 365, 230 + i * 31, funcao, { fontSize: '16px' }));
    });
    this.controles.add(texto(this, 697, 474, 'Esc / Enter · Voltar', { color: AZUL })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.abrir()));
    this.indicadorSom(860, 600);
    this.teclado((codigo) => {
      if (this.etapa === 'abertura') this.abrir();
      else if (this.etapa === 'testes-visuais') {
        if (codigo === 'Escape') this.abrir();
        else if (avancar(codigo)) this.escolherVisual();
        else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(codigo)) {
          const direcao = ['ArrowUp', 'KeyW'].includes(codigo) ? -1 : 1;
          this.selecionadoVisual = (this.selecionadoVisual + direcao + this.opcoesVisuais.length) % this.opcoesVisuais.length;
          this.destacarTesteVisual();
        }
      }
      else if (this.etapa === 'controles') {
        if (codigo === 'Escape' || avancar(codigo)) this.abrir();
      } else if (avancar(codigo)) this.escolher();
      else if (codigo === 'Escape') this.voltar();
      else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(codigo)) {
        const anterior = codigo === 'ArrowUp' || codigo === 'KeyW';
        this.selecionado = (this.selecionado + (anterior ? this.itens.length - 1 : 1)) % this.itens.length;
        this.atualizarSelecao();
        som(this, 'dialogo');
      }
    });
    this.atualizarSelecao();
  }

  abrir() {
    this.etapa = 'menu';
    this.rotular('Ciclo das Trevas — menu');
    this.abertura.setVisible(false);
    this.controles.setVisible(false);
    this.testesVisuais.setVisible(false);
    this.opcoes.setVisible(true);
    som(this, 'nucleo');
  }

  voltar() {
    this.etapa = 'abertura';
    this.rotular('Ciclo das Trevas — abertura');
    this.selecionado = 0;
    this.atualizarSelecao();
    this.abertura.setVisible(true);
    this.opcoes.setVisible(false);
  }

  atualizarSelecao() {
    this.itens.forEach(({ item, rotulo }, i) => {
      const ativo = i === this.selecionado;
      item.setText(`${ativo ? '◆' : '◇'}   ${rotulo}`).setColor(ativo ? AZUL : GELO);
    });
  }

  escolher() {
    if (this.etapa !== 'menu') return;
    som(this, 'nucleo');
    if (this.selecionado === 0) this.scene.start('narrativa', { transicao: false });
    else if (this.selecionado === 1) {
      this.etapa = 'controles';
      this.rotular('Ciclo das Trevas — controles');
      this.opcoes.setVisible(false);
      this.controles.setVisible(true);
    } else if (this.selecionado === 2) this.scene.start('resgate-estrada');
    else if (this.selecionado === 3) this.scene.start('cutter-hollow');
    else if (this.selecionado === 4) {
      this.etapa = 'testes-visuais';
      this.selecionadoVisual = 0;
      this.rotular('Testes visuais · Cutter’s Hollow');
      this.opcoes.setVisible(false);
      this.testesVisuais.setVisible(true);
      this.destacarTesteVisual();
    }
    else this.voltar();
  }

  destacarTesteVisual() {
    this.opcoesVisuais.forEach(({ area, legenda }, indice) => {
      const ativo = indice === this.selecionadoVisual;
      area.setStrokeStyle(1, ativo ? 0xf1cb87 : 0x47768b);
      legenda.setColor(ativo ? OURO : GELO);
    });
  }

  escolherVisual() {
    if (this.selecionadoVisual === 2) this.abrir();
    else this.scene.start(this.selecionadoVisual === 0 ? 'clareira-isometrica' : 'cutter-hollow');
  }
}

function figura(g, x, y, capa, faixa) {
  g.fillStyle(0x030814, 0.75).fillEllipse(x, y + 36, 36, 10);
  g.fillStyle(0x171d2a).fillRect(x - 9, y + 29, 7, 8).fillRect(x + 2, y + 29, 7, 8);
  poligono(g, capa, [[x - 9, y + 8], [x + 9, y + 8], [x + 16, y + 33], [x - 16, y + 33]]);
  g.fillStyle(faixa).fillRect(x - 10, y + 16, 20, 3);
  g.fillStyle(0xe1b995).fillCircle(x, y + 8, 6);
  g.fillStyle(capa).fillRoundedRect(x - 8, y + 1, 16, 5, 2);
}

function olhos(g, x, y, cor) {
  poligono(g, cor, [[x - 12, y - 4], [x - 3, y], [x - 11, y + 3]]);
  poligono(g, cor, [[x + 12, y - 4], [x + 3, y], [x + 11, y + 3]]);
}

function monstro(g, x, y, escala = 1) {
  const pontos = [[-19, 34], [-20, 18], [-14, 8], [-17, 1], [-5, 8], [8, 6],
    [17, 0], [15, 11], [21, 20], [18, 35]];
  poligono(g, 0x202b3e, pontos.map(([dx, dy]) => [x + dx * escala, y + dy * escala]));
  olhos(g, x, y + 14 * escala, 0x78edff);
}

function quadroNarrativo(g, tipo) {
  g.clear();
  const rancho = tipo === 'rancho';
  g.fillStyle(rancho ? 0x292e43 : 0x182b3e)
    .fillGradientStyle(0x07101d, 0x081220, rancho ? 0x4a4252 : 0x19354d, 0x233d59)
    .fillRect(0, 0, 770, 315);
  for (let i = 0; i < 42; i++) {
    const x = 13 + ((i * i * 43) % 738);
    const y = 13 + ((i * 59) % 156);
    g.fillStyle(0xbddaff, 0.3 + (i % 5) * 0.13).fillRect(x, y, 2, 2);
  }

  if (tipo === 'noite') {
    g.fillStyle(0x22364e).fillCircle(622, 79, 43);
    g.fillStyle(0xc8e6f0).fillCircle(622, 79, 28);
    poligono(g, 0x0b1b28, [[0, 206], [118, 140], [340, 206], [512, 136], [770, 197], [770, 315], [0, 315]]);
    g.fillStyle(0x2f6b89, 0.30).fillEllipse(385, 274, 770, 68);
    [[181, 250], [386, 228], [580, 248]].forEach(([x, y], i) => olhos(g, x, y, i === 1 ? 0xf39966 : 0x79e8ff));
  } else if (rancho) {
    g.fillStyle(0x162d2e).fillEllipse(242, 245, 485, 152);
    g.fillStyle(0x102629).fillEllipse(531, 253, 478, 130);
    g.fillStyle(0x1b3139).fillRect(0, 247, 770, 68);
    poligono(g, 0x356387, [[0, 272], [770, 253], [770, 278], [0, 304]]);
    casa(g, 246, 156);
    casa(g, 388, 180);
    for (let x = 176; x <= 533; x += 39) {
      g.fillStyle(0x694d3c).fillRect(x, 232, 3, 22);
      g.fillStyle(0x69e7fc).fillCircle(x + 1, 230, 3);
    }
  } else if (tipo === 'tragedia') {
    g.fillStyle(0x0a1420).fillRect(0, 235, 770, 80);
    casa(g, 84, 149);
    for (let x = 209; x < 332; x += 18) {
      g.fillStyle(x % 4 === 1 ? 0x5ad9ed : 0x244e65).fillCircle(x, 249, 3);
    }
    figura(g, 383, 209, 0x537994, 0x8998af);
    g.fillStyle(0x86654b).fillEllipse(408, 240, 25, 10).fillCircle(422, 237, 5);
    monstro(g, 576, 140, 3.3);
  } else {
    g.fillStyle(0x091622).fillRect(0, 243, 770, 72);
    [125, 103].forEach((raio) => {
      const pontos = Array.from({ length: 6 }, (_, i) => ({
        x: 385 + Math.cos(i * Math.PI / 3) * raio,
        y: 181 + Math.sin(i * Math.PI / 3) * raio * 0.60,
      }));
      g.lineStyle(2, 0x66d8ee, 0.65).strokePoints(pontos, true);
    });
  }
}

function casa(g, x, y) {
  g.fillStyle(0x352c31).fillRect(x, y + 25, 93, 58);
  poligono(g, 0x523739, [[x - 9, y + 26], [x + 47, y - 8], [x + 101, y + 26]]);
  g.fillStyle(0xe8b575).fillRect(x + 14, y + 43, 15, 15).fillRect(x + 66, y + 43, 13, 15);
  g.fillStyle(0x594344).fillRect(x + 42, y + 50, 15, 33);
}

class Narrativa extends Tela {
  constructor() {
    super('narrativa');
  }

  preload() {
    this.load.image('cutscene-noite', CUTSCENE_NOITE);
    this.load.image('cutscene-tibbet', CUTSCENE_TIBBET);
    this.load.image('cutscene-tragedia', CUTSCENE_TRAGEDIA);
    this.load.image('cutscene-anoch', CUTSCENE_ANOCH);
  }

  create({ transicao = false } = {}) {
    this.transicao = transicao;
    this.roteiro = transicao ? TRANSICAO : PROLOGO;
    this.pagina = 0;
    this.saindo = false;
    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x030811).setOrigin(0);
    this.cabecalho = titulo(this, 38, 20, '', { fontSize: '22px' });
    this.indiceCena = texto(this, 862, 26, '', { color: OURO, fontSize: '13px' }).setOrigin(1, 0);
    this.add.rectangle(32, 59, 836, 370, 0x080f19).setOrigin(0)
      .setStrokeStyle(1, 0x6a8294, 0.75);
    this.fundoCena = this.add.image(449.5, 246.5, 'cutscene-noite')
      .setDisplaySize(819, 359).setAlpha(0);
    this.arte = this.add.graphics({ x: 40, y: 67 }).setScale(1.064, 1.14);
    this.add.rectangle(40, 67, 819, 359, 0, 0).setOrigin(0).setStrokeStyle(1, 0x5897ab, 0.8);
    this.add.rectangle(32, 441, 836, 162, 0x08121f, 0.97).setOrigin(0)
      .setStrokeStyle(1, 0x47768b, 0.9);
    this.add.rectangle(32, 441, 5, 162, 0x55cfe8, 0.8).setOrigin(0);
    this.narracao = texto(this, 58, 461, '', {
      fontSize: '20px', lineSpacing: 7, wordWrap: { width: 778 },
    });
    this.dica = texto(this, 846, 574, 'Espaço / Enter · Continuar', { color: AZUL })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.proxima());
    texto(this, 862, 45, 'Esc · Pular', { fontSize: '13px', color: CINZA }).setOrigin(1, 0)
      .setInteractive({ useHandCursor: true }).on('pointerdown', () => this.sair());
    this.indicadorSom(862, 617);
    this.teclado((codigo) => {
      if (codigo === 'Escape') this.sair();
      else if (avancar(codigo)) this.proxima();
    });
    this.mostrarPagina();
  }

  mostrarPagina() {
    const [nome, tipo, fala] = this.roteiro[this.pagina];
    this.rotular(`${this.transicao ? 'Transição' : 'Prólogo'} · ${this.pagina + 1}/${this.roteiro.length}`);
    this.cabecalho.setText(nome);
    this.indiceCena.setText(`${String(this.pagina + 1).padStart(2, '0')}  /  ${String(this.roteiro.length).padStart(2, '0')}`);
    this.fala = fala;
    this.caracteres = 0;
    this.narracao.setText('');
    this.dica.setText('Espaço / Enter · Mostrar texto');
    this.arte.clear();
    const texturaCena = QUADROS_NARRATIVOS[tipo];
    const imagem = this.textures.get(texturaCena).getSourceImage();
    const proporcaoQuadro = 819 / 359;
    const proporcaoImagem = imagem.width / imagem.height;
    const larguraRecorte = proporcaoImagem > proporcaoQuadro
      ? imagem.height * proporcaoQuadro : imagem.width;
    const alturaRecorte = proporcaoImagem > proporcaoQuadro
      ? imagem.height : imagem.width / proporcaoQuadro;
    this.fundoCena.setTexture(texturaCena)
      .setCrop((imagem.width - larguraRecorte) / 2, (imagem.height - alturaRecorte) / 2,
        larguraRecorte, alturaRecorte)
      .setDisplaySize(819, 359).setAlpha(0);
    this.tweens.add({ targets: this.fundoCena, alpha: 1, duration: 520, ease: 'Sine.Out' });
  }

  proxima() {
    if (this.saindo) return;
    if (this.caracteres < this.fala.length) {
      this.caracteres = this.fala.length;
      this.narracao.setText(this.fala);
      this.dica.setText('Espaço / Enter · Continuar');
      return;
    }
    this.pagina++;
    if (this.pagina === this.roteiro.length) this.sair();
    else {
      som(this, 'dialogo');
      this.mostrarPagina();
    }
  }

  sair() {
    if (this.saindo) return;
    this.saindo = true;
    som(this, 'dialogo');
    this.scene.start(this.transicao ? 'conclusao' : 'estrada');
  }

  update(_, delta) {
    if (this.saindo || this.caracteres >= this.fala.length) return;
    this.caracteres = Math.min(this.fala.length, this.caracteres + delta * 0.051);
    this.narracao.setText(this.fala.slice(0, Math.floor(this.caracteres)));
    if (this.caracteres === this.fala.length) this.dica.setText('Espaço / Enter · Continuar');
  }
}

function desenharEstrada(g) {
  // A arte do cenário fica abaixo; estes contornos mantêm legíveis as áreas
  // de colisão sem redesenhar o fundo vetorial por cima da ilustração.
  const { x, y, w, h } = ZONA_FORTE;
  g.fillStyle(0x07111b, 0.16).fillRect(x, y, w, h);
  g.lineStyle(1, 0x79dced, 0.24).strokeRect(x, y, w, h);
  for (const parede of MURALHAS) {
    g.fillStyle(0x101a27, 0.64).fillRect(parede.x, parede.y, parede.w, parede.h);
    g.lineStyle(1, 0x61717c, 0.62).strokeRect(parede.x, parede.y, parede.w, parede.h);
    const direita = parede.x + parede.w;
    for (let y = parede.y + 16; y < parede.y + parede.h; y += 18) {
      g.lineStyle(1, 0x465564, 0.65).lineBetween(parede.x, y, direita, y);
      for (let x = parede.x + (y % 4 < 2 ? 16 : 30); x < direita; x += 29) {
        g.lineBetween(x, y - 16, x, y);
      }
    }
  }
  for (const y of [251, 428]) {
    g.fillStyle(0x43a8c7, 0.25).fillCircle(750, y, 17);
    g.fillStyle(0x9decff).fillCircle(750, y, 5);
  }
  for (const { x, y, w, h } of OBSTACULOS) {
    g.fillStyle(0x1a2937).fillRoundedRect(x, y, w, h, 11);
    g.lineStyle(1, 0x385061).strokeRoundedRect(x, y, w, h, 11);
    poligono(g, 0x2c4050, [[x + 12, y + 31], [x + 24, y + 14], [x + w - 24, y + 8],
      [x + w - 9, y + 28], [x + w - 22, y + 36], [x + 24, y + 41]]);
  }
}

const PAREDES_ANOCH = [
  { x: 455, y: 250, w: 42, h: 195 },
  { x: 570, y: 265, w: 40, h: 180 },
  // O acesso às ruínas fica voltado para a estrada; os fundos permanecem fechados.
  { x: 1430, y: 90, w: 335, h: 28 },
  { x: 1430, y: 90, w: 34, h: 190 },
  { x: 1765, y: 90, w: 34, h: 210 },
  { x: 1450, y: 120, w: 90, h: 85 },
  { x: 1665, y: 120, w: 95, h: 90 },
  { x: 1510, y: 255, w: 255, h: 48 },
];

const RAVINA_ANOCH = { x: 1175, y: 0, w: 170, h: ANOCH_ALTURA };
// Corredor largo alinhado ao tabuleiro diagonal e às duas entradas da ponte.
const PONTE_ANOCH = [[900, 670], [990, 950], [1540, 640], [1450, 380]];

const INSCRICAO_ANOCH = { x: 835, y: 660 };
const PORTAO_ANOCH = { x: 1655, y: 175 };
const FRENTE_PORTAO_ANOCH = {
  x: PORTAO_ANOCH.x - 190,
  y: PORTAO_ANOCH.y + 35,
  w: 380,
  h: 185,
};

const SELOS_PORTAO_ANOCH = [
  { x: 1600, y: 180, runa: 'forbiddance', nome: 'Forbiddance', textura: 'ward-forbiddance' },
  { x: 1655, y: 180, runa: 'defense-key', nome: 'Defense Key', textura: 'ward-defense-key' },
  { x: 1710, y: 180, runa: 'silence', nome: 'Silence', textura: 'ward-silence' },
];

function desenharAtmosferaAnoch(g) {
  g.fillStyle(0x111b29, 0.07).fillRect(0, 0, ANOCH_LARGURA, ANOCH_ALTURA);
}

function registrarAnimacoesArlen(cena) {
  const direcoes = [
    ['baixo', 0], ['esquerda', 4], ['direita', 8], ['cima', 12],
  ];
  for (const [direcao, inicio] of direcoes) {
    const chave = `arlen-caminha-${direcao}`;
    if (!cena.anims.exists(chave)) {
      cena.anims.create({
        key: chave,
        frames: cena.anims.generateFrameNumbers('arlen-andar', {
          start: inicio, end: inicio + 3,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
  }
}

function registrarAnimacoesArlenProtegido(cena) {
  const framesA30Fps = (inicio, fim, fpsOriginal) => {
    const retencao = Math.max(1, Math.round(30 / fpsOriginal));
    return cena.anims.generateFrameNumbers('arlen-protegido', { start: inicio, end: fim })
      .flatMap(quadro => Array.from({ length: retencao }, () => ({ ...quadro })));
  };
  const direcoes = [
    ['baixo', 0], ['esquerda', 7], ['direita', 14], ['cima', 21],
  ];
  for (const [direcao, inicio] of direcoes) {
    const animacoes = [
      [`arlen-protegido-caminha-${direcao}`, inicio + 1, inicio + 2, 8, -1],
      [`arlen-protegido-soco-${direcao}`, inicio + 3, inicio + 4, 13, 0],
      [`arlen-protegido-chute-${direcao}`, inicio + 5, inicio + 6, 13, 0],
    ];
    for (const [key, start, end, fpsOriginal, repeat] of animacoes) {
      if (!cena.anims.exists(key)) {
        cena.anims.create({
          key,
          frames: framesA30Fps(start, end, fpsOriginal),
          frameRate: 30,
          repeat,
        });
      }
    }
  }
}

function registrarAnimacoesOneArm(cena) {
  const ciclos = [
    ['maneta-aproxima', 7],
    ['maneta-prepara', 4],
    ['maneta-investe', 11],
    ['maneta-recupera', 6],
  ];
  for (const [chave, velocidade] of ciclos) {
    if (!cena.anims.exists(chave)) {
      cena.anims.create({
        key: chave,
        frames: cena.anims.generateFrameNumbers('maneta-spritesheet', { start: 0, end: 3 }),
        frameRate: velocidade,
        repeat: -1,
      });
    }
  }
}

function desenharPortaoKrasia(g) {
  g.fillStyle(0x352c27).fillRect(0, 0, 900, 650);
  g.fillStyle(0x64513d, 0.32).fillEllipse(450, 375, 990, 470);
  g.fillStyle(0x6f6250).fillRect(0, 76, 900, 48);
  g.fillStyle(0x8d7658).fillRect(0, 76, 900, 7).fillRect(0, 117, 900, 7);
  for (let x = 12; x < 900; x += 38) {
    g.lineStyle(1, 0x302d31, 0.65).lineBetween(x, 78, x, 122);
  }
  g.fillStyle(0x201b1c).fillRect(384, 73, 132, 68);
  g.fillStyle(0x967b54).fillRect(374, 68, 152, 11).fillRect(374, 136, 152, 12);
  for (let x = 390; x <= 510; x += 30) {
    g.fillStyle(0x776246).fillRect(x, 82, 18, 52);
    g.lineStyle(2, 0xb79a68, 0.6).strokeRect(x, 82, 18, 52);
  }
  // Pátio e pistas de combate no labirinto.
  g.fillStyle(0x574638, 0.72).fillRect(90, 170, 720, 380);
  g.lineStyle(4, 0x8d7757, 0.7).strokeRect(90, 170, 720, 380);
  g.fillStyle(0x6c5a43, 0.72).fillRect(145, 255, 205, 34).fillRect(550, 255, 205, 34);
  g.fillStyle(0x6c5a43, 0.72).fillRect(145, 445, 205, 34).fillRect(550, 445, 205, 34);
  g.fillStyle(0x191719, 0.65).fillEllipse(448, 325, 105, 48);
  g.fillStyle(0x857052, 0.38).fillEllipse(448, 325, 78, 34);
  // Portão lateral do Labirinto, ponto de entrada da cutscene de One Arm.
  g.fillStyle(0x201b1c).fillRect(782, 292, 28, 102);
  g.fillStyle(0x967b54).fillRect(777, 286, 8, 114).fillRect(807, 286, 8, 114);
  for (let y = 300; y < 390; y += 18) {
    g.lineStyle(3, 0xb79a68, 0.8).lineBetween(785, y, 805, y + 5);
  }
}

function desenharEscombrosPortaoLateral(g) {
  g.fillStyle(0x292427, 0.95).fillRect(778, 326, 38, 54);
  [[782, 370, 18, 11], [801, 359, 22, 15], [791, 383, 25, 9], [812, 375, 13, 10]]
    .forEach(([x, y, w, h], i) => {
      g.fillStyle(i % 2 ? 0x756149 : 0x544537).fillRect(x, y, w, h);
      g.lineStyle(1, 0xb19461, 0.55).strokeRect(x, y, w, h);
    });
  g.lineStyle(3, 0x9c8155, 0.82).lineBetween(783, 303, 804, 332)
    .lineBetween(806, 306, 784, 337);
}

function desenharDesertoKrasia(g) {
  g.fillStyle(0x493b32).fillRect(0, 0, 900, 650);
  g.fillGradientStyle(0x64503c, 0x64503c, 0x2f2c31, 0x2f2c31).fillRect(0, 0, 900, 650);
  [[120, 190, 190, 56], [390, 285, 250, 72], [740, 155, 230, 60],
    [755, 460, 310, 74], [270, 520, 260, 62]].forEach(([x, y, w, h], i) => {
    g.fillStyle(i % 2 ? 0x806447 : 0x99754d, 0.48).fillEllipse(x, y, w, h);
  });
  g.fillStyle(0x19191e, 0.48).fillEllipse(450, 346, 560, 180);
  g.fillStyle(0x816442, 0.55).fillRect(80, 337, 740, 18);
  for (let i = 0; i < 24; i++) {
    const x = (i * 173 + 47) % 880;
    const y = 120 + ((i * 97) % 470);
    g.fillStyle(i % 2 ? 0xb48a59 : 0x302a2b, 0.42).fillCircle(x, y, 2 + (i % 3));
  }
}

function desenharBazarKrasia(g) {
  g.fillStyle(0x493b32).fillRect(0, 0, 900, 650);
  g.fillGradientStyle(0x766047, 0x766047, 0x302a2a, 0x302a2a).fillRect(0, 0, 900, 650);
  // Corredor comercial de lona e alvenaria, com o Labirinto ao fundo.
  g.fillStyle(0x252126, 0.8).fillRect(0, 74, 900, 110);
  g.fillStyle(0x796244).fillRect(45, 108, 210, 94).fillRect(330, 95, 235, 107).fillRect(650, 110, 205, 92);
  g.fillStyle(0x493b32).fillRect(58, 121, 184, 81).fillRect(345, 108, 205, 94).fillRect(664, 123, 177, 79);
  g.fillStyle(0x9a7447, 0.85).fillTriangle(34, 119, 150, 49, 268, 119);
  g.fillStyle(0x72563c, 0.9).fillTriangle(318, 108, 448, 35, 578, 108);
  g.fillStyle(0x9a7447, 0.85).fillTriangle(635, 121, 752, 52, 869, 121);
  g.fillStyle(0x765b3e).fillRect(0, 276, 900, 18).fillRect(0, 496, 900, 16);
  for (let i = 0; i < 18; i++) {
    const x = 25 + i * 51;
    g.fillStyle(i % 2 ? 0x92714a : 0x544535, 0.7).fillEllipse(x, 360 + (i % 3) * 34, 40, 15);
  }
  g.fillStyle(0x201b1c, 0.42).fillEllipse(455, 565, 690, 80);
}

function desenharAcampamentoProtegido(g) {
  desenharDesertoKrasia(g);
  // A fogueira ilumina o abrigo; as guardas nos marcos delimitam a proteção.
  g.fillStyle(0x17171c, 0.6).fillEllipse(450, 342, 388, 210);
  g.lineStyle(2, 0x72d9e9, 0.72).strokeCircle(450, 342, 170);
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    const x = 450 + Math.cos(a) * 170;
    const y = 342 + Math.sin(a) * 94;
    g.fillStyle(0x786246).fillRoundedRect(x - 8, y - 17, 16, 34, 3);
    g.lineStyle(2, 0x79e4f4, 0.9).strokeCircle(x, y - 4, 7);
  }
  g.fillStyle(0x37231c).fillEllipse(450, 342, 62, 30);
  g.fillStyle(0xff9a43, 0.9).fillTriangle(450, 315, 435, 350, 465, 350);
  g.fillStyle(0xffd27a, 0.95).fillTriangle(450, 327, 442, 350, 458, 350);
  g.fillStyle(0xd0b37a, 0.8).fillRect(401, 381, 96, 8);
}

class Krasia extends Tela {
  constructor() {
    super('krasia');
  }

  preload() {
    if (!this.textures.exists('maneta-spritesheet')) {
      this.load.spritesheet('maneta-spritesheet', MANETA_SPRITESHEET, {
        frameWidth: 623, frameHeight: 630,
      });
    }
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
  }

  create() {
    this.rotular('Travessia do deserto · rumo a Krasia');
    registrarAnimacoesArlen(this);
    registrarAnimacoesOneArm(this);
    this.arlen = { x: 80, y: 465, w: 30, h: 40 };
    this.direcaoArlen = 'cima';
    this.arlenAndando = false;
    this.vida = 100;
    this.invulneravelAte = 0;
    this.cooldownChefe = 0;
    this.boss = {
      x: 450, y: 190, vida: 6, vidaMax: 6, estado: 'aproxima', visivel: false,
      proximoAtaque: 0, investidaAte: 0, recuperaAte: 0, jaAcertou: false,
      vectorX: 0, vectorY: 0, alvoX: 0, alvoY: 0,
      golpesAliados: 0, proximoGolpeAliado: 0, confinado: false,
    };
    this.portaoLateralRompido = false;
    this.aliados = [
      { nome: 'Jardir', x: 448, y: 151, cor: 0x8d5833, faixa: 0xe2c078, fase: 0, lanca: true },
      { nome: 'Sharum', x: 383, y: 185, cor: 0x9a583c, faixa: 0xd4b679, fase: 1, lanca: true },
      { nome: 'Sharum', x: 513, y: 185, cor: 0x7d4934, faixa: 0xd4b679, fase: 2, lanca: true },
      { nome: 'Sharum', x: 342, y: 337, cor: 0x9a583c, faixa: 0xd4b679, fase: 3, lanca: true },
      { nome: 'Sharum', x: 558, y: 337, cor: 0x7d4934, faixa: 0xd4b679, fase: 4, lanca: true },
    ];
    this.espacos = [];
    this.fragmentos = [];
    this.coletados = 0;
    this.fase = 'deserto';
    this.etapaDeserto = 1;
    this.acampamentoInspecionado = false;
    this.teclasMovimento = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');

    this.fundoKrasia = this.add.graphics().setDepth(0);
    desenharDesertoKrasia(this.fundoKrasia);
    this.ambienteNoturno = this.add.graphics().setDepth(2).setVisible(false);
    this.ambienteNoturno.fillStyle(0x071326, 0.56).fillRect(0, 0, LARGURA, ALTURA);
    this.ambienteNoturno.fillStyle(0xc7e4f5, 0.76).fillCircle(785, 102, 19);
    this.ambienteNoturno.fillStyle(0xe4f2ff, 0.11).fillCircle(785, 102, 40);
    for (let indice = 0; indice < 26; indice += 1) {
      const x = (indice * 157 + 31) % LARGURA;
      const y = 42 + ((indice * 83 + 19) % 230);
      this.ambienteNoturno.fillStyle(0xd4ecfb, indice % 3 === 0 ? 0.7 : 0.35)
        .fillCircle(x, y, indice % 4 === 0 ? 2 : 1);
    }
    this.figuras = this.add.graphics().setDepth(3);
    this.nomeAbban = texto(this, 150, 372, 'Abban', { color: OURO, fontSize: '13px' }).setOrigin(0.5, 0).setDepth(4).setVisible(false);
    this.nomeJardir = texto(this, 448, 178, 'Jardir', { color: OURO, fontSize: '13px' }).setOrigin(0.5, 0).setDepth(4).setVisible(false);
    this.configurarFiguras();
    this.aliadosGraf = this.add.graphics().setDepth(5.15).setVisible(false);
    this.atores = this.add.graphics().setDepth(5);
    this.spriteOneArm = this.add.sprite(this.boss.x, this.boss.y + 18, 'maneta-spritesheet')
      .setDisplaySize(124, 124).setFrame(0).setDepth(5.3);
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(19).setDepth(5.5);

    painel(this, 16, 12, 868, 48).setDepth(20);
    titulo(this, 31, 24, 'Ato II · A jornada até Krasia', { fontSize: '21px' }).setDepth(21);
    this.status = texto(this, 615, 27, '', { color: OURO, fontSize: '15px' }).setDepth(21);
    this.prompt = texto(this, 450, 566, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 10, y: 6 },
    }).setOrigin(0.5, 0).setDepth(21);
    this.aviso = texto(this, 450, 75, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(22);
    this.cortinaTransicao = this.add.rectangle(450, 325, 900, 650, 0x000000)
      .setAlpha(0).setDepth(50).setScrollFactor(0).setVisible(false);
    this.vidaHud = texto(this, 20, 612, '', { color: GELO, fontSize: '14px' }).setDepth(21);
    texto(this, 880, 612, 'WASD/Setas · mover   Espaço · estaca   E · interagir   R · reiniciar', {
      color: CINZA, fontSize: '12px',
    }).setOrigin(1, 0).setDepth(21);
    this.teclado((codigo) => {
      if (codigo === 'Escape') this.scene.start('menu');
      if (this.fase === 'cenaEntrada' && avancar(codigo)) this.pularEntradaOneArm();
      if (codigo === 'Space' && this.fase === 'chefe' && this.espacos.length < 3) this.plantarEstaca();
      if (codigo === 'KeyE') this.interagir();
      if (codigo === 'KeyR' && this.vida <= 0) this.scene.restart();
    });
    this.indicadorSom();
    this.statusSom.setDepth(21);
    this.renderizar();
  }

  configurarFiguras() {
    this.figuras.clear();
    this.ambienteNoturno.setVisible(this.fase === 'cenaEntrada' || this.fase === 'chefe');
    this.nomeAbban.setVisible(false);
    this.nomeJardir.setVisible(false);
    this.fogueira = null;
    if (this.fase === 'deserto') {
      if (this.etapaDeserto === 1) {
        this.fundoKrasia.clear();
        desenharAcampamentoProtegido(this.fundoKrasia);
      } else {
        this.fundoKrasia.clear();
        desenharDesertoKrasia(this.fundoKrasia);
      }
    } else if (['abban', 'falaAbban', 'caminhoJardir'].includes(this.fase)) {
      this.fundoKrasia.clear();
      desenharBazarKrasia(this.fundoKrasia);
      figura(this.figuras, 150, 345, 0x5a5145, 0xd4b679);
      this.nomeAbban.setPosition(150, 372).setVisible(true);
    } else if (this.fase === 'jardir') {
      this.fundoKrasia.clear();
      desenharPortaoKrasia(this.fundoKrasia);
      figura(this.figuras, 448, 151, 0x8d5833, 0xe2c078);
      this.nomeJardir.setVisible(true);
      [[383, 185], [513, 185], [342, 337], [558, 337]].forEach(([x, y], i) => {
        figura(this.figuras, x, y, i % 2 ? 0x9a583c : 0x7d4934, 0xd4b679);
        this.figuras.lineStyle(3, 0xc6a777).lineBetween(x + 12, y + 11, x + 20, y - 22);
      });
    } else if (this.fase === 'cenaEntrada' || this.fase === 'chefe') {
      this.fundoKrasia.clear();
      desenharPortaoKrasia(this.fundoKrasia);
      if (this.portaoLateralRompido) desenharEscombrosPortaoLateral(this.figuras);
      this.nomeJardir.setVisible(false);
    } else if (this.fase === 'retorno' || this.fase === 'falaRetorno') {
      this.fundoKrasia.clear();
      desenharBazarKrasia(this.fundoKrasia);
      figura(this.figuras, 150, 345, 0x5a5145, 0xd4b679);
      this.nomeAbban.setPosition(150, 372).setVisible(true);
    }
  }

  interagir() {
    const centroX = this.arlen.x + this.arlen.w / 2;
    const centroY = this.arlen.y + this.arlen.h / 2;
    if (this.fase === 'deserto') {
      if (this.etapaDeserto === 1 && Math.hypot(centroX - 450, centroY - 342) < 100) {
        if (!this.acampamentoInspecionado) {
          this.acampamentoInspecionado = true;
          this.mostrarAviso('As guardas nos marcos fecham o perímetro. A fogueira só aquece o abrigo. E · descansar até o amanhecer.');
        } else {
          this.etapaDeserto = 2;
          this.arlen = { x: 74, y: 465, w: 30, h: 40 };
          this.configurarFiguras();
          this.mostrarAviso('Ao amanhecer, Arlen retoma a estrada para Krasia. Siga para leste.');
        }
      }
      return;
    }
    if ((this.fase === 'abban' || this.fase === 'falaAbban') &&
        Math.hypot(centroX - 150, centroY - 345) < 95) {
      if (this.fase === 'abban') {
        this.fase = 'falaAbban';
        this.dialogoAbbanInicial = [
          'Abban: Um mensageiro de Miln no meu bazar. A estrada até Krasia não foi pequena.',
          'Arlen: Procuro uma rota segura para Anoch Sun. Disseram que você conhece os caminhos do deserto.',
          'Abban: Talvez possamos negociar. Primeiro, encontre Jardir no Labirinto. Ele quer conhecer o recém-chegado.',
        ];
        this.indiceDialogoAbban = 0;
        this.mostrarAviso(this.dialogoAbbanInicial[this.indiceDialogoAbban], 7000);
      } else {
        this.indiceDialogoAbban += 1;
        if (this.indiceDialogoAbban >= this.dialogoAbbanInicial.length) {
          this.fase = 'caminhoJardir';
          this.mostrarAviso('Abban indica o acesso pelo lado leste do Bazar. Atravesse o mercado para chegar ao Labirinto.');
        } else this.mostrarAviso(this.dialogoAbbanInicial[this.indiceDialogoAbban], 7000);
      }
      return;
    }
    if (this.fase === 'retorno' && Math.hypot(centroX - 150, centroY - 345) < 95) {
      this.fase = 'falaRetorno';
      this.dialogoRetornoAbban = [
        'Abban: Você voltou das ruínas. Trouxe os fragmentos que combinamos?',
        'Arlen: Trouxe. Agora preciso da rota que prometeu para Anoch Sun.',
        'Abban: O acordo está cumprido. Esta é a rota. Siga as marcas até o monólito e a garganta.',
      ];
      this.indiceDialogoRetornoAbban = 0;
      this.mostrarAviso(this.dialogoRetornoAbban[this.indiceDialogoRetornoAbban], 7000);
      return;
    }
    if (this.fase === 'falaRetorno' && Math.hypot(centroX - 150, centroY - 345) < 95) {
      this.indiceDialogoRetornoAbban += 1;
      if (this.indiceDialogoRetornoAbban >= this.dialogoRetornoAbban.length) {
        this.scene.start('anoch', { mapaAnoch: true });
      } else this.mostrarAviso(this.dialogoRetornoAbban[this.indiceDialogoRetornoAbban], 7000);
      return;
    }
    if (this.fase === 'jardir' && Math.hypot(centroX - 448, centroY - 151) < 100) {
      this.fase = 'falaJardir';
      this.mostrarAviso('Jardir: Quero ver se o mensageiro de Miln sabe lutar. Entre no Labirinto e prove seu valor.');
      return;
    }
    if (this.fase === 'falaJardir' && Math.hypot(centroX - 448, centroY - 151) < 100) {
      this.iniciarEntradaOneArm();
      return;
    }
    if (this.fase === 'chefe' && Math.hypot(centroX - 150, centroY - 518) < 95) {
      this.mostrarAviso('Abban: Ajude Jardir a conter o Terraíta. Depois falaremos sobre a rota perdida no deserto.');
    }
  }

  transicionarParaJardir() {
    this.fase = 'transicaoJardir';
    this.arlenAndando = false;
    this.cortinaTransicao.setAlpha(0).setVisible(true);
    this.tweens.add({
      targets: this.cortinaTransicao,
      alpha: 1,
      duration: 300,
      ease: 'Sine.inOut',
      onComplete: () => {
        this.fase = 'jardir';
        this.arlen = { x: 105, y: 490, w: 30, h: 40 };
        this.configurarFiguras();
        this.rotular('Krasia · encontro com Jardir no Labirinto');
        this.mostrarAviso('Arlen chega ao Labirinto. Atravesse o pátio e aproxime-se de Jardir.');
        this.tweens.add({
          targets: this.cortinaTransicao,
          alpha: 0,
          duration: 400,
          ease: 'Sine.inOut',
          onComplete: () => this.cortinaTransicao.setVisible(false),
        });
      },
    });
  }

  plantarEstaca() {
    this.espacos.push({ x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2, ativada: false });
    som(this, 'runa');
  }

  iniciarEntradaOneArm() {
    this.fase = 'cenaEntrada';
    this.cenaEntradaInicio = this.time.now;
    this.entradaPortaoAberta = false;
    this.portaoLateralRompido = false;
    this.boss.visivel = false;
    this.boss.x = 820;
    this.boss.y = 340;
    this.boss.estado = 'investe';
    this.boss.vida = this.boss.vidaMax;
    this.boss.golpesAliados = 0;
    this.boss.confinado = false;
    this.boss.proximoGolpeAliado = this.time.now + 1600;
    this.espacos = [];
    this.arlen = { x: 432, y: 488, w: 30, h: 40 };
    this.aliadosGraf.setVisible(true);
    this.configurarFiguras();
    this.rotular('Krasia · ruptura do portão lateral');
    this.mostrarAviso('Um impacto sacode o Labirinto. Jardir e os Sharum se voltam para o portão lateral.');
  }

  pularEntradaOneArm() {
    if (this.fase !== 'cenaEntrada') return;
    this.portaoLateralRompido = true;
    this.boss.visivel = true;
    this.boss.x = 635;
    this.boss.y = 340;
    this.boss.estado = 'aproxima';
    this.boss.proximoAtaque = this.time.now + 1800;
    this.entradaPortaoAberta = true;
    this.fase = 'chefe';
    this.configurarFiguras();
    this.mostrarAviso('One Arm rompe a passagem! Jardir e os Sharum avançam para contê-lo. Plante estacas e sobreviva.');
  }

  atualizarEntradaOneArm(now) {
    const decorrido = now - this.cenaEntradaInicio;
    if (decorrido > 550 && !this.portaoLateralRompido) {
      this.portaoLateralRompido = true;
      this.cameras.main.shake(600, 0.025);
      som(this, 'dano');
      this.configurarFiguras();
      this.mostrarAviso('O portão lateral cede. One Arm invade o Labirinto!');
    }
    if (decorrido > 850) {
      this.boss.visivel = true;
      this.boss.x = Math.max(635, 820 - (decorrido - 850) * 0.16);
      this.spriteOneArm.play('maneta-investe', true);
      this.spriteOneArm.setPosition(this.boss.x, this.boss.y + 18).setVisible(true);
    }
    if (decorrido > 2050) this.pularEntradaOneArm();
  }

  atualizarAliados(dt, now) {
    if (this.fase !== 'chefe' || !this.boss.visivel) return;
    const boss = this.boss;
    const destinos = this.aliados.map((aliado, indice) => ({
      x: Math.min(820, boss.x + 58 + (indice % 2) * 14),
      y: Phaser.Math.Clamp(boss.y + (indice - 2) * 34, 170, 535),
    }));
    this.aliados.forEach((aliado, indice) => {
      const destino = destinos[indice];
      const dx = destino.x - aliado.x;
      const dy = destino.y - aliado.y;
      const distancia = Math.hypot(dx, dy) || 1;
      if (distancia > 8) {
        aliado.x += dx / distancia * Math.min(distancia, 145 * dt);
        aliado.y += dy / distancia * Math.min(distancia, 145 * dt);
      }
    });
    const reunidos = this.aliados.every((aliado, indice) =>
      Math.hypot(aliado.x - destinos[indice].x, aliado.y - destinos[indice].y) < 24);
    if (reunidos && boss.golpesAliados < 3 && now >= boss.proximoGolpeAliado) {
      boss.vida = Math.max(0, boss.vida - 1);
      boss.golpesAliados += 1;
      boss.x = Math.max(170, boss.x - 110);
      boss.y = Math.min(520, boss.y + 38);
      boss.estado = 'atordoado';
      boss.atordoadoAte = now + 460;
      boss.proximoGolpeAliado = now + 1200;
      this.cameras.main.shake(260, 0.012);
      som(this, 'nucleo');
      if (boss.golpesAliados === 3) {
        boss.confinado = true;
        this.mostrarAviso('Jardir e os Sharum empurram One Arm para o canto do pátio. Agora as estacas podem contê-lo.');
      }
      if (boss.vida <= 0) this.encerrarConfronto();
    }
  }

  desenharAliados(now) {
    const g = this.aliadosGraf;
    if (!g.visible) return;
    g.clear();
    this.aliados.forEach((aliado, indice) => {
      const passo = Math.sin(now / 95 + aliado.fase) * 3;
      const investe = this.fase === 'chefe' && this.boss.golpesAliados < 3 && now >= this.boss.proximoGolpeAliado - 170;
      const deslocaX = investe ? 8 : 0;
      figura(g, aliado.x + deslocaX, aliado.y + passo, aliado.cor, aliado.faixa);
      g.lineStyle(3, 0xc7b17a, 0.9)
        .lineBetween(aliado.x + deslocaX + 10, aliado.y + 18 + passo, aliado.x + deslocaX + 35, aliado.y + (investe ? 0 : 8) + passo);
      g.fillStyle(0xd8c28d).fillTriangle(
        aliado.x + deslocaX + 35, aliado.y + (investe ? 0 : 8) + passo - 3,
        aliado.x + deslocaX + 35, aliado.y + (investe ? 0 : 8) + passo + 3,
        aliado.x + deslocaX + 43, aliado.y + (investe ? 0 : 8) + passo,
      );
      if (aliado.nome === 'Jardir') {
        this.nomeJardir.setPosition(aliado.x, aliado.y - 22).setVisible(this.fase === 'chefe');
      }
    });
  }

  mostrarAviso(mensagem, duracao = 3300) {
    this.avisoTimer?.remove(false);
    this.aviso.setText(mensagem).setVisible(true);
    this.avisoTimer = this.time.delayedCall(duracao, () => this.aviso?.setVisible(false));
  }

  update(_, delta) {
    if (this.vida <= 0) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.fase === 'cenaEntrada') {
      this.arlenAndando = false;
      this.atualizarEntradaOneArm(this.time.now);
      this.desenharAliados(this.time.now);
      this.renderizar();
      return;
    }
    if (this.fase === 'transicaoJardir') {
      this.arlenAndando = false;
      this.renderizar();
      return;
    }
    const teclas = this.teclasMovimento;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    this.arlen.x = Phaser.Math.Clamp(this.arlen.x + dx * 185 * dt, 30, 840 - this.arlen.w);
    this.arlen.y = Phaser.Math.Clamp(this.arlen.y + dy * 185 * dt, 140, 585 - this.arlen.h);
    if (this.fase === 'caminhoJardir' && this.arlen.x > 805) {
      this.transicionarParaJardir();
      return;
    }
    if (this.fase === 'deserto' && this.etapaDeserto === 2 && this.arlen.x > 805) {
      this.fase = 'abban';
      this.arlen = { x: 75, y: 475, w: 30, h: 40 };
      this.configurarFiguras();
      this.rotular('Krasia · chegada ao Bazar, procure Abban');
      this.mostrarAviso('Após a travessia, Arlen chega ao Bazar de Krasia. Encontre Abban.');
    }
    this.arlenAndando = Boolean(dx || dy);
    if (this.arlenAndando) {
      this.direcaoArlen = Math.abs(dx) > Math.abs(dy)
        ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
    }

    if (this.fase === 'chefe' && this.boss.visivel) {
      this.atualizarAliados(dt, this.time.now);
      if (this.fase === 'chefe') this.atualizarIAOneArm(dt, this.time.now);
    }
    else if (this.fase === 'saque') {
      this.fragmentos = this.fragmentos.filter((fragmento) => {
        if (Math.hypot(this.arlen.x + 15 - fragmento.x, this.arlen.y + 20 - fragmento.y) < 30) {
          this.coletados += 1;
          som(this, 'reliquia');
          return false;
        }
        return true;
      });
      if (this.coletados >= 3) {
        this.fase = 'retorno';
        this.figuras.setVisible(true);
        this.arlen = { x: 220, y: 490, w: 30, h: 40 };
        this.configurarFiguras();
        this.rotular('Krasia · retorno ao Bazar para trocar os fragmentos pelo mapa');
        this.mostrarAviso('Fragmentos recolhidos. Volte a Abban para concluir o acordo.');
      }
    }
    this.renderizar();
  }

  atualizarIAOneArm(dt, now) {
    const boss = this.boss;
    const alvoX = this.arlen.x + this.arlen.w / 2;
    const alvoY = this.arlen.y + this.arlen.h / 2;
    let dx = alvoX - boss.x;
    let dy = alvoY - boss.y;
    let distanciaJogador = Math.hypot(dx, dy) || 1;
    const direciona = (x, y) => {
      this.spriteOneArm.rotation = Phaser.Math.Angle.RotateTo(
        this.spriteOneArm.rotation, Math.atan2(x, y), 5.5 * dt,
      );
    };

    if (boss.estado === 'atordoado') {
      if (now >= boss.atordoadoAte) {
        boss.estado = 'aproxima';
        boss.proximoAtaque = now + 550;
      }
    } else if (boss.estado === 'prepara') {
      direciona(boss.alvoX - boss.x, boss.alvoY - boss.y);
      if (now >= boss.investidaAte) {
        const tx = boss.alvoX - boss.x;
        const ty = boss.alvoY - boss.y;
        const modulo = Math.hypot(tx, ty) || 1;
        boss.vectorX = tx / modulo;
        boss.vectorY = ty / modulo;
        boss.estado = 'investe';
        boss.investidaAte = now + 480;
        boss.jaAcertou = false;
        this.cameras.main.shake(170, 0.007);
      }
    } else if (boss.estado === 'investe') {
      boss.x += boss.vectorX * 390 * dt;
      boss.y += boss.vectorY * 390 * dt;
      direciona(boss.vectorX, boss.vectorY);
      if (!boss.jaAcertou && distanciaJogador < 62 && now >= this.invulneravelAte) {
        boss.jaAcertou = true;
        this.vida = Math.max(0, this.vida - 22);
        this.invulneravelAte = now + 950;
        const empurrao = Math.atan2(alvoY - boss.y, alvoX - boss.x);
        this.arlen.x = Phaser.Math.Clamp(this.arlen.x + Math.cos(empurrao) * 50, 30, 810);
        this.arlen.y = Phaser.Math.Clamp(this.arlen.y + Math.sin(empurrao) * 50, 140, 545);
        this.cameras.main.shake(300, 0.018);
        som(this, 'dano');
      }
      if (now >= boss.investidaAte || boss.x < 95 || boss.x > 805 || boss.y < 155 || boss.y > 535) {
        boss.estado = 'recupera';
        boss.recuperaAte = now + 560;
        boss.x = Phaser.Math.Clamp(boss.x, 95, 805);
        boss.y = Phaser.Math.Clamp(boss.y, 155, 535);
      }
    } else if (boss.estado === 'recupera') {
      if (now >= boss.recuperaAte) boss.estado = 'aproxima';
    } else {
      const estacaAlvo = this.espacos
        .filter((estaca) => !estaca.ativada)
        .sort((a, b) => Math.hypot(a.x - boss.x, a.y - boss.y) - Math.hypot(b.x - boss.x, b.y - boss.y))[0];
      const destinoX = estacaAlvo ? estacaAlvo.x : boss.confinado ? 170 : alvoX;
      const destinoY = estacaAlvo ? estacaAlvo.y : boss.confinado ? 520 : alvoY;
      dx = destinoX - boss.x;
      dy = destinoY - boss.y;
      const distanciaDestino = Math.hypot(dx, dy) || 1;
      distanciaJogador = Math.hypot(alvoX - boss.x, alvoY - boss.y) || 1;
      if (distanciaDestino > (estacaAlvo ? 30 : boss.confinado ? 28 : 72)) {
        // As estacas atraem One Arm quando Arlen se afasta; sem elas, ele persegue o jogador.
        const ux = dx / distanciaDestino;
        const uy = dy / distanciaDestino;
        const deriva = Math.sin(now / 350) * 0.22;
        const vx = ux - uy * deriva;
        const vy = uy + ux * deriva;
        const modulo = Math.hypot(vx, vy) || 1;
        boss.x += (vx / modulo) * 125 * dt;
        boss.y += (vy / modulo) * 125 * dt;
      }
      direciona(dx, dy);
      const pertoDaEstaca = estacaAlvo && Math.hypot(estacaAlvo.x - boss.x, estacaAlvo.y - boss.y) < 82;
      if (distanciaJogador < 215 && !pertoDaEstaca && now >= boss.proximoAtaque) {
        boss.estado = 'prepara';
        boss.alvoX = alvoX;
        boss.alvoY = alvoY;
        boss.investidaAte = now + 470;
        boss.proximoAtaque = now + 1250;
        this.cameras.main.shake(120, 0.004);
      }
    }

    boss.x = Phaser.Math.Clamp(boss.x, 95, 805);
    boss.y = Phaser.Math.Clamp(boss.y, 155, 535);
    distanciaJogador = Math.hypot(alvoX - boss.x, alvoY - boss.y);
    if (boss.estado !== 'atordoado' && boss.estado !== 'prepara' && boss.estado !== 'investe') {
      for (const estaca of this.espacos) {
        if (!estaca.ativada && Math.hypot(estaca.x - boss.x, estaca.y - boss.y) < 66) {
          estaca.ativada = true;
          boss.vida -= 1;
          boss.estado = 'atordoado';
          boss.atordoadoAte = now + 1050;
          this.spriteOneArm.setTint(0x98efff);
          this.time.delayedCall(320, () => this.spriteOneArm?.clearTint());
          this.cameras.main.shake(320, 0.016);
          som(this, 'nucleo');
          if (boss.vida <= 0) this.encerrarConfronto();
          break;
        }
      }
    }
  }

  encerrarConfronto() {
    this.fase = 'saque';
    this.boss.visivel = false;
    this.aliadosGraf.setVisible(false);
    this.fundoKrasia.clear();
    desenharDesertoKrasia(this.fundoKrasia);
    this.figuras.setVisible(false);
    this.arlen = { x: 435, y: 470, w: 30, h: 40 };
    this.rotular('Deserto de Krasia · recolher fragmentos nas ruínas');
    this.fragmentos = [{ x: 235, y: 345 }, { x: 660, y: 368 }, { x: 450, y: 520 }];
    this.mostrarAviso('Jardir mantém a linha. One Arm recua; ao amanhecer, Arlen parte para as ruínas do deserto.');
  }

  renderizar() {
    const g = this.atores;
    g.clear();
    for (const estaca of this.espacos) {
      g.lineStyle(2, estaca.ativada ? 0xffcb73 : 0x78eaff, estaca.ativada ? 0.85 : 0.55)
        .strokeCircle(estaca.x, estaca.y, 46);
      g.fillStyle(0xdbc48e).fillRect(estaca.x - 3, estaca.y - 9, 6, 18);
      g.fillStyle(estaca.ativada ? 0xffdf93 : 0x94efff).fillCircle(estaca.x, estaca.y - 8, 4);
    }
    this.desenharAliados(this.time.now);
    if (this.boss.visivel) {
      const now = this.time.now;
      const escala = this.boss.estado === 'prepara' ? 1.08
        : this.boss.estado === 'investe' ? 1.1
          : this.boss.estado === 'recupera' ? 0.94 : 1;
      const tremor = this.boss.estado === 'prepara' ? Math.sin(now / 18) * 3
        : this.boss.estado === 'investe' ? Math.sin(now / 12) * 5
          : Math.sin(now / 170) * 1.5;
      const animacao = this.boss.estado === 'prepara' ? 'maneta-prepara'
        : this.boss.estado === 'investe' ? 'maneta-investe'
          : this.boss.estado === 'recupera' || this.boss.estado === 'atordoado' ? 'maneta-recupera'
            : 'maneta-aproxima';
      this.spriteOneArm.play(animacao, true);
      this.spriteOneArm.setPosition(this.boss.x + tremor, this.boss.y + 18 + Math.sin(now / 125) * 2)
        .setDisplaySize(124 * escala, 124 * escala)
        .setVisible(this.boss.estado !== 'atordoado' || Math.floor(now / 90) % 2 === 0);
      if (this.boss.estado === 'prepara') {
        g.lineStyle(4, 0xf07862, 0.55).lineBetween(this.boss.x, this.boss.y, this.boss.alvoX, this.boss.alvoY);
      }
      g.fillStyle(0x24191a, 0.9).fillRect(this.boss.x - 32, this.boss.y - 54, 64, 6);
      g.fillStyle(0xcf6854).fillRect(this.boss.x - 31, this.boss.y - 53, 62 * (this.boss.vida / this.boss.vidaMax), 4);
    } else this.spriteOneArm.setVisible(false);
    this.fragmentos.forEach(({ x, y }) => {
      g.fillStyle(0x75dcf1, 0.22).fillCircle(x, y, 17);
      poligono(g, 0x8cecff, [[x, y - 10], [x + 8, y], [x, y + 10], [x - 8, y]]);
    });
    if (this.arlenAndando) this.spriteArlen.play(`arlen-caminha-${this.direcaoArlen}`, true);
    else {
      this.spriteArlen.anims.stop();
      this.spriteArlen.setFrame({ baixo: 16, esquerda: 17, direita: 18, cima: 19 }[this.direcaoArlen]);
    }
    this.spriteArlen.setPosition(this.arlen.x + 15, this.arlen.y + 31)
      .setVisible(this.time.now >= this.invulneravelAte || Math.floor(this.time.now / 90) % 2 === 0);
    this.status.setText(this.fase === 'chefe' || this.fase === 'cenaEntrada' ? `One Arm · ${this.boss.vida}/${this.boss.vidaMax}`
      : this.fase === 'saque' ? `Fragmentos · ${this.coletados}/3`
        : this.fase === 'deserto' ? (this.etapaDeserto === 1 ? 'Rumo ao acampamento protegido' : 'Amanhecer · siga para leste')
          : ['abban', 'falaAbban', 'caminhoJardir'].includes(this.fase)
            ? (this.fase === 'caminhoJardir' ? 'Krasia · caminho do Labirinto' : 'Bazar · converse com Abban')
      : this.fase === 'jardir' || this.fase === 'falaJardir' ? 'Labirinto · fale com Jardir' : 'Bazar · retorne a Abban');
    this.vidaHud.setText(`Vida ${this.vida}/100`);
    const centroX = this.arlen.x + this.arlen.w / 2;
    const centroY = this.arlen.y + this.arlen.h / 2;
    const pertoAbban = ['abban', 'falaAbban', 'retorno', 'falaRetorno'].includes(this.fase) &&
      Math.hypot(centroX - 150, centroY - 345) < 95;
    const pertoJardir = (this.fase === 'jardir' || this.fase === 'falaJardir')
      && Math.hypot(centroX - 448, centroY - 151) < 100;
    const pertoAcampamento = this.fase === 'deserto' && this.etapaDeserto === 1
      && Math.hypot(centroX - 450, centroY - 342) < 100;
    this.prompt.setText(this.vida <= 0 ? 'R · Tentar novamente   Esc · Menu'
      : this.fase === 'deserto' ? this.etapaDeserto === 1
        ? pertoAcampamento ? this.acampamentoInspecionado ? 'E · Descansar até o amanhecer' : 'E · Examinar o perímetro protegido' : 'Atravesse o deserto até o acampamento'
        : 'Siga para leste até Krasia'
      : this.fase === 'abban' ? pertoAbban ? 'E · Conversar com Abban' : 'Encontre Abban no Bazar'
      : this.fase === 'falaAbban' ? 'E · Continuar conversa com Abban'
      : this.fase === 'caminhoJardir' ? 'Atravesse o Bazar para leste e siga até o Labirinto'
      : this.fase === 'jardir' ? pertoJardir ? 'E · Conhecer Jardir' : 'Atravesse o pátio e aproxime-se de Jardir'
      : this.fase === 'falaJardir' ? 'E · Aceitar o desafio de Jardir'
      : this.fase === 'cenaEntrada' ? 'Espaço / Enter · Pular a cena'
      : this.fase === 'chefe' ? `Jardir e os Sharum · ${this.boss.golpesAliados}/3 investidas   Estacas · ${this.espacos.length}/3`
      : this.fase === 'saque' ? `Recolha os fragmentos rúnicos · ${this.coletados}/3`
      : this.fase === 'retorno' ? pertoAbban ? 'E · Conversar com Abban sobre os fragmentos' : 'Volte ao Bazar e encontre Abban'
      : this.fase === 'falaRetorno' ? 'E · Continuar conversa e receber o mapa de Anoch'
          : 'Volte ao Bazar');
  }
}

class Anoch extends Tela {
  constructor() {
    super('anoch');
  }

  preload() {
    if (!this.textures.exists('anoch-ruinas')) this.load.image('anoch-ruinas', FUNDO_ANOCH);
    if (!this.textures.exists('ward-forbiddance')) this.load.image('ward-forbiddance', WARD_FORBIDDANCE);
    if (!this.textures.exists('ward-defense-key')) this.load.image('ward-defense-key', WARD_DEFENSE_KEY);
    if (!this.textures.exists('ward-silence')) this.load.image('ward-silence', WARD_SILENCE);
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
  }

  create(data = {}) {
    this.rotular('Estrada do Crepúsculo rumo a Anoch');
    this.temMapaAnoch = Boolean(data.mapaAnoch);
    this.portaoAberto = Boolean(data.portaoAberto);
    this.tumbaDescoberta = Boolean(data.tumbaDescoberta);
    this.temLancaKaji = Boolean(data.temLancaKaji);
    this.retornoNoturno = Boolean(data.retornoTumba && data.noite && !data.oneArmDerrotado);
    this.oneArmDerrotado = Boolean(data.oneArmDerrotado);
    this.protecoesTumuloObservadas = Boolean(data.protecoesTumuloObservadas);
    this.cruzouPonteNoRetorno = false;
    this.arlen = data.oneArmDerrotado
      ? { x: 850, y: 650, w: 24, h: 34 }
      : data.retornoTumba
      ? { x: 1600, y: 322, w: 24, h: 34 }
      : { x: 155, y: 1225, w: 24, h: 34 };
    this.descobriuInscricao = Boolean(data.descobriuInscricao);
    this.progressoSelos = this.portaoAberto ? SELOS_PORTAO_ANOCH.length : 0;
    this.selosAtivados = SELOS_PORTAO_ANOCH.map((_, indice) => indice < this.progressoSelos);
    this.diarioAberto = false;
    this.mapaAberto = false;
    this.puzzleAberto = false;
    this.escolhasWards = [-1, -1, -1];
    this.discoFocado = 0;
    this.mensagemAte = 0;
    this.desfocada = document.hidden;
    this.direcaoArlen = 'baixo';
    this.arlenAndando = false;
    this.passo = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');
    registrarAnimacoesArlen(this);

    this.add.image(0, 0, 'anoch-ruinas').setOrigin(0)
      .setDisplaySize(ANOCH_LARGURA, ANOCH_ALTURA).setDepth(0);
    const atmosfera = this.add.graphics().setDepth(1);
    desenharAtmosferaAnoch(atmosfera);
    if (this.retornoNoturno) {
      const noite = this.add.graphics().setDepth(1.5);
      noite.fillStyle(0x061329, 0.62).fillRect(0, 0, ANOCH_LARGURA, ANOCH_ALTURA);
      noite.fillStyle(0xb8d8ec, 0.8).fillCircle(1680, 365, 24);
      noite.fillStyle(0xe4f2ff, 0.12).fillCircle(1680, 365, 46);
      for (let indice = 0; indice < 48; indice += 1) {
        const x = (indice * 397 + 83) % ANOCH_LARGURA;
        const y = 95 + ((indice * 211 + 47) % 510);
        noite.fillStyle(0xc9e9fa, indice % 3 === 0 ? 0.72 : 0.38)
          .fillCircle(x, y, indice % 5 === 0 ? 2 : 1);
      }
    }
    this.criarPortaoAnimado();
    this.cameras.main.setBounds(0, 0, ANOCH_LARGURA, ANOCH_ALTURA);
    this.alvoCamera = this.add.zone(this.arlen.x + 12, this.arlen.y + 17, 1, 1);
    this.cameras.main.startFollow(this.alvoCamera, true, 0.08, 0.08);
    this.atores = this.add.graphics().setDepth(5);
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(16).setDepth(5.5);

    this.indicadorPortao = this.add.container(PORTAO_ANOCH.x, PORTAO_ANOCH.y + 10).setDepth(6);
    const brilhoPortao = this.add.graphics();
    brilhoPortao.lineStyle(2, 0x84e8fa, 0.75).strokeCircle(0, 0, 56);
    brilhoPortao.fillStyle(0x84e8fa, 0.9);
    poligono(brilhoPortao, 0x84e8fa, [[0, -9], [8, 0], [0, 9], [-8, 0]]);
    this.indicadorPortao.add(brilhoPortao);
    this.indicadorPortao.setVisible(!this.portaoAberto);
    this.tweens.add({
      targets: this.indicadorPortao,
      alpha: { from: 0.48, to: 1 },
      scale: { from: 0.92, to: 1.06 },
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.areaPortao = this.add.zone(PORTAO_ANOCH.x, PORTAO_ANOCH.y + 10, 118, 104)
      .setDepth(7).setInteractive({ useHandCursor: true });
    this.areaPortao.on('pointerdown', () => this.interagir('portao'));
    this.selosPortao = SELOS_PORTAO_ANOCH.map((selo, indice) => {
      const placa = this.add.graphics().setDepth(6.4);
      const glifo = this.add.image(selo.x, selo.y, selo.textura)
        .setDisplaySize(19, 19).setDepth(6.6)
        .setTint(this.selosAtivados[indice] ? 0x84e8fa : 0xd5bd8c);
      const zona = this.add.zone(selo.x, selo.y, 48, 48).setDepth(7)
        .setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => this.interagirSelo(indice, true));
      return { ...selo, placa, glifo, zona };
    });
    this.areaInscricao = this.add.zone(INSCRICAO_ANOCH.x, INSCRICAO_ANOCH.y, 100, 120)
      .setDepth(7).setInteractive({ useHandCursor: true });
    this.areaInscricao.on('pointerdown', () => this.interagir('inscricao'));
    this.atualizarVisuaisSelos();

    this.hud = painel(this, 16, 12, 868, 48).setScrollFactor(0).setDepth(20);
    titulo(this, 31, 24, 'Ato II · Rumo às Ruínas de Anoch', { fontSize: '21px' })
      .setScrollFactor(0).setDepth(21);
    this.instrucao = texto(this, 18, 608,
      'WASD / Setas · mover   E / Clique · interagir   J · diário   P · mapa   Esc · menu',
      { fontSize: '13px', color: CINZA, backgroundColor: '#0a1726', padding: { x: 7, y: 3 } })
      .setScrollFactor(0).setDepth(21);
    this.prompt = texto(this, 450, 555, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 12, y: 7 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(21);
    this.mapaDica = texto(this, 865, 75, this.temMapaAnoch ? 'P · Mapa de Abban' : 'Sem mapa de Abban', {
      color: OURO, fontSize: '13px', backgroundColor: '#0a1726', padding: { x: 7, y: 3 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(21);
    this.aviso = texto(this, 450, 87, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 14, y: 8 },
      wordWrap: { width: 690 }, align: 'center',
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(22);
    this.diario = this.add.container(0, 0).setScrollFactor(0).setDepth(30).setVisible(false);
    this.diario.add(painel(this, 125, 120, 650, 390).setScrollFactor(0));
    this.diario.add(titulo(this, 160, 151, 'Diário de Arlen'));
    this.textoDiario = texto(this, 160, 203, '', {
      fontSize: '18px', lineSpacing: 9, wordWrap: { width: 560 },
    });
    this.diario.add(this.textoDiario);
    this.diario.add(texto(this, 741, 467, 'J / Esc · Fechar', { color: AZUL }).setOrigin(1, 0));
    this.criarMapaAbban();
    this.criarPuzzleWards();

    this.teclado((codigo) => {
      if (this.abrindoPortao) return;
      if (this.puzzleAberto) {
        if (codigo === 'Escape') this.fecharPuzzle();
        else if (codigo === 'KeyJ') this.consultarDurantePuzzle('diario');
        else if (codigo === 'KeyP') this.consultarDurantePuzzle('mapa');
        else if (codigo === 'ArrowLeft') this.focarDisco(-1);
        else if (codigo === 'ArrowRight') this.focarDisco(1);
        else if (codigo === 'ArrowUp' || codigo === 'ArrowDown') this.girarDisco();
        else if (codigo === 'Enter' || codigo === 'Space') this.verificarPuzzle();
        return;
      }
      if (codigo === 'Escape') {
        if (this.diarioAberto) this.alternarDiario();
        else if (this.mapaAberto) this.alternarMapa();
        else this.scene.start('menu');
      } else if (codigo === 'KeyJ') this.alternarDiario();
      else if (codigo === 'KeyP' && !this.diarioAberto) this.alternarMapa();
      else if (codigo === 'KeyE' && !this.diarioAberto && !this.mapaAberto) this.interagir();
    });
    const perderFoco = () => {
      this.desfocada = true;
      for (const tecla of Object.values(this.passo)) tecla.reset();
    };
    const ganharFoco = () => { this.desfocada = false; };
    this.game.events.on('blur', perderFoco).on('hidden', perderFoco)
      .on('focus', ganharFoco).on('visible', ganharFoco);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', perderFoco).off('hidden', perderFoco)
        .off('focus', ganharFoco).off('visible', ganharFoco);
    });
    this.indicadorSom();
    this.statusSom.setScrollFactor(0).setDepth(22);
    this.renderizar();
    if (data.retornoTumba) this.mostrarAviso(this.temLancaKaji
      ? data.oneArmDerrotado
        ? 'One Arm foi derrotado. Arlen deixa a ponte para trás e segue pela estrada de Anoch.'
        : 'Arlen emerge com a Lança de Kaji. A noite caiu; atravesse a ponte para sair das ruínas.'
      : 'Arlen retorna à entrada. A tumba permanece aberta para exploração.');
    else if (this.temMapaAnoch) this.mostrarAviso('O mapa de Abban conduz à garganta e às Ruínas de Anoch. Pressione P para consultá-lo.');
  }

  criarMapaAbban() {
    this.mapaOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(40).setVisible(false);
    this.mapaOverlay.add(this.add.rectangle(0, 0, LARGURA, ALTURA, 0x02070d, 0.78).setOrigin(0));
    this.mapaOverlay.add(this.add.rectangle(125, 82, 650, 486, 0xe4d0a5, 0.98)
      .setOrigin(0).setStrokeStyle(3, 0x8a714a));
    this.mapaOverlay.add(titulo(this, 160, 105, 'Rota de Abban · Anoch Sun', {
      color: '#372d21', fontSize: '27px',
    }));
    this.mapaOverlay.add(texto(this, 160, 148, this.temMapaAnoch
      ? 'A rota cruza o monólito e termina no portão das ruínas.'
      : 'Sem o mapa, a rota para Anoch ainda não pode ser confirmada.', {
      color: '#3b3023', fontSize: '17px',
    }));
    const linhas = this.add.graphics();
    linhas.lineStyle(5, 0x876943, 0.78)
      .lineBetween(225, 247, 360, 247)
      .lineBetween(360, 247, 495, 247)
      .lineBetween(495, 247, 650, 247);
    [[225, 'Acampamento'], [360, 'Monólito'], [495, 'Garganta'], [650, 'Anoch']].forEach(([x, nome]) => {
      linhas.fillStyle(0x755c3b).fillCircle(x, 247, 9);
      this.mapaOverlay.add(texto(this, x, 263, nome, {
        color: '#3b3023', fontSize: '13px',
      }).setOrigin(0.5, 0));
    });
    this.mapaOverlay.add(linhas);
    this.mapaOverlay.add(texto(this, 160, 307, 'Encaixe as wards nos discos nesta ordem, da esquerda para a direita:', {
      color: '#3b3023', fontSize: '16px',
    }));
    SELOS_PORTAO_ANOCH.forEach((selo, indice) => {
      const x = 235 + indice * 210;
      this.mapaOverlay.add(this.add.image(x, 375, selo.textura).setDisplaySize(48, 48));
      this.mapaOverlay.add(texto(this, x, 412, `${indice + 1}. ${selo.nome}`, {
        color: '#3b3023', fontSize: '15px',
      }).setOrigin(0.5, 0));
    });
    this.mapaOverlay.add(texto(this, 160, 477,
      'A inscrição do monólito pode ajudar Arlen a reconhecer os glifos.', {
        color: '#3b3023', fontSize: '15px', wordWrap: { width: 560 },
      }));
    this.mapaOverlay.add(texto(this, 740, 530, 'P / Esc · fechar', {
      color: '#3b3023', fontSize: '15px',
    }).setOrigin(1, 0));
  }

  criarPuzzleWards() {
    this.puzzleOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(50).setVisible(false);
    const fundo = this.add.rectangle(0, 0, LARGURA, ALTURA, 0x02070d, 0.84)
      .setOrigin(0).setInteractive();
    fundo.on('pointerdown', (_ponteiro, _x, _y, evento) => evento.stopPropagation());
    this.puzzleOverlay.add(fundo);
    this.puzzleOverlay.add(painel(this, 120, 105, 660, 445));
    this.puzzleOverlay.add(titulo(this, 450, 126, 'O mecanismo de Anoch', { fontSize: '27px' }).setOrigin(0.5, 0));
    this.puzzleOverlay.add(texto(this, 450, 166,
      'Alinhe as três wards conforme o mapa. Setas ← → escolhem o disco; ↑ ↓ giram.', {
        fontSize: '15px', color: CINZA,
      }).setOrigin(0.5, 0));
    this.puzzleSlots = SELOS_PORTAO_ANOCH.map((selo, indice) => {
      const x = 270 + indice * 180;
      const placa = this.add.graphics();
      const glifo = this.add.image(x, 302, selo.textura).setDisplaySize(54, 54).setVisible(false);
      const vazio = texto(this, x, 302, '—', { fontSize: '39px', color: CINZA }).setOrigin(0.5);
      const nome = texto(this, x, 354, 'Disco ' + (indice + 1), { fontSize: '16px', color: GELO }).setOrigin(0.5, 0);
      const estado = texto(this, x, 380, '', { fontSize: '15px', color: CINZA }).setOrigin(0.5, 0);
      const zona = this.add.zone(x, 310, 140, 150).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => {
        this.discoFocado = indice;
        this.girarDisco();
      });
      this.puzzleOverlay.add([placa, glifo, vazio, nome, estado, zona]);
      return { x, placa, glifo, vazio, nome, estado, zona };
    });
    this.puzzleFeedback = texto(this, 450, 438, 'Escolha uma ward para cada disco.', {
      fontSize: '16px', color: GELO,
    }).setOrigin(0.5, 0);
    const verificar = texto(this, 450, 485, 'Enter · Verificar alinhamento', {
      fontSize: '17px', color: AZUL, backgroundColor: '#10283a', padding: { x: 13, y: 8 },
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
    verificar.on('pointerdown', () => this.verificarPuzzle());
    const consultarDiario = texto(this, 330, 526, 'J · Diário', {
      fontSize: '14px', color: CINZA,
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
    consultarDiario.on('pointerdown', () => this.consultarDurantePuzzle('diario'));
    const consultarMapa = texto(this, 570, 526, 'P · Mapa', {
      fontSize: '14px', color: CINZA,
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
    consultarMapa.on('pointerdown', () => this.consultarDurantePuzzle('mapa'));
    const fechar = texto(this, 450, 526, 'Esc · voltar ao jogo', {
      fontSize: '14px', color: AZUL,
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
    fechar.on('pointerdown', () => this.fecharPuzzle());
    this.puzzleOverlay.add([this.puzzleFeedback, verificar, consultarDiario, consultarMapa, fechar]);
    this.atualizarPuzzle();
  }

  criarPortaoAnimado() {
    const cx = PORTAO_ANOCH.x;
    const cy = PORTAO_ANOCH.y;
    const larguraFolha = 48;
    const alturaFolha = 98;
    const criarTextura = (chave, lado) => {
      if (this.textures.exists(chave)) return;
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x4b3827, 1).fillRoundedRect(0, 0, larguraFolha, alturaFolha, 7);
      g.lineStyle(4, 0xb28a51, 1).strokeRoundedRect(2, 2, larguraFolha - 4, alturaFolha - 4, 6);
      g.lineStyle(2, 0x755436, 1).strokeRoundedRect(8, 8, larguraFolha - 16, alturaFolha - 16, 4);
      g.lineStyle(2, 0xd0a969, 0.9);
      for (const x of [14, 24, 34]) g.lineBetween(x, 16, x, alturaFolha - 16);
      g.lineStyle(2, 0xe0bd78, 0.95).strokeCircle(lado === 'esquerda' ? 37 : 11, alturaFolha / 2, 8);
      g.fillStyle(0x82d7df, 0.95);
      g.fillCircle(lado === 'esquerda' ? 37 : 11, alturaFolha / 2, 2.5);
      for (const y of [13, alturaFolha - 13]) {
        g.fillStyle(0xdbc18d, 1).fillCircle(24, y, 2.5);
      }
      g.generateTexture(chave, larguraFolha, alturaFolha);
      g.destroy();
    };
    criarTextura('portao-anoch-esquerda', 'esquerda');
    criarTextura('portao-anoch-direita', 'direita');

    const vao = this.add.graphics().setDepth(5.2);
    vao.fillStyle(0x090d13, 0.98)
      .fillEllipse(cx, cy - 10, 94, 122)
      .fillRect(cx - 47, cy - 10, 94, 56);
    this.portaoEsquerda = this.add.sprite(cx - larguraFolha, cy, 'portao-anoch-esquerda')
      .setOrigin(0, 0.5).setDepth(5.8);
    this.portaoDireita = this.add.sprite(cx + larguraFolha, cy, 'portao-anoch-direita')
      .setOrigin(1, 0.5).setDepth(5.8);
    this.portoes = [this.portaoEsquerda, this.portaoDireita];
    this.portaoAbertoVisualmente = false;
    if (this.portaoAberto) this.abrirPortaoVisual(true);
  }

  abrirPortaoVisual(imediato = false) {
    const final = [
      { angle: -72, x: PORTAO_ANOCH.x - 66 },
      { angle: 72, x: PORTAO_ANOCH.x + 66 },
    ];
    this.portaoAbertoVisualmente = true;
    this.indicadorPortao?.setVisible(false);
    if (imediato) {
      this.portaoEsquerda.setAngle(final[0].angle).setX(final[0].x);
      this.portaoDireita.setAngle(final[1].angle).setX(final[1].x);
      return Promise.resolve();
    }
    this.cameras.main.shake(420, 0.003);
    som(this, 'nucleo');
    return new Promise((resolve) => {
      this.tweens.add({
        targets: this.portaoEsquerda,
        angle: final[0].angle,
        x: final[0].x,
        duration: 1450,
        ease: 'Cubic.easeOut',
      });
      this.tweens.add({
        targets: this.portaoDireita,
        angle: final[1].angle,
        x: final[1].x,
        duration: 1450,
        ease: 'Cubic.easeOut',
        onComplete: resolve,
      });
    });
  }

  abrirPuzzle() {
    this.puzzleAberto = true;
    this.puzzleOverlay.setVisible(true);
    this.atualizarPuzzle();
  }

  fecharPuzzle() {
    this.puzzleAberto = false;
    this.puzzleOverlay.setVisible(false);
    this.renderizar();
  }

  consultarDurantePuzzle(destino) {
    this.fecharPuzzle();
    if (destino === 'diario') this.alternarDiario();
    else this.alternarMapa();
  }

  focarDisco(direcao) {
    this.discoFocado = (this.discoFocado + direcao + this.puzzleSlots.length) % this.puzzleSlots.length;
    this.atualizarPuzzle();
  }

  girarDisco() {
    this.escolhasWards[this.discoFocado] = (this.escolhasWards[this.discoFocado] + 1) % SELOS_PORTAO_ANOCH.length;
    this.atualizarPuzzle();
    som(this, 'runa');
  }

  atualizarPuzzle(avaliacao = null) {
    if (!this.puzzleSlots) return;
    const estado = avaliacao ?? avaliarWardsAnoch(this.escolhasWards);
    this.puzzleSlots.forEach((slot, indice) => {
      const escolha = this.escolhasWards[indice];
      const selecionada = escolha >= 0 ? SELOS_PORTAO_ANOCH[escolha] : null;
      const correta = Boolean(avaliacao && estado.corretos[indice]);
      const cor = correta ? 0x68d7b0 : (avaliacao && escolha >= 0 ? 0xd57972 : 0xb79b6c);
      slot.placa.clear();
      slot.placa.fillStyle(indice === this.discoFocado ? 0x18364a : 0x111f2d, 0.98)
        .fillRoundedRect(slot.x - 68, 230, 136, 184, 12);
      slot.placa.lineStyle(indice === this.discoFocado ? 3 : 2, indice === this.discoFocado ? 0x84e8fa : cor, 0.95)
        .strokeRoundedRect(slot.x - 68, 230, 136, 184, 12);
      slot.glifo.setVisible(Boolean(selecionada));
      if (selecionada) slot.glifo.setTexture(selecionada.textura).setTint(correta ? 0x84e8fa : 0xe4cf9e);
      slot.vazio.setVisible(!selecionada);
      slot.nome.setText(selecionada?.nome ?? 'Disco ' + (indice + 1));
      slot.estado.setText(avaliacao ? (correta ? '✓ alinhado' : (escolha < 0 ? 'vazio' : 'ajustar')) : '↑ ↓ selecionar');
      slot.estado.setColor(correta ? AZUL : CINZA);
    });
  }

  verificarPuzzle() {
    if (this.abrindoPortao || this.portaoAberto) return;
    const resultado = avaliarWardsAnoch(this.escolhasWards);
    this.atualizarPuzzle(resultado);
    if (resultado.completo) {
      this.puzzleFeedback.setText('Os três discos ressoam. O portão de Anoch se abre!').setColor(AZUL);
      this.selosAtivados = [true, true, true];
      this.progressoSelos = SELOS_PORTAO_ANOCH.length;
      this.portaoAberto = true;
      this.atualizarVisuaisSelos();
      this.abrindoPortao = true;
      this.puzzleOverlay.setAlpha(1);
      this.tweens.add({
        targets: this.puzzleOverlay,
        alpha: 0,
        delay: 650,
        duration: 650,
        ease: 'Sine.inOut',
        onComplete: async () => {
          this.puzzleOverlay.setVisible(false).setAlpha(1);
          this.puzzleAberto = false;
          await this.abrirPortaoVisual();
          this.abrindoPortao = false;
          this.mostrarAviso('As duas folhas se abrem para fora. Uma escadaria desce sob as ruínas. E · descer.');
          this.renderizar();
        },
      });
    } else if (resultado.preenchidos < SELOS_PORTAO_ANOCH.length) {
      this.puzzleFeedback.setText(`Ainda há discos vazios · ${resultado.preenchidos}/3 preenchidos.`).setColor(OURO);
      som(this, 'dialogo');
    } else {
      const acertos = resultado.corretos.filter(Boolean).length;
      this.puzzleFeedback.setText(`${acertos}/3 discos alinhados. Os acertos ficam acesos; ajuste os demais.`)
        .setColor(OURO);
      som(this, 'dialogo');
    }
  }

  alternarMapa() {
    if (!this.temMapaAnoch) {
      this.mostrarAviso('Arlen precisa negociar a rota com Abban antes de consultar o mapa de Anoch.');
      return;
    }
    this.mapaAberto = !this.mapaAberto;
    this.mapaOverlay.setVisible(this.mapaAberto);
    if (this.mapaAberto && this.diarioAberto) this.alternarDiario();
    this.renderizar();
  }

  atualizarVisuaisSelos() {
    for (let indice = 0; indice < this.selosPortao.length; indice += 1) {
      const selo = this.selosPortao[indice];
      const visivel = !this.portaoAberto;
      selo.placa.setVisible(visivel);
      selo.glifo.setVisible(visivel);
      selo.zona.setVisible(visivel);
      const ativo = this.selosAtivados[indice];
      selo.placa.clear();
      selo.placa.fillStyle(ativo ? 0x1b5c62 : 0x342a24, 0.96).fillCircle(selo.x, selo.y, 16);
      selo.placa.lineStyle(2, ativo ? 0x84e8fa : 0xb79b6c, ativo ? 0.95 : 0.7)
        .strokeCircle(selo.x, selo.y, 16);
      selo.glifo.setTint(ativo ? 0x84e8fa : 0xe4cf9e);
    }
  }

  interagirSelo(indice, clique = false) {
    if (this.puzzleAberto || this.abrindoPortao) return;
    const selo = SELOS_PORTAO_ANOCH[indice];
    const centro = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
    if (Math.hypot(centro.x - selo.x, centro.y - selo.y) > 82) {
      if (clique) this.mostrarAviso('Aproxime-se dos selos para examiná-los.');
      return;
    }
    if (this.portaoAberto) {
      this.mostrarAviso('Os três selos já foram ativados. O acesso à tumba está aberto.');
      return;
    }
    if (!this.temMapaAnoch) {
      this.mostrarAviso('O mecanismo exige a rota que Abban marcou no mapa.');
      return;
    }
    if (!this.descobriuInscricao) {
      this.mostrarAviso('Os glifos parecem familiares. Observe a inscrição no monólito antes de tocar nos selos.');
      return;
    }
    this.abrirPuzzle();
  }

  interagir(alvo = null) {
    if (this.diarioAberto || this.mapaAberto || this.puzzleAberto || this.abrindoPortao) return;
    const centroArlen = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
    const distanciaInscricao = Math.hypot(centroArlen.x - INSCRICAO_ANOCH.x, centroArlen.y - INSCRICAO_ANOCH.y);
    const naFrenteDoPortao = centroArlen.x >= FRENTE_PORTAO_ANOCH.x &&
      centroArlen.x <= FRENTE_PORTAO_ANOCH.x + FRENTE_PORTAO_ANOCH.w &&
      centroArlen.y >= FRENTE_PORTAO_ANOCH.y &&
      centroArlen.y <= FRENTE_PORTAO_ANOCH.y + FRENTE_PORTAO_ANOCH.h;
    if (alvo === 'portao') {
      this.examinarPortao();
    } else if (alvo === 'inscricao') {
      if (distanciaInscricao < 95) this.observarInscricao();
      else this.mostrarAviso('Aproxime-se do monólito para observar a inscrição.');
    } else if (distanciaInscricao < 95) {
      this.observarInscricao();
    } else if (naFrenteDoPortao) {
      const indiceEsperado = this.progressoSelos;
      const seloEsperado = this.selosPortao[indiceEsperado];
      const distanciaSelo = seloEsperado
        ? Math.hypot(centroArlen.x - seloEsperado.x, centroArlen.y - seloEsperado.y)
        : Infinity;
      if (seloEsperado && distanciaSelo < 82 && !this.portaoAberto) {
        this.interagirSelo(indiceEsperado);
      } else this.examinarPortao();
    }
  }

  observarInscricao() {
    this.descobriuInscricao = true;
    this.mostrarAviso('Arlen reconhece no monólito um dos glifos desenhados no mapa de Abban e registra a descoberta no diário.');
    som(this, 'reliquia');
  }

  examinarPortao() {
    const centroArlen = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
    const naFrenteDoPortao = centroArlen.x >= FRENTE_PORTAO_ANOCH.x &&
      centroArlen.x <= FRENTE_PORTAO_ANOCH.x + FRENTE_PORTAO_ANOCH.w &&
      centroArlen.y >= FRENTE_PORTAO_ANOCH.y &&
      centroArlen.y <= FRENTE_PORTAO_ANOCH.y + FRENTE_PORTAO_ANOCH.h;
    if (!naFrenteDoPortao) {
      this.mostrarAviso('Aproxime-se do portão para examiná-lo.');
      return;
    }
    if (this.portaoAberto) {
      this.scene.start('tumba-kaji', {
        mapaAnoch: this.temMapaAnoch,
        tumbaDescoberta: this.tumbaDescoberta,
      });
    } else if (!this.temMapaAnoch) {
      this.mostrarAviso('O portão está selado. A rota de Abban pode conter a sequência para abri-lo.');
      som(this, 'dialogo');
    } else if (!this.descobriuInscricao) {
      this.mostrarAviso('O portão está fechado. O mapa aponta um monólito inscrito antes da garganta.');
      som(this, 'dialogo');
    } else {
      this.abrirPuzzle();
    }
  }

  mostrarAviso(mensagem) {
    this.aviso.setText(mensagem).setVisible(true);
    this.mensagemAte = this.time.now + 4500;
  }

  alternarDiario() {
    if (this.mapaAberto) this.alternarMapa();
    this.diarioAberto = !this.diarioAberto;
    this.diario.setVisible(this.diarioAberto);
    const notas = [];
    if (this.temMapaAnoch) notas.push('Mapa de Abban: rota até Anoch e ordem dos três selos da entrada. Pressione P para consultá-lo.');
    if (this.descobriuInscricao) notas.push('Monólito: Arlen reconheceu um glifo que também aparece no mapa. A inscrição indica que os discos recebem wards encaixadas da esquerda para a direita.');
    if (this.tumbaDescoberta) notas.push(this.temLancaKaji
      ? 'Tumba de Kaji: descoberta sob as ruínas. A Lança de Kaji foi encontrada no interior.'
      : 'Tumba de Kaji: descoberta sob as ruínas. O sarcófago e a lança aguardam exploração.');
    if (this.protecoesTumuloObservadas) {
      notas.push('Tumba de Kaji: Arlen passou algum tempo estudando as proteções gravadas no sarcófago antes de levar a lança.');
    }
    if (this.descobriuInscricao && this.temMapaAnoch) {
      notas.push('A inscrição do monólito associa os três glifos aos discos do portão. O mapa de Abban mostra a ordem: Forbiddance, Defense Key e Silence.');
    }
    if (this.progressoSelos > 0 && !this.portaoAberto) notas.push(`Discos alinhados: ${this.progressoSelos}/3.`);
    this.textoDiario.setText(notas.length ? notas.join('\n\n')
      : 'As páginas permanecem vazias. Observe os marcos da estrada para registrar descobertas.');
  }

  colide(corpo) {
    if (corpo.x < 12 || corpo.y < 84 || corpo.x + corpo.w > ANOCH_LARGURA - 12 ||
        corpo.y + corpo.h > ANOCH_ALTURA - 12) return true;
    if (sobrepoeRetangulos(corpo, RAVINA_ANOCH)) {
      const centroArlen = { x: corpo.x + corpo.w / 2, y: corpo.y + corpo.h / 2 };
      if (!pontoDentroDoPoligono(centroArlen, PONTE_ANOCH)) return true;
    }
    return PAREDES_ANOCH.some((parede) => sobrepoeRetangulos(corpo, parede));
  }

  update(_, delta) {
    if (this.desfocada || this.diarioAberto || this.mapaAberto || this.puzzleAberto || this.abrindoPortao) {
      this.arlenAndando = false;
      this.renderizar();
      return;
    }
    const teclas = this.passo;
    const xAntes = this.arlen.x;
    const yAntes = this.arlen.y;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const distancia = 190 * Math.min(delta, 50) / 1000;
    const horizontal = { ...this.arlen, x: this.arlen.x + dx * distancia };
    if (!this.colide(horizontal)) this.arlen = horizontal;
    const vertical = { ...this.arlen, y: this.arlen.y + dy * distancia };
    if (!this.colide(vertical)) this.arlen = vertical;
    const deslocamentoX = this.arlen.x - xAntes;
    const deslocamentoY = this.arlen.y - yAntes;
    this.arlenAndando = Boolean(deslocamentoX || deslocamentoY);
    if (this.arlenAndando) {
      this.direcaoArlen = Math.abs(deslocamentoX) > Math.abs(deslocamentoY)
        ? (deslocamentoX < 0 ? 'esquerda' : 'direita')
        : (deslocamentoY < 0 ? 'cima' : 'baixo');
    }
    this.alvoCamera.setPosition(this.arlen.x + this.arlen.w / 2, this.arlen.y + this.arlen.h / 2);
    if (this.retornoNoturno && !this.oneArmDerrotado) {
      const centro = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
      const sobrePonte = pontoDentroDoPoligono(centro, PONTE_ANOCH);
      if (sobrePonte && centro.x < 1400) this.cruzouPonteNoRetorno = true;
      if (this.cruzouPonteNoRetorno && !sobrePonte && centro.x < 930 && centro.y > 560 && centro.y < 800) {
        this.scene.start('one-arm-anoch', { mapaAnoch: this.temMapaAnoch });
        return;
      }
    }
    if (this.aviso.visible && this.time.now > this.mensagemAte) this.aviso.setVisible(false);
    this.renderizar();
  }

  renderizar() {
    const g = this.atores;
    g.clear();
    if (this.arlenAndando) {
      this.spriteArlen.play(`arlen-caminha-${this.direcaoArlen}`, true);
    } else {
      this.spriteArlen.anims.stop();
      const quadroParado = {
        baixo: 16, esquerda: 17, direita: 18, cima: 19,
      }[this.direcaoArlen];
      this.spriteArlen.setFrame(quadroParado);
    }
    this.spriteArlen.setPosition(this.arlen.x + this.arlen.w / 2, this.arlen.y + 31);
    const centroArlen = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
    const pertoInscricao = Math.hypot(centroArlen.x - INSCRICAO_ANOCH.x, centroArlen.y - INSCRICAO_ANOCH.y) < 90;
    const pertoPortao = centroArlen.x >= FRENTE_PORTAO_ANOCH.x &&
      centroArlen.x <= FRENTE_PORTAO_ANOCH.x + FRENTE_PORTAO_ANOCH.w &&
      centroArlen.y >= FRENTE_PORTAO_ANOCH.y &&
      centroArlen.y <= FRENTE_PORTAO_ANOCH.y + FRENTE_PORTAO_ANOCH.h;
    const seloProximo = this.selosPortao
      .map((selo, indice) => ({ selo, indice, distancia: Math.hypot(centroArlen.x - selo.x, centroArlen.y - selo.y) }))
      .sort((a, b) => a.distancia - b.distancia)[0];
    let prompt = '';
    if (this.abrindoPortao) prompt = '';
    else if (pertoInscricao) prompt = 'E / Clique · Observar a inscrição';
    else if (pertoPortao && this.portaoAberto) prompt = 'E / Clique · Entrar na tumba de Kaji';
    else if (pertoPortao && !this.descobriuInscricao) prompt = 'E · Examinar o portão   J · Diário   P · Mapa';
    else if (pertoPortao && this.temMapaAnoch && this.descobriuInscricao) {
      prompt = 'E / Clique · Alinhar as wards do portão';
    } else if (pertoPortao) prompt = 'E / Clique · Examinar os selos da entrada';
    this.prompt.setText(prompt)
      .setVisible(Boolean(prompt) && !this.diarioAberto && !this.mapaAberto);
  }
}

class ConfrontoOneArmAnoch extends Tela {
  constructor() {
    super('one-arm-anoch');
  }

  preload() {
    if (!this.textures.exists('anoch-ruinas')) this.load.image('anoch-ruinas', FUNDO_ANOCH);
    if (!this.textures.exists('maneta-spritesheet')) {
      this.load.spritesheet('maneta-spritesheet', MANETA_SPRITESHEET, {
        frameWidth: 623, frameHeight: 630,
      });
    }
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
  }

  create(data = {}) {
    this.rotular('Ato II · Noite em Anoch · One Arm');
    this.mapaAnoch = Boolean(data.mapaAnoch);
    this.arlen = { x: 170, y: 465, w: 26, h: 36 };
    this.direcaoArlen = 'direita';
    this.arlenAndando = false;
    this.vida = VIDA_PROTEGIDO;
    this.invulneravelAte = 0;
    this.cooldownAtaqueAte = 0;
    this.ataqueAte = 0;
    this.ataqueSolicitado = false;
    this.ataqueAcertou = false;
    this.fase = 'combate';
    this.mensagemAte = 0;
    this.boss = {
      x: 708, y: 245, vida: VIDA_ONE_ARM_ANOCH, vidaMax: VIDA_ONE_ARM_ANOCH,
      estado: 'aproxima', proximoAtaque: 0, preparaAte: 0, recuperaAte: 0,
      invulneravelAte: 0, alvoX: 0, alvoY: 0, investidaX: 0, investidaY: 0,
      acertouNaInvestida: false,
    };
    this.passo = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');
    registrarAnimacoesArlen(this);
    registrarAnimacoesOneArm(this);

    this.add.image(0, 0, 'anoch-ruinas').setOrigin(0).setDisplaySize(LARGURA, ALTURA).setDepth(0);
    this.fundo = this.add.graphics().setDepth(1);
    this.fundo.fillStyle(0x061329, 0.68).fillRect(0, 0, LARGURA, ALTURA);
    this.fundo.fillStyle(0xc7e4f5, 0.72).fillCircle(774, 137, 18);
    this.fundo.fillStyle(0xe4f2ff, 0.11).fillCircle(774, 137, 38);
    for (let indice = 0; indice < 22; indice += 1) {
      const x = (indice * 157 + 31) % LARGURA;
      const y = 84 + ((indice * 83 + 19) % 460);
      this.fundo.fillStyle(0xd4ecfb, indice % 3 === 0 ? 0.7 : 0.35)
        .fillCircle(x, y, indice % 4 === 0 ? 2 : 1);
    }
    this.fundo.fillStyle(0x574536, 0.74).fillEllipse(450, 365, 730, 400);
    this.fundo.lineStyle(3, 0xd8b878, 0.48).strokeEllipse(450, 365, 600, 300);
    this.fundo.lineStyle(2, 0x80dfef, 0.45).strokeEllipse(450, 365, 495, 238);
    for (const [x, y] of [[170, 290], [720, 500], [770, 205], [315, 520]]) {
      this.fundo.fillStyle(0x342a27, 0.9).fillRoundedRect(x - 19, y - 33, 38, 66, 5);
      this.fundo.lineStyle(2, 0xa98c60, 0.55).strokeRoundedRect(x - 19, y - 33, 38, 66, 5);
      this.fundo.fillStyle(0x84dce9, 0.8).fillCircle(x, y - 15, 3);
    }
    this.atores = this.add.graphics().setDepth(5);
    this.spriteOneArm = this.add.sprite(this.boss.x, this.boss.y + 18, 'maneta-spritesheet')
      .setDisplaySize(150, 150).setFrame(0).setDepth(5.2);
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(18).setDepth(5.5);

    painel(this, 16, 12, 868, 52).setScrollFactor(0).setDepth(20);
    titulo(this, 31, 23, 'Ato II · Noite em Anoch · A Lança de Kaji', { fontSize: '21px' })
      .setScrollFactor(0).setDepth(21);
    this.status = texto(this, 620, 27, '', { color: OURO, fontSize: '15px' })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(21);
    this.barras = this.add.graphics().setScrollFactor(0).setDepth(21);
    this.prompt = texto(this, 450, 567, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 11, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(21);
    this.aviso = texto(this, 450, 77, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(22);
    texto(this, 880, 615, 'WASD/Setas · mover   Espaço/Clique · atacar   R · reiniciar   Esc · menu', {
      color: CINZA, fontSize: '12px',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(21);
    this.teclado((codigo) => {
      if (this.fase === 'vitoria') {
        if (codigo === 'Enter' || codigo === 'KeyE') this.scene.start('resgate-estrada', { aposAnoch: true });
        else if (codigo === 'Escape') this.scene.start('menu');
        return;
      }
      if (this.fase === 'derrota') {
        if (codigo === 'KeyR' || codigo === 'Enter') this.scene.restart();
        else if (codigo === 'Escape') this.scene.start('menu');
        return;
      }
      if (codigo === 'Escape') this.scene.start('menu');
      else if (codigo === 'Space') this.ataqueSolicitado = true;
      else if (codigo === 'KeyR') this.scene.restart();
    });
    this.ataqueMouse = () => { this.ataqueSolicitado = true; };
    this.input.on('pointerdown', this.ataqueMouse);
    this.events.once('shutdown', () => this.input.off('pointerdown', this.ataqueMouse));
    this.indicadorSom();
    this.statusSom.setScrollFactor(0).setDepth(21);
    this.mostrarAviso('One Arm cerca Arlen entre as ruínas. Use a Lança de Kaji para atingir o demônio.');
    this.renderizar();
  }

  atacar() {
    const agora = this.time.now;
    if (this.fase !== 'combate' || agora < this.cooldownAtaqueAte) return;
    this.cooldownAtaqueAte = agora + 520;
    this.ataqueAte = agora + 190;
    this.ataqueAcertou = false;
    const px = this.arlen.x + this.arlen.w / 2;
    const py = this.arlen.y + this.arlen.h / 2;
    const vetores = { baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0], cima: [0, -1] };
    const [fx, fy] = vetores[this.direcaoArlen];
    const dx = this.boss.x - px;
    const dy = this.boss.y - py;
    const distancia = Math.hypot(dx, dy) || 1;
    const alinhado = (dx / distancia) * fx + (dy / distancia) * fy > 0.25;
    if (distancia <= 150 && alinhado && agora >= this.boss.invulneravelAte) {
      this.boss.vida = Math.max(0, this.boss.vida - 25);
      this.boss.invulneravelAte = agora + 300;
      this.boss.estado = 'atordoado';
      this.boss.recuperaAte = agora + 370;
      this.ataqueAcertou = true;
      this.cameras.main.shake(120, 0.006);
      this.spriteOneArm.setTint(0x9feaf4);
      this.time.delayedCall(180, () => this.spriteOneArm?.clearTint());
      som(this, 'dano');
      if (this.boss.vida <= 0) this.encerrarConfronto();
    } else som(this, 'runa');
  }

  atualizarOneArm(delta) {
    const agora = this.time.now;
    const px = this.arlen.x + this.arlen.w / 2;
    const py = this.arlen.y + this.arlen.h / 2;
    let dx = px - this.boss.x;
    let dy = py - this.boss.y;
    let distancia = Math.hypot(dx, dy) || 1;
    if (this.boss.estado === 'atordoado') {
      if (agora >= this.boss.recuperaAte) this.boss.estado = 'aproxima';
      return;
    }
    if (this.boss.estado === 'prepara') {
      if (agora >= this.boss.preparaAte) {
        this.boss.estado = 'investe';
        this.boss.investidaAte = agora + 500;
        const tx = this.boss.alvoX - this.boss.x;
        const ty = this.boss.alvoY - this.boss.y;
        const modulo = Math.hypot(tx, ty) || 1;
        this.boss.investidaX = tx / modulo;
        this.boss.investidaY = ty / modulo;
        this.boss.acertouNaInvestida = false;
      }
      return;
    }
    if (this.boss.estado === 'investe') {
      this.boss.x += this.boss.investidaX * 370 * delta;
      this.boss.y += this.boss.investidaY * 370 * delta;
      this.boss.x = Phaser.Math.Clamp(this.boss.x, 75, 825);
      this.boss.y = Phaser.Math.Clamp(this.boss.y, 150, 525);
      distancia = Math.hypot(px - this.boss.x, py - this.boss.y);
      if (distancia < 67 && !this.boss.acertouNaInvestida && agora >= this.invulneravelAte) {
        this.vida = Math.max(0, this.vida - 20);
        this.invulneravelAte = agora + 850;
        this.boss.acertouNaInvestida = true;
        this.cameras.main.shake(220, 0.012);
        som(this, 'dano');
        if (this.vida <= 0) this.fase = 'derrota';
      }
      if (agora >= this.boss.investidaAte || this.boss.x <= 76 || this.boss.x >= 824 ||
          this.boss.y <= 151 || this.boss.y >= 524) {
        this.boss.estado = 'recupera';
        this.boss.recuperaAte = agora + 620;
      }
      return;
    }
    if (this.boss.estado === 'recupera') {
      if (agora >= this.boss.recuperaAte) this.boss.estado = 'aproxima';
      return;
    }
    if (distancia > 92) {
      this.boss.x += (dx / distancia) * 84 * delta;
      this.boss.y += (dy / distancia) * 84 * delta;
    }
    if (distancia < 235 && agora >= this.boss.proximoAtaque) {
      this.boss.estado = 'prepara';
      this.boss.alvoX = px;
      this.boss.alvoY = py;
      this.boss.preparaAte = agora + 620;
      this.boss.proximoAtaque = agora + 1850;
    }
  }

  encerrarConfronto() {
    if (this.fase !== 'combate') return;
    this.fase = 'vitoria';
    this.boss.estado = 'derrotado';
    this.mostrarAviso('A Lança de Kaji atravessa a couraça de One Arm. A caçada terminou.');
    som(this, 'nucleo');
  }

  voltarAnoch(oneArmDerrotado = false) {
    this.scene.start('anoch', {
      mapaAnoch: this.mapaAnoch,
      portaoAberto: true,
      descobriuInscricao: true,
      tumbaDescoberta: true,
      retornoTumba: true,
      temLancaKaji: true,
      oneArmDerrotado,
    });
  }

  mostrarAviso(mensagem) {
    this.aviso.setText(mensagem).setVisible(true);
    this.mensagemAte = this.time.now + 3800;
  }

  update(_, delta) {
    if (this.fase === 'vitoria' || this.fase === 'derrota') {
      this.renderizar();
      return;
    }
    const teclas = this.passo;
    const xAntes = this.arlen.x;
    const yAntes = this.arlen.y;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const passo = 195 * Math.min(delta, 50) / 1000;
    this.arlen.x = Phaser.Math.Clamp(this.arlen.x + dx * passo, 40, 835 - this.arlen.w);
    this.arlen.y = Phaser.Math.Clamp(this.arlen.y + dy * passo, 120, 550 - this.arlen.h);
    this.arlenAndando = Boolean(dx || dy);
    if (this.arlenAndando) {
      this.direcaoArlen = Math.abs(dx) > Math.abs(dy)
        ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
    }
    if (this.ataqueSolicitado) this.atacar();
    this.ataqueSolicitado = false;
    this.atualizarOneArm(Math.min(delta, 50) / 1000);
    if (this.aviso.visible && this.time.now > this.mensagemAte) this.aviso.setVisible(false);
    this.renderizar();
  }

  renderizar() {
    const g = this.atores;
    g.clear();
    const cx = this.arlen.x + this.arlen.w / 2;
    const cy = this.arlen.y + this.arlen.h / 2;
    const direcoes = { baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0], cima: [0, -1] };
    const [fx, fy] = direcoes[this.direcaoArlen];
    const alcance = this.time.now < this.ataqueAte ? 113 : 43;
    const pontaX = cx + fx * alcance;
    const pontaY = cy + fy * alcance;
    g.lineStyle(5, 0x6f4b28, 1).lineBetween(cx + 4, cy + 5, pontaX, pontaY);
    g.lineStyle(2, 0xd5b775, 1).lineBetween(cx + 4, cy + 5, pontaX, pontaY);
    const lateralX = -fy * 5;
    const lateralY = fx * 5;
    poligono(g, 0xd9e0e9, [
      [pontaX + fx * 14, pontaY + fy * 14],
      [pontaX - lateralX, pontaY - lateralY],
      [pontaX + lateralX, pontaY + lateralY],
    ]);
    if (this.boss.estado === 'prepara') {
      g.lineStyle(4, 0xf07862, 0.68).lineBetween(this.boss.x, this.boss.y, this.boss.alvoX, this.boss.alvoY);
      g.lineStyle(2, 0xffc074, 0.55).strokeCircle(this.boss.x, this.boss.y, 60);
    }
    const estadoManeta = this.boss.estado === 'prepara' ? 'maneta-prepara'
      : this.boss.estado === 'investe' ? 'maneta-investe'
        : this.boss.estado === 'recupera' || this.boss.estado === 'atordoado' ? 'maneta-recupera'
          : 'maneta-aproxima';
    this.spriteOneArm.play(estadoManeta, true);
    const escalaManeta = this.boss.estado === 'prepara' ? 1.06 : this.boss.estado === 'investe' ? 1.12 : 1;
    this.spriteOneArm.setPosition(this.boss.x, this.boss.y + 19)
      .setDisplaySize(150 * escalaManeta, 150 * escalaManeta)
      .setVisible(this.fase !== 'vitoria' || Math.floor(this.time.now / 95) % 2 === 0);
    if (this.arlenAndando) this.spriteArlen.play(`arlen-caminha-${this.direcaoArlen}`, true);
    else {
      this.spriteArlen.anims.stop();
      this.spriteArlen.setFrame({ baixo: 16, esquerda: 17, direita: 18, cima: 19 }[this.direcaoArlen]);
    }
    this.spriteArlen.setPosition(cx, this.arlen.y + 31)
      .setVisible(this.time.now >= this.invulneravelAte || Math.floor(this.time.now / 90) % 2 === 0);
    this.barras.clear();
    this.barras.fillStyle(0x171014, 0.92).fillRoundedRect(255, 77, 390, 15, 5);
    this.barras.fillStyle(0xc65345, 0.95)
      .fillRoundedRect(258, 80, 384 * (this.boss.vida / this.boss.vidaMax), 9, 4);
    this.barras.fillStyle(0x171014, 0.92).fillRoundedRect(22, 591, 235, 13, 4);
    this.barras.fillStyle(this.vida <= 30 ? 0xdc5d5d : 0x6ac9d5, 0.95)
      .fillRoundedRect(25, 594, 229 * (this.vida / VIDA_PROTEGIDO), 7, 3);
    this.status.setText(`One Arm · ${this.boss.vida}/${this.boss.vidaMax}   |   Arlen · ${this.vida}/${VIDA_PROTEGIDO}`);
    this.prompt.setText(this.fase === 'vitoria'
      ? 'One Arm derrotado · Enter / E · voltar às ruínas'
      : this.fase === 'derrota'
        ? 'Arlen caiu · R · tentar novamente   Esc · menu'
        : this.boss.estado === 'prepara'
          ? 'Desvie da investida!   Espaço/Clique · golpear com a lança'
          : 'Espaço / Clique · estocar com a Lança de Kaji');
  }
}

class TumbaKaji extends Tela {
  constructor() {
    super('tumba-kaji');
  }

  preload() {
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
    if (!this.textures.exists('ward-forbiddance')) this.load.image('ward-forbiddance', WARD_FORBIDDANCE);
    if (!this.textures.exists('ward-defense-key')) this.load.image('ward-defense-key', WARD_DEFENSE_KEY);
    if (!this.textures.exists('ward-silence')) this.load.image('ward-silence', WARD_SILENCE);
  }

  create(data = {}) {
    this.rotular('Ato II · A tumba de Kaji');
    this.temMapaAnoch = Boolean(data.mapaAnoch);
    this.arlen = { x: 450, y: 530, w: 24, h: 34 };
    this.direcaoArlen = 'cima';
    this.arlenAndando = false;
    this.revelouTumba = Boolean(data.tumbaDescoberta);
    this.estudandoProtecoes = false;
    this.diarioAberto = false;
    this.passo = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');
    registrarAnimacoesArlen(this);

    const fundo = this.add.graphics().setDepth(0);
    fundo.fillGradientStyle(0x101b25, 0x101b25, 0x070b11, 0x070b11).fillRect(0, 0, LARGURA, ALTURA);
    fundo.fillStyle(0x1b2026, 0.98).fillRect(70, 86, 760, 500);
    fundo.lineStyle(4, 0x776449, 0.82).strokeRect(70, 86, 760, 500);
    fundo.fillStyle(0x111820, 0.94).fillRect(100, 116, 700, 440);
    for (let x = 130; x < 790; x += 55) {
      fundo.lineStyle(1, 0x796647, 0.25).lineBetween(x, 119, x, 553);
    }
    for (let y = 145; y < 555; y += 44) {
      fundo.lineStyle(1, 0x796647, 0.18).lineBetween(103, y, 797, y);
    }
    [[155, 160], [745, 160], [155, 495], [745, 495]].forEach(([x, y]) => {
      fundo.fillStyle(0x332e2a).fillRect(x - 18, y - 35, 36, 70);
      fundo.lineStyle(2, 0xa58a5b, 0.75).strokeRect(x - 18, y - 35, 36, 70);
      fundo.fillStyle(0x6fd8e8, 0.34).fillCircle(x, y - 20, 4);
    });
    // Plataforma funerária com gravações em wards aprovadas como referência visual.
    fundo.fillStyle(0x090e15, 0.9).fillEllipse(450, 326, 430, 190);
    fundo.fillStyle(0x403a31).fillRoundedRect(290, 243, 320, 178, 16);
    fundo.lineStyle(4, 0xc0a36b, 0.78).strokeRoundedRect(290, 243, 320, 178, 16);
    fundo.fillStyle(0x262c31).fillRoundedRect(335, 270, 230, 112, 12);
    fundo.lineStyle(2, 0x8d7752, 0.75).strokeRoundedRect(335, 270, 230, 112, 12);
    fundo.fillStyle(0x8d7752, 0.9).fillRoundedRect(420, 252, 60, 18, 5);
    fundo.fillStyle(0xd9bd7b, 0.88).fillRect(446, 205, 8, 72);
    fundo.fillStyle(0x8feafa, 0.9).fillTriangle(450, 190, 438, 211, 462, 211);
    fundo.fillStyle(0xd9bd7b, 0.9).fillTriangle(450, 277, 444, 290, 456, 290);
    fundo.lineStyle(2, 0x79dcea, 0.55).strokeCircle(450, 330, 115);
    const glifos = [
      this.add.image(362, 235, 'ward-forbiddance').setDisplaySize(28, 28),
      this.add.image(450, 215, 'ward-defense-key').setDisplaySize(28, 28),
      this.add.image(538, 235, 'ward-silence').setDisplaySize(28, 28),
    ];
    glifos.forEach((glifo) => glifo.setTint(0x80dcea).setAlpha(0.86).setDepth(3));
    this.atores = this.add.graphics().setDepth(5);
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(19).setDepth(5.5);

    painel(this, 16, 12, 868, 48).setScrollFactor(0).setDepth(20);
    titulo(this, 31, 24, 'Ato II · A tumba de Kaji', { fontSize: '21px' }).setScrollFactor(0).setDepth(21);
    this.aviso = texto(this, 450, 77, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(22);
    this.prompt = texto(this, 450, 566, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 10, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(21);
    texto(this, 880, 612, 'WASD/Setas · mover   E · examinar   Esc · voltar', {
      color: CINZA, fontSize: '12px',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(21);
    this.teclado((codigo) => {
      if (codigo === 'Escape') this.voltarAnoch();
      else if (codigo === 'KeyE') this.interagirTumulo();
    });
    this.indicadorSom();
    this.statusSom.setScrollFactor(0).setDepth(21);
    this.mostrarAviso('O portão se fecha atrás de Arlen. Uma câmara ancestral se estende adiante.');
    this.renderizar();
  }

  interagirTumulo() {
    if (Math.hypot(this.arlen.x + 12 - 450, this.arlen.y + 17 - 330) > 120) return;
    if (!this.revelouTumba) {
      this.revelouTumba = true;
      this.mostrarAviso('A inscrição identifica o lugar como a tumba de Kaji. Sobre o sarcófago repousa uma lança antiga. E · tomar a Lança de Kaji.');
      som(this, 'reliquia');
    } else {
      if (this.estudandoProtecoes) return;
      this.estudandoProtecoes = true;
      this.mostrarAviso('Arlen demora-se diante do sarcófago, observando e comparando as proteções gravadas. O tempo passa; a noite cai lá fora.');
      const sombra = this.add.rectangle(450, 325, 900, 650, 0x071326, 0)
        .setDepth(10).setScrollFactor(0);
      this.tweens.add({
        targets: sombra,
        alpha: 0.72,
        duration: 6200,
        ease: 'Sine.inOut',
      });
      this.time.delayedCall(6200, () => {
        som(this, 'nucleo');
        this.scene.start('anoch', {
          mapaAnoch: this.temMapaAnoch,
          portaoAberto: true,
          descobriuInscricao: true,
          tumbaDescoberta: true,
          retornoTumba: true,
          temLancaKaji: true,
          noite: true,
          protecoesTumuloObservadas: true,
        });
      });
    }
  }

  voltarAnoch() {
    this.scene.start('anoch', {
      mapaAnoch: this.temMapaAnoch,
      portaoAberto: true,
      descobriuInscricao: true,
      tumbaDescoberta: this.revelouTumba,
      retornoTumba: true,
      temLancaKaji: false,
      noite: false,
    });
  }

  mostrarAviso(mensagem) {
    this.aviso.setText(mensagem).setVisible(true);
    this.time.delayedCall(5200, () => this.aviso?.setVisible(false));
  }

  update(_, delta) {
    const teclas = this.passo;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const passo = 170 * Math.min(delta, 50) / 1000;
    this.arlen.x = Phaser.Math.Clamp(this.arlen.x + dx * passo, 125, 750);
    this.arlen.y = Phaser.Math.Clamp(this.arlen.y + dy * passo, 130, 530);
    this.arlenAndando = Boolean(dx || dy);
    if (this.arlenAndando) {
      this.direcaoArlen = Math.abs(dx) > Math.abs(dy)
        ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
    }
    this.renderizar();
  }

  renderizar() {
    if (this.arlenAndando) this.spriteArlen.play(`arlen-caminha-${this.direcaoArlen}`, true);
    else {
      this.spriteArlen.anims.stop();
      this.spriteArlen.setFrame({ baixo: 16, esquerda: 17, direita: 18, cima: 19 }[this.direcaoArlen]);
    }
    this.spriteArlen.setPosition(this.arlen.x + 12, this.arlen.y + 31);
    const pertoTumba = Math.hypot(this.arlen.x + 12 - 450, this.arlen.y + 17 - 330) < 120;
    this.prompt.setText(pertoTumba
      ? this.revelouTumba ? 'E · Tomar a Lança de Kaji' : 'E · Examinar o sarcófago'
      : 'Aproxime-se do sarcófago central');
  }
}

class Estrada extends Tela {
  constructor() {
    super('estrada');
  }

  preload() {
    this.load.image('estrada-miln', ESTRADA_MILN);
    this.load.image('guarda-estaca', GUARDA_ESTACA);
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
    this.load.image('ragen-estrada', RAGEN_ESTRADA);
  }

  create() {
    this.estado = criarAprendiz();
    this.entrada = {};
    this.acumulado = 0;
    this.desfocada = document.hidden;
    this.avisoAte = 0;
    this.direcaoArlen = 'baixo';
    this.arlenAndando = false;
    registrarAnimacoesArlen(this);
    this.add.image(0, 70, 'estrada-miln').setOrigin(0).setDisplaySize(900, 580);
    desenharEstrada(this.add.graphics());
    this.guardasEstaca = Array.from({ length: 4 }, () => this.add.image(0, 0, 'guarda-estaca')
      .setDisplaySize(RAIO_PROTECAO * 2, RAIO_PROTECAO * 1.3)
      .setAlpha(0).setVisible(false));
    texto(this, 819, 277, 'FORTE MILN', { color: AZUL, fontSize: '12px' }).setOrigin(0.5, 0);
    this.atores = this.add.graphics();
    this.spriteRagen = this.add.image(0, 0, 'ragen-estrada').setDisplaySize(54, 66);
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(16);
    this.nomeRagen = texto(this, 0, 0, 'Ragen', { color: AZUL, fontSize: '14px' }).setOrigin(0.5, 1);
    this.nomeArlen = texto(this, 0, 0, 'Arlen', { fontSize: '14px' }).setOrigin(0.5, 1);
    painel(this, 16, 12, 868, 48);
    titulo(this, 31, 24, 'Ato I · Aprendiz de Ragen', { fontSize: '21px' });
    this.vidaHud = texto(this, 362, 27, '');
    this.estacasHud = texto(this, 618, 27, '', { color: AZUL });
    this.aviso = texto(this, 450, 84, '', {
      backgroundColor: '#0a1726', padding: { x: 14, y: 8 }, color: AZUL,
    }).setOrigin(0.5, 0);
    this.dica = texto(this, 16, 621, 'Siga Ragen para leste · Espaço para plantar uma estaca', {
      fontSize: '13px', color: CINZA, backgroundColor: '#0a1726', padding: { x: 5, y: 2 },
    });
    const fundoDialogo = painel(this, 65, 442, 770, 167);
    this.autor = titulo(this, 88, 459, '', { fontSize: '21px' });
    this.fala = texto(this, 88, 496, '', { fontSize: '18px', lineSpacing: 6, wordWrap: { width: 713 } });
    const proximo = texto(this, 811, 578, 'Espaço / Enter / E · Continuar', { color: AZUL, fontSize: '15px' })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { if (this.estado.dialogo) this.entrada.avancar = true; });
    this.dialogo = this.add.container(0, 0, [fundoDialogo, this.autor, this.fala, proximo]);
    this.derrota = this.add.container(0, 0, [
      this.add.rectangle(0, 69, 900, 543, 0x050b12, 0.75).setOrigin(0),
      painel(this, 206, 253, 488, 138),
      titulo(this, 450, 285, 'A noite alcançou o aprendiz', { color: OURO }).setOrigin(0.5, 0),
      texto(this, 450, 334, 'R · Tentar novamente', { color: AZUL })
        .setOrigin(0.5, 0).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => { this.entrada.reiniciar = true; }),
    ]);
    this.indicadorSom();
    this.movimento = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');
    this.teclado((codigo) => {
      if (this.estado.dialogo && avancar(codigo)) this.entrada.avancar = true;
      else if (codigo === 'Space') this.entrada.plantar = true;
      else if (codigo === 'KeyE') this.entrada.interagir = true;
      else if (codigo === 'KeyR') this.entrada.reiniciar = true;
    });

    const perderFoco = () => {
      this.desfocada = true;
      this.acumulado = 0;
      this.entrada = {};
      for (const tecla of Object.values(this.movimento)) tecla.reset();
    };
    const ganharFoco = () => {
      this.desfocada = false;
      this.acumulado = 0;
    };
    this.game.events.on('blur', perderFoco).on('hidden', perderFoco);
    const voltarAba = () => {
      if (document.hasFocus()) ganharFoco();
    };
    this.game.events.on('focus', ganharFoco).on('visible', voltarAba);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', perderFoco).off('hidden', perderFoco)
        .off('focus', ganharFoco).off('visible', voltarAba);
    });
    this.renderizar();
  }

  update(_, delta) {
    if (this.desfocada) return;
    this.acumulado += Math.min(delta, 100);
    while (this.acumulado + 1e-8 >= PASSO) {
      this.acumulado -= PASSO;
      const m = this.movimento;
      const arlenAntes = this.estado.arlen;
      this.estado = passoAprendiz(this.estado, {
        dx: Number(m.D.isDown || m.RIGHT.isDown) - Number(m.A.isDown || m.LEFT.isDown),
        dy: Number(m.S.isDown || m.DOWN.isDown) - Number(m.W.isDown || m.UP.isDown),
        ...this.entrada,
      });
      const deslocamentoX = this.estado.arlen.x - arlenAntes.x;
      const deslocamentoY = this.estado.arlen.y - arlenAntes.y;
      this.arlenAndando = Boolean(deslocamentoX || deslocamentoY);
      if (this.arlenAndando) {
        this.direcaoArlen = Math.abs(deslocamentoX) > Math.abs(deslocamentoY)
          ? (deslocamentoX < 0 ? 'esquerda' : 'direita')
          : (deslocamentoY < 0 ? 'cima' : 'baixo');
      }
      this.entrada = {};
      const { evento, tick, estoque, concluiu } = this.estado;
      som(this, evento);
      if (evento === 'runa' || evento === 'sem-estacas') {
        this.avisoAte = tick + 130;
        this.aviso.setText(evento === 'runa'
          ? `Estaca rúnica ativada · ${estoque} restantes`
          : 'Sem estacas! Corra para a luz do Forte Miln!');
      }
      if (evento === 'reinicio') this.avisoAte = 0;
      if (concluiu) {
        this.scene.start('formacao-miln');
        return;
      }
    }
    this.renderizar();
  }

  renderizar() {
    const { arlen, ragen, demonios, estacas, invulneravel, tick, vida, estoque, dialogo, protegido } = this.estado;
    const g = this.atores;
    g.clear();
    this.guardasEstaca.forEach((guarda) => guarda.setVisible(false));
    estacas.forEach(({ x, y, tempo }, indice) => {
      const intensidade = Math.min(1, tempo / 60);
      const guarda = this.guardasEstaca[indice];
      guarda?.setPosition(x, y).setAlpha(0.42 * intensidade).setVisible(true);
      g.fillStyle(0x38caee, 0.045 * intensidade).fillEllipse(
        x, y, RAIO_PROTECAO * 2, RAIO_PROTECAO * 1.3,
      );
      g.lineStyle(1, 0x8cf1ff, 0.35 * intensidade).strokeEllipse(
        x, y, RAIO_PROTECAO * 2, RAIO_PROTECAO * 1.3,
      );
      g.fillStyle(0xd8bc8a).fillRect(x - 3, y - 12, 6, 24);
      g.fillStyle(0x92eeff, intensidade).fillCircle(x, y - 12, 4);
    });
    for (const { x, y, w } of demonios) monstro(g, x + w / 2, y);
    this.spriteRagen.setPosition(ragen.x + ragen.w / 2, ragen.y + 32);
    if (this.arlenAndando) {
      this.spriteArlen.play(`arlen-caminha-${this.direcaoArlen}`, true);
    } else {
      this.spriteArlen.anims.stop();
      const quadroParado = {
        baixo: 16, esquerda: 17, direita: 18, cima: 19,
      }[this.direcaoArlen];
      this.spriteArlen.setFrame(quadroParado);
    }
    this.spriteArlen.setPosition(arlen.x + arlen.w / 2, arlen.y + 31)
      .setVisible(invulneravel === 0 || Math.floor(tick / 4) % 2 === 0);
    this.nomeRagen.setPosition(ragen.x + ragen.w / 2, ragen.y - 3);
    this.nomeArlen.setPosition(arlen.x + arlen.w / 2, arlen.y - 3);
    this.vidaHud.setText(`Vida ${vida}/100${protegido ? '  ·  Protegido' : ''}`)
      .setColor(vida <= 25 ? '#fda1a2' : GELO);
    this.estacasHud.setText(`Estacas ${estoque}/4  ·  Forte Miln →`);
    this.aviso.setVisible(tick < this.avisoAte && !dialogo && vida > 0);
    this.dialogo.setVisible(Boolean(dialogo));
    this.dica.setVisible(!dialogo && vida > 0);
    if (dialogo) {
      this.autor.setText(dialogo.titulo);
      this.fala.setText(dialogo.texto);
    }
    this.derrota.setVisible(vida <= 0);
    let rotulo = 'Estrada de Miln';
    if (this.estado.chegou) rotulo = `Diálogo no Forte Miln · ${this.estado.indiceFala + 1}/4`;
    else if (vida <= 0) rotulo = 'Estrada de Miln · derrota';
    else if (dialogo) rotulo = 'Estrada de Miln · instruções de Ragen';
    else rotulo = `Estrada de Miln · estacas ${estoque}/4`;
    if (rotulo !== this.rotuloAtual) {
      this.rotular(rotulo);
      this.rotuloAtual = rotulo;
    }
  }
}

class Conclusao extends Tela {
  constructor() {
    super('conclusao');
  }

  create() {
    this.rotular('Fim da prévia · caminho para Krasia');
    const anotacoes = this.registry.get('formacaoMiln');
    painel(this, 147, 186, 606, 264);
    titulo(this, 450, 225, 'Você chegou ao fim da prévia', { fontSize: '32px' }).setOrigin(0.5, 0);
    texto(this, 450, 290, 'Antes de Anoch, Arlen precisa chegar a Krasia e enfrentar a investida de One Arm.', {
      color: CINZA, align: 'center', wordWrap: { width: 540 },
    }).setOrigin(0.5, 0);
    const continuar = texto(this, 450, 374, 'Enter · Seguir para Krasia', { color: AZUL })
      .setOrigin(0.5, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('krasia'));
    let diario;
    const alternarDiario = () => {
      const aberto = !diario.visible;
      diario.setVisible(aberto);
      continuar.setVisible(!aberto);
      this.rotular(aberto ? 'Diário de Arlen · Miln' : 'Fim da prévia · caminho para Krasia');
    };
    if (anotacoes) {
      texto(this, 450, 407, 'J · Consultar o diário de Miln', { color: AZUL })
        .setOrigin(0.5, 0).setInteractive({ useHandCursor: true }).on('pointerdown', alternarDiario);
      const [miln, newkirk, tibbet, angiers] = anotacoes.mapaDeThesa;
      diario = this.add.container().setDepth(1).setVisible(false);
      diario.add([
        painel(this, 147, 173, 606, 290),
        titulo(this, 174, 197, 'Diário de Arlen · Miln'),
        titulo(this, 174, 253, 'Mapa de Thesa', { fontSize: '19px' }),
        texto(this, 174, 284, `${newkirk} — ${miln} — ${tibbet}\nEstrada alta: ${miln} — ${angiers}`),
        titulo(this, 174, 345, 'Ward da oficina de Cob', { fontSize: '19px' }),
        texto(this, 174, 375, anotacoes.tracoDaWard.join(' → ')),
        texto(this, 725, 425, 'J / Esc · Fechar', { color: AZUL }).setOrigin(1, 0)
          .setInteractive({ useHandCursor: true }).on('pointerdown', alternarDiario),
      ]);
    }
    this.indicadorSom();
    this.teclado((codigo) => {
      if (diario && (codigo === 'KeyJ' || (diario.visible && codigo === 'Escape'))) alternarDiario();
      else if (diario?.visible) return;
      else if (avancar(codigo)) this.scene.start('krasia');
      else if (codigo === 'Escape') this.scene.start('menu');
    });
  }
}

class ResgateEstrada extends Tela {
  constructor() {
    super('resgate-estrada');
  }

  preload() {
    if (!this.textures.exists('arlen-protegido')) {
      this.load.spritesheet('arlen-protegido', ARLEN_PROTEGIDO_SPRITESHEET, {
        frameWidth: 237, frameHeight: 237,
      });
    }
  }

  create({ aposAnoch = false } = {}) {
    this.rotular('Estrada para Cutter’s Hollow · O Protegido salva Leesha e Rojer');
    this.aposAnoch = aposAnoch;
    registrarAnimacoesArlenProtegido(this);
    this.fase = 'aproximacao';
    this.inicioNoite = null;
    this.player = { x: 115, y: 460 };
    this.facing = 'direita';
    this.andando = false;
    this.vida = 100;
    this.invulneravelAte = 0;
    this.protecaoGrupo = 3;
    this.inimigos = [];
    this.totalInimigos = 0;
    this.proximoSurgimento = 0;
    this.proximaMusica = 0;
    this.musicaAte = 0;
    this.curativoDisponivel = true;
    this.proximoAtaque = { soco: 0, chute: 0 };
    this.animacaoAtaque = null;
    this.animacaoAtaqueAte = 0;
    this.efeitoAtaqueAte = 0;
    this.danoAte = 0;
    this.teclasMovimento = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');

    this.cenario = this.add.graphics().setDepth(0);
    this.desenharCenario();
    this.sombraNoite = this.add.rectangle(450, 325, 900, 650, 0x091326, 0.14)
      .setDepth(1).setOrigin(0.5);
    this.atores = this.add.graphics().setDepth(4);
    this.efeitos = this.add.graphics().setDepth(6);
    this.spriteArlen = this.add.sprite(this.player.x, this.player.y, 'arlen-protegido')
      .setDisplaySize(94, 94).setFrame(14).setDepth(5);

    painel(this, 16, 12, 868, 52).setDepth(20);
    titulo(this, 31, 24, 'ESTRADA PARA CUTTER’S HOLLOW', { fontSize: '20px' }).setDepth(21);
    this.status = texto(this, 865, 29, 'Ao anoitecer', { color: OURO, fontSize: '15px' })
      .setOrigin(1, 0).setDepth(21);
    this.objetivo = texto(this, 450, 77, 'Encontre os viajantes', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(21);
    this.prompt = texto(this, 450, 555, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(24);
    this.falaFundo = painel(this, 30, 466, 840, 126).setDepth(22).setVisible(false);
    this.fala = texto(this, 52, 486, '', {
      fontSize: '18px', lineSpacing: 6, wordWrap: { width: 792 },
    }).setDepth(23).setVisible(false);
    this.vidaHud = texto(this, 20, 620, '', { fontSize: '14px' }).setDepth(21);
    this.controlesHud = texto(this, 880, 620,
      'WASD/Setas · mover   Espaço · soco   Q · chute   E · música   F · cuidado',
      { color: CINZA, fontSize: '12px' }).setOrigin(1, 0).setDepth(21);
    this.aviso = texto(this, 450, 119, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 7 },
      align: 'center', wordWrap: { width: 720 },
    }).setOrigin(0.5, 0).setDepth(22).setVisible(false);
    this.nomeLeesha = texto(this, 680, 434, 'LEESHA', {
      color: GELO, fontSize: '11px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(7);
    this.nomeRojer = texto(this, 729, 452, 'ROJER', {
      color: GELO, fontSize: '11px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(7);
    this.indicadorSom(862, 600);
    this.statusSom.setDepth(21);

    this.teclado((codigo) => {
      if (codigo === 'Escape') {
        this.scene.start('menu');
        return;
      }
      if (this.dialogo) {
        if (avancar(codigo)) this.proximaFala();
        return;
      }
      if (this.fase === 'aproximacao' && codigo === 'KeyE' && this.pertoDosViajantes()) {
        this.iniciarResgate();
      } else if (this.fase === 'combate') {
        if (codigo === 'Space') this.atacar('soco');
        else if (codigo === 'KeyQ') this.atacar('chute');
        else if (codigo === 'KeyE') this.tocarSinal();
        else if (codigo === 'KeyF') this.usarCurativo();
      } else if (this.fase === 'fim') {
        if (codigo === 'KeyR') this.scene.restart();
        else if (avancar(codigo)) this.scene.start('cutter-hollow');
      } else if (this.fase === 'derrota' && codigo === 'KeyR') this.scene.restart();
    });

    this.falar([
      ...(this.aposAnoch ? [
        'Após a descoberta da Lança de Kaji, Jardir trai Arlen. Ele sobrevive à queda, cruza o deserto e marca o próprio corpo com wards para conter os Terraítas.',
        'Dias depois, já transformado em O Protegido, Arlen encontra Leesha e Rojer cercados na estrada para Cutter’s Hollow.',
      ] : []),
      'Estrada para Cutter’s Hollow. O sol desaparece atrás das colinas.',
      'À frente, uma proteção portátil foi roubada. Duas silhuetas tentam conter a névoa que sobe do chão.',
    ], () => {
      this.objetivo.setText('Encontre Leesha e Rojer');
    });
    this.atualizarHud();
  }

  desenharCenario() {
    const g = this.cenario;
    g.fillGradientStyle(0x493d4d, 0x79604f, 0x151e30, 0x111a2b).fillRect(0, 0, 900, 650);
    g.fillStyle(0xe68c61, 0.38).fillCircle(718, 181, 74);
    g.fillStyle(0xf1b779, 0.2).fillCircle(718, 181, 105);
    poligono(g, 0x252638, [[0, 260], [114, 170], [224, 257], [351, 151], [474, 251], [610, 174], [900, 265], [900, 390], [0, 390]]);
    poligono(g, 0x34313a, [[0, 330], [146, 247], [287, 332], [451, 235], [626, 337], [782, 268], [900, 323], [900, 440], [0, 440]]);
    g.fillStyle(0x5c4b42).fillEllipse(444, 442, 1020, 350);
    g.fillStyle(0x6e5949, 0.74).fillEllipse(433, 467, 820, 210);
    poligono(g, 0x453a38, [[0, 420], [308, 393], [590, 418], [900, 386], [900, 650], [0, 650]]);
    // Um trilho de carroça e pedras indicam a emboscada sem mostrar a violência.
    g.lineStyle(3, 0x927655, 0.55).lineBetween(124, 535, 740, 388)
      .lineBetween(160, 570, 777, 423);
    [[91, 371, 29], [309, 487, 19], [572, 365, 25], [809, 500, 34], [845, 337, 20]]
      .forEach(([x, y, r], i) => {
        g.fillStyle(i % 2 ? 0x393338 : 0x55453d).fillEllipse(x, y, r * 1.8, r);
        g.lineStyle(1, 0x8f7153, 0.55).strokeEllipse(x, y, r * 1.8, r);
      });
    // O círculo portátil foi levado; restam apenas marcas incompletas no chão.
    g.lineStyle(2, 0x5faabd, 0.4).arc(716, 414, 68, 0.2, 2.35, false)
      .arc(716, 414, 68, 3.65, 5.4, false);
    g.fillStyle(0x322826).fillRect(623, 438, 55, 12).fillRect(760, 439, 34, 9);
    g.fillStyle(0x755947, 0.75).fillTriangle(638, 446, 671, 446, 649, 402);
    g.lineStyle(2, 0xb5895d, 0.55).lineBetween(649, 405, 649, 440);
    g.fillStyle(0x20202a, 0.7).fillEllipse(435, 606, 800, 55);
    // Silhuetas da névoa começam longe dos viajantes, antes dos Terraítas surgirem.
    for (let i = 0; i < 7; i++) {
      g.fillStyle(0x9ab4c6, 0.045 + i * 0.003).fillEllipse(82 + i * 124, 300 + (i % 3) * 21, 190, 37);
    }
  }

  falar(linhas, aoFinal = null) {
    this.dialogo = linhas;
    this.indiceFala = 0;
    this.aoFinal = aoFinal;
    this.fala.setText(linhas[0]);
    this.fala.setVisible(true);
    this.falaFundo.setVisible(true);
    this.prompt.setText('Enter / E / Espaço · Continuar');
  }

  proximaFala() {
    this.indiceFala += 1;
    if (this.indiceFala < this.dialogo.length) {
      this.fala.setText(this.dialogo[this.indiceFala]);
      return;
    }
    const concluir = this.aoFinal;
    this.dialogo = null;
    this.aoFinal = null;
    this.falaFundo.setVisible(false);
    this.fala.setVisible(false);
    this.prompt.setText('');
    if (concluir) concluir();
    this.atualizarHud();
  }

  pertoDosViajantes() {
    return Math.hypot(this.player.x - 687, this.player.y - 421) < 112;
  }

  iniciarResgate() {
    this.falar([
      'Leesha: “Não se aproxime. A névoa está subindo.”',
      'Arlen: “Fiquem atrás de mim.”',
      'Rojer: “Há mais vindo pela estrada.”',
    ], () => {
      this.fase = 'combate';
      this.objetivo.setText('Proteja Leesha e Rojer dos Terraítas');
      this.inicioNoite = this.time.now;
      this.proximoSurgimento = this.time.now + 650;
      this.status.setText('Noite · O Protegido');
    });
  }

  atacar(tipo = 'soco') {
    const agora = this.time.now;
    if (agora < this.proximoAtaque[tipo]) return;
    const eChute = tipo === 'chute';
    const alcanceMaximo = eChute ? 142 : 104;
    const dano = eChute ? 2 : 1;
    const recuo = eChute ? 42 : 23;
    const atordoamento = eChute ? 420 : 250;
    this.proximoAtaque[tipo] = agora + (eChute ? 590 : 330);
    this.animacaoAtaque = `arlen-protegido-${tipo}-${this.facing}`;
    this.animacaoAtaqueAte = agora + (eChute ? 330 : 250);
    this.tipoAtaqueAtual = tipo;
    this.efeitoAtaqueAte = agora + (eChute ? 245 : 175);
    const frente = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] }[this.facing];
    const alvo = this.inimigos
      .filter((inimigo) => inimigo.vida > 0)
      .map((inimigo) => {
        const dx = inimigo.x - this.player.x;
        const dy = inimigo.y - this.player.y;
        const distancia = Math.hypot(dx, dy);
        const alinhado = (dx * frente[0] + dy * frente[1]) / (distancia || 1);
        return { inimigo, distancia, alinhado };
      })
      .filter(({ distancia, alinhado }) => distancia < alcanceMaximo && alinhado > 0.12)
      .sort((a, b) => a.distancia - b.distancia)[0]?.inimigo;
    if (!alvo) {
      som(this, 'dialogo');
      return;
    }
    alvo.vida -= dano;
    alvo.atordoadoAte = agora + atordoamento;
    const dx = alvo.x - this.player.x;
    const dy = alvo.y - this.player.y;
    const distancia = Math.hypot(dx, dy) || 1;
    alvo.x += (dx / distancia) * recuo;
    alvo.y += (dy / distancia) * recuo;
    som(this, 'nucleo');
    if (alvo.vida <= 0) {
      alvo.morto = true;
    }
  }

  tocarSinal() {
    if (this.time.now < this.proximaMusica) return;
    this.proximaMusica = this.time.now + 7800;
    this.musicaAte = this.time.now + 1450;
    this.inimigos.forEach((inimigo) => {
      inimigo.atordoadoAte = Math.max(inimigo.atordoadoAte, this.musicaAte);
    });
    this.mostrarAviso('Rojer toca uma nota áspera. Os Terraítas hesitam por um instante.', 1900);
    som(this, 'reliquia');
  }

  usarCurativo() {
    if (!this.curativoDisponivel || this.vida >= 100) return;
    this.curativoDisponivel = false;
    this.vida = Math.min(100, this.vida + 35);
    this.mostrarAviso('Leesha fecha o ferimento e manda Arlen manter-se de pé.', 1800);
    som(this, 'runa');
    this.atualizarHud();
  }

  mostrarAviso(mensagem, duracao = 1300) {
    this.aviso.setText(mensagem).setVisible(true);
    this.avisoAte = this.time.now + duracao;
  }

  atualizarHud() {
    this.vidaHud.setText(`Arlen ${this.vida}/100   ·   Proteção do grupo ${'◆'.repeat(this.protecaoGrupo)}${'◇'.repeat(3 - this.protecaoGrupo)}`)
      .setColor(this.vida <= 30 ? '#ff9b92' : GELO);
    if (this.fase === 'combate') {
      const musica = this.time.now >= this.proximaMusica ? 'E · música pronta' : 'E · música recarregando';
      const cuidado = this.curativoDisponivel ? 'F · cuidado disponível' : 'F · cuidado usado';
      this.controlesHud.setText(`Espaço · soco   Q · chute   ${musica}   ${cuidado}`);
    }
  }

  surgirInimigo() {
    if (this.totalInimigos >= 6) return;
    const entradas = [
      [34, 304], [866, 321], [122, 185], [822, 455], [424, 135], [42, 456],
    ];
    const [x, y] = entradas[this.totalInimigos];
    this.inimigos.push({
      x, y, vida: this.totalInimigos === 2 || this.totalInimigos === 5 ? 2 : 1,
      velocidade: 72 + (this.totalInimigos % 3) * 9,
      escala: this.totalInimigos === 2 || this.totalInimigos === 5 ? 1.35 : 1,
      proximoGolpe: 0, atordoadoAte: 0, morto: false,
    });
    this.totalInimigos += 1;
    this.proximoSurgimento = this.time.now + 1550;
  }

  atualizarCombate(dt) {
    if (this.totalInimigos < 6 && this.time.now >= this.proximoSurgimento) this.surgirInimigo();
    const alvoGrupo = { x: 701, y: 425 };
    this.inimigos.forEach((inimigo) => {
      if (inimigo.morto || this.time.now < inimigo.atordoadoAte) return;
      const dxJogador = this.player.x - inimigo.x;
      const dyJogador = this.player.y - inimigo.y;
      const distJogador = Math.hypot(dxJogador, dyJogador);
      const mirandoArlen = distJogador < 148;
      const alvo = mirandoArlen ? this.player : alvoGrupo;
      const dx = alvo.x - inimigo.x;
      const dy = alvo.y - inimigo.y;
      const distancia = Math.hypot(dx, dy) || 1;
      if (distancia > 26) {
        inimigo.x += (dx / distancia) * inimigo.velocidade * dt;
        inimigo.y += (dy / distancia) * inimigo.velocidade * dt;
      } else if (this.time.now >= inimigo.proximoGolpe) {
        inimigo.proximoGolpe = this.time.now + 920;
        if (mirandoArlen) {
          if (this.time.now >= this.invulneravelAte) {
            this.vida = Math.max(0, this.vida - 8);
            this.invulneravelAte = this.time.now + 1200;
            this.danoAte = this.time.now + 280;
            this.cameras.main.shake(170, 0.008);
            som(this, 'dano');
          }
        } else {
          this.protecaoGrupo = Math.max(0, this.protecaoGrupo - 1);
          inimigo.morto = true;
          this.cameras.main.shake(170, 0.006);
          som(this, 'dano');
          this.mostrarAviso('Um Terraíta alcançou os viajantes. Intercepte os próximos!', 1550);
        }
        this.atualizarHud();
      }
    });
    this.inimigos = this.inimigos.filter((inimigo) => !inimigo.morto);
    if (this.vida <= 0 || this.protecaoGrupo <= 0) {
      this.fase = 'derrota';
      this.objetivo.setText('A proteção cedeu');
      this.falar(['A noite vence esta tentativa. Recomece e use o sinal de Rojer para ganhar tempo.']);
      return;
    }
    if (this.totalInimigos === 6 && this.inimigos.length === 0) this.concluirResgate();
  }

  concluirResgate() {
    this.fase = 'fim';
    this.objetivo.setText('Leesha e Rojer estão a salvo');
    this.status.setText('Amanhecer');
    this.falar([
      'A pressão da névoa diminui quando a primeira luz alcança a estrada.',
      'Leesha: “Cutter’s Hollow fica a um dia daqui. Meu pai está doente e a cidade precisa de ajuda.”',
      'Rojer: “Vamos juntos. Mas, quando os demônios voltarem, vou tocar antes que cheguem perto.”',
      'Arlen aceita acompanhá-los. A confiança virá durante o caminho.',
    ]);
  }

  update(_, delta) {
    const dt = Math.min(delta / 1000, 0.04);
    const escurecer = Phaser.Math.Clamp((this.time.now - (this.inicioNoite ?? this.time.now)) / 18000, 0, 1);
    this.sombraNoite.setAlpha(this.fase === 'fim' ? 0.06 : 0.14 + escurecer * 0.34);
    if (!this.dialogo && (this.fase === 'aproximacao' || this.fase === 'combate')) {
      const k = this.teclasMovimento;
      let dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
      let dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      this.andando = Boolean(dx || dy);
      if (this.andando) {
        this.facing = Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
        this.player.x = Phaser.Math.Clamp(this.player.x + dx * 192 * dt, 34, 866);
        this.player.y = Phaser.Math.Clamp(this.player.y + dy * 192 * dt, 113, 534);
      }
    } else this.andando = false;

    if (!this.dialogo && this.fase === 'combate') this.atualizarCombate(dt);
    this.atualizarSpriteArlen();
    this.renderizarAtores();
    this.prompt.setText(this.obterPrompt());
    if (this.fase === 'combate') this.atualizarHud();
    if (this.aviso.visible && !this.dialogo && this.time.now > (this.avisoAte ?? 0)) {
      this.aviso.setVisible(false);
    }
  }

  obterPrompt() {
    if (this.dialogo) return 'Enter / E / Espaço · Continuar';
    if (this.fase === 'aproximacao') return this.pertoDosViajantes()
      ? 'E · Falar com os viajantes' : 'WASD / Setas · Aproximar-se dos viajantes';
    if (this.fase === 'combate') return 'Proteja o grupo. Use E para interromper a investida.';
    if (this.fase === 'fim') return 'Enter · Seguir para Cutter’s Hollow   R · Repetir   Esc · Menu';
    return 'R · Tentar novamente   Esc · Menu';
  }

  atualizarSpriteArlen() {
    if (this.time.now < this.animacaoAtaqueAte && this.animacaoAtaque) {
      this.spriteArlen.play(this.animacaoAtaque, true);
    } else if (this.andando && this.fase !== 'fim' && this.fase !== 'derrota') {
      this.spriteArlen.play(`arlen-protegido-caminha-${this.facing}`, true);
    } else {
      this.spriteArlen.anims.stop();
      const inicio = { baixo: 0, esquerda: 7, direita: 14, cima: 21 }[this.facing];
      const quadro = inicio;
      this.spriteArlen.setFrame(quadro);
    }
    this.spriteArlen.setPosition(this.player.x, this.player.y)
      .setVisible(this.time.now >= this.invulneravelAte || Math.floor(this.time.now / 80) % 2 === 0);
    this.spriteArlen.setTint(this.time.now < this.danoAte ? 0xffaaa0 : 0xffffff);
  }

  renderizarAtores() {
    const g = this.atores;
    g.clear();
    this.efeitos.clear();
    // Leesha mantém o estojo de ervas; Rojer segura o alaúde mesmo ferido.
    figura(g, 680, 397, 0x4d5142, 0x9fc58c);
    g.fillStyle(0x90734d).fillRoundedRect(660, 422, 13, 11, 2);
    figura(g, 729, 416, 0x633d3c, 0xd1ad72);
    g.lineStyle(3, 0xd6bd89).lineBetween(737, 421, 749, 399);
    g.lineStyle(2, 0xe3d4ae).lineBetween(740, 416, 751, 397);

    for (const inimigo of this.inimigos) {
      monstro(g, inimigo.x, inimigo.y, inimigo.escala);
      if (inimigo.vida > 1) {
        g.fillStyle(0xee796b, 0.95).fillRect(inimigo.x - 10, inimigo.y - 11, 20, 3);
      }
      if (this.time.now < inimigo.atordoadoAte) {
        g.lineStyle(2, 0x8beaff, 0.75).strokeCircle(inimigo.x, inimigo.y + 18, 24);
      }
    }
    if (this.time.now < this.musicaAte) {
      const t = 1 - (this.musicaAte - this.time.now) / 1450;
      this.efeitos.lineStyle(3, 0x9ae8fb, 0.72 * (1 - t))
        .strokeCircle(729, 416, 34 + t * 270);
    }
    if (this.time.now < this.efeitoAtaqueAte) {
      const frente = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] }[this.facing];
      const comprimento = this.tipoAtaqueAtual === 'chute' ? 106 : 76;
      const cor = this.tipoAtaqueAtual === 'chute' ? 0x73e7f5 : 0xc7f5ff;
      this.efeitos.lineStyle(this.tipoAtaqueAtual === 'chute' ? 7 : 5, cor, 0.88)
        .lineBetween(this.player.x + frente[0] * 20, this.player.y + frente[1] * 20,
          this.player.x + frente[0] * comprimento - frente[1] * 18,
          this.player.y + frente[1] * comprimento + frente[0] * 18);
    }
  }
}

class CutterHollow extends Tela {
  constructor() {
    super('cutter-hollow');
  }

  preload() {
    if (!this.textures.exists('cutter-hollow-dawn')) this.load.image('cutter-hollow-dawn', FUNDO_CUTTER_HOLLOW);
    if (!this.textures.exists('arlen-protegido')) {
      this.load.spritesheet('arlen-protegido', ARLEN_PROTEGIDO_SPRITESHEET, {
        frameWidth: 237, frameHeight: 237,
      });
    }
    for (const [key, url] of [
      ['leesha-spritesheet', LEESHA_CUTTER_SPRITESHEET],
      ['rojer-spritesheet', ROJER_CUTTER_SPRITESHEET],
      ['cutter-morador-ferido', MORADOR_FERIDO_SPRITESHEET],
      ['cutter-trabalhador', TRABALHADOR_CUTTER_SPRITESHEET],
    ]) {
      if (!this.textures.exists(key)) this.load.spritesheet(key, url, { frameWidth: 320, frameHeight: 320 });
    }
    if (!this.textures.exists('cutter-ward-forbiddance')) this.load.image('cutter-ward-forbiddance', WARD_FORBIDDANCE);
    if (!this.textures.exists('cutter-ward-defense-key')) this.load.image('cutter-ward-defense-key', WARD_DEFENSE_KEY);
    if (!this.textures.exists('cutter-ward-silence')) this.load.image('cutter-ward-silence', WARD_SILENCE);
  }

  create() {
    this.rotular('Cutter’s Hollow · Amanhecer depois do ataque');
    registrarAnimacoesArlenProtegido(this);
    registrarAnimacoesCutter(this);
    this.fase = 'chegada';
    this.player = { x: 450, y: 557 };
    this.facing = 'cima';
    this.andando = false;
    this.ervasColetadas = 0;
    this.marcosReparados = 0;
    this.ajudaMoradorFerido = false;
    this.ajudaReconstrucao = false;
    this.pacotesErvas = [
      { x: 630, y: 229, coletado: false },
      { x: 690, y: 259, coletado: false },
      { x: 618, y: 282, coletado: false },
    ];
    this.marcos = [
      { x: 122, y: 405, ward: 'cutter-ward-forbiddance', reparado: false },
      { x: 753, y: 327, ward: 'cutter-ward-defense-key', reparado: false },
      { x: 459, y: 270, ward: 'cutter-ward-silence', reparado: false },
    ];
    this.obstaculos = [
      { x: 0, y: 66, w: 321, h: 163 },
      { x: 352, y: 49, w: 104, h: 112 },
      { x: 611, y: 40, w: 257, h: 147 },
      { x: 404, y: 391, w: 88, h: 75 },
      { x: 572, y: 405, w: 83, h: 57 },
      { x: 0, y: 480, w: 127, h: 170 },
      { x: 776, y: 350, w: 124, h: 182 },
    ];
    this.teclasMovimento = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');

    this.mapa = this.add.image(450, 0, 'cutter-hollow-dawn')
      .setOrigin(0.5, 0).setDisplaySize(1039, 650).setDepth(0);
    this.sombraManha = this.add.rectangle(450, 325, 900, 650, 0xf2bd75, 0.035)
      .setDepth(1).setBlendMode(Phaser.BlendModes.SCREEN);
    this.marcadores = this.add.graphics().setDepth(3);
    this.atores = this.add.graphics().setDepth(4);
    this.spriteArlen = this.add.sprite(this.player.x, this.player.y, 'arlen-protegido')
      .setDisplaySize(88, 88).setFrame(21).setDepth(5);
    this.spriteLeesha = this.add.sprite(218, 291, 'leesha-spritesheet', 0)
      .setOrigin(0.5, 1).setDisplaySize(66, 78).setDepth(291);
    this.spriteRojer = this.add.sprite(512, 410, 'rojer-spritesheet', 4)
      .setOrigin(0.5, 1).setDisplaySize(66, 78).setDepth(410);
    this.spriteMoradorFerido = this.add.sprite(350, 363, 'cutter-morador-ferido', 0)
      .setOrigin(0.5, 1).setDisplaySize(62, 74).setDepth(363);
    this.spriteTrabalhador = this.add.sprite(606, 337, 'cutter-trabalhador', 4)
      .setOrigin(0.5, 1).setDisplaySize(64, 78).setDepth(337);
    this.glifosMarcos = this.marcos.map(({ x, y, ward }) =>
      this.add.image(x, y - 17, ward).setDisplaySize(27, 27).setDepth(4.5).setAlpha(0.4));

    painel(this, 16, 12, 868, 52).setDepth(20);
    titulo(this, 31, 24, 'CUTTER’S HOLLOW', { fontSize: '20px' }).setDepth(21);
    this.status = texto(this, 865, 29, 'Dia · Amanhecer', { color: OURO, fontSize: '15px' })
      .setOrigin(1, 0).setDepth(21);
    this.objetivo = texto(this, 450, 77, 'Encontre Leesha diante da Holy House', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(21);
    this.prompt = texto(this, 450, 555, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(24);
    this.falaFundo = painel(this, 30, 466, 840, 126).setDepth(22).setVisible(false);
    this.fala = texto(this, 52, 486, '', {
      fontSize: '18px', lineSpacing: 6, wordWrap: { width: 792 },
    }).setDepth(23).setVisible(false);
    this.aviso = texto(this, 450, 119, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 7 },
      align: 'center', wordWrap: { width: 720 },
    }).setOrigin(0.5, 0).setDepth(22).setVisible(false);
    this.nomeLeesha = texto(this, 218, 325, 'LEESHA', {
      color: GELO, fontSize: '12px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(298);
    this.nomeRojer = texto(this, 512, 438, 'ROJER', {
      color: GELO, fontSize: '12px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(417);
    this.nomeFerido = texto(this, 350, 392, 'SOBREVIVENTE', {
      color: GELO, fontSize: '10px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(370);
    this.nomeTrabalhador = texto(this, 606, 302, 'REPARANDO A CERCA', {
      color: GELO, fontSize: '10px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(345);
    this.indicadorSom(862, 600);
    this.statusSom.setDepth(21);

    this.teclado((codigo) => {
      if (codigo === 'Escape') {
        this.scene.start('menu');
        return;
      }
      if (this.dialogo) {
        if (avancar(codigo)) this.proximaFala();
        return;
      }
      if (codigo === 'KeyE') {
        const alvo = this.proximaInteracao();
        if (alvo) this.interagir(alvo);
      }
    });

    this.falar([
      'Depois de uma longa jornada, Arlen, Leesha e Rojer chegam a Cutter’s Hollow ao amanhecer.',
      'A vila ainda carrega as marcas do ataque. Leesha corre para a Holy House, onde Erny e os sobreviventes precisam de cuidados.',
    ], () => this.objetivo.setText('Encontre Leesha diante da Holy House'));
    this.desenharAtores();
    this.atualizarPrompt();
  }

  falar(linhas, aoFinal = null) {
    this.dialogo = linhas;
    this.indiceFala = 0;
    this.aoFinal = aoFinal;
    this.fala.setText(linhas[0]).setVisible(true);
    this.falaFundo.setVisible(true);
    this.prompt.setText('Enter / E / Espaço · Continuar');
  }

  proximaFala() {
    this.indiceFala += 1;
    if (this.indiceFala < this.dialogo.length) {
      this.fala.setText(this.dialogo[this.indiceFala]);
      return;
    }
    const concluir = this.aoFinal;
    this.dialogo = null;
    this.aoFinal = null;
    this.falaFundo.setVisible(false);
    this.fala.setVisible(false);
    if (concluir) concluir();
    this.atualizarPrompt();
  }

  proximaInteracao() {
    const perto = (a, b, limite = 66) => Math.hypot(this.player.x - a, this.player.y - b) < limite;
    if (this.fase === 'chegada' && perto(218, 291, 74)) return { tipo: 'leesha' };
    if (this.fase === 'ervas') {
      const erva = this.pacotesErvas.find((item) => !item.coletado && perto(item.x, item.y, 53));
      if (erva) return { tipo: 'erva', item: erva };
    }
    if (this.fase === 'entrega' && perto(218, 291, 74)) return { tipo: 'entrega' };
    if (this.fase === 'marcos') {
      const marco = this.marcos.find((item) => !item.reparado && perto(item.x, item.y, 58));
      if (marco) return { tipo: 'marco', item: marco };
    }
    if (this.fase === 'rojer' && perto(512, 410, 72)) return { tipo: 'rojer' };
    if (this.fase === 'livre') {
      if (perto(218, 291, 74)) return { tipo: 'leeshaLivre' };
      if (perto(512, 410, 72)) return { tipo: 'rojerLivre' };
    }
    if (!this.ajudaMoradorFerido && perto(350, 363, 62)) return { tipo: 'moradorFerido' };
    if (!this.ajudaReconstrucao && perto(606, 337, 62)) return { tipo: 'reconstrucao' };
    return null;
  }

  interagir(alvo) {
    if (alvo.tipo === 'leesha') {
      this.falar([
        'Leesha: “Bruna morreu. Meu pai, Erny, está na Holy House com os outros feridos. Preciso dos preparados que deixei na horta.”',
        'Ela aponta para os canteiros junto à antiga casa de ervas. A vila está segura durante o dia, mas será preciso reforçar as proteções antes da noite.',
      ], () => {
        this.fase = 'ervas';
        this.objetivo.setText('Recolha os 3 preparados na horta');
      });
    } else if (alvo.tipo === 'erva') {
      alvo.item.coletado = true;
      this.ervasColetadas += 1;
      som(this, 'runa');
      this.mostrarAviso(`Preparados recolhidos · ${this.ervasColetadas}/3`);
      if (this.ervasColetadas === 3) {
        this.fase = 'entrega';
        this.objetivo.setText('Leve os preparados para Leesha na Holy House');
      }
    } else if (alvo.tipo === 'entrega') {
      this.falar([
        'Leesha recebe as ervas e começa a separar doses para os feridos.',
        'Leesha: “Erny precisa de mim aqui. Rojer conhece os moradores; ajude-o a conferir as proteções da vila.”',
      ], () => {
        this.fase = 'marcos';
        this.glifosMarcos.forEach((glifo) => glifo.setAlpha(0.76));
        this.objetivo.setText('Verifique os 3 marcos de proteção da clareira');
      });
    } else if (alvo.tipo === 'marco') {
      alvo.item.reparado = true;
      this.marcosReparados += 1;
      const indice = this.marcos.indexOf(alvo.item);
      this.glifosMarcos[indice].setAlpha(1).setDisplaySize(31, 31);
      som(this, 'runa');
      this.mostrarAviso(`Marco de proteção reforçado · ${this.marcosReparados}/3`);
      if (this.marcosReparados === this.marcos.length) {
        this.fase = 'rojer';
        this.objetivo.setText('Fale com Rojer perto do poço');
      }
    } else if (alvo.tipo === 'rojer') {
      this.falar([
        'Rojer: “A música pode avisar quando eles se aproximarem. Não segura um círculo sozinha, mas nos compra alguns instantes.”',
        'Com os marcos verificados e Leesha atendendo os feridos, a comunidade começa a preparar a defesa para a próxima noite.',
      ], () => {
        this.fase = 'livre';
        this.objetivo.setText('Enfermaria abastecida · Proteções reforçadas');
      });
    } else if (alvo.tipo === 'leeshaLivre') {
      this.falar(['Leesha trabalha na Holy House ao lado dos sobreviventes. “Erny está estável por enquanto. Obrigada por trazer os preparados.”']);
    } else if (alvo.tipo === 'rojerLivre') {
      if (this.ajudaMoradorFerido && this.ajudaReconstrucao) {
        this.falar([
          'Rojer confere os marcos e escuta a mata. “A cerca está de pé, e Leesha já sabe quem precisa de ajuda.”',
          'Ao anoitecer, os Terraítas avançam contra a Clareira. Rojer seguirá a música; Leesha ficará com os feridos. Arlen precisa conter a investida.',
        ], () => this.scene.start('clareira-isometrica', { modoCampanha: true }));
      } else {
        this.falar(['Rojer observa a estrada e mantém o instrumento à mão. “Se eu ouvir alguma coisa, vou avisar. Ainda há moradores feridos e a cerca precisa de reparos.”']);
      }
    } else if (alvo.tipo === 'moradorFerido') {
      this.falar([
        'Morador ferido: “Minha cabeça ainda gira. Leesha está cuidando de todos, mas há gente caída perto das casas. Pode avisá-la para não me deixar por último?”',
        'A bandagem precisa ser trocada e o sobrevivente ainda não consegue caminhar sozinho.',
      ], () => {
        this.ajudaMoradorFerido = true;
        this.mostrarAviso('Leesha anota mais um paciente para atender.');
      });
    } else if (alvo.tipo === 'reconstrucao') {
      this.falar([
        'Trabalhador: “Segure esta viga enquanto eu prendo a travessa. A cerca precisa fechar antes do anoitecer.”',
      ], () => {
        this.ajudaReconstrucao = true;
        this.mostrarAviso('Viga assentada · o reparo da cerca pode continuar.');
      });
    }
    this.atualizarPrompt();
  }

  mostrarAviso(mensagem, duracao = 1500) {
    this.aviso.setText(mensagem).setVisible(true);
    this.avisoAte = this.time.now + duracao;
  }

  atualizarPrompt() {
    if (this.dialogo) return;
    const alvo = this.proximaInteracao();
    const dicas = {
      chegada: 'Encontre Leesha diante da Holy House',
      ervas: `Horta · preparados ${this.ervasColetadas}/3`,
      entrega: 'Leve os preparados para a Holy House',
      marcos: `Marcos de proteção · ${this.marcosReparados}/3`,
      rojer: 'Rojer está perto do poço',
      livre: 'Explore a clareira · Esc · Menu',
    };
    if (alvo?.tipo === 'leesha') this.prompt.setText('E · Falar com Leesha');
    else if (alvo?.tipo === 'erva') this.prompt.setText('E · Recolher os preparados');
    else if (alvo?.tipo === 'entrega') this.prompt.setText('E · Entregar os preparados');
    else if (alvo?.tipo === 'marco') this.prompt.setText('E · Reforçar o marco de proteção');
    else if (alvo?.tipo === 'rojer') this.prompt.setText('E · Falar com Rojer');
    else if (alvo?.tipo === 'leeshaLivre') this.prompt.setText('E · Falar com Leesha');
    else if (alvo?.tipo === 'rojerLivre') this.prompt.setText('E · Falar com Rojer');
    else if (alvo?.tipo === 'moradorFerido') this.prompt.setText('E · Ouvir o pedido de ajuda');
    else if (alvo?.tipo === 'reconstrucao') this.prompt.setText('E · Ajudar a reconstruir a cerca');
    else this.prompt.setText(`WASD / Setas · mover   ${dicas[this.fase] ?? 'Explore a clareira'}`);
  }

  desenharMarcadores() {
    const g = this.marcadores;
    g.clear();
    if (this.fase === 'ervas') this.pacotesErvas.filter((erva) => !erva.coletado).forEach((erva) => {
      g.lineStyle(2, 0x91e7b4, 0.8).strokeCircle(erva.x, erva.y, 18);
      g.fillStyle(0x82d393, 0.95).fillEllipse(erva.x, erva.y + 5, 8, 16);
      g.lineStyle(2, 0xb8f3ba, 0.9).lineBetween(erva.x, erva.y + 9, erva.x, erva.y - 8);
      g.lineBetween(erva.x, erva.y - 2, erva.x - 7, erva.y - 8);
      g.lineBetween(erva.x, erva.y + 2, erva.x + 7, erva.y - 5);
    });
    if (this.fase === 'marcos') this.marcos.filter((marco) => !marco.reparado).forEach((marco) => {
      g.lineStyle(2, 0x74e4f5, 0.68).strokeCircle(marco.x, marco.y, 26);
      g.fillStyle(0x74e4f5, 0.18).fillCircle(marco.x, marco.y, 20);
    });
  }

  desenharAtores() {
    this.desenharMarcadores();
    this.atores.clear();
    this.atores.fillStyle(0x16221e, 0.35).fillEllipse(218, 292, 42, 12)
      .fillEllipse(512, 411, 42, 12).fillEllipse(350, 364, 42, 12).fillEllipse(606, 338, 42, 12);
    if (!this.ajudaReconstrucao) {
      this.atores.fillStyle(0x654230).fillRect(570, 365, 55, 10).fillRect(580, 376, 46, 9);
      this.atores.fillStyle(0xb28757).fillRect(570, 363, 55, 3).fillRect(580, 374, 46, 3);
    } else {
      this.atores.fillStyle(0x654230).fillRect(552, 381, 116, 8);
      this.atores.fillStyle(0xb28757).fillRect(552, 379, 116, 3);
      this.atores.lineStyle(2, 0x7d6242).lineBetween(560, 386, 662, 386);
    }
    const leeshaX = 218 + Math.sin(this.time.now / 850) * 8;
    const rojerX = 512 + Math.sin(this.time.now / 1050) * 13;
    this.spriteLeesha.setPosition(leeshaX, 291).setDepth(291).play('cutter-leesha-andar-direita', true);
    this.spriteRojer.setPosition(rojerX, 410).setDepth(410).play('cutter-rojer-andar-baixo', true);
    this.spriteMoradorFerido.setPosition(350, 363).setDepth(363).play('cutter-ferido-respirar-baixo', true);
    this.spriteTrabalhador.setPosition(606, 337).setDepth(337).play('cutter-trabalhador-reparar-baixo', true);
    this.nomeLeesha.setPosition(leeshaX, 211).setDepth(298);
    this.nomeRojer.setPosition(rojerX, 330).setDepth(417);
    this.nomeFerido.setPosition(350, 283).setText('FERIDO · PRECISA DE AJUDA').setDepth(370);
    this.nomeTrabalhador.setPosition(606, 257).setDepth(345);
    this.spriteArlen.setPosition(this.player.x, this.player.y);
    if (this.andando) {
      this.spriteArlen.play(`arlen-protegido-caminha-${this.facing}`, true);
    } else {
      this.spriteArlen.anims.stop();
      this.spriteArlen.setFrame({ baixo: 0, esquerda: 7, direita: 14, cima: 21 }[this.facing]);
    }
  }

  update(_, delta) {
    const dt = Math.min(delta / 1000, 0.04);
    if (!this.dialogo) {
      const k = this.teclasMovimento;
      let dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
      let dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      this.andando = Boolean(dx || dy);
      if (this.andando) {
        this.facing = Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
        const velocidade = 176 * dt;
        const xNovo = Phaser.Math.Clamp(this.player.x + dx * velocidade, 30, 870);
        const yNovo = Phaser.Math.Clamp(this.player.y + dy * velocidade, 126, 574);
        if (!this.obstaculos.some((r) => xNovo > r.x - 12 && xNovo < r.x + r.w + 12 && this.player.y > r.y - 8 && this.player.y < r.y + r.h + 8)) {
          this.player.x = xNovo;
        }
        if (!this.obstaculos.some((r) => this.player.x > r.x - 12 && this.player.x < r.x + r.w + 12 && yNovo > r.y - 8 && yNovo < r.y + r.h + 8)) {
          this.player.y = yNovo;
        }
      }
    } else this.andando = false;
    this.desenharAtores();
    this.atualizarPrompt();
    if (this.aviso.visible && this.time.now > (this.avisoAte ?? 0)) this.aviso.setVisible(false);
  }
}

class CartelaJardir extends Tela {
  constructor() {
    super('cartela-jardir');
  }

  create() {
    this.rotular('Krasia · 305–308 A.R. · infância de Jardir');
    const g = this.add.graphics();
    g.fillGradientStyle(0x9b6340, 0x805239, 0x201b22, 0x111723).fillRect(0, 0, LARGURA, ALTURA);
    for (let i = 0; i < 7; i++) {
      const x = 90 + i * 120;
      g.fillStyle(0x281f22, 0.9).fillRect(x, 145, 74, 345);
      g.fillStyle(0x5b3d30, 0.85).fillTriangle(x - 18, 150, x + 37, 76 + (i % 3) * 12, x + 92, 150);
      g.fillStyle(0xb27a49, 0.32).fillRect(x + 8, 193, 58, 178);
    }
    g.fillStyle(0xe0a95e, 0.14).fillCircle(449, 330, 225);
    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x070910, 0.48).setOrigin(0);
    painel(this, 154, 208, 592, 236);
    titulo(this, 450, 246, 'KRASIA', { fontSize: '26px' }).setOrigin(0.5, 0);
    texto(this, 450, 293, '305–308 A.R.', { color: OURO, fontSize: '21px' }).setOrigin(0.5, 0);
    texto(this, 450, 342, 'A infância de Jardir', { fontFamily: 'Georgia, serif', fontSize: '30px' })
      .setOrigin(0.5, 0);
    texto(this, 450, 505, 'Enter / E · Continuar', { color: AZUL }).setOrigin(0.5, 0);
    this.indicadorSom();
    this.teclado((codigo) => {
      if (avancar(codigo)) this.scene.start('jardir');
      else if (codigo === 'Escape') this.scene.start('menu');
    });
  }
}

class JardirLegado extends Tela {
  constructor() {
    super('jardir');
  }

  preload() {
    if (!this.textures.exists('jardir-ward-forbiddance')) {
      this.load.image('jardir-ward-forbiddance', WARD_FORBIDDANCE);
      this.load.image('jardir-ward-defense-key', WARD_DEFENSE_KEY);
      this.load.image('jardir-ward-silence', WARD_SILENCE);
    }
  }

  create() {
    this.rotular('Krasia · infância de Jardir');
    this.fundo = this.add.graphics();
    this.atores = this.add.graphics();
    this.player = { x: 430, y: 465 };
    this.fase = 'mercado';
    this.vistos = new Set();
    this.omaraAfastada = false;
    this.abbanTomado = false;
    this.alvosTreino = [false, false, false];
    this.wardsVistas = new Set();
    this.teclasMovimento = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.wardSprites = [
      this.add.image(218, 286, 'jardir-ward-forbiddance'),
      this.add.image(450, 262, 'jardir-ward-defense-key'),
      this.add.image(683, 286, 'jardir-ward-silence'),
    ].map((ward) => ward.setDisplaySize(36, 36).setDepth(5).setVisible(false));
    this.hud = painel(this, 24, 17, 852, 58);
    this.localHud = titulo(this, 43, 29, '', { fontSize: '18px' });
    this.objetivoHud = texto(this, 855, 32, '', { fontSize: '15px', color: OURO })
      .setOrigin(1, 0);
    this.falaPainel = painel(this, 30, 524, 840, 102).setVisible(false).setDepth(20);
    this.falaTexto = texto(this, 51, 543, '', {
      fontSize: '17px', lineSpacing: 4, wordWrap: { width: 790 },
    }).setDepth(21);
    this.prompt = texto(this, 850, 488, '', { color: AZUL, fontSize: '15px' })
      .setOrigin(1, 0).setDepth(15);
    this.indicadorSom(862, 617);
    this.teclado((codigo) => {
      if (this.dialogo) {
        if (avancar(codigo)) this.proximaFala();
        else if (codigo === 'Escape') this.scene.start('menu');
        return;
      }
      if (codigo === 'Escape') this.scene.start('menu');
      else if (codigo === 'KeyE' || codigo === 'Enter') this.interagir();
      else if (codigo === 'Space') this.atacarAlvo();
      else if (this.fase === 'fim' && codigo === 'KeyR') this.scene.start('cartela-jardir');
    });
    this.atualizarHud();
    this.renderizar();
  }

  falar(linhas, aoFinal = null) {
    this.dialogo = linhas;
    this.indiceFala = 0;
    this.aoFinal = aoFinal;
    this.falaPainel.setVisible(true);
    this.falaTexto.setText(linhas[0]);
    this.prompt.setText('Enter / E · Continuar');
  }

  proximaFala() {
    this.indiceFala += 1;
    if (this.indiceFala < this.dialogo.length) {
      this.falaTexto.setText(this.dialogo[this.indiceFala]);
      return;
    }
    const aoFinal = this.aoFinal;
    this.dialogo = null;
    this.aoFinal = null;
    this.falaPainel.setVisible(false);
    this.prompt.setText('');
    if (aoFinal) aoFinal();
    this.atualizarHud();
    if (this.fase === 'fim') this.prompt.setText('Trecho concluído · R reiniciar · Esc menu');
  }

  atualizarHud() {
    const estados = {
      mercado: ['Grande Bazar · Krasia', `Barracas observadas ${this.vistos.size}/3`],
      casa: ['Bairro Kaji · convocação', 'Fale com Kajivah'],
      trajeto: ['Grande Bazar · os dois meninos', this.abbanTomado ? 'Acompanhe Abban ao Kaji’sharaj' : 'Aproxime-se de Omara'],
      treino: ['Kaji’sharaj · treino Sharum', `Alvos atingidos ${this.alvosTreino.filter(Boolean).length}/3  · Espaço`],
      dama: ['Sala dos Dama · estudo de wards', `Marcas observadas ${this.wardsVistas.size}/3`],
      lesao: ['Kaji’sharaj · sharusahk', 'Hasik chama Jardir para o combate'],
      cura: ['Pavilhão de cura · noite', `Marcas observadas ${this.wardsVistas.size}/3`],
      fim: ['Pavilhão de cura · encontro', 'Inevera · trecho concluído'],
    };
    const [local, objetivo] = estados[this.fase];
    this.localHud.setText(local);
    this.objetivoHud.setText(objetivo);
  }

  interagir() {
    const perto = (alvo, raio = 62) => Math.hypot(this.player.x - alvo.x, this.player.y - alvo.y) < raio;
    if (this.fase === 'mercado') {
      const barracas = [{ x: 170, y: 354 }, { x: 448, y: 346 }, { x: 733, y: 354 }];
      const indice = barracas.findIndex((b) => perto(b, 78));
      if (indice >= 0 && !this.vistos.has(indice)) {
        this.vistos.add(indice);
        const falas = [
          ['O cheiro do pão quente faz o estômago de Jardir doer.', 'Ele conta as moedas que não tem e observa a fila.'],
          ['Na fila, os que têm nome e posição passam primeiro.', 'Jardir memoriza as lanças dos Sharum e imagina vestir o negro um dia.'],
          ['O vendedor manda o menino sair da frente.', 'Jardir engole a resposta. Em casa, Kajivah e as irmãs também esperam por comida.'],
        ][indice];
        this.falar(falas);
      } else if (perto({ x: 850, y: 145 }, 86) && this.vistos.size === 3) {
        this.fase = 'casa';
        this.player = { x: 424, y: 445 };
        this.falar(['Ao cair da tarde, Jardir retorna à pequena casa da família.', 'Do lado de fora, passos pesados interrompem a conversa.']);
      }
    } else if (this.fase === 'casa' && perto({ x: 410, y: 354 }, 90)) {
      this.falar([
        'Kajivah: “Teu pai Hoshkamin caiu num ataque a um poço, defendendo os Kaji. Agora os Sharum vieram buscar você.”',
        'Jardir olha para a mãe e para as irmãs. Não quer deixá-las, mas entende o que a lança pode significar.',
        'Os dal’Sharum não oferecem escolha: aos nove anos, Jardir é levado ao Hannu Pash para encontrar seu caminho.',
      ], () => {
        this.fase = 'trajeto';
        this.player = { x: 90, y: 450 };
      });
    } else if (this.fase === 'trajeto') {
      if (!this.omaraAfastada && perto({ x: 670, y: 350 }, 95)) {
        this.omaraAfastada = true;
        this.falar([
          'No Bazar, os dal’Sharum entram na loja de Omara para buscar o filho dela.',
          'Quando Omara tenta impedir Kaval, o guerreiro a empurra. Abban é arrancado da família e chora.',
          'Jardir vê o poder que os Sharum exercem — e o preço de não pertencer a eles.',
        ]);
      } else if (this.omaraAfastada && !this.abbanTomado && perto({ x: 746, y: 425 }, 90)) {
        this.abbanTomado = true;
        this.falar([
          'Jardir: “Por que está chorando? Vai treinar para ser Sharum.”',
          'Abban: “Não quero ser guerreiro. Sou comerciante.”',
          'Jardir não entende a resposta. Mesmo assim, os dois seguem juntos para o Kaji’sharaj.',
        ]);
      } else if (this.abbanTomado && perto({ x: 854, y: 150 }, 86)) {
        this.fase = 'treino';
        this.player = { x: 450, y: 473 };
        this.falar(['No Kaji’sharaj, Qeran aponta a arma de treino para Jardir.', 'Aprenda a estocada: aproxime-se dos três alvos e pressione Espaço.']);
      }
    } else if (this.fase === 'treino') {
      if (perto({ x: 770, y: 302 }, 92) && this.alvosTreino.every(Boolean)) {
        this.fase = 'dama';
        this.player = { x: 450, y: 470 };
        this.falar(['Depois do treino, os Dama apresentam sinais e guardas que todo Sharum deve reconhecer.', 'Observe as três wards nas paredes. Jardir aprende a identificá-las, não a lançar magia.']);
      }
    } else if (this.fase === 'dama') {
      const marcas = [{ x: 218, y: 286 }, { x: 450, y: 262 }, { x: 683, y: 286 }];
      const indice = marcas.findIndex((m) => perto(m, 80));
      if (indice >= 0 && !this.wardsVistas.has(indice)) {
        this.wardsVistas.add(indice);
        this.falar([`Jardir observa a marca ${this.wardsVistas.size} e repete o nome indicado pelo instrutor.`]);
        if (this.wardsVistas.size === 3) {
          this.falar(['Os Dama encerram a lição. No pátio, Hasik chama Jardir para o sharusahk.']);
          this.prompt.setText('Enter / E · Prosseguir');
          this.aoFinal = () => this.iniciarLesao();
        }
      }
    } else if (this.fase === 'cura') {
      const marcas = [{ x: 214, y: 275 }, { x: 445, y: 245 }, { x: 676, y: 275 }];
      const indice = marcas.findIndex((m) => perto(m, 76));
      if (indice >= 0 && !this.wardsVistas.has(`cura-${indice}`)) {
        this.wardsVistas.add(`cura-${indice}`);
        this.falar(['A luz azul percorre uma guarda pintada na parede. Jardir acompanha o traço com os olhos.']);
      } else if (perto({ x: 702, y: 392 }, 95) && this.wardsVistas.size >= 6) {
        this.fase = 'fim';
        this.falar([
          'Atrás da cortina, uma jovem segura dados feitos de osso demoníaco.',
          'Inevera: “O futuro não se entrega inteiro a quem pergunta.”',
          'Os dados rolam. Na sombra, por um instante, Jardir vê um templo e uma lança. Então Abban chama por ele.',
          'O nome dela é Inevera. O presságio fica sem resposta.',
        ]);
      }
    }
    this.atualizarHud();
  }

  iniciarLesao() {
    this.fase = 'lesao';
    this.falar([
      'Hasik ataca sem aviso. Jardir tenta defender-se, mas o golpe quebra-lhe o braço.',
      'Abban corre até ele e o leva ao pavilhão de cura dos Dama’ting.',
      'Jardir desperta durante a noite. O braço está imobilizado; o som de dados vem detrás de uma cortina.',
    ], () => {
      this.fase = 'cura';
      this.player = { x: 120, y: 468 };
      this.wardsVistas = new Set(this.wardsVistas);
      this.atualizarHud();
    });
  }

  atacarAlvo() {
    if (this.fase !== 'treino' || this.dialogo) return;
    const alvos = [{ x: 240, y: 408 }, { x: 450, y: 408 }, { x: 660, y: 408 }];
    const indice = alvos.findIndex((a, i) => !this.alvosTreino[i] && Math.hypot(this.player.x - a.x, this.player.y - a.y) < 92);
    if (indice < 0) return;
    this.alvosTreino[indice] = true;
    som(this, 'dialogo');
    this.atualizarHud();
  }

  update(_, delta) {
    if (this.dialogo || this.fase === 'fim') {
      this.renderizar();
      return;
    }
    const k = this.teclasMovimento;
    let dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    let dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const velocidade = this.fase === 'cura' ? 105 : 185;
    this.player.x = Phaser.Math.Clamp(this.player.x + dx * velocidade * delta / 1000, 35, 865);
    this.player.y = Phaser.Math.Clamp(this.player.y + dy * velocidade * delta / 1000, 112, 500);
    this.prompt.setText(this.dicaProxima());
    this.renderizar();
  }

  dicaProxima() {
    const perto = (x, y, r = 70) => Math.hypot(this.player.x - x, this.player.y - y) < r;
    if (this.fase === 'mercado') {
      if (this.vistos.size < 3) return 'E · Observar a barraca';
      return perto(850, 145, 95) ? 'E · Seguir para casa' : 'Explore as barracas e a fila de comida';
    }
    if (this.fase === 'casa') return perto(410, 354, 95) ? 'E · Falar com Kajivah' : 'Aproxime-se de Kajivah';
    if (this.fase === 'trajeto') return this.omaraAfastada
      ? (this.abbanTomado ? 'Siga até o Kaji’sharaj →' : 'E · Falar com Abban')
      : (perto(670, 350, 100) ? 'E · Ver o que ocorre na loja' : 'Atravesse o Bazar');
    if (this.fase === 'treino') return this.alvosTreino.every(Boolean)
      ? 'E · Falar com Qeran' : 'Espaço · Estocar os alvos de treino';
    if (this.fase === 'dama') return this.wardsVistas.size < 3 ? 'E · Observar a ward' : 'Enter / E · Prosseguir';
    if (this.fase === 'cura') return this.wardsVistas.size < 6 ? 'E · Observar a marca na parede' : 'E · Aproximar-se da cortina';
    if (this.fase === 'fim') return 'Trecho concluído · R reiniciar · Esc menu';
    return 'Enter / E · Continuar';
  }

  renderizar() {
    const g = this.fundo;
    const a = this.atores;
    g.clear();
    a.clear();
    g.fillGradientStyle(0x9a6845, 0x6a4938, 0x302b30, 0x1d2029).fillRect(0, 0, LARGURA, ALTURA);
    if (this.fase === 'mercado' || this.fase === 'trajeto') this.desenharBazar(g, a);
    else if (this.fase === 'casa') this.desenharCasa(g, a);
    else if (this.fase === 'treino' || this.fase === 'dama' || this.fase === 'lesao') this.desenharTreino(g, a);
    else this.desenharPavilhao(g, a);
    const mostraWards = this.fase === 'dama' || this.fase === 'cura' || this.fase === 'fim';
    const posicoesWard = this.fase === 'cura' || this.fase === 'fim'
      ? [[214, 275], [445, 245], [676, 275]]
      : [[218, 286], [450, 262], [683, 286]];
    this.wardSprites.forEach((ward, i) => {
      ward.setPosition(...posicoesWard[i]).setVisible(mostraWards)
        .setAlpha(this.wardsVistas.has(this.fase === 'cura' || this.fase === 'fim' ? `cura-${i}` : i) ? 1 : 0.68);
    });
    this.desenharJardir(a);
  }

  desenharBazar(g, a) {
    for (let i = 0; i < 3; i++) {
      const x = [80, 343, 628][i];
      g.fillStyle([0x624431, 0x76533a, 0x5a4137][i]).fillRect(x, 138, 190, 142);
      g.fillStyle([0x9b7049, 0x9b7049, 0x7e4f40][i]).fillTriangle(x - 15, 145, x + 95, 75, x + 205, 145);
      g.fillStyle(0x372a28).fillRect(x + 16, 161, 158, 119);
      g.fillStyle(0x9c744b).fillRect(x + 12, 286, 166, 24);
    }
    g.fillStyle(0x665243).fillRect(0, 310, 900, 205);
    for (let i = 0; i < 12; i++) {
      const x = 35 + i * 73;
      g.fillStyle(i % 2 ? 0x977a53 : 0x6c5945).fillEllipse(x, 395 + (i % 2) * 38, 32, 11);
    }
    if (this.fase === 'mercado') {
      [[170, 354], [448, 346], [733, 354]].forEach(([x, y], i) => {
        a.fillStyle(this.vistos.has(i) ? 0x64d9bc : 0xe0b16e, 0.9).fillCircle(x, y, 8);
      });
    } else {
      figura(a, 670, 320, 0x1a1d27, 0xc67b73);
      figura(a, 746, 393, 0x846042, 0xc9a66f);
      if (this.omaraAfastada) {
        figura(a, 622, 334, 0x3d2931, 0x97726b);
        a.lineStyle(3, 0x9f4e3a).lineBetween(668, 351, 638, 347);
      }
    }
  }

  desenharCasa(g, a) {
    g.fillStyle(0x3f3030).fillRect(220, 185, 460, 290);
    g.fillStyle(0x73503b).fillTriangle(188, 194, 450, 72, 712, 194);
    g.fillStyle(0x22232c).fillRect(405, 305, 90, 170);
    g.fillStyle(0xa9784c, 0.6).fillRect(262, 244, 74, 90);
    figura(a, 410, 322, 0x655146, 0xc8a878);
    figura(a, 560, 346, 0x69554a, 0x988779);
    figura(a, 322, 358, 0x725848, 0x958273);
    figura(a, 254, 332, 0x111721, 0xb84d45);
    figura(a, 292, 332, 0x171a23, 0xa6403e);
  }

  desenharTreino(g, a) {
    g.fillStyle(0x393136).fillRect(0, 155, 900, 360);
    g.fillStyle(0x796047).fillRect(80, 169, 740, 24);
    for (let x = 105; x < 830; x += 58) g.fillStyle(0x8c6c4b).fillRect(x, 185, 7, 56);
    if (this.fase === 'treino') {
      [[240, 408], [450, 408], [660, 408]].forEach(([x, y], i) => {
        g.fillStyle(this.alvosTreino[i] ? 0x42665a : 0x715338).fillRect(x - 9, y - 49, 18, 94);
        g.fillStyle(0xc79d5c).fillCircle(x, y - 31, 18);
        g.lineStyle(2, 0xc8a36b).strokeCircle(x, y - 31, 19);
      });
      figura(a, 770, 258, 0x111721, 0xb84d45);
    } else if (this.fase === 'dama') {
      [[218, 286], [450, 262], [683, 286]].forEach(([x, y], i) => {
        g.fillStyle(0x172b35, 0.92).fillCircle(x, y, 30);
      });
      figura(a, 770, 258, 0x111721, 0xb84d45);
    } else {
      figura(a, 690, 258, 0x3c3036, 0xa58a70);
      figura(a, 490, 354, 0x111721, 0xb84d45);
      figura(a, 413, 393, 0x765747, 0x9d806f);
      g.fillStyle(0x161a24).fillRect(0, 155, 900, 360);
      figura(a, 702, 375, 0x382933, 0x987c82);
    }
  }

  desenharPavilhao(g, a) {
    this.desenharTreino(g, a);
  }

  desenharJardir(a) {
    figura(a, this.player.x, this.player.y - 20, 0x806041, 0xd5b179);
    a.fillStyle(0xdeb986).fillCircle(this.player.x, this.player.y - 15, 5);
    if (this.fase === 'cura' || this.fase === 'fim') {
      a.lineStyle(4, 0xe0d3b8, 0.95)
        .lineBetween(this.player.x - 8, this.player.y - 4, this.player.x + 7, this.player.y + 13);
    }
    if (this.fase === 'treino' && this.dialogo === null) {
      a.lineStyle(3, 0xb99a6a).lineBetween(this.player.x + 10, this.player.y + 2, this.player.x + 34, this.player.y - 28);
    }
  }
}

const FormacaoMiln = criarCenaFormacaoMiln(Tela, { texto, titulo, painel, som, avancar });
const ClareiraIsometrica = criarCenaClareiraIsometrica(Tela, { texto, titulo, painel, som, registrarAnimacoesArlenProtegido });
const Jardir = criarCenaJardir(Tela, { texto, titulo, painel, som });

export function iniciarJogo(parent) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: LARGURA,
    height: ALTURA,
    backgroundColor: '#09111c',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Menu, Narrativa, Estrada, FormacaoMiln, Conclusao, ResgateEstrada, CutterHollow, Krasia, Anoch, TumbaKaji, ConfrontoOneArmAnoch,
      CartelaJardir, Jardir, ClareiraIsometrica],
  });
}
