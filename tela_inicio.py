import math
import os
import sys
import pygame


def _carregar_fundo_abertura(tamanho):
    """Procura imagens/fundo_abertura (.jpg, .jpeg ou .png) e ajusta à tela."""
    for ext in (".jpg", ".jpeg", ".png"):
        caminho = os.path.join("imagens", "fundo_abertura" + ext)
        if os.path.exists(caminho):
            img = pygame.image.load(caminho).convert()
            return pygame.transform.smoothscale(img, tamanho)
    return None


def _desenhar_texto_snes(tela, fonte, texto, centro, cor_principal, cor_sombra=(8, 12, 24), deslocamento=2):
    sombra = fonte.render(texto, True, cor_sombra)
    frente = fonte.render(texto, True, cor_principal)
    tela.blit(sombra, sombra.get_rect(center=(centro[0] + deslocamento, centro[1] + deslocamento)))
    tela.blit(frente, frente.get_rect(center=centro))


def executar_tela_inicio(tela, clock, audio=None):
    """
    Exibe a arte rúnica do Maneta como tela de abertura e abre o menu estilo SNES
    assim que o jogador pressionar qualquer tecla.
    """
    largura, altura = tela.get_size()
    fundo = _carregar_fundo_abertura((largura, altura))

    fonte_menu = pygame.font.SysFont("arial", 22, bold=True)
    fonte_titulo = pygame.font.SysFont("georgia", 24, bold=True)
    fonte_rodape = pygame.font.SysFont("arial", 15, bold=True)

    # Camada escura para o fade-in inicial
    overlay_fade = pygame.Surface((largura, altura))
    overlay_fade.fill((4, 8, 18))

    # Brilho ciano pulsante nas bordas rúnicas
    borda_brilho = pygame.Surface((largura, altura), pygame.SRCALPHA)

    etapa = "abertura"  # "abertura" -> aguarda tecla | "menu" -> opções SNES
    opcoes = ["INICIAR JORNADA", "CONTROLES", "SAIR"]
    selecionado = 0
    mostrando_controles = False
    tick = 0

    while True:
        clock.tick(60)
        tick += 1

        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if evento.type == pygame.KEYDOWN or evento.type == pygame.MOUSEBUTTONDOWN:
                if etapa == "abertura":
                    if audio:
                        audio.tocar_efeito("nucleo")
                    etapa = "menu"
                    continue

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

        # 1. Desenha a imagem de abertura
        if fundo:
            tela.blit(fundo, (0, 0))
        else:
            tela.fill((6, 12, 24))
            _desenhar_texto_snes(
                tela,
                fonte_menu,
                "Salve a imagem em imagens/fundo_abertura.jpg",
                (largura // 2, altura // 2),
                (110, 225, 255),
            )

        # 2. Pulso suave de luz azul nas runas das bordas
        alpha_pulso = int(35 + 30 * math.sin(tick * 0.06))
        borda_brilho.fill((0, 0, 0, 0))
        pygame.draw.rect(borda_brilho, (60, 210, 255, alpha_pulso), (0, 0, largura, altura), 14)
        tela.blit(borda_brilho, (0, 0))

        # 3. Fade-in suave nos primeiros 40 frames
        if tick < 40:
            overlay_fade.set_alpha(int(255 * (1 - tick / 40)))
            tela.blit(overlay_fade, (0, 0))

        # 4. Menu estilo SNES após pressionar qualquer tecla
        if etapa == "menu":
            caixa_menu = pygame.Rect(465, 395, 310, 165)
            sombra_caixa = pygame.Surface((caixa_menu.width, caixa_menu.height), pygame.SRCALPHA)
            sombra_caixa.fill((6, 12, 28, 225))
            tela.blit(sombra_caixa, caixa_menu.topleft)

            pygame.draw.rect(tela, (80, 215, 255), caixa_menu, 3, border_radius=8)
            pygame.draw.rect(tela, (25, 95, 145), caixa_menu.inflate(-8, -8), 1, border_radius=5)

            for idx, opcao in enumerate(opcoes):
                y_item = 432 + idx * 44
                ativo = idx == selecionado
                cor = (130, 240, 255) if ativo else (215, 228, 245)
                _desenhar_texto_snes(tela, fonte_menu, opcao, (632, y_item), cor)

                if ativo:
                    pulso = int(math.sin(tick * 0.15) * 4)
                    cx = 502 + pulso
                    losango = [(cx - 8, y_item), (cx, y_item - 7), (cx + 8, y_item), (cx, y_item + 7)]
                    pygame.draw.polygon(tela, (90, 235, 255), losango)
                    pygame.draw.polygon(tela, (255, 255, 255), losango, 1)

        # 5. Janela modal de Controles
        if mostrando_controles:
            escuro = pygame.Surface((largura, altura), pygame.SRCALPHA)
            escuro.fill((4, 8, 18, 210))
            tela.blit(escuro, (0, 0))

            painel = pygame.Rect(190, 150, 520, 350)
            pygame.draw.rect(tela, (10, 18, 36), painel, border_radius=10)
            pygame.draw.rect(tela, (80, 215, 255), painel, 3, border_radius=10)

            _desenhar_texto_snes(tela, fonte_titulo, "CONTROLES DA JORNADA", (largura // 2, 188), (130, 240, 255))

            linhas = [
                "WASD / Setas  -  Explorar regiões de Thesa",
                "ESPAÇO  -  Golpe corpo a corpo + Disparo Rúnico",
                "E  -  Conversar com NPCs e investigar relíquias",
                "1 / 2  -  Alternar entre Arlen e Jardir",
                "T  -  Avançar ciclo Dia / Noite (teste)",
                "M  -  Silenciar / Ativar áudio",
            ]
            for i, linha in enumerate(linhas):
                _desenhar_texto_snes(tela, fonte_rodape, linha, (largura // 2, 242 + i * 34), (235, 242, 255), deslocamento=1)

            _desenhar_texto_snes(tela, fonte_rodape, "[ESC ou ENTER para voltar]", (largura // 2, 465), (110, 235, 255), deslocamento=1)

        pygame.display.flip()
        