from array import array
import math
import os
import pygame


class GerenciadorAudio:
    def __init__(self, pasta_sons="sons"):
        self.pasta_sons = pasta_sons
        self.ativo = True
        self.mutado = False
        self.volume_musica = 0.45
        self.volume_efeitos = 0.55

        self.musica_atual = None
        self.efeitos = {}

        try:
            if not pygame.mixer.get_init():
                pygame.mixer.init(frequency=22050, size=-16, channels=2, buffer=512)
        except pygame.error:
            self.ativo = False
            return

        self._carregar_efeitos()

    def _gerar_onda_retro(self, freq_inicio, freq_fim, duracao, tipo="quadrada", volume=0.35):
        """Sintetiza rapidamente um efeito sonoro 16-bit em memória."""
        info_mixer = pygame.mixer.get_init()
        if not info_mixer:
            return None

        taxa_amostragem, _, canais = info_mixer
        total_amostras = max(1, int(taxa_amostragem * duracao))
        dois_pi = 2.0 * math.pi
        passo_fase_base = dois_pi / taxa_amostragem
        delta_freq = freq_fim - freq_inicio
        escala_vol = volume * 32767.0
        sin = math.sin

        dados = [0] * (total_amostras * canais)
        fase = 0.0
        idx = 0

        for i in range(total_amostras):
            progresso = i / total_amostras
            freq = freq_inicio + delta_freq * progresso
            envelope = (1.0 - progresso) ** 1.4

            fase += freq * passo_fase_base
            if fase >= dois_pi:
                fase %= dois_pi

            if tipo == "quadrada":
                onda = 1.0 if fase < math.pi else -1.0
            elif tipo == "triangulo":
                onda = (2.0 * (fase / math.pi) - 1.0) if fase < math.pi else (3.0 - 2.0 * (fase / math.pi))
            else:
                onda = sin(fase)

            valor = int(onda * envelope * escala_vol)
            if valor > 32767:
                valor = 32767
            elif valor < -32767:
                valor = -32767

            dados[idx] = valor
            if canais == 2:
                dados[idx + 1] = valor
            idx += canais

        amostras = array("h", dados)
        return pygame.mixer.Sound(buffer=amostras.tobytes())

    def _carregar_efeitos(self):
        receitas = {
            "ataque": (320, 110, 0.10, "quadrada"),
            "runa": (580, 920, 0.14, "seno"),
            "acerto": (190, 75, 0.11, "quadrada"),
            "demonio_morre": (160, 42, 0.30, "quadrada"),
            "dano": (140, 55, 0.20, "triangulo"),
            "nucleo": (520, 1040, 0.18, "seno"),
            "dialogo": (440, 520, 0.05, "triangulo"),
            "cura": (330, 660, 0.26, "seno"),
            "bencao": (392, 784, 0.30, "triangulo"),
            "reliquia": (261, 784, 0.45, "seno"),
        }

        for nome, (f1, f2, dur, onda) in receitas.items():
            som_carregado = None
            for ext in (".wav", ".ogg"):
                caminho = os.path.join(self.pasta_sons, nome + ext)
                if os.path.exists(caminho):
                    try:
                        som_carregado = pygame.mixer.Sound(caminho)
                        break
                    except pygame.error:
                        pass

            if som_carregado is None:
                try:
                    som_carregado = self._gerar_onda_retro(f1, f2, dur, onda)
                except Exception:
                    som_carregado = None

            if som_carregado:
                som_carregado.set_volume(self.volume_efeitos)
                self.efeitos[nome] = som_carregado

    def tocar_efeito(self, nome):
        if not self.ativo or self.mutado:
            return
        som = self.efeitos.get(nome)
        if som:
            som.play()

    def atualizar_trilha(self, sala_x, sala_y, eh_noite):
        if not self.ativo:
            return

        if (sala_x, sala_y) == (0, 2):
            chave = "musica_krasia"
        elif eh_noite:
            chave = "musica_noite"
        elif (sala_x, sala_y) == (1, 0):
            chave = "musica_vila"
        elif (sala_x, sala_y) == (1, 1):
            chave = "musica_ruinas"
        else:
            chave = "musica_dia"

        if chave == self.musica_atual:
            return

        self.musica_atual = chave
        caminho_encontrado = None
        for ext in (".ogg", ".mp3", ".wav"):
            caminho = os.path.join(self.pasta_sons, chave + ext)
            if os.path.exists(caminho):
                caminho_encontrado = caminho
                break

        if caminho_encontrado:
            try:
                if pygame.mixer.music.get_busy():
                    pygame.mixer.music.fadeout(400)
                pygame.mixer.music.load(caminho_encontrado)
                pygame.mixer.music.set_volume(0.0 if self.mutado else self.volume_musica)
                pygame.mixer.music.play(-1, fade_ms=400)
            except pygame.error:
                pass
        elif pygame.mixer.music.get_busy():
            pygame.mixer.music.fadeout(400)

    def alternar_mudo(self):
        if not self.ativo:
            return False
        self.mutado = not self.mutado
        pygame.mixer.music.set_volume(0.0 if self.mutado else self.volume_musica)
        return self.mutado