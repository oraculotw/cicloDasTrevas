import math
import sys
import pygame
from mapa import Mapa, MUNDO
from jogador import Jogador
from inimigos import Demonio
from npcs import GerenciadorNarrativa
from audio import GerenciadorAudio
from tela_inicio import executar_tela_inicio
from cutscenes import (
    executar_cutscene_introducao,
    executar_cutscene_transicao_homem_pintado,
    executar_cutscene_final,
)
from fase_aprendiz import executar_fase_aprendiz

pygame.init()
tela = pygame.display.set_mode((900, 650))
pygame.display.set_caption("Ciclo das Trevas")
clock = pygame.time.Clock()
fonte = pygame.font.SysFont("arial", 19, bold=True)
fonte_aviso = pygame.font.SysFont("arial", 17, bold=True)

# Posições e tipos de Terraítas em cada sala: (x, y, tipo)
SPAWNS_DEMONIOS = {
    (0, 0): [(360, 210, "ar"), (710, 410, "terra")],
    (1, 0): [(620, 320, "ar"), (240, 420, "terra")],
    (0, 1): [(320, 220, "ar"), (340, 490, "terra")],
    (0, 2): [],  # Fort Krasia é protegida pelas muralhas rúnicas e pelos Sharum
    (1, 1): [(620, 240, "fogo"), (600, 420, "terra")],  # Guardiões das Ruínas de Anoch
}

# Coordenada do sarcófago na câmara nordeste das Ruínas de Anoch (1, 1)
POS_TUMBA_KAJI = (775, 210)


def criar_demonios_sala(sx, sy):
    return [Demonio(x, y, tipo) for x, y, tipo in SPAWNS_DEMONIOS.get((sx, sy), [])]


def criar_mascara_luz(raio):
    """Cria um gradiente circular suave para perfurar a escuridão da noite."""
    superficie = pygame.Surface((raio * 2, raio * 2), pygame.SRCALPHA)
    for r in range(raio, 0, -4):
        alpha = int(255 * (1 - (r / raio) ** 1.6))
        pygame.draw.circle(superficie, (0, 0, 0, alpha), (raio, raio), r)
    return superficie


LUZ_JOGADOR = criar_mascara_luz(130)
LUZ_SANTUARIO = criar_mascara_luz(175)
LUZ_RUNA = criar_mascara_luz(75)
camada_escuridao = pygame.Surface((900, 650), pygame.SRCALPHA)

DURACAO_CICLO = 1800  # 30 segundos por ciclo completo (60 FPS)
tempo_ciclo = 0
escuridao = 0
eh_noite = False

sala_x, sala_y = 0, 0
mapa_atual = Mapa(MUNDO[(sala_x, sala_y)], (sala_x, sala_y))
jogador = Jogador(100, 260, "arlen")
jogador.garantir_posicao_livre(mapa_atual.paredes)

narrativa = GerenciadorNarrativa()
audio = GerenciadorAudio()
demonios = []
espolios = []  # Núcleos demoníacos caídos no chão
era_noite = False
mostrar_colisoes = False
reliquias_resgatadas = False
tempo_mensagem = 0
texto_mensagem = ""

# Fluxo narrativo inicial: Abertura -> Prólogo -> Fase Aprendiz de Ragen -> Transição Ato II
executar_tela_inicio(tela, clock, audio)
executar_cutscene_introducao(tela, clock, audio)
executar_fase_aprendiz(tela, clock, audio)
executar_cutscene_transicao_homem_pintado(tela, clock, audio)


def mostrar_banner(texto, duracao=210):
    global texto_mensagem, tempo_mensagem
    texto_mensagem = texto
    tempo_mensagem = duracao


while True:
    clock.tick(60)
    npc_perto = narrativa.npc_proximo(sala_x, sala_y, jogador.rect)
    perto_tumba = (
        (sala_x, sala_y) == (1, 1)
        and not reliquias_resgatadas
        and math.hypot(
            jogador.rect.centerx - POS_TUMBA_KAJI[0],
            jogador.rect.centery - POS_TUMBA_KAJI[1],
        ) < 95
    )

    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            pygame.quit()
            sys.exit()

        if evento.type == pygame.KEYDOWN:
            # Se houver um diálogo aberto, [E] ou [ESPAÇO] avança a fala
            if narrativa.dialogo_ativo:
                if evento.key in (pygame.K_e, pygame.K_SPACE, pygame.K_RETURN):
                    msg_retorno = narrativa.avancar_dialogo(jogador)
                    if msg_retorno:
                        mostrar_banner(msg_retorno, 240)
                        if "Ervas" in msg_retorno:
                            audio.tocar_efeito("cura")
                        elif "Melodia" in msg_retorno:
                            audio.tocar_efeito("bencao")
                        elif "Mapa" in msg_retorno:
                            audio.tocar_efeito("nucleo")
                    else:
                        audio.tocar_efeito("dialogo")
                elif evento.key == pygame.K_ESCAPE:
                    narrativa.dialogo_ativo = None
                continue

            if evento.key == pygame.K_1:
                jogador.personagem = "arlen"
                jogador.configurar_heroi()
            elif evento.key == pygame.K_2:
                jogador.personagem = "jardir"
                jogador.configurar_heroi()
            elif evento.key == pygame.K_SPACE:
                if jogador.cooldown_ataque == 0:
                    audio.tocar_efeito("ataque")
                    audio.tocar_efeito("runa")
                jogador.atacar()
            elif evento.key == pygame.K_e:
                if npc_perto:
                    audio.tocar_efeito("dialogo")
                    narrativa.iniciar_conversa(npc_perto, reliquias_resgatadas)
                elif perto_tumba:
                    reliquias_resgatadas = True
                    jogador.personagem = "jardir"
                    jogador.configurar_heroi()
                    jogador.vida = max(jogador.vida, 150)
                    audio.tocar_efeito("reliquia")
                    executar_cutscene_final(tela, clock, audio)
                    mostrar_banner("Lança e Elmo de Kaji resgatados! Jardir assumiu o combate!", 260)
            elif evento.key == pygame.K_t:
                tempo_ciclo = (DURACAO_CICLO // 2) if not era_noite else 0
            elif evento.key == pygame.K_m:
                mutado = audio.alternar_mudo()
                mostrar_banner("Áudio silenciado" if mutado else "Áudio ativado", 120)
            elif evento.key == pygame.K_F1:
                mostrar_colisoes = not mostrar_colisoes
            elif evento.key == pygame.K_r and jogador.vida <= 0:
                sala_x, sala_y = 0, 0
                mapa_atual = Mapa(MUNDO[(sala_x, sala_y)], (sala_x, sala_y))
                jogador = Jogador(100, 260, "arlen")
                jogador.garantir_posicao_livre(mapa_atual.paredes)
                narrativa = GerenciadorNarrativa()
                audio.musica_atual = None
                tempo_ciclo = 0
                era_noite = False
                reliquias_resgatadas = False
                tempo_mensagem = 0
                demonios = []
                espolios = []

    if jogador.vida > 0 and not narrativa.dialogo_ativo:
        tempo_ciclo = (tempo_ciclo + 1) % DURACAO_CICLO
        progresso = (tempo_ciclo / DURACAO_CICLO) * 2 * math.pi
        fator_noite = (1 - math.cos(progresso)) / 2
        escuridao = int(fator_noite * 205)
        eh_noite = fator_noite > 0.55

        audio.atualizar_trilha(sala_x, sala_y, eh_noite)

        if eh_noite and not era_noite:
            demonios = criar_demonios_sala(sala_x, sala_y)
        elif not eh_noite and era_noite:
            demonios.clear()
        era_noite = eh_noite

        teclas = pygame.key.get_pressed()
        jogador.mover(teclas, mapa_atual.paredes)
        jogador.atualizar_combate(mapa_atual.paredes)

        # Transições entre as salas
        trocou_sala = False
        if jogador.rect.centerx > 900:
            # Bloqueia as Ruínas de Anoch (1, 1) até comprar o mapa com Abban
            if (sala_x, sala_y) == (0, 1) and not narrativa.tem_mapa_anoch:
                jogador.rect.right = 895
                if tempo_mensagem == 0:
                    mostrar_banner("Areias enganosas bloqueiam o leste. Compre o mapa com Abban em Fort Krasia!", 180)
            elif (sala_x + 1, sala_y) in MUNDO:
                sala_x += 1
                jogador.rect.left = 15
                trocou_sala = True
            else:
                jogador.rect.right = 900
        elif jogador.rect.centerx < 0:
            if (sala_x - 1, sala_y) in MUNDO:
                sala_x -= 1
                jogador.rect.right = 885
                trocou_sala = True
            else:
                jogador.rect.left = 0

        if jogador.rect.centery > 650:
            if (sala_x, sala_y) == (0, 2):
                sala_x, sala_y = 0, 1
                jogador.rect.center = (520, 595)
                trocou_sala = True
            elif (sala_x, sala_y + 1) in MUNDO:
                sala_y += 1
                if (sala_x, sala_y) == (0, 2):
                    jogador.rect.center = (450, 585)
                else:
                    jogador.rect.top = 15
                trocou_sala = True
            else:
                jogador.rect.bottom = 650
        elif jogador.rect.centery < 0:
            if (sala_x, sala_y - 1) in MUNDO:
                sala_y -= 1
                jogador.rect.bottom = 635
                trocou_sala = True
            else:
                jogador.rect.top = 0

        if trocou_sala:
            mapa_atual = Mapa(MUNDO[(sala_x, sala_y)], (sala_x, sala_y))
            jogador.garantir_posicao_livre(mapa_atual.paredes)
            jogador.projeteis.clear()
            espolios.clear()
            demonios = criar_demonios_sala(sala_x, sala_y) if eh_noite else []

        jogador.protegido = jogador.rect.collidelist(mapa_atual.zonas_guarda) != -1

        for demonio in demonios[:]:
            demonio.mover(jogador, mapa_atual.paredes, mapa_atual.zonas_guarda)

            if jogador.ataque_rect and demonio.rect.colliderect(jogador.ataque_rect):
                if demonio not in jogador.atingidos_no_golpe:
                    demonio.vida -= 35 + narrativa.bonus_dano
                    jogador.atingidos_no_golpe.add(demonio)
                    audio.tocar_efeito("acerto")

            for p in jogador.projeteis[:]:
                if demonio.rect.colliderect(p["rect"]):
                    demonio.vida -= 25 + narrativa.bonus_dano
                    jogador.projeteis.remove(p)
                    audio.tocar_efeito("acerto")

            if demonio.vida <= 0:
                audio.tocar_efeito("demonio_morre")
                espolios.append({
                    "rect": pygame.Rect(demonio.rect.centerx - 10, demonio.rect.centery - 10, 20, 20),
                    "pulso": 0,
                })
                demonios.remove(demonio)
                continue

            if demonio.rect.colliderect(jogador.rect) and jogador.invulneravel == 0:
                jogador.vida -= demonio.dano
                jogador.invulneravel = 60
                audio.tocar_efeito("dano")

        # Coleta de Núcleos Demoníacos no chão
        for drop in espolios[:]:
            drop["pulso"] = (drop["pulso"] + 1) % 60
            if jogador.rect.colliderect(drop["rect"]):
                narrativa.nucleos_demoniacos += 1
                espolios.remove(drop)
                audio.tocar_efeito("nucleo")
                mostrar_banner(f"Núcleo Demoníaco coletado! ({narrativa.nucleos_demoniacos}/3 para o Mapa de Anoch)", 160)

    # Renderização do mundo
    tela.fill((0, 0, 0))
    mapa_atual.desenhar(tela, mostrar_colisoes)

    # Desenha Núcleos Demoníacos caídos no chão
    for drop in espolios:
        raio_extra = 2 if drop["pulso"] < 30 else 0
        centro = drop["rect"].center
        pygame.draw.circle(tela, (0, 180, 255), centro, 9 + raio_extra)
        pygame.draw.circle(tela, (210, 250, 255), centro, 5)

    narrativa.desenhar_npcs(tela, sala_x, sala_y, jogador.rect)

    for demonio in demonios:
        demonio.desenhar(tela)

    jogador.desenhar(tela)

    # Renderização da iluminação noturna
    if escuridao > 10:
        camada_escuridao.fill((8, 10, 26, escuridao))

        camada_escuridao.blit(
            LUZ_JOGADOR,
            LUZ_JOGADOR.get_rect(center=jogador.rect.center),
            special_flags=pygame.BLEND_RGBA_SUB,
        )

        if mapa_atual.zonas_guarda:
            centro_x = sum(z.centerx for z in mapa_atual.zonas_guarda) // len(mapa_atual.zonas_guarda)
            centro_y = sum(z.centery for z in mapa_atual.zonas_guarda) // len(mapa_atual.zonas_guarda)
            camada_escuridao.blit(
                LUZ_SANTUARIO,
                LUZ_SANTUARIO.get_rect(center=(centro_x, centro_y)),
                special_flags=pygame.BLEND_RGBA_SUB,
            )

        for p in jogador.projeteis:
            camada_escuridao.blit(
                LUZ_RUNA,
                LUZ_RUNA.get_rect(center=p["rect"].center),
                special_flags=pygame.BLEND_RGBA_SUB,
            )

        for drop in espolios:
            camada_escuridao.blit(
                LUZ_RUNA,
                LUZ_RUNA.get_rect(center=drop["rect"].center),
                special_flags=pygame.BLEND_RGBA_SUB,
            )

        tela.blit(camada_escuridao, (0, 0))

    # HUD principal (Herói, HP, Período e Núcleos)
    pygame.draw.rect(tela, (20, 20, 25), (15, 15, 490, 48), border_radius=8)
    periodo = "NOITE" if eh_noite else "DIA"
    cor_periodo = (110, 220, 255) if eh_noite else (255, 215, 90)

    texto_heroi = fonte.render(f"{jogador.personagem.upper()} | HP: {max(0, jogador.vida)}", True, (255, 255, 255))
    texto_periodo = fonte.render(periodo, True, cor_periodo)
    texto_nucleos = fonte.render(f"Núcleos: {narrativa.nucleos_demoniacos}", True, (110, 235, 255))
    tela.blit(texto_heroi, (28, 27))
    tela.blit(texto_periodo, (245, 27))
    tela.blit(texto_nucleos, (345, 27))

    # Dica de interação na Tumba de Kaji
    if perto_tumba and jogador.vida > 0 and not narrativa.dialogo_ativo:
        pygame.draw.rect(tela, (20, 25, 35), (215, 590, 470, 38), border_radius=8)
        dica = fonte_aviso.render("Pressione [E] para resgatar a Lança e o Elmo de Kaji", True, (110, 235, 255))
        tela.blit(dica, (235, 600))

    # Banner temporário de eventos e conquistas
    if tempo_mensagem > 0:
        tempo_mensagem -= 1
        largura_banner = max(460, fonte_aviso.size(texto_mensagem)[0] + 40)
        x_banner = (900 - largura_banner) // 2
        pygame.draw.rect(tela, (22, 24, 34), (x_banner, 75, largura_banner, 40), border_radius=8)
        pygame.draw.rect(tela, (110, 220, 255), (x_banner, 75, largura_banner, 40), 2, border_radius=8)
        msg = fonte_aviso.render(texto_mensagem, True, (245, 245, 255))
        tela.blit(msg, msg.get_rect(center=(450, 95)))

    # Caixa de diálogo dos NPCs
    narrativa.desenhar_caixa_dialogo(tela)

    if jogador.vida <= 0:
        aviso = fonte.render("VOCÊ CAIU NA NOITE! Pressione R para reiniciar", True, (255, 80, 80))
        tela.blit(aviso, (240, 310))

    pygame.display.flip()