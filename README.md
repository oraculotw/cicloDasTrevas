# Ciclo das Trevas

RPG de ação, exploração e sobrevivência em 2D, com visão top-down, inspirado na série de livros *Ciclo das Trevas*, de Peter V. Brett. A direção aprovada acompanha Arlen Bales e Ahmann Jardir em campanhas próprias, com progressão baseada em conhecimento, preparação para a noite e exploração de grandes regiões.

## Direção do projeto

O projeto será integralmente migrado para JavaScript e terá o navegador como plataforma-alvo. A edição Python atual funciona como referência durante a conversão e será mantida até a experiência web passar pela auditoria de paridade. O destino planejado para a hospedagem é a Vercel Hobby, para distribuição pessoal.

Há um protótipo web em branches e PRs de migração. Phaser 3 e Vite são a base técnica observada nesse protótipo; a arquitetura será confirmada antes de expandir a conversão.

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

A edição Python contém a campanha de referência do projeto. Ela permanece útil para comparar regras, cenas, controles e conteúdo durante a migração. A consolidação da versão de referência e a validação do percurso devem ser acompanhadas pelas PRs abertas.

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

1. Revisar e integrar, pela ordem de dependência, as PRs abertas da migração e da referência Python.
2. Auditar o protótipo JavaScript contra a edição Python e registrar diferenças intencionais.
3. Confirmar a arquitetura, os controles e a estratégia de salvamento.
4. Completar a fatia vertical da Estrada de Miln e expandir as campanhas após validar a base.

## Nota de adaptação

A cronologia, os personagens, os nomes e as circunstâncias dos eventos deverão ser conferidos nos livros antes de implementar cenas definitivas. A publicação pública ou comercial também exige avaliação dos direitos de adaptação e de uso de texto, personagens, lugares, arte e demais elementos protegidos.