import os
import pygame

TAMANHO_BLOCO = 50

# Mapeia cada coordenada do mundo para o nome exato do arquivo na pasta imagens/
ARQUIVOS_MAPAS = {
    (0, 0): "mapa0_0",  # Floresta (Início)
    (1, 0): "mapa0_1",  # Leste: Tibbets Brook (Leesha e Rojer)
    (0, 1): "mapa1_0",  # Sul: Deserto de Krasia e Oásis
    (0, 2): "mapa1_1",  # Sul do Deserto: Cidade Fortaleza de Krasia
    (1, 1): "mapa1_2",  # Nordeste de Krasia (próximo ao Oásis): Ruínas do Sol de Anoch
}

# Grade de 18 colunas x 13 linhas (900x650 pixels)
# '.' = chão livre | '#' = parede/água/obstáculo | 'G' = Círculo de Guardas
MUNDO = {
    # Sala (0, 0): Clareira e Ponte da Floresta
    (0, 0): [
        "##################",
        "###############...",
        "#########..###...#",
        "######............",
        "###...............",
        "#.........GGGG....",
        "#.....##..GGGG..##",
        "###...##..GGGG..##",
        "#####..........###",
        "######........####",
        "#######.....######",
        "########...#######",
        "#########...######",
    ],
    # Sala (1, 0) [LESTE]: Tibbets Brook - Cabana da Leesha e Taverna do Rojer
    # Sala (1, 0) [LESTE]: Tibbets Brook - Cabana da Leesha e Taverna do Rojer (carrega mapa0_1.jpeg)
    (1, 0): [
        "##################",
        "##################",
        "##################",
        "##...########...##",
        "..................",
        "......GGGG........",
        "......GGGG........",
        "......GGGG........",
        "###...GGGG.....###",
        "####..........####",
        "######......######",
        "##################",
        "##################",
    ],
    # Sala (0, 1) [SUL]: Deserto de Krasia (Oásis a Nordeste -> Anoch | Trilha Sul -> Fort Krasia)
    (0, 1): [
        "#########......###",
        "########.....#####",
        "#####........#####",
        "##...........#####",
        "#.................",
        "#........GGGG.....",
        "#........GGGG...##",
        "##.......GGGG...##",
        "####.....GGGG..###",
        "#####.........####",
        "######.......#####",
        "#########...######",
        "#########...######",
    ],
    # Sala (0, 2) [SUL DO DESERTO]: Cidade Fortaleza de Krasia (Grande Portão ao Sul)
    (0, 2): [
        "##################",
        "######......######",
        "#####........#####",
        "####..........####",
        "###............###",
        "##......GG......##",
        "##......GG......##",
        "##..............##",
        "###............###",
        "####..........####",
        "#####........#####",
        "#######....#######",
        "########..########",
    ],
    # Sala (1, 1) [NORDESTE DE KRASIA / PRÓXIMO AO OÁSIS]: Ruínas do Sol de Anoch
    (1, 1): [
        "##################",
        "#####........#####",
        "###............###",
        "##..............##",
        "................##",
        ".......GGGG.....##",
        "##.....GGGG.....##",
        "##.....GGGG.....##",
        "###............###",
        "####..........####",
        "######......######",
        "##################",
        "##################",
    ],
}


class Mapa:
    def __init__(self, layout, coord=(0, 0)):
        self.layout = layout
        self.coord = coord
        self.paredes = []
        self.zonas_guarda = []
        self.fundo = None

        self._carregar_fundo()
        self._construir_colisoes()

    def _carregar_fundo(self):
        nome_base = ARQUIVOS_MAPAS.get(self.coord, f"mapa{self.coord[0]}_{self.coord[1]}")
        for ext in (".jpeg", ".jpg", ".png"):
            caminho = os.path.join("imagens", nome_base + ext)
            if os.path.exists(caminho):
                img = pygame.image.load(caminho).convert()
                self.fundo = pygame.transform.scale(img, (900, 650))
                return

    def _construir_colisoes(self):
        self.paredes.clear()
        self.zonas_guarda.clear()

        for linha_idx, linha in enumerate(self.layout):
            for col_idx, simbolo in enumerate(linha[:18]):
                rect = pygame.Rect(
                    col_idx * TAMANHO_BLOCO,
                    linha_idx * TAMANHO_BLOCO,
                    TAMANHO_BLOCO,
                    TAMANHO_BLOCO,
                )
                if simbolo == "#":
                    self.paredes.append(rect)
                elif simbolo == "G":
                    self.zonas_guarda.append(rect)

    def desenhar(self, tela, mostrar_colisoes=False):
        if self.fundo:
            tela.blit(self.fundo, (0, 0))
        else:
            # Visual provisório caso a imagem ainda não tenha sido salva na pasta imagens/
            cor_solo = (194, 154, 92) if self.coord[1] >= 1 else (58, 125, 52)
            tela.fill(cor_solo)
            for parede in self.paredes:
                pygame.draw.rect(tela, (92, 68, 42), parede)
            for zona in self.zonas_guarda:
                pygame.draw.rect(tela, (0, 190, 230), zona)

        # Pressione F1 no jogo para visualizar as colisões invisíveis
        if mostrar_colisoes:
            for parede in self.paredes:
                pygame.draw.rect(tela, (255, 50, 50), parede, 2)
            for zona in self.zonas_guarda:
                pygame.draw.rect(tela, (0, 255, 255), zona, 2)