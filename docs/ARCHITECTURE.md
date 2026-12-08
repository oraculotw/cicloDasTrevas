# Arquitetura da edição JavaScript

**Estado:** migração integral para JavaScript aprovada. Phaser 3 é a base do protótipo web e será confirmado na auditoria antes da expansão.

## Objetivos

- Executar a campanha no navegador sem instalação pelo jogador.
- Separar regras, conteúdo, renderização e entrada.
- Reutilizar sistemas entre Arlen e Jardir sem homogeneizar suas experiências.
- Carregar áreas extensas sem travar o navegador.
- Testar regras sem depender de canvas ou janela gráfica.
- Gerar build estático para a hospedagem prevista na Vercel.

## Organização proposta

Separar módulos de cenas, regras, dados, entrada, estado, renderização, áudio e interface dentro de web/src; manter assets e testes em pastas próprias. A estrutura exata será comparada com o protótipo e preservada onde já estiver adequada.

## Responsabilidades

- **Cenas:** menu, prólogo, estrada, exploração, estudo, combate e transições.
- **Regras:** movimento, colisão, combate, proteção, tempo, progressão e economia como módulos JavaScript puros, sem dependência do Phaser.
- **Dados:** mapas, missões, diálogos, objetos e inimigos separados da apresentação.
- **Entrada:** um InputManager traduz teclado, mouse e gamepad para ações. Cenas não dependem diretamente de teclas específicas.
- **Estado:** partida guarda protagonista, região, progresso, descobertas, habilidades e recursos. Estado local guarda inimigos, projéteis e efeitos temporários.
- **Renderização:** Phaser apresenta mundo e interface; as regras permanecem testáveis separadamente.
- **Persistência:** interface separada para salvamento local; formato e migração dos saves serão decididos antes da campanha ampliada.

## Motor e ferramentas

O protótipo usa JavaScript, Phaser 3.88.2, Vite 7.3.7 e Node.js 24.x. Esses números descrevem a branch web em revisão, não versões congeladas. Phaser 3 é a escolha inicial pela compatibilidade com jogo 2D, cenas, entrada e canvas. Antes de expandir, avaliar carregamento de mapas, teste de regras, Gamepad API, build, manutenção e desempenho.

## Mapas e desempenho

Dividir áreas grandes em setores carregáveis e evitar objetos de renderização para todo o mundo ao mesmo tempo. Usar passo de simulação estável e impedir aceleração quando a aba retornar do segundo plano. Ao perder foco, pausar ou suspender de modo previsível.

## Testes e qualidade

- Testar regras puras com Node.js.
- Reproduzir instalação, testes e build em ambiente documentado.
- Cobrir entrada, interações e progressão em verificações de navegador.
- Realizar percurso manual do menu ao fim da fatia.
- Fixar dependências no lockfile e documentar versões realmente verificadas.
- Não marcar como testado o que não foi executado.

## Migração e convivência temporária

A edição Python é referência de comparação até a cobertura web ser auditada. Cada etapa preserva comportamento aprovado ou registra mudanças intencionais. O destino final é JavaScript no navegador; não manter duas edições como produtos permanentes sem nova decisão explícita.

## Publicação

A publicação planejada usa Vercel Hobby, com web como diretório de projeto, build estático e saída dist. Confirmar configuração com a aplicação real e validar uma prévia antes de promover a produção.