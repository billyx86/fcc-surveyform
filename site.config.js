/**
 * Single source of truth for the deployed site origin and derived share-card
 * metadata (#23). Because this is a static HTML page with no build step,
 * `tests/share-url.test.js` pins `index.html` against these constants so the
 * origin cannot drift across meta tags.
 */
export const SITE_URL = "https://billyx86.github.io/fcc-surveyform/";

export const OG_IMAGE_FILE = "og-image.png";
export const OG_IMAGE_URL = new URL(OG_IMAGE_FILE, SITE_URL).href;
export const TWITTER_IMAGE_URL = OG_IMAGE_URL;

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
