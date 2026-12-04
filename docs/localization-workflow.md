# Toolioz localization workflow

Each translated page has its own URL under `/en`, `/hi`, `/zh-hans`, or `/ar`. Use a native-language slug for the category and tool. Register all four paths against the same page ID so the single language selector can link to the equivalent tool. The localized route renders the existing tool component inside the shared site frame. The frame provides navigation, the sidebar, and the selected locale. Arabic pages use right-to-left direction.

## Translate and integrate a group

1. Inventory the English URLs, shared components, and visible copy for the whole group. Start with the current sitemap and exported English HTML. Include labels, help, accessibility text, messages shown after an interaction, and metadata. The initial HTML misses strings that only appear after input or errors.
2. Deduplicate the copy and reuse the reviewed translations in `src/lib/localized-*-content.ts`. For bulk drafting, collect public site copy only. Protect placeholders, markup, code, units, and identifiers before translation. Check that each result maps to its original text and that protected tokens survive before loading it into the app.
3. Review the draft for terminology, numbers, currency, formula wording, and sample inputs. In the first batch, the translator changed placeholder names and introduced a currency into an example that had none. A count of translated strings measures draft coverage. Check rendered pages to measure integration and translation quality.
4. Add the route and metadata in the appropriate `localized-*-routes.ts` module, connect the original page component in `src/app/[locale]`, and add direct redirects from moved English URLs in `public/_redirects`. Keep the existing canonical and indexing decisions for aliases and excluded pages. Add the translated strings at their display points. Keep state, calculations, validation, option values, file formats, and output serialization in the existing components.
5. Finish the group before building. Run the fast catalog check while editing, then run one production build and one export check for the group. Run a browser check on a representative interactive tool and a language switch, including an Arabic page. If redirects changed, run the HTTP checks in the local Cloudflare preview.

## Verification

```powershell
node scripts/test-tool-catalog.mjs
npm run build
node scripts/test-tool-catalog.mjs --export
```

With Wrangler serving that build on port 8787, run `node scripts/test-tool-catalog.mjs --http`. The export verifier checks the main heading, shared sidebar, document language and direction, canonical URLs, and reciprocal language alternates. For interactive checks, use the same inputs in English and a translated version and compare their outputs.

Report separately how much text was drafted, which pages were wired in, and what was verified or deployed. The first batch produced draft translations for 6,978 public text entries. Its finance pass integrated 13 page types and verified 304 locale URLs across the site at that point. The draft cache is local build input. The application uses the translations checked into the repository.
