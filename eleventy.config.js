import { renderSeoTags } from "./site-src/_data/seo.js";
import { renderSiteHeader } from './site-src/_data/navigation.js';
import { MIRRORED_LOCALES } from './site-src/_data/siteRoutes.js';
import { finalizePublicInquiries } from './tools/lib/finalize-public-inquiries.mjs';
import { execFileSync } from 'node:child_process';

export default function (eleventyConfig) {
  eleventyConfig.addNunjucksFilter("homeCopy", (source, translations = {}) => translations[source] || source);
  eleventyConfig.addNunjucksShortcode("seoTags", renderSeoTags);
  eleventyConfig.addNunjucksShortcode('siteHeader', renderSiteHeader);
  for (const locale of MIRRORED_LOCALES) eleventyConfig.addWatchTarget('site-src/content/' + locale + '/');
  eleventyConfig.on('eleventy.after', async ({ outputMode }) => {
    if (outputMode !== 'fs') return;
    for (const locale of MIRRORED_LOCALES) {
      execFileSync(process.execPath, ['tools/build-russian-pages.mjs', locale], { stdio: 'inherit' });
    }
    await finalizePublicInquiries();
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
