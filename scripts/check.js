#!/usr/bin/env node
/* Mighty Bees content checker.
   Run it before you publish:  npm run check   (or: node scripts/check.js)
   It reads the four files in /data and tells you, in plain English, if
   anything would break the page. Green check = good. Red X = fix it first. */

const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data");
const errors = [];
const warnings = [];
const ok = [];

const SMART = { "“": "“", "”": "”", "‘": "‘", "’": "’" };

function read(file) {
  const full = path.join(DATA, file);
  if (!fs.existsSync(full)) { errors.push([file, "File is missing from the data folder."]); return null; }
  const raw = fs.readFileSync(full, "utf8");

  // Warn about curly "smart quotes" - the #1 cause of broken files.
  const lines = raw.split("\n");
  lines.forEach((line, i) => {
    for (const ch of Object.keys(SMART)) {
      if (line.indexOf(ch) !== -1) {
        warnings.push([file, 'Line ' + (i + 1) + ' has a curly quote (' + SMART[ch] + '). Replace it with a straight quote (").']);
        break;
      }
    }
  });

  try {
    return JSON.parse(raw);
  } catch (e) {
    errors.push([file,
      "This file isn't valid JSON, so the page can't read it.\n" +
      "     Reason: " + e.message + "\n" +
      "     Common causes: a curly “smart quote” instead of a straight \", a missing\n" +
      "     comma between items, or an extra comma after the LAST item in a list."]);
    return null;
  }
}

function isNum(n) { return typeof n === "number" && !isNaN(n); }
function isStr(s) { return typeof s === "string" && s.length > 0; }

// ---- goal.json ----
(function () {
  const d = read("goal.json");
  if (!d) return;
  if (typeof d !== "object" || Array.isArray(d)) { errors.push(["goal.json", "Should be a single { ... } block with 'raised' and 'goal'."]); return; }
  if (!isNum(d.raised) || d.raised < 0) errors.push(["goal.json", "'raised' should be a number of dollars, like 250 (no $ sign, no quotes)."]);
  if (!isNum(d.goal) || d.goal <= 0) { errors.push(["goal.json", "'goal' should be a dollar amount, like 1680 (no $ sign, no quotes)."]); return; }
  if (isNum(d.raised) && d.raised > d.goal) warnings.push(["goal.json", "'raised' is bigger than 'goal' - the bar will show as full."]);
  ok.push("goal.json - raised $" + d.raised.toLocaleString() + " of $" + d.goal.toLocaleString());
})();

// ---- posts.json ----
(function () {
  const d = read("posts.json");
  if (!d) return;
  if (!Array.isArray(d)) { errors.push(["posts.json", "Should be a list [ ... ] of posts."]); return; }
  let shown = 0, templates = 0;
  d.forEach((p, i) => {
    const w = "posts.json post #" + (i + 1);
    if (!p || typeof p !== "object") { errors.push([w, "This post isn't a proper { ... } block."]); return; }
    if (p.template === true) { templates++; return; }      // the copy-me block; skip strict checks
    shown++;
    if (!isStr(p.date) || !/^\d{4}-\d{2}-\d{2}$/.test(p.date))
      errors.push([w, "'date' should look like \"2026-10-02\" (year-month-day, in quotes)."]);
    if (!isStr(p.by)) warnings.push([w, "'by' (who wrote it) is empty."]);
    const body = Array.isArray(p.body) ? p.body : (isStr(p.body) ? [p.body] : null);
    if (!body || !body.length) errors.push([w, "'body' is empty - add at least one paragraph in quotes."]);
    else body.forEach((para, j) => { if (!isStr(para)) errors.push([w, "paragraph #" + (j + 1) + " should be text in \"quotes\"."]); });
    // Photos: either "photo" for one, or "photos" for a list.
    const shots = [];
    if (isStr(p.photo)) shots.push(p.photo);
    if (Array.isArray(p.photos)) {
      p.photos.forEach((item, j) => {
        if (isStr(item)) { shots.push(item); return; }
        if (item && typeof item === "object" && isStr(item.file)) {
          shots.push(item.file);
          // A .mp4 plays as a clip. It wants a "poster" too: a still to show
          // before anyone presses play.
          if (isStr(item.poster)) shots.push(item.poster);
          else if (/\.mp4$/i.test(item.file))
            warnings.push([w, "clip \"" + item.file + "\" has no \"poster\", so the page has nothing to show until someone presses play."]);
          return;
        }
        errors.push([w, "photo #" + (j + 1) + " in the \"photos\" list should be { \"file\": \"name.jpg\", \"caption\": \"...\" }, or { \"file\": \"name.mp4\", \"poster\": \"still.jpg\", \"caption\": \"...\" } for a clip."]);
      });
    } else if (isStr(p.photos)) {
      shots.push(p.photos);
    } else if (p.photos !== undefined) {
      errors.push([w, "\"photos\" should be a list [ ... ] of photos."]);
    }
    shots.forEach(file => {
      const img = path.join(__dirname, "..", "photos", file);
      const what = /\.mp4$/i.test(file) ? "clip" : "photo";
      if (!fs.existsSync(img)) warnings.push([w, what + " \"" + file + "\" isn't in the photos/ folder yet, so it won't show."]);
    });
  });
  ok.push("posts.json - " + shown + " post" + (shown === 1 ? "" : "s") + (templates ? " (+" + templates + " template, not published)" : ""));
})();

// ---- events.json ----
(function () {
  const d = read("events.json");
  if (!d) return;
  if (!Array.isArray(d)) { errors.push(["events.json", "Should be a list [ ... ] of events (use [] when it's empty)."]); return; }
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let upcoming = 0, past = 0, templates = 0;
  d.forEach((e, i) => {
    const w = "events.json event #" + (i + 1);
    if (!e || typeof e !== "object") { errors.push([w, "This event isn't a proper { ... } block."]); return; }
    if (e.template === true) { templates++; return; }
    if (!isStr(e.date) || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) {
      errors.push([w, "'date' should look like \"2026-11-11\" (year-month-day, in quotes)."]);
      return;
    }
    if (!isStr(e.what)) errors.push([w, "'what' is missing - say what's happening, in quotes."]);
    const p = e.date.split("-");
    const when = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(when.getTime())) { errors.push([w, "'date' isn't a real date."]); return; }
    if (when < today) past++; else upcoming++;
  });
  let line = "events.json - " + upcoming + " upcoming";
  if (past) line += ", " + past + " already passed (hidden automatically, no need to delete)";
  if (templates) line += " (+" + templates + " template, not published)";
  ok.push(line);
  if (!upcoming) warnings.push(["events.json", "Nothing upcoming, so the box will say \"Nothing on the calendar yet.\""]);
})();

// ---- thanks.json ----
(function () {
  const d = read("thanks.json");
  if (!d) return;
  if (!Array.isArray(d)) { errors.push(["thanks.json", "Should be a list [ ... ] (use [] when it's empty)."]); return; }
  d.forEach((t, i) => {
    const w = "thanks.json entry #" + (i + 1);
    if (isStr(t)) {
      if (!t.trim()) { errors.push([w, "Empty. Put a name in the quotes, or \"Anonymous\"."]); return; }
      const wanted = (t.match(/\]\(/g) || []).length;
      const good = (t.match(/\[[^\]]+\]\(https?:\/\/[^\s)]+\)/g) || []).length;
      if (wanted !== good) {
        errors.push([w, "Looks like a link but isn't quite right. It should read [Their Name](https://their-site.com) - square brackets, then round brackets, no space between them, and the address has to start with https://"]);
      }
      return;
    }
    if (t && typeof t === "object" && isStr(t.who)) {
      warnings.push([w, "Old style. This one still works, but it can be just the name in quotes now."]);
      return;
    }
    errors.push([w, "Should be a name in quotes, like \"The Alvarez Family\" or \"Anonymous\"."]);
  });
  ok.push("thanks.json - " + d.length + " thank-you" + (d.length === 1 ? "" : "s"));
})();

// ---- products.json ----
(function () {
  const d = read("products.json");
  if (!d) return;
  if (!Array.isArray(d)) { errors.push(["products.json", "Should be a list [ ... ] of items."]); return; }
  d.forEach((p, i) => {
    const w = "products.json item #" + (i + 1);
    if (!p || typeof p !== "object") { errors.push([w, "Should be a { \"name\": ..., \"description\": ..., \"price\": ... } block."]); return; }
    if (!isStr(p.name)) errors.push([w, "'name' is missing."]);
    if (!isStr(p.description)) warnings.push([w, "'description' is empty."]);
    if (!isStr(p.price) && !isNum(p.price)) warnings.push([w, "'price' is empty (e.g. \"$8\" or \"from $25\")."]);
  });
  ok.push("products.json - " + d.length + " item" + (d.length === 1 ? "" : "s"));
})();

// ---- report ----
console.log("\nChecking Mighty Bees data files...\n");
ok.forEach(line => console.log("  ✓ " + line));
if (warnings.length) {
  console.log("\n  Heads up (not blocking, but worth a look):");
  warnings.forEach(([f, m]) => console.log("  ⚠ " + f + ": " + m));
}
if (errors.length) {
  console.log("\n  Problems to fix before publishing:");
  errors.forEach(([f, m]) => console.log("  ✗ " + f + ": " + m));
  console.log("\nFound " + errors.length + " problem" + (errors.length === 1 ? "" : "s") + ". Fix the red ✗ lines, then run the check again.\n");
  process.exit(1);
}
console.log("\nAll good! Safe to publish. 🐝\n");
process.exit(0);
