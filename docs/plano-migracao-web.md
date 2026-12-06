# Migração de Ciclo das Trevas para JavaScript e Phaser

## Objetivo e decisão de repositório

O objetivo é mandar um link para alguém jogar, do prólogo às relíquias de Kaji, sem instalar Python nem criar conta. A primeira entrega terá como alvo o navegador de computador com teclado. Suporte a toque merece uma decisão antes de desenhar o HUD, porque movimento, ataque e interação precisam caber na tela ao mesmo tempo.

**Recomendação: manter o mesmo repositório e migrar por etapas.** O jogo, o histórico, os recursos e a integração com GitHub já pertencem ao mesmo projeto. Um segundo repositório faria sentido se as edições Python e web passassem a ser produtos independentes, com lançamentos e manutenção próprios. O sufixo “Python” no nome pode ser revisto depois da publicação.

Cada etapa abaixo ganha uma branch curta e um PR para a `main`. Durante a migração, todo o código JavaScript fica em `web/`. A edição Python continua executável na raiz e cada PR incorpora uma parte testada da edição web. Isso permite corrigir uma mecânica enquanto a memória da implementação ainda está fresca e evita um único merge de toda a reescrita.

## Qual versão vamos portar

O levantamento considera a cópia local até `6c700b2`. O PR de documentação entrou no GitHub pelo merge `9ec9b0c`. Ao comparar esses pontos, há mudanças de código locais em `cutscenes.py`, `fase_aprendiz.py` e `main.py`. Antes de iniciar a conversão, integrar as cenas e a fase de aprendiz em PR próprio, revisar a diferença e jogar essa versão. Registrar o commit validado e criar nele uma tag, por exemplo `pygame-referencia`. Uma tag na ponta remota anterior deixaria de fora parte da campanha.

## Inventário e critérios de paridade

| Parte do jogo | Origem | O que precisa acontecer no navegador |
| --- | --- | --- |
| Abertura e menu | `tela_inicio.py` | Exibir a arte, iniciar por gesto do jogador, consultar controles e começar a jornada. Adaptar “Sair” para voltar à tela inicial. |
| Prólogo, transição e final | `cutscenes.py` | Preservar ordem das falas e ilustrações, quebra de linha, avanço e opção de pular. A última página entrega o controle à cena correta uma única vez. |
| Estrada de Miln | `fase_aprendiz.py` | Acompanhar Ragen, contornar obstáculos e chegar ao portão. Arlen começa com quatro estacas. Cada uma dura 660 passos de simulação, protege a distância inferior a 95 pixels e repele demônios a menos de 105. Conferir derrota, reinício, diálogo no forte e passagem para o segundo ato. |
| Mundo | `mapa.py`, `main.py` | Reproduzir floresta, Tibbets Brook, oásis, Fort Krasia e ruínas. Cada grade tem 18 × 13 células de 50 pixels. Validar a entrada e a saída de cada sala, inclusive o retorno pelo portão sul de Krasia e o bloqueio a leste do oásis. |
| Luz e Terraítas | `main.py`, `inimigos.py` | O ciclo completo tem 1.800 passos a 60 Hz. Ao anoitecer, surgem os inimigos previstos para a sala. Ao amanhecer, desaparecem. Krasia permanece protegida. Luz e escuridão devem permitir distinguir abrigo, inimigos e núcleos. |
| Heróis e combate | `jogador.py`, `main.py` | Movimento nas quatro direções, colisão por eixo, troca de herói, projétil de Arlen e lança direcional de Jardir. Conferir recarga, invulnerabilidade após dano, um acerto por alvo a cada golpe e coleta dos núcleos deixados pelos derrotados. |
| Personagens e progressão | `npcs.py`, `main.py` | Conversar com Leesha, Rojer, Jardir e Abban. A bênção acrescenta dez de dano uma vez. O mapa custa três núcleos. A tumba entrega lança e elmo, aciona a cena final e devolve o controle como Jardir. |
| Interface e som | `audio.py`, telas e laço principal | Mostrar herói, vida, período, núcleos, diálogos, avisos e derrota. Recriar efeitos sonoros sintetizados e seleção de trilha por região/período. A pasta local de sons está vazia: o carregamento deve aceitar a ausência de música. |

### Comportamentos que pedem decisão de design

- A configuração inicial dá 100 de vida a Arlen e 130 a Jardir. A cura de Leesha atribui 120 e 150. A troca manual de herói também recompõe a vida. Antes do PR de combate, decidir se cura e troca devem usar o mesmo limite ou se existe sobrevida intencional.
- O tipo fogo aparece nas ruínas e hoje usa a configuração padrão do inimigo de terra. Preservar o encontro e decidir separadamente se haverá atributos ou arte próprios.
- O preço do mapa é claro, mas o bloqueio no código depende de uma saída específica. Mapear as conexões efetivamente transitáveis e testar as tentativas de chegar à tumba por outros caminhos. Decidir se o mapa deve ser pré-requisito global.
- Definir se a troca livre por 1 e 2 faz parte da campanha final. O atalho F9 do aprendiz, a alternância de período e a visualização de colisões podem ficar em um modo de desenvolvimento para facilitar a comparação das versões.

## Arquitetura da edição web

Usar JavaScript em módulos, Phaser para cenas, desenho e entrada, e Vite para servir e gerar os arquivos estáticos. Fixar versões compatíveis no primeiro PR executável, incluir o arquivo de bloqueio de dependências e documentar a versão de Node que passou na integração contínua. Um jogador precisa apenas do link publicado.

| Responsabilidade | Organização proposta | Exemplo de decisão |
| --- | --- | --- |
| Regras | Módulos em `web/src/regras/`, sem importar Phaser nem acessar o navegador | Receber personagem, direção e tempo decorrido e devolver o resultado de uma tentativa de ataque. |
| Campanha e conteúdo | Dados em `web/src/dados/` | Representar cada saída por origem, destino, ponto de entrada e condição. Identificar NPCs e relíquias por chaves estáveis, independentes do texto exibido. |
| Apresentação | Cenas de carregamento, menu, sequência narrativa, aprendiz e exploração | Reutilizar uma cena de sequência com três roteiros. O HUD lê o estado da partida. Concluir um diálogo aplica seu efeito apenas uma vez. |
| Entrada, recursos e som | Ações como mover, atacar, interagir e avançar; manifesto de arquivos com caminhos relativos | Espaço planta estaca na estrada, ataca na exploração e avança uma fala em diálogo. Desregistrar eventos e temporizadores ao sair da cena. |
| Estado | Uma partida mantém herói, vida, região, núcleos, bênção, mapa e relíquias; uma sala mantém inimigos, ataques e espólios | Trocar de sala limpa efeitos temporários. Reiniciar após derrota recria o estado da etapa correspondente. Persistência entre sessões depende de decisão futura. |

Usar uma resolução lógica inicial de 900 × 650 e redimensionar a apresentação mantendo a proporção. Manter a simulação em passos de 1/60 s e desenhar na frequência disponível. Suspender a simulação ao perder foco e descartar o tempo acumulado ao voltar. Isso evita que um jogador retorne à aba já derrotado. Preservar as dimensões de colisão do protótipo independentemente do tamanho visual dos sprites.

## Sequência de implementação

| PR | Entrega | Condição para concluir |
| --- | --- | --- |
| 1. Referência Python | Reunir os commits locais da campanha, testar a versão e marcar a referência. Registrar as decisões sobre cura, troca e mapa. | Partida Python reproduzível e versão de comparação identificada por SHA. |
| 2. Primeira fatia jogável | Preparar `web/`, menu, carregamento, teclado, prólogo e estrada de Miln. Levar as imagens usadas nessa etapa e criar os primeiros testes JS. | Um convidado abre uma prévia por link, coloca uma estaca, chega ao forte, avança a conversa e vê a transição. |
| 3. Exploração | Converter as cinco grades, colisões, saídas, áreas de guarda, ciclo de luz e HUD. | Percorrer as conexões permitidas, voltar ao oásis e atravessar duas viradas de período sem duplicar inimigos. |
| 4. Combate | Implementar Arlen, Jardir, Terraítas, ataques, dano, morte, espólios, coleta e reinício. | Testes de alcance, recarga e invulnerabilidade passam; em jogo, os dois heróis derrotam um inimigo e recolhem um núcleo. |
| 5. Campanha completa | Portar os quatro NPCs, efeitos de diálogo, compra, acesso a Anoch, tumba, sequência final e retorno à exploração. | Concluir uma partida limpa pela rota normal, sem atalhos. Repetir a conversa com Abban e a interação com a tumba sem nova cobrança ou recompensa. |
| 6. Apresentação e distribuição | Completar os efeitos, revisar contraste, escala, controles, carregamento, caminhos dos recursos e comportamento ao alternar de aba. | Build de produção testado no endereço de prévia. A ausência de uma faixa opcional permite continuar; uma falha em recurso obrigatório exibe mensagem e permite tentar novamente. |
| 7. Lançamento | Publicar a versão validada, destacar “Jogar” no README e registrar a versão lançada. | Link aberto fora da conta do desenvolvedor, campanha concluída e procedimento de retorno verificado. |

Em cada PR, o modelo de maior capacidade planeja e revisa, os modelos menores implementam e o checklist registra o que foi realmente testado. Os capítulos novos entram depois que a campanha existente estiver jogável pela web.

## Estratégia de testes

**Base Python.** Os testes em `tests/` exercitam o código atual e servem de referência para os PRs de conversão. Na raiz do repositório, em um ambiente com `pygame-ce` instalado, executar:

```bash
python -m unittest discover -s tests -p 'test_*.py' -v
```

**Regras JavaScript.** A partir do primeiro módulo real, usar `node:test` e asserções estritas. Para cada mecânica portada, reproduzir as entradas e resultados relevantes da suíte Python. Para tempos e posições, fornecer o relógio e os passos explicitamente. Abaixo estão casos a acrescentar ao longo dos PRs.

| Regra | Entrada e resultado esperado |
| --- | --- |
| Estacas | Quatro usos consomem o estoque; o quinto falha. No passo em que uma estaca expira, seu círculo deixa de proteger. Cobrir os dois lados da borda do raio. |
| Tempo | A mesma sequência de entradas simulada por um segundo produz o mesmo deslocamento a 30 e 60 quadros de desenho por segundo. A noite dispara uma onda por transição. |
| Combate | Um segundo ataque durante a recarga falha. Um golpe de lança pode atingir dois inimigos diferentes uma vez cada. Um projétil que encontra parede desaparece. |
| Economia | Com dois núcleos, a compra falha sem débito. Com três, o saldo termina em zero; com quatro, sobra um. Conversar novamente conserva saldo e mapa. |
| Diálogos e relíquias | Fechar o diálogo antes da última fala cancela o efeito. Repetir a bênção mantém o bônus em dez. A primeira interação válida com a tumba aciona o final, a segunda conserva o estado. |
| Transições | Recomeçar limpa a progressão da etapa. Trocar apenas de sala conserva o mapa e a bênção, elimina projéteis antigos e coloca o herói fora das paredes. |

**Integração e navegador.** No primeiro PR web, definir os comandos `npm ci`, `npm test` e `npm run build` em `web/` e executá-los na integração contínua. Acrescentar um teste Playwright que abre o build servido na raiz do domínio, inicia a jornada por teclado e chega à primeira interação. No PR de campanha, cobrir compra e final com um estado inicial controlado. Manter uma travessia manual completa desde o menu para detectar erros que esse atalho de teste esconderia.

## Publicação, substituição e retorno

A hospedagem escolhida é a Vercel no plano Hobby, para distribuição pessoal e não comercial. Quando a primeira versão web tiver um build executável, importar o repositório do GitHub na Vercel e usar esta configuração:

| Campo | Valor |
| --- | --- |
| Diretório raiz do projeto | `web` |
| Framework | Vite |
| Instalação | `npm ci` com `package-lock.json` versionado em `web/` |
| Build | `npm run build` |
| Diretório de saída | `dist`, relativo a `web/` |
| Branch de produção | `main` |

Manter os recursos necessários ao build dentro de `web/` e servir o jogo na raiz do domínio. Testar cada PR da edição web no endereço de prévia gerado pela Vercel. Após o merge na `main`, conferir o deploy no domínio estável de produção. No lançamento, colocar esse endereço no README e abri-lo em janela privada para confirmar que os jogadores conseguem entrar sem conta.

Revisar os nomes reais de imagens (inclusive `lessa.jpeg`), extensões, maiúsculas e a origem dos recursos antes da publicação. Evitar que uma imagem ou faixa opcional ausente impeça a abertura do jogo.

Após a aprovação da campanha, tornar o link web a entrada principal do README. A retirada dos fontes Python pode ocorrer em PR separado, depois de confirmar que a tag da edição jogável permite recuperá-la e que o build web possui todos os recursos usados. Em caso de regressão no site, republicar o último build web validado ou reverter o PR de lançamento e refazer o deploy. A tag Python permite recuperar a edição desktop; o histórico de builds permite recuperar o site.

## Checklist manual de lançamento

- [ ] Abrir o link em uma janela privada e começar a jogar usando apenas teclado. Conferir que as instruções cabem na janela.
- [ ] Avançar o prólogo, gastar as estacas, experimentar a derrota e o reinício, alcançar Miln e concluir o diálogo com Ragen.
- [ ] Percorrer as cinco áreas pela rota da missão. Observar paredes, portões, luz, abrigo e aparecimento dos Terraítas.
- [ ] Atacar com os dois heróis, receber dano, coletar núcleos e confirmar os efeitos de Leesha e Rojer.
- [ ] Procurar Abban com saldo insuficiente, voltar com três núcleos, comprar o mapa e conversar de novo. Conferir o saldo.
- [ ] Recuperar as relíquias, assistir à cena final e voltar ao controle de Jardir. Repetir a interação com a tumba.
- [ ] Silenciar o som, mudar de aba, retornar e redimensionar a janela. Conferir foco, tempo, entrada e áudio.
- [ ] Repetir a abertura e uma sequência jogável em Chrome e Firefox. Se celular entrar no escopo, completar a estrada em aparelho real usando somente toque.
- [ ] Registrar endereço, commit, navegador, resultado e falhas antes de promover a versão.

## Decisões de escopo em aberto

1. O primeiro link público deve funcionar com teclado ou também com toque desde o lançamento?
2. Ao fechar o navegador, o jogador deve retomar a partida? Em caso positivo, quais marcos funcionarão como pontos de salvamento?
3. A troca entre Arlen e Jardir será livre, condicionada à história ou exclusiva de testes? Como fica a vida na troca e na cura?
4. A tumba de Kaji encerra a primeira edição publicada ou o jogador deve receber um objetivo depois da cena final?
