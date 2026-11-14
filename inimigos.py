import math
import os
import pygame


class Demonio:
    def __init__(self, x, y, tipo="terra"):
        self.tipo = tipo.lower()
        self.direcao = "baixo"
        self.imagem = None
        self.configurar_terraita(x, y)

    def configurar_terraita(self, x, y):
        if self.tipo == "ar":
            self.rect = pygame.Rect(x, y, 32, 32)
            self.tamanho_sprite = (58, 58)
            self.vida_max = 45
            self.velocidade = 3.2
            self.dano = 10
            self.cor_fallback = (90, 140, 190)
        else:  # "terra" (padrão)
            self.rect = pygame.Rect(x, y, 38, 38)
            self.tamanho_sprite = (64, 64)
            self.vida_max = 90
            self.velocidade = 1.6
            self.dano = 20
            self.cor_fallback = (110, 85, 70)

        self.vida = self.vida_max
        self.carregar_imagem()

    def carregar_imagem(self):
        self.imagem = None
        for extensao in (".png", ".jpg", ".jpeg"):
            caminho = os.path.join("imagens", f"terraita_{self.tipo}{extensao}")
            if os.path.exists(caminho):
                img = pygame.image.load(caminho).convert_alpha()
                largura, altura = img.get_size()

                # Recorta o primeiro quadro se for a folha 6x4 completa
                if largura > altura * 1.3:
                    img = img.subsurface((0, 0, largura // 6, altura // 4))

                img = pygame.transform.scale(img, self.tamanho_sprite).convert_alpha()

                # Remove o fundo cinza automaticamente
                fundo = img.get_at((0, 0))
                if fundo.a > 0:
                    for px in range(img.get_width()):
                        for py in range(img.get_height()):
                            r, g, b, _ = img.get_at((px, py))
                            if (
                                abs(r - fundo.r) < 28
                                and abs(g - fundo.g) < 28
                                and abs(b - fundo.b) < 28
                            ):
                                img.set_at((px, py), (0, 0, 0, 0))

                self.imagem = img
                break

    def mover(self, jogador, paredes, zonas_guarda):
        # Se o jogador pisar em um Círculo de Guardas ('G'), o terraíta não ataca
        if jogador.protegido:
            return

        dx = jogador.rect.centerx - self.rect.centerx
        dy = jogador.rect.centery - self.rect.centery
        distancia = math.hypot(dx, dy)

        if distancia > 0:
            dx = (dx / distancia) * self.velocidade
            dy = (dy / distancia) * self.velocidade
            self.direcao = "esquerda" if dx < 0 else "direita"

        # Paredes e blocos de guarda ('G') bloqueiam os terraítas
        obstaculos = paredes + zonas_guarda

        self.rect.x += round(dx)
        for obs in obstaculos:
            if self.rect.colliderect(obs):
                if dx > 0:
                    self.rect.right = obs.left
                elif dx < 0:
                    self.rect.left = obs.right

        self.rect.y += round(dy)
        for obs in obstaculos:
            if self.rect.colliderect(obs):
                if dy > 0:
                    self.rect.bottom = obs.top
                elif dy < 0:
                    self.rect.top = obs.bottom

    def desenhar(self, tela):
        if self.imagem:
            sprite_atual = self.imagem
            if self.direcao == "esquerda":
                sprite_atual = pygame.transform.flip(self.imagem, True, False)
            pos_visual = sprite_atual.get_rect(center=self.rect.center)
            tela.blit(sprite_atual, pos_visual)
        else:
            pygame.draw.rect(tela, self.cor_fallback, self.rect, border_radius=6)

        # Barra de vida acima do terraíta
        largura_barra = self.rect.width
        vida_atual = max(0, int((self.vida / self.vida_max) * largura_barra))
        pygame.draw.rect(tela, (60, 0, 0), (self.rect.x, self.rect.y - 10, largura_barra, 5))
        pygame.draw.rect(tela, (255, 60, 40), (self.rect.x, self.rect.y - 10, vida_atual, 5))