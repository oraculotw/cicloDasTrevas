export const SOLUCAO_WARDS_ANOCH = [0, 1, 2];

export function avaliarWardsAnoch(escolhas, solucao = SOLUCAO_WARDS_ANOCH) {
  const corretos = solucao.map((esperado, indice) => escolhas[indice] === esperado);
  const preenchidos = escolhas.filter((escolha) => Number.isInteger(escolha) && escolha >= 0).length;
  return {
    corretos,
    preenchidos,
    completo: corretos.length === solucao.length && corretos.every(Boolean),
  };
}
