# Plano de migração integral para JavaScript

**Decisão aprovada:** o jogo será integralmente migrado para JavaScript e terá o navegador como plataforma-alvo. A versão Python será preservada como referência durante a conversão, não como produto paralelo permanente.

**Estado técnico:** a primeira fatia web — abertura, prólogo e estrada de Miln — foi integrada à `main` pela PR #5. O protótipo usa Phaser 3 e Vite; revisar a implementação e sua paridade com a campanha Python antes de ampliar a conversão.

**Fluxo de trabalho atual:** desenvolver e revisar primeiro no checkout local. Criar commits após a revisão local e enviar ao GitHub quando a mudança estiver pronta para PR.

## Objetivo

Disponibilizar a experiência por um link, sem instalação de Python pelo jogador, mantendo teclado e adicionando gamepad. A hospedagem prevista é Vercel Hobby para uso pessoal.

## Princípios

- Converter em etapas pequenas, cada uma com critérios de aceitação e PR.
- Manter a edição Python executável até comparar as regras portadas.
- Registrar diferenças intencionais entre versões.
- Tratar a implementação web como destino oficial após concluir a migração.
- Não remover a referência Python até a campanha web passar pela revisão de paridade e existir um ponto de recuperação.
- Não ampliar a campanha antes de consolidar fundação e sistemas necessários.

## Auditoria inicial

1. Verificar estado da main, branches e PRs abertas.
2. Ler AGENTS.md, README.md e documentação de migração.
3. Identificar o escopo jogável nas versões Python e web.
4. Comparar menus, cenas, diálogos, movimento, estacas, exploração, ciclo, combate, NPCs, itens e final.
5. Identificar conteúdo e decisões narrativas pendentes de conferência nos livros.
6. Reproduzir o percurso de referência e registrar a revisão manual.

O primeiro recorte web já integrado deve ser tratado como base de trabalho, ainda sujeito à auditoria de paridade. Não há dependência de PRs anteriores para iniciar essa revisão.

O resultado da comparação estática da Estrada de Miln está em [auditoria-paridade-miln.md](auditoria-paridade-miln.md). Seu checklist manual permanece pendente; não considerar a fase auditada até executar e registrar essas verificações.

## Etapas de conversão

| Etapa | Conteúdo | Condição de conclusão |
| --- | --- | --- |
| Referência | Consolidar a edição Python e registrar SHA, roteiro e decisões de design. | Versão comparável reproduzível e percurso manual registrado. |
| Base web | Menu, carregamento, cenas narrativas, entrada, build e primeira prévia. | Jogador inicia no navegador sem instalação. |
| Estrada de Miln | Movimento, colisões, estacas, ameaça, interação com Ragen e transição. | Percurso concluível; derrota e reinício funcionam. |
| Exploração | Mapas e transições, iluminação, ciclo, proteções e HUD. | Rotas podem ser percorridas e estado permanece coerente. |
| Combate | Heróis, inimigos, ataques, dano, espólios e recuperação. | Regras automatizadas e percurso manual cobrem os dois protagonistas. |
| Campanha e relíquias | NPCs, diálogos, economia, Ruínas de Anoch, tumba e cena final. | Campanha concluível pela rota normal, sem atalhos de teste. |
| Distribuição | Controles, salvamento, acessibilidade, desempenho, arte e áudio. | Prévia validada, endereço estável e procedimento de recuperação. |

## Arquitetura em avaliação

JavaScript em módulos; Phaser 3 para cenas, renderização e entrada, sujeito à auditoria; Vite para desenvolvimento e build estático; regras de gameplay puras; camada de entrada para teclado e gamepad; conteúdo separado da lógica; testes com Node.js e verificações no navegador.

Versões observadas no protótipo: Node.js 24.x, Phaser 3.88.2, Vite 7.3.7 e Playwright Core 1.58.2. Confirmar quais serão mantidas após auditar lockfile, integração contínua e ambiente de deploy.

## Testes e revisão

Para cada etapa, comparar comportamento com a referência Python, cobrir regras com testes automatizados e preparar checklist manual específico. O checklist informa ponto inicial, ação e resultado esperado; itens não executados ficam desmarcados.

Percurso geral planejado: abrir menu, iniciar, avançar cenas, atravessar estrada, usar estacas, alcançar Miln, explorar regiões, interagir com NPCs, obter mapa, recuperar relíquias e concluir a transição final.

## Deploy

A configuração prevista usa Vercel Hobby, raiz do projeto em web, instalação pelo lockfile, build estático e saída dist. Validar a prévia de cada PR antes de integrar e testar a campanha publicada fora da sessão de desenvolvimento.

## Pendências

- Confirmar a referência Python após merge e teste da campanha.
- Revisar PRs abertas e sua ordem de dependência.
- Confirmar Phaser 3 depois da auditoria.
- Definir armazenamento de progresso e comportamento ao fechar o navegador.
- Definir se dispositivos móveis entram no escopo inicial.
- Validar lore, cronologia e direitos de adaptação antes de publicar material narrativo.
