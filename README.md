# crab_blog

Blog técnico estático **Git-first** construído com **Next.js 16 (App Router, `output: "export"`)**, **Tailwind CSS v4**, **Markdown/GFM canônico**, **Zod v4**, **Vitest** e **GitHub Pages** — sem banco de dados e sem servidor Node.js em produção.

---

## O que vem pronto

- **100% estático (`output: "export"`)**: o `yarn build` gera HTML, CSS e JS puros em `out/`, incluindo `/feed.xml`, `/sitemap.xml`, `/robots.txt` e imagens OpenGraph estáticas.
- **Markdown/GFM canônico (portável)**: alertas GitHub (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`, `> [!CAUTION]`), blocos de código com título e dual-theme via **Shiki**, diagramas **Mermaid**, tabelas responsivas e imagens com legenda automática + zoom em tela cheia.
- **Cronologia e descoberta**: linha do tempo por **Ano → Mês** na página inicial, páginas estáticas por tag (`/tags/<tag>`), caixa automática de **Conexões & Revisão** (backlinks bidirecionais) e busca delegada ao DuckDuckGo (`⌘K` / `Ctrl+K`).
- **Comentários sem backend**: integração pronta com **Giscus** (GitHub Discussions), sincronizada com o tema claro/escuro.
- **Qualidade garantida na fronteira**: schemas **Zod v4**, CLI validadora (`yarn content:check`), ESLint com bloqueio de imports relativos e testes unitários com **Vitest**.

---

## Pré-requisitos

- **Node.js `>= 22`**
- **Yarn `1.22.x`** *(o repositório usa exclusivamente `yarn.lock`; `package-lock.json` é bloqueado)*

---

## Rodando localmente

```bash
# 1. Clone o repositório
git clone https://github.com/lirabyte/crab_blog.git
cd crab_blog

# 2. Instale as dependências
yarn install

# 3. (Opcional) Crie o arquivo de ambiente local
cp .env.example .env.local

# 4. Inicie o servidor de desenvolvimento em http://localhost:3000
yarn dev
```

---

## Criando e publicando artigos

### 1. Gerar um novo artigo via CLI

Os artigos ficam em `content/posts/<slug>.mdx`. Os arquivos em `templates/` servem apenas como **esqueletos opcionais** para acelerar a escrita — eles não criam categorias fixas no blog (organize livremente pelo título e pelas `--tags`).

```bash
# Cria um novo rascunho com o template padrão (deep-dive)
yarn content:new \
  --title "Provisionando meu cluster k3s com Ansible" \
  --tags "ansible,k3s,devops"

# Opcional: escolher um esqueleto específico
yarn content:new \
  --template post-mortem \
  --title "Post-mortem: OOMKilled em loop no k3s" \
  --tags "post-mortem,k3s,troubleshooting"
```

| `--template` *(opcional)* | Ponto de partida ideal para... |
| :--- | :--- |
| `deep-dive` *(padrão)* | Estudos aprofundados, tutoriais e visões gerais de projetos |
| `post-mortem` | Investigação de bugs/incidentes, hipóteses, causa raiz e prevenção |
| `writeup` | Labs controlados, CTFs, AppSec e checklists de hardening |
| `rfc-adr` | Decisões arquiteturais, *non-goals*, alternativas descartadas e riscos |

### 2. Frontmatter do artigo

Todo artigo gerado começa com `draft: true` (visível no `yarn dev` com selo `Draft`, mas omitido automaticamente do `yarn build`):

```yaml
---
title: "Título do Artigo"
summary: "Descrição curta exibida nos cards, SEO e RSS."
publishedAt: "2026-12-26"
tags: ["nextjs", "arquitetura"]
locale: "pt-br"
draft: true
related: []
---
```

- **`draft`**: troque para `false` quando estiver pronto para publicar.
- **`related`**: lista opcional de slugs (nome do `.mdx` sem extensão) para conectar artigos na caixa **Conexões & Revisão** e gerar backlinks automáticos. Links internos `/posts/<slug>` no texto também geram backlinks sozinhos.
- **Imagens**: salve em `public/images/posts/` e referencie em Markdown puro — o texto entre aspas vira legenda com zoom ao clicar:
  ```markdown
  ![Descrição acessível](/images/posts/diagrama.png "Legenda opcional")
  ```

### 3. Validar e publicar

```bash
# Valida frontmatters Zod, slugs, links internos /posts/... e imagens em public/
yarn content:check
```

Com `draft: false` e tudo válido, faça commit e push na branch `main` — o GitHub Actions publica automaticamente.

---

## Comentários com Giscus (opcional)

1. Deixe o repositório **público** e ative **Discussions** em *Settings → General → Features*.
2. Instale o [GitHub App do Giscus](https://github.com/apps/giscus) selecionando este repositório.
3. Acesse [giscus.app/pt](https://giscus.app/pt), informe `usuario/repositorio`, escolha a categoria (recomendado: `Announcements`) e copie os 4 atributos do `<script>`:

| Variável | Origem no `giscus.app` |
| :--- | :--- |
| `NEXT_PUBLIC_GISCUS_REPO` | `data-repo` |
| `NEXT_PUBLIC_GISCUS_REPO_ID` | `data-repo-id` |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | `data-category` |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | `data-category-id` |

Adicione-as no `.env.local` para testar localmente e nas **Variables** do GitHub Actions para produção.

---

## Deploy no GitHub Pages

O workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) já valida (`content:check`, `lint`, `typecheck`, `test`), executa `yarn build` e publica `out/` a cada push na `main`.

1. No repositório do GitHub, vá em **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions**.
2. Em **Settings → Secrets and variables → Actions → Variables**, configure:
   - `NEXT_PUBLIC_SITE_URL` *(ex.: `https://blog.seudominio.com`)*
   - *(Opcional)* as 4 variáveis `NEXT_PUBLIC_GISCUS_*` acima.
3. **Domínio customizado**: crie um registro DNS `CNAME` apontando o subdomínio para `<seu-usuario>.github.io`, preencha **Custom domain** em **Settings → Pages** e marque **Enforce HTTPS**.

> **Usando sem domínio próprio em `<usuario>.github.io/<repo>`?** Adicione `basePath: "/<repo>"` em `next.config.ts` para builds de produção.

---

## Scripts disponíveis

| Comando | O que faz |
| :--- | :--- |
| `yarn dev` | Sobe o servidor local com hot reload (`http://localhost:3000`) |
| `yarn build` | Gera a exportação estática de produção em `out/` |
| `yarn content:new` | Gera um novo artigo `.mdx` em `content/posts/` |
| `yarn content:check` | Valida frontmatters, slugs, links internos e imagens locais |
| `yarn lint` | Roda ESLint (inclui trava contra imports relativos `./` e `../`) |
| `yarn typecheck` | Valida tipagem TypeScript (`tsc --noEmit`) |
| `yarn test` | Executa a suíte de testes unitários com Vitest |
| `yarn test:watch` | Executa o Vitest em modo watch |

---

## Estrutura do projeto

```text
.
├── .github/workflows/   # Pipeline de validação e deploy no GitHub Pages
├── content/posts/       # Artigos em Markdown/MDX versionados no Git
├── docs/adr/            # Architecture Decision Records (ADRs)
├── public/images/posts/ # Imagens estáticas dos artigos (+ .nojekyll)
├── scripts/             # CLIs de criação (content:new) e validação (content:check)
├── src/
│   ├── app/(app)/       # Rotas (Home, /posts/[slug], /tags/[tag], /timeline, /sobre)
│   ├── server/services/ # Leitura de conteúdo, compilação MDX, RSS e scaffold
│   └── shared/          # Componentes (Atomic Design), schemas Zod, tipos e utils
├── templates/           # Esqueletos opcionais usados pelo yarn content:new
└── tests/               # Testes unitários (schemas, utils e services)
```

### Personalização rápida

- **Paleta de cores**: edite os tokens CSS semânticos (`:root` e `.dark`) no topo de [`src/app/globals.css`](./src/app/globals.css).
- **Decisões de arquitetura**: consulte todos os ADRs em [`docs/adr/`](./docs/adr/).
