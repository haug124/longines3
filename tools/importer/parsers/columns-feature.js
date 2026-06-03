/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-feature
 * Base block: columns
 * Source: https://www.longines.com/en-us
 * Selector: .AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium)
 * Generated: 2026-06-03
 *
 * Structure: Two-column layout with large product image and text content
 * (heading + description). Image column and text column side-by-side on desktop.
 */
export default function parse(element, { document }) {
  // Extract heading (h2 with titleSerifMedium class)
  const heading = element.querySelector('h2.text-titleSerifMedium, h2[class*="titleSerif"], h2');

  // Extract description paragraph
  const descriptionContainer = element.querySelector('.text-paragraphMedium, [class*="paragraph"]');
  const description = descriptionContainer
    ? descriptionContainer.querySelector('p') || descriptionContainer
    : element.querySelector('p');

  // Extract the main image (linked product image)
  const imageLink = element.querySelector('a:has(img)');
  const image = element.querySelector('img[class*="object-cover"], img');

  // Build the image cell - preserve link wrapping if present
  const imageCell = [];
  if (imageLink && image) {
    // Clone the link and put the image inside
    const link = document.createElement('a');
    link.href = imageLink.href;
    const pic = image.closest('picture') || image;
    link.append(pic);
    imageCell.push(link);
  } else if (image) {
    const pic = image.closest('picture') || image;
    imageCell.push(pic);
  }

  // Build the text content cell
  const textCell = [];
  if (heading) textCell.push(heading);
  if (description) textCell.push(description);

  // Columns block: one row with two columns [image, text]
  const cells = [
    [imageCell, textCell],
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-feature', cells });
  element.replaceWith(block);
}
