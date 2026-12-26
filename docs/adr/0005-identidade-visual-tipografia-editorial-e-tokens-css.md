# ADR-0005: Identidade Visual Minimalista, Tipografia Editorial e Tokens CSS

Status: accepted
Date: 2026-12-26

## Contexto

O design do `crab_blog` prioriza simplicidade, foco na leitura de textos técnicos longos e manutenção mínima — evitando overplanning visual enquanto mantém flexibilidade para ajustes futuros de paleta.

## Decisão

1. **Tema Dark/Light com `next-themes`**: modo escuro como padrão com alternância completa para claro via classe `.dark` (`attribute="class"` + `@custom-variant dark` no Tailwind CSS v4).
2. **Tipografia editorial**: `Literata` (`--font-literata`) voltada para conforto em leitura longa e `Fira Code` (`--font-fira-code`) para blocos de código, datas e metadados técnicos, carregadas via `next/font/google` em `src/app/layout.tsx`.
3. **Tokens CSS semânticos centralizados**: todas as cores de superfície, texto, borda e destaque (`--bg-*`, `--text-*`, `--border-*`, `--accent-*`) vivem em `src/app/globals.css`, desacoplando componentes da paleta.

## Alternativas Descartadas

- **Estética 100% monoespaçada**: cansativa para artigos longos.
- **Cores utilitárias hardcoded espalhadas nos componentes**: dificulta ajustes consistentes entre temas claro e escuro.

## Consequências

- **Positivas**: interface limpa, confortável de ler e fácil de ajustar alterando apenas variáveis CSS.
- **Trade-offs**: novos componentes devem sempre usar os tokens semânticos em vez de cores fixas.
