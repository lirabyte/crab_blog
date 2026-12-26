# ADR-0004: Roteamento Limpo em PT-BR Preparado para Internacionalização (EN)

Status: accepted
Date: 2026-12-26

## Contexto

O blog começa com foco em consolidar escrita técnica em Português do Brasil (`pt-br`), mas há o objetivo futuro de publicar versões em Inglês (`en`) dos artigos e da interface sem quebrar links já compartilhados.

## Decisão

1. **URLs limpas sem prefixo para `pt-br`**: `/`, `/posts/[slug]`, `/tags/[tag]`, `/timeline` e `/sobre`.
2. **Metadados prontos no schema Zod**: todo frontmatter já suporta `locale` (`"pt-br" | "en"`, padrão `"pt-br"`) e `translationKey` (slug opcional conectando traduções equivalentes do mesmo artigo).
3. **Prefixo reservado `/en/...`**: quando as traduções entrarem, serão servidas sob `/en/...` com `hreflang` e alternador de idioma, preservando intactas todas as URLs em português.

## Alternativas Descartadas

- **Prefixo `/pt/...` desde o primeiro dia**: polui URLs sem haver conteúdo traduzido inicialmente.
- **Ignorar i18n no schema**: exigiria migrar frontmatters existentes no futuro para ligar traduções.

## Consequências

- **Positivas**: links curtos e estáveis desde o início, com evolução natural para blog bilíngue.
- **Trade-offs**: rotas sob `/en/` e tradução da UI ficam para uma etapa futura.
