# Documento de visão do jogo

**Estado:** visão aprovada em pré-produção. Conteúdo narrativo detalhado e números de balanceamento seguem sujeitos a validação.

## Conceito

RPG de ação, exploração e sobrevivência em 2D, com câmera top-down e fantasia sombria medieval. O jogador acompanha Arlen Bales e Ahmann Jardir em campanhas próprias, conectadas por acontecimentos vistos de perspectivas diferentes.

O jogo usa a noite como ameaça e o conhecimento como principal forma de progressão: observar, estudar e dominar símbolos muda o que os protagonistas conseguem fazer e como podem atravessar lugares já conhecidos.

## Pilares

1. **Conhecimento abre possibilidades.** Descobertas e treinamento ampliam as ações disponíveis; não há XP ou níveis tradicionais.
2. **Preparação importa.** O jogador explora e coleta pistas durante o dia, prepara proteções ao entardecer e enfrenta o risco da noite.
3. **Exploração com leitura do ambiente.** Caminhos, marcas, rumores e ruínas ensinam o jogador sem depender de marcadores excessivos.
4. **Duas perspectivas humanas.** As campanhas de Arlen e Jardir mostram motivações, culturas e consequências diferentes.
5. **Mundo coerente com a obra de referência.** Nomes, eventos e propriedades dos símbolos devem ser verificados nos livros antes de virarem conteúdo definitivo.

## Gênero, câmera e plataforma

- Gênero: ação, exploração e sobrevivência com narrativa.
- Apresentação: 2D top-down, perspectiva elevada.
- Plataforma-alvo: navegadores modernos em computador.
- Implementação: JavaScript.
- Controles obrigatórios: teclado e mouse; gamepad USB ou Bluetooth com Gamepad API.
- Hospedagem prevista: Vercel Hobby para distribuição pessoal.
- O jogo completo será migrado para JavaScript. A versão Python servirá como referência histórica e de regras durante a conversão, até que a edição web cubra a experiência aprovada.

## Campanhas

### Arlen Bales

Acompanha Arlen desde a infância em Tibbet’s Brook, passando pela tragédia familiar, estrada de Miln, aprendizagem com Ragen e Cob, formação como mensageiro e descobertas sobre símbolos. A chegada a Krasia, a amizade com Jardir e a disputa em torno da lança conectam a campanha à perspectiva de Jardir.

### Ahmann Jardir

Retorna à formação de Jardir em Krasia: infância, treinamento, provações, ascensão entre os Sharum, relação com Inevera, encontro com Arlen e conflitos políticos e religiosos. O desafio dos líderes tribais no Sharik Hora é o encerramento planejado desta campanha.

A cronologia e a ordem exata dos acontecimentos serão revisadas com os livros antes da escrita final dos capítulos.

## Ciclo de jogo

1. Explorar uma região e identificar riscos, rotas e símbolos.
2. Observar pistas e registrar descobertas no diário.
3. Reunir materiais e escolher onde passar a noite.
4. Estudar conhecimentos em locais apropriados.
5. Aplicar proteções e habilidades em situações concretas.
6. Sobreviver ao período noturno e abrir novas rotas ou interpretações.

Uma fogueira comum não equivale a uma proteção contra demônios; a segurança depende da preparação adequada.

## Progressão

A progressão acontece por observação, estudo, treinamento e acontecimentos narrativos. Arlen e Jardir podem compartilhar sistemas técnicos, mas terão experiências, habilidades e árvores próprias.

- Arlen: leitura de símbolos, manuscritos, sobrevivência e proteções.
- Jardir: treinamento militar, domínio da lança, defesa, disciplina e liderança.
- Novas habilidades devem surgir de fontes identificáveis no mundo.
- Conhecimento posterior poderá revelar usos ou passagens em mapas já visitados.

## Recorte de produção

A primeira fatia representativa planejada é a Estrada de Miln, com Arlen. A descrição detalhada do escopo e seus critérios de aceitação está em [ROADMAP.md](ROADMAP.md). A implementação web existente ainda deve ser comparada com a base Python e consolidada nas PRs abertas antes de ser considerada a versão oficial.

## Decisões aprovadas e pontos em aberto

**Aprovado:** migração integral para JavaScript; navegador como plataforma-alvo; campanhas de Arlen e Jardir; progressão baseada em conhecimento; ciclo dia/noite; grandes áreas locais exploráveis; suporte a teclado e gamepad; imagens conceituais de Tibbet’s Brook e Sharik Hora como referências visuais.

**Em validação:** Phaser 3 como motor; escala e carregamento por setores; duração e conteúdo da fatia de Miln; persistência de progresso; detalhes de combate, dano e balanceamento; suporte móvel.

**Pendente de pesquisa:** cronologia, nomes, caracterização, capacidades dos símbolos e circunstâncias exatas dos eventos da saga.