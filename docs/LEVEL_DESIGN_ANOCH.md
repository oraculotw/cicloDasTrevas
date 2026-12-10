# Área explorável — Estrada do Crepúsculo rumo a Anoch

**Estado:** protótipo jogável com nova renderização integrada; percurso visual ainda aguarda teste manual.

## Objetivo do trecho

Dar continuidade ao arco depois da defesa do portão de Krasia, da missão no deserto e da negociação com Abban pelo mapa. Arlen, adulto jovem e ainda mensageiro, percorre uma estrada ao crepúsculo em direção às Ruínas de Anoch. O jogador pode explorar um desvio, encontrar um marco rúnico e registrar a observação no diário antes de alcançar o portão das ruínas. Nesta etapa ele tem cabelo e não possui guardas de combate tatuadas no corpo. A cronologia de fãs diverge entre 328 e 332 A.R.; o jogo não fixa a idade exata até conferirmos as edições dos livros.

## Composição do mapa

- **Rota principal:** começa no sudoeste e conduz ao nordeste, com as ruínas visíveis como destino.
- **Desvio do aqueduto:** trilha em laço com pilares quebrados e uma inscrição gravada em um monólito. Não há marcador de missão sobre a descoberta.
- **Ravina e ponte:** o corte no terreno interrompe a estrada; a colisão bloqueia o cânion e libera um corredor amplo alinhado à diagonal do tabuleiro e às entradas da ponte.
- **Acampamento:** abrigo visual com fogo e bancada. O fogo não é apresentado como proteção contra Terraítas.
- **Ruínas de Anoch:** silhueta monumental no horizonte e portão como limite deste primeiro trecho.

O mapa é maior que a câmera, usa acompanhamento do personagem e mantém a área navegável dentro dos limites desenhados. As dimensões atuais servem ao protótipo e não definem o tamanho final das regiões.

## Interações do protótipo

- **E ou clique:** observar a inscrição ou examinar o portão quando Arlen estiver próximo.
- **J:** abrir o diário. A inscrição descoberta fica registrada como observação ainda não compreendida.
- **WASD / setas:** mover Arlen.
- **Esc:** voltar ao menu; no diário, fecha a página.

O protótipo não desbloqueia uma runa nem define um efeito para ela. Isso depende da revisão de lore e do sistema de estudo. O suporte a gamepad permanece pendente de uma etapa própria.

## Renderização até o portão

O mapa usa um cenário ilustrado em perspectiva elevada, com a estrada, o acampamento, o monólito, a ponte, o aqueduto e o portão alinhados às coordenadas atuais do nível. A colisão, a câmera, o diário e a interação no portão permanecem controlados pelo código do jogo. Arlen aparece como um mensageiro adulto, por volta dos 24 anos, com cabelo e equipamento de viagem, sem tatuagens de combate.

- Fundo integrado: [anoch-ruinas.png](../web/imagens/anoch-ruinas.png).
- Sprite integrado: [arlen-anoch.png](../web/imagens/arlen-anoch.png).
- A transformação visual em **O Protegido** acontece somente depois da conclusão do arco de Anoch.

## Referência visual

A imagem abaixo orienta composição, iluminação de crepúsculo, sensação de distância e marcos ambientais. Ela é uma referência conceitual; o cenário integrado é uma adaptação própria para o mapa jogável.

![Conceito da estrada ao crepúsculo rumo a Anoch](../generated_images/exec-8f5d1bb3-9ff6-46ff-b5e4-ed8ebcbfe68a.png)

![Renderização da rota até o portão de Anoch](../web/imagens/anoch-ruinas.png)

## Critérios de aceitação

- A conclusão da transição permite entrar na área e voltar ao menu.
- A câmera acompanha Arlen por uma área maior que a tela.
- A estrada principal, o desvio do aqueduto, o acampamento, a ponte e as ruínas se distinguem visualmente.
- A colisão bloqueia a ravina ao norte e ao sul da ponte; Arlen acompanha a diagonal da estrada pelo tabuleiro até a margem oposta.
- As bordas e as estruturas sólidas impedem que Arlen atravesse paredes ou saia do mapa.
- A inscrição não recebe marcador; aproximar-se e observá-la registra uma nota no diário.
- O portão fechado recebe um sinal visual pulsante e uma indicação de interação por E ou clique.
- O portão encerra o trecho sem fingir que a próxima área já está implementada.
- O checklist manual abaixo só será marcado após jogar o protótipo.

## Checklist de teste manual

- [ ] Na tela de conclusão da prévia, pressionar Enter e entrar em Krasia.
- [ ] Concluir a defesa do portão, a coleta dos fragmentos e a troca com Abban para liberar o mapa.
- [ ] Entrar na estrada para Anoch depois da troca do mapa.
- [x] Percorrer a área com a câmera acompanhando Arlen.
- [x] Testar bordas e colisões; foi encontrado um bypass pelo terreno marrom que levava aos fundos das ruínas.
- [x] Retestar a correção: o bypass pelo terreno marrom parou e a aproximação foi feita pela rota prevista.
- [x] Encontrar o monólito, observar a inscrição e confirmar o registro no diário.
- [ ] Fechar o diário com J ou Esc e retomar o movimento.
- [x] Seguir pela estrada diagonal, atravessar o tabuleiro e alcançar a margem oposta; o teste confirmou a passagem após ampliar 70 px o limite superior da faixa de colisão.
- [x] Alcançar a construção das Ruínas de Anoch.
- [x] Confirmar o brilho pulsante e a indicação de E/clique ainda na frente das colunas do portão.
- [x] Interagir com o portão e confirmar que permanece fechado.
- [ ] Regressão: voltar ao menu com Esc e iniciar novamente a prévia.
- [ ] Testar com gamepad quando houver um controle disponível.

## Verificação automatizada

- `cd web && npm run build` — concluído com sucesso; o Vite exibiu apenas o aviso de tamanho do bundle principal.
- `git diff --check` — sem erros de whitespace.

## Checklist manual da nova renderização

- [ ] Entrar pela transição e conferir que Arlen aparece adulto, com cabelo e sem tatuagens de combate.
- [ ] Percorrer a trilha do acampamento até o aqueduto e confirmar que as posições visuais correspondem às interações e colisões.
- [ ] Tentar cruzar a ravina fora da ponte em ambos os lados; confirmar que Arlen não entra no leito nem atravessa o cânion.
- [x] Seguir a diagonal da ponte, passar pelo primeiro pilar e chegar à margem oposta sem ficar bloqueado; travessia confirmada pelo jogador.
- [ ] Tentar sair pelas laterais do tabuleiro; confirmar que Arlen continua restrito à ponte.
- [ ] Chegar ao portão, verificar a indicação pulsante e interagir com E/clique; confirmar que ele permanece fechado.
- [ ] Retomar o movimento e confirmar que a câmera acompanha Arlen até os limites já testados do mapa.
