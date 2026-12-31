# Ridgeline Roofing: website concept

A fictional UK roofing landing page, designed and developed by **GHk Digities** as a portfolio piece. Ridgeline Roofing is not a real company. The site has no real reviews, accreditations, prices or contact details. The rating, project count and testimonials are invented, and each is labelled on the page as demo content.

- `index.html`: the landing page
- `case-study.html`: goals, approach, and before-and-after findings
- `404.html`: the page shown for a wrong address

## Run it locally

There is no build step and nothing to install.

```sh
python3 -m http.server 8080
```

Then open <http://localhost:8080>. A basic server does not apply `netlify.toml`, so check headers, caching and the 404 page on a Netlify preview.

## Structure

| Path | Contents |
| --- | --- |
| `css/styles.css` | All styles. Colours, type, spacing and shadows are variables in section 2. |
| `js/main.js` | Menu, popup, form demos, accordion and animations. |
| `assets/vendor/gsap-3.15.1/` | GSAP and ScrollTrigger, used for the process timeline only. Hosted here so the security policy can stay strict. [Licence](https://gsap.com/standard-license). |
| `assets/images/` | Responsive AVIF and WebP images, plus the sharing image. |
| `assets/fonts/` | Self-hosted Inter and Plus Jakarta Sans. |
| `netlify.toml` | Security headers, caching and redirects. |
| `robots.txt` | Allows crawling, so search engines can read the `noindex` instruction. |

## The forms are demonstrations

The booking and newsletter forms check input in the browser, show a result and clear it. Nothing is sent or stored:

- Fields have no `name` attributes, so a browser cannot include them in a request.
- Submit buttons stay disabled until the script has loaded.
- The Content-Security-Policy blocks form submissions and script connections.

Before using this code for a real business, connect a form service, add a privacy notice, and update `form-action` and `connect-src` in `netlify.toml`.

## Editing notes

- **Images:** files in `assets/` are cached for a year. Give a changed image a new name and update its references.
- **Animations:** all motion switches off when a visitor prefers reduced motion.
- **Site address:** the `og:image` address in both HTML files points to the current Netlify address. Update it, and add a canonical link, when the final address is confirmed.
- **Search:** `noindex` is set in the pages and in `netlify.toml` because the business is fictional.

## Deploy

The current production site was uploaded by hand and is not connected to this repository. To connect it:

1. In Netlify, open the project and link this repository under **Project configuration > Build & deploy**.
2. Set the production branch to `main`. Leave the build command empty and the publish directory as `.`.
3. Open a pull request to get a preview. Check it, then merge to publish.

Linking the repository can publish `main` straight away, so do it only when `main` is ready to go live.

## Roll back

- **Fastest:** in Netlify, open **Deploys**, choose the last good deploy and select **Publish deploy**.
- **In Git:** revert the merge commit on `main` and push. The version before this rebuild is commit `37bb87d`.

## Netlify badge

The Content-Security-Policy does not allow inline scripts. Netlify [documents](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/) that its "Powered by Netlify" badge does not appear under such a policy. Control the badge itself in **Project configuration > General > Powered by Netlify badge**, where the plan allows it.

## Image credits

Photos are from Pexels under the [Pexels licence](https://www.pexels.com/license/). They are illustrative and do not show work by Ridgeline Roofing or GHk Digities.

| File | Photographer | Changes |
| --- | --- | --- |
| `hero-roofer` and `social-preview` | [Hanna Payasnikava](https://www.pexels.com/photo/construction-worker-on-the-roof-7788264/) | Cropped |
| `example-chimney` | [Santiago Boada](https://www.pexels.com/photo/chimney-on-vintage-house-rooftop-21854540/) | Cropped |
| `example-tile` | [Clément Proust](https://www.pexels.com/photo/roof-construction-with-red-tiles-and-wooden-framework-31763538/) | Cropped |
| `example-flat` | [Bulat843](https://www.pexels.com/photo/roofer-applying-waterproof-membrane-to-flat-roof-39238328/) | Cropped, supplier lettering softened |
