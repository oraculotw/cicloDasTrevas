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

        if not pygame.mixer.get_init():
            try:
                pygame.mixer.init(frequency=22050, size=-16, channels=2, buffer=512)
            except pygame.error:
                self.ativo = False
                return

        self._carregar_efeitos()

    def _gerar_onda_retro(self, freq_inicio, freq_fim, duracao, tipo="quadrada", volume=0.35):
        """Sintetiza um efeito sonoro 16-bit em memória caso o arquivo .wav ainda não exista."""
        info_mixer = pygame.mixer.get_init()
        if not info_mixer:
            return None

        taxa_amostragem, _, canais = info_mixer
        total_amostras = int(taxa_amostragem * duracao)
        amostras = array("h")
        fase = 0.0

        for i in range(total_amostras):
            progresso = i / max(1, total_amostragem)
            freq = freq_inicio + (freq_fim - freq_inicio) * progresso
            envelope = (1.0 - progresso) ** 1.4

            fase += (2.0 * math.pi * freq) / taxa_amostragem
            if tipo == "quadrada":
                onda = 1.0 if math.sin(fase) >= 0 else -1.0
            elif tipo == "triangulo":
                onda = 2.0 * abs(2.0 * ((fase / (2.0 * math.pi)) % 1.0) - 1.0) - 1.0
            else:  # seno
                onda = math.sin(fase)

            valor = int(onda * envelope * volume * 32767)
            valor = max(-32767, min(32767, valor))

            amostras.append(valor)
            if canais == 2:
                amostras.append(valor)

        return pygame.mixer.Sound(buffer=amostras.tobytes())

    def _carregar_efeitos(self):
        # Receitas 16-bit de fallback: (freq_inicio, freq_fim, duracao_seg, forma_onda)
        receitas = {
            "ataque": (320, 110, 0.10, "quadrada"),
            "runa": (580, 920, 0.14, "seno"),
            "acerto": (190, 75, 0.11, "quadrada"),
            "demonio_morre": (160, 42, 0.32, "quadrada"),
            "dano": (140, 55, 0.22, "triangulo"),
            "nucleo": (520, 1040, 0.20, "seno"),
            "dialogo": (440, 520, 0.05, "triangulo"),
            "cura": (330, 660, 0.30, "seno"),
            "bencao": (392, 784, 0.35, "triangulo"),
            "reliquia": (261, 784, 0.55, "seno"),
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
                som_carregado = self._gerar_onda_retro(f1, f2, dur, onda)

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
        """Troca automaticamente a trilha de fundo conforme a região e o ciclo Dia/Noite."""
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