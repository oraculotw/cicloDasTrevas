# Renderização da tela de abertura

## Direção

A tela mostra um Terraíta de pedra contido por um círculo fechado de guardas defensivas. Os glifos seguem o conceito de proteções aprovado, com formas variadas e brilho azul-ciano. A moldura externa usa apenas linhas finas, sem glifos decorativos. O título e o comando de início ficam legíveis à direita e na faixa inferior.

## Implementação

- Arte usada pelo menu: [fundo_abertura_runas.png](../web/imagens/fundo_abertura_runas.png).
- O menu continua usando o mesmo fluxo de teclado, clique, opções e controles.
- Os glifos são uma composição visual; a imagem não altera as regras das guardas no jogo.

## Checklist de teste manual

- [ ] Abrir o jogo e confirmar que o círculo de runas envolve o Terraíta sem cobrir o título.
- [ ] Confirmar que não restaram glifos decorativos na moldura externa.
- [ ] Confirmar que o título e o comando para iniciar ficam legíveis na janela do jogo.
- [ ] Pressionar uma tecla e confirmar que o menu de opções abre normalmente.
- [ ] Iniciar a jornada e confirmar que a transição para o prólogo continua funcionando.
