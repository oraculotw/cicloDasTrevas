# Animação inicial de Arlen

## Escopo

O spritesheet é usado na caminhada de Arlen pela estrada de Miln (Ato I) e pela área explorável de Anoch (Ato II). A arte mantém o personagem adulto jovem, de manto azul e equipamento de viagem, conforme a referência de [arlen-estrada.png](../web/imagens/arlen-estrada.png).

O arquivo [arlen-estrada-spritesheet.png](../web/imagens/arlen-estrada-spritesheet.png) usa células transparentes de 320 × 320 pixels. As quatro primeiras linhas contêm ciclos de caminhada; a quinta contém poses paradas, com os pés alinhados à mesma base.

| Linha | Direção | Quadros |
| --- | --- | --- |
| 1 | Baixo, de frente | 0–3 |
| 2 | Esquerda | 4–7 |
| 3 | Direita | 8–11 |
| 4 | Cima, de costas | 12–15 |
| 5 | Poses paradas | 16–19, na mesma ordem das direções |

## Comportamento

- A animação de caminhada toca a 10 quadros por segundo, enquanto a lógica de movimento continua no passo fixo do jogo.
- A direção acompanha o deslocamento efetivo de Arlen, inclusive quando uma colisão bloqueia parte do movimento diagonal.
- Ao parar ou durante diálogos, Arlen conserva a última direção e usa a pose parada correspondente.
- A invulnerabilidade temporária mantém o efeito de piscar já usado no jogo.
- Em Anoch, a animação usa a mesma escala visual do Ato I e não altera limites, colisões, câmera ou interação com o portão e o monólito.

## Conferência manual pendente

- [ ] Começar no prólogo da estrada de Miln, avançar o diálogo de Ragen e caminhar para baixo, cima, esquerda e direita. Conferir orientação, ciclo dos pés e continuidade do movimento.
- [ ] Soltar as teclas em cada direção. Conferir que Arlen para com os pés plantados e continua virado para a última direção.
- [ ] Caminhar na diagonal e contra um obstáculo. Conferir que o corpo não desliza pela parede e que a orientação acompanha o deslocamento permitido.
- [ ] Plantar uma estaca durante e depois do movimento. Conferir que a mecânica funciona e que a pose volta ao estado parado corretamente.
- [ ] Avançar os diálogos de Ragen e receber um golpe de Terraíta. Conferir que o personagem fica parado no diálogo e que o piscar de invulnerabilidade continua funcional.
- [ ] Em Anoch, caminhar nas quatro direções e pela ponte. Conferir o ciclo, a orientação, a pose ao parar e a leitura do personagem sobre o cenário.
- [ ] Em Anoch, aproximar-se do monólito e do portão. Conferir que as interações continuam funcionando com o novo sprite.
