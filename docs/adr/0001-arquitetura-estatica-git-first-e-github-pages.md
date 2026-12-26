# ADR-0001: Arquitetura 100% Estática Git-First, Busca DuckDuckGo, Giscus e GitHub Pages

Status: accepted
Date: 2026-12-26

## Contexto

O `crab_blog` é um caderno técnico pessoal focado em longevidade, simplicidade operacional e custo zero de manutenção. Todo o conteúdo editorial é versionado em Git e não exige servidor Node.js nem banco de dados em produção.

## Decisão

1. **Exportação estática pura (`output: "export"` + `trailingSlash: true`)**: o `yarn build` gera exclusivamente arquivos HTML, CSS e JS em `out/`, com `images: { unoptimized: true }` e zero processo Node.js em runtime.
2. **Metadados e feeds estáticos (`force-static`)**: `/feed.xml`, `/robots.txt`, `/sitemap.xml` e as imagens OpenGraph são gerados estaticamente no build.
3. **Busca delegada ao DuckDuckGo**: busca no cabeçalho (`⌘K`/`Ctrl+K`) redirecionando para `site:<domínio> <termo>` (omitindo `site:` em `localhost`/`127.0.0.1`), sem índice client-side nem backend.
4. **Comentários permanentes via Giscus**: a interação por artigo usa GitHub Discussions através do componente isolado `<PostEngagement />`, sem necessidade de banco de dados próprio.
5. **Deploy automatizado no GitHub Pages**: workflow `.github/workflows/deploy.yml` executa validação (`content:check`, `lint`, `typecheck`, `test`), gera `out/` (com `public/.nojekyll`) e publica via `actions/deploy-pages`.

## Alternativas Descartadas

- **Backend próprio com banco de dados (Prisma + PostgreSQL / Supabase)**: adicionaria custo operacional, manutenção de migrations e superfície de ataque desproporcionais para o porte do projeto.
- **Reescrever em Hugo**: geraria o mesmo artefato estático já entregue por `output: "export"`, descartando o ecossistema Next.js + Tailwind v4 + Zod + Vitest já dominado pelo autor.

## Consequências

- **Positivas**: hospedagem gratuita no GitHub Pages com HTTPS, tempo de resposta instantâneo via CDN, histórico completo via Git e manutenção mínima.
- **Trade-offs**: publicar artigos exige commit/push + build no Actions; a busca depende da indexação do domínio público no DuckDuckGo; comentários exigem conta GitHub.
