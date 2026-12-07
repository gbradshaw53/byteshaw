/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Downscales an already-read data: URL to at most `maxDimension` px on its
 * longest edge and re-encodes it as JPEG — a photo straight off a phone
 * camera can be 10-20MB+ raw, and embedding that directly into a
 * CurriculumBlock (rather than uploading it to storage and referencing a
 * URL) bloats every save of the page it's on, can blow past
 * localStorage's per-origin quota (thrown synchronously, mid-render, with
 * nothing catching it) and Firestore's ~1MB document cap. Resizing before
 * it's ever stored keeps it to a sane size regardless of the source photo.
 * Mirrors the resize step already used for student photos
 * (studentPhotoUpload.ts) and the school logo/header (useSchoolBrandingData.ts).
 */
export function resizeDataUrl(rawDataUrl: string, maxDimension: number, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Browsers (every major one except Safari) can't decode HEIC/HEIF at
    // all — img.onload simply never fires for it. Without this timeout, an
    // unrecognised/undecodable image silently hangs this promise forever:
    // no thumbnail, no error, no console output, nothing — which reads
    // exactly like "the upload just didn't do anything." 6s is generous for
    // even a large photo to decode; anything slower than that has failed.
    const timeoutId = setTimeout(() => {
      reject(new Error('This image could not be read by your browser. If it’s an iPhone HEIC photo, please convert it to JPG/PNG first (or choose "Most Compatible" in your iPhone’s camera format setting) and try again.'));
    }, 6000);
    const settle = (fn: () => void) => { clearTimeout(timeoutId); fn(); };
    img.onload = () => {
      settle(() => {
        let w = img.width;
        let h = img.height;
        if (w > maxDimension || h > maxDimension) {
          if (w > h) {
            h = Math.round((h * maxDimension) / w);
            w = maxDimension;
          } else {
            w = Math.round((w * maxDimension) / h);
            h = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(rawDataUrl);
        }
      });
    };
    // Previously fell back to resolve(rawDataUrl) here — silently "succeeding"
    // with the original, undecodable file (e.g. HEIC) as the "resized"
    // result. That data URL can never render as an <img src>, so the
    // thumbnail and every later use of it just showed nothing, with no
    // error anywhere to explain why — reject with a clear, actionable
    // message instead so the failure is visible.
    img.onerror = () => {
      settle(() => reject(new Error('This image format isn’t supported by your browser. If it’s an iPhone HEIC photo, please convert it to JPG/PNG first and try again.')));
    };
    img.src = rawDataUrl;
  });
}

/** Reads a File as a data: URL, then resizes it via {@link resizeDataUrl}. SVGs are
 * passed through untouched (vector, and canvas re-encoding would rasterize them). */
export function readAndResizeImageFile(file: File, maxDimension = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const lowerName = file.name.toLowerCase();
    if (file.type === 'image/heic' || file.type === 'image/heif' || lowerName.endsWith('.heic') || lowerName.endsWith('.heif')) {
      reject(new Error('iPhone HEIC/HEIF photos aren’t supported by web browsers yet. Please convert this photo to JPG/PNG first (or choose "Most Compatible" in your iPhone’s Camera settings under Formats) and try again.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = reader.result as string;
      if (file.type.includes('svg')) {
        resolve(rawDataUrl);
        return;
      }
      try {
        resolve(await resizeDataUrl(rawDataUrl, maxDimension, quality));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
