// Phone photos are often 5 MB or more. Shrink photos in the browser so the upload fits the 5 MB limit; PDFs go as they are.

const LIMIT = 5 * 1024 * 1024;
const MAX_SIDE = 2200;

export async function prepareFile(file) {
  if (!file) return null;
  if (file.type === 'application/pdf') {
    if (file.size > LIMIT) throw new Error('That PDF is bigger than 5 MB. Please choose a smaller one, or send a photo instead.');
    return file;
  }
  if (file.type !== 'image/jpeg' && file.type !== 'image/png') throw new Error('Please choose a PDF, JPG or PNG file.');
  if (file.size <= 1.5 * 1024 * 1024) return file;

  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  for (const q of [0.85, 0.7, 0.55]) {
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', q));
    if (blob && blob.size <= LIMIT) return new File([blob], 'marksheet.jpg', { type: 'image/jpeg' });
  }
  throw new Error('That photo is too large. Please take a smaller photo or choose a PDF.');
}

async function loadBitmap(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('We could not read that image. Please try another file.'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const extOf = (file) => (file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : 'jpg');
