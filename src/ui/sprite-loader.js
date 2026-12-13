import { spriteUrls } from '../services/sprite.js';

const cache = new Map();

const IMAGE_TIMEOUT_MS = 3000;

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;

    const finish = (value) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), IMAGE_TIMEOUT_MS);
    img.onload = () => finish(url);
    img.onerror = () => finish(null);
    img.src = url;
  });
}

async function firstLoadable(urls) {
  for (const url of urls) {
    const loaded = await loadImage(url);
    if (loaded) {
      return loaded;
    }
  }
  return null;
}

/**
 * Preload the best available sprite for an entry and cache the result.
 *
 * Resolves with the displayable URL (pokesprite, then PokeAPI) or `null` when
 * every candidate fails. Failures are not cached so a later round can retry.
 */
export function preloadSprite(entry) {
  const urls = spriteUrls(entry);
  if (urls.length === 0) {
    return Promise.resolve(null);
  }

  const key = urls.join('|');
  if (cache.has(key)) {
    return cache.get(key);
  }

  const promise = firstLoadable(urls).then((url) => {
    if (!url) {
      cache.delete(key);
    }
    return url;
  });
  cache.set(key, promise);
  return promise;
}
