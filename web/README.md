# Ciclo das Trevas no navegador

Esta primeira etapa acompanha Arlen e Ragen na estrada de Forte Miln. Comece pelo menu, avance o prólogo, atravesse a estrada e conclua a conversa no forte. A prévia termina na transição para o Homem Pintado. A campanha de exploração segue disponível na edição Python do projeto.

## Jogar localmente

Na pasta `web/`, com Node.js 24 e npm:

```bash
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Use WASD ou as setas para andar, Espaço para plantar uma estaca e E para conversar. Durante uma fala, avance antes de voltar a mover Arlen.

## Testar e publicar

```bash
npm test
npm run build
npm run preview
```

O primeiro comando testa as regras da estrada. Os outros dois geram e servem a versão de produção. Na Vercel Hobby, importe este repositório e escolha `web` como diretório raiz e `main` como branch de produção. A configuração de build desta pasta usa o preset Vite e entrega `dist/`. Para revisar a fase, abra o endereço de prévia correspondente ao PR.
