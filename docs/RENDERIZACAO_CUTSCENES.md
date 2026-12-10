# Atualização visual das cutscenes

## Direção

As cenas do prólogo e da passagem para Anoch usam ilustrações panorâmicas em uma moldura cinematográfica: arte em destaque, faixa narrativa separada, título e contador de cena discretos, contraste alto e cores ciano e ouro que combinam com a interface do jogo. A troca de página entra com um fade curto. O texto continua legível e pode ser revelado ou avançado com Espaço, Enter, E ou clique; Esc continua pulando a sequência.

- Noite e chegada dos Terraítas: [cutscene-noite.png](../web/imagens/cutscene-noite.png).
- Rancho de Tibbet’s Brook: [cutscene-tibbet.png](../web/imagens/cutscene-tibbet.png).
- Tragédia junto às guardas: [cutscene-tragedia.png](../web/imagens/cutscene-tragedia.png).
- Arlen mensageiro rumo a Anoch: [cutscene-anoch.png](../web/imagens/cutscene-anoch.png).

As cenas preservam a sequência já definida: a noite e os Terraítas, a infância em Tibbet’s Brook, a tragédia familiar, e depois Arlen como mensageiro rumo a Anoch. A aparência de O Protegido não é antecipada.

As imagens incluem glifos de proteção compostos a partir dos sprites catalogados em [WARDS_ASSETS.md](WARDS_ASSETS.md). Na tragédia e no Rancho do Tibbet, as wards ficam centralizadas em discos circulares presos a postes altos integrados à cerca. Na aldeia noturna, os glifos ficam pintados dentro dos limites das fachadas, sem invadir telhados, janelas, cercas ou o céu. Os glifos fazem parte das imagens de fundo, sem uma camada duplicada em tempo de execução; não alteram regras nem tatuam Arlen.

## Continuidade consultada

A cronologia da Demon Cycle Wiki indica nascimento de Arlen em 308 A.R., saída de Tibbet’s Brook em 319 A.R. e acontecimentos em Anoch Sun em 332 A.R. A cutscene o identifica, portanto, como tendo por volta de 24 anos nessa etapa; a idade exata depende do mês de nascimento.

## Verificação

- `cd web && npm run build` — concluído com sucesso; permanece apenas o aviso do tamanho do bundle principal.
- [ ] Abrir o prólogo e conferir a nova moldura, o título, o contador e a legibilidade do texto.
- [ ] Avançar pelas três cenas do prólogo com Espaço ou Enter e conferir o fade entre elas.
- [ ] Pular a sequência com Esc e confirmar que o início da estrada continua funcionando.
- [ ] Completar a estrada e conferir a mesma apresentação na transição rumo a Anoch.
- [ ] Clicar nos comandos de avançar e pular e confirmar as mesmas ações do teclado.
- [ ] Conferir que as wards estão centralizadas nos discos dos postes e dentro das fachadas, sem duplicação, e mantêm boa leitura na moldura.
