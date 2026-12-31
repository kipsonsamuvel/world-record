export const ALLOWED_EVIDENCE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const MAX_EVIDENCE_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateEvidenceFile(params: {
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
}): FileValidationResult {
  const mime = (params.mimeType || '').toLowerCase().trim();
  const ext = params.fileName.toLowerCase().split('.').pop() ?? '';

  const extAllowed = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'pdf', 'txt', 'csv', 'docx'].includes(ext);
  const mimeAllowed =
    ALLOWED_EVIDENCE_MIME_TYPES.includes(mime as (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number]) ||
    mime.startsWith('image/');

  if (!mimeAllowed && !extAllowed) {
    return {
      valid: false,
      error: `Unsupported file type (${params.fileName}). Upload JPG, PNG, WebP, HEIC, PDF, TXT, CSV, or DOCX files.`,
    };
  }

  if (params.sizeBytes && params.sizeBytes > MAX_EVIDENCE_FILE_BYTES) {
    return {
      valid: false,
      error: `${params.fileName} exceeds the 20 MB upload limit. Please attach a smaller original file.`,
    };
  }

  return { valid: true };
}
