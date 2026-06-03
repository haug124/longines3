/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import carouselHeroParser from './parsers/carousel-hero.js';
import cardsProductParser from './parsers/cards-product.js';
import cardsOverlayParser from './parsers/cards-overlay.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import cardsDiscoverParser from './parsers/cards-discover.js';

// TRANSFORMER IMPORTS
import longinesCleanupTransformer from './transformers/longines-cleanup.js';
import longinesSectionsTransformer from './transformers/longines-sections.js';

// PARSER REGISTRY
const parsers = {
  'carousel-hero': carouselHeroParser,
  'cards-product': cardsProductParser,
  'cards-overlay': cardsOverlayParser,
  'columns-feature': columnsFeatureParser,
  'cards-discover': cardsDiscoverParser,
};

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'Longines US homepage with hero banners, featured collections, and brand storytelling',
  urls: ['https://www.longines.com/en-us'],
  blocks: [
    {
      name: 'carousel-hero',
      instances: ['main > .relative.mb-3'],
    },
    {
      name: 'cards-product',
      instances: ['.Blocks_Wrapper_mt1__Z7CrD:has(#time-for-dad-tab-0)', '.Blocks_Wrapper_mt1__Z7CrD:has(#dolcevita-tab-0)'],
    },
    {
      name: 'cards-overlay',
      instances: ['.Grid_Wrapper_full__1nv_T .grid.md\\:grid-cols-3', '.Grid_Wrapper_full__1nv_T .grid.md\\:grid-cols-2'],
    },
    {
      name: 'columns-feature',
      instances: ['.AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium)'],
    },
    {
      name: 'cards-discover',
      instances: ['.Blocks_Wrapper_mb2__zSXLA .swiper'],
    },
  ],
  sections: [
    {
      id: 'section-1',
      name: 'Hero Slider',
      selector: 'main > .relative.mb-3',
      style: null,
      blocks: ['carousel-hero'],
      defaultContent: [],
    },
    {
      id: 'section-2',
      name: 'Product Carousel 1',
      selector: 'main > .relative.mb-3 + .Blocks_Wrapper_mt1__Z7CrD',
      style: null,
      blocks: ['cards-product'],
      defaultContent: [],
    },
    {
      id: 'section-3',
      name: 'Category Tiles 3-Column',
      selector: '.Grid_Wrapper_full__1nv_T:has(.md\\:grid-cols-3)',
      style: null,
      blocks: ['cards-overlay'],
      defaultContent: [],
    },
    {
      id: 'section-4',
      name: 'Feature Product',
      selector: '.AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium)',
      style: null,
      blocks: ['columns-feature'],
      defaultContent: [],
    },
    {
      id: 'section-5',
      name: 'Category Tiles 2-Column',
      selector: '.Grid_Wrapper_full__1nv_T:has(.md\\:grid-cols-2)',
      style: null,
      blocks: ['cards-overlay'],
      defaultContent: [],
    },
    {
      id: 'section-6',
      name: 'Product Carousel 2',
      selector: '.Blocks_Wrapper_mt1__Z7CrD:has(#dolcevita-tab-0)',
      style: null,
      blocks: ['cards-product'],
      defaultContent: [],
    },
    {
      id: 'section-7',
      name: 'Discover World of Longines',
      selector: '.Blocks_Wrapper_mt1__Z7CrD.Blocks_Wrapper_mb2__zSXLA',
      style: null,
      blocks: ['cards-discover'],
      defaultContent: ['h1.text-titleSerifLarge'],
    },
  ],
};

// TRANSFORMER REGISTRY
const transformers = [
  longinesCleanupTransformer,
  ...(PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [longinesSectionsTransformer] : []),
];

function executeTransformers(hookName, element, payload) {
  const enhancedPayload = { ...payload, template: PAGE_TEMPLATE };
  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

function findBlocksOnPage(document, template) {
  const pageBlocks = [];
  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
      }
      elements.forEach((element) => {
        pageBlocks.push({
          name: blockDef.name,
          selector,
          element,
          section: blockDef.section || null,
        });
      });
    });
  });
  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

export default {
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;

    executeTransformers('beforeTransform', main, payload);

    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    pageBlocks.forEach((block) => {
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      } else {
        console.warn(`No parser found for block: ${block.name}`);
      }
    });

    executeTransformers('afterTransform', main, payload);

    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/index'
    );

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
