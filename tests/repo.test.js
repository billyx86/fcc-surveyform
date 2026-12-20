import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");

test(".nvmrc exists and pins Node 22 (#17)", () => {
    const nvmrcPath = path.join(root, ".nvmrc");
    assert.ok(existsSync(nvmrcPath), ".nvmrc is missing");
    assert.equal(
        readFileSync(nvmrcPath, "utf8").trim(),
        "22",
        ".nvmrc should pin Node 22 to match CI"
    );
});

test("package.json declares engines.node >=20 (#17)", () => {
    const pkgPath = path.join(root, "package.json");
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    assert.equal(
        pkg.engines?.node,
        ">=20",
        "package.json should declare engines.node as \">=20\""
    );
});

test("README.md documents the Node 20+ requirement and npm test (#17)", () => {
    const readme = readFileSync(path.join(root, "README.md"), "utf8");
    assert.match(
        readme,
        /Node\s*20\+/i,
        "README.md should document the Node 20+ requirement"
    );
    assert.match(
        readme,
        /npm test/,
        "README.md should explain how to run the suite with npm test"
    );
});

test("scripts/make-og-image.py exists and targets 1200x630 with --out support (#22)", () => {
    const scriptPath = path.join(root, "scripts", "make-og-image.py");
    assert.ok(existsSync(scriptPath), "scripts/make-og-image.py is missing");
    const src = readFileSync(scriptPath, "utf8");
    assert.match(src, /\bWIDTH\s*=\s*1200\b/, "generator must define WIDTH = 1200");
    assert.match(src, /\bHEIGHT\s*=\s*630\b/, "generator must define HEIGHT = 630");
    assert.match(src, /["']--out["']/, "generator must support --out <path>");
    assert.match(src, /og-image\.png/, "generator must default to og-image.png");
});

test("README.md documents regenerating og-image.png and SITE_URL config (#22, #23)", () => {
    const readme = readFileSync(path.join(root, "README.md"), "utf8");
    assert.match(
        readme,
        /^##\s+Regenerating og-image\.png/m,
        "README.md should include a 'Regenerating og-image.png' section"
    );
    assert.match(readme, /Pillow/i, "README.md should name Pillow as the generator tool");
    assert.match(
        readme,
        /python3 scripts\/make-og-image\.py/,
        "README.md should document running python3 scripts/make-og-image.py"
    );
    assert.match(
        readme,
        /--out\s+\/tmp\/og-preview\.png/,
        "README.md should document previewing with --out /tmp/og-preview.png"
    );
    assert.match(readme, /1200[x×]630/, "README.md should document the 1200x630 canvas size");
    assert.match(readme, /site\.config\.js/, "README.md should list site.config.js");
    assert.match(readme, /SITE_URL/, "README.md should document SITE_URL");
    assert.match(readme, /tests\/share-url\.test\.js/, "README.md should list tests/share-url.test.js");
});
