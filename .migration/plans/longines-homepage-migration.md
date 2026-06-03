# Longines US Homepage Migration Plan

## Overview
Migrate the Longines US homepage (`https://www.longines.com/en-us`) to AEM Edge Delivery Services. This is a single-page migration into an existing AEM EDS project that currently has boilerplate content and basic blocks (hero, columns, cards, header, footer, fragment).

## Source
- **URL:** https://www.longines.com/en-us
- **Target:** `/content/index.plain.html` (replacing current boilerplate homepage)

## Current Project State
- Project: `haug124/longines3` (AEM EDS)
- Existing blocks: hero, columns, cards, header, footer, fragment
- No prior migration infrastructure exists (no `tools/importer/` or `migration-work/` directories)
- Content directory has boilerplate placeholder content

## Migration Approach
Use the `excat-site-migration` skill to orchestrate the full single-page migration workflow, which coordinates:
1. Page analysis (identify sections, blocks, content structure)
2. Block mapping (match source content patterns to EDS blocks)
3. Import infrastructure generation (parsers, transformers)
4. Content import execution (generate EDS-compatible HTML)
5. Design/styling migration (extract and apply visual styles)

## Checklist

- [ ] **Analyze page structure** — Run page analysis on `https://www.longines.com/en-us` to identify sections, blocks, and content patterns
- [ ] **Map blocks** — Determine which EDS blocks to use for each content section (may require new block variants)
- [ ] **Generate import infrastructure** — Create block parsers and page transformers for the Longines homepage template
- [ ] **Execute content import** — Run the import to generate EDS-compatible HTML content
- [ ] **Migrate design/styling** — Extract design tokens and apply CSS to match the Longines visual identity
- [ ] **Verify in preview** — Check the migrated page renders correctly in the local dev server
- [ ] **Fix any issues** — Iterate on styling or structure problems found during verification

## Dependencies & Risks
- The Longines homepage likely has complex interactive elements (carousels, product showcases, video) that may need custom blocks
- Commerce/product functionality may require special handling
- Font licensing and brand assets need consideration
- Some dynamic content (e.g., product feeds) may not be directly migratable as static content

## Execution
This plan requires **Execute mode** to proceed with the migration. The `excat-site-migration` skill will be invoked to orchestrate the workflow.
