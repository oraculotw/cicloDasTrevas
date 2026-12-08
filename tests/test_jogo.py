import unittest
from collections import defaultdict
from unittest.mock import patch

import pygame

from inimigos import Demonio
from jogador import Jogador
from mapa import Mapa
from npcs import GerenciadorNarrativa, NPC


class TesteCombate(unittest.TestCase):
    def setUp(self):
        carregamento = patch.object(Jogador, "carregar_imagem")
        carregamento.start()
        self.addCleanup(carregamento.stop)

    def test_arlen_dispara_na_direcao_e_respeita_intervalo_entre_ataques(self):
        for direcao, deslocamento in (
            ("direita", (9, 0)),
            ("esquerda", (-9, 0)),
            ("cima", (0, -9)),
            ("baixo", (0, 9)),
        ):
            with self.subTest(direcao=direcao):
                jogador = Jogador(400, 300)
                jogador.direcao = direcao
                jogador.atacar()
                jogador.atacar()

                self.assertEqual(len(jogador.projeteis), 1)
                projetil = jogador.projeteis[0]
                self.assertEqual(projetil["rect"].center, jogador.rect.center)
                centro_apos_disparo = jogador.rect.move(*deslocamento).center
                jogador.atualizar_combate([])
                self.assertEqual(projetil["rect"].center, centro_apos_disparo)

                for _ in range(19):
                    jogador.atualizar_combate([])
                jogador.atacar()
                self.assertEqual(len(jogador.projeteis), 2)

    def test_projeteis_desaparecem_ao_bater_na_parede_ou_sair_da_sala(self):
        for x, paredes in ((100, [pygame.Rect(125, 100, 10, 32)]), (880, [])):
            with self.subTest(x=x):
                jogador = Jogador(x, 100)
                jogador.direcao = "direita"
                jogador.atacar()
                jogador.atualizar_combate(paredes)
                self.assertEqual(jogador.projeteis, [])

    def test_lanca_acompanha_jardir_e_limpa_os_alvos_no_golpe_seguinte(self):
        jardir = Jogador(100, 100, "jardir")
        jardir.direcao = "direita"
        jardir.atacar()
        self.assertEqual(jardir.ataque_rect.midleft, jardir.rect.midright)
        alvo = object()
        jardir.atingidos_no_golpe.add(alvo)

        jardir.rect.move_ip(4, -4)
        jardir.direcao = "cima"
        jardir.atualizar_combate([])
        self.assertEqual(jardir.ataque_rect.midbottom, jardir.rect.midtop)
        jardir.atacar()
        self.assertIn(alvo, jardir.atingidos_no_golpe)

        for _ in range(12):
            jardir.atualizar_combate([])
        self.assertIsNone(jardir.ataque_rect)
        for _ in range(11):
            jardir.atualizar_combate([])
        jardir.atacar()
        self.assertIsNotNone(jardir.ataque_rect)
        self.assertEqual(jardir.atingidos_no_golpe, set())


class TesteColisao(unittest.TestCase):
    def setUp(self):
        for classe, metodo in (
            (Jogador, "carregar_imagem"),
            (Demonio, "carregar_imagem"),
            (Mapa, "_carregar_fundo"),
        ):
            carregamento = patch.object(classe, metodo)
            carregamento.start()
            self.addCleanup(carregamento.stop)

    def test_mapa_separa_paredes_e_zonas_de_guarda(self):
        mapa = Mapa([".#", "G."])
        self.assertEqual(mapa.paredes, [pygame.Rect(50, 0, 50, 50)])
        self.assertEqual(mapa.zonas_guarda, [pygame.Rect(0, 50, 50, 50)])

    def test_jogador_desliza_contra_parede_sem_atravessar(self):
        jogador = Jogador(100, 100)
        parede = pygame.Rect(134, 50, 50, 200)
        teclas = defaultdict(bool, {pygame.K_d: True, pygame.K_s: True})
        jogador.mover(teclas, [parede])
        self.assertEqual(jogador.rect.right, parede.left)
        self.assertEqual(jogador.rect.y, 105)
        self.assertFalse(jogador.rect.colliderect(parede))

    def test_jogador_sai_de_uma_posicao_ocupada(self):
        jogador = Jogador(100, 100)
        parede = pygame.Rect(95, 95, 50, 50)
        jogador.garantir_posicao_livre([parede])
        self.assertFalse(jogador.rect.colliderect(parede))
        self.assertTrue(pygame.Rect(0, 0, 900, 650).contains(jogador.rect))

    def test_terraita_para_nas_paredes_e_zonas_de_guarda(self):
        jogador = Jogador(220, 100)
        obstaculo = pygame.Rect(133, 50, 50, 150)
        for paredes, zonas in (([obstaculo], []), ([], [obstaculo])):
            with self.subTest(paredes=paredes, zonas=zonas):
                demonio = Demonio(100, 100, "ar")
                demonio.mover(jogador, paredes, zonas)
                self.assertEqual(demonio.rect.right, obstaculo.left)
                self.assertFalse(demonio.rect.colliderect(obstaculo))

    def test_terraita_so_persegue_jogador_desprotegido(self):
        jogador = Jogador(220, 100)
        demonio = Demonio(100, 100, "ar")
        jogador.protegido = True
        inicio = demonio.rect.copy()
        demonio.mover(jogador, [], [])
        self.assertEqual(demonio.rect, inicio)
        jogador.protegido = False
        demonio.mover(jogador, [], [])
        self.assertGreater(demonio.rect.x, inicio.x)


class TesteNarrativa(unittest.TestCase):
    def setUp(self):
        pygame.font.init()
        self.addCleanup(pygame.font.quit)
        for classe, metodo in ((NPC, "_carregar_sprite"), (Jogador, "carregar_imagem")):
            carregamento = patch.object(classe, metodo)
            carregamento.start()
            self.addCleanup(carregamento.stop)
        self.narrativa = GerenciadorNarrativa()
        self.jogador = Jogador(0, 0)

    def pegar_npc(self, id_npc):
        return next(npc for npc in self.narrativa.npcs if npc.id_npc == id_npc)

    def concluir_conversa(self, npc):
        self.narrativa.iniciar_conversa(npc)
        mensagem = ""
        for _ in range(len(self.narrativa.dialogo_ativo["paginas"])):
            mensagem = self.narrativa.avancar_dialogo(self.jogador)
        self.assertIsNone(self.narrativa.dialogo_ativo)
        return mensagem

    def test_npc_proximo_depende_da_sala_e_da_distancia(self):
        leesha = self.pegar_npc("leesha")
        self.jogador.rect.center = (leesha.rect.centerx + 75, leesha.rect.centery)
        self.assertIs(self.narrativa.npc_proximo(*leesha.sala, self.jogador.rect), leesha)
        self.assertIsNone(self.narrativa.npc_proximo(0, 0, self.jogador.rect))
        self.jogador.rect.x += 1
        self.assertIsNone(self.narrativa.npc_proximo(*leesha.sala, self.jogador.rect))

    def test_leesha_cura_apos_concluir_o_dialogo(self):
        self.jogador.vida = 20
        self.narrativa.iniciar_conversa(self.pegar_npc("leesha"))
        self.assertEqual(self.narrativa.avancar_dialogo(self.jogador), "")
        self.assertEqual(self.jogador.vida, 20)
        self.assertIn("Leesha", self.narrativa.avancar_dialogo(self.jogador))
        self.assertGreaterEqual(self.jogador.vida, self.jogador.vida_max)
        self.assertIsNone(self.narrativa.dialogo_ativo)

    def test_rojer_concede_bonus_de_dano_uma_vez(self):
        rojer = self.pegar_npc("rojer")
        self.assertIn("Rojer", self.concluir_conversa(rojer))
        self.assertTrue(self.narrativa.bencao_rojer)
        self.assertEqual(self.narrativa.bonus_dano, 10)
        self.assertEqual(self.concluir_conversa(rojer), "")
        self.assertEqual(self.narrativa.bonus_dano, 10)

    def test_abban_exige_tres_nucleos_para_vender_o_mapa(self):
        abban = self.pegar_npc("abban")
        self.narrativa.nucleos_demoniacos = 2
        self.assertEqual(self.concluir_conversa(abban), "")
        self.assertFalse(self.narrativa.tem_mapa_anoch)
        self.assertEqual(self.narrativa.nucleos_demoniacos, 2)

        self.narrativa.nucleos_demoniacos += 1
        self.narrativa.iniciar_conversa(abban)
        self.assertEqual(self.narrativa.avancar_dialogo(self.jogador), "")
        self.assertFalse(self.narrativa.tem_mapa_anoch)
        self.assertEqual(self.narrativa.nucleos_demoniacos, 3)
        self.assertIn("Mapa", self.narrativa.avancar_dialogo(self.jogador))
        self.assertTrue(self.narrativa.tem_mapa_anoch)
        self.assertEqual(self.narrativa.nucleos_demoniacos, 0)

        self.narrativa.nucleos_demoniacos = 4
        self.assertEqual(self.concluir_conversa(abban), "")
        self.assertEqual(self.narrativa.nucleos_demoniacos, 4)
