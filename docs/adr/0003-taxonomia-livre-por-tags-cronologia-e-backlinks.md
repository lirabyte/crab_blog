# ADR-0003: Taxonomia Livre por Tags, Cronologia na Home e Backlinks

Status: accepted
Date: 2026-12-26

## Contexto

Categorias rígidas (como pilares e tipos obrigatórios exibidos no frontmatter e nos cards) aumentam o atrito na hora de começar um texto novo e forçam classificações artificiais quando um artigo mistura arquitetura, desenvolvimento e operação.

## Decisão

1. **Sem categorias fixas no site**: removidos `pillar` e `template` do frontmatter e da interface. A organização dos assuntos acontece livremente pelo **título** e pelas **`tags`** (`kebab-case` ASCII validadas via Zod).
2. **Descoberta por páginas dedicadas `/tags/[tag]`**: clicar em qualquer `#tag` navega para a página estática que lista todos os artigos com aquela tag, mantendo a página inicial limpa de barras de filtro.
3. **Templates opcionais apenas na CLI (`yarn content:new`)**: os arquivos em `templates/` (`deep-dive`, `post-mortem`, `writeup`, `rfc-adr`) existem exclusivamente para acelerar a criação de esqueletos e nunca são persistidos ou exibidos no blog.
4. **Cronologia por Ano → Mês na página inicial**: a home (`/`) e `/timeline` agrupam artigos por ano e mês para evidenciar a evolução técnica no tempo.
5. **Backlinks bidirecionais automáticos**: calculados no build a partir de links internos `/posts/<slug>` e do campo opcional `related`, exibidos na caixa **Conexões & Revisão** ao fim de cada artigo.

## Alternativas Descartadas

- **Taxonomia rígida (`pillar` + `template`) com barra de filtros na home**: gerava ruído visual e indecisão ao enquadrar artigos abrangentes.

## Consequências

- **Positivas**: menor fricção para escrever, frontmatter enxuto, navegação simples e URLs dedicadas indexáveis por tag (`/tags/<tag>`).
- **Trade-offs**: depende de consistência básica do autor ao nomear tags recorrentes (mitigado pela validação `kebab-case` do `yarn content:check`).
