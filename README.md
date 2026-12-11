# Mighty Bees Robotics - website

The live site: **https://mightybeesrobotics.org**

It's one page. All the words and numbers that change come from five files in the
**`data/`** folder, so you can update the site **without ever touching the code**.
Edit a file on GitHub, commit, and the site updates itself in about a minute.

> **Golden rule:** if a data file has a typo in it, only *that* section of the
> page goes blank - the rest of the site keeps working. So a mistake is never a
> disaster. Still, run the checker (below) before you publish.

---

## Who edits what

| You want to... | Edit this file |
|---|---|
| Add a build-log post | `data/posts.json` |
| Add something to "What's coming up" | `data/events.json` |
| Update the money raised or the goals | `data/goal.json` |
| Add a thank-you | `data/thanks.json` |
| Change the shop items | `data/products.json` |

Don't edit `index.html` or anything else unless you mean to.

---

## How to edit on GitHub (no computer setup needed)

1. Go to the file on GitHub (e.g. `data/posts.json`).
2. Click the **pencil ✏️** (top right) to edit.
3. Make your change (see the shapes below).
4. Scroll down, write a short note like "added Oct 10 post", click **Commit changes**.
5. Wait ~1 minute, then refresh the site.

**Three rules that prevent 99% of mistakes:**
- Always use **straight quotes** `"like this"`, never curly “smart quotes”. (Phones and Word love to auto-change them - watch out.)
- Every item in a list is separated by a **comma**, except the **last** one, which has **no** comma after it.
- Don't delete the `[ ]` or `{ }` brackets.

---

## Adding a build-log post (`data/posts.json`)

The **first block in the file is a template** marked `"template": true`. It never
shows on the site - it's there for you to copy. To add a post:

1. Copy the whole template block (from its `{` to its `}`, including the comma after).
2. Paste it right below.
3. Change `"template": true` to `"template": false` (or delete that line).
4. Fill in your words. **Newest posts go at the top.**

A finished post looks like this:

```json
{
  "date": "2026-10-10",
  "by": "Maria",
  "title": "",
  "body": [
    "First paragraph of what happened this week.",
    "Second paragraph. Add as many as you want."
  ],
  "photo": "",
  "caption": ""
}
```

- `date` - `"YYYY-MM-DD"`, e.g. `"2026-10-10"`.
- `by` - your first name (this is the credit that shows on the post).
- `title` - optional headline; leave as `""` if you don't want one.
- `body` - a list of paragraphs, each in quotes. A full web link starting with
  `http` becomes clickable automatically.
- `photo` / `caption` - optional (see Photos below). Leave as `""` if none.

**More than one photo on a post.** Swap `photo` and `caption` for a `photos`
list. Each photo carries its own caption, so they can't get mixed up:

```json
  "photos": [
    { "file": "dec2-flinger.jpg", "caption": "Athena's flinger attachment." },
    { "file": "dec2-organizing.jpg", "caption": "The new project board." }
  ]
```

Two sit side by side on a computer and stack on a phone. Three or more wrap
onto more rows. Captions are optional - `{ "file": "shop.jpg" }` on its own is
fine. Don't use `photo` and `photos` on the same post; pick one.

**A video clip on a post.** Put an `.mp4` in `photos/` and name it in the same
`photos` list. Anything ending in `.mp4` plays instead of showing as a picture:

```json
  "photos": [
    { "file": "pc-build-team.jpg", "caption": "The PC we put together." },
    { "file": "laser-cutting.mp4",
      "poster": "laser-cutting-poster.jpg",
      "caption": "The Glowforge cutting a basswood sheet." }
  ]
```

`poster` is a still from the clip. It's what people see before they press play,
and it's what holds the space on the page, so always include one - the checker
warns you if you forget. Clips play muted and on a loop, with a play button;
nothing downloads until someone presses it, so a post with a clip loads just as
fast as one without.

Keep clips **short** - about eight seconds. Nobody watches thirty. Phone video
is also far too big to publish as-is (a 30-second clip is around 35 MB), so it
has to be shrunk first. Ask for help with that rather than committing the file
straight off the phone.

## What's coming up (`data/events.json`)

The box at the top right of the page. Same idea as posts: copy the template
block, change `"template": true` to `false`, fill it in.

```json
{
  "date": "2026-12-06",
  "what": "Qualifier at Somewhere Middle School",
  "where": "Doors 8am, first match 9:30"
}
```

- `date` - `"YYYY-MM-DD"`.
- `what` - one short line. Meetings we miss count too ("No meeting, Veterans Day").
- `where` - optional second line. Leave as `""` if there's nothing to add.

**You never have to delete old events.** The page sorts by date, hides anything
that's already passed, and shows the next five. Add things as you book them and
leave them there.

The line underneath ("We meet Wednesdays and Fridays, 4 to 5") is in
`index.html`, not in this file - it's the standing schedule, not an event.

## Money and goals (`data/goal.json`)

> **The counter is switched off right now.** Nothing in this file shows on the
> site. To bring it back for the next fundraiser, see the note next to `.tally`
> in `index.html` - it has the block of markup to paste back in.


```json
{
  "raised": 0,
  "goal": 1680
}
```

- `raised` - total raised so far, a plain number of dollars (no `$`, no quotes).
- `goal` - what we're aiming for, same format.

The bar on the page fills itself in from those two numbers. As money comes in,
change `raised` and nothing else.

## Thank-yous (`data/thanks.json`)

The heading on the page reads "Thanks to..." and each line finishes that
sentence. So write the line the way you'd say it out loud.

```json
[
  "[BR Nation](https://brnation.group/en/) for their donation of $250",
  "The Alvarez Family",
  "Anonymous"
]
```

Each line is in quotes with a comma after it (no comma on the last one).

To make a name clickable (business sponsors usually want this), write it as
`[Their Name](https://their-site.com)` - square brackets, then round brackets,
no space between them, and the address has to start with `https://`. It can sit
anywhere in the line. Plain names stay plain.

Two rules about what you put in a line:
- Use `"Anonymous"` unless they said it's OK to use their name.
- Only show an amount if they said that's OK too. If they didn't say, leave it
  off and just write the name.

When it's empty, leave it as `[]` and the section shows "Be the first."

## Shop items (`data/products.json`)

```json
[
  { "name": "Name keychain", "description": "Your name, your colors.", "price": "$8" }
]
```

`price` is text, so `"from $25"` is fine too.

---

## Photos

- Put image files in the **`photos/`** folder, then reference the file name in a
  post's `"photo"` field (e.g. `"photo": "field-build.jpg"`).
- Use **`.jpg`** and keep them reasonably small (phones shoot huge files -
  resize to around 1200px wide so the page loads fast).
- **Shoot the robot and the work, not students' faces,** until media releases are
  confirmed.
- Video clips go in the same folder as **`.mp4`**, with a `.jpg` poster
  alongside them. See "A video clip on a post" above.

---

## Check your work before publishing

If you have Node installed on a computer, from this folder run:

```
npm run check
```

(or `node scripts/check.js`). It reads all five data files and tells you in plain
English if anything's wrong - missing commas, smart quotes, empty fields - and
won't let a broken file reach the site unnoticed. Green ✓ means you're good.

---

## For whoever maintains the code

- Static site, **no build step, no backend, no framework.** Hosted on GitHub
  Pages from `main` at the repo root; a commit to `main` publishes.
- Custom domain via the `CNAME` file; DNS is on Cloudflare (A records → GitHub
  Pages IPs, `www` CNAME → `mighty-bees.github.io`), HTTPS enforced.
- `team@mightybeesrobotics.org` forwards to the coach via Cloudflare Email Routing.
- Config that isn't content (team number, contact email, payment link) lives in a
  small `<script>` block near the top of `index.html`.
- The page `fetch()`es the data files, so to preview locally you need a tiny web
  server (`python3 -m http.server`) - opening `index.html` directly with `file://`
  will show empty sections.
