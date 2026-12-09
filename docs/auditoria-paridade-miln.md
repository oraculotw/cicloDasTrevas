# Auditoria de paridade — Estrada de Miln

**Escopo:** revisão estática da fase Python em `fase_aprendiz.py` e da implementação web em `web/src/regras/aprendiz.js` e `web/src/jogo.js`.

**Limite desta revisão:** comparação do código e dos testes existentes. Não executei o jogo nem os testes; os resultados abaixo não substituem a validação manual.

## Comportamentos alinhados

| Sistema | Resultado da comparação |
| --- | --- |
| Estado inicial | Arlen começa em `(85, 340)`, Ragen em `(145, 315)`, com 100 de vida, quatro estacas e três Terraítas nas mesmas posições e velocidades. |
| Cenário e movimento | A fase usa resolução lógica de 900 × 650, os mesmos quatro obstáculos, muralhas, entrada do forte e movimento por eixo. O deslocamento diagonal e os limites da área têm valores equivalentes. |
| Ragen | Caminha para leste até `x = 760` e oscila em torno da mesma coordenada vertical. Ao chegar ao forte, ambas as versões o posicionam em `(795, 315)`. |
| Estacas | As duas versões permitem quatro usos. Cada estaca dura 660 passos de simulação, protege dentro do raio de 95 e repele Terraítas dentro do raio de 105. |
| Terraítas e dano | As velocidades iniciais, a perseguição até 270 pixels, o dano de 25 pontos e a invulnerabilidade de 60 passos correspondem. Ambas rodam a simulação em passos de 60 Hz. |
| Chegada e diálogo | Entrar na zona do forte inicia o diálogo uma única vez. As quatro falas de Ragen e sua ordem estão presentes nas duas versões. |
| Prólogo e transição | O prólogo tem três cenas e a transição tem duas cenas com textos equivalentes. As duas versões permitem pular a sequência narrativa com Esc. |

## Diferenças e decisões

| Item | Diferença | Tratamento proposto |
| --- | --- | --- |
| Reinício após derrota | O JavaScript recria o estado inicial completo, incluindo o diálogo de orientação e invulnerabilidade zerada. O Python reposiciona os personagens e repõe vida, estacas e inimigos, mas conserva o contador de invulnerabilidade e não reabre a orientação. | Tratar o reinício completo da versão web como o comportamento desejado e registrar a diferença como correção intencional da referência. Confirmar em teste manual. |
| Depois de Miln | Após as duas cenas de transição, o Python inicia a exploração do Ato II. A fatia web mostra uma tela de fim da prévia e volta à abertura. | Diferença intencional de escopo da fatia atual. A paridade da campanha só será considerada completa quando a exploração web for implementada. |
| Círculo visual das estacas | A regra de proteção é de 95 pixels nas duas versões. O círculo desenhado tem 92 pixels no Python e 95 no JavaScript. | Harmonizar o raio visual em uma etapa de apresentação; não altera a regra de proteção atual. |
| Controle por gamepad | A meta do projeto inclui gamepad, mas a fatia atual implementa teclado e interações por ponteiro. | Registrar suporte a gamepad como pendência da fatia web, sem afirmar paridade nesse aspecto. |
| Cobertura de navegador | A verificação automatizada de percurso para ao abrir o primeiro diálogo em Miln. Os testes de regra cobrem chegada, falas, dano, estacas e reinício, mas não há percurso de navegador até a tela final da prévia. | Ampliar a verificação de navegador após fechar o comportamento do reinício e da conclusão da prévia. |

## Conclusão

O núcleo da simulação da Estrada de Miln preserva os valores e o fluxo principais da referência Python. A diferença de maior impacto está no limite intencional da fatia: a versão web termina após a transição e ainda não oferece o Ato II. O reinício após derrota e o raio visual das estacas precisam de confirmação e validação manual antes de declarar a paridade dessa fase concluída.

## Checklist manual pendente

- [ ] Iniciar a prévia, atravessar a estrada e concluir as quatro falas de Ragen.
- [ ] Usar as quatro estacas e observar expiração, proteção e repulsão.
- [ ] Receber dano, perder a fase, reiniciar e conferir o diálogo e os estados restaurados.
- [ ] Completar a transição e confirmar que a tela de fim da prévia retorna à abertura.
- [ ] Repetir o percurso com um gamepad USB ou Bluetooth quando o suporte for implementado.
