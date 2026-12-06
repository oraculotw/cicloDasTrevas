import math
import os
import random
import sys
import pygame


def _carregar_retrato(nome_base, tamanho_max=(110, 120)):
    """Carrega sprites opcionais da pasta imagens/ removendo fundo branco."""
    for ext in (".png", ".jpeg", ".jpg"):
        caminho = os.path.join("imagens", nome_base + ext)
        if os.path.exists(caminho):
            img = pygame.image.load(caminho).convert_alpha()
            w, h = img.get_size()
            min_x, min_y, max_x, max_y = w, h, 0, 0
            encontrou = False
            for x in range(w):
                for y in range(h):
                    r, g, b, a = img.get_at((x, y))
                    if a == 0 or (r > 232 and g > 232 and b > 232):
                        img.set_at((x, y), (255, 255, 255, 0))
                    else:
                        encontrou = True
                        min_x, min_y = min(min_x, x), min(min_y, y)
                        max_x, max_y = max(max_x, x), max(max_y, y)
            if encontrou:
                img = img.subsurface(pygame.Rect(min_x, min_y, max_x - min_x + 1, max_y - min_y + 1))
            escala = min(tamanho_max[0] / img.get_width(), tamanho_max[1] / img.get_height())
            novo_tam = (max(1, int(img.get_width() * escala)), max(1, int(img.get_height() * escala)))
            return pygame.transform.smoothscale(img, novo_tam)
    return None


def _quebrar_texto(texto, fonte, largura_max):
    palavras = texto.split(" ")
    linhas = []
    linha_atual = ""
    for palavra in palavras:
        teste = f"{linha_atual} {palavra}".strip()
        if fonte.size(teste)[0] <= largura_max:
            linha_atual = teste
        else:
            if linha_atual:
                linhas.append(linha_atual)
            linha_atual = palavra
    if linha_atual:
        linhas.append(linha_atual)
    return linhas


def _desenhar_cena_ilustrada(tela, rect_cena, tipo_cena, tick, sprites):
    """Desenha ilustrações atmosféricas 16-bit dentro do quadro superior da cutscene."""
    superficie = pygame.Surface((rect_cena.width, rect_cena.height))
    w, h = rect_cena.size

    # Fundo degradê base
    for y in range(h):
        fator = y / h
        if tipo_cena == "rancho_tibbet":
            # Crepúsculo dourado/azulado no Rancho do Tibbet
            r = int(18 + 38 * (fator ** 1.4))
            g = int(24 + 28 * (fator ** 1.5))
            b = int(48 + 32 * (1 - fator))
        else:
            # Noite azul e preta rúnica
            r = int(6 + 14 * (fator ** 1.6))
            g = int(10 + 22 * (fator ** 1.4))
            b = int(24 + 42 * (1 - abs(fator - 0.6)))
        pygame.draw.line(superficie, (r, g, b), (0, y), (w, y))

    # Estrelas
    rng = random.Random(42)
    for _ in range(45):
        ex = rng.randint(10, w - 10)
        ey = rng.randint(10, int(h * 0.52))
        brilho = int(130 + 110 * math.sin(tick * 0.05 + ex))
        pygame.draw.rect(superficie, (brilho, brilho, 255), (ex, ey, 2, 2))

    if tipo_cena == "noite_demonios":
        pygame.draw.circle(superficie, (25, 45, 85), (650, 75), 48)
        pygame.draw.circle(superficie, (215, 230, 250), (650, 75), 30)

        montanhas = [(0, h), (0, 210), (150, 145), (340, 200), (540, 135), (760, 195), (w, 165), (w, h)]
        pygame.draw.polygon(superficie, (10, 16, 32), montanhas)

        pulso_nevoa = int(math.sin(tick * 0.04) * 8)
        pygame.draw.ellipse(superficie, (18, 42, 72), (-40, 225 + pulso_nevoa, w + 80, 120))

        olhos_pos = [(190, 245), (390, 232), (595, 250)]
        for idx, (ox, oy) in enumerate(olhos_pos):
            intensidade = int(160 + 95 * math.sin(tick * 0.08 + idx))
            cor_olho = (70, intensidade, 255) if idx != 1 else (255, 110, 60)
            pygame.draw.polygon(superficie, cor_olho, [(ox - 10, oy - 3), (ox - 2, oy), (ox - 9, oy + 3)])
            pygame.draw.polygon(superficie, cor_olho, [(ox + 10, oy - 3), (ox + 2, oy), (ox + 9, oy + 3)])

    elif tipo_cena == "rancho_tibbet":
        # Colinas verdes escuras, casa de fazenda, celeiro e riacho de Tibbet
        pygame.draw.ellipse(superficie, (16, 36, 34), (-60, 185, 520, 180))
        pygame.draw.ellipse(superficie, (14, 30, 32), (320, 195, 520, 180))

        # Riacho refletindo o céu
        pygame.draw.polygon(superficie, (35, 95, 145), [(0, 265), (w, 250), (w, 275), (0, 295)])

        # Casa e celeiro do Rancho
        cx = 260
        pygame.draw.rect(superficie, (38, 28, 26), (cx - 45, 175, 90, 52))
        pygame.draw.polygon(superficie, (65, 32, 28), [(cx - 55, 175), (cx, 140), (cx + 55, 175)])
        pygame.draw.rect(superficie, (255, 195, 90), (cx - 24, 192, 16, 16))
        pygame.draw.rect(superficie, (255, 195, 90), (cx + 8, 192, 16, 16))

        # Cercado e círculo de estacas rúnicas ao redor da propriedade
        for px in range(155, 385, 38):
            pygame.draw.line(superficie, (55, 42, 34), (px, 215), (px, 235), 3)
            pygame.draw.circle(superficie, (80, 220, 255), (px, 214), 3)

    elif tipo_cena == "tragedia_cachorro":
        # Noite dramática: casa à esquerda, cachorro e mãe fora da guarda, demônio de pedra avançando
        pygame.draw.rect(superficie, (8, 12, 22), (0, 232, w, h - 232))

        # Casa do rancho com a porta entreaberta e luz âmbar
        pygame.draw.rect(superficie, (24, 20, 26), (70, 165, 95, 68))
        pygame.draw.polygon(superficie, (40, 24, 26), [(60, 165), (118, 128), (175, 165)])
        pygame.draw.rect(superficie, (255, 180, 70), (138, 188, 16, 45))

        # Linha da guarda quebrada no chão (brilho azul falhando)
        for gx in range(185, 295, 18):
            cor_g = (60, 210, 255) if (tick // 8 + gx) % 2 == 0 else (25, 65, 105)
            pygame.draw.circle(superficie, cor_g, (gx, 236), 3)

        # Silhueta da mãe protegendo o cachorro no chão
        mx, my = 355, 224
        pygame.draw.circle(superficie, (190, 205, 225), (mx, my - 18), 7)  # Cabeça da mãe
        pygame.draw.polygon(superficie, (70, 110, 150), [(mx - 12, my + 8), (mx, my - 11), (mx + 14, my + 8)])
        # Cachorro caído ao lado
        pygame.draw.ellipse(superficie, (130, 95, 65), (mx + 14, my, 22, 11))
        pygame.draw.circle(superficie, (130, 95, 65), (mx + 36, my + 2), 5)

        # Terraíta de Pedra gigante avançando da direita com garras e olhos brilhantes
        dx = 525 + int(math.sin(tick * 0.05) * 6)
        dy = 175
        pygame.draw.polygon(
            superficie,
            (22, 28, 42),
            [(dx - 45, dy + 60), (dx - 55, dy - 15), (dx - 15, dy - 52), (dx + 35, dy - 38), (dx + 55, dy + 60)],
        )
        # Chifres e olhos ameaçadores
        pygame.draw.polygon(superficie, (35, 45, 65), [(dx - 35, dy - 35), (dx - 68, dy - 58), (dx - 25, dy - 22)])
        pygame.draw.circle(superficie, (90, 235, 255), (dx - 28, dy - 20), 4)
        pygame.draw.circle(superficie, (90, 235, 255), (dx - 12, dy - 22), 4)

    elif tipo_cena == "homem_pintado":
        pygame.draw.rect(superficie, (8, 12, 24), (0, 240, w, h - 240))
        cx, cy = w // 2, 185

        for raio, vel in ((92, 0.02), (66, -0.03)):
            pts = []
            for i in range(6):
                ang = tick * vel + i * (math.pi / 3)
                pts.append((cx + math.cos(ang) * raio, cy + math.sin(ang) * (raio * 0.55)))
            pygame.draw.polygon(superficie, (60, 210, 255), pts, 2)

        arlen = sprites.get("arlen")
        if arlen:
            flutua = int(math.sin(tick * 0.06) * 3)
            superficie.blit(arlen, arlen.get_rect(center=(cx, cy + 12 + flutua)))

    elif tipo_cena == "reliquias_kaji":
        pygame.draw.rect(superficie, (10, 14, 28), (0, 235, w, h - 235))
        cx, cy = w // 2, 175

        feixe = pygame.Surface((220, 250), pygame.SRCALPHA)
        pygame.draw.polygon(feixe, (70, 220, 255, 45), [(85, 0), (135, 0), (210, 245), (10, 245)])
        superficie.blit(feixe, (cx - 110, 0))

        pulso = int(math.sin(tick * 0.08) * 4)
        pygame.draw.line(superficie, (245, 205, 85), (cx, 95 + pulso), (cx, 225 + pulso), 4)
        pygame.draw.polygon(superficie, (130, 245, 255), [(cx, 72 + pulso), (cx - 9, 98 + pulso), (cx + 9, 98 + pulso)])

        arlen = sprites.get("arlen")
        jardir = sprites.get("jardir")
        if arlen:
            superficie.blit(arlen, arlen.get_rect(center=(cx - 125, 195)))
        if jardir:
            superficie.blit(jardir, jardir.get_rect(center=(cx + 125, 195)))

    # Partículas rúnicas flutuando
    for i in range(14):
        px = int((i * 63 + tick * 0.6) % w)
        py = int((h - ((tick * (0.7 + (i % 3) * 0.3) + i * 29) % h)))
        pygame.draw.rect(superficie, (90, 230, 255), (px, py, 2, 2))

    tela.blit(superficie, rect_cena.topleft)
    pygame.draw.rect(tela, (80, 215, 255), rect_cena, 2, border_radius=6)


def _executar_sequencia(tela, clock, audio, roteiro, sprites):
    largura, altura = tela.get_size()
    fonte_capitulo = pygame.font.SysFont("georgia", 20, bold=True)
    fonte_narracao = pygame.font.SysFont("arial", 20, bold=True)
    fonte_dica = pygame.font.SysFont("arial", 15, bold=True)

    indice_cena = 0
    caracteres_visiveis = 0.0
    tick = 0

    rect_ilustracao = pygame.Rect(65, 62, largura - 130, 315)
    rect_dialogo = pygame.Rect(65, 398, largura - 130, 195)

    while indice_cena < len(roteiro):
        clock.tick(60)
        tick += 1

        cena = roteiro[indice_cena]
        texto_completo = cena["texto"]
        terminou_digitacao = int(caracteres_visiveis) >= len(texto_completo)

        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if evento.type == pygame.KEYDOWN:
                if evento.key == pygame.K_ESCAPE:
                    if audio:
                        audio.tocar_efeito("dialogo")
                    return
                elif evento.key in (pygame.K_SPACE, pygame.K_RETURN, pygame.K_e):
                    if not terminou_digitacao:
                        caracteres_visiveis = float(len(texto_completo))
                    else:
                        indice_cena += 1
                        caracteres_visiveis = 0.0
                        if audio:
                            audio.tocar_efeito("dialogo")
                        if indice_cena >= len(roteiro):
                            return

        if not terminou_digitacao:
            antes = int(caracteres_visiveis)
            caracteres_visiveis = min(float(len(texto_completo)), caracteres_visiveis + 0.85)
            agora = int(caracteres_visiveis)
            if agora > antes and agora % 4 == 0 and audio:
                audio.tocar_efeito("dialogo")

        tela.fill((5, 8, 18))

        titulo_ato = fonte_capitulo.render(cena["titulo"], True, (110, 230, 255))
        tela.blit(titulo_ato, (68, 26))

        contador = fonte_dica.render(f"CENA {indice_cena + 1}/{len(roteiro)}  •  [ESC] PULAR", True, (135, 165, 200))
        tela.blit(contador, contador.get_rect(topright=(largura - 68, 30)))

        _desenhar_cena_ilustrada(tela, rect_ilustracao, cena["ilustracao"], tick, sprites)

        pygame.draw.rect(tela, (10, 16, 34), rect_dialogo, border_radius=8)
        pygame.draw.rect(tela, (80, 215, 255), rect_dialogo, 3, border_radius=8)
        pygame.draw.rect(tela, (25, 95, 145), rect_dialogo.inflate(-8, -8), 1, border_radius=5)

        texto_parcial = texto_completo[: int(caracteres_visiveis)]
        linhas = _quebrar_texto(texto_parcial, fonte_narracao, rect_dialogo.width - 52)
        for i, linha in enumerate(linhas):
            render_linha = fonte_narracao.render(linha, True, (238, 244, 255))
            tela.blit(render_linha, (rect_dialogo.x + 26, rect_dialogo.y + 24 + i * 32))

        if terminou_digitacao and (tick // 25) % 2 == 0:
            avancar = fonte_dica.render("PRESSIONE [ESPAÇO] OU [ENTER] PARA CONTINUAR ▼", True, (120, 240, 255))
            tela.blit(avancar, avancar.get_rect(bottomright=(rect_dialogo.right - 22, rect_dialogo.bottom - 16)))

        pygame.display.flip()


def executar_cutscene_introducao(tela, clock, audio=None):
    """Prólogo: Terraítas, Rancho do Tibbet e a perda da mãe de Arlen."""
    sprites = {"arlen": _carregar_retrato("arlen")}
    roteiro = [
        {
            "titulo": "PRÓLOGO — O RETORNO DA NOITE",
            "ilustracao": "noite_demonios",
            "texto": (
                "Todas as noites, quando o sol se põe sobre Thesa, uma névoa gélida ergue-se do "
                "solo trazendo os Terraítas — demônios de pedra, fogo e vento que caçam tudo o que vive."
            ),
        },
        {
            "titulo": "PRÓLOGO — O RANCHO DO TIBBET",
            "ilustracao": "rancho_tibbet",
            "texto": (
                "No isolado Rancho do Tibbet, o jovem Arlen cresceu entre lavouras e cercas de "
                "guardas pintadas por seu pai, Jeph — acreditando que as runas eram invencíveis."
            ),
        },
        {
            "titulo": "PRÓLOGO — O PREÇO DO MEDO",
            "ilustracao": "tragedia_cachorro",
            "texto": (
                "Certa noite, o cachorro da família ficou preso fora do círculo. Enquanto Jeph "
                "recuava paralisado pelo pavor, a mãe de Arlen correu para salvá-lo — e tombou "
                "diante de um Terraíta. Naquela noite, Arlen jurou nunca mais se esconder."
            ),
        },
    ]
    _executar_sequencia(tela, clock, audio, roteiro, sprites)


def executar_cutscene_transicao_homem_pintado(tela, clock, audio=None):
    """Transição entre o aprendizado com Ragen e o início da jornada adulta de Arlen."""
    sprites = {"arlen": _carregar_retrato("arlen")}
    roteiro = [
        {
            "titulo": "ATO II — O HOMEM PINTADO",
            "ilustracao": "homem_pintado",
            "texto": (
                "Com o conhecimento reunido nos arquivos de Forte Miln e nas estradas ao lado de "
                "Ragen, Arlen compreendeu o que faltava à humanidade: as antigas runas de combate."
            ),
        },
        {
            "titulo": "ATO II — RUMO ÀS RUÍNAS DE ANOCH",
            "ilustracao": "homem_pintado",
            "texto": (
                "Anos depois, com o corpo coberto pelas guardas perdidas, o antigo aprendiz partiu "
                "para o deserto em busca das Ruínas de Anoch e do legado de Kaji."
            ),
        },
    ]
    _executar_sequencia(tela, clock, audio, roteiro, sprites)


def executar_cutscene_final(tela, clock, audio=None):
    """Epílogo exibido ao resgatar a Lança e o Elmo de Kaji nas Ruínas de Anoch."""
    sprites = {
        "arlen": _carregar_retrato("arlen"),
        "jardir": _carregar_retrato("jardir"),
    }
    roteiro = [
        {
            "titulo": "EPÍLOGO — O LEGADO DE KAJI",
            "ilustracao": "reliquias_kaji",
            "texto": (
                "Nas profundezas das Ruínas de Anoch, o selo antigo cedeu. A Lança e o Elmo de Kaji "
                "voltaram a brilhar sob as runas azuis, despertando a memória da Primeira Guerra "
                "contra o Núcleo."
            ),
        },
        {
            "titulo": "EPÍLOGO — O INÍCIO DA GUERRA DA LUZ",
            "ilustracao": "homem_pintado",
            "texto": (
                "Com o Homem Pintado e o Libertador reunidos, Thesa já não precisa apenas se esconder. "
                "A noite ainda pertence aos demônios — mas agora a caçada mudou de lado."
            ),
        },
    ]
    _executar_sequencia(tela, clock, audio, roteiro, sprites)