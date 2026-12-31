"use client";

import Link from "next/link";
import { resolveMedia, useSettings } from "../../../lib/settings";
import { ArrowRightIcon } from "./icons";

export function ClassicLookbook() {
  const { lookbook } = useSettings();

  if (!lookbook.enabled) return null;

  return (
    <section className="c-lookbook">
      <div className="c-lookbook__inner">
        <div className="c-lookbook__media">
          {lookbook.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={resolveMedia(lookbook.image)} alt={lookbook.title} loading="lazy" />
          ) : (
            <div className="c-lookbook__media-empty" />
          )}
          {lookbook.tag && <span className="c-lookbook__tag">{lookbook.tag}</span>}
        </div>
        <div className="c-lookbook__content">
          {lookbook.eyebrow && <span className="c-lookbook__eyebrow">{lookbook.eyebrow}</span>}
          {lookbook.title && <h2 className="c-lookbook__title">{lookbook.title}</h2>}
          {lookbook.text && <p className="c-lookbook__text">{lookbook.text}</p>}
          {lookbook.ctaText && (
            <Link className="c-lookbook__cta" href={lookbook.ctaHref || "#"}>
              {lookbook.ctaText}
              <ArrowRightIcon size={16} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
