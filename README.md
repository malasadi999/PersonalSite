# Mustafa Al Asadi, personal site

A static site with no build step: plain HTML, CSS and JavaScript, ready for GitHub Pages.

```
index.html              the page (all the text lives here)
404.html                "page not found" page (GitHub Pages uses it automatically)
.nojekyll               tells GitHub Pages to serve files as they are
assets/css/styles.css   all styling
assets/js/main.js       menu, dark mode, animations, contact form, back-to-top button
assets/img/             your photo (mustafa.jpg), favicon, Apple touch icon, social share image
```

App icons and screenshots load straight from your Google Play listings, so they always match the store.
If you update your store screenshots, copy the new image links from Google Play into `index.html`.

To change your photo, replace `assets/img/mustafa.jpg` with a new image of the same name
(a sharper photo at least 800 px wide looks best).

The contact form has no server behind it (GitHub Pages can't run one). When a visitor presses
"Send Message", it opens their email app with the message already filled in and addressed to you.

## Preview locally

From this folder run `python -m http.server 8000`, then open http://localhost:8000.

## Publish on GitHub Pages

1. Push this folder to the `main` branch of your repository.
2. On GitHub, open the repo's **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Connect your custom domain

1. In **Settings > Pages > Custom domain**, type your domain (for example `www.yourdomain.com`) and save. GitHub adds a `CNAME` file to the repo for you.
2. At your domain registrar, add DNS records:
   - For `www`: a **CNAME** record pointing to `<your-username>.github.io`
   - For the bare domain: four **A** records pointing to
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Wait for DNS to update, then tick **Enforce HTTPS**.

## After the domain works

- In `index.html`, change `assets/img/og-image.png` in the `og:image` tag to the full address,
  for example `https://www.yourdomain.com/assets/img/og-image.png`, so the preview card shows when you paste your link.
- `404.html` uses root paths (`/assets/...`), which work once the custom domain is connected.
