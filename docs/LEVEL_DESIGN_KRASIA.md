# Travessia do deserto e Krasia

**Estado:** o fluxo inclui diálogos provisórios com Abban no Bazar antes da luta e depois da missão de fragmentos; cena do portão e combate com aliados também estão implementados. A execução integral aguarda revisão manual.

## Objetivo do arco

Fazer a passagem de Arlen, mensageiro adulto, entre Miln e Krasia parecer uma jornada. O jogador deve atravessar o deserto, passar uma noite sob proteções, conhecer Abban e Jardir e só então enfrentar One Arm na defesa do portão.

## Ordem cronológica e jogável

| Etapa | Acontecimento | Função para o jogador | Lore ou adaptação |
| --- | --- | --- | --- |
| 1. Saída de Miln | Arlen retoma a estrada como mensageiro e cruza o deserto rumo a Krasia. | Caminhada explorável curta, com sinais de rota e Terraítas à distância. | As viagens de mensageiro pertencem ao intervalo entre Miln e Anoch. O trajeto exato não está fixado aqui. |
| 2. Acampamento protegido | Ao cair da noite, Arlen encontra um abrigo cujo perímetro está coberto por guardas e passa a noite. | Ponto de descanso, conversa breve ou observação das proteções; introduz que o fogo não protege sozinho. | A fogueira e a parada jogável são uma adaptação. A segurança vem das guardas que delimitam o acampamento. |
| 3. Chegada a Krasia | Arlen entra no Bazar e conhece Abban; depois segue até o Labirinto e conhece Jardir, o Primeiro Guerreiro. | Exploração curta da cidade e conversa em três falas com Abban. O jogador conduz Arlen pelo Bazar até a saída leste; um fade marca a chegada ao Labirinto, onde o jogador continua até Jardir. Após a coleta dos fragmentos, outra conversa no Bazar conclui o acordo e entrega o mapa. | A relação de Arlen com Abban e Jardir se forma durante os anos de mensageiro. A ordem precisa das conversas pode ser dramatizada pelo jogo. |
| 4. Primeiro chefe: portão de Krasia | À noite, uma cutscene mostra One Arm rompendo o portão lateral. Arlen, Jardir e os Sharum combatem juntos para conter a invasão. | Os aliados avançam com lanças, reduzem a vida do chefe e o empurram para o canto; Arlen completa a contenção com até três estacas, enquanto evita as investidas. | A entrada e a coordenação dos aliados são encenação jogável; One Arm não morre aqui. |
| 5. Missão do Bazar | Abban envia Arlen a um assentamento abandonado para recuperar artefatos. Terraítas guardam as ruínas. | Explorar, enfrentar inimigos menores e recolher fragmentos/artefatos como loot. | O loot de fragmentos é uma adaptação do jogo; as wards continuam sendo aprendidas por observação e estudo. |
| 6. Retorno e mapa | Arlen volta a Krasia, conclui o acordo com Abban e obtém a rota para Anoch Sun. | Entregar os itens, receber a pista/mapa e abrir a próxima região. | *The Great Bazaar* acompanha a participação de Abban na obtenção do mapa para Anoch. O escambo por fragmentos é uma adaptação jogável. |
| 7. Anoch | Arlen encontra a Lança de Kaji e enfrenta One Arm pela última vez. Depois retorna a Krasia e ocorre a ruptura com Jardir. | Exploração das ruínas, descoberta da lança e confronto final. | One Arm só é morto depois que Arlen encontra a lança; a traição de Jardir vem depois do retorno. |

### Cronologia que devemos preservar

- A jornada até Krasia acontece depois da formação de Arlen em Miln e durante seus anos como mensageiro.
- O jogador encontra Abban e Jardir antes da batalha de One Arm no portão. A lembrança de Jardir sobre a primeira noite de Arlen no Labirinto dá base para essa ordem; o intervalo exato entre as apresentações e a invasão não está fechado.
- A batalha em Krasia termina com contenção ou retirada de One Arm. A morte dele pertence ao arco de Anoch e requer a Lança de Kaji.
- *The Great Bazaar* situa as aventuras de mensageiro no intervalo de três anos entre Arlen deixar Miln e procurar Anoch Sun. As datas de calendário publicadas em cronologias de fãs divergem; por isso, o jogo mantém Arlen como adulto jovem e não fixa ano ou idade exata em diálogo.

## Acampamento protegido

- A fogueira serve como ponto de descanso, conversa e orientação.
- O limite seguro é formado por guardas visíveis e íntegras em postes, pedras ou marcas no solo; a chama não afasta Terraítas.
- A sequência pode ensinar observação: identificar uma guarda danificada, registrá-la no diário e decidir se o abrigo é seguro.
- Não desbloquear guardas de combate ou tatuagens permanentes nesta etapa.

## Primeiro chefe: One Arm

- **Arena:** portão e acesso ao Labirinto de Krasia, com Jardir e defensores NPCs visíveis.
- **Tamanho:** spritesheet de quatro quadros em escala aproximada de duas vezes a altura visível de Arlen.
- **Movimento:** perseguição em ângulo livre, ciclo de deslocamento, preparação telegrafada, investida, recuperação e atordoamento.
- **Objetivo:** sobreviver e ajudar a defesa. Uma cutscene quebra o portão lateral; Jardir e quatro Sharum avançam em grupo, aplicam três ataques coordenados e empurram One Arm ao canto. Três estacas de Arlen completam a contenção (vida total 6: três golpes aliados e três ativações).
- **Resultado narrativo:** os defensores sobrevivem e One Arm recua. Não mostrar morte, loot do chefe ou conclusão definitiva da rivalidade.
- **Confronto final:** reservado aos arredores de Anoch, depois da descoberta da Lança de Kaji.

## Estado do protótipo e próxima implementação

O fluxo agora começa com uma travessia explorável: Arlen parte do lado oeste, alcança um acampamento cercado por guardas visíveis, examina o perímetro e descansa até o amanhecer. A fogueira é visual e não é apresentada como fonte da proteção. Na segunda perna, seguir para leste leva ao Bazar. Abban conversa com Arlen; depois, o jogador cruza o mercado até a saída leste e controla Arlen novamente no Labirinto até chegar a Jardir. Um fade marca a troca de cenário. Depois da luta, Arlen recolhe os fragmentos no deserto e volta ao Bazar; Abban não aparece na arena nem na área de loot. A conversa de retorno conclui o acordo e libera o mapa de Anoch. No Labirinto, uma fala de Jardir precede a ruptura do portão e o início do chefe.

A batalha agora começa com uma cena curta de ruptura do portão lateral. Durante o combate, os aliados se movem, levantam as lanças e atacam em grupo; cada investida coordenada reduz a barra de vida e empurra One Arm na direção do canto. Arlen usa as estacas para completar a contenção. O assentamento com três fragmentos e o retorno a Abban seguem no fluxo; a verificação manual integral ainda está pendente.

## Checklist manual

- [x] Sair de Miln e atravessar o trecho de estrada/deserto até o acampamento.
- [x] Inspecionar as guardas do perímetro e confirmar que a fogueira não é a fonte da proteção.
- [x] Descansar e retomar a viagem na manhã seguinte.
- [ ] Chegar ao Bazar e avançar pelas falas de Abban até ele encaminhar Arlen a Jardir.
- [x] Conhecer Jardir e receber o convite para lutar no Labirinto.
- [ ] Ver a cutscene de ruptura do portão lateral e confirmar que Espaço/Enter permite avançar.
- [ ] Jogar a defesa à noite, observar Jardir e os Sharum atacando em grupo e confirmar que a barra de One Arm diminui e ele é empurrado até o canto.
- [ ] Conter One Arm com as estacas restantes sem matá-lo.
- [ ] Partir para o assentamento, derrotar Terraítas menores e recolher os itens de missão.
- [ ] Confirmar que Abban não aparece durante a luta nem na área de loot; após recolher os fragmentos, retornar ao Bazar.
- [ ] Avançar pelo diálogo de retorno com Abban, concluir o acordo e liberar a rota para Anoch.
- [ ] Confirmar que a morte de One Arm só ocorre no confronto final em Anoch.
- [ ] Conferir escala e animações do sprite, investidas, dano, três ataques aliados, estacas e recuperação após derrota.
