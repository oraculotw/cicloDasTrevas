import { Textures } from 'phaser/dist/phaser.esm.js';
import { criarCenario, LOCAIS_CLAREIRA as LOCAIS, projetar } from './clareira-isometrica-arte.js';

const ARLEN = new URL('../imagens/arlen-protegido-spritesheet.png', import.meta.url).href;
const WARDS = {
  'clareira-impedimento': new URL('../imagens/wards/sprites/forbiddance-ward.png', import.meta.url).href,
  'clareira-silencio': new URL('../imagens/wards/sprites/silence-ward.png', import.meta.url).href,
  'clareira-chave': new URL('../imagens/wards/sprites/defense-key-ward.png', import.meta.url).href,
};
const GOLPES = {
  soco: { preparacao: 70, recuperacao: 270, alcance: 1.45, cor: 0xa7f4f8 },
  chute: { preparacao: 140, recuperacao: 490, alcance: 2.25, cor: 0xffd38c },
};
const QUADROS_PARADOS = { baixo: 0, esquerda: 7, direita: 14, cima: 21 };
const FATIAS_WARD = ['Topo', 'Centro', 'Base'];
const ETAPAS_WARD = [0, 2];
const TOQUE = {
  direcional: { x: 100, y: 551, raio: 79 },
  botoes: [
    { acao: 'interagir', x: 820, y: 548, rotulo: 'Agir' },
    { acao: 'esquivar', x: 706, y: 548, rotulo: 'Esquiva' },
    { acao: 'soco', x: 820, y: 444, rotulo: 'Soco' },
    { acao: 'chute', x: 706, y: 444, rotulo: 'Chute' },
  ],
};
const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));

function normalizar(x, y) {
  const norma = Math.hypot(x, y);
  return norma > 0 ? { x: x / norma, y: y / norma } : { x: 0, y: 0 };
}

function eixoMundo(x, y) {
  return { x: x / 64 + y / 32, y: -x / 64 + y / 32 };
}

function direcaoSprite(x, y) {
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? 'esquerda' : 'direita';
  return y < 0 ? 'cima' : 'baixo';
}

export function criarCenaClareiraIsometrica(Tela, { texto, titulo, painel, som, registrarAnimacoesArlenProtegido }) {
  return class ClareiraIsometrica extends Tela {
    constructor() {
      super('clareira-isometrica');
    }

    preload() {
      if (!this.textures.exists('arlen-protegido')) {
        this.load.spritesheet('arlen-protegido', ARLEN, { frameWidth: 237, frameHeight: 237 });
      }
      for (const [nome, url] of Object.entries(WARDS)) {
        if (!this.textures.exists(nome)) this.load.image(nome, url);
      }
    }

    create() {
      registrarAnimacoesArlenProtegido(this);
      const texturaArlen = this.textures.get('arlen-protegido');
      const filtroAnterior = texturaArlen.source[0].scaleMode;
      texturaArlen.setFilter(Textures.FilterMode.NEAREST);
      this.events.once('shutdown', () => texturaArlen.setFilter(filtroAnterior));
      for (const nome of Object.keys(WARDS)) this.textures.get(nome).setFilter(Textures.FilterMode.NEAREST);

      this.jogador = { ...LOCAIS.entrada };
      this.frente = { x: 1, y: 0 };
      this.vida = 4;
      this.danoAte = 0;
      this.esquiva = null;
      this.proximaEsquiva = 0;
      this.golpe = null;
      this.wardAberta = false;
      this.partes = 0;
      this.indiceParte = 0;
      this.inicioNoite = null;
      this.luzAtual = -1;
      this.inimigo = { ...LOCAIS.terraita, estado: 'oculto', ate: 0, vida: 3 };
      this.ponteiroMovimento = null;
      this.direcaoToque = { x: 0, y: 0 };
      this.usarToque = this.sys.game.device.input.touch;
      this.controles = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');

      this.cenario = criarCenario(this);
      this.chaoEfeitos = this.add.graphics().setDepth(10);
      this.efeitos = this.add.graphics().setDepth(600);
      this.efeitoGolpe = null;
      this.pulsoWard = null;
      this.desenharPessoa(LOCAIS.rojer, 0x7a4033, 0xcba363, 'Rojer');
      this.desenharPessoa(LOCAIS.leesha, 0x495f49, 0x9ac190, 'Leesha');
      this.placaWard(LOCAIS.wardModelo, 'clareira-impedimento', 0xa7d9da);
      this.placaDanificada = this.placaWard(LOCAIS.wardDanificada, 'clareira-impedimento', 0xaf896e);
      this.placaWard({ x: 10.9, y: 4.8 }, 'clareira-silencio', 0x99a9b7);
      this.placaWard({ x: 12.8, y: 5.0 }, 'clareira-chave', 0xcab987);

      this.terraita = this.add.graphics().setVisible(false);
      this.arlen = this.add.sprite(0, 0, 'arlen-protegido', 14).setDisplaySize(95, 95);
      this.alvoCamera = this.add.zone(0, 0, 1, 1);
      this.desenharArlen(false, this.time.now);
      const mundo = this.children.list.slice();
      this.criarHud();
      const principal = this.cameras.main;
      principal.setRoundPixels(true).setZoom(1.18).centerOn(this.alvoCamera.x, this.alvoCamera.y - 41);
      principal.startFollow(this.alvoCamera, true, 0.065, 0.065, 0, 41);
      principal.ignore(this.hud);
      this.cameras.add().setName('Interface da Clareira').ignore(mundo);

      this.configurarEntrada();
      this.mudarFase('entardecer', 'Entardecer', 'Siga as luzes e examine o marco intacto');
      this.falar('Leesha: A enfermaria está adiante, onde deixamos as ervas. Veja as proteções pelo caminho.', 6000);
    }

    mudarFase(fase, nome, objetivo) {
      this.fase = fase;
      this.rotular(`Clareira isométrica · ${nome}`);
      this.status.setText(nome);
      this.objetivo.setText(objetivo);
    }

    criarHud() {
      this.hud = this.add.container();
      const faixa = painel(this, 13, 13, 874, 79).setFillStyle(0x0c161d, 0.9);
      this.status = titulo(this, 31, 23, '', { fontSize: '24px', color: '#eac88d' });
      this.objetivo = texto(this, 31, 59, '', { fontSize: '21px' });
      this.saude = texto(this, 860, 26, '', { fontSize: '26px', color: '#ffb589' }).setOrigin(1, 0);
      const menu = texto(this, 858, 62, 'Menu', { fontSize: '21px', color: '#c5d8d8' }).setOrigin(1, 0);
      this.indicacao = texto(this, 450, 119, '', { fontSize: '23px', fontStyle: 'bold',
        align: 'center', backgroundColor: '#12212b', color: '#fbe1a4', padding: { x: 12, y: 7 } }).setOrigin(0.5);
      this.fala = texto(this, 450, 395, '', { fontSize: '22px', wordWrap: { width: 690 },
        align: 'center', backgroundColor: '#102028', padding: { x: 16, y: 9 } }).setOrigin(0.5).setVisible(false);
      this.instrucoes = texto(this, 450, 614,
        'WASD / Setas  Mover   •   E  Agir   •   Shift  Esquiva   •   Espaço  Soco   •   Q  Chute',
        { fontSize: '17px', color: '#c8dbd9', backgroundColor: '#102028', padding: { x: 12, y: 8 } }).setOrigin(0.5);
      this.hud.add([faixa, this.status, this.objetivo, this.saude, menu, this.indicacao, this.fala, this.instrucoes]);
      this.atualizarVida();

      const dir = TOQUE.direcional;
      this.toqueHud = this.add.container();
      this.analogico = this.add.circle(dir.x, dir.y, 27, 0x9fc3c4, 0.73);
      const anel = this.add.circle(dir.x, dir.y, dir.raio, 0x102028, 0.65).setStrokeStyle(2, 0xaac5bf, 0.6);
      this.toqueHud.add([anel, this.analogico]);
      for (const { x, y, rotulo } of TOQUE.botoes) {
        const circulo = this.add.circle(x, y, 48, 0x142a32, 0.88).setStrokeStyle(2, 0xadc7bf, 0.8);
        const nome = texto(this, x, y, rotulo, { fontSize: '23px' }).setOrigin(0.5);
        this.toqueHud.add([circulo, nome]);
      }
      this.hud.add(this.toqueHud);
      this.alternarToque(this.usarToque);

      this.bancada = this.add.container().setVisible(false);
      const moldura = painel(this, 127, 161, 646, 349).setFillStyle(0x101d24, 0.98);
      const nome = titulo(this, 450, 177, 'Ward de impedimento', { fontSize: '29px' }).setOrigin(0.5, 0);
      const legenda = texto(this, 450, 206, 'Compare o marco intacto com a proteção danificada.',
        { fontSize: '18px' }).setOrigin(0.5, 0);
      const suporte = [300, 600].map(x => this.add.rectangle(x, 321, 146, 146, 0xb0a085, 0.9).setStrokeStyle(2, 0xd2bb84));
      const modelo = this.add.image(300, 321, 'clareira-impedimento').setDisplaySize(114, 128);
      const centro = this.add.image(600, 321, 'clareira-impedimento').setDisplaySize(114, 128);
      const { width, height } = centro.frame;
      const corte = Math.floor(height / 3);
      centro.setCrop(0, corte, width, corte);
      const topo = this.add.image(600, 321, 'clareira-impedimento').setDisplaySize(114, 128).setCrop(0, 0, width, corte);
      const base = this.add.image(600, 321, 'clareira-impedimento').setDisplaySize(114, 128)
        .setCrop(0, corte * 2, width, height - corte * 2);
      this.segmentos = [topo, centro, base];
      this.retornosWard = texto(this, 450, 411, '', { fontSize: '18px', color: '#f2d292' }).setOrigin(0.5);
      this.opcoesWard = FATIAS_WARD.map((nomeParte, indice) => {
        const x = 270 + indice * 180;
        const fundo = painel(this, x - 71, 438, 142, 55).setFillStyle(0x213740, 0.98);
        const rotulo = texto(this, x, 465, nomeParte, { fontSize: '23px' }).setOrigin(0.5);
        return { fundo, rotulo, x };
      });
      this.bancada.add([moldura, nome, legenda, ...suporte, modelo, ...this.segmentos, this.retornosWard,
        ...this.opcoesWard.flatMap(({ fundo, rotulo }) => [fundo, rotulo])]);
      this.hud.add(this.bancada);
    }

    atualizarVida() {
      this.saude.setText('◆'.repeat(this.vida) + '◇'.repeat(4 - this.vida));
    }

    falar(linha, duracao = 3700) {
      this.fala.setText(linha).setVisible(true);
      this.falaAte = this.time.now + duracao;
    }

    alternarToque(estado) {
      this.usarToque = estado;
      this.toqueHud.setVisible(estado && !this.wardAberta);
      this.instrucoes.setVisible(!estado && !this.wardAberta);
    }

    configurarEntrada() {
      const restantes = Math.max(0, 2 - this.input.manager.pointersTotal);
      if (restantes) this.input.addPointer(restantes);
      const ponteiroBaixo = ponteiro => {
        if (ponteiro.wasTouch && !this.usarToque) this.alternarToque(true);
        const { x, y } = ponteiro;
        if (x >= 789 && y >= 47 && y < 94) {
          this.voltarMenu();
          return;
        }
        if (this.wardAberta) {
          if (y >= 432 && y <= 505) {
            const indice = this.opcoesWard.findIndex(opcao => Math.abs(x - opcao.x) <= 72);
            if (indice >= 0) this.escolherParte(indice);
          }
          return;
        }
        if (!this.usarToque) return;
        const dir = TOQUE.direcional;
        if (this.ponteiroMovimento === null && Math.hypot(x - dir.x, y - dir.y) <= dir.raio) {
          this.ponteiroMovimento = ponteiro.id;
          this.moverAnalogico(ponteiro);
          return;
        }
        const botao = TOQUE.botoes.find(botao => Math.hypot(x - botao.x, y - botao.y) <= 52);
        if (botao) this.acao(botao.acao);
      };
      const mover = ponteiro => {
        if (ponteiro.id === this.ponteiroMovimento) this.moverAnalogico(ponteiro);
      };
      const soltar = ponteiro => {
        if (ponteiro.id === this.ponteiroMovimento) this.soltarAnalogico();
      };
      this.input.on('pointerdown', ponteiroBaixo);
      this.input.on('pointermove', mover);
      this.input.on('pointerup', soltar);
      this.input.on('pointerupoutside', soltar);
      this.events.once('shutdown', () => {
        this.input.off('pointerdown', ponteiroBaixo);
        this.input.off('pointermove', mover);
        this.input.off('pointerup', soltar);
        this.input.off('pointerupoutside', soltar);
      });
      this.teclado(codigo => {
        if (codigo === 'Escape') {
          if (this.wardAberta) this.mostrarBancada(false);
          else this.voltarMenu();
          return;
        }
        if (codigo === 'KeyR' && ['fim', 'derrota'].includes(this.fase)) {
          this.scene.restart();
          return;
        }
        if (this.wardAberta && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(codigo)) {
          const passo = codigo === 'ArrowLeft' || codigo === 'KeyA' ? -1 : 1;
          this.indiceParte = (this.indiceParte + passo + FATIAS_WARD.length) % FATIAS_WARD.length;
          this.atualizarBancada();
          return;
        }
        const acao = { KeyE: 'interagir', Enter: 'interagir', ShiftLeft: 'esquivar',
          ShiftRight: 'esquivar', Space: 'soco', KeyQ: 'chute' }[codigo];
        if (acao) this.acao(acao);
      });
    }

    voltarMenu() {
      this.scene.start('menu');
    }

    moverAnalogico(ponteiro) {
      const dir = TOQUE.direcional;
      const dx = ponteiro.x - dir.x;
      const dy = ponteiro.y - dir.y;
      const normal = normalizar(dx, dy);
      const deslocamento = Math.min(Math.hypot(dx, dy), 47);
      this.analogico.setPosition(dir.x + normal.x * deslocamento, dir.y + normal.y * deslocamento);
      this.direcaoToque = deslocamento > 9 ? normal : { x: 0, y: 0 };
    }

    soltarAnalogico() {
      this.ponteiroMovimento = null;
      this.direcaoToque = { x: 0, y: 0 };
      this.analogico.setPosition(TOQUE.direcional.x, TOQUE.direcional.y);
    }

    direcaoMovimento() {
      const k = this.controles;
      const x = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
      const y = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
      return x || y ? normalizar(x, y) : this.direcaoToque;
    }

    acao(acao) {
      if (this.wardAberta) {
        if (acao === 'interagir' || acao === 'soco') this.escolherParte(this.indiceParte);
        return;
      }
      if (['fim', 'derrota'].includes(this.fase)) {
        if (acao === 'interagir') this.scene.restart();
        return;
      }
      if (acao === 'interagir') this.interagir();
      else if (acao === 'esquivar') this.iniciarEsquiva();
      else this.iniciarGolpe(acao);
    }

    perto(local, alcance = 1.14) {
      return distancia(this.jogador, LOCAIS[local]) <= alcance;
    }

    interagir() {
      if (this.fase === 'entardecer' && this.perto('wardModelo')) {
        this.mudarFase('protecao', 'Proteção', 'Reproduza os trechos que faltam no marco');
        this.falar('Arlen: O traço está inteiro neste marco. Posso usá-lo de modelo.');
        som(this, 'runa');
      } else if (this.fase === 'entardecer' && this.perto('wardDanificada')) {
        this.falar('Arlen: Preciso ver como a proteção intacta foi traçada.');
      } else if (this.fase === 'protecao' && this.perto('wardDanificada')) {
        this.mostrarBancada(true);
      } else if (this.fase === 'teste' && this.perto('wardDanificada')) {
        this.testarWard();
      } else if (this.fase === 'seguro' && this.perto('enfermaria')) {
        this.encerrar();
      } else if (this.perto('rojer')) {
        this.falar('Rojer: Ouça a mata. Até o vento parou.');
        som(this, 'dialogo');
      } else if (this.perto('enfermaria')) {
        this.falar('Leesha: O marco da cerca precisa aguentar a noite. Estou cuidando dos feridos.');
      }
    }

    mostrarBancada(aberta) {
      this.wardAberta = aberta;
      this.bancada.setVisible(aberta);
      this.fala.setVisible(false);
      this.soltarAnalogico();
      this.alternarToque(this.usarToque);
      if (aberta) {
        this.indiceParte = 0;
        this.retornosWard.setText('Comece pelo trecho ausente mais alto.');
        this.atualizarBancada();
      }
    }

    atualizarBancada() {
      this.segmentos[0].setVisible(this.partes >= 1);
      this.segmentos[2].setVisible(this.partes >= 2);
      this.opcoesWard.forEach(({ fundo, rotulo }, indice) => {
        const ativo = indice === this.indiceParte;
        fundo.setStrokeStyle(ativo ? 3 : 1, ativo ? 0xe8c586 : 0x6f9291);
        rotulo.setColor(ativo ? '#ffe0a3' : '#ebf5ff');
      });
    }

    escolherParte(indice) {
      this.indiceParte = indice;
      if (ETAPAS_WARD[this.partes] !== indice) {
        this.retornosWard.setText('Esse trecho não é o próximo que falta.');
        this.atualizarBancada();
        return;
      }
      this.partes += 1;
      som(this, 'runa');
      if (this.partes === ETAPAS_WARD.length) {
        this.mostrarBancada(false);
        this.mudarFase('teste', 'Proteção restaurada', 'Acione o marco para testar a proteção');
        this.placaDanificada.anel.setFillStyle(0x8eb9bd);
        this.placaDanificada.ward.setCrop();
      } else {
        this.retornosWard.setText('Topo restaurado. Complete a base.');
        this.atualizarBancada();
      }
    }

    testarWard() {
      this.mudarFase('noite', 'Noite', 'Vá ao portão e enfrente o terraíta');
      this.inicioNoite = this.time.now;
      this.inimigo.estado = 'vigia';
      this.terraita.setVisible(true);
      this.placaDanificada.anel.setFillStyle(0x9bf8ee).setStrokeStyle(2, 0xc5ffef);
      const ponto = projetar(LOCAIS.wardDanificada.x, LOCAIS.wardDanificada.y);
      this.pulsoWard = { ...ponto, fim: this.time.now + 1150 };
      som(this, 'runa');
      this.time.delayedCall(750, () => {
        if (this.fase === 'noite') {
          this.falar('Rojer: Escutou? Do outro lado da cerca. Espere a investida e aproveite a abertura.', 4600);
          som(this, 'nucleo');
        }
      });
    }

    encerrar() {
      this.mudarFase('fim', 'Enfermaria', 'Caminho seguro · Agir para repetir');
      this.falar('Leesha: A proteção segurou. Podemos levar os feridos pela entrada.', 6500);
      som(this, 'reliquia');
      this.cameras.main.zoomTo(1.31, 900, 'Sine.easeInOut');
    }

    podeOcupar(x, y) {
      const r = 0.15;
      return !this.cenario.bloqueado(x - r, y - r) && !this.cenario.bloqueado(x + r, y + r) &&
        !this.cenario.bloqueado(x - r, y + r) && !this.cenario.bloqueado(x + r, y - r);
    }

    andar(ator, dx, dy) {
      if (this.podeOcupar(ator.x + dx, ator.y)) ator.x += dx;
      if (this.podeOcupar(ator.x, ator.y + dy)) ator.y += dy;
    }

    caminhoLivre(origem, destino) {
      const passos = Math.ceil(distancia(origem, destino) / 0.16);
      for (let i = 1; i < passos; i++) {
        const t = i / passos;
        const x = origem.x + (destino.x - origem.x) * t;
        const y = origem.y + (destino.y - origem.y) * t;
        if (this.cenario.bloqueado(x, y)) return false;
      }
      return true;
    }

    iniciarEsquiva() {
      const agora = this.time.now;
      if (agora < this.proximaEsquiva || this.golpe) return;
      const entrada = this.direcaoMovimento();
      const direcao = entrada.x || entrada.y ? entrada : this.frente;
      this.frente = direcao;
      this.esquiva = { ...eixoMundo(direcao.x, direcao.y), fim: agora + 260, invulneravelAte: agora + 210 };
      this.proximaEsquiva = agora + 630;
    }

    iniciarGolpe(tipo) {
      if (this.golpe || this.esquiva) return;
      const agora = this.time.now;
      const config = GOLPES[tipo];
      const alvo = this.inimigo;
      if (this.fase === 'noite' && distancia(this.jogador, alvo) <= config.alcance + 0.25) {
        const a = projetar(alvo.x, alvo.y);
        const b = projetar(this.jogador.x, this.jogador.y);
        this.frente = normalizar(a.x - b.x, a.y - b.y);
      }
      const direcao = direcaoSprite(this.frente.x, this.frente.y);
      this.golpe = { tipo, direcao, acertaEm: agora + config.preparacao, fim: agora + config.recuperacao, executado: false };
      this.arlen.play(`arlen-protegido-${tipo}-${direcao}`);
    }

    atualizarGolpe(agora) {
      const golpe = this.golpe;
      if (!golpe) return;
      if (agora >= golpe.acertaEm && !golpe.executado) {
        golpe.executado = true;
        this.efeitoGolpe = { tipo: golpe.tipo, ...this.frente, fim: agora + 120 };
        const inimigo = this.inimigo;
        if (this.fase === 'noite' && inimigo.estado === 'aberto' && !inimigo.atingido &&
            distancia(this.jogador, inimigo) <= GOLPES[golpe.tipo].alcance && this.caminhoLivre(this.jogador, inimigo)) {
          inimigo.vida -= 1;
          inimigo.atingido = true;
          inimigo.reageAte = agora + 250;
          som(this, 'nucleo');
          if (!inimigo.vida) {
            inimigo.estado = 'caido';
            this.mudarFase('seguro', 'Caminho seguro', 'Encontre Leesha na enfermaria');
          }
        }
      }
      if (agora >= golpe.fim) this.golpe = null;
    }

    atualizarInimigo(agora, dt) {
      if (this.fase !== 'noite') return;
      const inimigo = this.inimigo;
      const alcance = distancia(this.jogador, inimigo);
      if (inimigo.estado === 'vigia' && alcance <= 3.4 && this.caminhoLivre(inimigo, this.jogador)) inimigo.estado = 'busca';
      if (inimigo.estado === 'busca') {
        if (alcance <= 2.55 && this.caminhoLivre(inimigo, this.jogador)) {
          const cardinal = normalizar(this.jogador.x - inimigo.x, this.jogador.y - inimigo.y);
          inimigo.direcao = cardinal;
          inimigo.impacto = { x: inimigo.x + cardinal.x * 1.45, y: inimigo.y + cardinal.y * 1.45 };
          inimigo.estado = 'preparo';
          inimigo.ate = agora + 790;
          som(this, 'dano');
        } else {
          const direcao = normalizar(this.jogador.x - inimigo.x, this.jogador.y - inimigo.y);
          this.andar(inimigo, direcao.x * dt * 1.65, direcao.y * dt * 1.65);
        }
      } else if (inimigo.estado === 'preparo' && agora >= inimigo.ate) {
        inimigo.estado = 'ataque';
        inimigo.ate = agora + 180;
        if (distancia(this.jogador, inimigo.impacto) < 1.36 && this.caminhoLivre(inimigo, this.jogador) &&
            agora >= (this.esquiva?.invulneravelAte ?? 0) && agora >= this.danoAte) {
          this.vida -= 1;
          this.danoAte = agora + 670;
          this.atualizarVida();
          som(this, 'dano');
          if (!this.vida) this.mudarFase('derrota', 'Derrota', 'Agir / R · Tentar novamente');
        }
      } else if (inimigo.estado === 'ataque') {
        const direcao = inimigo.direcao;
        this.andar(inimigo, direcao.x * dt * 5.5, direcao.y * dt * 5.5);
        if (agora >= inimigo.ate) {
          inimigo.estado = 'aberto';
          inimigo.ate = agora + 1500;
          inimigo.atingido = false;
        }
      } else if (inimigo.estado === 'aberto' && agora >= inimigo.ate) {
        inimigo.estado = 'busca';
      }
    }

    atualizarIndicacao() {
      let indicacao = '';
      const acao = this.usarToque ? 'Agir' : 'E';
      if (this.wardAberta || this.fase === 'fim' || this.fase === 'derrota') indicacao = '';
      else if (this.fase === 'entardecer' && this.perto('wardModelo')) indicacao = `${acao} · Examinar a ward intacta`;
      else if (this.fase === 'protecao' && this.perto('wardDanificada')) indicacao = `${acao} · Repor os traços`;
      else if (this.fase === 'teste' && this.perto('wardDanificada')) indicacao = `${acao} · Testar a proteção`;
      else if (this.fase === 'seguro' && this.perto('enfermaria')) indicacao = `${acao} · Falar com Leesha`;
      else if (this.fase === 'noite') {
        if (this.inimigo.estado === 'preparo') indicacao = 'Investida · Esquive da área marcada!';
        else if (this.inimigo.estado === 'aberto' && !this.inimigo.atingido) indicacao = 'Abertura · Acerte um golpe protegido';
      } else if (this.perto('rojer')) indicacao = `${acao} · Falar com Rojer`;
      if (this.indicacao.text !== indicacao) this.indicacao.setText(indicacao);
      this.indicacao.setVisible(Boolean(indicacao));
    }

    desenharPessoa(local, manto, detalhe, nome) {
      const p = projetar(local.x, local.y);
      const g = this.add.graphics().setPosition(p.x, p.y).setDepth(p.y);
      g.fillStyle(0x111920, 0.6).fillEllipse(0, 0, 34, 11);
      g.fillStyle(0x292a26).fillRect(-10, -12, 8, 12).fillRect(3, -12, 8, 12);
      g.fillStyle(manto).fillTriangle(-14, -9, 14, -9, 5, -35).fillRect(-9, -35, 14, 23);
      g.fillStyle(detalhe).fillRect(-12, -20, 25, 5).fillRect(6, -18, 8, 10);
      g.fillStyle(0xbe936a).fillRect(-7, -42, 14, 13);
      g.fillStyle(0x48352c).fillRect(-8, -44, 16, 5).fillRect(-8, -40, 4, 8);
      texto(this, p.x, p.y - 48, nome, { fontSize: '13px', stroke: '#172126', strokeThickness: 4 })
        .setOrigin(0.5, 1).setDepth(p.y + 0.01);
    }

    placaWard(local, chave, cor) {
      const p = projetar(local.x, local.y);
      const madeira = this.add.graphics().setPosition(p.x, p.y).setDepth(p.y);
      madeira.fillStyle(0x151e20, 0.6).fillEllipse(0, 0, 31, 12);
      madeira.fillStyle(0x59483b).fillRect(-3, -23, 6, 23);
      const anel = this.add.rectangle(p.x, p.y - 28, 23, 27, cor).setStrokeStyle(2, 0x54504a).setDepth(p.y + 0.02);
      const ward = this.add.image(p.x, p.y - 28, chave).setDisplaySize(17, 20).setDepth(p.y + 0.04);
      if (local === LOCAIS.wardDanificada) {
        const { width, height } = ward.frame;
        ward.setCrop(0, Math.floor(height / 3), width, Math.floor(height / 3));
      }
      return { anel, ward };
    }

    desenharArlen(andando, agora) {
      const p = projetar(this.jogador.x, this.jogador.y);
      const lado = direcaoSprite(this.frente.x, this.frente.y);
      if (!this.golpe) {
        if (andando) this.arlen.play(`arlen-protegido-caminha-${lado}`, true);
        else this.arlen.anims.stop().setFrame(QUADROS_PARADOS[lado]);
      }
      this.arlen.setPosition(p.x, p.y - 43).setDepth(p.y).setAlpha(this.esquiva ? 0.65 : 1);
      this.arlen.setTint(agora < this.danoAte ? 0xffa382 : 0xffffff);
      const olharAdiante = 150 * limitar((6 - this.jogador.x) / 4, 0, 1);
      this.alvoCamera.setPosition(p.x + olharAdiante, p.y);
    }

    desenharInimigo(agora) {
      const t = this.inimigo;
      if (t.estado === 'oculto') return;
      const p = projetar(t.x, t.y);
      const g = this.terraita.clear().setPosition(p.x, p.y).setDepth(p.y);
      g.fillStyle(0x07131b, 0.64).fillEllipse(0, 1, 50, 17);
      if (t.estado === 'caido') {
        g.fillStyle(0x56616b).fillTriangle(-21, 0, -8, -14, 3, -4).fillTriangle(-5, 0, 9, -19, 22, -8);
        return;
      }
      const recuo = t.estado === 'preparo' ? 9 : 0;
      const curva = t.estado === 'aberto' ? 15 : 0;
      const pedra = agora < (t.reageAte ?? 0) ? 0xacc6ca : 0x77858a;
      const tom = t.estado === 'preparo' ? 0xfbb06e : 0xce9161;
      g.fillStyle(0x424b53).fillRect(-13, -20, 10, 20).fillRect(5, -20, 10, 20);
      g.fillStyle(0x464d57).fillTriangle(-28, -17, -25, -36 + curva, -9, -48 + curva)
        .fillTriangle(28, -19, 25, -36 + curva, 9, -52 + curva);
      g.fillStyle(pedra).fillTriangle(-18, -9, -17, -40 + curva, 14, -54 + curva)
        .fillTriangle(-18, -9, 14, -54 + curva, 18, -12);
      g.fillStyle(0x55616a).fillRect(-11, -50 + curva + recuo, 20, 15);
      g.fillStyle(tom).fillRect(-8, -44 + curva + recuo, 4, 3).fillRect(3, -44 + curva + recuo, 4, 3);
      g.fillStyle(0x292a2e).fillRect(-19, -64 + curva, 38, 6);
      g.fillStyle(0xf4aa80).fillRect(-18, -63 + curva, 12 * t.vida, 4);
    }

    desenharEfeitos(agora) {
      const chao = this.chaoEfeitos.clear();
      const efeitos = this.efeitos.clear();
      const p = projetar(this.jogador.x, this.jogador.y);
      chao.fillStyle(0x09131a, 0.38).fillEllipse(p.x, p.y, 30, 10);
      const inimigo = this.inimigo;
      if (['preparo', 'ataque'].includes(inimigo.estado)) {
        const alvo = projetar(inimigo.impacto.x, inimigo.impacto.y);
        const pulso = inimigo.estado === 'ataque' ? 0.68 : 0.26 + 0.12 * Math.sin(agora / 65);
        chao.fillStyle(0xfa7840, pulso).fillEllipse(alvo.x, alvo.y, 123, 61);
        chao.lineStyle(3, 0xf9a577).strokeEllipse(alvo.x, alvo.y, 123, 61);
      }
      if (this.efeitoGolpe?.fim > agora) {
        const { tipo, x, y } = this.efeitoGolpe;
        const tamanho = tipo === 'chute' ? 65 : 42;
        efeitos.lineStyle(tipo === 'chute' ? 5 : 3, GOLPES[tipo].cor, 0.85)
          .lineBetween(p.x + x * 12, p.y - 23 + y * 12, p.x + x * tamanho, p.y - 23 + y * tamanho);
      }
      if (this.pulsoWard?.fim > agora) {
        const { x, y, fim } = this.pulsoWard;
        const t = (fim - agora) / 1150;
        efeitos.lineStyle(3, 0x94ffdc, t).strokeEllipse(x, y - 14, 35 + (1 - t) * 150, 15 + (1 - t) * 75);
      }
    }

    update(agora, delta) {
      const dt = Math.min(delta, 40) / 1000;
      if (this.fala.visible && agora >= this.falaAte) this.fala.setVisible(false);
      const ponteiro = this.input.manager.pointers[this.ponteiroMovimento];
      if (ponteiro && !ponteiro.isDown) this.soltarAnalogico();
      let andando = false;
      if (!this.wardAberta && !['fim', 'derrota'].includes(this.fase)) {
        if (this.esquiva && agora >= this.esquiva.fim) this.esquiva = null;
        if (this.esquiva) {
          this.andar(this.jogador, this.esquiva.x * 280 * dt, this.esquiva.y * 280 * dt);
          andando = true;
        } else {
          const direcao = this.direcaoMovimento();
          andando = Boolean(direcao.x || direcao.y);
          if (andando) {
            const movimento = eixoMundo(direcao.x, direcao.y);
            const velocidade = this.golpe ? 116 : 168;
            if (!this.golpe) this.frente = direcao;
            this.andar(this.jogador, movimento.x * velocidade * dt, movimento.y * velocidade * dt);
          }
        }
        this.atualizarGolpe(agora);
        this.atualizarInimigo(agora, dt);
      }
      const luz = this.inicioNoite === null ? 0 : Math.round(limitar((agora - this.inicioNoite) / 2900, 0, 1) * 30) / 30;
      if (luz !== this.luzAtual) {
        this.cenario.iluminar(luz);
        this.luzAtual = luz;
      }
      this.desenharArlen(andando, agora);
      this.desenharInimigo(agora);
      this.desenharEfeitos(agora);
      this.atualizarIndicacao();
    }
  };
}
