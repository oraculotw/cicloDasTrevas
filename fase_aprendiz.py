import math
import os
import random
import sys
import pygame


def _carregar_sprite_opcional(nome_base, tamanho=(46, 52)):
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
            return pygame.transform.smoothscale(img, tamanho)
    return None


def _quebrar_texto(texto, fonte, largura_max):
    palavras = texto.split(" ")
    linhas = []
    atual = ""
    for p in palavras:
        teste = f"{atual} {p}".strip()
        if fonte.size(teste)[0] <= largura_max:
            atual = teste
        else:
            if atual:
                linhas.append(atual)
            atual = p
    if atual:
        linhas.append(atual)
    return linhas


def executar_fase_aprendiz(tela, clock, audio=None):
    """
    Ato I Jogável: Jovem Arlen viaja como aprendiz do Mensageiro Ragen até o Forte Miln,
    usa estacas rúnicas portáteis para sobreviver à noite e aprende a Lore de Thesa.
    """
    largura, altura = tela.get_size()
    fonte = pygame.font.SysFont("arial", 18, bold=True)
    fonte_titulo = pygame.font.SysFont("georgia", 20, bold=True)
    fonte_dialogo = pygame.font.SysFont("arial", 19, bold=True)

    sprite_demonio = _carregar_sprite_opcional("demonio_terra", (48, 48))

    # Jogador (Jovem Arlen - túnica de aprendiz azul-escura)
    arlen = pygame.Rect(85, 340, 34, 42)
    vida = 100
    invulneravel = 0
    estacas_disponiveis = 4
    estacas_ativas = []  # [{"pos": (x, y), "tempo": 600}]

    # Ragen (Mensageiro veterano) e carroça
    ragen = pygame.Rect(145, 315, 36, 44)
    destino_forte_x = 760
    chegou_no_forte = False

    # Obstáculos naturais da estrada (rochas e árvores)
    obstaculos = [
        pygame.Rect(240, 170, 75, 55),
        pygame.Rect(390, 440, 85, 60),
        pygame.Rect(520, 195, 70, 55),
        pygame.Rect(615, 425, 80, 60),
    ]

    # Portões e muralha do Forte Miln à direita
    muralha_norte = pygame.Rect(735, 70, 165, 195)
    muralha_sul = pygame.Rect(735, 415, 165, 235)
    zona_forte = pygame.Rect(745, 265, 145, 150)

    # Demônios na estrada
    demonios = [
        {"rect": pygame.Rect(340, 120, 40, 40), "vel": 1.65},
        {"rect": pygame.Rect(495, 535, 40, 40), "vel": 1.75},
        {"rect": pygame.Rect(645, 125, 40, 40), "vel": 1.85},
    ]

    # Diálogo de Lore com Ragen dentro do Forte Miln
    falas_lore_ragen = [
        (
            "RAGEN (MENSAGEIRO)",
            "Bom trabalho na estrada, garoto! Poucos aprendizes mantêm a calma quando a névoa "
            "sobe e as estacas rúnicas começam a estalar.",
        ),
        (
            "RAGEN — A PRIMEIRA GUERRA",
            "Escute bem a história de Thesa: há três mil anos, a humanidade não se escondia atrás "
            "de muros. Guerreiros liderados por Kaji lutavam de igual para igual contra o Núcleo.",
        ),
        (
            "RAGEN — AS GUARDAS PERDIDAS",
            "Naquele tempo, existiam runas de combate capazes de ferir e destruir os Terraítas. "
            "Mas com os séculos de medo, os segredos foram esquecidos — sobraram apenas as guardas "
            "de defesa.",
        ),
        (
            "RAGEN — O CAMINHO DE ARLEN",
            "Aqui nos arquivos do Forte Miln estão os mapas antigos do deserto de Krasia e das "
            "Ruínas de Anoch. Estude-os bem, Arlen... pois algo me diz que você não nasceu para "
            "apenas fugir da noite.",
        ),
    ]

    indice_fala = 0
    dialogo_aberto = True
    fala_inicial = (
        "RAGEN (MENSAGEIRO)",
        "A noite está caindo na estrada para Forte Miln! Siga-me para o leste [WASD/Setas]. "
        "Se um demônio se aproximar, aperte [ESPAÇO] para cravar uma Estaca Rúnica no chão!",
    )
    fala_atual = fala_inicial

    tick = 0
    banner = "Objetivo: Acompanhe Ragen até os portões do Forte Miln (leste)"
    tempo_banner = 260

    while True:
        clock.tick(60)
        tick += 1

        perto_ragen = math.hypot(arlen.centerx - ragen.centerx, arlen.centery - ragen.centery) < 85

        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if evento.type == pygame.KEYDOWN:
                if evento.key == pygame.K_F9:
                    # Atalho rápido de desenvolvedor caso queira pular a fase
                    return

                if dialogo_aberto:
                    if evento.key in (pygame.K_SPACE, pygame.K_RETURN, pygame.K_e):
                        if audio:
                            audio.tocar_efeito("dialogo")
                        if chegou_no_forte:
                            indice_fala += 1
                            if indice_fala < len(falas_lore_ragen):
                                fala_atual = falas_lore_ragen[indice_fala]
                            else:
                                if audio:
                                    audio.tocar_efeito("reliquia")
                                return  # Concluiu o Ato I e segue para o jogo principal!
                        else:
                            dialogo_aberto = False
                    continue

                if evento.key == pygame.K_SPACE:
                    if estacas_disponiveis > 0:
                        estacas_disponiveis -= 1
                        estacas_ativas.append({"pos": arlen.center, "tempo": 660})
                        if audio:
                            audio.tocar_efeito("runa")
                        banner = f"Estaca rúnica ativada! ({estacas_disponiveis} restantes)"
                        tempo_banner = 130
                    else:
                        banner = "Sem estacas! Corra para a luz do Forte Miln!"
                        tempo_banner = 130

                elif evento.key == pygame.K_e and perto_ragen:
                    if audio:
                        audio.tocar_efeito("dialogo")
                    dialogo_aberto = True
                    if chegou_no_forte:
                        indice_fala = 0
                        fala_atual = falas_lore_ragen[0]
                    else:
                        fala_atual = fala_inicial

                elif evento.key == pygame.K_r and vida <= 0:
                    # Reinicia a fase de aprendiz
                    arlen.topleft = (85, 340)
                    ragen.topleft = (145, 315)
                    vida = 100
                    estacas_disponiveis = 4
                    estacas_ativas.clear()
                    demonios = [
                        {"rect": pygame.Rect(340, 120, 40, 40), "vel": 1.65},
                        {"rect": pygame.Rect(495, 535, 40, 40), "vel": 1.75},
                        {"rect": pygame.Rect(645, 125, 40, 40), "vel": 1.85},
                    ]

        if vida > 0 and not dialogo_aberto:
            if invulneravel > 0:
                invulneravel -= 1

            # Movimento do jovem Arlen
            teclas = pygame.key.get_pressed()
            dx = (teclas[pygame.K_d] or teclas[pygame.K_RIGHT]) - (teclas[pygame.K_a] or teclas[pygame.K_LEFT])
            dy = (teclas[pygame.K_s] or teclas[pygame.K_DOWN]) - (teclas[pygame.K_w] or teclas[pygame.K_UP])

            if dx != 0 and dy != 0:
                dx *= 0.7071
                dy *= 0.7071

            paredes_totais = obstaculos + [muralha_norte, muralha_sul]

            arlen.x += int(dx * 3.4)
            arlen.clamp_ip(pygame.Rect(10, 70, largura - 20, altura - 80))
            for p in paredes_totais:
                if arlen.colliderect(p):
                    if dx > 0:
                        arlen.right = p.left
                    elif dx < 0:
                        arlen.left = p.right

            arlen.y += int(dy * 3.4)
            arlen.clamp_ip(pygame.Rect(10, 70, largura - 20, altura - 80))
            for p in paredes_totais:
                if arlen.colliderect(p):
                    if dy > 0:
                        arlen.bottom = p.top
                    elif dy < 0:
                        arlen.top = p.bottom

            # Ragen avança pela estrada até o portão do Forte Miln
            if ragen.x < destino_forte_x:
                ragen.x += 1
                alvo_y = 330 + int(math.sin(tick * 0.03) * 18)
                if ragen.y < alvo_y:
                    ragen.y += 1
                elif ragen.y > alvo_y:
                    ragen.y -= 1

            # Verifica se Arlen alcançou o Forte Miln
            if arlen.colliderect(zona_forte) and not chegou_no_forte:
                chegou_no_forte = True
                ragen.topleft = (795, 315)
                dialogo_aberto = True
                indice_fala = 0
                fala_atual = falas_lore_ragen[0]
                if audio:
                    audio.tocar_efeito("nucleo")

            # Atualiza duração das estacas rúnicas
            for est in estacas_ativas[:]:
                est["tempo"] -= 1
                if est["tempo"] <= 0:
                    estacas_ativas.remove(est)

            # Verifica se Arlen está protegido por uma estaca ou pelo portão do Forte
            protegido = arlen.colliderect(zona_forte)
            for est in estacas_ativas:
                if math.hypot(arlen.centerx - est["pos"][0], arlen.centery - est["pos"][1]) < 95:
                    protegido = True
                    break

            # IA dos demônios na estrada (fogem das zonas rúnicas)
            for dem in demonios:
                repelido = False
                for est in estacas_ativas:
                    dist_est = math.hypot(dem["rect"].centerx - est["pos"][0], dem["rect"].centery - est["pos"][1])
                    if dist_est < 105:
                        ang = math.atan2(dem["rect"].centery - est["pos"][1], dem["rect"].centerx - est["pos"][0])
                        dem["rect"].x += int(math.cos(ang) * 3)
                        dem["rect"].y += int(math.sin(ang) * 3)
                        repelido = True
                        break

                if not repelido and not protegido and not chegou_no_forte:
                    dist_arlen = math.hypot(arlen.centerx - dem["rect"].centerx, arlen.centery - dem["rect"].centery)
                    if dist_arlen < 270:
                        ang = math.atan2(arlen.centery - dem["rect"].centery, arlen.centerx - dem["rect"].centerx)
                        dem["rect"].x += int(math.cos(ang) * dem["vel"])
                        dem["rect"].y += int(math.sin(ang) * dem["vel"])

                if dem["rect"].colliderect(arlen) and invulneravel == 0 and not protegido:
                    vida -= 25
                    invulneravel = 60
                    if audio:
                        audio.tocar_efeito("dano")

        # --- RENDERIZAÇÃO DA FASE ---
        tela.fill((10, 14, 26))

        # Estrada real cortando o mapa de oeste a leste
        pygame.draw.rect(tela, (26, 28, 42), (0, 275, largura, 130))
        pygame.draw.line(tela, (42, 48, 72), (0, 275), (largura, 275), 2)
        pygame.draw.line(tela, (42, 48, 72), (0, 405), (largura, 405), 2)

        # Zona segura do Forte Miln
        pygame.draw.rect(tela, (18, 38, 62), zona_forte)
        pygame.draw.rect(tela, (70, 215, 255), zona_forte, 2)

        # Muralhas de pedra do Forte Miln
        for m in (muralha_norte, muralha_sul):
            pygame.draw.rect(tela, (34, 40, 56), m)
            pygame.draw.rect(tela, (80, 140, 185), m, 2)
            # Tochas rúnicas no portão
            pygame.draw.circle(tela, (80, 230, 255), (m.left + 12, m.bottom - 12 if m == muralha_norte else m.top + 12), 6)

        # Rochas e árvores da estrada
        for obs in obstaculos:
            pygame.draw.rect(tela, (16, 24, 38), obs, border_radius=12)
            pygame.draw.rect(tela, (32, 48, 70), obs, 2, border_radius=12)

        # Círculos de proteção das Estacas Rúnicas ativas
        for est in estacas_ativas:
            cx, cy = est["pos"]
            surf_luz = pygame.Surface((200, 200), pygame.SRCALPHA)
            pygame.draw.circle(surf_luz, (50, 205, 255, 42), (100, 100), 92)
            pygame.draw.circle(surf_luz, (90, 235, 255, 190), (100, 100), 92, 2)
            tela.blit(surf_luz, (cx - 100, cy - 100))
            pygame.draw.rect(tela, (200, 175, 110), (cx - 3, cy - 12, 6, 24))
            pygame.draw.circle(tela, (130, 245, 255), (cx, cy - 12), 4)

        # Desenha Ragen (Mensageiro com capa azul e bolsa de cartas)
        pygame.draw.rect(tela, (25, 65, 125), ragen, border_radius=6)
        pygame.draw.circle(tela, (230, 195, 160), (ragen.centerx, ragen.y + 8), 9)
        pygame.draw.rect(tela, (235, 195, 75), (ragen.x + 6, ragen.y + 18, 24, 6))
        tag_ragen = fonte.render("Ragen", True, (130, 230, 255))
        tela.blit(tag_ragen, tag_ragen.get_rect(center=(ragen.centerx, ragen.y - 14)))

        # Desenha Jovem Arlen
        if invulneravel == 0 or (tick // 4) % 2 == 0:
            pygame.draw.rect(tela, (45, 120, 195), arlen, border_radius=6)
            pygame.draw.circle(tela, (235, 200, 165), (arlen.centerx, arlen.y + 8), 8)
            pygame.draw.rect(tela, (110, 235, 255), (arlen.x + 4, arlen.y + 16, 26, 4))

        # Desenha Demônios na estrada
        for dem in demonios:
            if sprite_demonio:
                tela.blit(sprite_demonio, dem["rect"].topleft)
            else:
                pygame.draw.rect(tela, (30, 35, 52), dem["rect"], border_radius=8)
                pygame.draw.circle(tela, (90, 235, 255), (dem["rect"].x + 12, dem["rect"].y + 14), 3)
                pygame.draw.circle(tela, (90, 235, 255), (dem["rect"].x + 28, dem["rect"].y + 14), 3)

        # HUD superior
        pygame.draw.rect(tela, (12, 18, 36), (15, 12, 870, 46), border_radius=8)
        pygame.draw.rect(tela, (70, 200, 255), (15, 12, 870, 46), 2, border_radius=8)
        hud_esq = fonte.render(f"ATO I: APRENDIZ DE RAGEN  |  HP: {max(0, vida)}", True, (240, 245, 255))
        hud_dir = fonte.render(f"Estacas Rúnicas [ESPAÇO]: {estacas_disponiveis}  |  Destino: Forte Miln →", True, (110, 235, 255))
        tela.blit(hud_esq, (28, 24))
        tela.blit(hud_dir, (425, 24))

        if tempo_banner > 0 and not dialogo_aberto:
            tempo_banner -= 1
            pygame.draw.rect(tela, (14, 20, 40), (170, 68, 560, 34), border_radius=6)
            msg_b = fonte.render(banner, True, (130, 240, 255))
            tela.blit(msg_b, msg_b.get_rect(center=(450, 85)))

        # Caixa de diálogo com Ragen
        if dialogo_aberto:
            caixa = pygame.Rect(65, 455, 770, 170)
            pygame.draw.rect(tela, (10, 16, 34), caixa, border_radius=8)
            pygame.draw.rect(tela, (80, 215, 255), caixa, 3, border_radius=8)

            autor, texto = fala_atual
            render_autor = fonte_titulo.render(autor, True, (110, 235, 255))
            tela.blit(render_autor, (caixa.x + 22, caixa.y + 14))

            linhas = _quebrar_texto(texto, fonte_dialogo, caixa.width - 44)
            for i, linha in enumerate(linhas):
                render_l = fonte_dialogo.render(linha, True, (240, 245, 255))
                tela.blit(render_l, (caixa.x + 22, caixa.y + 48 + i * 28))

            dica = fonte.render("[ESPAÇO / ENTER] Continuar", True, (120, 235, 255))
            tela.blit(dica, dica.get_rect(bottomright=(caixa.right - 20, caixa.bottom - 12)))

        if vida <= 0:
            aviso = fonte_titulo.render("A NOITE ALCANÇOU O APRENDIZ! Pressione R para tentar novamente", True, (255, 95, 95))
            tela.blit(aviso, aviso.get_rect(center=(450, 325)))

        pygame.display.flip()