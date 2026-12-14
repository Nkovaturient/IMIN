# Fonts

Three latin-subset `woff2` files, self-hosted so the site makes **zero**
third-party requests at runtime.

| File | Family | Axis | Size |
|---|---|---|---|
| `fraunces-600.woff2` | [Fraunces](https://fonts.google.com/specimen/Fraunces) | wght 600 | 17.7 KB |
| `anek-latin-400.woff2` | [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) | wght 400 | 19.5 KB |
| `anek-latin-600.woff2` | [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) | wght 600 | 19.6 KB |

Total: **60 KB**, latin subset only (U+0000-00FF), fetched from the Google Fonts
CSS API and committed so builds are offline-safe.

Both families are licensed under the **SIL Open Font License 1.1**, which permits
bundling and self-hosting:

- Fraunces — © Undercase Type (Phaedra Charles, Flavia Zimbardi)
- Anek Latin — © Indian Type Foundry

OFL 1.1: https://openfontlicense.org/

Why these two: Fraunces gives headings a soft, slightly printed/engraved
"certificate" feel that suits a document decoder. Anek Latin is the Latin sibling
of Anek Devanagari, so adding Hindi later needs **no** typographic re-layout.

Do not add weights casually — every extra weight is a preloaded file on the LCP
path. See `docs/frontend-revamp.md` §1 for the font budget.
