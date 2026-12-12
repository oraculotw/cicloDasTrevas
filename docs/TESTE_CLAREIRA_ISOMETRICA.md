# Teste visual da Clareira do Lenhador

Abra **Testes visuais** no menu inicial e escolha **Cena isométrica** ou **Prévia atual**. A opção isométrica também pode ser aberta pelo endereço do jogo com `/?cena=clareira-isometrica`. Para disponibilizar o build na rede local, execute `npm run build` e `npm run preview -- --host 0.0.0.0` na pasta `web`. No celular conectado à mesma rede, abra o endereço de rede que o Vite mostrar. A orientação paisagem amplia a área útil.

No teclado, mova com WASD ou setas, interaja com E, esquive com Shift, use Espaço para socar e Q para chutar. No celular, use o direcional esquerdo em conjunto com Agir, Esquiva, Soco e Chute à direita.

O caderno de desenvolvimento orienta o Arlen adulto tatuado, o resgate anterior à chegada, a proteção diurna da comunidade, o exercício de observar, reproduzir e testar da oficina de Cob e o combate com golpes protegidos. O protótipo propõe o caminho até a enfermaria ao entardecer, a proteção danificada, as falas e o encontro curto com um terraíta comum. A defesa maior da Clareira e o mímico ficam para um trecho posterior.

O teste automatizado com toque em 844 × 390 percorreu a entrada e a árvore, rejeitou um traço errado, completou e testou a proteção, esquivou sem dano, acertou soco e chute e chegou à enfermaria. Confirmou também que o direcional continua ativo durante um ataque acionado pelo segundo dedo. A abertura pelo menu e o acesso direto em 390 × 844 foram conferidos no navegador. O teste manual em aparelho físico fica em aberto.

## Checklist manual

- [ ] No menu de testes, abra a prévia atual e volte ao menu. Abra a cena isométrica e confirme que a nova entrada começa na estrada.
- [ ] Da estrada, passe dos dois lados da árvore junto à entrada. Observe se a copa cobre Arlen só quando ele está atrás e se o tronco bloqueia a passagem.
- [ ] Leia a ward funcional, aproxime-se da peça danificada e restaure os traços faltantes. Experimente um traço errado e confira o feedback. Teste o reparo e observe a luz junto à cerca.
- [ ] Ao anoitecer, aproxime-se do terraíta pelo portão. Reconheça a preparação, esquive do ataque e use soco e chute nas aberturas. Em um celular, segure o movimento enquanto toca um botão de ataque com outro dedo.
- [ ] Após vencer, siga até Leesha na enfermaria. A luz ou a câmera deve indicar que o caminho ficou seguro.
