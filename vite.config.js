import { defineConfig } from 'vite';
import { testimonialsHtml } from './src/testimonials.js';

// Testimonials are rendered into the HTML, so they are there before any script runs.
const prerender = {
  name: 'prerender-testimonials',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!-- testimonials -->', () => testimonialsHtml()) },
};

// The stylesheet is small (about 10 kB gzipped): inlining it saves a round trip before the first paint.
const inlineCss = {
  name: 'inline-css',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'];
    if (!html) return;
    html.source = String(html.source).replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (tag, file) => {
      const css = bundle[file];
      if (!css) return tag;
      delete bundle[file];
      return `<style>${css.source}</style>`;
    });
  },
};

export default defineConfig({ plugins: [prerender, inlineCss] });
