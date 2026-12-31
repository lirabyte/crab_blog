# Guia de Criação e Formatação de Artigos — `crab_blog`

Referência rápida para criar, formatar em **Markdown/GFM canônico**, ilustrar, validar e publicar artigos no `crab_blog`.

---

## 1. Gerar um novo artigo via CLI (`yarn content:new`)

Os artigos ficam em `content/posts/<slug>.mdx`. O gerador cria o arquivo a partir de um esqueleto opcional em `templates/` (que **não** cria categorias fixas — a organização no blog é livre por título e `--tags`).

```bash
# Cria um novo rascunho com o template padrão (deep-dive)
yarn content:new \
  --title "Construindo minha orquestração de agentes de IA" \
  --tags "inteligencia-artificial,workflow,agentes-de-ia"

# Com template e data explícitos
yarn content:new \
  --template post-mortem \
  --title "Post-mortem: OOMKilled em loop no k3s" \
  --tags "post-mortem,k3s,troubleshooting" \
  --date "2026-12-28"
```

### Flags disponíveis

| Flag | Obrigatória | Descrição |
| :--- | :--- | :--- |
| `--title` | Sim | Título do artigo (`4` a `160` caracteres); gera o slug automaticamente em `kebab-case` ASCII. |
| `--template` | Não | Esqueleto inicial: `deep-dive` *(padrão)*, `post-mortem`, `writeup` ou `rfc-adr`. |
| `--tags` | Não | Lista separada por vírgulas em `kebab-case` ASCII (`1` a `12` tags; padrão: `aprendizado`). |
| `--date` | Não | Data de publicação `YYYY-MM-DD` (padrão: data atual). |

O que o gerador faz automaticamente:
- Converte o título em slug ASCII sem acentos (`kebab-case`).
- Carrega o esqueleto de `templates/<template>.mdx`.
- Marca o artigo inicialmente como **`draft: true`**.
- Bloqueia a criação se já existir outro artigo com o mesmo slug.

---

## 2. Frontmatter

Todo artigo começa com um bloco YAML validado pelo schema Zod em `src/shared/schemas/content.schema.ts`:

```yaml
---
title: "Título do Artigo"
summary: "Resumo curto de 1 a 2 frases exibido nos cards, SEO e RSS."
publishedAt: "2026-12-28"
updatedAt: "2026-12-30" # opcional (não pode ser anterior a publishedAt)
tags: ["nextjs", "arquitetura"]
locale: "pt-br" # "pt-br" (padrão) ou "en"
draft: true # true = visível só no yarn dev; false = publicado no yarn build
related: ["outro-artigo-slug"] # opcional: slugs sem .mdx
---
```

- Enquanto **`draft: true`**, o rascunho aparece no `yarn dev` com o selo `Draft`, mas é omitido automaticamente do `yarn build`, `/timeline`, `/feed.xml` e `/sitemap.xml`.
- Use **`updatedAt`** quando atualizar um artigo já publicado com informações relevantes.

---

## 3. Referência de Markdown / GFM suportado

Os arquivos `.mdx` são compilados em modo **`format: "md"`** (Markdown/GFM canônico). Isso significa que comentários HTML (`<!-- nota -->`) e caracteres técnicos (`<slug>`, `{chave}`) funcionam sem quebrar o parser — não é necessário usar tags JSX customizadas.

### Alertas do GitHub (`rehype-github-alerts`)

O blog suporta os **5 tipos oficiais de alerta do GitHub**. A sintaxe usa blockquote (`>`) com a tag em maiúsculas na primeira linha:

| Tag | Uso recomendado |
| :--- | :--- |
| `> [!NOTE]` | Contexto adicional, premissas, versões testadas ou observações úteis. |
| `> [!TIP]` | Dica prática, atalho ou boa prática que ajuda o leitor. |
| `> [!IMPORTANT]` | Informação essencial, decisão chave ou restrição que não pode passar batida. |
| `> [!WARNING]` | Atenção operacional, pegadinha comum ou efeito colateral importante. |
| `> [!CAUTION]` | Aviso de risco real, perda de dados, segurança ou ambiente controlado de laboratório. |

**Exemplos prontos para copiar:**

```markdown
> [!NOTE]
> Observação contextual ou versão testada no artigo.

> [!TIP]
> Dica prática ou atalho para economizar tempo.

> [!IMPORTANT]
> Decisão arquitetural ou requisito crítico.

> [!WARNING]
> Atenção operacional ou comportamento inesperado.

> [!CAUTION]
> Ação destrutiva, risco de segurança ou teste apenas em laboratório.
```

> **Multi-linha:** para alertas com mais de um parágrafo, mantenha o `>` em todas as linhas do bloco (inclusive na linha em branco entre parágrafos).

### Blocos de código (`rehype-pretty-code` + Shiki)

Suporte a syntax highlighting dual-theme (claro/escuro) e título opcional no topo do bloco:

````markdown
```ts title="src/example.ts"
export function greet(name: string): string {
  return `Olá, ${name}`;
}
```
````

Você também pode destacar linhas específicas com `{linha}` ou `{inicio-fim}`:

````markdown
```bash title="deploy.sh" {2}
yarn content:check
yarn build
```
````

### Diagramas Mermaid

Use blocos de código padrão com a linguagem `mermaid` — o tema acompanha automaticamente o modo claro/escuro:

````markdown
```mermaid
flowchart LR
  A["Rascunho (draft: true)"] --> B["yarn content:check"]
  B --> C["Publicado (draft: false)"]
```
````

### Imagens com legenda e zoom

1. Salve a imagem (`.png`, `.jpg`, `.webp`, `.svg`) em `public/images/posts/`.
2. Insira em Markdown puro:

```markdown
![Descrição acessível da imagem](/images/posts/meu-diagrama.png "Legenda exibida abaixo da imagem")
```

- O texto entre aspas (`"..."`) vira **legenda automática**.
- Clicar na imagem abre **zoom em tela cheia** (`Esc` ou clique fora fecha).

### Outros recursos GFM nativos

- **Tabelas:** sintaxe padrão com `| col1 | col2 |`.
- **Checklists:** `- [x] Feito` e `- [ ] Pendente`.
- **Tachado:** `~~texto riscado~~`.
- **Âncoras em títulos:** todo heading (`##`, `###`, ...) ganha `id` e link clicável automaticamente.

### Links internos e Backlinks (**Conexões & Revisão**)

- Referencie outro artigo do blog com link relativo `/posts/<slug>` no corpo do texto **ou** adicione o slug em `related: ["<slug>"]` no frontmatter.
- O blog calcula o vínculo bidirecional automaticamente e exibe os artigos conectados na caixa **Conexões & Revisão** ao final da página.

---

## 4. Revisar localmente e validar

```bash
# Visualizar ao vivo (incluindo drafts) em http://localhost:3000
yarn dev

# Validar frontmatters Zod, slugs duplicados, links /posts/..., imagens em public/ e datas de publicação
yarn content:check

# Caso precise ignorar a conferência de data de hoje intencionalmente (ex.: correção de typo)
yarn content:check --skip-date-check
```

> [!NOTE]
> Localmente (fora do CI), `yarn content:check` compara os posts alterados com `origin/main`:
> - **Primeira publicação** (arquivo novo ou saindo de `draft: true` para `false`): exige `publishedAt` igual à data de hoje.
> - **Edição de artigo já publicado**: exige manter `publishedAt` original e atualizar `updatedAt` para a data de hoje.
> - Rascunhos (`draft: true`) são ignorados nessa checagem.

---

## 5. Publicar

1. No frontmatter do artigo, altere:
   ```yaml
   draft: false
   ```
2. Confirme que `publishedAt` está com a data desejada e rode `yarn content:check`.
3. Faça commit e push na `main` (o GitHub Actions valida e publica automaticamente):
   ```bash
   git add content/ public/images/
   git commit -m "feat(content): publica artigo sobre <assunto>"
   git push
   ```
