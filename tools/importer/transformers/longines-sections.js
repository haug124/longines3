/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Longines section breaks.
 * Inserts <hr> elements between sections based on template section selectors.
 * No Section Metadata blocks needed (all sections have style: null).
 * Selectors validated against migration-work/cleaned.html.
 *
 * Sections (from page-templates.json):
 *   1. Hero Slider: main > .relative.mb-3 (line 717)
 *   2. Product Carousel 1: main > .relative.mb-3 + .Blocks_Wrapper_mt1__Z7CrD (line 852)
 *   3. Category Tiles 3-Column: .Grid_Wrapper_full__1nv_T:has(.md\:grid-cols-3) (line 1023)
 *   4. Feature Product: .AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium) (line 1257)
 *   5. Category Tiles 2-Column: .Grid_Wrapper_full__1nv_T:has(.md\:grid-cols-2) (line 1289)
 *   6. Product Carousel 2: .Blocks_Wrapper_mt1__Z7CrD:has(#dolcevita-tab-0) (line 1341)
 *   7. Discover World of Longines: .Blocks_Wrapper_mt1__Z7CrD.Blocks_Wrapper_mb2__zSXLA (line 1493)
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.afterTransform) {
    const template = payload && payload.template;
    if (!template || !template.sections || template.sections.length < 2) return;

    const { document } = element.ownerDocument ? { document: element.ownerDocument } : { document };
    const doc = element.ownerDocument || document;

    // Process sections in reverse order to avoid shifting positions
    const sections = [...template.sections];
    for (let i = sections.length - 1; i >= 0; i--) {
      const section = sections[i];

      // Skip first section (no <hr> before the first section)
      if (i === 0) continue;

      // Find the section element using its selector
      let sectionEl;
      try {
        sectionEl = element.querySelector(section.selector);
      } catch (e) {
        // Selector may be invalid in some environments; skip
        continue;
      }

      if (!sectionEl) continue;

      // Insert Section Metadata block if section has a style
      if (section.style) {
        const metadataBlock = WebImporter.Blocks.createBlock(doc, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        sectionEl.before(metadataBlock);
      }

      // Insert <hr> before the section element
      const hr = doc.createElement('hr');
      sectionEl.before(hr);
    }
  }
}
