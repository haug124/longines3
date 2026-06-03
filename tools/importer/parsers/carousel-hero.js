/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-hero
 * Base block: carousel
 * Source: https://www.longines.com/en-us
 * Generated: 2026-06-03
 *
 * Extracts hero carousel slides from the Longines homepage slider.
 * Each slide has a background image (or video poster) and content (heading + CTAs).
 * Output: one row per slide with [image, content] columns.
 */
export default function parse(element, { document }) {
  // Each slide is a .swiper-slide inside the .swiper-wrapper
  const slides = element.querySelectorAll('.swiper-wrapper > .swiper-slide');
  const cells = [];

  slides.forEach((slide) => {
    // --- Image column ---
    // Prefer video poster/fallback image if present, otherwise use the primary picture img
    let image = null;

    // Check for video - use the video source URL to create a link (since video can't be directly imported as image)
    const video = slide.querySelector('video source[src]');
    const videoFallbackImg = slide.querySelector('video + picture img, .HomepageSliderMedia_VideoImgFallback__3v4H7 img');

    if (video) {
      // For video slides, use the fallback image as the visual, and link to the video
      if (videoFallbackImg) {
        image = videoFallbackImg;
      } else {
        // Fallback: create an anchor to the video URL
        const videoLink = document.createElement('a');
        videoLink.href = video.getAttribute('src');
        videoLink.textContent = video.getAttribute('src');
        image = videoLink;
      }
    } else {
      // Static image slide - get the primary image from HomepageSliderMedia_Wrapper
      image = slide.querySelector('.HomepageSliderMedia_Wrapper__wms64 img, picture img');
    }

    // --- Content column ---
    const contentCell = [];

    // Heading - look in the paragraph/content area
    const heading = slide.querySelector('.HomepageSliderItem_Title__7aTJi, h2, h1, h3');
    if (heading) {
      contentCell.push(heading);
    }

    // CTA buttons - gather all links from the buttons area
    const ctaContainer = slide.querySelector('.HomepageSliderItem_Buttons__3aFLC');
    if (ctaContainer) {
      const ctas = ctaContainer.querySelectorAll('a');
      ctas.forEach((cta) => {
        contentCell.push(cta);
      });
    } else {
      // Fallback: look for any anchor links that are not UI controls (mute/play buttons)
      const links = slide.querySelectorAll('.HomepageSliderItem_Paragraph__KRQ_4 a, a.button-contained, a.button-text');
      links.forEach((link) => {
        contentCell.push(link);
      });
    }

    // Only add the slide row if we have either image or content
    if (image || contentCell.length > 0) {
      cells.push([image || '', contentCell.length > 0 ? contentCell : '']);
    }
  });

  // If no swiper slides found, try fallback: the whole element might wrap a single slide
  if (cells.length === 0) {
    const img = element.querySelector('picture img, img[alt]');
    const heading = element.querySelector('h1, h2, h3');
    const ctas = Array.from(element.querySelectorAll('a[href]:not([class*="IconButton"])'));
    const contentCell = [];
    if (heading) contentCell.push(heading);
    contentCell.push(...ctas);
    cells.push([img || '', contentCell.length > 0 ? contentCell : '']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero', cells });
  element.replaceWith(block);
}
