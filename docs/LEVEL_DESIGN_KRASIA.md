# Krasia — o portão e o primeiro confronto com One Arm

**Estado:** protótipo jogável local em implementação; arte final e teste manual pendentes.

## Ordem do arco

1. Arlen chega a Krasia como mensageiro adulto e encontra Abban e Jardir.
2. One Arm rompe o portão. Arlen luta junto de Jardir e dos Sharum para deter a invasão.
3. O jogador planta estacas rúnicas e conduz o demônio para o alcance das guardas. A luta termina com One Arm contido ou afastado até a chegada do dia; ele escapa vivo.
4. Arlen recolhe fragmentos rúnicos dos Terraítas menores durante a missão no deserto.
5. De volta ao Bazar, entrega os fragmentos a Abban e obtém a rota de Anoch Sun.
6. Em Anoch, encontra a Lança de Kaji e enfrenta One Arm pela última vez.

O combate em Krasia é um chefe de contenção, não a morte do demônio. A luta final permanece nos arredores de Anoch, com a Lança de Kaji.

## Protótipo atual

- A arena mostra o portão de Krasia, Jardir e defensores NPCs.
- One Arm usa o sprite grande [maneta1.png](../web/imagens/maneta1.png), baseado na referência fornecida; respira em movimentos pesados, treme ao ser atingido e investe contra Arlen.
- WASD/setas movem Arlen; Espaço planta uma estaca rúnica.
- O jogador atrai One Arm às estacas. Três ativações encerram o confronto e fazem o demônio recuar.
- Após a batalha, o cenário muda para as ruínas do deserto. Arlen recolhe três fragmentos e retorna a Krasia; a conversa com Abban troca os fragmentos pelo mapa de Anoch e libera a área já implementada.
- One Arm causa dano de contato; R reinicia o confronto após derrota.

## Checklist manual

- [ ] A partir da conclusão do prólogo, entrar em Krasia e reconhecer Jardir e os defensores.
- [ ] Atrair One Arm para três estacas e confirmar que o combate termina sem matá-lo.
- [ ] Encostar em One Arm e confirmar o dano; reiniciar com R após a derrota.
- [ ] Recolher os três fragmentos e confirmar que o objetivo de retorno a Abban aparece.
- [ ] Interagir com Abban sem fragmentos e confirmar a resposta de requisito.
- [ ] Entregar os fragmentos a Abban e confirmar a liberação do mapa/entrada em Anoch.
- [ ] Conferir que a movimentação e a animação de Arlen funcionam na arena.
