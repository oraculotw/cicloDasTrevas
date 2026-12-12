import * as Phaser from 'phaser/dist/phaser.esm.js';
import { criarCenaFormacaoMiln } from './formacao-miln.js';
import {
  criarAprendiz, passoAprendiz, LARGURA, ALTURA,
  OBSTACULOS, MURALHAS, ZONA_FORTE, RAIO_PROTECAO,
} from './regras/aprendiz.js';

import { criarCenaClareiraIsometrica } from './clareira-isometrica.js';

const FUNDO = new URL('../imagens/fundo_abertura_runas.png', import.meta.url).href;
const ARLEN = new URL('../imagens/arlen.jpeg', import.meta.url).href;
const FUNDO_ANOCH = new URL('../imagens/anoch-ruinas.png', import.meta.url).href;
const MANETA_SPRITE = new URL('../imagens/maneta1.png', import.meta.url).href;
const ESTRADA_MILN = new URL('../imagens/estrada-miln.png', import.meta.url).href;
const GUARDA_ESTACA = new URL('../imagens/guardas-estaca.png', import.meta.url).href;
const ARLEN_ESTRADA_SPRITESHEET = new URL('../imagens/arlen-estrada-spritesheet.png', import.meta.url).href;
const RAGEN_ESTRADA = new URL('../imagens/ragen-estrada.png', import.meta.url).href;
const CUTSCENE_NOITE = new URL('../imagens/cutscene-noite.png', import.meta.url).href;
const CUTSCENE_TIBBET = new URL('../imagens/cutscene-tibbet.png', import.meta.url).href;
const CUTSCENE_TRAGEDIA = new URL('../imagens/cutscene-tragedia.png', import.meta.url).href;
const CUTSCENE_ANOCH = new URL('../imagens/cutscene-anoch.png', import.meta.url).href;
const WARD_FORBIDDANCE = new URL('../imagens/wards/sprites/forbiddance-ward.png', import.meta.url).href;
const WARD_DEFENSE_KEY = new URL('../imagens/wards/sprites/defense-key-ward.png', import.meta.url).href;
const WARD_SILENCE = new URL('../imagens/wards/sprites/silence-ward.png', import.meta.url).href;
const ARLEN_PROTEGIDO_SPRITESHEET = new URL('../imagens/arlen-protegido-spritesheet.png', import.meta.url).href;
const FUNDO_CUTTER_HOLLOW = new URL('../imagens/cutters-hollow-dawn.png', import.meta.url).href;
const PASSO = 1000 / 60;
const ANOCH_LARGURA = 1900;
const ANOCH_ALTURA = 1400;
const AZUL = '#84e8fa';
const GELO = '#ebf5ff';
const CINZA = '#accee2';
const OURO = '#f1cb87';

function sobrepoeRetangulos(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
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
      this.scene.start('clareira-isometrica');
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

class Krasia extends Tela {
  constructor() {
    super('krasia');
  }

  preload() {
    if (!this.textures.exists('maneta-boss')) this.load.image('maneta-boss', MANETA_SPRITE);
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
  }

  create() {
    this.rotular('Krasia · Defesa do portão contra One Arm');
    registrarAnimacoesArlen(this);
    this.arlen = { x: 432, y: 488, w: 30, h: 40 };
    this.direcaoArlen = 'cima';
    this.arlenAndando = false;
    this.vida = 100;
    this.invulneravelAte = 0;
    this.cooldownChefe = 0;
    this.boss = { x: 450, y: 190, vida: 3, atordoadoAte: 0, visivel: true };
    this.espacos = [];
    this.fragmentos = [];
    this.coletados = 0;
    this.fase = 'chefe';
    this.teclasMovimento = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');

    this.fundoKrasia = this.add.graphics().setDepth(0);
    desenharPortaoKrasia(this.fundoKrasia);
    this.figuras = this.add.graphics().setDepth(3);
    figura(this.figuras, 448, 151, 0x8d5833, 0xe2c078);
    texto(this, 448, 178, 'Jardir', { color: OURO, fontSize: '13px' }).setOrigin(0.5, 0).setDepth(4);
    [[383, 185], [513, 185], [342, 337], [558, 337]].forEach(([x, y], i) => {
      figura(this.figuras, x, y, i % 2 ? 0x9a583c : 0x7d4934, 0xd4b679);
      this.figuras.lineStyle(3, 0xc6a777).lineBetween(x + 12, y + 11, x + 20, y - 22);
    });
    figura(this.figuras, 150, 518, 0x5a5145, 0xd4b679);
    texto(this, 150, 545, 'Abban', { color: OURO, fontSize: '13px' }).setOrigin(0.5, 0).setDepth(4);
    this.atores = this.add.graphics().setDepth(5);
    this.spriteOneArm = this.add.image(this.boss.x, this.boss.y + 18, 'maneta-boss')
      .setDisplaySize(245, 210).setDepth(5.3);
    this.tweens.add({
      targets: this.spriteOneArm,
      scaleX: { from: 1, to: 1.045 },
      scaleY: { from: 1, to: 0.985 },
      angle: { from: -1.5, to: 1.5 },
      duration: 260,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.spriteArlen = this.add.sprite(0, 0, 'arlen-andar')
      .setDisplaySize(90, 68).setFrame(19).setDepth(5.5);

    painel(this, 16, 12, 868, 48).setDepth(20);
    titulo(this, 31, 24, 'Ato II · Krasia: a queda do portão', { fontSize: '21px' }).setDepth(21);
    this.status = texto(this, 615, 27, '', { color: OURO, fontSize: '15px' }).setDepth(21);
    this.prompt = texto(this, 450, 566, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 10, y: 6 },
    }).setOrigin(0.5, 0).setDepth(21);
    this.aviso = texto(this, 450, 75, '', {
      color: GELO, backgroundColor: '#0a1726', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(22);
    this.vidaHud = texto(this, 20, 612, '', { color: GELO, fontSize: '14px' }).setDepth(21);
    texto(this, 880, 612, 'WASD/Setas · mover   Espaço · estaca   E · interagir   R · reiniciar', {
      color: CINZA, fontSize: '12px',
    }).setOrigin(1, 0).setDepth(21);
    this.teclado((codigo) => {
      if (codigo === 'Escape') this.scene.start('menu');
      if (codigo === 'Space' && this.fase === 'chefe' && this.espacos.length < 3) this.plantarEstaca();
      if (codigo === 'KeyE') this.interagirAbban();
      if (codigo === 'KeyR' && this.vida <= 0) this.scene.restart();
    });
    this.indicadorSom();
    this.statusSom.setDepth(21);
    this.renderizar();
  }

  plantarEstaca() {
    this.espacos.push({ x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2, ativada: false });
    som(this, 'runa');
  }

  interagirAbban() {
    if (Math.hypot(this.arlen.x - 150, this.arlen.y - 518) > 95) return;
    if (this.fase === 'chefe') {
      this.mostrarAviso('Abban: Ajude Jardir a conter o Terraíta. Depois falaremos sobre a rota perdida no deserto.');
    } else if (this.fase === 'saque') {
      this.mostrarAviso('Abban: Procure fragmentos rúnicos nas ruínas e volte ao Bazar.');
    } else if (this.fase === 'retorno') {
      this.mostrarAviso('Abban aceita os fragmentos e entrega a rota para Anoch Sun.');
      this.scene.start('anoch');
    }
  }

  mostrarAviso(mensagem) {
    this.aviso.setText(mensagem).setVisible(true);
    this.time.delayedCall(3300, () => this.aviso?.setVisible(false));
  }

  update(_, delta) {
    if (this.vida <= 0) return;
    const dt = Math.min(delta, 50) / 1000;
    const teclas = this.teclasMovimento;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    this.arlen.x = Phaser.Math.Clamp(this.arlen.x + dx * 185 * dt, 30, 840 - this.arlen.w);
    this.arlen.y = Phaser.Math.Clamp(this.arlen.y + dy * 185 * dt, 140, 585 - this.arlen.h);
    this.arlenAndando = Boolean(dx || dy);
    if (this.arlenAndando) {
      this.direcaoArlen = Math.abs(dx) > Math.abs(dy)
        ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
    }

    if (this.fase === 'chefe' && this.boss.visivel) {
      const now = this.time.now;
      if (now >= this.boss.atordoadoAte) {
        const alvoX = this.arlen.x + this.arlen.w / 2;
        const alvoY = this.arlen.y + this.arlen.h / 2;
        const distancia = Math.hypot(alvoX - this.boss.x, alvoY - this.boss.y);
        if (now >= (this.boss.proximaInvestida ?? 0) && distancia > 86) {
          this.boss.investidaAte = now + 300;
          this.boss.proximaInvestida = now + 1750;
          this.cameras.main.shake(150, 0.004);
        }
        if (distancia > 48) {
          const velocidade = now < (this.boss.investidaAte ?? 0) ? 220 : 48;
          this.boss.x += ((alvoX - this.boss.x) / distancia) * velocidade * dt;
          this.boss.y += ((alvoY - this.boss.y) / distancia) * velocidade * dt;
        }
        for (const estaca of this.espacos) {
          if (!estaca.ativada && Math.hypot(estaca.x - this.boss.x, estaca.y - this.boss.y) < 53) {
            estaca.ativada = true;
            this.boss.vida -= 1;
            this.boss.atordoadoAte = now + 1050;
            this.spriteOneArm.setTint(0x98efff);
            this.time.delayedCall(320, () => this.spriteOneArm?.clearTint());
            this.cameras.main.shake(260, 0.012);
            som(this, 'nucleo');
            if (this.boss.vida <= 0) this.encerrarConfronto();
            break;
          }
        }
        if (distancia < 56 && now >= this.cooldownChefe && now >= this.invulneravelAte) {
          this.vida = Math.max(0, this.vida - 18);
          this.invulneravelAte = now + 850;
          this.cooldownChefe = now + 1100;
          this.cameras.main.shake(220, 0.014);
          som(this, 'dano');
        }
      }
    } else if (this.fase === 'saque') {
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
        this.fundoKrasia.clear();
        desenharPortaoKrasia(this.fundoKrasia);
        this.figuras.setVisible(true);
        this.arlen = { x: 220, y: 490, w: 30, h: 40 };
        this.rotular('Krasia · retorno ao Bazar para trocar os fragmentos pelo mapa');
        this.mostrarAviso('Fragmentos recolhidos. Volte a Abban para concluir o acordo.');
      }
    }
    this.renderizar();
  }

  encerrarConfronto() {
    this.fase = 'saque';
    this.boss.visivel = false;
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
    if (this.boss.visivel) {
      this.spriteOneArm.setPosition(this.boss.x, this.boss.y + 18)
        .setVisible(this.time.now >= this.boss.atordoadoAte || Math.floor(this.time.now / 90) % 2 === 0);
      g.fillStyle(0x24191a, 0.9).fillRect(this.boss.x - 32, this.boss.y - 54, 64, 6);
      g.fillStyle(0xcf6854).fillRect(this.boss.x - 31, this.boss.y - 53, 62 * (this.boss.vida / 3), 4);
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
    this.status.setText(this.fase === 'chefe' ? `One Arm · ${this.boss.vida}/3 guardas` : `Fragmentos · ${this.coletados}/3`);
    this.vidaHud.setText(`Vida ${this.vida}/100`);
    const pertoAbban = Math.hypot(this.arlen.x - 150, this.arlen.y - 518) < 95;
    this.prompt.setText(this.vida <= 0 ? 'R · Tentar novamente   Esc · Menu'
      : this.fase === 'chefe' ? pertoAbban ? 'E · Falar com Abban' : 'Plante estacas e atraia One Arm para as guardas'
      : this.fase === 'saque' ? `Recolha os fragmentos rúnicos · ${this.coletados}/3`
        : pertoAbban ? 'E · Entregar fragmentos a Abban e receber o mapa de Anoch'
          : 'Volte ao Bazar e fale com Abban');
  }
}

class Anoch extends Tela {
  constructor() {
    super('anoch');
  }

  preload() {
    this.load.image('anoch-ruinas', FUNDO_ANOCH);
    if (!this.textures.exists('arlen-andar')) {
      this.load.spritesheet('arlen-andar', ARLEN_ESTRADA_SPRITESHEET, {
        frameWidth: 320, frameHeight: 320,
      });
    }
  }

  create() {
    this.rotular('Estrada do Crepúsculo rumo a Anoch');
    this.arlen = { x: 155, y: 1225, w: 24, h: 34 };
    this.descobriuInscricao = false;
    this.diarioAberto = false;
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
    this.areaInscricao = this.add.zone(INSCRICAO_ANOCH.x, INSCRICAO_ANOCH.y, 100, 120)
      .setDepth(7).setInteractive({ useHandCursor: true });
    this.areaInscricao.on('pointerdown', () => this.interagir('inscricao'));

    this.hud = painel(this, 16, 12, 868, 48).setScrollFactor(0).setDepth(20);
    titulo(this, 31, 24, 'Ato II · Rumo às Ruínas de Anoch', { fontSize: '21px' })
      .setScrollFactor(0).setDepth(21);
    this.instrucao = texto(this, 18, 608,
      'WASD / Setas · mover   E / Clique · interagir   J · diário   Esc · menu',
      { fontSize: '13px', color: CINZA, backgroundColor: '#0a1726', padding: { x: 7, y: 3 } })
      .setScrollFactor(0).setDepth(21);
    this.prompt = texto(this, 450, 555, '', {
      color: AZUL, backgroundColor: '#0a1726', padding: { x: 12, y: 7 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(21);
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

    this.teclado((codigo) => {
      if (codigo === 'Escape') {
        if (this.diarioAberto) this.alternarDiario();
        else this.scene.start('menu');
      } else if (codigo === 'KeyJ') this.alternarDiario();
      else if (codigo === 'KeyE' && !this.diarioAberto) this.interagir();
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
  }

  interagir(alvo = null) {
    const centroArlen = { x: this.arlen.x + this.arlen.w / 2, y: this.arlen.y + this.arlen.h / 2 };
    const distanciaInscricao = Math.hypot(centroArlen.x - INSCRICAO_ANOCH.x, centroArlen.y - INSCRICAO_ANOCH.y);
    const naFrenteDoPortao = centroArlen.x >= FRENTE_PORTAO_ANOCH.x &&
      centroArlen.x <= FRENTE_PORTAO_ANOCH.x + FRENTE_PORTAO_ANOCH.w &&
      centroArlen.y >= FRENTE_PORTAO_ANOCH.y &&
      centroArlen.y <= FRENTE_PORTAO_ANOCH.y + FRENTE_PORTAO_ANOCH.h;
    if (alvo === 'portao') {
      this.examinarPortao();
    } else if (alvo === 'inscricao') {
      if (distanciaInscricao < 76) this.observarInscricao();
      else this.mostrarAviso('Aproxime-se do monólito para observar a inscrição.');
    } else if (distanciaInscricao < 76) {
      this.observarInscricao();
    } else if (naFrenteDoPortao) {
      this.examinarPortao();
    }
  }

  observarInscricao() {
    this.descobriuInscricao = true;
    this.mostrarAviso('Arlen observa os sulcos do monólito e registra o desenho no diário. O sentido ainda lhe escapa.');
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
    this.mostrarAviso('As Ruínas de Anoch se erguem adiante. O portão permanece fechado.');
    som(this, 'dialogo');
  }

  mostrarAviso(mensagem) {
    this.aviso.setText(mensagem).setVisible(true);
    this.mensagemAte = this.time.now + 4500;
  }

  alternarDiario() {
    this.diarioAberto = !this.diarioAberto;
    this.diario.setVisible(this.diarioAberto);
    this.textoDiario.setText(this.descobriuInscricao
      ? 'Monólito à beira da trilha: linhas talhadas formam um símbolo incompleto. Arlen registrou seu contorno, mas ainda não compreende o significado.'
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
    if (this.desfocada || this.diarioAberto) {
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
    this.prompt.setText(pertoInscricao ? 'E / Clique · Observar a inscrição'
      : pertoPortao ? 'E / Clique · Verificar o portão' : '')
      .setVisible((pertoInscricao || pertoPortao) && !this.diarioAberto);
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

function registrarAnimacoesArlenProtegido(cena) {
  const direcoes = [
    ['baixo', 0], ['esquerda', 7], ['direita', 14], ['cima', 21],
  ];
  for (const [direcao, inicio] of direcoes) {
    const animacoes = [
      [`arlen-protegido-caminha-${direcao}`, inicio + 1, inicio + 2, 8, -1],
      [`arlen-protegido-soco-${direcao}`, inicio + 3, inicio + 4, 13, 0],
      [`arlen-protegido-chute-${direcao}`, inicio + 5, inicio + 6, 13, 0],
    ];
    for (const [key, start, end, frameRate, repeat] of animacoes) {
      if (!cena.anims.exists(key)) {
        cena.anims.create({
          key,
          frames: cena.anims.generateFrameNumbers('arlen-protegido', { start, end }),
          frameRate,
          repeat,
        });
      }
    }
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

  create() {
    this.rotular('Estrada para Cutter’s Hollow · O Protegido salva Leesha e Rojer');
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
    if (!this.textures.exists('cutter-ward-forbiddance')) this.load.image('cutter-ward-forbiddance', WARD_FORBIDDANCE);
    if (!this.textures.exists('cutter-ward-defense-key')) this.load.image('cutter-ward-defense-key', WARD_DEFENSE_KEY);
    if (!this.textures.exists('cutter-ward-silence')) this.load.image('cutter-ward-silence', WARD_SILENCE);
  }

  create() {
    this.rotular('Cutter’s Hollow · Amanhecer depois do ataque');
    registrarAnimacoesArlenProtegido(this);
    this.fase = 'chegada';
    this.player = { x: 450, y: 557 };
    this.facing = 'cima';
    this.andando = false;
    this.ervasColetadas = 0;
    this.marcosReparados = 0;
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
    }).setOrigin(0.5).setDepth(7);
    this.nomeRojer = texto(this, 512, 438, 'ROJER', {
      color: GELO, fontSize: '12px', stroke: '#111827', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(7);
    this.nomeFerido = texto(this, 350, 392, 'SOBREVIVENTE', {
      color: GELO, fontSize: '10px', stroke: '#111827', strokeThickness: 3,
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
      this.falar(['Rojer observa a estrada e mantém o instrumento à mão. “Se eu ouvir alguma coisa, vou avisar.”']);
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
    figura(this.atores, 218, 291, 0x556348, 0xa4d19a);
    this.atores.fillStyle(0x90734d).fillRoundedRect(199, 317, 13, 11, 2);
    figura(this.atores, 512, 410, 0x633d3c, 0xd1ad72);
    this.atores.lineStyle(3, 0xd6bd89).lineBetween(520, 416, 532, 393);
    this.atores.lineStyle(2, 0xe3d4ae).lineBetween(523, 411, 534, 391);
    figura(this.atores, 350, 363, 0x69604d, 0x9fbb91);
    figura(this.atores, 606, 337, 0x56515a, 0xbaa47a);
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

const FormacaoMiln = criarCenaFormacaoMiln(Tela, { texto, titulo, painel, som, avancar });

const ClareiraIsometrica = criarCenaClareiraIsometrica(Tela, { texto, titulo, painel, som, registrarAnimacoesArlenProtegido });

export function iniciarJogo(parent) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: LARGURA,
    height: ALTURA,
    backgroundColor: '#09111c',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Menu, Narrativa, Estrada, FormacaoMiln, Conclusao, Krasia, Anoch, ResgateEstrada, CutterHollow, ClareiraIsometrica],
  });
}
