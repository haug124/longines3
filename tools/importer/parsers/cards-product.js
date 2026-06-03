/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-product
 * Base block: cards
 * Source: https://www.longines.com/en-us
 * Generated: 2026-06-03
 *
 * Tabbed product carousel with category tabs and product cards grid.
 * Each card has image + title + description + CTA link.
 * Source HTML uses dynamic loading (skeleton placeholders); parser extracts
 * tab names from button IDs and any rendered product cards.
 */
export default function parse(element, { document }) {
  // Extract tab buttons from the header area
  const tabButtons = Array.from(
    element.querySelectorAll('.MuiTabs-list button[id], .MuiTabs-flexContainer button[id]')
  );

  // Fallback: any button with tab-like ID pattern
  const tabs = tabButtons.length
    ? tabButtons
    : Array.from(element.querySelectorAll('button[id*="-tab-"]'));

  // Extract tab names from button IDs (e.g., "time-for-dad-tab-0" -> "Time For Dad")
  const tabNames = tabs.map((btn) => {
    // Try to get text content from the heading inside the button
    const heading = btn.querySelector('h2, h3, h4, [class*="label"]');
    const textContent = heading ? heading.textContent.trim() : btn.textContent.trim();

    // If text content is empty (skeleton placeholder), derive from ID
    if (!textContent) {
      const id = btn.getAttribute('id') || '';
      // Remove trailing -tab-N suffix and convert dashes to spaces, capitalize
      const name = id.replace(/-tab-\d+$/, '').replace(/-/g, ' ');
      return name.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return textContent;
  });

  // Extract product cards from the grid container
  const gridContainer = element.querySelector(
    '.sm\\:wrapper.grid, [class*="wrapper"][class*="grid"]'
  );

  const productCards = gridContainer
    ? Array.from(gridContainer.querySelectorAll(':scope > .flex-col, :scope > div[class*="flex-col"]'))
    : [];

  // Build cells array matching cards block structure:
  // Each row: [image, text content (title + description + CTA)]
  const cells = [];

  // If we have tab names, add them as a row to provide category context
  if (tabNames.length > 0) {
    const tabList = document.createElement('p');
    tabList.textContent = tabNames.filter((n) => n).join(', ');
    cells.push([tabList]);
  }

  // Process each product card
  productCards.forEach((card) => {
    // Look for actual product content (not skeleton placeholders)
    const img = card.querySelector('img');
    const link = card.querySelector('a[href]');
    const title = card.querySelector(
      'h3, h4, [class*="title"], [class*="name"], p:first-of-type'
    );
    const description = card.querySelector(
      '[class*="description"], [class*="subtitle"], [class*="price"], p:nth-of-type(2)'
    );

    // Only add row if there is meaningful content (not just skeleton placeholders)
    const hasContent = img || (link && link.textContent.trim()) || (title && title.textContent.trim());

    if (hasContent) {
      const imageCell = img || document.createElement('span');
      const contentCell = [];

      if (title) contentCell.push(title);
      if (description) contentCell.push(description);
      if (link) contentCell.push(link);

      if (contentCell.length > 0) {
        cells.push([imageCell, contentCell]);
      } else {
        cells.push([imageCell]);
      }
    }
  });

  // If no product cards had real content (all skeleton), create a placeholder
  // structure based on the grid items to preserve the block intent
  if (cells.length <= 1 && productCards.length > 0) {
    // Add a note that products are dynamically loaded
    const note = document.createElement('p');
    note.textContent = 'Products loaded dynamically';
    cells.push([note]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-product', cells });
  element.replaceWith(block);
}
