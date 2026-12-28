# Nitya Vodela · Portfolio

An interactive 3D Earth portfolio.

## Publish with GitHub Pages
1. Create a public repository named `nityavodela.github.io`.
2. Choose "uploading an existing file", drag in everything inside this folder (including `assets`), and commit.
3. Open Settings > Pages. Set Source to "Deploy from a branch", then `main` and `/ (root)`, and save.
4. After a few minutes the site is at https://nityavodela.github.io

## Preview on your computer
Opening index.html directly will not load the Earth. Run `python3 -m http.server` in this folder
and visit http://localhost:8000

## Edit
- Text and photos: `index.html` (replace each "Photo" box with `<img src="assets/name.jpg" alt="..." style="width:100%;border-radius:14px">`)
- Looks: `style.css`
- Pins (name, latitude, longitude): `script.js`. Each pin name must match a `data-place` block in index.html.

Three.js (cdnjs) and the fonts (Google Fonts) load from the internet.
