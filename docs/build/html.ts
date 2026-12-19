import { JSDOM } from 'jsdom';
import { isAppEntryPath } from '../navigation/app-entry';
import { EXTERNAL_LINK_PATH, EXTERNAL_LINK_LABEL, isGitHubUrl } from '../navigation/external-link';
import { DOCS_BASE, DOCS_LOCALES, DOCS_LOCALE_NAMES, docsHref } from '../navigation/routes';
import { DOCS_ARTICLE_PREFETCH_ATTRIBUTE, isDocsArticleHref } from '../navigation/navigation-prefetch';
import type { HtmlPage, PageAssets, RenderedPage } from './contracts';
import { islandSpecs } from '../islands/registry';
import type { DocsIslandId } from '../islands/registry';
import { messages as entryEn } from '../messages/entry/en';
import { messages as entryJa } from '../messages/entry/ja';
import type { DocsLocale } from '../navigation/routes';
import { DOCS_PUBLIC_ORIGIN, docsSeoLinks } from './seo';
import type { DocsSeoRoute } from './seo';

function appendSeoLinks({ document, route }: { document: Document; route: DocsSeoRoute }): void {
  const { canonical, alternates } = docsSeoLinks({ route });
  const canonicalLink = document.createElement('link');
  canonicalLink.rel = 'canonical';
  canonicalLink.setAttribute('href', canonical);
  document.head.append(canonicalLink);
  for (const { language, href } of alternates) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = language;
    link.setAttribute('href', href);
    document.head.append(link);
  }
}

function appendAssets({ document, assets }: { document: Document; assets: PageAssets }): void {
  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.type = 'image/svg+xml';
  icon.setAttribute('href', assets.favicon);
  document.head.append(icon);
  for (const href of new Set(assets.styles)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.setAttribute('href', href);
    document.head.append(link);
  }
  for (const src of new Set(assets.scripts)) {
    const script = document.createElement('script');
    script.type = 'module';
    script.setAttribute('src', src);
    document.head.append(script);
  }
}

function appendBootstrap({ document, bootstrap }: { document: Document; bootstrap: string | undefined }): void {
  if (bootstrap === undefined) {
    return;
  }
  const script = document.createElement('script');
  script.src = bootstrap;
  // The self-hosted classic script restores preferences before body paint.
  document.head.append(script);
}

function isIslandName(name: string): name is DocsIslandId {
  return Object.hasOwn(islandSpecs, name);
}

export function inspectBody({ body }: { body: string }) {
  const fragment = JSDOM.fragment(body);
  return {
    fragment,
    islands: findIslands({ fragment }),
    hasAppEntryLinks: fragment.querySelector('a[data-docs-app-entry-path]') !== null,
    hasHomeBrand: fragment.querySelector('[data-docs-hero-brand]') !== null,
  };
}

function findIslands({ fragment }: { fragment: DocumentFragment }): DocsIslandId[] {
  const ids = new Set<string>();
  for (const element of fragment.querySelectorAll('[id]')) {
    const id = element.id;
    if (ids.has(id)) {
      throw new Error(`Duplicate Docs HTML ID: ${id}`);
    }
    ids.add(id);
  }
  const result = new Set<DocsIslandId>();
  for (const element of fragment.querySelectorAll('[data-docs-island]')) {
    const name = element.getAttribute('data-docs-island');
    if (!name || !isIslandName(name)) {
      throw new Error(`Unknown Docs island: ${String(name)}`);
    }
    if (element.parentElement?.closest('[data-docs-island]')) {
      throw new Error('Nested Docs islands are not supported');
    }
    const serialized = element.getAttribute('data-docs-props');
    if (!serialized) {
      throw new Error(`Missing props for Docs island ${name}`);
    }
    islandSpecs[name].parse({ serialized });
    result.add(name);
  }
  return [...result];
}

function appendGuidePrefetchRules({ document }: { document: Document }): void {
  const rules = {
    prefetch: [{
      where: { selector_matches: `a[${DOCS_ARTICLE_PREFETCH_ATTRIBUTE}]` },
      eagerness: 'moderate',
    }],
  } satisfies { prefetch: { where: { selector_matches: string }; eagerness: 'moderate' }[] };
  const script = document.createElement('script');
  script.type = 'speculationrules';
  // JSON is fixed at build time; escape markup delimiters for the script text boundary.
  script.textContent = JSON.stringify(rules).replaceAll('<', '\\u003c');
  document.head.append(script);
}

function renderDocumentInternal({ page, assets, bootstrap, guidePrefetch }: {
  page: HtmlPage;
  assets: PageAssets;
  bootstrap: string | undefined;
  guidePrefetch: 'enabled' | 'disabled';
}): string {
  const { body, title, description, locale, page: pageId, ...unhandledPage } = page;
  unhandledPage satisfies Record<PropertyKey, never>;
  const dom = new JSDOM('<!doctype html><html data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>');
  try {
    const document = dom.window.document;
    document.documentElement.lang = locale;
    document.title = `${title} | Naidan`;
    const meta = document.createElement('meta');
    meta.name = 'description';
    meta.content = description;
    document.head.append(meta);
    const color = document.createElement('meta');
    color.name = 'color-scheme';
    color.content = 'dark light';
    document.head.append(color);
    appendSeoLinks({ document, route: { kind: 'page', locale, page: pageId } });
    // Import a copy so link decoration never changes the source used for search.
    document.body.append(document.importNode(typeof body === 'string' ? JSDOM.fragment(body) : body, true));
    // Vue owns escaping. jsdom owns parsing/serialization; no HTML regex rewrites.
    validateBody({ document, locale, page: pageId });
    appendAssets({ document, assets });
    appendBootstrap({ document, bootstrap });
    switch (guidePrefetch) {
    case 'enabled': appendGuidePrefetchRules({ document });
      break;
    case 'disabled': break;
    default: {
      const unreachable: never = guidePrefetch;
      throw new Error(`Unknown prefetch mode: ${unreachable}`);
    }
    }
    return dom.serialize();
  } finally {
    dom.window.close();
  }
}

export function renderDocument({ page, assets, bootstrap }: { page: HtmlPage; assets: PageAssets; bootstrap: string | undefined }): string {
  return renderDocumentInternal({ page, assets, bootstrap, guidePrefetch: 'disabled' });
}

export function renderProductionDocument({ page, assets, bootstrap }: { page: HtmlPage; assets: PageAssets; bootstrap: string | undefined }): string {
  return renderDocumentInternal({ page, assets, bootstrap, guidePrefetch: 'enabled' });
}

function markExternalLink({ document, anchor, locale }: { document: Document; anchor: Element; locale: DocsLocale }): void {
  // Post-render additions inside an island would cause a hydration mismatch. Such
  // links must use ExternalLink.vue, which renders this same indication itself.
  const icons = anchor.querySelectorAll('[data-docs-external-icon]');
  if (icons.length) {
    if (icons.length !== 1 || icons[0]?.localName !== 'svg' || icons[0].getAttribute('aria-hidden') !== 'true' || icons[0].querySelector('path')?.getAttribute('d') !== EXTERNAL_LINK_PATH || !Array.from(anchor.querySelectorAll('.sr-only')).some(label => label.textContent === EXTERNAL_LINK_LABEL[locale])) {
      throw new Error('Invalid external-link indication; use ExternalLink.vue');
    }
    return;
  }
  if (anchor.closest('[data-docs-island]')) {
    throw new Error('Use ExternalLink.vue for external links inside an island');
  }
  anchor.setAttribute('data-docs-external', '');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('data-docs-external-icon', '');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', EXTERNAL_LINK_PATH);
  svg.append(path);
  const text = document.createElement('span');
  text.className = 'sr-only';
  text.textContent = EXTERNAL_LINK_LABEL[locale];
  anchor.append(svg, text);
}

function validateBody({ document, locale, page }: { document: Document; locale: DocsLocale; page: RenderedPage['page'] }): void {
  if (document.querySelectorAll('h1').length !== 1) {
    throw new Error('A Docs page must render exactly one h1');
  }
  if (document.body.querySelector('script, iframe, object, embed, base')) {
    throw new Error('Active content in static Docs body');
  }
  const origin = 'https://naidan-docs.invalid';
  const currentHref = docsHref({ locale, page });
  for (const marked of document.body.querySelectorAll(`[${DOCS_ARTICLE_PREFETCH_ATTRIBUTE}]`)) {
    const href = marked.getAttribute('href');
    if (marked.tagName !== 'A' || href === null || !isDocsArticleHref({ href }) || href === currentHref) {
      throw new Error('Invalid Docs article prefetch target');
    }
  }
  for (const element of document.body.querySelectorAll('*')) {
    for (const attribute of element.attributes) {
      if (attribute.name.toLowerCase().startsWith('on')) {
        throw new Error('Inline event attribute in Docs HTML');
      }
    }
  }
  for (const element of document.body.querySelectorAll('[href], [src], use')) {
    for (const attribute of ['href', 'src', 'xlink:href']) {
      const value = element.getAttribute(attribute);
      if (value === null) {
        continue;
      }
      const url = new URL(value, origin);
      const appEntryPath = element.tagName === 'A' ? element.getAttribute('data-docs-app-entry-path') : null;
      if (attribute === 'href' && appEntryPath !== null) {
        if (!isAppEntryPath({ value: appEntryPath }) || url.href !== new URL(appEntryPath, DOCS_PUBLIC_ORIGIN).href) {
          throw new Error('Invalid Docs app entry link');
        }
      }
      if (attribute === 'href' && element.tagName === 'A' && isDocsArticleHref({ href: value }) && value !== currentHref && !element.closest('[data-docs-island]')) {
        element.setAttribute(DOCS_ARTICLE_PREFETCH_ATTRIBUTE, '');
      }
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        // Media must use emitted local assets; no data-document exception.
        throw new Error(`Unsupported Docs URL protocol: ${url.protocol}`);
      }
      if ((attribute === 'src' || attribute === 'xlink:href' || element.tagName.toLowerCase() === 'use') && url.origin !== origin) {
        throw new Error('Docs media must be local build assets');
      }
      if (element.tagName === 'A' && url.origin !== origin) {
        element.setAttribute('rel', 'noopener noreferrer');
        element.setAttribute('referrerpolicy', 'no-referrer');
        if (isGitHubUrl({ href: url.href })) {
          element.setAttribute('target', '_blank');
        }
        if (appEntryPath === null) {
          markExternalLink({ document, anchor: element, locale });
        }
      }
    }
  }
}

const entryMessages = { en: entryEn, ja: entryJa };

function renderEntryDocument({ assets, bootstrap, kind }: { assets: PageAssets; bootstrap: string | undefined; kind: 'language' | 'missing' }): string {
  const dom = new JSDOM('<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main class="language-page"><h1>Naidan Docs</h1><nav aria-label="Language"></nav></main></body></html>');
  try {
    const document = dom.window.document;
    const nav = document.querySelector('nav');
    if (!nav) {
      throw new Error('Missing language navigation');
    }
    switch (kind) {
    case 'language': document.title = 'Naidan Docs';
      break;
    case 'missing': {
      document.title = '404 | Naidan Docs';
      const robots = document.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex';
      document.head.append(robots);
      break;
    }
    default: {
      const unreachable: never = kind;
      throw new Error(`Unknown entry: ${unreachable}`);
    }
    }
    for (const locale of DOCS_LOCALES) {
      const messages = entryMessages[locale];
      const paragraph = document.createElement('p');
      paragraph.lang = locale;
      switch (kind) {
      case 'language': paragraph.textContent = messages.choose;
        break;
      case 'missing': paragraph.textContent = `${messages.missing_title} — ${messages.missing_body}`;
        break;
      default: {
        const unreachable: never = kind;
        throw new Error(`Unknown entry: ${unreachable}`);
      }
      }
      nav.before(paragraph);
      const anchor = document.createElement('a');
      anchor.lang = locale;
      anchor.setAttribute('href', `${DOCS_BASE}${locale}/`);
      anchor.textContent = DOCS_LOCALE_NAMES[locale];
      nav.append(anchor);
    }
    appendAssets({ document, assets });
    appendBootstrap({ document, bootstrap });
    return dom.serialize();
  } finally {
    dom.window.close();
  }
}

function renderLocaleRootInternal({ assets, pages, bootstrap, guidePrefetch }: {
  assets: PageAssets;
  pages: Record<DocsLocale, RenderedPage>;
  bootstrap: string;
  guidePrefetch: 'enabled' | 'disabled';
}): string {
  const dom = new JSDOM(renderEntryDocument({ assets, bootstrap: undefined, kind: 'language' }));
  try {
    const document = dom.window.document;
    appendSeoLinks({ document, route: { kind: 'root' } });
    document.querySelector('main')?.setAttribute('data-docs-language-fallback', '');
    const meta = document.createElement('meta');
    meta.name = 'description';
    document.head.append(meta);
    for (const locale of DOCS_LOCALES) {
      const page = pages[locale];
      if (page.page !== 'index' || page.locale !== locale) {
        throw new Error('Invalid localized Docs home');
      }
      const fragment = JSDOM.fragment(page.body);
      if (findIslands({ fragment }).some(name => name !== 'search')) {
        throw new Error('The language-neutral home permits only the Docs search island');
      }
      const localized = new JSDOM(renderDocument({ page: { ...page, body: fragment }, assets: { styles: [], scripts: [], favicon: assets.favicon }, bootstrap: undefined }));
      try {
        const template = document.createElement('template');
        template.dataset.docsLocale = locale;
        template.dataset.title = localized.window.document.title;
        template.dataset.description = page.description;
        for (const child of localized.window.document.body.childNodes) {
          template.content.append(document.importNode(child, true));
        }
        document.body.append(template);
      } finally {
        localized.window.close();
      }
    }
    // This is deliberately classic and synchronous, rather than a deferred module.
    // External/self-hosted code works under the existing CSP without inline grants.
    appendBootstrap({ document, bootstrap });
    switch (guidePrefetch) {
    case 'enabled': appendGuidePrefetchRules({ document });
      break;
    case 'disabled': break;
    default: {
      const unreachable: never = guidePrefetch;
      throw new Error(`Unknown prefetch mode: ${unreachable}`);
    }
    }
    return dom.serialize();
  } finally {
    dom.window.close();
  }
}

export function renderLocaleRoot({ assets, pages, bootstrap }: {
  assets: PageAssets;
  pages: Record<DocsLocale, RenderedPage>;
  bootstrap: string;
}): string {
  return renderLocaleRootInternal({ assets, pages, bootstrap, guidePrefetch: 'disabled' });
}

export function renderProductionLocaleRoot({ assets, pages, bootstrap }: {
  assets: PageAssets;
  pages: Record<DocsLocale, RenderedPage>;
  bootstrap: string;
}): string {
  return renderLocaleRootInternal({ assets, pages, bootstrap, guidePrefetch: 'enabled' });
}

export function renderNotFound({ assets, bootstrap }: { assets: PageAssets; bootstrap: string | undefined }): string {
  return renderEntryDocument({ assets, bootstrap, kind: 'missing' });
}
