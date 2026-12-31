import { useMemo } from 'react';
import { EvidenceRecord, FraudCategory } from '../types/models';

export interface EvidenceStats {
  total: number;
  draft: number;
  preserved: number;
  reported: number;
  archived: number;
  totalAttachments: number;
  totalAmountLost: number;
  byCategory: Record<string, number>;
  topCategory: FraudCategory | null;
}

export function useEvidenceStats(records: EvidenceRecord[]): EvidenceStats {
  return useMemo(() => {
    const byCategory: Record<string, number> = {};
    let draft = 0;
    let preserved = 0;
    let reported = 0;
    let archived = 0;
    let totalAttachments = 0;
    let totalAmountLost = 0;

    for (const r of records) {
      if (r.status === 'draft') draft += 1;
      else if (r.status === 'preserved') preserved += 1;
      else if (r.status === 'reported') reported += 1;
      else if (r.status === 'archived') archived += 1;

      totalAttachments += r.attachments.length;
      if (Number.isFinite(r.amountLost)) {
        totalAmountLost += r.amountLost;
      }
      byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
    }

    let topCategory: FraudCategory | null = null;
    let topCount = 0;
    for (const [cat, count] of Object.entries(byCategory)) {
      if (count > topCount) {
        topCount = count;
        topCategory = cat as FraudCategory;
      }
    }

    return {
      total: records.length,
      draft,
      preserved,
      reported,
      archived,
      totalAttachments,
      totalAmountLost,
      byCategory,
      topCategory,
    };
  }, [records]);
}
