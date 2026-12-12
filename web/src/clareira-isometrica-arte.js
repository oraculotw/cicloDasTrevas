export const TERRENO_CLAREIRA = { largura: 16, altura: 16 };

export const LOCAIS_CLAREIRA = {
  entrada: { x: 2, y: 12 },
  leesha: { x: 12, y: 5 },
  rojer: { x: 4, y: 11 },
  wardModelo: { x: 7, y: 9 },
  wardDanificada: { x: 9, y: 9 },
  terraita: { x: 13, y: 11 },
  enfermaria: { x: 12, y: 5 },
};

const CASAS = [
  { x: 9.3, y: 1.8, w: 3.4, h: 2.6, enfermaria: true },
  { x: 4.4, y: 3, w: 2.9, h: 2.35 },
  { x: 0.8, y: 5.3, w: 2, h: 2.3 },
];
const ARVORES = [
  [0.8, 9], [1, 3], [2, 2], [3.2, 9.2], [3.5, 1], [6, 1], [8, 1.5], [14, 2], [15, 3],
  [14.7, 6.9], [15, 8.8], [15, 12.5], [14.3, 14.3], [12.3, 15], [10, 15], [8, 14.8],
  [6.3, 15], [4.3, 15], [2.7, 14.6], [0.8, 14.7], [0.4, 11], [7, 6.2], [12.2, 13.1],
];
const CERCA = [{ x: 6, y: 9.95, w: 4.15, h: 0.17 }, { x: 11.65, y: 9.95, w: 2.9, h: 0.17 }];
const UTENSILIOS = [{ x: 10, y: 4.6, w: 0.85, h: 0.45 }, { x: 6.2, y: 5.7, w: 0.55, h: 0.33 }];
export const OBSTACULOS_CLAREIRA = [
  ...CASAS, ...CERCA, ...UTENSILIOS,
  ...ARVORES.map(([x, y]) => ({ x: x - 0.21, y: y - 0.21, w: 0.42, h: 0.42 })),
];

export function projetar(x, y) {
  return { x: 450 + (x - y) * 32, y: 80 + (x + y) * 16 };
}

function face(g, cor, pontos, alpha = 1) {
  g.fillStyle(cor, alpha).fillPoints(pontos, true);
}

function hash(x, y) {
  const valor = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return valor - Math.floor(valor);
}

function corNoturna(cor, progresso) {
  const r = (cor >> 16) & 255;
  const g = (cor >> 8) & 255;
  const b = cor & 255;
  return (Math.round(r * (1 - 0.59 * progresso)) << 16)
    | (Math.round(g * (1 - 0.43 * progresso)) << 8)
    | Math.round(b * (1 - 0.17 * progresso));
}

function superficie(g, cor, x, y, w, h, z = 0) {
  face(g, cor, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    .map(([u, v]) => {
      const p = projetar(u, v);
      return { x: p.x, y: p.y - z };
    }));
}

function caminho(x, y) {
  return Math.abs(y - (12 - x * 0.34)) < 1.15
    || (x >= 10 && x <= 12 && y >= 4 && y <= 12)
    || (y >= 5 && y <= 6 && x > 6 && x < 13);
}

function desenharChao(g, noite) {
  const barro = [0x705441, 0x7e6149, 0x765943, 0x85664c];
  const mata = [0x3d4e3c, 0x45513a, 0x384837, 0x47553c];
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const solo = caminho(x, y) ? barro : mata;
      const cor = solo[Math.floor(hash(x, y) * solo.length)];
      const escuro = Math.min(1, noite * (caminho(x, y) ? 0.66 : 1));
      superficie(g, corNoturna(cor, escuro), x, y, 1, 1);
      superficie(g, corNoturna(cor - 0x080706, escuro), x + 0.04, y + 0.73, 0.9, 0.21);
      for (let i = 0; i < 6; i++) {
        const u = hash(x + i * 31, y + 9);
        const v = hash(x + 6, y + i * 21);
        superficie(g, corNoturna(i % 3 ? cor - 0x10100a : cor + 0x0d0c06, escuro),
          x + u * 0.9, y + v * 0.91, 0.06 + u * 0.09, 0.055);
      }
      if (!caminho(x, y) && hash(y, x) > 0.53) {
        const p = projetar(x + 0.38, y + 0.58);
        g.fillStyle(corNoturna(0x657352, escuro))
          .fillRect(p.x - 3, p.y - 4, 2, 4).fillRect(p.x, p.y - 7, 2, 7).fillRect(p.x + 3, p.y - 3, 2, 3);
      }
    }
  }
}

function desenharMargem(g, noite) {
  for (let y = -4; y < 20; y += 1) {
    for (let x = -4; x < 20; x += 1) {
      if (x >= 0 && x < 16 && y >= 0 && y < 16) continue;
      const distancia = Math.max(-x, x - 15, -y, y - 15);
      const alpha = (5 - distancia) / 5;
      const tom = hash(x, y) > 0.45 ? 0x263935 : 0x2c3b34;
      const p = projetar(x, y);
      face(g, corNoturna(tom, 0.28 + noite * 0.72), [
        p, projetar(x + 1, y), projetar(x + 1, y + 1), projetar(x, y + 1),
      ], alpha);
      if (hash(y, x) > 0.7) {
        const broto = projetar(x + 0.5, y + 0.4);
        g.fillStyle(corNoturna(0x41584b, noite), alpha * 0.8)
          .fillRect(broto.x, broto.y - 7, 2, 7).fillRect(broto.x + 4, broto.y - 4, 2, 4);
      }
    }
  }
}

function desenharCasa(g, { x, y, w, h, enfermaria }, noite) {
  const c = (cor) => corNoturna(cor, noite * 0.8);
  const p = (u, v, z = 0) => {
    const ponto = projetar(x + u, y + v);
    return { x: ponto.x, y: ponto.y - z };
  };
  const altura = enfermaria ? 50 : 39;
  const cumeeira = altura + (enfermaria ? 34 : 28);
  superficie(g, c(0x26332c), x - 0.05, y - 0.04, w + 0.48, h + 0.56);
  face(g, c(0x4a3329), [p(w, 0), p(w, h), p(w, h, altura), p(w, 0, altura)]);
  face(g, c(0x74503b), [p(0, h), p(w, h), p(w, h, altura), p(0, h, altura)]);
  for (let z = 5; z < altura; z += 6) {
    g.lineStyle(2, c(0x412f29)).lineBetween(p(0, h, z).x, p(0, h, z).y, p(w, h, z).x, p(w, h, z).y);
    g.lineBetween(p(w, 0, z).x, p(w, 0, z).y, p(w, h, z).x, p(w, h, z).y);
  }
  const porta = w * 0.69;
  face(g, c(0x241d20), [p(porta, h), p(porta + 0.55, h), p(porta + 0.55, h, 33), p(porta, h, 33)]);
  const janela = p(w * 0.29, h + 0.02, 24);
  g.fillStyle(c(0x35251e)).fillRect(janela.x - 13, janela.y - 9, 25, 18);
  g.fillStyle(0xe6ae68, 0.66 + noite * 0.3)
    .fillRect(janela.x - 10, janela.y - 6, 7, 12).fillRect(janela.x + 2, janela.y - 6, 7, 12);
  if (enfermaria) {
    const placa = p(porta + 0.26, h, 40);
    g.fillStyle(0xc49b60).fillRect(placa.x - 15, placa.y - 5, 29, 10);
    g.fillStyle(0x567b58).fillRect(placa.x - 1, placa.y - 3, 2, 7)
      .fillRect(placa.x - 6, placa.y - 2, 5, 3).fillRect(placa.x + 1, placa.y - 3, 5, 3);
  }
  const meio = h / 2;
  face(g, c(0x7e4935), [p(-0.2, -0.22, altura), p(w + 0.22, -0.22, altura), p(w + 0.22, meio, cumeeira), p(-0.2, meio, cumeeira)]);
  face(g, c(0x9b6242), [p(-0.2, meio, cumeeira), p(w + 0.22, meio, cumeeira), p(w + 0.22, h + 0.24, altura), p(-0.2, h + 0.24, altura)]);
  face(g, c(0x4d3732), [p(w + 0.22, -0.22, altura), p(w + 0.22, meio, cumeeira), p(w + 0.22, h + 0.24, altura)]);
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const inicio = p(-0.19, meio + (h + 0.24 - meio) * t, cumeeira + (altura - cumeeira) * t);
    const fim = p(w + 0.22, meio + (h + 0.24 - meio) * t, cumeeira + (altura - cumeeira) * t);
    g.lineStyle(2, c(i % 2 ? 0x70452f : 0xb8734c)).lineBetween(inicio.x, inicio.y, fim.x, fim.y);
  }
}

function desenharArvore(g, x, y, noite) {
  const p = projetar(x, y);
  const escala = 0.74 + hash(x, y) * 0.48;
  const c = (cor) => corNoturna(cor, noite);
  g.fillStyle(0x17251f, 0.57).fillEllipse(p.x + 11, p.y + 2, 50 * escala, 15 * escala);
  g.fillStyle(c(0x644632)).fillRect(p.x - 5, p.y - 45 * escala, 11, 45 * escala);
  g.fillStyle(c(0x9a6745)).fillRect(p.x - 4, p.y - 30 * escala, 3, 25 * escala);
  for (let i = 0; i < 17; i++) {
    const angulo = i * 2.4;
    const raio = Math.sqrt(i / 17) * 24 * escala;
    const u = Math.round(p.x + Math.cos(angulo) * raio);
    const v = Math.round(p.y - 60 * escala + Math.sin(angulo) * raio * 0.86);
    const folhas = [0x283c32, 0x3b5036, 0x4e6240, 0x566846];
    g.fillStyle(c(folhas[i % folhas.length])).fillRect(u - 13 * escala, v - 12 * escala, 27 * escala, 23 * escala);
    g.fillStyle(c(0x667751)).fillRect(u - 8 * escala, v - 11 * escala, 9 * escala, 3);
  }
}

function desenharCerca(g, trecho, noite) {
  const c = (cor) => corNoturna(cor, noite);
  const n = Math.ceil(trecho.w / 0.56);
  const pontos = Array.from({ length: n + 1 }, (_, i) => projetar(trecho.x + i * trecho.w / n, trecho.y));
  for (let i = 1; i <= n; i++) {
    const a = pontos[i - 1];
    const b = pontos[i];
    g.lineStyle(5, c(0x654834)).lineBetween(a.x, a.y - 7, b.x, b.y - 7);
    g.lineStyle(4, c(i % 3 === 0 ? 0xa88155 : 0x886345)).lineBetween(a.x, a.y - 17, b.x, b.y - 18);
  }
  pontos.forEach((p) => {
    g.fillStyle(c(0x51392b)).fillRect(p.x - 3, p.y - 24, 7, 25);
    g.fillStyle(c(0xb78a59)).fillRect(p.x - 2, p.y - 24, 3, 22);
  });
}

function desenharSuprimentos(g, objeto, indice, noite) {
  const { x, y } = projetar(objeto.x + objeto.w, objeto.y + objeto.h);
  const c = (cor) => corNoturna(cor, noite);
  g.fillStyle(0x192921, 0.6).fillEllipse(x, y, 37, 9);
  if (indice === 0) {
    g.fillStyle(c(0x654230)).fillRect(x - 20, y - 13, 37, 13);
    g.fillStyle(c(0xb28757)).fillRect(x - 21, y - 15, 39, 4);
    g.fillStyle(c(0x737c58)).fillRect(x - 16, y - 22, 11, 9).fillRect(x - 2, y - 19, 13, 5);
    g.fillStyle(c(0x93a470)).fillRect(x - 13, y - 26, 3, 7).fillRect(x + 2, y - 23, 10, 3);
    g.fillStyle(c(0x9a583b)).fillEllipse(x + 11, y - 12, 10, 14);
  } else {
    for (let i = 0; i < 8; i++) {
      const u = x - 17 + i % 4 * 7;
      const v = y - 4 - Math.floor(i / 4) * 6;
      g.fillStyle(c(0x805538)).fillRect(u, v - 2, 12, 5);
      g.fillStyle(c(0xc89b63)).fillRect(u + 8, v - 2, 5, 5);
    }
  }
}

export function criarCenario(cena) {
  const objetos = [];
  const elementos = [];
  const registrar = (depth, desenhar) => {
    const grafico = cena.add.graphics().setDepth(depth);
    objetos.push(grafico);
    elementos.push((noite) => {
      grafico.clear();
      desenhar(grafico, noite);
    });
  };
  const molde = cena.make.graphics({ add: false });
  const criarPiso = (noite, depth) => {
    molde.clear();
    desenharMargem(molde, noite);
    desenharChao(molde, noite);
    return cena.add.renderTexture(-320, -50, 1540, 772).setOrigin(0).setDepth(depth)
      .draw(molde, 320, 50);
  };
  const pisoDia = criarPiso(0, -20);
  const pisoNoite = criarPiso(1, -19);
  objetos.push(pisoDia, pisoNoite);
  molde.destroy();
  registrar(0, (g, noite) => {
    for (const [x, y] of [[12, 5], [9, 9], [7, 9], [4, 11]]) {
      const p = projetar(x, y);
      for (let i = 4; i > 0; i--) {
        g.fillStyle(x === 12 || x === 4 ? 0xffc384 : 0x6adad1, (0.016 + noite * 0.011) * (5 - i))
          .fillEllipse(p.x, p.y + 4, i * 34, i * 15);
      }
    }
  });
  CASAS.forEach((casa) => registrar(projetar(casa.x + casa.w, casa.y + casa.h).y, (g, noite) => desenharCasa(g, casa, noite)));
  ARVORES.forEach(([x, y]) => registrar(projetar(x, y).y, (g, noite) => desenharArvore(g, x, y, noite)));
  CERCA.forEach((trecho) => {
    const n = Math.ceil(trecho.w / 0.56);
    for (let i = 0; i < n; i++) {
      const w = trecho.w / n;
      const segmento = { ...trecho, x: trecho.x + w * i, w };
      registrar(projetar(segmento.x + w, segmento.y).y, (g, noite) => desenharCerca(g, segmento, noite));
    }
  });
  UTENSILIOS.forEach((objeto, indice) => registrar(projetar(objeto.x + objeto.w, objeto.y + objeto.h).y,
    (g, noite) => desenharSuprimentos(g, objeto, indice, noite)));

  let faixaAnterior = -1;
  const iluminar = (progresso) => {
    const faixa = Math.round(Math.min(1, Math.max(0, progresso)) * 12);
    if (faixa === faixaAnterior) return;
    faixaAnterior = faixa;
    pisoNoite.setAlpha(faixa / 12);
    elementos.forEach((desenhar) => desenhar(faixa / 12));
  };
  iluminar(0);
  return {
    objetos,
    iluminar,
    bloqueado: (x, y) => x < 0.35 || y < 0.35 || x >= 15.65 || y >= 15.65
      || OBSTACULOS_CLAREIRA.some((r) => x > r.x - 0.12 && x < r.x + r.w + 0.12
        && y > r.y - 0.12 && y < r.y + r.h + 0.12),
  };
}
