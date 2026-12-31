"use client";

import { useMemo } from "react";
import { useSettings } from "../../../lib/settings";

const DECOR = ["\u{1F380}", "\u{1F496}", "\u{1F338}", "\u{1FA77}", "\u2728", "\u{1F495}"];

const FALLBACK = "\u{1F380} FREE SHIPPING OVER 1,000 EGP \u{1F380}";

// How many times the message list repeats inside EACH identical half.
// Two identical halves + a -50% loop = seamless by construction, no JS measuring.
const REPEAT_PER_HALF = 6;

function splitMessages(raw: string) {
  const list = raw
    .split(/[|•·]|\s{3,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  return list.length ? list : [raw.trim() || FALLBACK];
}

function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split(/([$€£]?\d+(?:[.,]\d+)?%?)/g).map((part, i) =>
        /\d/.test(part) ? (
          <span key={`${part}-${i}`} className="c-ad__num">
            {part}
          </span>
        ) : (
          <span key={`${part}-${i}`}>{part}</span>
        )
      )}
    </>
  );
}

export function AnnouncementBar() {
  const settings = useSettings();
  const raw = (settings.announcement || "").trim();
  const messages = useMemo(() => splitMessages(raw), [raw]);
  const isArabic = /[\u0600-\u06FF]/.test(raw);

  const half = useMemo(() => {
    const items: string[] = [];
    for (let r = 0; r < REPEAT_PER_HALF; r++) items.push(...messages);
    return items;
  }, [messages]);

  return (
    <aside
      className={`c-ad${isArabic ? " c-ad--ar" : ""}`}
      aria-label={isArabic ? "\u0625\u0639\u0644\u0627\u0646" : "Announcement"}
    >
      <span className="c-ad__decor c-ad__decor--l1" aria-hidden="true">
        {DECOR[0]}
      </span>
      <span className="c-ad__decor c-ad__decor--l2" aria-hidden="true">
        {DECOR[3]}
      </span>
      <span className="c-ad__decor c-ad__decor--r1" aria-hidden="true">
        {DECOR[2]}
      </span>
      <span className="c-ad__decor c-ad__decor--r2" aria-hidden="true">
        {DECOR[1]}
      </span>

      <div className="c-ad__viewport">
        <div className="c-ad__track">
          {[0, 1].map((halfIndex) => (
            <div
              className="c-ad__half"
              key={halfIndex}
              aria-hidden={halfIndex > 0}
            >
              {half.map((message, i) => (
                <span className="c-ad__item" key={`${halfIndex}-${message}-${i}`}>
                  <span className="c-ad__emoji" aria-hidden="true">
                    {DECOR[i % DECOR.length]}
                  </span>
                  <span className="c-ad__text">
                    <Highlight text={message} />
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
