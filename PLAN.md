# Noviq E-commerce — Project Plan (Architecture Concept)

## The Concept

One e-commerce store with **5 completely different visual themes**.

- All themes use the **same store data and business logic**.
- The store content (announcement, header links, footer links, contact info, social
  links, legal links, payments, copyright, brand name, and every future editable text)
  is **stored in the backend + database** and changeable from the **Admin**.
- Each theme can also override its **visual design** (colors, layout, components),
  but any *content* or text shown to the user must be editable from the Admin.
- The Admin can later select which theme is active.
- The themes must remain **independent from each other** — building one must not affect the others.
- Themes will be built **one by one**, not all at once.

## Process

1. The project owner (user) personally chooses and describes the **first theme** to work on.
2. Until the first theme is described, do **nothing** related to themes. Just understand this architecture.
3. When a theme is described, build that theme only — keep it self-contained/independent from other themes.

## Rules

- Store content is **backend + database** (MySQL), **not** hardcoded and **not** frontend-localStorage.
- **Admin-overridable rule:** anything built from the user's words — text, links, images,
  content, or any field the user mentions — must be editable from the Admin page,
  stored in the backend + database, and rendered by reading from the backend.
- Wait for the user to specify the first theme before implementing anything.
- Theme code must not depend on other themes (theme design code is per-theme).