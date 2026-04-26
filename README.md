## Font swap (ABC Arizona Flare)

Right now the UI uses **Cormorant Garamond** as a high-quality serif placeholder.

When you have **ABC Arizona Flare** available locally, add it (woff2 recommended) and update `styles.css`:

- Replace `--serif` in `:root` with your `@font-face` + font-family name.

Example (sketch):

```css
@font-face {
  font-family: "ABC Arizona Flare";
  src: url("./fonts/ABCArizonaFlare.woff2") format("woff2");
  font-weight: 300 700;
  font-style: normal;
  font-display: swap;
}
```

