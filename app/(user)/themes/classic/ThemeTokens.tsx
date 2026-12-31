"use client";

import { useSettings } from "../../../lib/settings";
import { getFontPreset, googleFontsHrefForPreset } from "../../../lib/fonts";

export function ThemeTokens() {
  const settings = useSettings();
  const c = settings.colors;
  const preset = getFontPreset(settings.font);

  const css = [
    `--c-bg:${c.bg}`,
    `--c-bg-soft:${c.bgSoft}`,
    `--c-bg-inverse:${c.bgInverse}`,
    `--c-ink:${c.ink}`,
    `--c-muted:${c.muted}`,
    `--c-soft:${c.soft}`,
    `--c-faint:${c.faint}`,
    `--c-on-inverse:${c.onInverse}`,
    `--c-line:${c.line}`,
    `--c-line-inverse:${c.lineInverse}`,
    `--c-accent:${c.accent}`,
    `--c-accent-dk:${c.accentDk}`,
  ];

  if (preset.id === "classic") {
    css.push("--c-sans:var(--font-classic-sans),-apple-system,'Segoe UI',system-ui,sans-serif");
    css.push("--c-serif:var(--font-playfair),Georgia,'Times New Roman',serif");
  } else if (preset.id === "marker") {
    css.push("--c-sans:var(--font-marker),-apple-system,'Segoe UI',system-ui,sans-serif");
    css.push("--c-serif:var(--font-marker),Georgia,'Times New Roman',serif");
  } else {
    css.push(`--c-sans:${preset.body},-apple-system,'Segoe UI',system-ui,sans-serif`);
    css.push(`--c-serif:${preset.heading},Georgia,'Times New Roman',serif`);
  }

  return (
    <>
      {preset.id !== "classic" && preset.id !== "marker" && (
        <link rel="stylesheet" href={googleFontsHrefForPreset(preset)} />
      )}
      <style>{`:root{${css.join(";")};}`}</style>
    </>
  );
}