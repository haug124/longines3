/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-discover
 * Base block: cards
 * Source: https://www.longines.com/en-us
 * Selector: .Blocks_Wrapper_mb2__zSXLA .swiper
 * Generated: 2026-06-03
 *
 * Extracts discover/explore cards from a swiper carousel.
 * Each card has: image, title (h2), and CTA link.
 * Output: standard cards block table with one row per card,
 * each row containing [image, body (heading + CTA)].
 */
export default function parse(element, { document }) {
  // Find all swiper slides - each represents a card
  const slides = element.querySelectorAll('.swiper-slide');
  const cells = [];

  slides.forEach((slide) => {
    // Extract the image - inside picture > img within the slide
    const img = slide.querySelector('picture img, img.object-cover, img[class*="object-cover"]');
    if (!img) return; // Skip slides without an image (not a valid card)

    // Create a picture element for the image cell
    const picture = document.createElement('picture');
    const imgEl = document.createElement('img');
    imgEl.src = img.src;
    imgEl.alt = img.alt || '';
    picture.appendChild(imgEl);

    // Extract the heading (h2 with title text)
    const heading = slide.querySelector('h2.text-titleSmall, h2[class*="titleSmall"], h2');

    // Extract the CTA link - the link with button-text class content
    const ctaContainer = slide.querySelector('.flex-row.flex-wrap a, a:has(.button-text)');

    // Build the body cell content
    const bodyCell = [];

    if (heading) {
      const h = document.createElement('h2');
      h.textContent = heading.textContent.trim();
      bodyCell.push(h);
    }

    if (ctaContainer) {
      const link = document.createElement('a');
      link.href = ctaContainer.href || ctaContainer.getAttribute('href') || '';
      // Get the visible text from the CTA
      const ctaText = ctaContainer.querySelector('.a11y-background, span');
      link.textContent = ctaText ? ctaText.textContent.trim() : ctaContainer.textContent.trim();
      bodyCell.push(link);
    }

    // Each card is a row with [image cell, body cell]
    cells.push([picture, bodyCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-discover', cells });
  element.replaceWith(block);
}
