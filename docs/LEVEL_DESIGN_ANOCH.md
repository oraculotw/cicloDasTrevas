# Área explorável — Estrada do Crepúsculo rumo a Anoch

**Estado:** primeiro protótipo jogável, sujeito a revisão visual e manual.

## Objetivo do trecho

Dar continuidade à transição da prévia. Arlen adulto percorre uma estrada ao crepúsculo em direção às Ruínas de Anoch. O jogador pode explorar um desvio, encontrar um marco rúnico e registrar a observação no diário antes de alcançar o portão das ruínas.

## Composição do mapa

- **Rota principal:** começa no sudoeste e conduz ao nordeste, com as ruínas visíveis como destino.
- **Desvio do aqueduto:** trilha em laço com pilares quebrados e uma inscrição gravada em um monólito. Não há marcador de missão sobre a descoberta.
- **Ravina e ponte:** o corte no terreno interrompe a estrada; a ponte estreita torna a travessia legível e concentra o movimento.
- **Acampamento:** abrigo visual com fogo e bancada. O fogo não é apresentado como proteção contra Terraítas.
- **Ruínas de Anoch:** silhueta monumental no horizonte e portão como limite deste primeiro trecho.

O mapa é maior que a câmera, usa acompanhamento do personagem e mantém a área navegável dentro dos limites desenhados. As dimensões atuais servem ao protótipo e não definem o tamanho final das regiões.

## Interações do protótipo

- **E ou clique:** observar a inscrição ou examinar o portão quando Arlen estiver próximo.
- **J:** abrir o diário. A inscrição descoberta fica registrada como observação ainda não compreendida.
- **WASD / setas:** mover Arlen.
- **Esc:** voltar ao menu; no diário, fecha a página.

O protótipo não desbloqueia uma runa nem define um efeito para ela. Isso depende da revisão de lore e do sistema de estudo. O suporte a gamepad permanece pendente de uma etapa própria.

## Referência visual

A imagem abaixo orienta composição, iluminação de crepúsculo, sensação de distância e marcos ambientais. Ela é uma referência conceitual; não é um ativo final. A cena no jogo usa formas provisórias em perspectiva elevada para manter o espaço legível e permitir exploração.

![Conceito da estrada ao crepúsculo rumo a Anoch](../generated_images/exec-8f5d1bb3-9ff6-46ff-b5e4-ed8ebcbfe68a.png)

## Critérios de aceitação

- A conclusão da transição permite entrar na área e voltar ao menu.
- A câmera acompanha Arlen por uma área maior que a tela.
- A estrada principal, o desvio do aqueduto, o acampamento, a ponte e as ruínas se distinguem visualmente.
- As bordas e as estruturas sólidas impedem que Arlen atravesse paredes ou saia do mapa.
- A inscrição não recebe marcador; aproximar-se e observá-la registra uma nota no diário.
- O portão fechado recebe um sinal visual pulsante e uma indicação de interação por E ou clique.
- O portão encerra o trecho sem fingir que a próxima área já está implementada.
- O checklist manual abaixo só será marcado após jogar o protótipo.

## Checklist de teste manual

- [x] Na tela de conclusão da prévia, pressionar Enter e entrar na estrada para Anoch.
- [x] Percorrer a área com a câmera acompanhando Arlen.
- [x] Testar bordas e colisões; foi encontrado um bypass pelo terreno marrom que levava aos fundos das ruínas.
- [x] Retestar a correção: o bypass pelo terreno marrom parou e a aproximação foi feita pela rota prevista.
- [x] Encontrar o monólito, observar a inscrição e confirmar o registro no diário.
- [ ] Fechar o diário com J ou Esc e retomar o movimento.
- [x] Atravessar a ponte estreita sobre o ravinamento e alcançar a frente das ruínas.
- [x] Alcançar a construção das Ruínas de Anoch.
- [x] Confirmar o brilho pulsante e a indicação de E/clique ainda na frente das colunas do portão.
- [x] Interagir com o portão e confirmar que permanece fechado.
- [ ] Regressão: voltar ao menu com Esc e iniciar novamente a prévia.
- [ ] Testar com gamepad quando houver um controle disponível.

## Verificação automatizada

- `cd web && npm run build` — concluído com sucesso; o Vite exibiu apenas o aviso de tamanho do bundle principal.
- `git diff --check` — sem erros de whitespace.
