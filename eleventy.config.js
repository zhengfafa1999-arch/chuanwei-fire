import { renderSeoTags } from "./site-src/_data/seo.js";
import { renderSiteHeader } from './site-src/_data/navigation.js';
import { execFileSync } from 'node:child_process';

export default function (eleventyConfig) {
  eleventyConfig.addNunjucksFilter("homeCopy", (source, translations = {}) => translations[source] || source);
  eleventyConfig.addNunjucksShortcode("seoTags", renderSeoTags);
  eleventyConfig.addNunjucksShortcode('siteHeader', renderSiteHeader);
  eleventyConfig.addWatchTarget('site-src/content/ru/');
  eleventyConfig.on('eleventy.after', ({ outputMode }) => {
    if (outputMode !== 'fs') return;
    // The Russian pages mirror the final English markup, including legacy pages.
    execFileSync(process.execPath, ['tools/build-russian-pages.mjs'], { stdio: 'inherit' });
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
