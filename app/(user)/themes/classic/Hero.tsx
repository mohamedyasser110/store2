"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { resolveMedia, useSettings } from "../../../lib/settings";
import { ChevronDownIcon } from "./icons";

export function ClassicHero() {
  const settings = useSettings();
  const hero = settings.hero;
  const [index, setIndex] = useState(0);
  const slideCount = hero.images.length;

  const goTo = (i: number) => {
    setIndex(((i % slideCount) + slideCount) % slideCount);
  };

  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (hero.mode !== "image" || slideCount <= 1) return;
    const intervalMs = (hero.delay || 5) * 1000;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slideCount);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [hero.mode, hero.delay, slideCount]);

  if (hero.mode === "video") {
    return (
      <section className="c-hero c-hero--video">
        {hero.video ? (
          <video
            className="c-hero__media"
            src={resolveMedia(hero.video)}
            poster={resolveMedia(hero.videoPoster)}
            autoPlay={hero.autoplay}
            loop={hero.loop}
            muted={hero.mute}
            playsInline
            preload="metadata"
          />
        ) : (
          <div className="c-hero__media c-hero__media--empty" />
        )}
        <div className="c-hero__overlay" />
        <div className="c-hero__content">
          <span className="c-hero__chip" />
          {hero.heading && <h1 className="c-hero__heading">{hero.heading}</h1>}
          {hero.subheading && <p className="c-hero__sub">{hero.subheading}</p>}
          {hero.ctaText && (
            <div className="c-hero__actions">
              <Link className="c-hero__cta" href={hero.ctaHref || "#"}>
                {hero.ctaText}
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (slideCount === 0) {
    return (
      <section className="c-hero c-hero--image">
        <div className="c-hero__media c-hero__media--empty" />
        <div className="c-hero__content">
          <h1 className="c-hero__heading">{hero.heading}</h1>
          {hero.subheading && <p className="c-hero__sub">{hero.subheading}</p>}
          {hero.ctaText && (
            <div className="c-hero__actions">
              <Link className="c-hero__cta" href={hero.ctaHref || "#"}>
                {hero.ctaText}
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={`c-hero c-hero--image c-hero--fit-${hero.fit}`}>
      <div
        className="c-hero__slides"
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
          goTo(dx < 0 ? index + 1 : index - 1);
        }}
      >
        {hero.images.map((img, i) => (
          <div
            key={`${img.src}-${i}`}
            className={`c-hero__slide${i === index ? " c-hero__slide--active" : ""}${
              !img.srcMobile ? " c-hero__slide--same-mobile" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="c-hero__slide-img c-hero__slide-img--desktop"
              src={resolveMedia(img.src)}
              alt={img.alt}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="c-hero__slide-img c-hero__slide-img--mobile"
              src={resolveMedia(img.srcMobile || img.src)}
              alt={`${img.alt} mobile`}
            />
          </div>
        ))}
      </div>
      <div className="c-hero__overlay" />
      <div className="c-hero__content">
        <span className="c-hero__chip" />
        {hero.heading && <h1 className="c-hero__heading">{hero.heading}</h1>}
        {hero.subheading && <p className="c-hero__sub">{hero.subheading}</p>}
        {hero.ctaText && (
          <div className="c-hero__actions">
            <Link className="c-hero__cta" href={hero.ctaHref || "#"}>
              {hero.ctaText}
              <ChevronDownIcon className="c-hero__cta-arrow" size={16} />
            </Link>
          </div>
        )}
      </div>
      {slideCount > 1 && (
        <div className="c-hero__nav">
          <div className="c-hero__dots">
            {hero.images.map((img, i) => (
              <button
                key={`${img.src}-${i}`}
                type="button"
                className={`c-hero__dot${i === index ? " c-hero__dot--active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}