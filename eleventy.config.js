import { renderSeoTags } from "./site-src/_data/seo.js";
import { renderSiteHeader } from './site-src/_data/navigation.js';
import { execFileSync } from 'node:child_process';

export default function (eleventyConfig) {
  eleventyConfig.addNunjucksFilter("homeCopy", (source, translations = {}) => translations[source] || source);
  eleventyConfig.addNunjucksShortcode("seoTags", renderSeoTags);
  eleventyConfig.addNunjucksShortcode('siteHeader', renderSiteHeader);
  eleventyConfig.addWatchTarget('site-src/content/ru/');
  eleventyConfig.addWatchTarget('site-src/content/id/');
  eleventyConfig.addWatchTarget('site-src/content/th/');
  eleventyConfig.addWatchTarget('site-src/content/vi/');
  eleventyConfig.addWatchTarget('site-src/content/ms/');
  eleventyConfig.addWatchTarget('site-src/content/tr/');
  eleventyConfig.on('eleventy.after', ({ outputMode }) => {
    if (outputMode !== 'fs') return;
    for (const locale of ['ru', 'id', 'th', 'vi', 'ms', 'tr']) {
      execFileSync(process.execPath, ['tools/build-russian-pages.mjs', locale], { stdio: 'inherit' });
    }
  });

  return {
    dir: {
      input: "site-src",
      includes: "_includes",
      data: "_data",
      output: "."
    },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk"
  };
}
