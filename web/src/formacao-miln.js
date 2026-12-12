const PONTOS_WARD = [
  { x: 246, y: 164, label: 'Topo' },
  { x: 353, y: 350, label: 'Direita' },
  { x: 246, y: 281, label: 'Centro' },
  { x: 139, y: 350, label: 'Esquerda' },
];
const TRACOS_COB = [0, 3, 2, 1, 0];

const LUGARES = [
  { nome: 'Miln', marco: 3, x: 307, y: 247, pista: 'Encontre Miln, na junção das duas estradas.' },
  { nome: 'Newkirk', marco: 4, x: 180, y: 330, pista: 'Encontre Newkirk, no extremo sudoeste da estrada baixa.' },
  { nome: 'Tibbet', marco: 2, x: 443, y: 320, pista: 'Encontre Tibbet, a leste de Miln, onde a estrada baixa termina.' },
  { nome: 'Angiers', marco: 1, x: 497, y: 154, pista: 'Siga a estrada alta desde Miln e marque a ligação com Angiers.' },
];

const VOLUMES = [
  ['Máquinas', 'Os desenhos mostram rodas dentadas acionando uma prensa. Arlen reconhece o movimento do torno de Cob, multiplicado por engrenagens.'],
  ['Química', 'Dois líquidos transparentes tingiam o pano de azul quando misturados. O livro ensina a repetir a mistura anotando as proporções.'],
  ['Medicina', 'Um médico lavava as mãos e os instrumentos antes de cuidar de feridas. O manual descreve como o procedimento reduzia as febres.'],
  ['Atlas de Thesa', 'Entre as páginas há um mapa que liga as cidades antes do Retorno. Arlen abre o atlas sobre a mesa.'],
];

export function criarCenaFormacaoMiln(Tela, { texto, titulo, painel, som, avancar }) {
  return class FormacaoMiln extends Tela {
    constructor() {
      super('formacao-miln');
    }

    create() {
      this.tracos = [];
      this.lugares = [];
      this.volumesLidos = new Set();
      this.peca = 'danificada';
      this.mapaCopiado = false;

      const parede = this.add.graphics();
      parede.fillStyle(0x141e26).fillRect(0, 0, 900, 650);
      parede.fillStyle(0x212c31).fillRect(0, 80, 900, 330);
      parede.fillStyle(0x182227).fillRect(0, 410, 900, 240);
      for (let y = 90; y < 410; y += 26) {
        parede.lineStyle(1, 0x30404a, 0.65).lineBetween(0, y, 900, y);
      }
      this.quadro = this.add.container();
      painel(this, 22, 14, 856, 49);
      this.cabecalho = titulo(this, 38, 25, 'Miln · Oficina de Cob');
      painel(this, 22, 450, 856, 153);
      this.objetivo = titulo(this, 41, 464, '', { fontSize: '20px' });
      this.fala = texto(this, 41, 495, '', { wordWrap: { width: 815 }, lineSpacing: 5 });
      this.botoes = this.add.container();
      texto(this, 23, 619, 'Setas / WASD · Escolher   Enter / E / Espaço · Confirmar   Esc · Menu', {
        fontSize: '13px', color: '#accee2',
      });
      this.indicadorSom();
      this.teclado((codigo) => {
        if (codigo === 'Escape') this.scene.start('menu');
        else if (avancar(codigo)) this.executar(this.selecionado);
        else if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(codigo)) this.selecionar(-1);
        else if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(codigo)) this.selecionar(1);
      });
      this.desenharBancada();
      this.mostrar('Observe a ward', 'Cob: Vou mostrar por onde o risco passa. Depois você refaz a proteção nesta dobradiça.', [
        ['Ver demonstração', () => this.demonstrar()],
      ]);
    }

    mostrar(objetivo, fala, opcoes) {
      this.rotular(`${this.cabecalho.text} · ${objetivo}`);
      this.objetivo.setText(objetivo);
      this.fala.setText(fala);
      this.botoes.removeAll(true);
      this.opcoes = opcoes;
      this.selecionado = 0;
      this.acoes = opcoes.map(([nome], i) => {
        const x = 41 + 166 * i;
        const fundo = painel(this, x, 552, 156, 36).setInteractive({ useHandCursor: true });
        const rotulo = texto(this, x + 78, 570, nome, { fontSize: '15px' }).setOrigin(0.5);
        fundo.on('pointerover', () => {
          this.selecionado = i;
          this.atualizarSelecao();
        });
        fundo.on('pointerdown', () => this.executar(i));
        this.botoes.add([fundo, rotulo]);
        return { fundo, rotulo };
      });
      this.atualizarSelecao();
    }

    atualizarSelecao() {
      this.acoes.forEach(({ fundo, rotulo }, i) => {
        fundo.setStrokeStyle(1, i === this.selecionado ? 0xf1cb87 : 0x47768b);
        rotulo.setColor(i === this.selecionado ? '#f1cb87' : '#ebf5ff');
      });
    }

    selecionar(direcao) {
      const total = this.opcoes.length;
      if (!total) return;
      this.selecionado = (this.selecionado + total + direcao) % total;
      this.atualizarSelecao();
    }

    executar(indice) {
      const acao = this.opcoes[indice]?.[1];
      if (acao) {
        som(this, 'dialogo');
        acao();
      }
    }

    desenharBancada() {
      this.quadro.removeAll(true);
      const g = this.add.graphics();
      g.fillStyle(0x30291f).fillRect(48, 107, 804, 312);
      g.lineStyle(3, 0x815e41).strokeRect(48, 107, 804, 312);
      for (let y = 152; y < 418; y += 42) g.lineStyle(2, 0x211d19).lineBetween(50, y, 850, y);
      g.fillStyle(0x101a24).fillRect(98, 135, 295, 263);
      g.lineStyle(2, 0x5c6c65).strokeRect(98, 135, 295, 263);
      g.fillStyle(0x596b74).fillRoundedRect(548, 173, 194, 176, 15);
      g.lineStyle(3, 0x9baba1).strokeRoundedRect(548, 173, 194, 176, 15);
      for (const x of [570, 720]) {
        for (const y of [193, 330]) g.fillStyle(0x273943).fillCircle(x, y, 6);
      }
      if (this.peca === 'danificada') {
        g.lineStyle(4, 0x252a30).strokePoints([
          { x: 624, y: 173 }, { x: 656, y: 223 }, { x: 631, y: 278 }, { x: 671, y: 349 },
        ]);
      } else {
        g.fillStyle(0x354b55).fillRoundedRect(632, 185, 26, 151, 8);
      }
      if (this.peca === 'testada') g.lineStyle(4, 0x84e8fa, 0.65).strokeCircle(645, 260, 110);
      this.quadro.add([
        g, titulo(this, 246, 113, 'Molde da ward', { fontSize: '16px' }).setOrigin(0.5, 0),
        titulo(this, 645, 113, 'Dobradiça', { fontSize: '16px' }).setOrigin(0.5, 0),
      ]);
      this.traco = this.add.graphics();
      this.quadro.add(this.traco);
      this.mostrarTracos(this.tracos);
    }

    mostrarTracos(passos) {
      const g = this.traco.clear();
      if (passos.length > 1) {
        g.lineStyle(4, 0x84e8fa).strokePoints(passos.map(indice => PONTOS_WARD[indice]));
      }
      for (const [indice, { x, y }] of PONTOS_WARD.entries()) {
        g.fillStyle(indice === passos.at(-1) ? 0xf1cb87 : 0x5da5ad).fillCircle(x, y, 7);
      }
    }

    demonstrar() {
      this.mostrar('Cob traça a ward', 'Observe a ordem dos pontos no molde.', []);
      TRACOS_COB.forEach((_, i) => this.time.delayedCall(330 * i, () => {
        this.mostrarTracos(TRACOS_COB.slice(0, i + 1));
      }));
      this.time.delayedCall(330 * TRACOS_COB.length + 450, () => this.pedirTraco());
    }

    pedirTraco(erro = false) {
      this.mostrarTracos(this.tracos);
      const progresso = `${this.tracos.length}/${TRACOS_COB.length}`;
      const objetivo = erro ? `Corrija o próximo ponto · ${progresso}` : `Reproduza a ward · ${progresso}`;
      const fala = erro ? 'Cob: Esse risco sairia do molde. Continue de onde parou.'
        : 'Cob: Refaça o traço na mesma ordem. A ferramenta segue de um ponto ao próximo.';
      this.mostrar(objetivo, fala, [
        ...PONTOS_WARD.map(({ label }, indice) => [label, () => this.tracar(indice)]),
        ['Ver novamente', () => {
          this.tracos = [];
          this.demonstrar();
        }],
      ]);
    }

    tracar(indice) {
      if (indice !== TRACOS_COB[this.tracos.length]) {
        this.pedirTraco(true);
        return;
      }
      this.tracos.push(indice);
      if (this.tracos.length < TRACOS_COB.length) {
        this.pedirTraco();
        return;
      }
      this.mostrarTracos(this.tracos);
      som(this, 'runa');
      this.mostrar('Restaure a dobradiça', 'Cob: A ward está fechada. Junte as duas partes sobre o molde e aplique a proteção.', [
        ['Restaurar a peça', () => {
          this.peca = 'restaurada';
          this.desenharBancada();
          this.mostrar('Teste a proteção', 'A rachadura sumiu. Acione a dobradiça para verificar se ela suporta a pressão.', [
            ['Testar a peça', () => {
              this.peca = 'testada';
              this.desenharBancada();
              som(this, 'runa');
              this.mostrar('Proteção verificada', 'Cob: A peça abriu sem ceder. Guarde o traço no diário de runas. Amanhã, consulte os volumes do Duque.', [
                ['Ir à biblioteca', () => this.abrirBiblioteca()],
              ]);
            }],
          ]);
        }],
      ]);
    }

    abrirBiblioteca() {
      this.cabecalho.setText('Miln · Biblioteca do Duque');
      this.quadro.removeAll(true);
      const g = this.add.graphics();
      for (let y = 125; y < 400; y += 94) {
        g.fillStyle(0x342720).fillRect(82, y, 736, 79);
        for (let i = 0; i < 24; i += 1) {
          const altura = 37 + (i % 5) * 7;
          const cores = [0x74574c, 0x3e6467, 0x82683d, 0x53614b];
          g.fillStyle(cores[(i + y) % cores.length]).fillRect(94 + 29 * i, y + 69 - altura, 22, altura);
        }
        g.fillStyle(0x947652).fillRect(82, y + 69, 736, 10);
      }
      this.quadro.add(g);
      this.mostrar('Consulte os livros da Era da Ciência', 'Arlen percorre as estantes à procura de um mapa antigo que mencione sua terra.', this.opcoesLivros());
    }

    opcoesLivros() {
      return VOLUMES.map(([nome, trecho], indice) => [nome, () => {
        if (indice === VOLUMES.length - 1) {
          if (this.volumesLidos.size < VOLUMES.length - 1) {
            this.mostrar('Conclua as leituras para abrir o atlas',
              `Leia os volumes de máquinas, química e medicina antes de abrir o atlas. Leituras concluídas: ${this.volumesLidos.size}/3.`,
              this.opcoesLivros());
            return;
          }
          this.desenharMapa();
          this.mostrar('Abra o mapa de Thesa', trecho, [['Examinar mapa', () => this.pedirLugar()]]);
        } else {
          this.volumesLidos.add(indice);
          this.mostrar(`Leitura · ${nome}`, trecho, this.opcoesLivros());
        }
      }]);
    }

    desenharMapa() {
      this.quadro.removeAll(true);
      const moldura = this.make.graphics({ add: false });
      moldura.fillStyle(0xffffff).fillRect(142, 99, 616, 327);
      this.mapa = this.add.container(142, 99).setMask(moldura.createGeometryMask());
      this.events.once('shutdown', () => {
        this.mapa.mask?.destroy();
        moldura.destroy();
      });
      this.quadro.add(this.mapa);
      this.atualizarMapa();
    }

    atualizarMapa() {
      this.mapa.removeAll(true);
      const g = this.add.graphics();
      g.fillStyle(0xbc9865).fillRect(0, 0, 616, 327);
      g.lineStyle(2, 0x745338).strokeRect(11, 11, 594, 305);
      g.lineStyle(4, 0x59736e).strokePoints([
        { x: 119, y: 12 }, { x: 158, y: 85 }, { x: 136, y: 112 },
        { x: 188, y: 152 }, { x: 199, y: 229 }, { x: 226, y: 315 },
      ]);
      const pontos = LUGARES.map(({ x, y }) => ({ x: x - 142, y: y - 99 }));
      const [miln, newkirk, tibbet, angiers] = pontos;
      g.lineStyle(3, 0x6e4e39).strokePoints([newkirk, { x: 94, y: 183 }, miln, { x: 239, y: 212 }, tibbet]);
      g.strokePoints([miln, { x: 230, y: 86 }, angiers]);
      this.mapa.add([g, titulo(this, 26, 20, 'Thesa', { color: '#452f25', fontSize: '24px' })]);
      LUGARES.forEach(({ nome, marco }, indice) => {
        const { x, y } = pontos[indice];
        g.fillStyle(this.lugares.includes(indice) ? 0x2e5258 : 0x745338).fillCircle(x, y, 8);
        this.mapa.add(texto(this, x + 13, y - 9, this.lugares.includes(indice) ? nome : `Marco ${marco}`, {
          color: '#37271e', fontSize: '15px', backgroundColor: '#bc9865',
        }));
      });
      if (this.mapaCopiado) {
        this.mapa.add(titulo(this, 587, 281, 'Copiado no diário', { color: '#452f25', fontSize: '17px' }).setOrigin(1, 0));
      }
    }

    pedirLugar(erro = '') {
      const indice = this.lugares.length;
      if (indice === LUGARES.length) {
        this.mostrar('Copie o mapa para o diário', 'Arlen reconhece a ligação entre as cidades. O mapa ficará à mão quando ele retomar a estrada.', [
          ['Copiar mapa', () => this.copiarMapa()],
        ]);
        return;
      }
      const opcoes = LUGARES.map(({ marco }, i) => ({ marco, i })).sort((a, b) => a.marco - b.marco)
        .map(({ marco, i }) => [`Marco ${marco}`, () => this.marcarLugar(i)]);
      const objetivo = erro ? `Tente outro marco para ${LUGARES[indice].nome}` : `Localize ${LUGARES[indice].nome}`;
      this.mostrar(objetivo, [erro, LUGARES[indice].pista].filter(Boolean).join(' '), opcoes);
    }

    marcarLugar(indice) {
      if (indice !== this.lugares.length) {
        this.pedirLugar('A estrada ali não corresponde à descrição.');
        return;
      }

      this.lugares.push(indice);
      this.atualizarMapa();
      if (LUGARES[indice].nome === 'Tibbet') {
        this.mostrar('Reconhecimento de Tibbet', 'Arlen vê no atlas a mesma curva da estrada que levava ao rancho.', []);
        const { x, y } = LUGARES[indice];
        const escala = 1.65;
        this.tweens.add({
          targets: this.mapa,
          scale: escala,
          x: 450 - (x - 142) * escala,
          y: 262 - (y - 99) * escala,
          duration: 620,
          ease: 'Sine.inOut',
          onComplete: () => this.mostrar('Reconhecimento de Tibbet · Voltar ao mapa', 'Arlen: Lá está Tibbet. Eu conheço essa estrada.', [
            ['Voltar ao mapa', () => {
              this.mapa.setPosition(142, 99).setScale(1);
              this.pedirLugar();
            }],
          ]),
        });
        return;
      }
      this.pedirLugar();
    }

    copiarMapa() {
      this.mapaCopiado = true;
      this.atualizarMapa();
      this.registry.set('formacaoMiln', {
        restaurouProtecao: this.peca === 'testada',
        mapaDeThesa: LUGARES.map(({ nome }) => nome),
        tracoDaWard: this.tracos.map((indice) => PONTOS_WARD[indice].label),
      });
      this.mostrar('Ronnell · A advertência', 'Ronnell: Feche o atlas. É proibido falar de Thesa. Escolha bem com quem conversa sobre o que acabou de ler.', [
        ['Ouvir Mery', () => {
          this.mostrar('Mery · O Cânone', 'Mery: O Cânone ensina que o Retorno foi um castigo. É assim que os sacerdotes explicam a queda da Era da Ciência.', [
            ['Seguir viagem', () => this.scene.start('narrativa', { transicao: true })],
          ]);
        }],
      ]);
    }
  };
}
