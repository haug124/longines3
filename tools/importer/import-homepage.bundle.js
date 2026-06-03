/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/carousel-hero.js
  function parse(element, { document }) {
    const slides = element.querySelectorAll(".swiper-wrapper > .swiper-slide");
    const cells = [];
    slides.forEach((slide) => {
      let image = null;
      const video = slide.querySelector("video source[src]");
      const videoFallbackImg = slide.querySelector("video + picture img, .HomepageSliderMedia_VideoImgFallback__3v4H7 img");
      if (video) {
        if (videoFallbackImg) {
          image = videoFallbackImg;
        } else {
          const videoLink = document.createElement("a");
          videoLink.href = video.getAttribute("src");
          videoLink.textContent = video.getAttribute("src");
          image = videoLink;
        }
      } else {
        image = slide.querySelector(".HomepageSliderMedia_Wrapper__wms64 img, picture img");
      }
      const contentCell = [];
      const heading = slide.querySelector(".HomepageSliderItem_Title__7aTJi, h2, h1, h3");
      if (heading) {
        contentCell.push(heading);
      }
      const ctaContainer = slide.querySelector(".HomepageSliderItem_Buttons__3aFLC");
      if (ctaContainer) {
        const ctas = ctaContainer.querySelectorAll("a");
        ctas.forEach((cta) => {
          contentCell.push(cta);
        });
      } else {
        const links = slide.querySelectorAll(".HomepageSliderItem_Paragraph__KRQ_4 a, a.button-contained, a.button-text");
        links.forEach((link) => {
          contentCell.push(link);
        });
      }
      if (image || contentCell.length > 0) {
        cells.push([image || "", contentCell.length > 0 ? contentCell : ""]);
      }
    });
    if (cells.length === 0) {
      const img = element.querySelector("picture img, img[alt]");
      const heading = element.querySelector("h1, h2, h3");
      const ctas = Array.from(element.querySelectorAll('a[href]:not([class*="IconButton"])'));
      const contentCell = [];
      if (heading) contentCell.push(heading);
      contentCell.push(...ctas);
      cells.push([img || "", contentCell.length > 0 ? contentCell : ""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-hero", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-product.js
  function parse2(element, { document }) {
    const tabButtons = Array.from(
      element.querySelectorAll(".MuiTabs-list button[id], .MuiTabs-flexContainer button[id]")
    );
    const tabs = tabButtons.length ? tabButtons : Array.from(element.querySelectorAll('button[id*="-tab-"]'));
    const tabNames = tabs.map((btn) => {
      const heading = btn.querySelector('h2, h3, h4, [class*="label"]');
      const textContent = heading ? heading.textContent.trim() : btn.textContent.trim();
      if (!textContent) {
        const id = btn.getAttribute("id") || "";
        const name = id.replace(/-tab-\d+$/, "").replace(/-/g, " ");
        return name.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      }
      return textContent;
    });
    const gridContainer = element.querySelector(
      '.sm\\:wrapper.grid, [class*="wrapper"][class*="grid"]'
    );
    const productCards = gridContainer ? Array.from(gridContainer.querySelectorAll(':scope > .flex-col, :scope > div[class*="flex-col"]')) : [];
    const cells = [];
    if (tabNames.length > 0) {
      const tabList = document.createElement("p");
      tabList.textContent = tabNames.filter((n) => n).join(", ");
      cells.push([tabList]);
    }
    productCards.forEach((card) => {
      const img = card.querySelector("img");
      const link = card.querySelector("a[href]");
      const title = card.querySelector(
        'h3, h4, [class*="title"], [class*="name"], p:first-of-type'
      );
      const description = card.querySelector(
        '[class*="description"], [class*="subtitle"], [class*="price"], p:nth-of-type(2)'
      );
      const hasContent = img || link && link.textContent.trim() || title && title.textContent.trim();
      if (hasContent) {
        const imageCell = img || document.createElement("span");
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
    if (cells.length <= 1 && productCards.length > 0) {
      const note = document.createElement("p");
      note.textContent = "Products loaded dynamically";
      cells.push([note]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-product", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-overlay.js
  function parse3(element, { document }) {
    const cardWrappers = element.querySelectorAll(":scope > .AnimEntry_Wrapper__NdnBh");
    const cells = [];
    cardWrappers.forEach((wrapper) => {
      const picture = wrapper.querySelector("picture");
      const img = wrapper.querySelector("img");
      const heading = wrapper.querySelector('h2, h3, [class*="titleSerif"]');
      const ctaLink = wrapper.querySelector("a.button-text, a.Button_Button__hAhll, .a11y-background a[href]");
      const imageCell = [];
      if (picture) {
        imageCell.push(picture);
      } else if (img) {
        imageCell.push(img);
      }
      const bodyCell = [];
      if (heading) {
        bodyCell.push(heading);
      }
      if (ctaLink) {
        const link = document.createElement("a");
        link.href = ctaLink.href || ctaLink.getAttribute("href");
        link.textContent = ctaLink.textContent.trim();
        bodyCell.push(link);
      }
      if (imageCell.length > 0 || bodyCell.length > 0) {
        cells.push([imageCell, bodyCell]);
      }
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-overlay", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-feature.js
  function parse4(element, { document }) {
    const heading = element.querySelector('h2.text-titleSerifMedium, h2[class*="titleSerif"], h2');
    const descriptionContainer = element.querySelector('.text-paragraphMedium, [class*="paragraph"]');
    const description = descriptionContainer ? descriptionContainer.querySelector("p") || descriptionContainer : element.querySelector("p");
    const imageLink = element.querySelector("a:has(img)");
    const image = element.querySelector('img[class*="object-cover"], img');
    const imageCell = [];
    if (imageLink && image) {
      const link = document.createElement("a");
      link.href = imageLink.href;
      const pic = image.closest("picture") || image;
      link.append(pic);
      imageCell.push(link);
    } else if (image) {
      const pic = image.closest("picture") || image;
      imageCell.push(pic);
    }
    const textCell = [];
    if (heading) textCell.push(heading);
    if (description) textCell.push(description);
    const cells = [
      [imageCell, textCell]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-discover.js
  function parse5(element, { document }) {
    const slides = element.querySelectorAll(".swiper-slide");
    const cells = [];
    slides.forEach((slide) => {
      const img = slide.querySelector('picture img, img.object-cover, img[class*="object-cover"]');
      if (!img) return;
      const picture = document.createElement("picture");
      const imgEl = document.createElement("img");
      imgEl.src = img.src;
      imgEl.alt = img.alt || "";
      picture.appendChild(imgEl);
      const heading = slide.querySelector('h2.text-titleSmall, h2[class*="titleSmall"], h2');
      const ctaContainer = slide.querySelector(".flex-row.flex-wrap a, a:has(.button-text)");
      const bodyCell = [];
      if (heading) {
        const h = document.createElement("h2");
        h.textContent = heading.textContent.trim();
        bodyCell.push(h);
      }
      if (ctaContainer) {
        const link = document.createElement("a");
        link.href = ctaContainer.href || ctaContainer.getAttribute("href") || "";
        const ctaText = ctaContainer.querySelector(".a11y-background, span");
        link.textContent = ctaText ? ctaText.textContent.trim() : ctaContainer.textContent.trim();
        bodyCell.push(link);
      }
      cells.push([picture, bodyCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-discover", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/longines-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      WebImporter.DOMUtils.remove(element, [".MuiDrawer-root"]);
      WebImporter.DOMUtils.remove(element, [".SkipToMainContent_SkipToMainContent__J9abN"]);
      WebImporter.DOMUtils.remove(element, ['[class*="NeedHelp"]', '[class*="needHelp"]', '[class*="need-help"]']);
      element.querySelectorAll('[class*="Zendesk"], [class*="zendesk"], [class*="zopim"], [class*="LiveChat"]').forEach((el) => el.remove());
      element.querySelectorAll("button, div, p, span").forEach((el) => {
        if (el.textContent.trim() === "Need help ?" && el.children.length === 0) {
          el.remove();
        }
      });
      const overflowDiv = element.querySelector(":scope .overflow-visible");
      if (overflowDiv && overflowDiv.children.length === 0) {
        overflowDiv.remove();
      }
    }
    if (hookName === TransformHook.afterTransform) {
      WebImporter.DOMUtils.remove(element, ['[class*="Header_Sticky"]']);
      WebImporter.DOMUtils.remove(element, ["footer"]);
      WebImporter.DOMUtils.remove(element, ["#uc-cross-domain-consent-sharing-bridge"]);
      WebImporter.DOMUtils.remove(element, ["next-route-announcer"]);
      WebImporter.DOMUtils.remove(element, ['[id^="batBeacon"]', "#inside_holder"]);
      WebImporter.DOMUtils.remove(element, ["iframe"]);
      const emptySection = element.querySelector("#__next > section");
      if (emptySection && emptySection.children.length === 0 && emptySection.textContent.trim() === "") {
        emptySection.remove();
      }
      WebImporter.DOMUtils.remove(element, ["noscript"]);
      WebImporter.DOMUtils.remove(element, ["link"]);
      WebImporter.DOMUtils.remove(element, ['[class*="NeedHelp"]', '[class*="needhelp"]']);
      element.querySelectorAll("p").forEach((p) => {
        if (p.textContent.trim() === "Need help ?" && !p.closest('[class*="block"]')) {
          p.remove();
        }
      });
      element.querySelectorAll('a[href^="#product-list"]').forEach((a) => {
        const parent = a.closest("p") || a;
        parent.remove();
      });
      element.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        if (src.includes("t.co/") || src.includes("analytics.twitter.com") || src.includes("c.clarity.ms") || src.includes("batBeacon")) {
          const picture = img.closest("picture");
          if (picture) picture.remove();
          else img.remove();
        }
      });
      element.querySelectorAll("p").forEach((p) => {
        const text = p.textContent.trim();
        const hasLinks = p.querySelectorAll("a, h1, h2, h3, h4").length > 0;
        if (hasLinks) return;
        if (/^[\s””“”„‟'']*$/.test(text)) {
          p.remove();
        }
      });
      const leakedTabTexts = ["Graduation Gifts", "Master", "PRIMALUNA", "DolceVita"];
      element.querySelectorAll("h2, h3").forEach((h) => {
        const txt = h.textContent.trim();
        if (leakedTabTexts.some((t) => txt === t) && !h.closest('[class*="block"]')) {
          h.remove();
        }
      });
    }
  }

  // tools/importer/transformers/longines-sections.js
  var TransformHook2 = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function transform2(hookName, element, payload) {
    if (hookName === TransformHook2.afterTransform) {
      const template = payload && payload.template;
      if (!template || !template.sections || template.sections.length < 2) return;
      const { document } = element.ownerDocument ? { document: element.ownerDocument } : { document };
      const doc = element.ownerDocument || document;
      const sections = [...template.sections];
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (i === 0) continue;
        let sectionEl;
        try {
          sectionEl = element.querySelector(section.selector);
        } catch (e) {
          continue;
        }
        if (!sectionEl) continue;
        if (section.style) {
          const metadataBlock = WebImporter.Blocks.createBlock(doc, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          sectionEl.before(metadataBlock);
        }
        const hr = doc.createElement("hr");
        sectionEl.before(hr);
      }
    }
  }

  // tools/importer/import-homepage.js
  var parsers = {
    "carousel-hero": parse,
    "cards-product": parse2,
    "cards-overlay": parse3,
    "columns-feature": parse4,
    "cards-discover": parse5
  };
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "Longines US homepage with hero banners, featured collections, and brand storytelling",
    urls: ["https://www.longines.com/en-us"],
    blocks: [
      {
        name: "carousel-hero",
        instances: ["main > .relative.mb-3"]
      },
      {
        name: "cards-product",
        instances: [".Blocks_Wrapper_mt1__Z7CrD:has(#time-for-dad-tab-0)", ".Blocks_Wrapper_mt1__Z7CrD:has(#dolcevita-tab-0)"]
      },
      {
        name: "cards-overlay",
        instances: [".Grid_Wrapper_full__1nv_T .grid.md\\:grid-cols-3", ".Grid_Wrapper_full__1nv_T .grid.md\\:grid-cols-2"]
      },
      {
        name: "columns-feature",
        instances: [".AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium)"]
      },
      {
        name: "cards-discover",
        instances: [".Blocks_Wrapper_mb2__zSXLA .swiper"]
      }
    ],
    sections: [
      {
        id: "section-1",
        name: "Hero Slider",
        selector: "main > .relative.mb-3",
        style: null,
        blocks: ["carousel-hero"],
        defaultContent: []
      },
      {
        id: "section-2",
        name: "Product Carousel 1",
        selector: "main > .relative.mb-3 + .Blocks_Wrapper_mt1__Z7CrD",
        style: null,
        blocks: ["cards-product"],
        defaultContent: []
      },
      {
        id: "section-3",
        name: "Category Tiles 3-Column",
        selector: ".Grid_Wrapper_full__1nv_T:has(.md\\:grid-cols-3)",
        style: null,
        blocks: ["cards-overlay"],
        defaultContent: []
      },
      {
        id: "section-4",
        name: "Feature Product",
        selector: ".AnimEntry_Animated__TK_C9:has(h2.text-titleSerifMedium)",
        style: null,
        blocks: ["columns-feature"],
        defaultContent: []
      },
      {
        id: "section-5",
        name: "Category Tiles 2-Column",
        selector: ".Grid_Wrapper_full__1nv_T:has(.md\\:grid-cols-2)",
        style: null,
        blocks: ["cards-overlay"],
        defaultContent: []
      },
      {
        id: "section-6",
        name: "Product Carousel 2",
        selector: ".Blocks_Wrapper_mt1__Z7CrD:has(#dolcevita-tab-0)",
        style: null,
        blocks: ["cards-product"],
        defaultContent: []
      },
      {
        id: "section-7",
        name: "Discover World of Longines",
        selector: ".Blocks_Wrapper_mt1__Z7CrD.Blocks_Wrapper_mb2__zSXLA",
        style: null,
        blocks: ["cards-discover"],
        defaultContent: ["h1.text-titleSerifLarge"]
      }
    ]
  };
  var transformers = [
    transform,
    ...PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [transform2] : []
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: PAGE_TEMPLATE });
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
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  var import_homepage_default = {
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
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
      executeTransformers("afterTransform", main, payload);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/index"
      );
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_homepage_exports);
})();
