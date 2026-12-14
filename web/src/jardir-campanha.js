import * as Phaser from 'phaser/dist/phaser.esm.js';

const ASSETS = {
  crianca: new URL('../imagens/jardir-crianca-spritesheet.png', import.meta.url).href,
  bido: new URL('../imagens/jardir-bido-spritesheet.png', import.meta.url).href,
  abban: new URL('../imagens/jardir-abban-spritesheet.png', import.meta.url).href,
  kajivah: new URL('../imagens/jardir-kajivah-spritesheet.png', import.meta.url).href,
  inevera: new URL('../imagens/jardir-inevera-jovem-spritesheet.png', import.meta.url).href,
  ineveraAdulta: new URL('../imagens/jardir-inevera-adulta-spritesheet.png', import.meta.url).href,
  sharum: new URL('../imagens/jardir-sharum-spritesheet.png', import.meta.url).href,
  kai: new URL('../imagens/jardir-adulto-spritesheet.png', import.meta.url).href,
  terraita: new URL('../imagens/terraita-comum-spritesheet.png', import.meta.url).href,
  forbiddance: new URL('../imagens/wards/sprites/forbiddance-ward.png', import.meta.url).href,
  defense: new URL('../imagens/wards/sprites/defense-key-ward.png', import.meta.url).href,
  silence: new URL('../imagens/wards/sprites/silence-ward.png', import.meta.url).href,
};

const FLOOR = {
  bazaar: [0x6e5140, 0x81604a], home: [0x76543f, 0x614532],
  training: [0x604b3d, 0x725844], wall: [0x565044, 0x67604c],
  night: [0x343944, 0x414652], assembly: [0x665543, 0x76654f],
};
const DIRECOES = [
  ['baixo', 0], ['esquerda', 4], ['direita', 8], ['cima', 12],
];
const ISO = (x, y) => ({ x: 450 + (x - y) * 33, y: 285 + (x + y) * 16.5 });
const DIST = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LIMIT = (v, a, b) => Math.max(a, Math.min(b, v));

export function criarCenaJardir(Tela, { texto, titulo, painel, som }) {
  return class JardirCampanha extends Tela {
    constructor() { super('jardir'); }

    preload() {
      for (const [chave, url] of Object.entries(ASSETS)) {
        if (!this.textures.exists(`jardir-${chave}`)) {
          this.load.spritesheet(`jardir-${chave}`, url, { frameWidth: 320, frameHeight: 320 });
        }
      }
    }

    create() {
      this.rotular('Campanha de Jardir · Krasia');
      this.fase = 'abertura';
      this.falas = null;
      this.paginas = [
        ['KRASIA · 305–308 A.R.', 'Do alto do Bazar, a cidade desperta. Doze tribos ocupam bairros, tendas e pavilhões próprios.'],
        ['O PODER DAS TRIBOS', 'Os Damaji representam suas tribos no conselho do Andrah, autoridade religiosa e secular de Krasia.'],
        ['A GUERRA DA NOITE', 'O Sharum Ka comanda os guerreiros quando o sol se põe. Sharum, Dama e khaffit seguem caminhos e posições sociais distintos.'],
        ['O LUGAR DE JARDIR', 'No bairro Kaji, um menino de nove anos vive com a mãe e as irmãs. Hoje, a ordem da cidade alcançará sua casa.'],
      ];
      this.pagina = 0;
      this.tarefasCasa = new Set();
      this.barracasVistas = new Set();
      this.vistosWards = new Set();
      this.alvosTreino = new Set();
      this.dodges = 0;
      this.ataquesSharach = 0;
      this.pontosDefendidos = new Set();
      this.pontosSharik = new Set();
      this.pontosSharach = new Set();
      this.evidencia = 0;
      this.roupaJardir = 'crianca';
      this.facing = 'baixo';
      this.andando = false;
      this.jogador = { x: 5, y: 7 };
      this.inimigos = [];
      this.alvosAtivos = [];
      this.teclasMovimento = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
      this.criarAnimacoes();
      this.cenario = this.add.graphics().setDepth(0);
      this.atores = this.add.graphics().setDepth(3);
      this.efeitos = this.add.graphics().setDepth(8);
      this.sprites = {};
      for (const personagem of ['crianca', 'bido', 'abban', 'kajivah', 'inevera', 'ineveraAdulta', 'sharum', 'kai', 'terraita']) {
        const textura = `jardir-${personagem}`;
        this.sprites[personagem] = this.add.sprite(0, 0, textura, 0)
          .setOrigin(0.5, 1).setDisplaySize(personagem === 'terraita' ? 92 : 78, personagem === 'terraita' ? 94 : 88)
          .setVisible(false).setDepth(4);
      }
      this.sprites.qeran = this.add.sprite(0, 0, 'jardir-sharum', 0).setOrigin(0.5, 1)
        .setDisplaySize(88, 98).setTint(0x8d7662).setVisible(false).setDepth(4);
      this.sprites.hasik = this.add.sprite(0, 0, 'jardir-sharum', 0).setOrigin(0.5, 1)
        .setDisplaySize(80, 90).setTint(0xaaa08c).setVisible(false).setDepth(4);
      this.spriteJogador = this.add.sprite(0, 0, 'jardir-crianca', 0)
        .setOrigin(0.5, 1).setDisplaySize(78, 88).setDepth(5);
      this.wardSprites = ['forbiddance', 'defense', 'silence'].map((chave, i) =>
        this.add.image(0, 0, `jardir-${chave}`).setDisplaySize(34, 34).setVisible(false).setDepth(3.5));

      painel(this, 14, 12, 872, 64).setDepth(20);
      this.localHud = titulo(this, 30, 21, '', { fontSize: '20px' }).setDepth(21);
      this.objetivoHud = texto(this, 30, 48, '', { fontSize: '15px', color: '#f1cb87' }).setDepth(21);
      this.dialogoPainel = painel(this, 26, 513, 848, 112).setDepth(20).setVisible(false);
      this.dialogoTexto = texto(this, 45, 529, '', {
        fontSize: '16px', lineSpacing: 5, wordWrap: { width: 810 },
      }).setDepth(21).setVisible(false);
      this.prompt = texto(this, 868, 483, '', { color: '#84e8fa', fontSize: '14px' })
        .setOrigin(1, 0).setDepth(20);
      this.indicadorSom(860, 617);
      this.statusSom.setDepth(20);

      this.teclado((codigo) => this.entrada(codigo));
      this.atualizarHud();
      this.renderizar();
    }

    criarAnimacoes() {
      for (const personagem of ['crianca', 'bido', 'abban', 'kajivah', 'inevera', 'ineveraAdulta', 'sharum', 'kai']) {
        for (const [direcao, inicio] of DIRECOES) {
          const chave = `jardir-${personagem}-andar-${direcao}`;
          if (this.anims.exists(chave)) continue;
          const quadros = this.anims.generateFrameNumbers(`jardir-${personagem}`, { start: inicio, end: inicio + 3 });
          this.anims.create({ key: chave,
            frames: quadros.flatMap(q => Array.from({ length: 5 }, () => ({ ...q }))),
            frameRate: 30, repeat: -1 });
        }
        const repouso = `jardir-${personagem}-repouso`;
        if (!this.anims.exists(repouso)) {
          const quadros = this.anims.generateFrameNumbers(`jardir-${personagem}`, { start: 0, end: 1 });
          this.anims.create({ key: repouso,
            frames: quadros.flatMap(q => Array.from({ length: 15 }, () => ({ ...q }))),
            frameRate: 30, repeat: -1 });
        }
      }
      if (!this.anims.exists('jardir-terraita-avanca')) {
        const quadros = this.anims.generateFrameNumbers('jardir-terraita', { start: 4, end: 7 });
        this.anims.create({ key: 'jardir-terraita-avanca',
          frames: quadros.flatMap(q => Array.from({ length: 5 }, () => ({ ...q }))),
          frameRate: 30, repeat: -1 });
      }
      if (!this.anims.exists('jardir-terraita-repouso')) {
        const quadros = this.anims.generateFrameNumbers('jardir-terraita', { start: 0, end: 1 });
        this.anims.create({ key: 'jardir-terraita-repouso',
          frames: quadros.flatMap(q => Array.from({ length: 15 }, () => ({ ...q }))), frameRate: 30, repeat: -1 });
      }
    }

    definirFase(fase, jogador, roupa = null) {
      this.fase = fase;
      if (jogador) this.jogador = { ...jogador };
      if (roupa) this.roupaJardir = roupa;
      this.dialogo = null;
      this.aoFinal = null;
      this.atualizarHud();
      this.renderizar();
    }

    falar(linhas, aoFinal = null) {
      this.dialogo = linhas;
      this.indiceFala = 0;
      this.aoFinal = aoFinal;
      this.dialogoPainel.setVisible(true);
      this.dialogoTexto.setVisible(true).setText(linhas[0]);
      this.prompt.setText('Enter / E / Espaço · Continuar');
    }

    proximaFala() {
      this.indiceFala += 1;
      if (this.indiceFala < this.dialogo.length) {
        this.dialogoTexto.setText(this.dialogo[this.indiceFala]);
        return;
      }
      const aoFinal = this.aoFinal;
      this.dialogo = null;
      this.aoFinal = null;
      this.dialogoPainel.setVisible(false);
      this.dialogoTexto.setVisible(false);
      if (aoFinal) aoFinal();
      this.atualizarHud();
    }

    entrada(codigo) {
      if (codigo === 'Escape') { this.scene.start('menu'); return; }
      if (this.dialogo) {
        if (['Enter', 'Space', 'KeyE'].includes(codigo)) this.proximaFala();
        return;
      }
      if (this.fase === 'abertura') {
        if (['Enter', 'Space', 'KeyE'].includes(codigo)) {
          this.pagina += 1;
          if (this.pagina >= this.paginas.length) {
            this.definirFase('casa', { x: 5, y: 7 }, 'crianca');
            this.falar(['Kajivah: “Jardir, acorde. Ajude-me antes de sair.”',
              'As tarefas desta manhã são adaptações do jogo; a família, a pobreza e a convocação aos nove anos seguem a lore.']);
          } else this.renderizar();
        }
        return;
      }
      if (this.fase === 'passagem' && ['Enter', 'Space', 'KeyE'].includes(codigo)) {
        this.definirFase('muralha', { x: 1.5, y: 7 }, 'sharum');
        this.falar(['A infância dá lugar aos anos de formação. À noite, os Sharum defendem as muralhas contra os Terraítas.',
          'Use a lança para afastar as criaturas e organize os três setores da defesa.']);
        return;
      }
      if (codigo === 'KeyE' || codigo === 'Enter') this.interagir();
      else if (codigo === 'Space') this.atacar();
      else if (codigo === 'ShiftLeft' || codigo === 'ShiftRight') this.esquivar();
      else if (['ArrowLeft', 'KeyA'].includes(codigo) && this.fase === 'assembleia') this.evidencia = (this.evidencia + 2) % 3;
      else if (['ArrowRight', 'KeyD'].includes(codigo) && this.fase === 'assembleia') this.evidencia = (this.evidencia + 1) % 3;
      else if (codigo === 'Digit1' && this.fase === 'assembleia') this.evidencia = 0;
      else if (codigo === 'Digit2' && this.fase === 'assembleia') this.evidencia = 1;
      else if (codigo === 'Digit3' && this.fase === 'assembleia') this.evidencia = 2;
    }

    alvoPerto(alvo, alcance = 1.15) { return DIST(this.jogador, alvo) < alcance; }

    interagir() {
      const p = this.jogador;
      if (this.fase === 'casa') {
        const tarefas = [
          { id: 'agua', pos: { x: 2.5, y: 5 }, fala: 'Jardir enche a bilha no poço seco e aproveita a água guardada em casa.' },
          { id: 'cesto', pos: { x: 7, y: 6 }, fala: 'Jardir separa a porção de grãos para Kajivah preparar a refeição.' },
          { id: 'tecido', pos: { x: 8.5, y: 3.5 }, fala: 'Jardir dobra as roupas das irmãs e deixa o pequeno cômodo em ordem.' },
        ];
        const tarefa = tarefas.find(t => !this.tarefasCasa.has(t.id) && this.alvoPerto(t.pos));
        if (tarefa) {
          this.tarefasCasa.add(tarefa.id);
          som(this, 'dialogo');
          this.falar([tarefa.fala, `Tarefas de casa ${this.tarefasCasa.size}/3.`]);
        } else if (this.tarefasCasa.size === 3 && this.alvoPerto({ x: 5, y: 2.5 })) {
          this.falar(['Kajivah agradece a ajuda. “Vá ao mercado buscar nossa porção. Volte antes que o sol fique alto.”'],
            () => this.definirFase('mercado', { x: 1.2, y: 7.4 }, 'crianca'));
        }
      } else if (this.fase === 'mercado') {
        const fila = { x: 6, y: 5.4 };
        if (!this.filaResolvida && this.alvoPerto(fila)) {
          this.filaResolvida = true;
          this.falar(['Jardir conta as moedas que não tem e procura uma abertura na fila.',
            'A postura firme que ele escolhe aqui será lembrada no treino. Ele consegue a ração para a família, sem deixar de notar quem passa à frente.']);
        } else if (this.filaResolvida && this.alvoPerto({ x: 1.2, y: 7.4 })) {
          this.definirFase('convocacao', { x: 5, y: 6.8 }, 'crianca');
          this.falar(['Ao voltar para casa, Jardir encontra os drillmasters Qeran e Kaval à porta.',
            'Qeran: “Ahmann, filho de Hoshkamin, você virá ao Kaji’sharaj para encontrar seu Hannu Pash.”',
            'A convocação é uma ordem. Kajivah e as meninas não podem recusá-la.'],
            () => this.definirFase('abban', { x: 1.3, y: 7.3 }, 'crianca'));
        }
      } else if (this.fase === 'abban') {
        const omara = { x: 6.1, y: 4.8 };
        const abban = { x: 8.1, y: 5.7 };
        if (!this.omaraAfastada && this.alvoPerto(omara)) {
          this.omaraAfastada = true;
          this.falar(['Os dal’Sharum entram na loja de Omara para levar Abban. Ela tenta impedir a partida e é empurrada.',
            'Jardir presencia a violência sem poder mudar a ordem. Omara é a mãe de Abban; Kajivah permanece em casa.']);
        } else if (this.omaraAfastada && !this.abbanTomado && this.alvoPerto(abban)) {
          this.abbanTomado = true;
          this.falar(['Jardir: “Não chore. Vamos treinar para sermos Sharum.”',
            'Abban: “Eu não quero ser guerreiro. Meu pai é comerciante.”',
            'Os meninos seguem juntos, cada um afastado de sua família por uma ordem que não escolheu.']);
        } else if (this.abbanTomado && this.alvoPerto({ x: 10.4, y: 7.8 })) {
          this.definirFase('chegada', { x: 3, y: 5.8 }, 'crianca');
          this.falar(['O Kaji’sharaj é o maior dos campos de treino tribais. Os meninos recebem bidos brancos simples; suas roupas castanhas são recolhidas.',
            'Eles ainda não são guerreiros, mas deixam de ser tratados como crianças.']);
        }
      } else if (this.fase === 'chegada' && this.alvoPerto({ x: 6, y: 5.2 })) {
        this.falar(['Jardir divide a primeira refeição com Abban. “Se ficarmos juntos, vamos aprender as regras deste lugar.”',
          'Abban entende a fila e os humores dos instrutores. Jardir se compromete a não deixá-lo para trás.',
          'O pacto nasce de uma escolha dos meninos, depois de uma partida que não escolheram.'],
          () => this.definirFase('treino', { x: 5, y: 7 }, 'bido'));
      } else if (this.fase === 'treino') {
        const qeran = { x: 10, y: 2.4 };
        if (this.alvosTreino.size === 3 && this.alvoPerto(qeran)) {
          this.definirFase('dama', { x: 5, y: 7 }, 'bido');
          this.falar(['Qeran aprova a guarda e a estocada curta. À tarde, os meninos recebem uma lição dos Dama sobre crenças, tribos e sinais.',
            'Observe as wards nas placas. Jardir aprende a reconhecê-las; não recebe magia ofensiva.']);
        } else if (this.alvosTreino.size < 3) {
          this.prompt.setText('Aproxime-se dos alvos e pressione Espaço para praticar a estocada.');
        }
      } else if (this.fase === 'dama') {
        const marcas = [{ x: 2.5, y: 3.4 }, { x: 5, y: 2.7 }, { x: 7.5, y: 3.4 }];
        const indice = marcas.findIndex((m, i) => !this.vistosWards.has(i) && this.alvoPerto(m, 1.4));
        if (indice >= 0) {
          this.vistosWards.add(indice);
          this.falar([`Jardir estuda a marca ${this.vistosWards.size}/3 e a associa à explicação do instrutor.`]);
          if (this.vistosWards.size === 3) this.aoFinal = () => {
            this.definirFase('lesao', { x: 5, y: 6.7 }, 'bido');
            this.falar(['No treino de sharusahk, Hasik ataca sem aviso e quebra o braço de Jardir.',
              'Abban o leva ao pavilhão de cura. A cena não é uma vitória nem uma escolha do jogador.'],
              () => this.definirFase('rodadaFerido', { x: 4.5, y: 7 }, 'bido'));
          };
        }
      } else if (this.fase === 'rodadaFerido') {
        if (this.dodges >= 2 && this.alvoPerto({ x: 7, y: 5.3 }, 1.4)) {
          this.falar(['Jardir se mantém em pé, recua do alcance de Hasik e usa o outro braço para terminar o exercício.',
            'Abban o conduz ao pavilhão. Durante a recuperação, Inevera — nie’dama’ting de cerca de dezesseis anos, ainda sem véu — leva aveia e conversa com ele.'],
            () => this.definirFase('pavilhao', { x: 2.2, y: 7 }, 'bido'));
        }
      } else if (this.fase === 'pavilhao') {
        if (!this.conheceuInevera && this.alvoPerto({ x: 7, y: 4.5 })) {
          this.conheceuInevera = true;
          this.falar(['Inevera entrega a tigela de aveia. “Ainda não conquistei meu véu. Por isso posso falar com você.”',
            'Jardir pergunta seu nome. “Inevera”, ela responde, e retorna ao trabalho de aprendiz.'],
            () => this.definirFase('passagem', { x: 0, y: 0 }, 'bido'));
        }
      } else if (this.fase === 'muralha') {
        const pontos = [{ x: 3, y: 5 }, { x: 6, y: 4 }, { x: 9, y: 5 }];
        const alvo = pontos.findIndex((pos, i) => !this.pontosDefendidos.has(i) && this.alvoPerto(pos, 1.4));
        if (alvo >= 0) {
          this.pontosDefendidos.add(alvo);
          this.ataquesSharach += 1;
          this.falar([`Jardir organiza a defesa do setor ${this.pontosDefendidos.size}/3 e ajuda os mais velhos a fechar a passagem.`]);
          if (this.pontosDefendidos.size === 3) this.aoFinal = () => {
            this.definirFase('sharik', { x: 5, y: 7 }, 'sharum');
            this.falar(['As cartelas avançam os anos de formação. Jardir chega ao Sharik Hora para estudar história, política e guerra.',
              'Ashan apresenta as tribos e os cargos. Marcas de tempo distinguem a vida de nie’Sharum da de kai’Sharum.']);
          };
        }
      } else if (this.fase === 'sharik') {
        const pontos = [{ x: 3, y: 4 }, { x: 6, y: 3 }, { x: 9, y: 4 }];
        const indice = pontos.findIndex((pos, i) => !this.pontosSharik.has(i) && this.alvoPerto(pos, 1.4));
        if (indice >= 0) {
          this.pontosSharik.add(indice);
          const lições = [
            'Ashan explica como as tribos se relacionam e onde a rivalidade altera decisões.',
            'Jardir compara os deveres dos Dama, dos Damaji e dos comandantes Sharum.',
            'O treino de wards pede leitura e memória. O caminho de Jardir continua militar.',
          ];
          this.falar([lições[indice]]);
          if (this.pontosSharik.size === 3) this.aoFinal = () => {
            this.definirFase('lembranca', { x: 5, y: 7 }, 'sharum');
            this.falar(['Durante o treino, Inevera observa Jardir à distância. O som da estocada se mistura ao chocalho dos dados.',
              'Ela se lembra da previsão que consultou depois de conhecê-lo criança. Os símbolos surgem por um instante, sem revelar ainda toda a leitura.',
              'Jardir não percebe que foi observado. A lembrança prepara o reencontro depois do salto temporal.'],
              () => this.definirFase('dueloHasik', { x: 4, y: 7 }, 'kai'));
          };
        }
      } else if (this.fase === 'dueloHasik') {
        if (this.dodges >= 1 && this.ataquesSharach >= 4 && this.alvoPerto({ x: 7, y: 5 }, 1.5)) {
          this.falar(['Jardir vence o treino contra Hasik sem transformar o duelo em vingança.',
            'Inevera reaparece velada. Agora explica por que consultou os dados depois do primeiro encontro.'],
            () => this.definirFase('sharach', { x: 1.5, y: 7 }, 'kai'));
        }
      } else if (this.fase === 'sharach') {
        const pontos = [{ x: 3, y: 4 }, { x: 6, y: 3 }, { x: 9, y: 4 }];
        const indice = pontos.findIndex((pos, i) => !this.pontosSharach.has(i) && this.alvoPerto(pos, 1.5));
        if (indice >= 0) {
          this.pontosSharach.add(indice);
          this.falar([[
            'Jardir reconhece a rota segura entre as muralhas e sinaliza a retirada.',
            'Ele reúne os Sharach isolados e orienta os guerreiros que fecham a passagem.',
            'O grupo recua sob pressão dos Terraítas. Jardir escolhe proteger a retirada em vez de perseguir o inimigo.',
          ][indice]]);
          if (this.pontosSharach.size === 3) this.aoFinal = () => {
            this.definirFase('assembleia', { x: 5, y: 7 }, 'kai');
            this.falar(['No Sharik Hora, Jardir defende diante do Andrah e dos Damaji a decisão de salvar os Sharach.',
              'Escolha a evidência que sustentará sua fala: 1 liderança, 2 vidas retiradas, 3 coesão entre tribos.']);
          };
        }
      } else if (this.fase === 'assembleia') {
        if (this.alvoPerto({ x: 5, y: 2.2 })) {
          const argumentos = [
            'Jardir apresenta a liderança no campo como prova de que pode comandar.',
            'Jardir destaca as vidas salvas e o dever de não abandonar uma tribo aliada.',
            'Jardir mostra que a ação aproximou tribos que a política mantinha divididas.',
          ];
          this.falar([argumentos[this.evidencia],
            'O Andrah o reconhece como Sharum Ka, Primeiro Guerreiro. A assembleia decide a ascensão; não há torneio de duelos.'],
            () => this.definirFase('lanca', { x: 5, y: 7 }, 'kai'));
        }
      } else if (this.fase === 'lanca' && this.alvoPerto({ x: 5, y: 3 })) {
        this.falar(['A história retorna ao encontro com Arlen e à Lança de Kaji, agora pela memória de Jardir.',
          'Jardir acredita que a lança confirmará a previsão. Quando decide tomá-la, rompe o pacto com o amigo e o deixa no deserto.',
          'O título de Shar’Dama’Ka virá depois, em outra proclamação.'],
          () => this.definirFase('declaracao', { x: 5, y: 7 }, 'kai'));
      } else if (this.fase === 'declaracao') {
        this.falar(['Diante de Krasia, Jardir reivindica ser o Shar’Dama’Ka. A cidade e a guerra noturna passam a ter um novo centro de poder.',
          'Fim do trecho jogável de Jardir. A campanha pode continuar para a Convergência quando as fases seguintes estiverem integradas.'],
          () => this.scene.start('menu'));
      }
      this.atualizarHud();
    }

    atacar() {
      if (this.fase === 'treino') {
        const alvos = [{ x: 3, y: 4 }, { x: 5, y: 4 }, { x: 7, y: 4 }];
        const indice = alvos.findIndex((pos, i) => !this.alvosTreino.has(i) && this.alvoPerto(pos, 1.5));
        if (indice >= 0) { this.alvosTreino.add(indice); som(this, 'dialogo'); this.atualizarHud(); }
      } else if (this.fase === 'rodadaFerido' && this.dodges >= 2 && this.alvoPerto({ x: 7, y: 5.3 }, 1.4)) {
        this.ataquesSharach = 4;
        som(this, 'dano');
        this.atualizarHud();
      } else if (this.fase === 'dueloHasik') {
        if (this.ataquesSharach < 4 && this.alvoPerto({ x: 7, y: 5 }, 1.5)) {
          this.ataquesSharach += 1;
          som(this, 'dano');
        }
      } else if (this.fase === 'muralha' || this.fase === 'sharach') {
        if (DIST(this.jogador, this.inimigo ?? { x: 11, y: 1 }) < 2.2) {
          this.ataquesSharach += 1;
          this.inimigo = { x: 11, y: 1 };
          if (this.ataquesSharach % 2 === 0) this.inimigo = null;
          som(this, 'dano');
        }
      }
      this.renderizar();
    }

    esquivar() {
      if (this.fase === 'rodadaFerido') {
        this.dodges += 1;
        this.jogador.x = LIMIT(this.jogador.x + (this.facing === 'esquerda' ? -1 : 1), 1, 10);
        som(this, 'dialogo');
      } else if (this.fase === 'dueloHasik' && this.dodges === 0) {
        this.dodges = 1;
        this.jogador.x = LIMIT(this.jogador.x + (this.facing === 'esquerda' ? -1 : 1), 1, 10);
      }
    }

    atualizarHud() {
      const infos = {
        abertura: ['Grande Bazar · Krasia', 'Cutscene · Enter/Espaço para avançar'],
        casa: ['Bairro Kaji · amanhecer', `Ajude Kajivah · tarefas ${this.tarefasCasa.size}/3`],
        mercado: ['Grande Bazar · dia', this.filaResolvida ? 'Volte para casa com a ração' : 'Encontre a fila de comida'],
        convocacao: ['Casa de Kajivah', 'A convocação dos dal’Sharum não é opcional'],
        abban: ['Grande Bazar · trajeto ao Kaji’sharaj', this.abbanTomado ? 'Siga com Abban ao Kaji’sharaj' : 'Acompanhe a convocação'],
        chegada: ['Kaji’sharaj · primeira refeição', 'Encontre Abban e divida a refeição'],
        treino: ['Kaji’sharaj · treino Sharum', `Alvos praticados ${this.alvosTreino.size}/3 · Espaço`],
        dama: ['Kaji’sharaj · lição dos Dama', `Wards observadas ${this.vistosWards.size}/3 · E`],
        lesao: ['Kaji’sharaj · sharusahk', 'Hasik fere Jardir · cena narrativa'],
        rodadaFerido: ['Treino adaptado · braço ferido', `Esquivas ${this.dodges}/2 · Shift; depois Espaço no alvo`],
        pavilhao: ['Pavilhão de cura', this.conheceuInevera ? 'Inevera ainda não usa véu' : 'Encontre a jovem nie’dama’ting'],
        passagem: ['Krasia · passagem dos anos', 'Enter/Espaço para avançar a cartela'],
        muralha: ['Muralhas de Krasia · noite', `Setores protegidos ${this.pontosDefendidos?.size ?? 0}/3`],
        sharik: ['Sharik Hora · formação', `Lições políticas e religiosas ${this.pontosSharik?.size ?? 0}/3`],
        lembranca: ['Kaji’sharaj · treino', 'Inevera recorda a previsão dos dados'],
        dueloHasik: ['Kaji’sharaj · duelo de treino', `Ações de Jardir ${this.ataquesSharach}/4 · Shift esquiva, Espaço ataca`],
        sharach: ['Labirinto · resgate dos Sharach', `Objetivos táticos ${this.pontosSharach?.size ?? 0}/3 · Espaço combate`],
        assembleia: ['Sharik Hora · assembleia', `Evidência ${this.evidencia + 1}/3 · 1/2/3 selecionar, E apresentar`],
        lanca: ['A Lança de Kaji · memória de Jardir', 'Aproxime-se da lança e pressione E'],
        declaracao: ['Krasia · Shar’Dama’Ka', 'Enter/E para encerrar o arco'],
      };
      const [local, objetivo] = infos[this.fase] ?? ['Krasia', 'Explore'];
      this.localHud?.setText(local);
      this.objetivoHud?.setText(objetivo);
      if (!this.dialogo) this.prompt?.setText(this.prompto());
    }

    prompto() {
      const textos = {
        casa: this.tarefasCasa.size < 3 ? 'WASD/Setas · mover   E · cumprir tarefa perto do marcador' : 'E · Falar com Kajivah',
        mercado: this.filaResolvida ? 'E · Retornar para casa' : 'E · Aguardar na fila',
        abban: 'E · Observar os dal’Sharum e conversar com Abban',
        chegada: 'E · Compartilhar a refeição',
        treino: 'WASD/Setas · mover   Espaço · estocada',
        dama: 'E · Observar glifos documentados',
        rodadaFerido: 'Shift · esquivar dos golpes   Espaço · acertar o alvo com o outro braço',
        pavilhao: 'E · Conversar com Inevera',
        muralha: 'E · Organizar os defensores   Espaço · afastar o Terraíta',
        sharik: 'E · Conversar/estudar nos pontos marcados',
        dueloHasik: 'Shift · esquivar   Espaço · atacar no intervalo',
        sharach: 'E · Concluir objetivos   Espaço · afastar Terraítas',
        assembleia: '1/2/3 ou ←/→ · selecionar argumento   E · apresentar',
        lanca: 'E · Relembrar a decisão sobre a lança',
        declaracao: 'Enter/E · Continuar',
      };
      return textos[this.fase] ?? 'WASD/Setas · mover   E · interagir';
    }

    update(_, delta) {
      if (this.dialogo || ['abertura', 'passagem', 'lembranca', 'lesao', 'declaracao'].includes(this.fase)) {
        this.renderizar();
        return;
      }
      const k = this.teclasMovimento;
      let dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
      let dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
      if (dx && dy) { dx *= 0.707; dy *= 0.707; }
      this.andando = Boolean(dx || dy);
      if (this.andando) {
        this.facing = Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? 'esquerda' : 'direita') : (dy < 0 ? 'cima' : 'baixo');
        const passo = 2.9 * Math.min(delta, 40) / 1000;
        this.jogador.x = LIMIT(this.jogador.x + dx * passo, 0.8, 10.3);
        this.jogador.y = LIMIT(this.jogador.y + dy * passo, 0.8, 8.4);
      }
      if (this.fase === 'rodadaFerido' && this.dodges < 2) {
        this.avisoGolpe = (this.avisoGolpe ?? 0) + delta;
        if (this.avisoGolpe > 1800) { this.avisoGolpe = 0; this.golpeAvisado = true; }
      }
      this.renderizar();
      this.atualizarHud();
    }

    mapaAtual() {
      if (['casa', 'convocacao'].includes(this.fase)) return 'home';
      if (['mercado', 'abban'].includes(this.fase) || this.fase === 'abertura') return 'bazaar';
      if (['muralha', 'sharach'].includes(this.fase)) return 'night';
      if (this.fase === 'assembleia' || this.fase === 'declaracao') return 'assembly';
      if (['sharik', 'lembranca', 'dueloHasik', 'lanca'].includes(this.fase)) return 'wall';
      return 'training';
    }

    renderizar() {
      if (!this.cenario) return;
      const tipo = this.mapaAtual();
      const [c1, c2] = FLOOR[tipo] ?? FLOOR.training;
      const g = this.cenario;
      g.clear();
      g.fillStyle(tipo === 'night' ? 0x131924 : 0x272a2b).fillRect(0, 0, 900, 650);
      for (let x = 0; x < 12; x++) for (let y = 0; y < 10; y++) {
        const p = ISO(x, y);
        const cor = (x + y) % 2 ? c1 : c2;
        g.fillStyle(cor, 0.98).fillPoints([
          { x: p.x, y: p.y - 16 }, { x: p.x + 33, y: p.y },
          { x: p.x, y: p.y + 16 }, { x: p.x - 33, y: p.y },
        ], true);
        g.lineStyle(1, 0x2a2926, 0.18).strokePoints([
          { x: p.x, y: p.y - 16 }, { x: p.x + 33, y: p.y },
          { x: p.x, y: p.y + 16 }, { x: p.x - 33, y: p.y },
        ], true);
      }
      this.atores.clear();
      this.desenharCenario(g, tipo);
      this.desenharMarcadores(g);
      this.desenharMultidao();
      this.posicionarAtores();
      this.desenharJogador();
      this.desenharEfeito();
      if (this.fase === 'abertura') this.renderizarPagina();
    }

    desenharCenario(g, tipo) {
      if (tipo === 'bazaar') {
        [[1.2, 1.4, 2.1, 1.2, 75], [5.2, 1.1, 2.2, 1.1, 64], [9, 1.5, 1.8, 1.2, 82]]
          .forEach((b, i) => this.predio(g, ...b, [0x9e613b, 0x8f583a, 0x9d7148][i]));
        for (let i = 0; i < 6; i++) this.banca(g, 2 + i * 1.55, 4.2 + (i % 2) * 1.2, i);
        this.poco(g, 10.2, 7.2);
      } else if (tipo === 'home') {
        this.predio(g, 3.2, 2.1, 4.2, 2.4, 96, 0x855a3e);
        this.poco(g, 2.3, 6.4);
        this.atores.fillStyle(0x4d342b).fillEllipse(ISO(5.5, 4.1).x, ISO(5.5, 4.1).y, 100, 25);
      } else if (tipo === 'training') {
        this.predio(g, 3.1, 1.1, 5.8, 2.3, 86, 0x76563e);
        for (let x = 1.5; x < 10; x += 1.1) this.poste(g, x, 3.5);
        if (this.fase === 'pavilhao') this.predio(g, 7.3, 2.5, 2.4, 1.8, 100, 0x716a5c);
      } else if (tipo === 'night' || tipo === 'wall') {
        for (let x = 0; x < 12; x += 1) this.muralha(g, x, 1.1);
        this.predio(g, 3.6, 2.2, 4.4, 2.4, 120, 0x71614c);
        for (let i = 0; i < 4; i++) this.tocha(g, 2 + i * 2.7, 3.8);
      } else {
        this.predio(g, 3.2, 1.6, 5.4, 2.2, 165, 0x8b6c48);
        for (let i = 0; i < 6; i++) this.coluna(g, 2.8 + i * 1.2, 4.5);
      }
    }

    predio(g, x, y, w, d, h, cor) {
      const a = ISO(x, y), b = ISO(x + w, y), c = ISO(x + w, y + d), e = ISO(x, y + d);
      const topo = [a, b, c, e];
      const base = topo.map(p => ({ x: p.x, y: p.y + h }));
      const somb = Phaser.Display.Color.ValueToColor(cor).darken(25).color;
      const face = Phaser.Display.Color.ValueToColor(cor).darken(12).color;
      g.fillStyle(somb).fillPoints([topo[1], topo[2], base[2], base[1]], true);
      g.fillStyle(face).fillPoints([topo[2], topo[3], base[3], base[2]], true);
      g.fillStyle(cor).fillPoints(topo, true);
      g.lineStyle(2, 0x30271f, 0.85).strokePoints(topo, true);
      const janela = ISO(x + w * 0.55, y + d * 0.55);
      g.fillStyle(0x291e1b, 0.9).fillRect(janela.x - 10, janela.y + h * 0.3, 17, 25);
    }

    banca(g, x, y, i) {
      const p = ISO(x, y);
      const cores = [0x9d6e43, 0x8a5542, 0xaa854f, 0x766849, 0x9a714e, 0x825540];
      this.atores.fillStyle(0x352b25).fillRect(p.x - 31, p.y - 42, 62, 14);
      this.atores.fillStyle(cores[i]).fillTriangle(p.x - 37, p.y - 42, p.x, p.y - 62, p.x + 37, p.y - 42);
      this.atores.fillStyle(0x4b3428).fillRect(p.x - 25, p.y - 26, 5, 30).fillRect(p.x + 20, p.y - 26, 5, 30);
      this.atores.fillStyle(i % 2 ? 0xc1905b : 0x9c573d).fillRect(p.x - 24, p.y - 9, 50, 6);
    }

    poco(g, x, y) {
      const p = ISO(x, y);
      g.fillStyle(0x463c33).fillEllipse(p.x, p.y, 58, 23).lineStyle(4, 0x9c805d).strokeEllipse(p.x, p.y, 58, 23);
      g.fillStyle(0x151d24).fillEllipse(p.x, p.y - 2, 31, 12);
    }

    poste(g, x, y) { const p = ISO(x, y); g.fillStyle(0x533d2f).fillRect(p.x - 4, p.y - 60, 8, 65); g.fillStyle(0x9f8056).fillRect(p.x - 10, p.y - 58, 20, 4); }
    muralha(g, x, y) { const p = ISO(x, y); g.fillStyle(0x514b41).fillRect(p.x - 21, p.y - 74, 42, 78); g.fillStyle(0x746955).fillRect(p.x - 24, p.y - 80, 48, 10); }
    coluna(g, x, y) { const p = ISO(x, y); g.fillStyle(0x5b4d3d).fillRect(p.x - 8, p.y - 102, 16, 108); g.fillStyle(0x9a815e).fillRect(p.x - 13, p.y - 105, 26, 9); }
    tocha(g, x, y) { const p = ISO(x, y); g.fillStyle(0x855a37).fillRect(p.x - 3, p.y - 48, 6, 52); g.fillStyle(0xffb24d, 0.9).fillCircle(p.x, p.y - 55, 8); g.fillStyle(0xffe091, 0.28).fillCircle(p.x, p.y - 55, 22); }

    desenharMarcadores(g) {
      const p = this.jogador;
      let marcadores = [];
      if (this.fase === 'casa') marcadores = [
        { p: { x: 2.5, y: 5 }, cor: 0x8dd5cf }, { p: { x: 7, y: 6 }, cor: 0xe1b375 }, { p: { x: 8.5, y: 3.5 }, cor: 0xe1b375 },
        ...(this.tarefasCasa.size === 3 ? [{ p: { x: 5, y: 2.5 }, cor: 0x91d6a8 }] : []),
      ];
      if (this.fase === 'mercado') marcadores = [{ p: this.filaResolvida ? { x: 1.2, y: 7.4 } : { x: 6, y: 5.4 }, cor: 0xf1c984 }];
      if (this.fase === 'abban') marcadores = [{ p: { x: 6.1, y: 4.8 }, cor: 0xe3957a }, { p: { x: 8.1, y: 5.7 }, cor: 0x9bd0c7 }, { p: { x: 10.4, y: 7.8 }, cor: 0x91d6a8 }];
      if (this.fase === 'chegada') marcadores = [{ p: { x: 6, y: 5.2 }, cor: 0xe1b375 }];
      if (this.fase === 'treino') marcadores = [{ p: { x: 3, y: 4 }, cor: 0xd3b580 }, { p: { x: 5, y: 4 }, cor: 0xd3b580 }, { p: { x: 7, y: 4 }, cor: 0xd3b580 }];
      if (this.fase === 'dama') marcadores = [{ p: { x: 2.5, y: 3.4 }, cor: 0x8edbea }, { p: { x: 5, y: 2.7 }, cor: 0x8edbea }, { p: { x: 7.5, y: 3.4 }, cor: 0x8edbea }];
      if (this.fase === 'sharik' || this.fase === 'muralha' || this.fase === 'sharach') marcadores = [{ p: { x: 3, y: 4 }, cor: 0xe5c37d }, { p: { x: 6, y: 3 }, cor: 0xe5c37d }, { p: { x: 9, y: 4 }, cor: 0xe5c37d }];
      if (this.fase === 'assembleia') marcadores = [{ p: { x: 5, y: 2.2 }, cor: 0xe6c67a }];
      if (this.fase === 'lanca') marcadores = [{ p: { x: 5, y: 3 }, cor: 0x8bd6db }];
      for (const { p: pos, cor } of marcadores) {
        const q = ISO(pos.x, pos.y);
        g.lineStyle(2, cor, 0.85).strokeEllipse(q.x, q.y, 45, 19);
        g.fillStyle(cor, 0.16).fillEllipse(q.x, q.y, 38, 15);
      }
      if (this.fase === 'dama') {
        const marcadoresW = [{ x: 2.5, y: 3.4 }, { x: 5, y: 2.7 }, { x: 7.5, y: 3.4 }];
        marcadoresW.forEach((m, i) => {
          const q = ISO(m.x, m.y);
          const sprite = this.wardSprites[i];
          sprite.setPosition(q.x, q.y - 25).setVisible(true).setAlpha(this.vistosWards.has(i) ? 1 : 0.7).setDepth(q.y);
        });
      } else this.wardSprites.forEach(s => s.setVisible(false));
      if (this.fase === 'treino') {
        [{ x: 3, y: 4 }, { x: 5, y: 4 }, { x: 7, y: 4 }].forEach((t, i) => {
          const q = ISO(t.x, t.y);
          g.fillStyle(this.alvosTreino.has(i) ? 0x66866c : 0x8f6d45).fillRect(q.x - 6, q.y - 61, 12, 58);
          g.fillStyle(0xc09a60).fillCircle(q.x, q.y - 62, 15);
        });
      }
      if (this.fase === 'rodadaFerido') {
        const q = ISO(7, 5.3);
        g.fillStyle(0x6f583d).fillRect(q.x - 6, q.y - 50, 12, 48);
        g.lineStyle(2, this.golpeAvisado ? 0xe75f4c : 0xc39a5c, 0.95).strokeCircle(q.x, q.y - 38, 20);
      }
    }

    desenharMultidao() {
      if (!['abertura', 'mercado', 'abban'].includes(this.fase)) return;
      const t = this.time.now / 500;
      const colors = [0x76533e, 0x8b704b, 0x453a34, 0x96684a, 0x675c4a];
      for (let i = 0; i < 12; i++) {
        const x = 1.3 + ((i * 17 + Math.floor(t + i)) % 94) / 10;
        const y = 3 + (i % 4) * 0.9;
        const p = ISO(x, y + Math.sin(t + i) * 0.08);
        this.atores.fillStyle(0x211d1a, 0.25).fillEllipse(p.x, p.y, 25, 8);
        this.atores.fillStyle(colors[i % colors.length]).fillEllipse(p.x, p.y - 25, 13, 26);
        this.atores.fillStyle(i % 3 === 0 ? 0x3b302b : 0xb3895d).fillCircle(p.x, p.y - 39, 7);
      }
    }

    posicionarAtores() {
      for (const s of Object.values(this.sprites)) s.setVisible(false);
      const atores = [];
      if (['casa', 'convocacao'].includes(this.fase)) atores.push(['kajivah', { x: 5, y: 2.5 }]);
      if (['abban', 'chegada'].includes(this.fase)) atores.push(['abban', this.fase === 'abban' ? { x: this.omaraAfastada ? 8.1 : 8.1, y: 5.7 } : { x: 6, y: 5.2 }]);
      if (this.fase === 'pavilhao') atores.push(['inevera', { x: 7, y: 4.5 }]);
      if (['treino', 'dama', 'lesao', 'rodadaFerido'].includes(this.fase)) atores.push(['qeran', { x: 10, y: 2.4 }], ['hasik', { x: 7, y: 5 }]);
      if (['sharik', 'lembranca', 'dueloHasik'].includes(this.fase)) atores.push(['hasik', { x: 7, y: 5 }], ['ineveraAdulta', { x: 9, y: 3 }]);
      const now = this.time.now;
      for (const [id, pos] of atores) {
        const s = this.sprites[id];
        const q = ISO(pos.x + (id === 'kajivah' ? Math.sin(now / 900) * 0.03 : 0), pos.y);
        s.setVisible(true).setPosition(q.x, q.y).setDepth(q.y);
        s.play(`jardir-${id === 'qeran' || id === 'hasik' ? 'sharum' : id}-repouso`, true);
      }
      const texture = this.roupaJardir ?? 'crianca';
      this.spriteJogador.setTexture(`jardir-${texture}`);
      const jogador = ISO(this.jogador.x, this.jogador.y);
      this.spriteJogador.setPosition(jogador.x, jogador.y).setVisible(!['abertura', 'passagem', 'lembranca', 'declaracao'].includes(this.fase)).setDepth(jogador.y + 1);
      if (this.andando) this.spriteJogador.play(`jardir-${texture}-andar-${this.facing}`, true);
      else this.spriteJogador.play(`jardir-${texture}-repouso`, true);
    }

    desenharJogador() {
      if (this.fase === 'muralha' || this.fase === 'sharach') {
        const q = ISO(10.6, 2.1);
        if (!this.sprites.terraita.visible) this.sprites.terraita.setVisible(true);
        this.sprites.terraita.setPosition(q.x, q.y).setDepth(q.y).play('jardir-terraita-avanca', true);
      } else this.sprites.terraita.setVisible(false);
    }

    desenharEfeito() {
      const e = this.efeitos;
      e.clear();
      if (this.fase === 'lembranca' && !this.dialogo) {
        e.fillStyle(0x0c1520, 0.46).fillRect(0, 0, 900, 650);
        e.lineStyle(2, 0xa8d5e9, 0.7).strokeCircle(450, 310, 76 + Math.sin(this.time.now / 120) * 3);
        for (let i = 0; i < 7; i++) {
          const a = (this.time.now / 800 + i * Math.PI * 2 / 7);
          const x = 450 + Math.cos(a) * 56, y = 310 + Math.sin(a) * 45;
          e.fillStyle(0xbce9f1, 0.75).fillPoints([{ x, y: y - 9 }, { x: x + 6, y }, { x, y: y + 9 }, { x: x - 6, y }], true);
        }
      }
    }

    renderizarPagina() {
      const [rotulo, corpo] = this.paginas[this.pagina] ?? [];
      if (!this.cartelaAbertura) {
        const overlay = this.add.graphics().setDepth(24);
        overlay.fillStyle(0x09131b, 0.66).fillRect(0, 0, 900, 650);
        overlay.fillStyle(0x080e14, 0.88).fillRect(0, 486, 900, 164);
        overlay.fillStyle(0xd5b075, 1).fillRect(42, 512, 4, 90);
        overlay.fillStyle(0x9d754c, 0.72).fillCircle(450, 215, 92);
        const tituloPagina = texto(this, 72, 511, '', { fontSize: '24px', color: '#e8c889', fontFamily: 'Georgia, serif' }).setDepth(30);
        const corpoPagina = texto(this, 72, 554, '', { fontSize: '18px', color: '#f3e8d2', wordWrap: { width: 750 }, lineSpacing: 5 }).setDepth(30);
        const avancarPagina = texto(this, 858, 614, 'Enter · Próximo', { fontSize: '14px', color: '#b4dfe7' }).setOrigin(1, 0).setDepth(30);
        const p = ISO(5.4, 5.6);
        const personagem = this.add.sprite(p.x, p.y, 'jardir-crianca', 0).setOrigin(0.5, 1).setDisplaySize(70, 80).setDepth(25);
        this.cartelaAbertura = { overlay, tituloPagina, corpoPagina, avancarPagina, personagem };
      }
      this.cartelaAbertura.tituloPagina.setText(rotulo ?? '');
      this.cartelaAbertura.corpoPagina.setText(corpo ?? '');
      this.cartelaAbertura.personagem.setFrame((this.pagina % 2) * 4);
    }
  };
}
