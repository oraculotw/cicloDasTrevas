import math
import os
import random
import sys
import pygame


def _carregar_imagem_opcional(nome_base, tamanho_max):
    """Procura uma logo ou arte opcional na pasta imagens/ e remove fundo branco se houver."""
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


def _desenhar_texto_snes(tela, fonte, texto, centro, cor_principal, cor_sombra=(12, 10, 20), deslocamento=3):
    """Renderiza texto com sombra dura estilo 16-bit SNES."""
    sombra = fonte.render(texto, True, cor_sombra)
    frente = fonte.render(texto, True, cor_principal)
    tela.blit(sombra, sombra.get_rect(center=(centro[0] + deslocamento, centro[1] + deslocamento)))
    tela.blit(frente, frente.get_rect(center=centro))


def _desenhar_circulo_runico(tela, centro, raio, angulo, alpha=255):
    """Desenha um selo de guardas giratório em pixel/vetor nítido."""
    surf = pygame.Surface((raio * 2 + 20, raio * 2 + 20), pygame.SRCALPHA)
    c = (raio + 10, raio + 10)
    cor_ciano = (70, 225, 255, alpha)
    cor_suave = (30, 140, 190, int(alpha * 0.65))

    pygame.draw.circle(surf, cor_ciano, c, raio, 2)
    pygame.draw.circle(surf, cor_suave, c, int(raio * 0.82), 1)

    # Polígonos internos girando em sentidos opostos
    for lado_mult, r_fator, vertices in ((1, 0.82, 4), (-1, 0.58, 3)):
        pts = []
        for i in range(vertices):
            a = angulo * lado_mult + (i * 2 * math.pi / vertices)
            pts.append((c[0] + math.cos(a) * raio * r_fator, c[1] + math.sin(a) * raio * r_fator))
        pygame.draw.polygon(surf, cor_ciano, pts, 2)

    # Pequenas runas orbitando o anel
    for i in range(8):
        a = -angulo * 0.7 + (i * math.pi / 4)
        rx = int(c[0] + math.cos(a) * raio * 0.91)
        ry = int(c[1] + math.sin(a) * raio * 0.91)
        pygame.draw.circle(surf, (190, 250, 255, alpha), (rx, ry), 3)

    tela.blit(surf, surf.get_rect(center=centro))


def executar_tela_inicio(tela, clock, audio=None):
    """
    Exibe a logo de apresentação e a tela título estilo SNES.
    Retorna True para iniciar o jogo ou False se o jogador fechar/sair.
    """
    largura, altura = tela.get_size()

    fonte_estudio = pygame.font.SysFont("georgia", 28, bold=True)
    fonte_sub_estudio = pygame.font.SysFont("arial", 16, bold=True)
    fonte_titulo = pygame.font.SysFont("georgia", 54, bold=True)
    fonte_subtitulo = pygame.font.SysFont("georgia", 22, bold=True)
    fonte_menu = pygame.font.SysFont("arial", 23, bold=True)
    fonte_rodape = pygame.font.SysFont("arial", 15, bold=True)

    # Se você colocar imagens/logo.png no futuro, ela é exibida automaticamente
    logo_customizada = _carregar_imagem_opcional("logo", (460, 190))
    sprite_arlen = _carregar_imagem_opcional("arlen", (115, 125))

    # --- FASE 1: LOGO DE APRESENTAÇÃO (SPLASH SCREEN) ---
    duracao_splash = 210  # ~3.5 segundos a 60 FPS
    for frame in range(duracao_splash):
        clock.tick(60)
        pular = False
        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                pygame.quit()
                sys.exit()
            if evento.type == pygame.KEYDOWN:
                pular = True
        if pular:
            break

        # Fade-in nos primeiros 45 frames e fade-out nos últimos 45
        if frame < 45:
            alpha = int((frame / 45) * 255)
        elif frame > duracao_splash - 45:
            alpha = int(((duracao_splash - frame) / 45) * 255)
        else:
            alpha = 255

        tela.fill((6, 7, 15))
        _desenhar_circulo_runico(tela, (largura // 2, altura // 2 - 25), 88, frame * 0.025, alpha)

        camada_texto = pygame.Surface((largura, altura), pygame.SRCALPHA)
        t1 = fonte_estudio.render("ORÁCULO STUDIO", True, (240, 210, 120))
        t2 = fonte_sub_estudio.render("APRESENTA UMA CRÔNICA DE THESA", True, (130, 220, 250))
        t1.set_alpha(alpha)
        t2.set_alpha(alpha)
        camada_texto.blit(t1, t1.get_rect(center=(largura // 2, altura // 2 + 100)))
        camada_texto.blit(t2, t2.get_rect(center=(largura // 2, altura // 2 + 132)))
        tela.blit(camada_texto, (0, 0))

        pygame.display.flip()

    # --- FASE 2: TELA DE TÍTULO ESTILO SNES ---
    estrelas = [
        [random.randint(0, largura), random.randint(0, 390), random.uniform(0, 6.28), random.choice((1, 2))]
        for _ in range(75)
    ]
    brasas = [
        [random.randint(0, largura), random.randint(360, altura), random.uniform(-0.4, 0.4), random.uniform(0.6, 1.6)]
        for _ in range(38)
    ]

    opcoes = ["INICIAR JORNADA", "CONTROLES", "SAIR"]
    selecionado = 0
    mostrando_controles = False
    tick = 0

    # Pré-renderiza o céu degradê noturno estilo 16-bit
    fundo_ceu = pygame.Surface((largura, altura))
    for y in range(altura):
        fator = y / altura
        r = int(8 + 22 * (fator ** 1.7))
        g = int(10 + 18 * (fator ** 1.5))
        b = int(28 + 38 * (1 - abs(fator - 0.55)))
        pygame.draw.line(fundo_ceu, (r, g, b), (0, y), (largura, y))

    while True:
        clock.tick(60)
        tick += 1

        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if evento.type == pygame.KEYDOWN:
                if mostrando_controles:
                    if evento.key in (pygame.K_ESCAPE, pygame.K_RETURN, pygame.K_SPACE, pygame.K_e):
                        mostrando_controles = False
                        if audio:
                            audio.tocar_efeito("dialogo")
                    continue

                if evento.key in (pygame.K_UP, pygame.K_w):
                    selecionado = (selecionado - 1) % len(opcoes)
                    if audio:
                        audio.tocar_efeito("dialogo")
                elif evento.key in (pygame.K_DOWN, pygame.K_s):
                    selecionado = (selecionado + 1) % len(opcoes)
                    if audio:
                        audio.tocar_efeito("dialogo")
                elif evento.key in (pygame.K_RETURN, pygame.K_SPACE, pygame.K_e):
                    if audio:
                        audio.tocar_efeito("nucleo")
                    if selecionado == 0:
                        return True
                    elif selecionado == 1:
                        mostrando_controles = True
                    elif selecionado == 2:
                        pygame.quit()
                        sys.exit()

        # 1. Céu e estrelas cintilantes
        tela.blit(fundo_ceu, (0, 0))
        for est in estrelas:
            brilho = int(140 + 115 * math.sin(tick * 0.06 + est[2]))
            pygame.draw.rect(tela, (brilho, brilho, min(255, brilho + 25)), (est[0], est[1], est[3], est[3]))

        # 2. Lua cheia e halo atmosférico
        lua_pos = (735, 130)
        pygame.draw.circle(tela, (30, 42, 75), lua_pos, 66)
        pygame.draw.circle(tela, (235, 232, 210), lua_pos, 42)
        pygame.draw.circle(tela, (210, 206, 185), (722, 120), 9)
        pygame.draw.circle(tela, (215, 212, 192), (748, 142), 6)

        # 3. Silhuetas das montanhas e ruínas no horizonte (paralaxe)
        montanhas_fundo = [(0, 465), (120, 355), (270, 430), (430, 330), (610, 425), (780, 345), (900, 410), (900, 650), (0, 650)]
        pygame.draw.polygon(tela, (14, 18, 36), montanhas_fundo)

        colinas_frente = [(0, 505), (180, 455), (360, 495), (550, 445), (740, 485), (900, 460), (900, 650), (0, 650)]
        pygame.draw.polygon(tela, (9, 11, 22), colinas_frente)

        # Torres em ruínas à esquerda
        pygame.draw.rect(tela, (12, 14, 26), (95, 385, 34, 95))
        pygame.draw.rect(tela, (12, 14, 26), (138, 415, 26, 65))
        pygame.draw.rect(tela, (70, 220, 255), (108, 405, 6, 10))  # Janela com runa brilhante

        # 4. Brasas e poeira mágica subindo da noite
        for b in brasas:
            b[0] += b[2] + math.sin(tick * 0.04 + b[1] * 0.05) * 0.3
            b[1] -= b[3]
            if b[1] < 240:
                b[1] = altura + 10
                b[0] = random.randint(0, largura)
            cor_brasa = (90, 230, 255) if int(b[0]) % 3 == 0 else (255, 165, 60)
            pygame.draw.rect(tela, cor_brasa, (int(b[0]), int(b[1]), 3, 3))

        # 5. Círculo rúnico atrás da logo
        _desenhar_circulo_runico(tela, (largura // 2, 168), 118, tick * 0.012, 150)

        # 6. Logo Principal ("O CICLO DAS TREVAS")
        if logo_customizada:
            tela.blit(logo_customizada, logo_customizada.get_rect(center=(largura // 2, 168)))
        else:
            # Moldura ornamental estilo RPG de Super Nintendo
            caixa_logo = pygame.Rect(165, 92, 570, 142)
            pygame.draw.rect(tela, (14, 16, 30), caixa_logo, border_radius=10)
            pygame.draw.rect(tela, (215, 175, 70), caixa_logo, 3, border_radius=10)
            pygame.draw.rect(tela, (70, 220, 255), caixa_logo.inflate(-10, -10), 1, border_radius=7)

            _desenhar_texto_snes(tela, fonte_subtitulo, "CRÔNICAS DE THESA", (largura // 2, 118), (110, 230, 255), deslocamento=2)
            _desenhar_texto_snes(tela, fonte_titulo, "O CICLO DAS TREVAS", (largura // 2, 166), (250, 210, 95), deslocamento=4)
            _desenhar_texto_snes(tela, fonte_rodape, "O HOMEM PINTADO • EDIÇÃO 16-BIT", (largura // 2, 212), (210, 215, 235), deslocamento=2)

        # 7. Sprite do Arlen em destaque à esquerda do menu
        if sprite_arlen:
            flutuacao = int(math.sin(tick * 0.06) * 3)
            pygame.draw.ellipse(tela, (6, 8, 16), (205, 515, 95, 18))
            tela.blit(sprite_arlen, sprite_arlen.get_rect(midbottom=(252, 522 + flutuacao)))

        # 8. Caixa de Menu estilo SNES
        caixa_menu = pygame.Rect(330, 325, 310, 178)
        pygame.draw.rect(tela, (16, 20, 42), caixa_menu, border_radius=8)
        pygame.draw.rect(tela, (235, 235, 245), caixa_menu, 3, border_radius=8)
        pygame.draw.rect(tela, (70, 160, 220), caixa_menu.inflate(-8, -8), 1, border_radius=5)

        for idx, opcao in enumerate(opcoes):
            y_item = 365 + idx * 48
            esta_ativo = idx == selecionado
            cor = (255, 225, 100) if esta_ativo else (210, 218, 235)
            _desenhar_texto_snes(tela, fonte_menu, opcao, (495, y_item), cor, deslocamento=2)

            if esta_ativo:
                # Cursor losango/runa pulsante à esquerda da opção selecionada
                pulso = int(math.sin(tick * 0.15) * 4)
                cx = 368 + pulso
                pts_cursor = [(cx - 8, y_item), (cx, y_item - 7), (cx + 8, y_item), (cx, y_item + 7)]
                pygame.draw.polygon(tela, (90, 235, 255), pts_cursor)
                pygame.draw.polygon(tela, (255, 255, 255), pts_cursor, 1)

        # 9. Rodapé clássico "PRESSIONE ENTER" piscando
        if (tick // 30) % 2 == 0:
            _desenhar_texto_snes(
                tela,
                fonte_rodape,
                "USE [SETAS] PARA ESCOLHER E [ENTER] PARA CONFIRMAR",
                (largura // 2, 595),
                (150, 225, 255),
                deslocamento=2,
            )

        # 10. Janela modal de Controles (caso o jogador selecione CONTROLES)
        if mostrando_controles:
            overlay = pygame.Surface((largura, altura), pygame.SRCALPHA)
            overlay.fill((4, 6, 14, 200))
            tela.blit(overlay, (0, 0))

            painel = pygame.Rect(190, 150, 520, 350)
            pygame.draw.rect(tela, (16, 22, 46), painel, border_radius=10)
            pygame.draw.rect(tela, (235, 235, 245), painel, 3, border_radius=10)

            _desenhar_texto_snes(tela, fonte_subtitulo, "CONTROLES DA JORNADA", (largura // 2, 188), (250, 210, 95), deslocamento=2)

            linhas = [
                "WASD / Setas  -  Explorar regiões de Thesa",
                "ESPAÇO  -  Golpe corpo a corpo + Disparo Rúnico",
                "E  -  Conversar com NPCs e investigar relíquias",
                "1 / 2  -  Alternar entre Arlen e Jardir",
                "T  -  Avançar ciclo Dia / Noite (teste)",
                "M  -  Silenciar / Ativar áudio",
            ]
            for i, linha in enumerate(linhas):
                _desenhar_texto_snes(tela, fonte_rodape, linha, (largura // 2, 242 + i * 34), (235, 240, 250), deslocamento=1)

            _desenhar_texto_snes(tela, fonte_rodape, "[ESC ou ENTER para voltar]", (largura // 2, 465), (110, 235, 255), deslocamento=1)

        pygame.display.flip()
        