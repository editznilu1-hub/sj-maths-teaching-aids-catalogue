/* ==========================================================================
   SJ SCIENCE & MATHS INSTITUTION - IMAGE OPTIMIZER & STORAGE UTILITY
   ========================================================================== */

export interface ImageOptimizationOptions {
  maxDimension?: number; // e.g. 1000px max width/height
  targetMaxKb?: number;  // e.g. 300KB
  quality?: number;      // initial quality e.g. 0.78
}

export interface OptimizedImageResult {
  dataUrl: string;
  sizeBytes: number;
  formattedSize: string;
  width: number;
  height: number;
  format: 'webp' | 'jpeg' | 'png' | 'original';
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_INPUT_FILE_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB max raw input

/**
 * Validates uploaded image file format and initial raw file size
 */
export function validateImageFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const type = file.type.toLowerCase();
  const extensionMatch = file.name.match(/\.(jpg|jpeg|png|webp)$/i);

  if (!ALLOWED_MIME_TYPES.includes(type) && !extensionMatch) {
    return {
      valid: false,
      error: 'Invalid file format! Only JPG, JPEG, PNG, and WebP images are allowed.',
    };
  }

  if (file.size > MAX_INPUT_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large (${formatBytes(file.size)})! Maximum allowed raw upload size is 12 MB.`,
    };
  }

  return { valid: true };
}

/**
 * Format bytes into human-readable string (e.g. 185 KB, 1.2 MB)
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (i === 0) return `${bytes} Bytes`;
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Automatically resizes and compresses an image File or Data URL.
 * Converts to WebP / optimized JPEG, targeting 100KB-300KB file size.
 */
export function optimizeImageFile(
  file: File | string,
  options: ImageOptimizationOptions = {}
): Promise<OptimizedImageResult> {
  const { maxDimension = 1000, targetMaxKb = 350, quality = 0.78 } = options;

  return new Promise((resolve, reject) => {
    // 1. Read input as Data URL if File
    if (typeof file !== 'string') {
      const valRes = validateImageFile(file);
      if (!valRes.valid) {
        reject(new Error(valRes.error || 'Invalid file.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const rawDataUrl = e.target?.result as string;
        processImageDataUrl(rawDataUrl, maxDimension, targetMaxKb, quality, resolve, reject);
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    } else {
      if (!file.startsWith('data:image')) {
        // Standard asset path URL or relative link
        resolve({
          dataUrl: file,
          sizeBytes: 0,
          formattedSize: 'External URL',
          width: 0,
          height: 0,
          format: 'original',
        });
        return;
      }
      processImageDataUrl(file, maxDimension, targetMaxKb, quality, resolve, reject);
    }
  });
}

function processImageDataUrl(
  rawDataUrl: string,
  maxDimension: number,
  targetMaxKb: number,
  initialQuality: number,
  resolve: (res: OptimizedImageResult) => void,
  reject: (err: Error) => void
) {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  img.onload = () => {
    let width = img.width;
    let height = img.height;

    // Proportionally scale down if larger than maxDimension
    if (width > maxDimension || height > maxDimension) {
      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas 2D context unavailable for image compression.'));
      return;
    }

    // High quality scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    // Multi-pass compression targeting <= targetMaxKb
    let currentQuality = initialQuality;
    let outputFormat: 'webp' | 'jpeg' = 'webp';
    let compressedDataUrl = '';

    try {
      compressedDataUrl = canvas.toDataURL('image/webp', currentQuality);
      if (!compressedDataUrl.startsWith('data:image/webp')) {
        outputFormat = 'jpeg';
        compressedDataUrl = canvas.toDataURL('image/jpeg', currentQuality);
      }
    } catch (e) {
      outputFormat = 'jpeg';
      compressedDataUrl = canvas.toDataURL('image/jpeg', currentQuality);
    }

    let bytes = getBase64SizeBytes(compressedDataUrl);
    const targetBytes = targetMaxKb * 1024;

    // Reduce quality if still exceeds target bytes
    while (bytes > targetBytes && currentQuality > 0.45) {
      currentQuality -= 0.08;
      compressedDataUrl = canvas.toDataURL(`image/${outputFormat}`, currentQuality);
      bytes = getBase64SizeBytes(compressedDataUrl);
    }

    resolve({
      dataUrl: compressedDataUrl,
      sizeBytes: bytes,
      formattedSize: formatBytes(bytes),
      width,
      height,
      format: outputFormat,
    });
  };

  img.onerror = () => reject(new Error('Failed to load image into canvas processor.'));
  img.src = rawDataUrl;
}

function getBase64SizeBytes(dataUrl: string): number {
  const base64Str = dataUrl.split(',')[1] || '';
  const padding = (base64Str.match(/=/g) || []).length;
  return Math.floor((base64Str.length * 3) / 4) - padding;
}

/**
 * Future-Proof Storage Abstraction Interface:
 * Currently returns optimized base64 dataUrl directly for Firestore.
 * If Firebase Storage is enabled in the future, this module can be updated
 * without changing calling code in UI components!
 */
export async function saveImageToStorage(
  fileOrDataUrl: File | string,
  options?: ImageOptimizationOptions
): Promise<string> {
  const result = await optimizeImageFile(fileOrDataUrl, options);
  return result.dataUrl;
}
