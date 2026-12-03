const DB_NAME = 'half_the_closet_db';
const DB_VERSION = 1;
const STORE_ITEMS = 'custom_items';
const SAVED_OUTFITS_KEY = 'htc_saved_outfits_v1';
const HIDDEN_LOOKBOOK_KEY = 'htc_hidden_lookbook_v1';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ITEMS)) {
        db.createObjectStore(STORE_ITEMS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadCustomItems() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ITEMS, 'readonly');
      const req = tx.objectStore(STORE_ITEMS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCustomItem(item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite');
    tx.objectStore(STORE_ITEMS).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCustomItem(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite');
    tx.objectStore(STORE_ITEMS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function loadSavedOutfits() {
  try {
    const raw = localStorage.getItem(SAVED_OUTFITS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function persistSavedOutfits(outfits) {
  try {
    localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(outfits));
  } catch {
    // ignore quota errors
  }
}

export function loadHiddenLookbookIds() {
  try {
    const raw = localStorage.getItem(HIDDEN_LOOKBOOK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function persistHiddenLookbookIds(ids) {
  try {
    localStorage.setItem(HIDDEN_LOOKBOOK_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

/**
 * Calculates how many distinct outfits can be generated from the active closet.
 */
export function calculatePossibleOutfits(items) {
  const counts = { top: 0, outerwear: 0, bottom: 0, shoes: 0, accessory: 0 };
  for (const item of items) {
    if (counts[item.category] !== undefined) counts[item.category] += 1;
  }
  const base = Math.max(counts.top, 0) * Math.max(counts.bottom, 0);
  if (base === 0) return 0;
  const shoeFactor = Math.max(counts.shoes, 1);
  const outerFactor = counts.outerwear + 1;
  const accFactor = counts.accessory + 1;
  return base * shoeFactor * outerFactor * accFactor;
}

/**
 * Resizes an uploaded image file to max 720px and optionally strips a plain light background.
 */
export function processUploadedImage(file, removeLightBg = false) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: removeLightBg });
        ctx.drawImage(img, 0, 0, width, height);

        if (removeLightBg) {
          const imgData = ctx.getImageData(0, 0, width, height);
          const data = imgData.data;
          // Sample corner pixels to estimate background brightness
          const corners = [
            0,
            (width - 1) * 4,
            (height - 1) * width * 4,
            ((height - 1) * width + (width - 1)) * 4,
          ];
          let bgR = 255, bgG = 255, bgB = 255;
          let count = 0;
          let sumR = 0, sumG = 0, sumB = 0;
          for (const idx of corners) {
            if (data[idx + 3] > 200) {
              sumR += data[idx];
              sumG += data[idx + 1];
              sumB += data[idx + 2];
              count++;
            }
          }
          if (count > 0) {
            bgR = sumR / count;
            bgG = sumG / count;
            bgB = sumB / count;
          }

          // Flood-fill from edges for cleaner background removal without eating white clothes inside
          const visited = new Uint8Array(width * height);
          const queue = [];
          const threshold = 42;

          const isBgLike = (pIdx) => {
            const o = pIdx * 4;
            if (data[o + 3] < 20) return true;
            const dr = data[o] - bgR;
            const dg = data[o + 1] - bgG;
            const db = data[o + 2] - bgB;
            return Math.sqrt(dr * dr + dg * dg + db * db) < threshold;
          };

          for (let x = 0; x < width; x++) {
            const top = x;
            const bot = (height - 1) * width + x;
            if (isBgLike(top)) { visited[top] = 1; queue.push(top); }
            if (isBgLike(bot)) { visited[bot] = 1; queue.push(bot); }
          }
          for (let y = 0; y < height; y++) {
            const left = y * width;
            const right = y * width + (width - 1);
            if (!visited[left] && isBgLike(left)) { visited[left] = 1; queue.push(left); }
            if (!visited[right] && isBgLike(right)) { visited[right] = 1; queue.push(right); }
          }

          let head = 0;
          while (head < queue.length) {
            const cur = queue[head++];
            data[cur * 4 + 3] = 0;
            const cx = cur % width;
            const cy = (cur - cx) / width;

            if (cx > 0) {
              const n = cur - 1;
              if (!visited[n] && isBgLike(n)) { visited[n] = 1; queue.push(n); }
            }
            if (cx < width - 1) {
              const n = cur + 1;
              if (!visited[n] && isBgLike(n)) { visited[n] = 1; queue.push(n); }
            }
            if (cy > 0) {
              const n = cur - width;
              if (!visited[n] && isBgLike(n)) { visited[n] = 1; queue.push(n); }
            }
            if (cy < height - 1) {
              const n = cur + width;
              if (!visited[n] && isBgLike(n)) { visited[n] = 1; queue.push(n); }
            }
          }

          ctx.putImageData(imgData, 0, 0);
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
