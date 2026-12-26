import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Propósito do crab_blog, metodologia de escrita técnica em modelos e decisões de arquitetura.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2 border-b border-border-subtle pb-6">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Sobre
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Por que este blog existe
        </h1>
      </header>

      <div className="crab-prose space-y-5">
        <p>
          O <strong>crab_blog</strong> nasceu como uma ferramenta prática de
          engenharia: organizar aprendizados com cronologia real, treinar
          clareza na escrita técnica em modelos de mercado e construir uma base
          de revisão sempre acessível.
        </p>

        <h2>Temas de Estudo e Publicação</h2>
        <ul>
          <li>
            <strong>Dev</strong>: Engenharia de software, arquitetura limpa,
            validação de fronteiras, testes e performance.
          </li>
          <li>
            <strong>DevOps</strong>: Automação, containers, Ansible, Kubernetes
            (<code>k3s</code>) e confiabilidade operacional.
          </li>
          <li>
            <strong>Cybersegurança</strong>: AppSec, hardening defensivo de
            containers/Linux e write-ups de laboratórios controlados.
          </li>
          <li>
            <strong>Arquitetura</strong>: ADRs, RFCs e análise honesta de
            trade-offs.
          </li>
        </ul>

        <h2>Arquitetura Aberta e Portável</h2>
        <p>
          Todo artigo é escrito em <strong>Markdown/GFM canônico</strong>{" "}
          versionado no Git, compilado estaticamente (<code>output: &quot;export&quot;</code>)
          com Next.js e publicado automaticamente no{" "}
          <strong>GitHub Pages</strong>, com comentários integrados via{" "}
          <strong>Giscus (GitHub Discussions)</strong> — sem banco de dados e
          sem servidor Node.js em produção.
        </p>

        <p>
          Explore a{" "}
          <Link href="/timeline">linha do tempo cronológica</Link> ou comece
          pelo artigo{" "}
          <Link href="/posts/criando-meu-blog-explicando-arquitetura-e-decisoes-no-meio-do-processo">
            Criando meu Blog: explicando arquitetura e decisões no meio do
            processo
          </Link>
          .
        </p>
      </div>
    </article>
  );
}
