# Como contribuir para Ciclo das Trevas

Escreva a documentação, os planos, as mensagens de commit e as descrições de PR em português. Use nomes de personagens e lugares consistentes com os que aparecem no jogo.

## Fluxo de trabalho local

Desenvolva e revise as mudanças primeiro no checkout local. Use uma branch de trabalho baseada na `main` atualizada. Só crie commits locais depois que o escopo e a revisão estiverem concluídos; publique a branch e abra PR quando o responsável decidir que a mudança está pronta para revisão no GitHub. Não envie alterações para o remoto durante a etapa local.

## Fluxo de uma funcionalidade

1. **Planejamento e orquestração.** Use um modelo de maior capacidade, como o Astra, para ler o código envolvido e definir o que o jogador deverá conseguir fazer. Divida a implementação em tarefas com critérios de aceitação e identifique quais dependem umas das outras.
2. **Branch local.** Antes de implementar cada funcionalidade, atualize a base local e crie uma branch de trabalho a partir dela. Use um nome descritivo, como `feat/estacas-reutilizaveis`.
3. **Implementação.** O modelo responsável pelo plano distribui a escrita do código a modelos menores. Cada tarefa deve indicar o comportamento esperado, os arquivos envolvidos e como verificar o resultado.
4. **Revisão.** Devolva o conjunto das alterações ao modelo de maior capacidade. Ele deve conferir o código e as verificações em relação aos critérios de aceitação, solicitar correções aos modelos executores e revisar novamente os pontos corrigidos.
5. **Teste manual no jogo.** Ao terminar a funcionalidade, prepare um checklist específico para ela. Em cada item, indique onde começar, qual ação executar e qual resultado observar. Cubra o percurso principal e pelo menos uma interação com uma mecânica existente que a mudança possa afetar. Marque somente os itens efetivamente testados.
6. **Commit e entrega.** Depois da revisão local, crie um commit coerente. Publique a branch e abra um pull request (PR) somente quando o responsável decidir enviar a mudança ao GitHub. Escreva no PR o que mudou para o jogador, quais verificações foram executadas e o checklist de teste manual, com os itens pendentes em aberto.

## Padrão de commits

Use o formato `tipo: descrição`, com uma mudança coerente por commit e uma descrição curta em português.

| Prefixo | Uso | Exemplo |
| --- | --- | --- |
| `feat:` | Nova funcionalidade | `feat: permitir recolher estacas rúnicas` |
| `fix:` | Correção de comportamento | `fix: corrigir colisão no portão de Miln` |
| `docs:` | Documentação | `docs: descrever os controles do aprendiz` |
| `refactor:` | Reorganização interna | `refactor: centralizar o cálculo de dano` |
| `test:` | Testes | `test: verificar a troca de núcleos pelo mapa` |
