import type { StrapiApp } from '@strapi/strapi/admin';

export default {
  config: {
    locales: [],
  },
  bootstrap(_app: StrapiApp) {
    const style = document.createElement('style');
    style.innerHTML = `
      [name="bpRoles"] {
        pointer-events: none;
        opacity: 0.6;
        background-color: #f6f6f9 !important;
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(style);
  },
};