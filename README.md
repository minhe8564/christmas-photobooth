# Christmas Photo Booth

Preview nine Christmas effects side by side, then capture a single photo, a collage, or a silent video. This browser app has a Korean interface inspired by Photo Booth on macOS.

**Open the photo booth** · [AWS Amplify](https://christmas-photobooth.amplify.app/) · [GitHub Pages](https://minhe8564.github.io/christmas-photobooth/)

## Quick start

Tested with Node.js 24 and npm.

```sh
git clone https://github.com/minhe8564/christmas-photobooth.git
cd christmas-photobooth
npm ci
npm run dev
```

Open the localhost URL printed in your terminal. You can preview the effects before granting camera access.

## Take your first photo

1. Click the **camera icon** in the upper right and allow camera access. The preview shows a mirrored view.
2. Click an effect to fill the screen, or keep the grid open to capture all nine effects in one photo.
3. Click the **red shutter** or press **Space** to start the three-second countdown.
4. Open the thumbnail in the lower right and download your photo.

**Download your photos and videos before refreshing or closing the tab.** The gallery only lasts for the current session.

## Capture modes

The controls appear in the lower left, from left to right.

| Mode | How it works | Output |
| --- | --- | --- |
| Four shots | Take four photos in sequence with one effect. | 2 × 2 JPEG collage |
| Photo (default) | Choose one effect or leave the grid open. | Single JPEG or 3 × 3 JPEG collage |
| Video | Record one effect. Press the shutter again to stop. | Silent WebM or MP4, depending on the browser |

### Image quality

The app requests up to 4K at 30 fps. Photos and videos use the camera feed at the available resolution and match the preview crop. A smaller window does not reduce export resolution at the same aspect ratio. Collages are capped at 16 megapixels to limit memory use. Actual video quality depends on your camera and browser.

## Effects

The browser draws the effects directly on the live camera feed using Canvas 2D.

- **Face tracking** — Santa hat, red nose, Santa beard, reindeer antlers, tree mask, and snowman hood follow one face. The filter holds its position briefly and fades out if you move out of view.
- **Scene effects** — Light up your face with warm string lights or add soft falling snow.
- **Candle cake** — Click the cake preview to toggle the flames. To blow them out, enable the microphone and blow toward it. Loud background noise can also trigger the effect.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Turn on the camera if it is off, start or cancel the countdown, or stop recording |
| ← / → | Switch to the previous or next effect |
| Esc | Cancel the countdown or return to the effects grid |

## Privacy

Camera frames, microphone input, and captures stay in the browser. The app uses the microphone only for the candle effect. Face tracking runs locally with MediaPipe Tasks Vision and Google's [BlazeFace short-range model](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite).

## Production build

```sh
npm run build
npm run preview
```

The preview command serves the built app locally.

## Hosting and domains

Both sites serve the app over HTTPS. They update independently.

| Live site | How to publish updates |
| --- | --- |
| [AWS Amplify](https://christmas-photobooth.amplify.app/) | **Manual.** Run `npm run build`, then zip the contents of `dist/` so `index.html` is at the archive root. Upload the ZIP to the `production` environment of `christmas-photobooth` in Sydney (`ap-southeast-2`). |
| [GitHub Pages](https://minhe8564.github.io/christmas-photobooth/) | **Automatic.** Push to `main`. The [GitHub Actions workflow](.github/workflows/pages.yml) builds and publishes `dist/`. |

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) is free for public repositories on GitHub Free. Each account can have one personal site and each repository can have one project site.

### Connect a custom domain to GitHub Pages (optional)

You can keep the free hosting and pay only for domain registration and renewal.

1. Search for a name such as `christmas-photobooth.com` at a domain registrar. Check availability and renewal pricing before registering it.
2. In your GitHub account, open **Settings → Pages → Add a domain**. Add the requested TXT record at your DNS provider, then [verify ownership](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Keep the TXT record.
3. In the repository, open **Settings → Pages → Custom domain**. Enter the registered domain without a protocol or path and save it.
4. At your DNS provider, add the four root records below. Add the last record if you also want `www` to work.
5. Once GitHub issues the certificate, enable **Enforce HTTPS** so visitors can use the camera and microphone. This option can take up to 24 hours to appear.

| Type | Host | Target |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `minhe8564.github.io` |

For a fork, replace `minhe8564` with the repository owner's GitHub username. See [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for current DNS settings.
