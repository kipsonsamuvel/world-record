import * as Crypto from 'expo-crypto';

/**
 * Computes a SHA-256 cryptographic digest for text payloads (evidence records, passwords, etc.)
 */
export async function sha256Text(input: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input);
}

/**
 * Computes an integrity fingerprint for an evidence record payload.
 */
export async function computeEvidenceHash(payload: {
  caseRef: string;
  title: string;
  category: string;
  incidentDate: string;
  amountLost: number;
  description: string;
  suspectUpiOrAccount?: string;
  suspectPhone?: string;
  transactionRef?: string;
}): Promise<string> {
  const canonical = JSON.stringify({
    caseRef: payload.caseRef,
    title: payload.title.trim(),
    category: payload.category,
    incidentDate: payload.incidentDate,
    amountLost: payload.amountLost,
    description: payload.description.trim(),
    suspectUpiOrAccount: (payload.suspectUpiOrAccount || '').trim(),
    suspectPhone: (payload.suspectPhone || '').trim(),
    transactionRef: (payload.transactionRef || '').trim(),
  });
  return sha256Text(canonical);
}
