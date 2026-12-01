# Mustafa Al Asadi, personal site

A static site with no build step. Plain HTML, CSS and JavaScript, ready for GitHub Pages.

```
index.html              the page
404.html                "page not found" page (GitHub Pages uses it automatically)
.nojekyll               tells GitHub Pages to serve files as they are
assets/css/styles.css   all styling
assets/js/matrix.js     the LED dot-matrix renderer
assets/js/main.js       app previews, copy-email button, small details
assets/fonts/           Schibsted Grotesk + Newsreader (self-hosted, SIL Open Font License)
assets/img/             favicon, Apple touch icon, social share image
```

## Preview locally

From this folder run `python3 -m http.server 8000`, then open http://localhost:8000.

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example `mustafaalasadi.com` or `portfolio`).
2. Upload everything in this folder to the root of the repository, including the hidden `.nojekyll` file.
3. In the repository, go to **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Connect your custom domain

1. In **Settings > Pages > Custom domain**, type your domain (for example `www.yourdomain.com`) and save. GitHub adds a `CNAME` file to the repo for you.
2. At your domain registrar, add DNS records:
   - For `www`: a **CNAME** record pointing to `<your-username>.github.io`
   - For the bare domain (`yourdomain.com`): four **A** records pointing to
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Wait for DNS to update (minutes to a few hours), then tick **Enforce HTTPS**.

## After the domain works

- In `index.html`, change `assets/img/og-image.png` in the `og:image` tag to the full address,
  for example `https://www.yourdomain.com/assets/img/og-image.png`. Some apps (iMessage, LinkedIn, Slack) need the full
  address to show the preview card when you paste your link.
- `404.html` uses root paths (`/assets/...`), which work once the custom domain is connected.

## Editing content

All the words live in `index.html`. Search for the text you want to change and edit it in place.
The scrolling message on the hero sign is in `assets/js/main.js` (look for `Software engineer`).
