'use strict';

const DEFAULT_LIMIT = 36;

// simple-icons ships as ES modules, so it is loaded lazily with dynamic import.
let catalogPromise;

const loadCatalog = () => {
  catalogPromise ??= import('simple-icons').then((module) => {
    const icons = Object.values(module).filter((icon) => icon && typeof icon === 'object' && icon.slug && icon.path);
    return { icons, bySlug: new Map(icons.map((icon) => [icon.slug, icon])) };
  });

  return catalogPromise;
};

const rank = (icon, query) => {
  const title = icon.title.toLowerCase();
  if (icon.slug === query) return 0;
  if (icon.slug.startsWith(query) || title.startsWith(query)) return 1;
  return 2;
};

module.exports = () => ({
  async find(slug) {
    const { bySlug } = await loadCatalog();
    return bySlug.get(String(slug ?? '').trim().toLowerCase()) ?? null;
  },

  async search(rawQuery, limit = DEFAULT_LIMIT) {
    const { icons } = await loadCatalog();
    const query = String(rawQuery ?? '').trim().toLowerCase();

    const matches = query
      ? icons
        .filter((icon) => icon.slug.includes(query) || icon.title.toLowerCase().includes(query))
        .sort((a, b) => rank(a, query) - rank(b, query) || a.title.localeCompare(b.title))
      : icons;

    return matches.slice(0, limit).map(({ slug, title, hex, path }) => ({ slug, title, hex, path }));
  },

  // Single-colour brand mark, filled with the brand colour, as an inline image source.
  toDataUri(icon) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${icon.hex}"><path d="${icon.path}"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  },
});
