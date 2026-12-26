# ADR-0002: Portabilidade com Markdown/GFM Canônico

Status: accepted
Date: 2026-12-26

## Contexto

Um dos princípios do `crab_blog` é manter os artigos legíveis e portáveis para outras plataformas (GitHub, Obsidian, editores locais ou futuras migrações) sem depender de tags JSX acopladas ao código do site.

## Decisão

Adotar **GitHub-Flavored Markdown (GFM) canônico** nos arquivos `content/posts/*.mdx`, compilados pelo `@mdx-js/mdx` em modo **`format: "md"`**:

- **Comentários HTML (`<!-- ... -->`) e texto técnico (`<slug>`, `{chave}`)**: aceitos nativamente sem erros de parser JSX.
- **Alertas semânticos GitHub**: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` e `> [!CAUTION]` via `rehype-github-alerts`.
- **Diagramas Mermaid**: cercas padrão ```` ```mermaid ```` transformadas em build-time por `rehype-mermaid.service.ts` e renderizadas no cliente acompanhando o tema.
- **Blocos de código**: syntax highlighting dual-theme com título via `rehype-pretty-code` + `shiki`.
- **Imagens em Markdown puro**: `![alt](/images/posts/arquivo.png "Legenda")` renderizadas pelo componente `ArticleImage` com legenda automática e zoom em tela cheia.

## Alternativas Descartadas

- **MDX acoplado a componentes JSX customizados (`<Callout>`, `<Mermaid />`)**: quebra a leitura fora do site e introduz falhas de parse com caracteres comuns em textos técnicos (`<`, `>`, `{`, `<!--`).

## Consequências

- **Positivas**: artigos 100% legíveis em qualquer visualizador Markdown, botão *"Copiar Markdown"* direto da fonte original e zero atrito ao escrever.
- **Trade-offs**: recursos visuais especiais precisam ser expressos por plugins Remark/Rehype sobre sintaxe Markdown padrão.
