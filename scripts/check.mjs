import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { Preprocessor } from "content-tag";
import { transformSync } from "@babel/core";
import decorators from "@babel/plugin-proposal-decorators";
import { preprocess } from "@glimmer/syntax";
import * as sass from "sass";
import YAML from "yaml";

const settings = YAML.parse(fs.readFileSync("settings.yml", "utf8"));
const about = JSON.parse(fs.readFileSync("about.json", "utf8"));
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
assert.equal(about.component, true);
assert.equal(about.theme_version, pkg.version);
for (const asset of Object.values(about.assets)) assert.ok(fs.existsSync(asset), asset);
const processor = new Preprocessor();
const files = fs.readdirSync("javascripts/discourse", { recursive: true }).filter(f => /\.(?:gjs|js)$/.test(f));
let sources = "";
for (const file of files) {
  const filename = path.join("javascripts/discourse", file);
  const source = fs.readFileSync(filename, "utf8");
  sources += source;
  if (file.endsWith(".gjs")) {
    const template = source.match(/<template>([\s\S]*?)<\/template>/)?.[1];
    if (template) preprocess(template, { mode: "codemod" });
    const result = processor.process(source, { filename });
    transformSync(result.code, { filename, configFile: false, babelrc: false, plugins: [[decorators, { version: "2023-11" }]] });
  } else {
    transformSync(source, { filename, configFile: false, babelrc: false });
  }
  for (const [, ref] of source.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
    const target = path.resolve(path.dirname(filename), ref);
    assert.ok([target, `${target}.gjs`, `${target}.js`].some(f=>fs.existsSync(f)), `Missing import: ${filename}: ${ref}`);
  }
}
console.log(`Parsed ${files.length} source files and resolved relative imports.`);
const scss = fs.readFileSync("common/common.scss", "utf8");
for (const enabled of [true, false]) {
  for (const refine of [true, false]) {
    for (const compact of [true, false]) {
      for (const font of [true, false]) {
        const vars = `$enabled:${enabled};$refine_forum_styles:${refine};$compact_participants:${compact};$use_geist_font:${font};` +
          Object.keys(about.assets).map(key=>`$${key}:"/test-asset.ttf";`).join("");
        const result = sass.compileString(vars + scss);
        if (!enabled) assert.equal(result.css, "");
      }
    }
  }
}
console.log("Compiled all 16 stylesheet setting combinations.");

function validateDefault(key, row, props) {
  for (const [field, prop] of Object.entries(props)) {
    if (prop.required) assert.ok(row[field], `${key}.${field}: missing required value`);
    if (row[field] === undefined || row[field] === null) continue;
    const expected = prop.type === "integer" ? "number" : prop.type === "upload" ? "string" : prop.type;
    if (prop.type === "enum") {
      assert.ok(prop.choices.includes(row[field]), `${key}.${field}: invalid choice`);
      continue;
    }
    assert.equal(typeof row[field], expected, `${key}.${field}: invalid type`);
    if (prop.type === "integer") assert.ok(Number.isInteger(row[field]));
    if (prop.validations?.max_length) assert.ok(row[field].length <= prop.validations.max_length);
  }
}
for (const [key, value] of Object.entries(settings)) {
  if (value.type !== "objects") continue;
  assert.ok(Array.isArray(value.default), key);
  for (const row of value.default) validateDefault(key, row, value.schema.properties);
}
for (const locale of ["en", "zh_CN"]) {
  const data = YAML.parse(fs.readFileSync(`locales/${locale}.yml`, "utf8"))[locale];
  for (const key of Object.keys(settings)) assert.ok(data.theme_metadata.settings[key], `${locale}: ${key}`);
  for (const collection of ["featured_items", "forum_links", "resource_links", "header_links"]) {
    for (const field of Object.keys(settings[collection].schema.properties)) {
      assert.ok(data.theme_metadata.settings[collection].schema.properties[field]?.label, `${locale}: ${collection}.${field}`);
    }
  }
  for (const [, key] of sources.matchAll(/themePrefix\("([^\"]+)"\)/g)) assert.ok(key.split(".").reduce((v,k)=>v?.[k], data), `${locale}: ${key}`);
}
for (const [, key] of sources.matchAll(/settings\.([a-z_]+)/g)) assert.ok(settings[key], `Missing setting ${key}`);
assert.doesNotMatch(sources, /renderInOutlet\(["'][^"']*footer|analytics\.track|googletagmanager|google-analytics\.com|noreferrer|<iframe|setInterval\(/);
assert.doesNotMatch(sources, /subpage-data|localhost:|127\.0\.0\.1|topic\.html|categories\.html/);
assert.ok(scss.includes("aspect-ratio: 16 / 9"));
assert.ok(scss.includes("width: 24px; height: 24px"));
console.log("Validated admin schema, bilingual field labels, source boundaries and no extra tracker scripts/footer/player.");
console.log("Static validation only. A real Discourse test-theme installation is still required before activation.");
