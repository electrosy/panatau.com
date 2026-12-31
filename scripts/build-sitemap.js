#!/usr/bin/env node
"use strict";

var fs = require("fs");
var path = require("path");

var ROOT = path.resolve(__dirname, "..");
var ORIGIN = "https://panatau.com";
var LASTMOD = {
  "forest.html": "2026-10-06",
  "wooden-churches.html": "2026-10-07",
  "pottery.html": "2026-10-09",
  "winter.html": "2026-12-04",
  "wildlife.html": "2026-10-13",
  "sea.html": "2026-10-14",
  "proverbs.html": "2026-10-15",
  "storks.html": "2026-10-16",
  "tuica.html": "2026-10-19",
  "delta.html": "2026-10-20",
  "troita.html": "2026-10-21",
  "gates.html": "2026-10-22",
  "dragobete.html": "2026-12-21",
  "men.html": "2026-10-26",
  "colinde.html": "2026-12-02",
  "martisor.html": "2026-12-07",
  "sanziene.html": "2026-12-31",
  "shepherds.html": "2026-12-14",
  "women.html": "2026-11-02",
  "wedding.html": "2026-11-03",
  "dialects.html": "2026-11-04",
  "paste.html": "2026-12-24",
  "dance.html": "2026-12-10",
  "villages.html": "2026-11-09",
  "crafts.html": "2026-11-10",
  "music.html": "2026-12-10",
  "games.html": "2026-11-12",
  "sezatoare.html": "2026-11-13",
  "stories.html": "2026-11-16",
  "romance.html": "2026-11-25",
  "house.html": "2026-11-18",
  "borders.html": "2026-11-27",
  "year.html": "2026-12-31",
  "orthodoxy.html": "2026-12-31",
  "north.html": "2026-12-14",
  "andrei.html": "2026-12-01",
  "nicolae.html": "2026-12-01",
  "unire.html": "2026-12-01",
  "ignat.html": "2026-12-01",
  "craciun.html": "2026-12-02",
  "anul-nou.html": "2026-12-03",
  "boboteaza.html": "2026-12-04",
  "ziua-ursului.html": "2026-12-04",
  "babele.html": "2026-12-21",
  "sangiorz.html": "2026-12-24",
  "rusalii.html": "2026-12-31",
  "sumedru.html": "2026-12-14",
  "florii.html": "2026-12-21",
  "blagovestenia.html": "2026-12-31",
  "inaltarea.html": "2026-12-24",
  "santamaria.html": "2026-12-28",
  "sanpetru.html": "2026-12-31",
  "moara.html": "2026-12-08"
};

function walk(dir, out) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name.charAt(0) === ".") return;
    var full = path.join(dir, name);
    var rel = path.relative(ROOT, full).replace(/\\/g, "/");
    var stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === "node_modules" || name === "images") return;
      walk(full, out);
      return;
    }
    if (name.slice(-5) === ".html") out.push(rel);
  });
}

function toUrl(rel) {
  if (rel === "index.html") return ORIGIN + "/";
  if (rel.slice(-11) === "/index.html") {
    return ORIGIN + "/" + rel.slice(0, -10);
  }
  return ORIGIN + "/" + rel;
}

function isRedirectOnly(rel) {
  var html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  return /http-equiv=["']refresh["']/i.test(html) && !/<main/i.test(html);
}

function uniqueSorted(entries) {
  var seen = {};
  var out = [];
  entries.sort(function (a, b) {
    if (a.url === ORIGIN + "/") return -1;
    if (b.url === ORIGIN + "/") return 1;
    return a.url < b.url ? -1 : a.url > b.url ? 1 : 0;
  }).forEach(function (entry) {
    if (seen[entry.url]) return;
    seen[entry.url] = true;
    out.push(entry);
  });
  return out;
}

function main() {
  var files = [];
  walk(ROOT, files);
  var entries = [];
  files.forEach(function (rel) {
    if (isRedirectOnly(rel)) return;
    entries.push({ url: toUrl(rel), lastmod: LASTMOD[rel] || "" });
  });
  entries = uniqueSorted(entries);
  var xml = [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">"
  ].concat(entries.map(function (entry) {
    var lastmod = entry.lastmod ? "<lastmod>" + entry.lastmod + "</lastmod>" : "";
    return "  <url><loc>" + entry.url + "</loc>" + lastmod + "</url>";
  })).concat(["</urlset>", ""]).join("\n");
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml);
  console.log("Wrote " + entries.length + " URLs to sitemap.xml");
}

main();
