# Ciclo das Trevas

Jogo de ação e exploração em 2D, com visão de cima, inspirado na série de livros *Ciclo das Trevas*, de Peter V. Brett. A primeira jornada coloca o jogador no papel do jovem Arlen, aprendiz do mensageiro Ragen. Na estrada até o Forte Miln, a decisão mais importante é quando gastar uma das poucas estacas rúnicas para se proteger na escuridão.

## O que já dá para jogar

- **A viagem até Miln.** Depois da abertura e do prólogo, acompanhe a carroça de Ragen, use as estacas para criar zonas temporárias de proteção e converse com o mensageiro no forte. Uma cena marca a passagem para o ato do Homem Pintado.
- **Exploração e combate.** O segundo ato conecta cinco áreas. Ao anoitecer, Terraítas do ar, da terra e do fogo aparecem conforme o local. As zonas de guarda oferecem abrigo. Arlen dispara projéteis rúnicos e Jardir golpeia com a lança.
- **Encontros.** Leesha pode restaurar a vida do herói. A melodia de Rojer aumenta o dano dos ataques. Em Fort Krasia, Abban negocia o mapa das Ruínas de Anoch.
- **Busca pelas relíquias.** Derrote Terraítas, recolha três núcleos demoníacos e troque-os pelo mapa. Nas ruínas, interagir com a tumba de Kaji recupera a lança e o elmo, inicia a cena final e devolve o controle ao jogador como Jardir.

## Como executar

O ambiente local do projeto usa Python 3.14.9 e Pygame Community Edition (`pygame-ce`) 2.5.8. Com essa versão do Python disponível como `python3`, execute na pasta do projeto, no Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pygame-ce==2.5.8
python main.py
```

## Controles

| Tecla | Ação |
| --- | --- |
| WASD ou setas | Mover o personagem |
| Espaço | Plantar uma estaca durante o aprendizado ou atacar no segundo ato |
| E | Conversar ou examinar a tumba quando estiver ao alcance |
| E, Espaço ou Enter | Avançar o diálogo aberto |
| 1 / 2 | Selecionar Arlen / Jardir no segundo ato |
| R | Recomeçar após a derrota |

## Perguntas para definir os próximos capítulos

1. Qual momento dos livros você quer que encerre a primeira versão completa do jogo?
2. Depois da tumba de Kaji, quem deve protagonizar o próximo capítulo e qual decisão ou conflito esse personagem precisa enfrentar?
3. O jogador deve continuar alternando livremente entre Arlen e Jardir ou assumir cada um em capítulos próprios?
4. Quais acontecimentos dos livros precisam ser preservados? Onde você gostaria que os alunos inventassem missões, personagens ou desfechos?
5. Que papel as runas devem ganhar na próxima fase? O jogador poderia, por exemplo, preparar as defesas de um povoado durante o dia e descobrir à noite se suas escolhas funcionaram.
6. Quanto tempo deve durar um capítulo para que a turma consiga jogar e testar em aula? O progresso precisa continuar salvo para a aula seguinte?
