// Any image dropped in src/assets/cards/ is picked up automatically.
// Name the file after the preset id: gcash.png, maya.webp, bpi.jpg, gotyme.png ...
// (ids are listed in BRAND_PRESETS in presets.js)
const files = import.meta.glob('../assets/cards/*.{png,jpg,jpeg,webp,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const CARD_IMAGES = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase(),
    url,
  ])
);

// Uploaded images are stored on the account (skin.image, a data URL).
// Preset images are stored by key (skin.imageKey) because Vite's built URLs change on every build.
export const resolveSkinImage = (skin) => skin.image || CARD_IMAGES[skin.imageKey] || '';
