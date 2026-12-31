"use client";

import { useEffect, useRef, useState } from "react";

const BURST_EVENT = "noviq-burst";

const HEARTS = ["💖", "💕", "🩷", "💗", "🌸", "✨", "💘"];

type BurstSpec = {
  x?: number;
  y?: number;
  count?: number;
  spread?: number;
  texts?: string[];
};

type BurstItem = {
  id: number;
  text: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  drift: number;
  scale: number;
  spin: number;
  dur: number;
  size: number;
};

export function burstHearts(spec: BurstSpec = {}) {
  window.dispatchEvent(new CustomEvent(BURST_EVENT, { detail: spec }));
}

export function BurstLayer() {
  const [items, setItems] = useState<BurstItem[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    function onBurst(event: Event) {
      const detail = (event as CustomEvent<BurstSpec>).detail ?? {};
      const count = detail.count ?? 10;
      const spread = detail.spread ?? 120;
      const baseX = detail.x ?? window.innerWidth / 2;
      const baseY = detail.y ?? window.innerHeight * 0.7;
      const texts = detail.texts?.length ? detail.texts : HEARTS;

      const batch: BurstItem[] = Array.from({ length: count }, () => ({
        id: idRef.current++,
        text: texts[Math.floor(Math.random() * texts.length)],
        x: baseX,
        y: baseY,
        dx: Math.cos(Math.random() * Math.PI * 2) * Math.random() * spread,
        dy: -(Math.random() * 220 + 120),
        drift: (Math.random() - 0.5) * 130,
        scale: Math.round((0.8 + Math.random() * 0.7) * 100) / 100,
        spin: (Math.random() - 0.5) * 170,
        dur: Math.round((1 + Math.random() * 0.8) * 100) / 100,
        size: Math.round(16 + Math.random() * 22),
      }));

      setItems((current) => [...current, ...batch]);
      batch.forEach((item) => {
        window.setTimeout(() => {
          setItems((current) => current.filter((i) => i.id !== item.id));
        }, (item.dur + 0.35) * 1000);
      });
    }

    window.addEventListener(BURST_EVENT, onBurst);
    return () => window.removeEventListener(BURST_EVENT, onBurst);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="burst-layer" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className="burst-emoji"
          style={
            {
              left: item.x,
              top: item.y,
              "--dx": `${item.dx}px`,
              "--dy": `${item.dy}px`,
              "--drift": `${item.drift}px`,
              "--scale": item.scale,
              "--spin": `${item.spin}deg`,
              "--dur": `${item.dur}s`,
              fontSize: `${item.size}px`,
            } as React.CSSProperties
          }
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}