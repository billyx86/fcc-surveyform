import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
    SITE_URL,
    OG_IMAGE_FILE,
    OG_IMAGE_URL,
    TWITTER_IMAGE_URL,
    OG_IMAGE_WIDTH,
    OG_IMAGE_HEIGHT,
} from "../site.config.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const html = readFileSync(path.join(root, "index.html"), "utf8");

function getAttr(tag, name) {
    const m = tag.match(new RegExp(`\\b${name}=(["'])([^"']*)\\1`, "i"));
    return m ? m[2] : null;
}

function getShareMetaTags(source) {
    const tags = [];
    for (const m of source.matchAll(/<meta\b[^>]*>/gi)) {
        const tag = m[0];
        const key = getAttr(tag, "property") ?? getAttr(tag, "name");
        if (key && /^(?:og|twitter):/i.test(key)) {
            tags.push({ key: key.toLowerCase(), content: getAttr(tag, "content") ?? "" });
        }
    }
    return tags;
}

function findShareMeta(tags, key) {
    return tags.find((t) => t.key === key.toLowerCase());
}

function readPngDimensions(filePath) {
    const buf = readFileSync(filePath);
    assert.ok(buf.length >= 24, `${filePath} is too small to be a valid PNG`);
    assert.deepEqual(
        [...buf.subarray(0, 8)],
        [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
        `${filePath} does not start with a valid PNG signature`
    );
    assert.equal(
        buf.subarray(12, 16).toString("ascii"),
        "IHDR",
        `${filePath} is missing the PNG IHDR chunk`
    );
    return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
    };
}

test("site.config.js derives share-card image URLs from a single SITE_URL (#23)", () => {
    assert.ok(SITE_URL.startsWith("https://"), "SITE_URL must use https://");
    assert.ok(SITE_URL.endsWith("/"), "SITE_URL must end with a trailing slash");
    assert.equal(OG_IMAGE_URL, `${SITE_URL}${OG_IMAGE_FILE}`);
    assert.equal(TWITTER_IMAGE_URL, OG_IMAGE_URL);
});

test("index.html og:url, og:image, and twitter:image derive exactly from SITE_URL (#23)", () => {
    const tags = getShareMetaTags(html);

    const ogUrl = findShareMeta(tags, "og:url");
    const ogImage = findShareMeta(tags, "og:image");
    const twitterImage = findShareMeta(tags, "twitter:image");

    assert.ok(ogUrl, "missing <meta property=\"og:url\">");
    assert.ok(ogImage, "missing <meta property=\"og:image\">");
    assert.ok(twitterImage, "missing <meta name=\"twitter:image\">");

    assert.equal(ogUrl.content, SITE_URL, "og:url must match SITE_URL exactly");
    assert.equal(
        ogImage.content,
        `${SITE_URL}og-image.png`,
        "og:image must equal SITE_URL + \"og-image.png\""
    );
    assert.equal(
        ogImage.content,
        OG_IMAGE_URL,
        "og:image must match OG_IMAGE_URL from site.config.js"
    );
    assert.equal(
        twitterImage.content,
        ogImage.content,
        "twitter:image must match og:image"
    );
    assert.equal(
        twitterImage.content,
        TWITTER_IMAGE_URL,
        "twitter:image must match TWITTER_IMAGE_URL from site.config.js"
    );
});

test("index.html og:image:width and og:image:height match committed og-image.png header (#23)", () => {
    const tags = getShareMetaTags(html);
    const widthTag = findShareMeta(tags, "og:image:width");
    const heightTag = findShareMeta(tags, "og:image:height");

    assert.ok(widthTag, "missing <meta property=\"og:image:width\">");
    assert.ok(heightTag, "missing <meta property=\"og:image:height\">");

    assert.equal(widthTag.content, "1200", "og:image:width must be \"1200\"");
    assert.equal(heightTag.content, "630", "og:image:height must be \"630\"");
    assert.equal(Number(widthTag.content), OG_IMAGE_WIDTH);
    assert.equal(Number(heightTag.content), OG_IMAGE_HEIGHT);

    const { width, height } = readPngDimensions(path.join(root, OG_IMAGE_FILE));
    assert.equal(
        Number(widthTag.content),
        width,
        `og:image:width (${widthTag.content}) does not match ${OG_IMAGE_FILE} width (${width})`
    );
    assert.equal(
        Number(heightTag.content),
        height,
        `og:image:height (${heightTag.content}) does not match ${OG_IMAGE_FILE} height (${height})`
    );
});

test("every absolute http(s) URL in share-card meta tags derives from SITE_URL (#23)", () => {
    const tags = getShareMetaTags(html);
    const expectedOrigin = new URL(SITE_URL).origin;
    const absoluteUrls = [];

    for (const { key, content } of tags) {
        const matches = content.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
        for (const url of matches) {
            absoluteUrls.push({ key, url });
            assert.ok(
                url.startsWith(SITE_URL),
                `share-card tag "${key}" uses URL "${url}" outside SITE_URL "${SITE_URL}"`
            );
            assert.equal(
                new URL(url).origin,
                expectedOrigin,
                `share-card tag "${key}" hardcodes a different origin than SITE_URL`
            );
        }
    }

    assert.ok(
        absoluteUrls.length >= 3,
        `expected at least 3 absolute share-card URLs (og:url, og:image, twitter:image), found ${absoluteUrls.length}`
    );
});
