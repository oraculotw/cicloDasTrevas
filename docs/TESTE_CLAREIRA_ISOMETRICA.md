# Teste visual da Clareira do Lenhador

Abra **Testes visuais** no menu inicial e escolha **Cena isométrica** ou **Prévia atual**. A opção isométrica abre a entrada narrativa; o endereço `/?cena=clareira-isometrica` inicia direto no encontro de combate com os três Terraítas. Para disponibilizar o build na rede local, execute `npm run build` e `npm run preview -- --host 0.0.0.0` na pasta `web`. No celular conectado à mesma rede, abra o endereço de rede que o Vite mostrar. A orientação paisagem amplia a área útil.

No teclado, mova com WASD ou setas, interaja com E, esquive com Shift, use Espaço para socar e Q para chutar. No celular, use o direcional esquerdo em conjunto com Agir, Esquiva, Soco e Chute à direita.

Esta é a primeira cena de referência para a apresentação 3D isométrica do jogo. O caderno de desenvolvimento orienta o Arlen adulto tatuado, o resgate anterior à chegada, a proteção diurna da comunidade, o exercício de observar, reproduzir e testar da oficina de Cob e o combate com golpes protegidos. O protótipo propõe o caminho até a enfermaria ao entardecer, a proteção danificada, falas interativas para Leesha e Rojer e o encontro com três Terraítas comuns animados. Os ciclos de Arlen e dos Terraítas são reproduzidos em uma linha de animação de 30 FPS; a quantidade de poses distintas continua limitada pelos spritesheets disponíveis. Leesha e Rojer caminham para um ponto seguro, têm barra de vida e podem ser atacados ou socorridos. A cena usa os glifos catalogados, sem variantes inventadas; ao ser ativada, a ward projeta brilho sobre o terreno ao redor. A defesa maior da Clareira e o mímico ficam para um trecho posterior.

O teste automatizado com toque em 844 × 390 percorreu a entrada e a árvore, rejeitou um traço errado, completou e testou a proteção, esquivou sem dano, acertou soco e chute e chegou à enfermaria. Confirmou também que o direcional continua ativo durante um ataque acionado pelo segundo dedo. A abertura pelo menu e o acesso direto em 390 × 844 foram conferidos no navegador. O teste manual em aparelho físico fica em aberto.

## Checklist manual

- [ ] No menu de testes, abra a prévia atual e volte ao menu. Abra a cena isométrica e confirme que a nova entrada começa na estrada.
- [ ] Da estrada, passe dos dois lados da árvore junto à entrada. Observe se a copa cobre Arlen só quando ele está atrás e se o tronco bloqueia a passagem.
- [ ] Leia a ward funcional, aproxime-se da peça danificada e restaure os traços faltantes. Experimente um traço errado e confira o feedback. Teste o reparo e observe o glifo aceso iluminando o marco e o terreno próximo.
- [ ] Ao anoitecer, aproxime-se dos Terraítas pelo portão. Observe a vida acima de cada um, reconheça as preparações, esquive dos ataques e use soco e chute nas aberturas. Em um celular, segure o movimento enquanto toca um botão de ataque com outro dedo.
- [ ] Interaja com Leesha e Rojer antes e durante o combate; confirme as falas, o deslocamento deles para a segurança, as barras de vida e a possibilidade de socorrê-los após uma queda.
- [ ] Após vencer, siga até Leesha na enfermaria. A luz ou a câmera deve indicar que o caminho ficou seguro.
- [ ] Na cena diurna de Cutter’s Hollow, observe Leesha e Rojer em movimento, converse com o morador ferido e ajude o trabalhador da cerca. Confirme os pedidos de ajuda e a viga assentada.
- [ ] Em um celular físico, percorra a cena em orientação paisagem. Mova Arlen com um dedo e acione esquiva ou golpe com outro; confirme que movimento, ward e combate continuam legíveis.
