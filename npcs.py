import math
import os
import pygame

class NPC:
    def __init__(self,id_npc, nome, titulo, sala, pos, cor_roupa, cor_detalhe):
        self.id_npc = id_npc
        self.nome = nome
        self.titulo = titulo
        self.sala = sala
        self.rect = pygame.Rect(pos[0] - 20,pos[1] - 20,40,40)
        self.cor_roupa = cor_roupa
        self.cor_detalhe = cor_detalhe
        self.sprite = self._carregar_sprite()

    def _carregar_sprite(self):
        for ext in (".png", "jpeg", "jpg"):
            caminho = os.path.join("imagens", self.id_npc + ext)
            if os.path.exists(caminho):
                img = pygame.image.load(caminho).convert_alpha()
                return pygame.transform.scale(img, (46,46))
        return None

    def esta_perto(self, jogador_rect, raio=75):
        return(
            math.hypot(
                jogador_rect.centerx - self.rect.centerx,
                jogador_rect.centery - self.rect.centery,            
        )
    <=raio
)
    def desenhar(self, tela, fonte_nome, mostrar_dica=False):
        #sombra
        sombra = pygame.Rect(self.rect.x + 4, self.rect.bottom - 8, 32, 10)
        pygame.draw.ellipse(tela, (20,20,25), sombra)

        if self.sprite:
            tela.blit(self.sprite, self.rect.x - 3, self.rect.y + 12, 28, 24)
        else:
            corpo = pygame.Rect(self.rect.x + 6, self.rect.y + 12, 28, 24)
            pygame.draw.rect(tela, self.cor_roupa, corpo, 2, border_radius=6)

            # Cabeça / Capuz / Turbante
            pygame.draw.circle(tela, (235, 195, 155), (self.rect.centerx, self.rect.y + 10), 9)
            pygame.draw.arc(
                tela,
                self.cor_detalhe,
                (self.rect.centerx - 10, self.rect.y, 20, 14),
                0,
                math.pi,
                4,
            )

        # Nome acima do personagem
        txt_nome = fonte_nome.render(self.nome, True, (255, 245, 210))
        fundo_nome = txt_nome.get_rect(center=(self.rect.centerx, self.rect.y - 14))
        fundo_nome.inflate_ip(10, 4)
        pygame.draw.rect(tela, (15, 18, 28), fundo_nome, border_radius=4)
        tela.blit(txt_nome, txt_nome.get_rect(center=fundo_nome.center))

        # Indicador de interação [E]
        if mostrar_dica:
            txt_e = fonte_nome.render("[E]", True, (110, 235, 255))
            tela.blit(txt_e, txt_e.get_rect(center=(self.rect.centerx, self.rect.y - 32)))


class GerenciadorNarrativa:
    def __init__(self):
        self.npcs = [
            NPC("leesha", "Leesha", "Colhedora de Ervas", (1, 0), (215, 275), (46, 125, 75), (165, 230, 140)),
            NPC("rojer", "Rojer", "Menestrel de Tibbets", (1, 0), (685, 325), (135, 55, 45), (240, 195, 85)),
            NPC("jardir", "Jardir", "Sharum Ka de Krasia", (0, 2), (450, 145), (185, 140, 45), (255, 235, 150)),
            NPC("abban", "Abban", "Khaffit do Grande Bazar", (0, 2), (625, 345), (95, 55, 130), (235, 185, 75)),
        ]

        self.nucleos_demoniacos = 0
        self.tem_mapa_anoch = False
        self.bencao_rojer = False
        self.bonus_dano = 0
        self.dialogo_ativo = None

        self.fonte_titulo = pygame.font.SysFont("arial", 19, bold=True)
        self.fonte_texto = pygame.font.SysFont("arial", 18)
        self.fonte_npc = pygame.font.SysFont("arial", 14, bold=True)

    def npcs_na_sala(self, sala_x, sala_y):
        return [npc for npc in self.npcs if npc.sala == (sala_x, sala_y)]

    def npc_proximo(self, sala_x, sala_y, jogador_rect):
        for npc in self.npcs_na_sala(sala_x, sala_y):
            if npc.esta_perto(jogador_rect):
                return npc
        return None

    def iniciar_conversa(self, npc, reliquias_resgatadas=False):
        if npc.id_npc == "leesha":
            self.dialogo_ativo = {
                "npc": npc,
                "paginas": [
                    "Arlen! Que alívio ver você inteiro depois de enfrentar a Noite.",
                    "Deixe-me aplicar minhas cataplasmas de ervas. Sua energia foi totalmente restaurada!",
                ],
                "indice": 0,
                "efeito": "curar",
            }

        elif npc.id_npc == "rojer":
            if not self.bencao_rojer:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Um acorde firme afasta o medo até diante dos piores Terraítas, amigo!",
                        "Ouça esta melodia antes de marchar para o sul... (+10 de Dano em combate!)",
                    ],
                    "indice": 0,
                    "efeito": "buff_rojer",
                }
            else:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Minha música sempre estará com você, Arlen. Tome cuidado nas areias de Krasia!"
                    ],
                    "indice": 0,
                    "efeito": None,
                }

        elif npc.id_npc == "jardir":
            if not reliquias_resgatadas:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Você atravessou o deserto sem temer os Alagai. Os guerreiros de Krasia respeitam a coragem.",
                        "A leste do Oásis jazem as Ruínas de Anoch e a Tumba de Kaji. Fale com Abban no bazar para obter o mapa antigo!",
                    ],
                    "indice": 0,
                    "efeito": None,
                }
            else:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Pelo Sol! Você cruzou as proteções de Anoch e ergueu a Lança Sagrada de Kaji!",
                        "Hoje lutamos lado a lado contra a Escuridão. Krasia marcha com você!",
                    ],
                    "indice": 0,
                    "efeito": None,
                }

        elif npc.id_npc == "abban":
            if self.tem_mapa_anoch:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Siga para o leste do Oásis no deserto, meu amigo! Com esse mapa, as Ruínas de Anoch estão abertas."
                    ],
                    "indice": 0,
                    "efeito": None,
                }
            elif self.nucleos_demoniacos >= 3:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Ah, Parchin! Vejo 3 Núcleos Demoníacos brilhando em sua bolsa!",
                        "Negócio fechado! Aqui está o Mapa Secreto de Anoch. O caminho a leste do Oásis agora está livre!",
                    ],
                    "indice": 0,
                    "efeito": "comprar_mapa",
                }
            else:
                self.dialogo_ativo = {
                    "npc": npc,
                    "paginas": [
                        "Bem-vindo ao Grande Bazar! Eu possuo o único mapa que leva à Tumba de Kaji em Anoch...",
                        f"Traga-me 3 Núcleos Demoníacos caçados à noite no deserto e ele será seu. (Você tem {self.nucleos_demoniacos}/3)",
                    ],
                    "indice": 0,
                    "efeito": None,
                }

    def avancar_dialogo(self, jogador):
        """Avança para a próxima página ou encerra aplicando o efeito do NPC. Retorna uma mensagem de status."""
        if not self.dialogo_ativo:
            return ""

        self.dialogo_ativo["indice"] += 1
        if self.dialogo_ativo["indice"] < len(self.dialogo_ativo["paginas"]):
            return ""

        efeito = self.dialogo_ativo["efeito"]
        self.dialogo_ativo = None

        if efeito == "curar":
            vida_max = 150 if jogador.personagem == "jardir" else 120
            jogador.vida = vida_max
            return "Ervas de Leesha: Vida totalmente restaurada!"

        if efeito == "buff_rojer" and not self.bencao_rojer:
            self.bencao_rojer = True
            self.bonus_dano = 10
            return "Melodia de Rojer: +10 de Dano em todos os ataques!"

        if efeito == "comprar_mapa" and not self.tem_mapa_anoch:
            self.nucleos_demoniacos -= 3
            self.tem_mapa_anoch = True
            return "Mapa Secreto de Anoch adquirido! Siga a leste do Oásis."

        return ""

    def desenhar_npcs(self, tela, sala_x, sala_y, jogador_rect):
        for npc in self.npcs_na_sala(sala_x, sala_y):
            npc.desenhar(tela, self.fonte_npc, mostrar_dica=npc.esta_perto(jogador_rect))

    def desenhar_caixa_dialogo(self, tela):
        if not self.dialogo_ativo:
            return

        npc = self.dialogo_ativo["npc"]
        texto_atual = self.dialogo_ativo["paginas"][self.dialogo_ativo["indice"]]

        caixa = pygame.Rect(45, 475, 810, 145)
        pygame.draw.rect(tela, (14, 18, 30), caixa, border_radius=12)
        pygame.draw.rect(tela, (110, 220, 255), caixa, 2, border_radius=12)

        # Placa com nome e título do NPC
        cabecalho = self.fonte_titulo.render(f"{npc.nome} — {npc.titulo}", True, (255, 215, 95))
        tela.blit(cabecalho, (70, 492))

        # Quebra de linha automática para textos longos
        palavras = texto_atual.split(" ")
        linhas = []
        linha_atual = ""
        for palavra in palavras:
            teste = (linha_atual + " " + palavra).strip()
            if self.fonte_texto.size(teste)[0] <= 750:
                linha_atual = teste
            else:
                linhas.append(linha_atual)
                linha_atual = palavra
        if linha_atual:
            linhas.append(linha_atual)

        for i, linha in enumerate(linhas[:2]):
            render_linha = self.fonte_texto.render(linha, True, (240, 244, 250))
            tela.blit(render_linha, (70, 530 + i * 28))

        dica = self.fonte_npc.render("[E] Continuar", True, (110, 235, 255))
        tela.blit(dica, (745, 592))