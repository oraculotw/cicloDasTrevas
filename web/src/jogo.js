import * as Phaser from 'phaser/dist/phaser.esm.js';
import {
  criarAprendiz, passoAprendiz, LARGURA, ALTURA,
  OBSTACULOS, MURALHAS, ZONA_FORTE, RAIO_PROTECAO,
} from './regras/aprendiz.js';

const FUNDO = new URL('../../imagens/fundo_abertura.jpeg', import.meta.url).href;
const ARLEN = new URL('../../imagens/arlen.jpeg', import.meta.url).href;
const PASSO = 1000 / 60;
const AZUL = '#84e8fa';
const GELO = '#ebf5ff';
const CINZA = '#accee2';
const OURO = '#f1cb87';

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
  g.fillStyle(0x10212b).fillGradientStyle(0x0c1724, 0x121d2a, 0x0b1820, 0x142c36).fillRect(0, 70, 900, 580);
  for (let i = 0; i < 78; i++) {
    const x = (i * i * 83) % 756;
    const y = 84 + (i * 97) % 550;
    g.fillStyle(0x36565c, 0.3).fillEllipse(x, y, 4 + i % 7, 3);
  }
  g.fillStyle(0x252a35).fillRect(0, 275, 900, 130);
  g.fillStyle(0x43515a, 0.75).fillRect(0, 275, 900, 2).fillRect(0, 404, 900, 2);
  for (let i = 0; i < 46; i++) {
    const y = 280 + (i * 39) % 116;
    g.fillStyle(0x5f5c61, 0.27).fillEllipse((i * 37) % 733, y, 6, 2);
  }
  retangulo(g, ZONA_FORTE, 0x142f44, 0x67e4f6);
  for (const parede of MURALHAS) {
    retangulo(g, parede, 0x222d3c, 0x52798e);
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

class Estrada extends Tela {
  constructor() {
    super('estrada');
  }

  create() {
    this.estado = criarAprendiz();
    this.entrada = {};
    this.acumulado = 0;
    this.desfocada = document.hidden;
    this.avisoAte = 0;
    desenharEstrada(this.add.graphics());
    texto(this, 819, 277, 'FORTE MILN', { color: AZUL, fontSize: '12px' }).setOrigin(0.5, 0);
    this.atores = this.add.graphics();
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
    for (const { x, y, tempo } of estacas) {
      const intensidade = Math.min(1, tempo / 60);
      g.fillStyle(0x38caee, 0.16 * intensidade).fillCircle(x, y, RAIO_PROTECAO);
      g.lineStyle(2, 0x8cf1ff, 0.8 * intensidade).strokeCircle(x, y, RAIO_PROTECAO);
      g.fillStyle(0xd8bc8a).fillRect(x - 3, y - 12, 6, 24);
      g.fillStyle(0x92eeff, intensidade).fillCircle(x, y - 12, 4);
    }
    for (const { x, y, w } of demonios) monstro(g, x + w / 2, y);
    figura(g, ragen.x + ragen.w / 2, ragen.y, 0x32648c, 0xe6b760);
    if (invulneravel === 0 || Math.floor(tick / 4) % 2 === 0) {
      figura(g, arlen.x + arlen.w / 2, arlen.y, 0x3b8abc, 0x9eecf9);
    }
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
    this.rotular('Fim da prévia');
    painel(this, 147, 186, 606, 264);
    titulo(this, 450, 225, 'Você chegou ao fim da prévia', { fontSize: '32px' }).setOrigin(0.5, 0);
    texto(this, 450, 290, 'Arlen parte em busca das Ruínas de Anoch e do legado de Kaji.', {
      color: CINZA, align: 'center', wordWrap: { width: 540 },
    }).setOrigin(0.5, 0);
    texto(this, 450, 374, 'Enter · Voltar à abertura', { color: AZUL })
      .setOrigin(0.5, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('menu'));
    this.indicadorSom();
    this.teclado((codigo) => {
      if (avancar(codigo) || codigo === 'Escape') this.scene.start('menu');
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
    scene: [Menu, Narrativa, Estrada, Conclusao],
  });
}
