"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSettings } from "../../../lib/settings";

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

function parseContent(content: string): Block[] {
  const blocks: Block[] = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");

  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length > 0) {
      blocks.push({ type: "list", items: list });
      list = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line === "") {
      flushParagraph();
      flushList();
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith("- ")) {
      flushParagraph();
      list.push(line.slice(2).trim());
      continue;
    }
    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function ClassicContentPage({ slug }: { slug: string }) {
  const settings = useSettings();
  const page = settings.pages.find((p) => p.slug === slug);

  const blocks = useMemo(
    () => (page ? parseContent(page.content) : []),
    [page]
  );

  return (
    <main className="c-page c-cp-wrap">
      <div className="c-cp">
        <nav className="c-cp__breadcrumb" aria-label="Breadcrumb">
          <Link className="c-cp__crumb" href="/">
            Home
          </Link>
          <span className="c-cp__crumb-sep">›</span>
          <span className="c-cp__crumb-current">
            {page ? page.title : "Page not found"}
          </span>
        </nav>

        {!page ? (
          <div className="c-cp__notfound">
            <h1 className="c-cp__title">Page not found</h1>
            <p className="c-cp__text">
              The page you are looking for is not available.
            </p>
            <Link className="c-cart__continue" href="/shop">
              Back to shop
            </Link>
          </div>
        ) : (
          <article className="c-cp__article">
            <h1 className="c-cp__title">{page.title}</h1>
            <div className="c-cp__body">
              {blocks.map((block, index) => {
                if (block.type === "heading") {
                  return (
                    <h2 className="c-cp__h2" key={index}>
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "list") {
                  return (
                    <ul className="c-cp__list" key={index}>
                      {block.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <p className="c-cp__text" key={index}>
                    {block.text}
                  </p>
                );
              })}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
