export {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatFileSize,
  generateCaseRef,
  generateId,
  getInitials,
  relativeTime,
  shortHash,
} from '../lib/format';
export { computeEvidenceHash, sha256Text } from '../lib/crypto';
export { evidenceSchema, forgotPasswordSchema, loginSchema, profileSchema, registerSchema } from '../lib/validation';
export { APP_LIMITS, OFFICIAL_HELPLINES, isAndroid, isIOS, isWeb, triggerHaptic } from './platform';
export {
  ALLOWED_EVIDENCE_MIME_TYPES,
  MAX_EVIDENCE_FILE_BYTES,
  validateEvidenceFile,
  type FileValidationResult,
} from './fileValidation';
