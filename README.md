# Ciclo das Trevas

RPG de ação, exploração e sobrevivência em 2D, com visão top-down, inspirado na série de livros *Ciclo das Trevas*, de Peter V. Brett. A direção aprovada acompanha Arlen Bales e Ahmann Jardir em campanhas próprias, com progressão baseada em conhecimento, preparação para a noite e exploração de grandes regiões.

## Direção do projeto

O projeto será integralmente migrado para JavaScript e terá o navegador como plataforma-alvo. A edição Python atual funciona como referência durante a conversão e será mantida até a experiência web passar pela auditoria de paridade. O destino planejado para a hospedagem é a Vercel Hobby, para distribuição pessoal.

A primeira fatia web — abertura, prólogo e estrada de Miln — foi integrada à `main`. O protótipo usa JavaScript, Phaser 3 e Vite. A conversão da campanha continua por etapas, com a edição Python mantida como referência durante a auditoria de paridade.

## Documentação de pré-produção

- [Visão geral do jogo](docs/GDD.md)
- [Referências de lore](docs/LORE.md)
- [Estrutura narrativa](docs/NARRATIVE.md)
- [Direção artística](docs/ART_DIRECTION.md)
- [Diretrizes de level design](docs/LEVEL_DESIGN.md)
- [Sistemas de gameplay](docs/GAMEPLAY.md)
- [Arquitetura JavaScript](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Plano de migração web](docs/plano-migracao-web.md)

Os documentos diferenciam decisões aprovadas, hipóteses de produção e conteúdo que ainda precisa ser verificado nos livros.

## Edição Python de referência

A edição Python contém a campanha de referência do projeto. Ela permanece útil para comparar regras, cenas, controles e conteúdo durante a migração. A [auditoria estática da Estrada de Miln](docs/auditoria-paridade-miln.md) registra os comportamentos alinhados, as diferenças intencionais e as verificações manuais ainda pendentes.

No Linux, com Python 3.14.9 e Pygame Community Edition 2.5.8:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pygame-ce==2.5.8
python main.py
```

### Controles da referência Python

| Tecla | Ação |
| --- | --- |
| WASD ou setas | Mover o personagem |
| Espaço | Plantar estaca durante o aprendizado ou atacar na exploração |
| E | Conversar ou examinar quando estiver ao alcance |
| E, Espaço ou Enter | Avançar diálogo |
| 1 / 2 | Selecionar Arlen / Jardir no segundo ato |
| R | Recomeçar após a derrota |

## Próximas etapas

1. Executar o checklist manual da auditoria da Estrada de Miln e decidir os pontos pendentes.
2. Confirmar arquitetura, controles e estratégia de salvamento antes de ampliar o escopo.
3. Planejar a próxima etapa de exploração e sistemas com critérios verificáveis.
4. Expandir as campanhas após validar a base web.

## Nota de adaptação

A cronologia, os personagens, os nomes e as circunstâncias dos eventos deverão ser conferidos nos livros antes de implementar cenas definitivas. A publicação pública ou comercial também exige avaliação dos direitos de adaptação e de uso de texto, personagens, lugares, arte e demais elementos protegidos.
