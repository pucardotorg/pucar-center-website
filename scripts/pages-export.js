#!/usr/bin/env node
/* GitHub Pages export (Dec 2026, temporary review deploy).

   The site is written for a domain root (Netlify): every internal link is
   root-relative ("/about/", "/assets/x.png", fetch("/contributors/...")).
   A GitHub Pages *project* site lives under a sub-path
   (https://pucardotorg.github.io/pucar-center-website/), so this script
   copies the site into _site/ and prefixes those root-relative URLs with
   the base path. The source files are never modified, so the Netlify
   launch needs nothing from here.

   Usage: node scripts/pages-export.js /pucar-center-website [outDir]

   Known gaps on Pages (fine for review): the contact form posts to Netlify
   Forms, which only exist on Netlify, so sending a message fails there. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BASE = (process.argv[2] || "").replace(/\/+$/, "");
const OUT = path.resolve(ROOT, process.argv[3] || "_site");
if (!/^\/[A-Za-z0-9._-]+$/.test(BASE)) {
  console.error('Usage: node scripts/pages-export.js /<repo-name> [outDir]');
  process.exit(1);
}

/* source-only or Netlify-only entries that should not be published */
const SKIP = new Set([".git", ".github", ".claude", "node_modules", "backups", "scripts",
  "content", "admin", "_site", "README.md", "CLAUDE.md", "netlify.toml", ".DS_Store", ".gitignore"]);

const entries = fs.readdirSync(ROOT).filter(function (n) { return !SKIP.has(n) && !n.startsWith("."); });
const esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
/* "/<top-level entry>" preceded by a quote, paren, = or whitespace */
const TOP = new RegExp("(^|[\"'`(=\\s,])/(?=(?:" + entries.map(esc).join("|") + ")(?:[/\"'`?#)\\s,]|$))", "gm");

function rewrite(text, ext) {
  let t = text.replace(TOP, "$1" + BASE + "/");
  if (ext === ".html") {
    /* bare home links: href="/" and in-page homepage anchors href="/#x" */
    t = t.replace(/(href|action)="\/(#[^"]*)?"/g, function (m, attr, hash) { return attr + '="' + BASE + "/" + (hash || "") + '"'; });
  }
  if (ext === ".js") {
    /* mobile menu's Home link and its "already home?" check */
    t = t.replace('addLink("/", "Home")', 'addLink("' + BASE + '/", "Home")')
      .replace('location.pathname !== "/"', 'location.pathname !== "' + BASE + '/"');
  }
  return t;
}

const TEXT = new Set([".html", ".css", ".js", ".json"]);
let files = 0, rewritten = 0;
function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    fs.readdirSync(src).forEach(function (n) {
      if (n === ".DS_Store") return;
      copy(path.join(src, n), path.join(dst, n));
    });
    return;
  }
  files++;
  const ext = path.extname(src).toLowerCase();
  if (TEXT.has(ext)) {
    const before = fs.readFileSync(src, "utf8");
    const after = rewrite(before, ext);
    if (after !== before) rewritten++;
    fs.writeFileSync(dst, after);
  } else {
    fs.copyFileSync(src, dst);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
entries.forEach(function (n) { copy(path.join(ROOT, n), path.join(OUT, n)); });
fs.writeFileSync(path.join(OUT, ".nojekyll"), ""); // serve files as-is, no Jekyll
console.log("Exported " + files + " files to " + path.relative(ROOT, OUT) + " (" + rewritten + " rewritten for base " + BASE + ")");
