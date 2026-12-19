# Locales Guide — Translation Files

## Purpose

These two files contain **all visible text** displayed on the website.
Changing text here changes what users read without touching any component code.

| File     | Language           |
|----------|--------------------|
| `id.json`| Bahasa Indonesia (default) |
| `en.json`| English            |

---

## How It Works

The website reads these files through `src/hooks/useTranslation.js`.  
Components use the `t('key.path')` function to look up text by key.

Example — in a component:
```js
const { t } = useTranslation();
// t('nav.home') returns "Beranda" (id) or "Home" (en)
```

Keys use **dot notation** to match the JSON structure:
- `'nav.home'` → `{ "nav": { "home": "..." } }`
- `'home.hero.slide1.title'` → deeply nested

---

## IMPORTANT RULES

1. **Keep both files in sync.**  
   Every key in `id.json` must also exist in `en.json` and vice versa.  
   A missing key causes the raw key string to appear on the website.

2. **Never delete a key** unless you also remove it from the other file  
   and remove all `t('that.key')` calls from the components.

3. **Variable interpolation** uses `{{variableName}}` syntax:
   ```json
   "copyright": "© {{year}} PMVMJ"
   ```
   Used in code as: `t('footer.copyright', { year: '2025' })`

4. **JSON does not support comments.**  
   Use this guide file for documentation instead.

---

## Key Structure Overview

```
site.*          — Organization name, slogan, description (used in meta tags)
nav.*           — Navigation menu labels
theme.*         — Dark/light mode toggle button labels
language.*      — Language toggle button labels

home.hero.*     — Hero carousel slides (slide1, slide2, slide3)
home.welcome.*  — Homepage welcome section
home.about.*    — Homepage about preview section
home.activities.*— Homepage activities section
home.news.*     — Homepage news preview section
home.events.*   — Homepage upcoming event section
home.gallery.*  — Homepage gallery preview section
home.join.*     — Homepage join CTA section

about.*         — About page (history, vision, mission, values, timeline)
news.*          — News page labels and UI text
events.*        — Events page labels and UI text
gallery.*       — Gallery page labels and UI text
contact.*       — Contact page labels and UI text

footer.*        — Footer text
common.*        — Shared UI labels (Loading, Close, Read More, etc.)
404.*           — 404 Not Found page
```

---

## How to Change Visible Text

1. Open `id.json` — find the key for the text you want to change
2. Edit the value (the text after the `:`)
3. Open `en.json` — find the same key and update the English version
4. Save both files

**Example:** Change the homepage welcome title  
In `id.json`:
```json
"welcome": {
  "title": "Selamat Datang di PMVMJ"  ← edit this
}
```
In `en.json`:
```json
"welcome": {
  "title": "Welcome to PMVMJ"  ← edit this too
}
```

---

## How to Add a New Translation Key

1. Add the key to `id.json` in the appropriate section
2. Add the same key to `en.json` with the English translation
3. Use `t('your.new.key')` in the component

**Example:** Adding a new hero slide (slide4)

In `id.json`, inside `home.hero`:
```json
"slide4": {
  "badge": "Label Badge",
  "title": "Judul Slide",
  "subtitle": "Subjudul Bergradien",
  "description": "Deskripsi singkat untuk slide ini.",
  "cta": "Tombol Utama",
  "ctaSecondary": "Tombol Sekunder"
}
```
Then do the same in `en.json` with English text.  
Finally, add the slide object in `src/data/hero.js`.
