/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-overlay
 * Base block: cards
 * Source: https://www.longines.com/en-us
 * Selectors: .Grid_Wrapper_full__1nv_T .grid.md\:grid-cols-3, .Grid_Wrapper_full__1nv_T .grid.md\:grid-cols-2
 * Description: Cards block - grid of items with image + title + CTA link overlaid on image.
 * Each card has a background image with an overlay containing heading and CTA button.
 * Generated: 2026-06-03
 */
export default function parse(element, { document }) {
  // Each card is inside an .AnimEntry_Wrapper__NdnBh container within the grid
  // Handles both 3-column and 2-column grid variations
  const cardWrappers = element.querySelectorAll(':scope > .AnimEntry_Wrapper__NdnBh');

  const cells = [];

  cardWrappers.forEach((wrapper) => {
    // Extract the image - source has picture > img inside an overflow container
    const picture = wrapper.querySelector('picture');
    const img = wrapper.querySelector('img');

    // Extract the heading (h2) from the overlay content area (.a11y-background)
    const heading = wrapper.querySelector('h2, h3, [class*="titleSerif"]');

    // Extract the CTA link - the button-text anchor in the overlay
    const ctaLink = wrapper.querySelector('a.button-text, a.Button_Button__hAhll, .a11y-background a[href]');

    // Build image cell - reference the picture element directly if available
    const imageCell = [];
    if (picture) {
      imageCell.push(picture);
    } else if (img) {
      imageCell.push(img);
    }

    // Build body cell - heading + CTA link
    const bodyCell = [];
    if (heading) {
      bodyCell.push(heading);
    }
    if (ctaLink) {
      // Create a clean link to avoid nested span structure from source
      const link = document.createElement('a');
      link.href = ctaLink.href || ctaLink.getAttribute('href');
      link.textContent = ctaLink.textContent.trim();
      bodyCell.push(link);
    }

    // Each card is one row with [image, body content]
    if (imageCell.length > 0 || bodyCell.length > 0) {
      cells.push([imageCell, bodyCell]);
    }
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-overlay', cells });
  element.replaceWith(block);
}
