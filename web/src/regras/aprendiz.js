const retangulo = (x, y, w, h) => ({ x, y, w, h });

export const LARGURA = 900;
export const ALTURA = 650;
export const RAIO_PROTECAO = 95;
export const RAIO_REPELAO = 105;
export const DURACAO_ESTACA = 660;

export const OBSTACULOS = [
  retangulo(240, 170, 75, 55),
  retangulo(390, 440, 85, 60),
  retangulo(520, 195, 70, 55),
  retangulo(615, 425, 80, 60),
];
export const MURALHAS = [
  retangulo(735, 70, 165, 195),
  retangulo(735, 415, 165, 235),
];
export const ZONA_FORTE = retangulo(745, 265, 145, 150);

const paredes = [...OBSTACULOS, ...MURALHAS];
const orientacao = {
  titulo: 'RAGEN (MENSAGEIRO)',
  texto: 'A noite está caindo na estrada para Forte Miln! Siga-me para o leste [WASD/Setas]. Se um demônio se aproximar, aperte [ESPAÇO] para cravar uma Estaca Rúnica no chão!',
};

const falasMiln = [
  {
    titulo: 'RAGEN (MENSAGEIRO)',
    texto: 'Bom trabalho na estrada, garoto! Poucos aprendizes mantêm a calma quando a névoa sobe e as estacas rúnicas começam a estalar.',
  },
  {
    titulo: 'RAGEN — A PRIMEIRA GUERRA',
    texto: 'Escute bem a história de Thesa: há três mil anos, a humanidade não se escondia atrás de muros. Guerreiros liderados por Kaji lutavam de igual para igual contra o Núcleo.',
  },
  {
    titulo: 'RAGEN — AS GUARDAS PERDIDAS',
    texto: 'Naquele tempo, existiam runas de combate capazes de ferir e destruir os Terraítas. Mas com os séculos de medo, os segredos foram esquecidos — sobraram apenas as guardas de defesa.',
  },
  {
    titulo: 'RAGEN — O CAMINHO DE ARLEN',
    texto: 'Aqui nos arquivos do Forte Miln estão os mapas antigos do deserto de Krasia e das Ruínas de Anoch. Estude-os bem, Arlen... pois algo me diz que você não nasceu para apenas fugir da noite.',
  },
];

export function criarAprendiz() {
  return {
    arlen: retangulo(85, 340, 34, 42),
    ragen: retangulo(145, 315, 36, 44),
    demonios: [
      { ...retangulo(340, 120, 40, 40), vel: 1.65 },
      { ...retangulo(495, 535, 40, 40), vel: 1.75 },
      { ...retangulo(645, 125, 40, 40), vel: 1.85 },
    ],
    estacas: [],
    estoque: 4,
    vida: 100,
    invulneravel: 0,
    tick: 0,
    dialogo: orientacao,
    indiceFala: 0,
    chegou: false,
    concluiu: false,
    protegido: false,
    evento: null,
  };
}

function centro({ x, y, w, h }) {
  return { x: x + w / 2, y: y + h / 2 };
}

function distancia(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function sobrepoe(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function moverArlen(arlen, dx, dy) {
  const velocidade = dx && dy ? 3.4 * 0.7071 : 3.4;
  const corpo = { ...arlen };
  corpo.x = Math.max(10, Math.min(LARGURA - 10 - corpo.w, corpo.x + Math.trunc(dx * velocidade)));
  for (const parede of paredes) {
    if (dx && sobrepoe(corpo, parede)) {
      corpo.x = dx > 0 ? parede.x - corpo.w : parede.x + parede.w;
    }
  }

  corpo.y = Math.max(70, Math.min(ALTURA - 10 - corpo.h, corpo.y + Math.trunc(dy * velocidade)));
  for (const parede of paredes) {
    if (dy && sobrepoe(corpo, parede)) {
      corpo.y = dy > 0 ? parede.y - corpo.h : parede.y + parede.h;
    }
  }
  return corpo;
}

function moverRagen(ragen, tick) {
  if (ragen.x >= 760) return ragen;
  const alvoY = 330 + Math.trunc(Math.sin(tick * 0.03) * 18);
  return { ...ragen, x: ragen.x + 1, y: ragen.y + Math.sign(alvoY - ragen.y) };
}

function moverDemonio(demonio, centroArlen, estacas, podePerseguir) {
  const origem = centro(demonio);
  const estaca = estacas.find((ponto) => distancia(origem, ponto) < RAIO_REPELAO);
  let direcao;
  let velocidade;

  if (estaca) {
    direcao = Math.atan2(origem.y - estaca.y, origem.x - estaca.x);
    velocidade = 3;
  } else if (podePerseguir && distancia(origem, centroArlen) < 270) {
    direcao = Math.atan2(centroArlen.y - origem.y, centroArlen.x - origem.x);
    velocidade = demonio.vel;
  } else {
    return demonio;
  }

  return {
    ...demonio,
    x: demonio.x + Math.trunc(Math.cos(direcao) * velocidade),
    y: demonio.y + Math.trunc(Math.sin(direcao) * velocidade),
  };
}

export function passoAprendiz(estado, entrada = {}) {
  if (estado.concluiu) return { ...estado, evento: null };
  const proximo = { ...estado, tick: estado.tick + 1, evento: null };

  if (estado.vida <= 0) {
    return entrada.reiniciar ? { ...criarAprendiz(), evento: 'reinicio' } : proximo;
  }

  if (estado.dialogo) {
    if (!entrada.avancar && !entrada.interagir && !entrada.plantar) return proximo;
    if (estado.chegou) {
      proximo.indiceFala += 1;
      proximo.dialogo = falasMiln[proximo.indiceFala] ?? null;
      proximo.concluiu = proximo.dialogo === null;
      proximo.evento = proximo.concluiu ? 'reliquia' : 'dialogo';
      return proximo;
    }
    proximo.dialogo = null;
    proximo.evento = 'dialogo';
  } else if (entrada.plantar) {
    proximo.evento = 'sem-estacas';
    if (estado.estoque > 0) {
      proximo.estoque -= 1;
      proximo.estacas = [...estado.estacas, { ...centro(estado.arlen), tempo: DURACAO_ESTACA }];
      proximo.evento = 'runa';
    }
  } else if (entrada.interagir && distancia(centro(estado.arlen), centro(estado.ragen)) < 85) {
    proximo.dialogo = orientacao;
    proximo.evento = 'dialogo';
    return proximo;
  }

  proximo.invulneravel = Math.max(0, estado.invulneravel - 1);
  proximo.arlen = moverArlen(estado.arlen, entrada.dx ?? 0, entrada.dy ?? 0);
  proximo.ragen = moverRagen(estado.ragen, proximo.tick);
  const noForte = sobrepoe(proximo.arlen, ZONA_FORTE);

  if (noForte && !estado.chegou) {
    proximo.chegou = true;
    proximo.ragen = retangulo(795, 315, 36, 44);
    proximo.dialogo = falasMiln[0];
    proximo.evento = 'nucleo';
  }

  proximo.estacas = proximo.estacas
    .filter(({ tempo }) => tempo > 1)
    .map((estaca) => ({ ...estaca, tempo: estaca.tempo - 1 }));

  const centroArlen = centro(proximo.arlen);
  proximo.protegido = noForte || proximo.estacas.some((ponto) => distancia(centroArlen, ponto) < RAIO_PROTECAO);
  proximo.demonios = estado.demonios.map((demonio) =>
    moverDemonio(demonio, centroArlen, proximo.estacas, !proximo.protegido && !proximo.chegou)
  );

  if (!proximo.protegido && proximo.invulneravel === 0 &&
      proximo.demonios.some((demonio) => sobrepoe(demonio, proximo.arlen))) {
    proximo.vida = Math.max(0, estado.vida - 25);
    proximo.invulneravel = 60;
    proximo.evento = 'dano';
  }

  return proximo;
}
