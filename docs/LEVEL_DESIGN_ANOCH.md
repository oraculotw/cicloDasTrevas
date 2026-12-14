# Área explorável — Estrada do Crepúsculo rumo a Anoch

**Estado:** trecho jogável implementado da estrada à descoberta da Lança de Kaji; o retorno noturno e a emboscada após a ponte aguardam revisão manual.

## Objetivo do trecho

Dar continuidade ao arco depois da defesa do portão de Krasia, da missão no deserto e da negociação com Abban pelo mapa. Arlen percorre a estrada ao crepúsculo, observa o monólito, interpreta os selos do portão como adaptação de gameplay, desce à tumba e encontra a Lança de Kaji. Nesta etapa ele ainda tem cabelo e não possui guardas de combate tatuadas no corpo. A cronologia de fãs diverge entre 328 e 332 A.R.; o jogo não fixa a idade exata até conferirmos as edições dos livros.

## Composição do mapa

- **Rota principal:** começa no sudoeste e conduz ao nordeste, com as ruínas visíveis como destino.
- **Desvio do aqueduto:** trilha em laço com pilares quebrados e uma inscrição gravada em um monólito. Não há marcador de missão sobre a descoberta.
- **Ravina e ponte:** o corte no terreno interrompe a estrada; a colisão bloqueia o cânion e libera um corredor amplo alinhado à diagonal do tabuleiro e às entradas da ponte.
- **Acampamento:** abrigo visual com fogo e bancada. O fogo não é apresentado como proteção contra Terraítas.
- **Ruínas de Anoch:** silhueta monumental, três selos rúnicos e descida para a tumba de Kaji após abrir o mecanismo.
- **Tumba de Kaji:** câmara subterrânea própria, com wards usadas como referência gráfica; depois de descobrir o sarcófago, Arlen passa alguns segundos examinando as proteções. A demora deixa a noite cair; ele então recolhe a lança e retorna ao exterior.

O mapa é maior que a câmera, usa acompanhamento do personagem e mantém a área navegável dentro dos limites desenhados. As dimensões atuais servem ao protótipo e não definem o tamanho final das regiões.

## Interações do protótipo

- **E ou clique:** observar a inscrição ou examinar o portão quando Arlen estiver próximo.
- **J:** abrir o diário. A inscrição descoberta fica registrada como observação ainda não compreendida.
- **WASD / setas:** mover Arlen.
- **Esc:** voltar ao menu; no diário, fecha a página.

A ordem dos três glifos (Forbiddance, Defense Key e Silence) e o uso deles no mecanismo são uma solução de puzzle criada para o jogo, não uma afirmação sobre a lore dos livros. Com o mapa e a inscrição registrados, Arlen abre uma tela de encaixe: setas esquerda/direita selecionam um disco, cima/baixo percorrem as wards e Enter verifica. J abre o diário e P o mapa diretamente do puzzle; ao retornar, as escolhas são preservadas. Esc volta ao jogo. O painel destaca cada disco correto; combinações incompletas ou incorretas podem ser ajustadas sem reiniciar. Ao acertar a sequência, o painel desaparece em fade; o cenário reaparece e duas folhas de pedra se abrem para fora antes de a descida ficar disponível. O protótipo não desbloqueia uma runa nem define um efeito para ela. O suporte a gamepad permanece pendente de uma etapa própria.

## Renderização e progressão até a tumba

O mapa usa um cenário ilustrado em perspectiva elevada, com a estrada, o acampamento, o monólito, a ponte, o aqueduto e o portão alinhados às coordenadas atuais do nível. A colisão, a câmera, o diário e a interação no portão permanecem controlados pelo código do jogo. Arlen aparece como um mensageiro adulto jovem, com cabelo e equipamento de viagem, sem tatuagens de combate. A idade exata permanece em aberto devido à divergência das cronologias de fãs.

- Fundo integrado: [anoch-ruinas.png](../web/imagens/anoch-ruinas.png).
- Sprite integrado: [arlen-anoch.png](../web/imagens/arlen-anoch.png).
- A transformação visual em **O Protegido** acontece somente depois da conclusão do arco de Anoch.
- O mapa de Abban abre a orientação da rota e permite interpretar os selos; o monólito precisa ser observado antes da sequência.
- O puzzle do portão permite encaixar as três wards e valida a ordem indicada pelo mapa. Cada acerto recebe feedback visual; ao alinhar as três, a entrada leva à câmara subterrânea.
- Na tumba, a primeira interação identifica Kaji e revela a lança. Na segunda, Arlen observa as proteções durante 6,2 segundos; o escurecimento visual indica a passagem do tempo. Ele recolhe a lança e emerge à noite.
- No retorno, o jogo aplica iluminação noturna ao mapa e só aciona o encontro depois que Arlen atravessa a ponte e sai pelo lado oposto. One Arm surge no exterior, longe da tumba. Essa posição respeita a regra narrativa de que os Terraítas só saem à noite.
- No confronto, WASD/setas movem Arlen; Espaço ou clique estocam com a Lança de Kaji. A vida de Arlen é 100 e a de One Arm é 200 (duas vezes a referência de 100 pontos de vida de O Protegido). A investida é telegrafada; acertar o demônio causa 25 de dano e a investida causa 20.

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
- O mapa e o diário registram a rota, a observação do monólito, as wards e a descoberta da tumba/lança.
- A observação das proteções na tumba faz a noite cair; a saída noturna e a travessia da ponte precedem o confronto jogável com One Arm.
- O confronto oferece ataque de lança, barra de vida e retorno à margem externa após a vitória; o retorno narrativo a Krasia continua em etapa posterior.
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
- `cd web && npm test` — 11 testes concluídos, incluindo quatro casos de encaixe das wards.
- `git diff --check` — sem erros de whitespace.

## Checklist manual da renderização e da nova progressão

- [ ] Entrar pela transição e conferir que Arlen aparece adulto, com cabelo e sem tatuagens de combate.
- [ ] Percorrer a trilha do acampamento até o aqueduto e confirmar que as posições visuais correspondem às interações e colisões.
- [ ] Tentar cruzar a ravina fora da ponte em ambos os lados; confirmar que Arlen não entra no leito nem atravessa o cânion.
- [x] Seguir a diagonal da ponte, passar pelo primeiro pilar e chegar à margem oposta sem ficar bloqueado; travessia confirmada pelo jogador.
- [ ] Tentar sair pelas laterais do tabuleiro; confirmar que Arlen continua restrito à ponte.
- [ ] Chegar ao portão, verificar a indicação pulsante e interagir com E/clique; confirmar que ele permanece fechado.
- [ ] Retomar o movimento e confirmar que a câmera acompanha Arlen até os limites já testados do mapa.

- [ ] Validar os três selos e a descida para a tumba em uma execução completa.
- [ ] No portão, abrir o puzzle com E/clique, selecionar wards com as setas e confirmar que a combinação incorreta dá feedback parcial sem apagar as escolhas.
- [ ] Fechar o puzzle com Esc, consultar mapa/diário, reabri-lo e concluir a sequência; confirmar que o portão abre e E inicia a tumba.
- [ ] Confirmar que Esc retorna à entrada sem conceder a lança.
- [ ] Na segunda interação do sarcófago, confirmar a pausa de observação, o escurecimento até a noite e a saída com a lança.
- [ ] Confirmar que o retorno começa no portão, com o mapa noturno, e não inicia o combate dentro da tumba.
- [ ] Atravessar a ponte e confirmar que One Arm só aparece depois que Arlen alcança a margem externa.
- [ ] Confirmar que a barra de vida de One Arm começa em 200, a de Arlen em 100, e que Espaço/clique aplica dano quando o jogador está próximo e voltado para o inimigo.
- [ ] Desviar da investida telegrafada, derrotar One Arm e confirmar o retorno à margem externa com a Lança de Kaji registrada.

## Continuação narrativa aprovada

Após a descoberta da Lança de Kaji, a campanha de Arlen segue para o confronto final com One Arm, o retorno a Krasia e a traição de Jardir. O trecho seguinte cobre a fuga do fosso, a sobrevivência no deserto, o primeiro teste de wards ofensivas nas palmas e a transformação de Arlen. Já transformado, ele resgata Leesha e Rojer na estrada e os acompanha até Cutter’s Hollow. A defesa da cidade encerra o arco de Arlen; uma cartela de Krasia introduz a etapa de Jardir criança no fluxo principal.
