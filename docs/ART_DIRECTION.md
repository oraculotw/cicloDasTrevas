# Direção artística

**Estado em 14/12/2026:** a apresentação 3D isométrica das três referências de combate é o padrão visual vigente para todo o jogo. A implementação será gradual, cena por cena.

## Referências visuais aprovadas

1. **Clareira — padrão geral:** [combate tático na Clareira](../referencias-visuais/Combate%20tático%20na%20clareira%20sombria.png). Define a câmera, densidade ambiental, escala dos personagens, contraste, HUD e leitura do combate.
2. **Krasia — estacas e arena:** [combate de lança junto às estacas](../referencias-visuais/Combate%20de%20lança%20junto%20às%20estacas.png). Orienta a arquitetura de arena, o combate com lança e como as estacas delimitam o espaço de contenção.
3. **Anoch Sun — contenção:** [marcas de contenção cercam o mímico](../referencias-visuais/Marcas%20de%20contenção%20cercam%20o%20mímico.png). Orienta o círculo de wards, o espaçamento dos glifos e a leitura de um inimigo preso dentro dele.

As imagens definem o padrão visual e a intenção de level design. São mockups de referência, não assets finais. Os estudos anteriores de Tibbet’s Brook e Sharik Hora continuam úteis para conteúdo e composição, mas deixam de determinar a linguagem visual.

## Linguagem visual

- Apresentação 3D isométrica, câmera alta e afastada, com perspectiva consistente entre cenários e personagens.
- Materiais detalhados e proporcionais: pedra, madeira, solo, água, vegetação, tecido e metal com desgaste e variação de luz.
- Fantasia sombria realista, silhuetas nítidas e ações separáveis do cenário mesmo em cenas cheias.
- Sprites de todos os personagens animados com cadência de 30 FPS. Preparar ciclos próprios de caminhada, repouso e ações de cena; repetir quadros apenas quando o atlas ainda não tiver poses suficientes, sem reduzir a cadência de reprodução.
- Iluminação volumétrica e sombras direcionais; brilho azul-ciano localizado nas wards, capaz de iluminar superfícies próximas sem apagar o glifo.
- Cenários amplos com narrativa ambiental por objetos, marcas, arquitetura e caminhos; reservar áreas de combate abertas e legíveis.
- HUD discreto com minimapa e objetivo no alto à direita, vida/recursos no canto inferior esquerdo e ações no centro inferior. Adaptar os comandos ao dispositivo, sem copiar as teclas ilustrativas dos mockups.
- Evitar pixel art, aparência cartunesca, brilho uniforme, excesso de bloom e elementos de interface que cubram a área jogável.
- Manter continuidade entre Arlen e Jardir, adaptando paleta, arquitetura, clima, vegetação e composição a cada região.

## Terras Verdes

Florestas densas, aldeias, estradas e construções de madeira e pedra. Na Clareira, combinar mata fechada nas bordas, chão úmido e irregular, raízes, rochas e uma área aberta para o combate. Usar verdes escuros, marrons, cinzas, luz fria da noite e pontos quentes de fogo. Neblina, água e desgaste comunicam clima e passagem do tempo. As wards aparecem gravadas em pedras e marcos defensivos; sua ativação ilumina as superfícies próximas.

## Krasia

Desertos, cânions, templos, fortalezas e arenas em arenito, ocres, dourados e sombras profundas. A luz de tochas e braseiros recorta as paredes e projeta sombras fortes, mantendo visíveis as áreas de combate. Estacas e wards formam limites espaciais compreensíveis, sem parecerem decoração aleatória. A escala monumental e a composição ordenada comunicam identidade cultural e militar própria. Vestimentas, símbolos e espaços devem ser pesquisados sem reduzir a cultura a estereótipos.

### Anoch

As ruínas ficam no deserto e devem parecer antigas, parcialmente soterradas e anteriores às cidades atuais. A rota até o portão usa estrada de pedra, ravina, ponte estreita, aqueduto quebrado, monólito e acampamento de estudo. Na primeira chegada, Arlen é um mensageiro adulto com cabelo e equipamento de viagem; não mostrar tatuagens de combate antes da conclusão do arco. A transformação em **O Protegido**, com guardas permanentes e cabeça raspada, pertence à etapa posterior a Anoch.

## Iluminação e interface

A iluminação deve comunicar estado e risco. O jogador precisa distinguir rotas, obstáculos, abrigo, inimigos, interações e inscrições em todos os períodos.

Mostrar apenas informações úteis ao momento: objetivo, vida, estado de proteção, interações próximas e atalhos pertinentes. Exibir indicações contextuais de teclado ou gamepad conforme o dispositivo. Manter diário e símbolos acessíveis sem cobrir a área jogável.

## Tela de abertura

A imagem de abertura apresenta um Terraíta contido por um círculo de guardas defensivas. Os glifos ficam em volta do demônio como uma barreira fechada, seguindo o conceito de runas já aprovado. A moldura externa permanece limpa, sem glifos decorativos. Usar brilho azul-ciano contido e preservar contraste para o título e o comando de início.

## Referências de experiência

A observação contextual de *Crimson Desert* serve como referência de interação para examinar detalhes do ambiente. Adaptar a ideia ao jogo com linguagem visual e regras próprias; não reproduzir interface, arte ou conteúdo do título.

## Produção de arte

Antes de criar assets em escala, definir resolução lógica, tamanho de tile, escala de personagem, paleta e padrão de animação. Separar arte de referência, protótipos e assets aprovados; registrar origem e licença de cada recurso.

As imagens futuras devem usar os glifos individuais de [web/imagens/wards](../web/imagens/wards/) como referência gráfica. Preservar contornos e proporções; aplicar wards em cercas, portas, marcos e pedras gravadas. Não inventar variantes nem antecipar as tatuagens de combate de Arlen antes da conclusão do arco de Anoch. Na Clareira, Arlen já é adulto e tatuado; em cenas anteriores a Anoch, ele permanece sem essas marcas.
