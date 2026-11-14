import os
import pygame


class Jogador:
    def __init__(self, x, y, personagem="arlen"):
        self.rect = pygame.Rect(x, y, 32, 32)
        self.personagem = personagem.lower()
        self.direcao = "baixo"
        self.protegido = False
        self.imagem = None

        # Controle de combate
        self.projeteis = []
        self.ataque_rect = None
        self.tempo_ataque = 0
        self.cooldown_ataque = 0
        self.invulneravel = 0
        self.atingidos_no_golpe = set()

        self.configurar_heroi()

    def configurar_heroi(self):
        if self.personagem == "arlen":
            self.cor = (70, 160, 255)
            self.velocidade = 5
            self.vida_max = 100
        elif self.personagem == "jardir":
            self.cor = (210, 60, 50)
            self.velocidade = 4
            self.vida_max = 130

        self.vida = self.vida_max
        self.ataque_rect = None
        self.tempo_ataque = 0
        self.carregar_imagem()

    def carregar_imagem(self):
        self.imagem = None
        for extensao in (".png", ".jpg", ".jpeg"):
            caminho = os.path.join("imagens", f"{self.personagem}{extensao}")
            if os.path.exists(caminho):
                img = pygame.image.load(caminho).convert_alpha()
                largura, altura = img.get_size()

                if largura > altura * 1.3:
                    img = img.subsurface((0, 0, largura // 6, altura // 4))

                img = pygame.transform.scale(img, (52, 52)).convert_alpha()

                fundo = img.get_at((0, 0))
                if fundo.a > 0:
                    for x in range(img.get_width()):
                        for y in range(img.get_height()):
                            r, g, b, _ = img.get_at((x, y))
                            if (
                                abs(r - fundo.r) < 25
                                and abs(g - fundo.g) < 25
                                and abs(b - fundo.b) < 25
                            ):
                                img.set_at((x, y), (0, 0, 0, 0))

                self.imagem = img
                break

    def garantir_posicao_livre(self, paredes):
        # Se nascer encostado em alguma parede invisível, move para o espaço livre mais próximo
        if self.rect.collidelist(paredes) == -1:
            return

        for raio in range(10, 400, 10):
            for dx, dy in (
                (0, raio), (raio, 0), (0, -raio), (-raio, 0),
                (raio, raio), (-raio, raio), (raio, -raio), (-raio, -raio),
            ):
                teste = self.rect.move(dx, dy)
                if 0 <= teste.left and teste.right <= 900 and 0 <= teste.top and teste.bottom <= 650:
                    if teste.collidelist(paredes) == -1:
                        self.rect = teste
                        return

    def mover(self, teclas, paredes):
        dx, dy = 0, 0

        if teclas[pygame.K_a] or teclas[pygame.K_LEFT]:
            dx = -self.velocidade
            self.direcao = "esquerda"
        if teclas[pygame.K_d] or teclas[pygame.K_RIGHT]:
            dx = self.velocidade
            self.direcao = "direita"
        if teclas[pygame.K_w] or teclas[pygame.K_UP]:
            dy = -self.velocidade
            self.direcao = "cima"
        if teclas[pygame.K_s] or teclas[pygame.K_DOWN]:
            dy = self.velocidade
            self.direcao = "baixo"

        # Movimento Horizontal (X) com trava anti-teleporte
        x_anterior = self.rect.x
        self.rect.x += dx
        for parede in paredes:
            if self.rect.colliderect(parede):
                if dx > 0:
                    self.rect.right = parede.left
                elif dx < 0:
                    self.rect.left = parede.right
        if self.rect.collidelist(paredes) != -1:
            self.rect.x = x_anterior

        # Movimento Vertical (Y) com trava anti-teleporte
        y_anterior = self.rect.y
        self.rect.y += dy
        for parede in paredes:
            if self.rect.colliderect(parede):
                if dy > 0:
                    self.rect.bottom = parede.top
                elif dy < 0:
                    self.rect.top = parede.bottom
        if self.rect.collidelist(paredes) != -1:
            self.rect.y = y_anterior

    def atacar(self):
        if self.cooldown_ataque > 0:
            return

        if self.personagem == "arlen":
            vel = 9
            vx, vy = 0, 0
            if self.direcao == "direita":
                vx = vel
            elif self.direcao == "esquerda":
                vx = -vel
            elif self.direcao == "cima":
                vy = -vel
            elif self.direcao == "baixo":
                vy = vel

            projetil = {
                "rect": pygame.Rect(self.rect.centerx - 6, self.rect.centery - 6, 12, 12),
                "vx": vx,
                "vy": vy,
            }
            self.projeteis.append(projetil)
            self.cooldown_ataque = 20

        elif self.personagem == "jardir":
            self.tempo_ataque = 12
            self.cooldown_ataque = 24
            self.atingidos_no_golpe.clear()
            self._posicionar_lanca()

    def _posicionar_lanca(self):
        alcance, largura = 44, 18
        if self.direcao == "direita":
            self.ataque_rect = pygame.Rect(self.rect.right, self.rect.centery - largura // 2, alcance, largura)
        elif self.direcao == "esquerda":
            self.ataque_rect = pygame.Rect(self.rect.left - alcance, self.rect.centery - largura // 2, alcance, largura)
        elif self.direcao == "cima":
            self.ataque_rect = pygame.Rect(self.rect.centerx - largura // 2, self.rect.top - alcance, largura, alcance)
        else:
            self.ataque_rect = pygame.Rect(self.rect.centerx - largura // 2, self.rect.bottom, largura, alcance)

    def atualizar_combate(self, paredes):
        if self.cooldown_ataque > 0:
            self.cooldown_ataque -= 1
        if self.invulneravel > 0:
            self.invulneravel -= 1

        if self.tempo_ataque > 0:
            self.tempo_ataque -= 1
            self._posicionar_lanca()
        else:
            self.ataque_rect = None

        for p in self.projeteis[:]:
            p["rect"].x += p["vx"]
            p["rect"].y += p["vy"]

            fora_tela = not (0 <= p["rect"].centerx <= 900 and 0 <= p["rect"].centery <= 650)
            bateu_parede = p["rect"].collidelist(paredes) != -1
            if fora_tela or bateu_parede:
                self.projeteis.remove(p)

    def desenhar(self, tela):
        visivel = self.invulneravel == 0 or (self.invulneravel // 4) % 2 == 0

        if visivel:
            if self.imagem:
                sprite_atual = self.imagem
                if self.direcao == "esquerda":
                    sprite_atual = pygame.transform.flip(self.imagem, True, False)
                pos_visual = sprite_atual.get_rect(center=self.rect.center)
                tela.blit(sprite_atual, pos_visual)
            else:
                pygame.draw.rect(tela, self.cor, self.rect)

        if self.ataque_rect:
            pygame.draw.rect(tela, (235, 190, 50), self.ataque_rect, border_radius=4)

        for p in self.projeteis:
            pygame.draw.circle(tela, (0, 220, 255), p["rect"].center, 7)
            pygame.draw.circle(tela, (255, 255, 255), p["rect"].center, 3)

        if self.protegido:
            pygame.draw.rect(tela, (0, 255, 255), self.rect.inflate(12, 12), 3)