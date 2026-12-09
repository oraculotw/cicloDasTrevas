import * as Phaser from 'phaser/dist/phaser.esm.js';
import {
  criarAprendiz, passoAprendiz, LARGURA, ALTURA,
  OBSTACULOS, MURALHAS, ZONA_FORTE, RAIO_PROTECAO,
} from './regras/aprendiz.js';

const FUNDO = new URL('../imagens/fundo_abertura.jpeg', import.meta.url).href;
const ARLEN = new URL('../imagens/arlen.jpeg', import.meta.url).href;
const ESTRADA_MILN = new URL('../imagens/estrada-miln.png', import.meta.url).href;
const GUARDA_ESTACA = new URL('../imagens/guardas-estaca.png', import.meta.url).href;
const ARLEN_ESTRADA = new URL('../imagens/arlen-estrada.png', import.meta.url).href;
const RAGEN_ESTRADA = new URL('../imagens/ragen-estrada.png', import.meta.url).href;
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

const PROLOGO = [
  ['PRÓLOGO — O RETORNO DA NOITE', 'noite',
    'Todas as noites, quando o sol se põe sobre Thesa, uma névoa gélida ergue-se do solo trazendo os Terraítas — demônios de pedra, fogo e vento que caçam tudo o que vive.'],
  ['PRÓLOGO — O RANCHO DO TIBBET', 'rancho',
    'No isolado Rancho do Tibbet, o jovem Arlen cresceu entre lavouras e cercas de guardas pintadas por seu pai, Jeph — acreditando que as runas eram invencíveis.'],
  ['PRÓLOGO — O PREÇO DO MEDO', 'tragedia',
    'Certa noite, o cachorro da família ficou preso fora do círculo. Enquanto Jeph recuava paralisado pelo pavor, a mãe de Arlen correu para salvá-lo — e tombou diante de um Terraíta. Naquela noite, Arlen jurou nunca mais se esconder.'],
];

const TRANSICAO = [
  ['ATO II — O HOMEM PINTADO', 'arlen',
    'Com o conhecimento reunido nos arquivos de Forte Miln e nas estradas ao lado de Ragen, Arlen compreendeu o que faltava à humanidade: as antigas runas de combate.'],
  ['ATO II — RUMO ÀS RUÍNAS DE ANOCH', 'arlen',
    'Anos depois, com o corpo coberto pelas guardas perdidas, o antigo aprendiz partiu para o deserto em busca das Ruínas de Anoch e do legado de Kaji.'],
];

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
    this.opcoes.add(painel(this, 444, 417, 391, 157));
    this.itens = ['Iniciar jornada', 'Controles', 'Voltar à abertura'].map((rotulo, i) => {
      const item = texto(this, 472, 435 + 43 * i, rotulo, {
        fontFamily: 'Georgia, serif', fontSize: '22px',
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
      else if (this.etapa === 'controles') {
        if (codigo === 'Escape' || avancar(codigo)) this.abrir();
      } else if (avancar(codigo)) this.escolher();
      else if (codigo === 'Escape') this.voltar();
      else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(codigo)) {
        const anterior = codigo === 'ArrowUp' || codigo === 'KeyW';
        this.selecionado = (this.selecionado + (anterior ? 2 : 1)) % this.itens.length;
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
    } else this.voltar();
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

  create({ transicao = false } = {}) {
    this.transicao = transicao;
    this.roteiro = transicao ? TRANSICAO : PROLOGO;
    this.pagina = 0;
    this.saindo = false;
    this.cabecalho = titulo(this, 65, 24, '');
    painel(this, 65, 62, 770, 315);
    this.arte = this.add.graphics({ x: 65, y: 62 });
    this.retrato = this.criarRetrato();
    this.add.rectangle(65, 62, 770, 315, 0, 0).setOrigin(0).setStrokeStyle(1, 0x5897ab);
    painel(this, 65, 398, 770, 195);
    this.narracao = texto(this, 91, 425, '', {
      fontSize: '21px', lineSpacing: 8, wordWrap: { width: 716 },
    });
    this.dica = texto(this, 810, 555, 'Espaço / Enter · Continuar', { color: AZUL })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.proxima());
    texto(this, 833, 35, 'Esc · Pular', { fontSize: '14px', color: CINZA }).setOrigin(1, 0)
      .setInteractive({ useHandCursor: true }).on('pointerdown', () => this.sair());
    this.indicadorSom();
    this.teclado((codigo) => {
      if (codigo === 'Escape') this.sair();
      else if (avancar(codigo)) this.proxima();
    });
    this.mostrarPagina();
  }

  criarRetrato() {
    if (this.textures.exists('arlen-folha')) {
      if (!this.textures.exists('arlen-retrato')) {
        const textura = this.textures.createCanvas('arlen-retrato', 126, 183);
        const imagem = this.textures.get('arlen-folha').getSourceImage();
        const contexto = textura.getContext();
        contexto.drawImage(imagem, 47, 9, 126, 183, 0, 0, 126, 183);
        const recorte = contexto.getImageData(0, 0, 126, 183);
        for (let i = 0; i < recorte.data.length; i += 4) {
          const [r, g, b] = recorte.data.subarray(i, i + 3);
          if (r > 103 && r < 140 && Math.max(r, g, b) - Math.min(r, g, b) < 7) {
            recorte.data[i + 3] = 0;
          }
        }
        contexto.putImageData(recorte, 0, 0);
        textura.refresh();
      }
      return this.add.image(450, 240, 'arlen-retrato').setScale(0.85);
    }
    const retrato = this.add.graphics({ x: 450, y: 224 }).setScale(2.8);
    figura(retrato, 0, -18, 0x29485e, 0x70dcf0);
    return retrato;
  }

  mostrarPagina() {
    const [nome, tipo, fala] = this.roteiro[this.pagina];
    this.rotular(`${this.transicao ? 'Transição' : 'Prólogo'} · ${this.pagina + 1}/${this.roteiro.length}`);
    this.cabecalho.setText(nome);
    this.fala = fala;
    this.caracteres = 0;
    this.narracao.setText('');
    this.dica.setText('Espaço / Enter · Mostrar texto');
    quadroNarrativo(this.arte, tipo);
    this.retrato.setVisible(tipo === 'arlen');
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
  // A ravina liga as bordas norte e sul; só a ponte central permite cruzá-la.
  { x: 1200, y: 0, w: 78, h: 612 },
  { x: 1200, y: 670, w: 78, h: 730 },
  // O acesso às ruínas fica voltado para a estrada; os fundos permanecem fechados.
  { x: 1430, y: 90, w: 335, h: 28 },
  { x: 1430, y: 90, w: 34, h: 190 },
  { x: 1765, y: 90, w: 34, h: 210 },
  { x: 1450, y: 120, w: 90, h: 85 },
  { x: 1665, y: 120, w: 95, h: 90 },
  { x: 1510, y: 255, w: 255, h: 48 },
];

const INSCRICAO_ANOCH = { x: 855, y: 710 };
const ACAMPAMENTO_ANOCH = { x: 360, y: 1030 };
const PORTAO_ANOCH = { x: 1655, y: 175 };
const FRENTE_PORTAO_ANOCH = {
  x: PORTAO_ANOCH.x - 190,
  y: PORTAO_ANOCH.y + 35,
  w: 380,
  h: 185,
};

function caminho(g, pontos, largura, cor, alpha = 1) {
  g.lineStyle(largura, cor, alpha).beginPath().moveTo(pontos[0][0], pontos[0][1]);
  pontos.slice(1).forEach(([x, y]) => g.lineTo(x, y));
  g.strokePath();
}

function desenharAreaAnoch(g) {
  g.fillStyle(0x55463f).fillGradientStyle(0x6d5546, 0x54433e, 0x29303c, 0x202937)
    .fillRect(0, 0, ANOCH_LARGURA, ANOCH_ALTURA);

  // Faixas de terreno e manchas de cascalho dão escala sem competir com a leitura das rotas.
  for (let i = 0; i < 360; i++) {
    const x = 22 + ((i * 173 + i * i * 13) % (ANOCH_LARGURA - 44));
    const y = 35 + ((i * 257 + i * i * 7) % (ANOCH_ALTURA - 70));
    const tom = [0x79604c, 0x69564b, 0x88705a, 0x3b3b40][i % 4];
    g.fillStyle(tom, 0.16 + (i % 4) * 0.035).fillEllipse(x, y, 10 + i % 19, 3 + i % 7);
  }

  // O curso de água corta o mapa de norte a sul; a ponte é a única travessia.
  poligono(g, 0x171d2a, [[1180, 0], [1282, 0], [1305, 360], [1320, 455],
    [1285, 565], [1278, 612], [1200, 612], [1192, 535], [1175, 430]]);
  poligono(g, 0x34424c, [[1200, 0], [1268, 0], [1288, 360], [1300, 455],
    [1270, 565], [1265, 612], [1220, 612], [1212, 535], [1195, 430]]);
  poligono(g, 0x171d2a, [[1200, 670], [1278, 670], [1300, 830],
    [1268, 1070], [1285, 1400], [1150, 1400], [1188, 1155],
    [1160, 810], [1195, 745]]);
  poligono(g, 0x34424c, [[1220, 670], [1260, 670], [1280, 830],
    [1245, 1070], [1260, 1400], [1180, 1400], [1215, 1155],
    [1185, 810], [1215, 745]]);
  caminho(g, [[1168, 630], [1236, 620], [1310, 632]], 15, 0x80634e);
  caminho(g, [[1168, 630], [1236, 620], [1310, 632]], 7, 0xb59470);
  for (let x = 1180; x <= 1290; x += 22) {
    g.lineStyle(2, 0x493a36, 0.9).lineBetween(x, 620, x + 2, 642);
  }

  // Estrada principal e trilha em laço pelo aqueduto.
  const principal = [[150, 1260], [280, 1130], [440, 1080], [600, 970],
    [745, 880], [900, 790], [1050, 730], [1175, 650], [1325, 625],
    [1430, 500], [1535, 365], [1690, 205]];
  const desvio = [[435, 1080], [470, 930], [465, 800], [530, 670],
    [665, 605], [810, 650], [900, 790]];
  caminho(g, principal, 118, 0x3b3436, 0.42);
  caminho(g, principal, 86, 0x98775d);
  caminho(g, principal, 5, 0xc2a17b, 0.25);
  caminho(g, desvio, 74, 0x3b3436, 0.38);
  caminho(g, desvio, 49, 0x80664f);
  caminho(g, desvio, 3, 0xb08a65, 0.3);

  // Aqueduto quebrado: pilares espaçados e arcos caídos formam o marco do desvio.
  for (const [x, y] of [[385, 525], [515, 485], [650, 500], [780, 535]]) {
    g.fillStyle(0x342f33).fillEllipse(x + 5, y + 16, 75, 27);
    g.fillStyle(0x8b7158).fillRoundedRect(x - 17, y - 30, 34, 64, 5);
    g.fillStyle(0xb08d6a).fillRect(x - 23, y - 33, 46, 9);
    g.fillStyle(0x59483e).fillRect(x - 12, y - 18, 8, 43).fillRect(x + 5, y - 18, 5, 43);
  }
  caminho(g, [[365, 495], [434, 450], [515, 456], [572, 475]], 13, 0x80664f, 0.8);
  caminho(g, [[625, 465], [690, 450], [748, 482], [800, 510]], 10, 0x80664f, 0.7);

  // Acampamento de estudo, acolhedor à distância, sem círculo de proteção contra Terraítas.
  g.fillStyle(0x302a2b, 0.7).fillEllipse(ACAMPAMENTO_ANOCH.x, ACAMPAMENTO_ANOCH.y + 28, 190, 66);
  g.fillStyle(0x51423a).fillRoundedRect(ACAMPAMENTO_ANOCH.x - 82, ACAMPAMENTO_ANOCH.y - 8, 92, 48, 6);
  poligono(g, 0x78604b, [[ACAMPAMENTO_ANOCH.x - 91, ACAMPAMENTO_ANOCH.y - 6],
    [ACAMPAMENTO_ANOCH.x - 38, ACAMPAMENTO_ANOCH.y - 49],
    [ACAMPAMENTO_ANOCH.x + 16, ACAMPAMENTO_ANOCH.y - 6]]);
  g.fillStyle(0x5d4c3d).fillRect(ACAMPAMENTO_ANOCH.x + 30, ACAMPAMENTO_ANOCH.y - 4, 61, 37);
  g.fillStyle(0xa58a67).fillRect(ACAMPAMENTO_ANOCH.x + 23, ACAMPAMENTO_ANOCH.y - 10, 74, 8);
  g.fillStyle(0xd86e3c, 0.22).fillCircle(ACAMPAMENTO_ANOCH.x + 44, ACAMPAMENTO_ANOCH.y + 52, 38);
  g.fillStyle(0x693d31).fillEllipse(ACAMPAMENTO_ANOCH.x + 44, ACAMPAMENTO_ANOCH.y + 52, 32, 14);
  poligono(g, 0xf1a054, [[ACAMPAMENTO_ANOCH.x + 44, ACAMPAMENTO_ANOCH.y + 40],
    [ACAMPAMENTO_ANOCH.x + 54, ACAMPAMENTO_ANOCH.y + 55],
    [ACAMPAMENTO_ANOCH.x + 43, ACAMPAMENTO_ANOCH.y + 64],
    [ACAMPAMENTO_ANOCH.x + 37, ACAMPAMENTO_ANOCH.y + 52]]);

  // Monólito: a inscrição é parte da pedra e não recebe marcador de missão.
  g.fillStyle(0x302c30).fillEllipse(INSCRICAO_ANOCH.x + 8, INSCRICAO_ANOCH.y + 31, 92, 32);
  poligono(g, 0x79624e, [[INSCRICAO_ANOCH.x - 30, INSCRICAO_ANOCH.y + 35],
    [INSCRICAO_ANOCH.x - 25, INSCRICAO_ANOCH.y - 42],
    [INSCRICAO_ANOCH.x - 5, INSCRICAO_ANOCH.y - 63],
    [INSCRICAO_ANOCH.x + 27, INSCRICAO_ANOCH.y - 57],
    [INSCRICAO_ANOCH.x + 39, INSCRICAO_ANOCH.y + 35]]);
  g.lineStyle(3, 0xb49570, 0.8).lineBetween(INSCRICAO_ANOCH.x - 8, INSCRICAO_ANOCH.y - 28,
    INSCRICAO_ANOCH.x + 3, INSCRICAO_ANOCH.y + 14);
  g.lineStyle(2, 0xb49570, 0.75).lineBetween(INSCRICAO_ANOCH.x - 8, INSCRICAO_ANOCH.y - 8,
    INSCRICAO_ANOCH.x + 15, INSCRICAO_ANOCH.y - 18);
  g.lineStyle(2, 0xb49570, 0.75).lineBetween(INSCRICAO_ANOCH.x - 4, INSCRICAO_ANOCH.y + 1,
    INSCRICAO_ANOCH.x + 17, INSCRICAO_ANOCH.y + 11);

  // Ruínas no horizonte do percurso; a parede traseira bloqueia o acesso por fora.
  g.fillStyle(0x322e36, 0.65).fillEllipse(PORTAO_ANOCH.x, PORTAO_ANOCH.y + 62, 360, 82);
  for (const [x, y, w, h] of [[1490, 170, 36, 100], [1540, 125, 45, 145],
    [1605, 160, 38, 110], [1690, 105, 44, 165], [1760, 150, 34, 122]]) {
    g.fillStyle(0x6e5b4e).fillRect(x, y, w, h);
    g.fillStyle(0x9a7b5d).fillRect(x - 5, y - 5, w + 10, 9);
    g.fillStyle(0x483d3d).fillRect(x + 6, y + 13, 5, h - 22);
  }
  g.lineStyle(10, 0x826b55).strokeCircle(PORTAO_ANOCH.x, PORTAO_ANOCH.y + 10, 56);
  g.fillStyle(0x302d36).fillCircle(PORTAO_ANOCH.x, PORTAO_ANOCH.y + 10, 43);

  // Pedras de borda e entulho mantêm a leitura das áreas transitáveis.
  for (const [x, y, raio] of [[220, 980, 30], [325, 875, 22], [720, 1050, 32],
    [980, 530, 28], [1080, 465, 22], [1410, 840, 31], [1530, 735, 24],
    [1060, 1020, 36], [810, 405, 28], [590, 360, 33]]) {
    g.fillStyle(0x352f34).fillEllipse(x + 5, y + 9, raio * 2, raio * 0.85);
    g.fillStyle(0x75604f).fillEllipse(x, y, raio * 1.6, raio);
    g.fillStyle(0x9b7c5c, 0.55).fillEllipse(x - raio * 0.2, y - raio * 0.22, raio, raio * 0.38);
  }
}

class Anoch extends Tela {
  constructor() {
    super('anoch');
  }

  create() {
    this.rotular('Estrada do Crepúsculo rumo a Anoch');
    this.arlen = { x: 155, y: 1225, w: 24, h: 34 };
    this.descobriuInscricao = false;
    this.diarioAberto = false;
    this.mensagemAte = 0;
    this.desfocada = document.hidden;
    this.passo = this.input.keyboard.addKeys('A,D,W,S,LEFT,RIGHT,UP,DOWN');

    const fundo = this.add.graphics().setDepth(0);
    desenharAreaAnoch(fundo);
    this.cameras.main.setBounds(0, 0, ANOCH_LARGURA, ANOCH_ALTURA);
    this.alvoCamera = this.add.zone(this.arlen.x + 12, this.arlen.y + 17, 1, 1);
    this.cameras.main.startFollow(this.alvoCamera, true, 0.08, 0.08);
    this.atores = this.add.graphics().setDepth(5);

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
    return PAREDES_ANOCH.some((parede) => sobrepoeRetangulos(corpo, parede));
  }

  update(_, delta) {
    if (this.desfocada || this.diarioAberto) return;
    const teclas = this.passo;
    let dx = Number(teclas.D.isDown || teclas.RIGHT.isDown) - Number(teclas.A.isDown || teclas.LEFT.isDown);
    let dy = Number(teclas.S.isDown || teclas.DOWN.isDown) - Number(teclas.W.isDown || teclas.UP.isDown);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const distancia = 190 * Math.min(delta, 50) / 1000;
    const horizontal = { ...this.arlen, x: this.arlen.x + dx * distancia };
    if (!this.colide(horizontal)) this.arlen = horizontal;
    const vertical = { ...this.arlen, y: this.arlen.y + dy * distancia };
    if (!this.colide(vertical)) this.arlen = vertical;
    this.alvoCamera.setPosition(this.arlen.x + this.arlen.w / 2, this.arlen.y + this.arlen.h / 2);
    if (this.aviso.visible && this.time.now > this.mensagemAte) this.aviso.setVisible(false);
    this.renderizar();
  }

  renderizar() {
    const g = this.atores;
    g.clear();
    figura(g, this.arlen.x + this.arlen.w / 2, this.arlen.y, 0x3b5265, 0xc29b5e);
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
    this.load.image('arlen-estrada', ARLEN_ESTRADA);
    this.load.image('ragen-estrada', RAGEN_ESTRADA);
  }

  create() {
    this.estado = criarAprendiz();
    this.entrada = {};
    this.acumulado = 0;
    this.desfocada = document.hidden;
    this.avisoAte = 0;
    this.add.image(0, 70, 'estrada-miln').setOrigin(0).setDisplaySize(900, 580);
    desenharEstrada(this.add.graphics());
    this.guardasEstaca = Array.from({ length: 4 }, () => this.add.image(0, 0, 'guarda-estaca')
      .setDisplaySize(RAIO_PROTECAO * 2, RAIO_PROTECAO * 1.3)
      .setAlpha(0).setVisible(false));
    texto(this, 819, 277, 'FORTE MILN', { color: AZUL, fontSize: '12px' }).setOrigin(0.5, 0);
    this.atores = this.add.graphics();
    this.spriteRagen = this.add.image(0, 0, 'ragen-estrada').setDisplaySize(54, 66);
    this.spriteArlen = this.add.image(0, 0, 'arlen-estrada').setDisplaySize(50, 64);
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
      this.estado = passoAprendiz(this.estado, {
        dx: Number(m.D.isDown || m.RIGHT.isDown) - Number(m.A.isDown || m.LEFT.isDown),
        dy: Number(m.S.isDown || m.DOWN.isDown) - Number(m.W.isDown || m.UP.isDown),
        ...this.entrada,
      });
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
        this.scene.start('narrativa', { transicao: true });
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
    this.rotular('Fim da prévia · início da exploração de Anoch');
    painel(this, 147, 186, 606, 264);
    titulo(this, 450, 225, 'Você chegou ao fim da prévia', { fontSize: '32px' }).setOrigin(0.5, 0);
    texto(this, 450, 290, 'Arlen parte em busca das Ruínas de Anoch e do legado de Kaji.', {
      color: CINZA, align: 'center', wordWrap: { width: 540 },
    }).setOrigin(0.5, 0);
    texto(this, 450, 374, 'Enter · Explorar a estrada para Anoch', { color: AZUL })
      .setOrigin(0.5, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('anoch'));
    this.indicadorSom();
    this.teclado((codigo) => {
      if (avancar(codigo)) this.scene.start('anoch');
      else if (codigo === 'Escape') this.scene.start('menu');
    });
  }
}

export function iniciarJogo(parent) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: LARGURA,
    height: ALTURA,
    backgroundColor: '#09111c',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Menu, Narrativa, Estrada, Conclusao, Anoch],
  });
}
