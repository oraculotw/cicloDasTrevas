# Roadmap

**Estado em 14/12/2026.** As prioridades abaixo incorporam o caderno de desenvolvimento de dezembro e a decisão de padronizar o jogo inteiro em 3D isométrico. As fases seguintes registram a evolução da fundação web e as dependências que continuam em aberto.

## Padrão visual e revisão das fases

Todo o jogo deve adotar apresentação 3D isométrica: câmera alta e afastada, fantasia sombria realista, ambientes detalhados, silhuetas e ações legíveis e HUD discreto. A [Clareira](../referencias-visuais/Combate%20tático%20na%20clareira%20sombria.png) define o padrão geral. [Krasia](../referencias-visuais/Combate%20de%20lança%20junto%20às%20estacas.png) orienta as estacas e o combate no Labirinto; [Anoch Sun](../referencias-visuais/Marcas%20de%20contenção%20cercam%20o%20mímico.png) orienta as wards de contenção. Usar os glifos catalogados em [WARDS_ASSETS.md](WARDS_ASSETS.md), preservando desenhos e proporções. Ao ativar uma ward, seu brilho deve destacar a proteção e iluminar o terreno próximo. Todos os personagens devem usar sprites animados com cadência de reprodução de 30 FPS, incluindo caminhada, repouso e ações específicas; os atlas devem oferecer poses suficientes para manter leitura natural nessa cadência. A especificação completa fica em [Direção artística](ART_DIRECTION.md).

Antes de expandir a campanha, revisar as fases já jogáveis uma a uma e atualizar seus códigos para essa direção. Em cada cena, comparar a leitura da câmera, escala, profundidade e oclusão, legibilidade de personagens e ataques, colisões, glifos e contraste, HUD e desempenho. Registrar o percurso principal e as pendências; revisar a próxima fase somente depois que a anterior tiver uma prévia avaliável. A revisão visual não altera a ordem narrativa aprovada.

## Prioridades de produção

| Entrega | Escopo | Critério de entrega |
| --- | --- | --- |
| 1. Primeira cena jogável da Clareira | Desenvolver a prévia isométrica a partir dos controles e mecânicas do protótipo: Arlen tatuado, Leesha e Rojer, observação e reparo de ward, anoitecer e ataque de três Terraítas com sprites animados a 30 FPS, telegráficos, esquiva, socos e chutes. A visita diurna deve mostrar companheiros, moradores feridos que pedem ajuda e trabalhadores reconstruindo a vila. | Defender os companheiros, derrotar três inimigos com vida visível acima de cada cabeça e chegar à enfermaria. Ajudar os sobreviventes e acompanhar a reconstrução. Fazer revisão visual, teclado/toque e teste em celular físico; manter pendente até executado. |
| 2. Revisão visual das fases jogáveis | Atualizar cada cena existente para o padrão da Clareira, incluindo Estrada/Forte/Oficina/Biblioteca, Krasia, Anoch Sun, resgate e Cutter’s Hollow, conforme cada fase esteja implementada. | Registrar por cena a comparação da prévia, câmera, profundidade/oclusão, colisões, glifos, combate, HUD, desempenho e checklist manual; preservar objetivos e ordem narrativa. |
| 3. Formação em Miln e expansão do combate | Consolidar Oficina de Cob e Biblioteca de Miln; testar socos, chutes e o resgate de Leesha e Rojer. Preparar sprites de Arlen adolescente, Maneta com dois braços e com um braço e Terraítas de vento, areia e fogo. Definir o objetivo da enfermaria e concluir Cutter’s Hollow. | Chegar a Miln pelo percurso normal, restaurar e testar a peça, ler o mapa de Thesa, copiar o mapa e retomar a campanha. Percorrer o resgate, a chegada e o objetivo da enfermaria. Conferir aviso de ataque, esquiva, golpe protegido e uso da ward adequada. |
| 4. Campanha e clímax | Detalhar Krasia, Labirinto, Sharik Hora, Angiers, Anoch Sun, Lança de Ala e colmeia. Os roteiros ficam em [Narrativa](NARRATIVE.md) e [Formação de Jardir](LEVEL_DESIGN_JARDIR.md). | Cada capítulo registra mapa, elenco, documentos, animação, áudio, dependências e critérios de teste. Medir as primeiras jogadas completas antes de recalibrar a duração. |
| 5. Registro por entrega | Atualizar o registro local com data, estado jogável, mudanças e pendências. Preparar materiais para incorporação posterior. | Identificar o percurso efetivamente testado e manter em aberto os testes pendentes. |

### Registro local de 12/12/2026

O percurso principal inclui a Oficina de Cob e a Biblioteca do Duque entre Forte Miln e a viagem a Krasia. O roteiro da infância e ascensão de Jardir e a convergência até o Núcleo estão detalhados para produção.

O teste de navegador do build percorreu a abertura, a estrada e a conversa no forte. Confirmou a correção de um ponto errado na bancada, a restauração e o teste da dobradiça, o bloqueio do atlas antes das leituras, a identificação das cidades, o retorno do controle após o foco em Tibbet e a consulta ao diário na saída de Miln. Os testes de regras também passaram.

Testes automatizados no navegador confirmaram a vitória no resgate com soco, chute e música de Rojer, o uso do curativo de Leesha e o reinício após derrota. Também passaram pela chegada a Cutter’s Hollow, entrega dos três preparados, reforço dos três marcos e exploração livre após falar com Rojer. O código agora liga a preparação diurna à defesa isométrica da Clareira; a passagem completa ainda aguarda teste manual.

A prévia já usa a folha de Arlen adulto tatuado e a de Maneta com um braço. A revisão do sprite de Arlen adolescente, a variante de Maneta com dois braços, os terraítas animados de vento, areia e fogo, a reserva de magia e os controles físicos seguem na fila de produção.

Checklist de teste manual:

- [ ] Em **Iniciar jornada**, atravesse a Estrada de Miln e termine a conversa no forte. A oficina deve abrir antes da transição para Krasia.
- [ ] Na bancada, observe a demonstração de Cob, escolha um ponto errado e depois complete o traço. O erro deve preservar o progresso. Ao restaurar e testar a dobradiça, a peça deve mudar de estado e a biblioteca ficar acessível.
- [ ] Na Biblioteca do Duque, leia os volumes, abra o atlas e localize Miln, Newkirk, Tibbet e a ligação com Angiers. Observe o foco em Tibbet e a devolução do controle. Copie o mapa e avance as falas de Ronnell e Mery. Antes de seguir a Krasia, pressione J e confira as anotações da sessão.
- [ ] Na prévia do resgate, aproxime-se dos viajantes, alterne socos e chutes e acione a música de Rojer. Confirme a vitória e siga a Cutter’s Hollow. Repita após uma derrota e observe o retorno ao estado inicial.
- [ ] Em **Iniciar jornada**, derrote One Arm em Anoch e pressione E para seguir ao resgate. Confira a transição narrativa provisória, conclua o resgate, a preparação diurna e a defesa noturna, chegando à cartela de Jardir.
- [ ] Ao amanhecer em Cutter’s Hollow, fale com Leesha, entregue os três preparados e reforce os três marcos. Fale com Rojer perto do poço e confirme o encerramento das tarefas e a exploração livre.
- [ ] Ajude o sobrevivente ferido e o trabalhador da cerca; fale novamente com Rojer para iniciar a defesa noturna. Vença os três Terraítas, chegue à enfermaria e avance para a cartela de Jardir.

### Duração de referência

| Arco | Capítulos e intervalos | Faixa |
| --- | --- | --- |
| Arlen | Tibbet’s Brook e estrada de Miln (25–35 min); Cob e Biblioteca (20–30 min); Krasia e deserto (25–40 min); resgate e Cutter’s Hollow (25–45 min). | 95–150 min |
| Jardir | Infância (15–25 min); formação entre os dama e retorno aos Sharum (30–45 min); Sharach e ascensão (20–30 min). | 65–100 min |
| Convergência e Núcleo | Renna e Clareira (25–40 min); duelo (15–25 min); Anoch Sun (20–30 min); missão de Rojer (15–25 min); Lança de Ala (20–30 min); colmeia, Rainha e epílogo (25–40 min). | 120–190 min |
| Campanha principal | Inclui leituras obrigatórias e cutscenes. Exploração opcional, missões secundárias e repetições por derrota ficam fora da medição de referência. | 280–440 min (4h40 a 7h20) |

As faixas são hipóteses. O caderno estima cerca de seis horas e registra 4h35 como limite inferior. A soma dos mínimos por capítulo resulta em 4h40. A travessia e a transformação de Arlen, a enfermaria e a defesa de Cutter’s Hollow e a extensão da colmeia ainda podem mudar o total. Em cada capítulo, anotar objetivo, ação, aprendizado e vínculo com a próxima fase e cronometrar o percurso completo quando estiver disponível.

### Hipóteses de combate para a segunda entrega

- Ajustar a vida de um terraíta comum para cair após duas ou três boas aberturas com a ward adequada. Testar uma vida menor para o tipo de vento, que passa parte do encontro fora de alcance.
- Prototipar o terraíta de vento em voo, sombra de aviso, mergulho, impacto e queda. Para areia, experimentar o sinal no solo, a emersão, o ataque, a exposição e o retorno. Para fogo, testar a aproximação, a preparação visível, a rajada e a recuperação. Conferir silhueta, locomoção e ataques com a edição usada para orientar a arte final.
- Começar Arlen com socos e chutes protegidos. Apresentar a absorção de magia na narrativa antes de abastecer a reserva e liberar cura, wards traçadas no ar e dissipação em etapas.
- Em Sweetwell, mostrar Renna usando icor para ajudar Arlen a se recuperar. Testar o bônus temporário de força e o desgaste posterior de Renna como uma adaptação jogável. A dissipação de Renna entra até Anoch Sun.
- Em um encontro de cada tipo, conferir se o jogador reconhece o aviso, esquiva, acerta o golpe protegido e percebe a recarga de magia na interface. Conferir a leitura dos sinais também com controles USB e Bluetooth quando o suporte estiver disponível.

## Fase 1 — Consolidar pré-produção

- Revisar GDD, lore, narrativa, arte, level design, gameplay, arquitetura, roadmap e plano de migração.
- Registrar decisões aprovadas, hipóteses e pendências de pesquisa.
- Manter as imagens conceituais aprovadas no repositório e referenciá-las na direção artística.
- Rever README para refletir a migração integral para JavaScript.

**Saída:** documentação consistente e branch revisável.

## Fase 2 — Auditar e estabelecer a referência

- Inspecionar o estado atual da `main` e da implementação web integrada.
- Confirmar qual versão Python representa a campanha de comparação.
- Jogar e registrar o percurso de referência.
- Comparar a fatia web da abertura, prólogo e estrada de Miln com a referência Python.
- Identificar diferenças entre código, README e planos.
- Definir decisões pendentes de combate, cura, troca de protagonista e progressão.

**Saída:** relatório de paridade com critérios verificáveis para a primeira fatia web.

## Fase 3 — Confirmar fundação JavaScript

- Auditar o protótipo e confirmar ou rever Phaser 3.
- Formalizar módulos de regras, cenas, dados, entrada e estado.
- Consolidar Node, Vite, testes, build e prévia de deploy.
- Definir salvamento, carregamento por setores e estratégia de gamepad.

**Saída:** arquitetura e comandos reproduzíveis.

## Fase 4 — Completar a fatia vertical: Estrada de Miln

- Completar e validar a fatia web já iniciada: menu, prólogo, estrada, estacas, interações com Ragen e transição.
- Implementar uma região pequena com preparação e ameaça noturna.
- Demonstrar a direção de arte e a legibilidade da interface.
- Incluir teclado e gamepad desde a primeira versão jogável.

Meta preliminar de 20–30 minutos, a validar com protótipos.

**Saída:** percurso jogável e testável do início ao objetivo da fatia.

## Fase 5 — Sistemas fundamentais e campanha de Arlen

- Exploração por áreas, observação, diário e descoberta de símbolos.
- Estudo, progressão por conhecimento e aplicação de proteções.
- Ciclo dia/noite, descanso, salvamento e combate.
- Reordenar a expansão depois de Miln: travessia do deserto, acampamento protegido, chegada a Krasia, encontros com Abban e Jardir, defesa do portão contra One Arm, missão de loot, retorno pelo mapa e expedição a Anoch.
- Manter One Arm vivo após o chefe de Krasia; reservar a morte dele para Anoch, depois da descoberta da Lança de Kaji.
- Implementar e revisar a cena da ruptura do portão de Krasia, os ataques coordenados dos aliados e a queda da vida do chefe.
- Implementar a rota de Anoch com mapa de Abban, observação do monólito, puzzle adaptativo de três wards, abertura das ruínas e descoberta da tumba/Lança de Kaji.
- Depois de Anoch, implementar o confronto final com One Arm usando a Lança de Kaji, o retorno a Krasia, a demonstração das wards no Labirinto e a traição de Jardir.
- Completar a transformação de Arlen no deserto: fosso, fuga, sobrevivência, primeiro teste de wards ofensivas nas palmas e tatuagens.
- Implementar o resgate de Leesha e Rojer na estrada e a defesa de Cutter’s Hollow como fechamento da campanha de Arlen; usar conversas curtas opcionais nas fogueiras e pausas entre batalhas para revelar o passado deles.
- Validar cada etapa com a cronologia e registrar adaptações de gameplay.

**Saída:** campanha de Arlen concluível na web.

## Fase 6 — Etapa de Jardir

- **Abertura cinematográfica:** após a defesa de Cutter’s Hollow, marcar “Krasia · 305–308 A.R.” e apresentar um Bazar movimentado de dia. Usar até quatro cartões breves sobre tribos, Andrah, Damaji, Sharum Ka e os papéis sociais; validar os termos e relações na edição do livro usada pelo projeto.
- **Primeira cena jogável:** cortar para Jardir aos nove anos despertando na casa de Kajivah. Ele ajuda a mãe em tarefas domésticas simples criadas para o jogo, preservando a presença das três irmãs e a escassez da família.
- **Mercado e convocação:** caminhar até o Bazar, enfrentar a fila de comida e retornar para casa, onde os dal’Sharum o convocam ao Kaji’sharaj. Manter claro que a convocação é imposta.
- **Abban:** acompanhar os dal’Sharum de volta pelo mercado, ver a retirada de Abban da loja de Omara e seguir ao Kaji’sharaj. Jogar uma tarefa de chegada, dividir a primeira refeição e firmar o pacto de apoio.
- **Infância no Kaji’sharaj:** alternar treino de lança/rede, lições de sociedade e observação de wards com os Dama. O estudo ensina a reconhecer sinais; não transforma Jardir em clérigo.
- **Hasik e Inevera:** apresentar a lesão por Hasik em cutscene, devolver o controle numa rodada adaptada e levar Jardir ao pavilhão. Inevera jovem traz aveia; reservar o presságio dos dados para o reencontro após a passagem de anos.
- **Provação e passagem do tempo:** mostrar o reconhecimento de Jardir e a defesa noturna das muralhas, seguida por cartelas claras para a formação no Sharik Hora, a progressão de nie’Sharum a kai’Sharum e as aulas de Ashan sobre tribos e cargos.
- **Prenúncio e reencontro:** durante um treino de Jardir, Inevera o observa e recorda em um interlúdio a previsão consultada nos dados após conhecê-lo criança. Revelar apenas o bastante para criar expectativa; após a passagem dos anos, reencontrá-la velada e explicar o presságio. Confirmar idade, datas e sequência antes de fixar as cartelas.
- **Resgate dos Sharach:** jogar a decisão e a liderança de Jardir em missão noturna, com objetivo de retirar aliados e proteger a rota, em vez de derrotar todos os líderes em duelos.
- **Assembleia:** levar evidências da missão à audiência diante do Andrah e dos Damaji; mostrar alianças e oposição e reconhecer Jardir como Sharum Ka.
- **Lança e título posterior:** revisitar o encontro com Arlen pelo ponto de vista de Jardir. Marcar separadamente a declaração posterior como Shar’Dama’Ka; não fundir os títulos nem repetir a campanha de Arlen.
- **Direção transversal:** padrão 3D isométrico para todo o capítulo, personagens animados a 30 FPS, contraste claro entre casa/Bazar/treino/templo e Terraítas somente à noite.

**Atualização em 14/12/2026:** a primeira versão jogável do arco foi adicionada como cena `jardir`, integrada após Cutter’s Hollow e a cartela de época. Inclui abertura política em quatro quadros, casa de Kajivah, tarefas, fila do Bazar, convocação, percurso de Abban, primeira refeição e pacto; avança também por treino, estudo de wards, lesão, encontro com Inevera, passagem temporal, defesa noturna, Sharik Hora, Sharach, assembleia e Lança de Kaji. Personagens principais usam atlas animados a 30 FPS, com os trajes da infância, bido branco, Sharum e kai’Sharum; a Inevera criança aparece sem véu e a versão adulta, velada.

**Próxima entrega:** percurso manual da campanha no navegador, correções de navegação/combate que esse percurso revelar e conferência da sequência e das datas no livro. O protótipo compila, mas ainda não foi validado por uma jogada completa; os segmentos finais também precisam de revisão de lore e de profundidade de gameplay. Depois, revisar visualmente as fases anteriores conforme a fila do roadmap. **Saída final:** campanha revisada quanto à lore e jogável.

## Fase 7 — Revisão e lançamento pessoal

- Executar testes unitários, integração, build e percurso manual.
- Revisar direitos, autoria e licenças de código, texto, arte e áudio.
- Testar navegador, desempenho, controles e recuperação do progresso.
- Publicar versão pessoal na Vercel e registrar commit e escopo.

**Saída:** build estável, link verificável e notas de versão.

## Critérios transversais

Cada fase define objetivo do jogador, critérios de aceitação, dependências, verificações automatizadas e checklist manual. Pendências ficam abertas no PR; só marcar itens efetivamente verificados.
