# ADR-0006: Padrões de Engenharia, Atomic Design, Imports Absolutos e Testes

Status: accepted
Date: 2026-12-26

## Contexto

Mesmo sendo um projeto enxuto e estático, manter fronteiras claras, validação estrita de conteúdo e testes automatizados garante confiança para evoluir o blog (como adicionar suporte a inglês no futuro) sem regressões silenciosas.

## Decisão

1. **Gerenciador exclusivo**: **Yarn** (`yarn@1.22.22`, `yarn.lock`; `package-lock.json` bloqueado via `.npmrc` e `.gitignore`).
2. **Organização de camadas**:
   - Páginas dentro do Route Group **`src/app/(app)/`**.
   - Serviços de conteúdo, compilação Markdown, RSS e scaffold em **`src/server/services/`**.
   - Schemas **Zod v4** em **`src/shared/schemas/`**, tipos em **`src/shared/types/`** e utilitários puros em **`src/shared/utils/`**.
3. **Atomic Design em `src/shared/components/`**: componentes divididos em `atoms/`, `molecules/` e `organisms/`, cada um em seu próprio diretório, estilizados com **Tailwind CSS v4**.
4. **Imports absolutos obrigatórios (`@/*`)**: imports relativos (`./` e `../`) são bloqueados pelo ESLint (`no-restricted-imports`) em `src/`, `tests/` e `scripts/`.
5. **Validação de conteúdo e testes unitários (Vitest)**:
   - `yarn content:check` valida slugs, frontmatters Zod, links internos `/posts/<slug>` e existência de imagens locais em `public/`.
   - Suíte **Vitest** cobre schemas, utilitários e serviços — incluindo casos adversariais (tipos errados, limites mínimos/máximos, datas inválidas) e compilação de todos os artigos e templates.
   - Todas as verificações rodam automaticamente no CI antes do deploy no GitHub Pages.

## Alternativas Descartadas

- **Sem validação automatizada de frontmatter/links**: aumentaria o risco de publicar artigos com links quebrados, imagens faltando ou erro de compilação.

## Consequências

- **Positivas**: base previsível, limpa e protegida por verificações rápidas (< 5s localmente e no CI).
- **Trade-offs**: exige atualizar testes sempre que o contrato de frontmatter ou rotas mudar.
