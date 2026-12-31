import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildTimelineGroups,
  filterContentItems,
  getAllTags,
  getPostBySlug,
  loadAllContent,
  loadPosts,
} from "@/server/services/content.service";
import { generateRssXml, resolveSiteUrl } from "@/server/services/feed.service";
import { compileMdxContent } from "@/server/services/mdx.service";
import {
  extractMermaidChartFromNode,
  rehypeMermaidCodeBlocks,
} from "@/server/services/rehype-mermaid.service";
import {
  buildContentFileFromTemplate,
  getLocalIsoDate,
  validateAllContent,
  validatePostPublicationDates,
  writeNewContent,
} from "@/server/services/scaffold.service";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const tempDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("rehypeMermaidCodeBlocks & mdxService", () => {
  it("detecta bloco mermaid válido e ignora outras linguagens ou nós malformados", () => {
    const mermaidNode = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value: "flowchart LR\n  A --> B" }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(mermaidNode)).toBe(
      "flowchart LR\n  A --> B",
    );

    const tsNode = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-ts"] },
          children: [{ type: "text", value: "const x = 1;" }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(tsNode)).toBeNull();

    const emptyMermaid = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value: "   " }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(emptyMermaid)).toBeNull();

    for (const malformed of [undefined, null, "", 123, true, {}, []]) {
      expect(extractMermaidChartFromNode(malformed)).toBeNull();
    }

    const tree = { type: "root", children: [mermaidNode] };
    rehypeMermaidCodeBlocks()(tree);
    expect((tree.children[0] as { tagName: string }).tagName).toBe("div");
  });

  it("compila MDX válido (incluindo comentários HTML e alertas GFM) e rejeita tipos inválidos ou payload acima do limite", async () => {
    const Component = await compileMdxContent(
      "## Teste\n\n<!-- comentário HTML padrão GFM -->\n\n> [!NOTE]\n> Alerta.\n\n```mermaid\nflowchart LR\n  A --> B\n```",
    );
    expect(typeof Component).toBe("function");

    const EmptyComponent = await compileMdxContent("");
    expect(typeof EmptyComponent).toBe("function");

    for (const invalid of [undefined, null, 123, true, false, {}, []]) {
      await expect(compileMdxContent(invalid)).rejects.toThrow();
    }

    await expect(
      compileMdxContent("a".repeat(CONTENT_LIMITS.MARKDOWN_MAX_CHARS + 1)),
    ).rejects.toThrow();
  });

  it("compila sem erros todos os artigos reais (incluindo drafts) e templates do repositório", async () => {
    const allPosts = loadPosts({ includeDrafts: true });
    expect(allPosts.length).toBeGreaterThanOrEqual(1);

    for (const post of allPosts) {
      const Component = await compileMdxContent(post.body);
      expect(typeof Component).toBe("function");
    }

    const templates = [
      "deep-dive",
      "post-mortem",
      "writeup",
      "rfc-adr",
    ] as const;
    for (const template of templates) {
      const built = buildContentFileFromTemplate({
        title: `Teste Compilacao ${template}`,
        template,
      });
      const Component = await compileMdxContent(matter(built.content).content);
      expect(typeof Component).toBe("function");
    }
  });
});

describe("contentService", () => {
  it("carrega artigos reais do repositório com timeline e tags válidos", () => {
    const posts = loadPosts({ includeDrafts: false });
    const all = loadAllContent({ includeDrafts: false });

    expect(posts.length).toBeGreaterThanOrEqual(1);
    expect(all.length).toBe(posts.length);

    const firstPost = getPostBySlug(posts[0]?.slug, { includeDrafts: false });
    expect(firstPost).not.toBeNull();

    const timeline = buildTimelineGroups(all);
    expect(timeline.length).toBeGreaterThanOrEqual(1);
    expect(getAllTags(all).length).toBeGreaterThan(0);
  });

  it("calcula backlinks bidirecionais a partir de related e links internos Markdown", () => {
    const tempRoot = createTempDir("crab-backlinks-");
    fs.mkdirSync(path.join(tempRoot, "posts"), { recursive: true });

    fs.writeFileSync(
      path.join(tempRoot, "posts", "artigo-base.mdx"),
      [
        "---",
        'title: "Artigo Base"',
        'summary: "Artigo base citado por outro artigo de teste."',
        'publishedAt: "2026-12-20"',
        'tags: ["teste"]',
        "draft: false",
        "---",
        "Conteúdo do artigo base.",
      ].join("\n"),
    );

    fs.writeFileSync(
      path.join(tempRoot, "posts", "artigo-referencia.mdx"),
      [
        "---",
        'title: "Artigo Referência"',
        'summary: "Artigo que referencia o artigo base via link interno."',
        'publishedAt: "2026-12-21"',
        'tags: ["teste"]',
        "draft: false",
        'related: ["artigo-base"]',
        "---",
        "Veja também [artigo base](/posts/artigo-base).",
      ].join("\n"),
    );

    const basePost = getPostBySlug("artigo-base", {
      contentRootDir: tempRoot,
      includeDrafts: false,
    });
    expect(basePost).not.toBeNull();
    expect(basePost?.backlinks).toHaveLength(1);
    expect(basePost?.backlinks[0]?.slug).toBe("artigo-referencia");
  });

  it("filtra rascunhos em produção em diretório temporário", () => {
    const tempRoot = createTempDir("crab-content-");
    fs.mkdirSync(path.join(tempRoot, "posts"), { recursive: true });

    fs.writeFileSync(
      path.join(tempRoot, "posts", "post-rascunho.mdx"),
      [
        "---",
        'title: "Post em Rascunho"',
        'summary: "Resumo de rascunho com caracteres suficientes."',
        'publishedAt: "2026-12-22"',
        'tags: ["teste"]',
        "draft: true",
        "---",
        "Conteúdo de rascunho.",
      ].join("\n"),
    );

    expect(
      loadPosts({ contentRootDir: tempRoot, includeDrafts: false }),
    ).toHaveLength(0);
    expect(
      loadPosts({ contentRootDir: tempRoot, includeDrafts: true }),
    ).toHaveLength(1);
  });

  it("trata entradas inválidas, tipos errados e fronteiras em todas funções do contentService", () => {
    for (const badDir of ["", "   ", 123, true, null, {}, [], "a".repeat(501)]) {
      expect(() => loadPosts({ contentRootDir: badDir })).toThrow();
    }
    for (const badBool of ["true", 1, 0, null, {}, []]) {
      expect(() => loadPosts({ includeDrafts: badBool })).toThrow();
    }
    for (const badSlug of [undefined, null, "", "ab", "UPPER", 123, true, {}]) {
      expect(getPostBySlug(badSlug)).toBeNull();
    }

    const posts = loadPosts({ includeDrafts: false });
    expect(filterContentItems(posts, { limit: 1 })).toHaveLength(1);
    expect(filterContentItems(posts, {})).toHaveLength(posts.length);

    for (const badItems of [undefined, null, "", 123, true, {}]) {
      expect(() => filterContentItems(badItems, {})).toThrow();
      expect(() => buildTimelineGroups(badItems)).toThrow();
      expect(() => getAllTags(badItems)).toThrow();
    }

    for (const badLimit of [0, -1, 1.5, true, false, "2", NaN, Infinity, 101]) {
      expect(() => filterContentItems(posts, { limit: badLimit })).toThrow();
    }
  });
});

describe("feedService", () => {
  it("valida URLs e gera RSS 2.0 válido com escape XML", () => {
    expect(resolveSiteUrl("https://crabblog.dev/")).toBe("https://crabblog.dev");
    for (const badUrl of [
      undefined,
      null,
      "",
      "not-a-url",
      "ftp://example.com",
      `https://example.com/${"a".repeat(300)}`,
      123,
      true,
      {},
      [],
    ]) {
      expect(() => resolveSiteUrl(badUrl)).toThrow();
    }

    const items = loadPosts({ includeDrafts: false });
    const xml = generateRssXml(items, "https://crabblog.dev");
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("https://crabblog.dev/posts/");

    expect(generateRssXml([], "https://crabblog.dev")).toContain("<channel>");

    for (const badItems of [undefined, null, "", 123, true, {}]) {
      expect(() => generateRssXml(badItems, "https://crabblog.dev")).toThrow();
    }
  });
});

describe("scaffoldService", () => {
  it("valida 100% do conteúdo real do repositório sem erros", () => {
    const report = validateAllContent();
    expect(report.ok).toBe(true);
    expect(report.issues).toEqual([]);
    expect(report.postsCount).toBeGreaterThanOrEqual(1);
  });

  it("gera todos os 4 templates de artigo, grava em diretório temporário e rejeita duplicatas", () => {
    const tempContentRoot = createTempDir("crab-scaffold-");
    const templates = [
      "deep-dive",
      "post-mortem",
      "writeup",
      "rfc-adr",
    ] as const;

    for (const template of templates) {
      const created = writeNewContent(
        {
          title: `Artigo Gerado ${template}`,
          template,
          tags: ["devops", "k3s"],
          publishedAt: "2026-12-22",
        },
        { contentRootDir: tempContentRoot },
      );

      expect(fs.existsSync(created.absolutePath)).toBe(true);
      const raw = fs.readFileSync(created.absolutePath, "utf-8");
      expect(raw).not.toContain("pillar:");
      expect(raw).not.toContain("template:");
    }

    const withDefaultTemplate = writeNewContent(
      {
        title: "Artigo Sem Template Explicito",
        tags: ["geral"],
        publishedAt: "2026-12-22",
      },
      { contentRootDir: tempContentRoot },
    );
    expect(fs.existsSync(withDefaultTemplate.absolutePath)).toBe(true);

    const report = validateAllContent(tempContentRoot);
    expect(report.ok).toBe(true);
    expect(report.postsCount).toBe(5);

    // Tentar criar o mesmo slug novamente deve falhar
    expect(() =>
      writeNewContent(
        {
          title: "Artigo Gerado deep-dive",
          template: "deep-dive",
        },
        { contentRootDir: tempContentRoot },
      ),
    ).toThrow(/já existe/);
  });

  it("detecta links internos quebrados e imagens locais ausentes no validateAllContent", () => {
    const tempRoot = createTempDir("crab-broken-");
    const tempPublic = createTempDir("crab-public-");
    fs.mkdirSync(path.join(tempRoot, "posts"), { recursive: true });
    fs.mkdirSync(path.join(tempPublic, "images", "posts"), { recursive: true });
    fs.writeFileSync(
      path.join(tempPublic, "images", "posts", "existente.png"),
      "fake-png",
    );

    fs.writeFileSync(
      path.join(tempRoot, "posts", "link-quebrado.mdx"),
      [
        "---",
        'title: "Post com Link Quebrado"',
        'summary: "Resumo válido para testar detecção de referências quebradas."',
        'publishedAt: "2026-12-22"',
        'tags: ["dev"]',
        "---",
        "Veja [fantasma](/posts/slug-inexistente).",
        '![OK](/images/posts/existente.png "Imagem que existe")',
        "![Quebrada](/images/posts/nao-existe.png)",
      ].join("\n"),
    );

    const report = validateAllContent(tempRoot, { publicRootDir: tempPublic });
    expect(report.ok).toBe(false);
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
    expect(
      report.issues.some((i) => i.message.includes("/images/posts/nao-existe.png")),
    ).toBe(true);
    expect(
      report.issues.some((i) => i.message.includes("/images/posts/existente.png")),
    ).toBe(false);
  });

  it("rejeita entradas inválidas em buildContentFileFromTemplate e validateAllContent", () => {
    for (const invalid of [undefined, null, {}, "", 123, true, []]) {
      expect(() => buildContentFileFromTemplate(invalid)).toThrow();
    }
    for (const badDir of ["", "   ", 123, true, null, {}, [], "a".repeat(501)]) {
      expect(() => validateAllContent(badDir)).toThrow();
      expect(() =>
        validateAllContent(undefined, { publicRootDir: badDir }),
      ).toThrow();
    }
  });

  it("valida datas de primeira publicação e de edição pós-publicação", () => {
    expect(getLocalIsoDate(new Date(2026, 11, 31, 0, 53))).toBe("2026-12-31");

    // Rascunho (draft: true) não exige data de hoje
    expect(
      validatePostPublicationDates({
        file: "content/posts/rascunho.mdx",
        current: { draft: true, publishedAt: "2026-12-20" },
        previous: null,
        today: "2026-12-31",
      }),
    ).toEqual([]);

    // Primeira publicação com data antiga deve falhar
    const staleFirstPublish = validatePostPublicationDates({
      file: "content/posts/novo.mdx",
      current: { draft: false, publishedAt: "2026-12-27" },
      previous: { draft: true, publishedAt: "2026-12-27" },
      today: "2026-12-31",
    });
    expect(staleFirstPublish).toHaveLength(1);
    expect(staleFirstPublish[0]?.message).toContain("Primeira publicação");

    // Primeira publicação com data de hoje passa
    expect(
      validatePostPublicationDates({
        file: "content/posts/novo.mdx",
        current: { draft: false, publishedAt: "2026-12-31" },
        previous: null,
        today: "2026-12-31",
      }),
    ).toEqual([]);

    // Artigo já publicado editado sem atualizar updatedAt para hoje falha
    const missingUpdatedAt = validatePostPublicationDates({
      file: "content/posts/publicado.mdx",
      current: { draft: false, publishedAt: "2026-12-25" },
      previous: { draft: false, publishedAt: "2026-12-25" },
      today: "2026-12-31",
    });
    expect(missingUpdatedAt).toHaveLength(1);
    expect(missingUpdatedAt[0]?.message).toContain("updatedAt");

    // Artigo já publicado que alterou publishedAt falha
    const changedPublishedAt = validatePostPublicationDates({
      file: "content/posts/publicado.mdx",
      current: {
        draft: false,
        publishedAt: "2026-12-31",
        updatedAt: "2026-12-31",
      },
      previous: { draft: false, publishedAt: "2026-12-25" },
      today: "2026-12-31",
    });
    expect(changedPublishedAt).toHaveLength(1);
    expect(changedPublishedAt[0]?.message).toContain("publishedAt alterado");

    // Artigo já publicado editado mantendo publishedAt e com updatedAt = hoje passa
    expect(
      validatePostPublicationDates({
        file: "content/posts/publicado.mdx",
        current: {
          draft: false,
          publishedAt: "2026-12-25",
          updatedAt: "2026-12-31",
        },
        previous: { draft: false, publishedAt: "2026-12-25" },
        today: "2026-12-31",
      }),
    ).toEqual([]);
  });
});
