# Dark Loading

[Español](README.es.md)

Every page dark in Chrome, including the ones that are white by default and while they load. It takes two pieces:

- **This extension** paints a dark background before the first frame and steps aside when the page shows its content.
- **Chrome's automatic dark mode** darkens the loaded page and leaves alone the ones that are already dark.

It asks for no extra permissions, stores no data and makes no network requests.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. **Load unpacked** → the `extension/` folder.
3. For incognito windows: **Details → Allow in Incognito**.
4. Open `chrome://flags/#enable-force-dark`, choose **Enabled with selective inversion of non-image
   elements** and click **Relaunch**. Plain **Enabled** also inverts small images: a black icon looks white.
5. Settings → Appearance → Mode: **Dark** (or Device, with a dark system theme).

Without step 4 the extension still removes the white flash, but white websites are white once loaded.

After editing a file, click reload on the extension's card.

## Limits

Chrome does not let extensions run on `chrome://` pages, the new tab page or the Chrome Web Store: Chrome's own
theme decides there (Settings → Appearance → Mode).

## Tests

`pnpm install && pnpm test` records the frames in the installed Chrome, with and without the extension and the
automatic dark mode. `node test/flash.mjs --live` does the same with real pages. Screenshots go to `test/out/`.

`node store/render.mjs` draws the icons and the store images again.

## License

[MIT](LICENSE). Privacy policy: [PRIVACY.md](PRIVACY.md).
