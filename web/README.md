# Ciclo das Trevas no navegador

A prévia acompanha Arlen e Ragen até Forte Miln. Depois da conversa no forte, restaure uma peça na Oficina de Cob e copie o mapa de Thesa na Biblioteca do Duque para seguir rumo a Krasia.

## Jogar localmente

Na pasta `web/`, com Node.js 24 e npm:

```bash
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Use WASD ou as setas para andar, Espaço para plantar uma estaca e E para conversar. Em Miln, use WASD ou as setas para escolher e Enter, E ou Espaço para confirmar. Também é possível clicar nas opções. Antes de partir para Krasia, pressione J para consultar as anotações de Miln da sessão atual.

## Testar e publicar

```bash
npm test
npm run build
npm run preview
```

O primeiro comando testa as regras da estrada. Os outros dois geram e servem a versão de produção. Na Vercel Hobby, importe este repositório e escolha `web` como diretório raiz e `main` como branch de produção. A configuração de build desta pasta usa o preset Vite e entrega `dist/`. Para revisar a fase, abra o endereço de prévia correspondente ao PR.

Após o build, execute `node verificacoes/percurso.mjs` para conferir o caminho da abertura até a saída de Miln. Se for usar um Chromium compatível já instalado, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho do executável.
