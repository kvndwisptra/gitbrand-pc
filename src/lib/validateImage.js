const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGES = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/avif": ["avif"],
};

export async function validateImage(file) {
  if (!(file instanceof File)) {
    throw new Error("File tidak valid.");
  }

  if (file.size === 0) {
    throw new Error("File kosong.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const allowedExtensions = ALLOWED_IMAGES[file.type];

  if (!allowedExtensions) {
    throw new Error(
      "Hanya gambar JPG, JPEG, PNG, WebP dan AVIF yang diperbolehkan."
    );
  }

  const extension = file.name
    .split(".")
    .pop()
    .toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    throw new Error(
      "Ekstensi file tidak sesuai dengan format gambar."
    );
  }

  let bitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      "File tidak dapat dibaca sebagai gambar yang valid."
    );
  }

  try {
    if (bitmap.width < 1 || bitmap.height < 1) {
      throw new Error("Dimensi gambar tidak valid.");
    }

    if (
      bitmap.width > 6000 ||
      bitmap.height > 6000 ||
      bitmap.width * bitmap.height > 24000000
    ) {
      throw new Error("Resolusi gambar terlalu besar.");
    }
  } finally {
    bitmap.close();
  }

  return extension;
}