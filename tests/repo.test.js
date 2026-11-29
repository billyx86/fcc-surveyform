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
