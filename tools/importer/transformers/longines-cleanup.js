/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Longines site-wide cleanup.
 * Removes non-authorable content (header, footer, navigation drawers, cookie consent,
 * tracking pixels, skip links, and other site shell elements).
 * Selectors validated against migration-work/cleaned.html.
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Remove mobile navigation drawer overlays
    WebImporter.DOMUtils.remove(element, ['.MuiDrawer-root']);

    // Remove skip-to-content buttons
    WebImporter.DOMUtils.remove(element, ['.SkipToMainContent_SkipToMainContent__J9abN']);

    // Remove "Need help ?" floating chat widget (appears before hero)
    WebImporter.DOMUtils.remove(element, ['[class*="NeedHelp"]', '[class*="needHelp"]', '[class*="need-help"]']);
    element.querySelectorAll('[class*="Zendesk"], [class*="zendesk"], [class*="zopim"], [class*="LiveChat"]').forEach((el) => el.remove());
    element.querySelectorAll('button, div, p, span').forEach((el) => {
      if (el.textContent.trim() === 'Need help ?' && el.children.length === 0) {
        el.remove();
      }
    });

    // Remove empty overflow-visible div (empty site shell wrapper)
    const overflowDiv = element.querySelector(':scope .overflow-visible');
    if (overflowDiv && overflowDiv.children.length === 0) {
      overflowDiv.remove();
    }
  }

  if (hookName === TransformHook.afterTransform) {
    // Remove header/navigation (non-authorable site shell)
    WebImporter.DOMUtils.remove(element, ['[class*="Header_Sticky"]']);

    // Remove footer (non-authorable site shell)
    WebImporter.DOMUtils.remove(element, ['footer']);

    // Remove cookie consent iframe (usercentrics)
    WebImporter.DOMUtils.remove(element, ['#uc-cross-domain-consent-sharing-bridge']);

    // Remove Next.js route announcer (framework artifact)
    WebImporter.DOMUtils.remove(element, ['next-route-announcer']);

    // Remove tracking pixels and beacons
    WebImporter.DOMUtils.remove(element, ['[id^="batBeacon"]', '#inside_holder']);

    // Remove iframes (tracking/consent)
    WebImporter.DOMUtils.remove(element, ['iframe']);

    // Remove empty first section in #__next
    const emptySection = element.querySelector('#__next > section');
    if (emptySection && emptySection.children.length === 0 && emptySection.textContent.trim() === '') {
      emptySection.remove();
    }

    // Remove noscript tags (non-authorable fallback content)
    WebImporter.DOMUtils.remove(element, ['noscript']);

    // Remove link elements (stylesheet references)
    WebImporter.DOMUtils.remove(element, ['link']);

    // Remove "Need help ?" floating chat widget
    WebImporter.DOMUtils.remove(element, ['[class*="NeedHelp"]', '[class*="needhelp"]']);
    element.querySelectorAll('p').forEach((p) => {
      if (p.textContent.trim() === 'Need help ?' && !p.closest('[class*="block"]')) {
        p.remove();
      }
    });

    // Remove skip-to links (accessibility anchors, not content)
    element.querySelectorAll('a[href^="#product-list"]').forEach((a) => {
      const parent = a.closest('p') || a;
      parent.remove();
    });

    // Remove tracking pixel images (twitter, analytics beacons)
    element.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (src.includes('t.co/') || src.includes('analytics.twitter.com') || src.includes('c.clarity.ms') || src.includes('batBeacon')) {
        const picture = img.closest('picture');
        if (picture) picture.remove();
        else img.remove();
      }
    });

    // Remove empty picture elements (shells from removed tracking images)
    element.querySelectorAll('picture').forEach((pic) => {
      if (!pic.querySelector('img') || pic.querySelector('img[src=””]')) {
        pic.remove();
      }
    });

    // Remove paragraphs that contain only quotes, whitespace, or are empty
    element.querySelectorAll('p').forEach((p) => {
      const text = p.textContent.trim();
      const hasLinks = p.querySelectorAll('a, h1, h2, h3, h4').length > 0;
      if (hasLinks) return;
      if (/^[\s”””']*$/.test(text)) {
        p.remove();
      }
    });

    // Remove leaked tab headings outside their block context (Graduation Gifts, Master, PRIMALUNA)
    // These are category tabs that shouldn't appear as standalone headings
    const leakedTabTexts = ['Graduation Gifts', 'Master', 'PRIMALUNA', 'DolceVita'];
    element.querySelectorAll('h2, h3').forEach((h) => {
      const txt = h.textContent.trim();
      if (leakedTabTexts.some((t) => txt === t) && !h.closest('[class*="block"]')) {
        h.remove();
      }
    });
  }
}
