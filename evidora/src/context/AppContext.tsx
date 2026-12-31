import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FRAUD_MODULES } from '../constants/fraudModules';
import { LEGAL_RIGHTS } from '../constants/legalRights';
import { PRESERVATION_STEPS } from '../constants/preservation';
import { QUIZ_SETS } from '../constants/quizzes';
import * as evidenceService from '../services/evidenceService';
import * as learningService from '../services/learningService';
import * as notificationService from '../services/notificationService';
import {
  ActivityAttempt,
  AppNotification,
  AttachmentSource,
  CreateEvidenceInput,
  EvidenceAttachment,
  EvidenceRecord,
  EvidenceStatus,
  QuizAttempt,
} from '../types/models';
import { useAuth } from './AuthContext';

interface AppContextValue {
  loadingData: boolean;
  evidenceList: EvidenceRecord[];
  completedModules: string[];
  completedRights: string[];
  bookmarks: string[];
  checkedPreservationSteps: string[];
  quizAttempts: QuizAttempt[];
  activityAttempts: ActivityAttempt[];
  notifications: AppNotification[];
  unreadCount: number;
  readinessScore: number;
  refreshAll: () => Promise<void>;
  // Evidence
  createEvidenceRecord: (input: CreateEvidenceInput) => Promise<EvidenceRecord>;
  updateEvidenceRecord: (
    id: string,
    updates: Partial<CreateEvidenceInput & { status: EvidenceStatus; reportReference: string }>,
    custodyNote?: { action: string; detail: string }
  ) => Promise<EvidenceRecord>;
  deleteEvidenceRecord: (id: string) => Promise<void>;
  attachFileToEvidence: (
    evidenceId: string,
    file: {
      uri: string;
      fileName: string;
      mimeType: string;
      sizeBytes?: number;
      sourceType: AttachmentSource;
      caption?: string;
    }
  ) => Promise<EvidenceAttachment>;
  removeFileFromEvidence: (evidenceId: string, attachment: EvidenceAttachment) => Promise<void>;
  recordCustodyEvent: (evidenceId: string, action: string, detail: string) => Promise<void>;
  // Learning
  toggleModuleComplete: (moduleId: string) => Promise<void>;
  toggleRightComplete: (rightId: string) => Promise<void>;
  toggleBookmarkItem: (itemType: 'module' | 'right', itemId: string) => Promise<void>;
  togglePreservationCheck: (stepId: string) => Promise<void>;
  recordQuizAttempt: (
    attempt: Omit<QuizAttempt, 'id' | 'userId' | 'completedAt'>
  ) => Promise<QuizAttempt>;
  recordActivityAttempt: (
    activityId: string,
    activityType: 'red_flag' | 'triage',
    score: number,
    maxScore: number,
    xpReward: number
  ) => Promise<void>;
  resetProgress: () => Promise<void>;
  // Notifications
  pushNotification: (
    title: string,
    body: string,
    type: AppNotification['type']
  ) => Promise<void>;
  markNotifRead: (id: string) => Promise<void>;
  markAllNotifsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isGuest, updateUserProfile } = useAuth();
  const [loadingData, setLoadingData] = useState(false);
  const [evidenceList, setEvidenceList] = useState<EvidenceRecord[]>([]);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [completedRights, setCompletedRights] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [checkedPreservationSteps, setCheckedPreservationSteps] = useState<string[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [activityAttempts, setActivityAttempts] = useState<ActivityAttempt[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const refreshAll = useCallback(async () => {
    if (!user) {
      setEvidenceList([]);
      setCompletedModules([]);
      setCompletedRights([]);
      setBookmarks([]);
      setCheckedPreservationSteps([]);
      setQuizAttempts([]);
      setActivityAttempts([]);
      setNotifications([]);
      return;
    }

    setLoadingData(true);
    try {
      const [ev, learning, notifs] = await Promise.all([
        // Restrict private evidence vault completely in Guest Learning Mode
        isGuest ? Promise.resolve([]) : evidenceService.listEvidence(user.id),
        learningService.loadLearningState(user.id),
        notificationService.listNotifications(user.id),
      ]);
      setEvidenceList(ev);
      setCompletedModules(learning.completedModules);
      setCompletedRights(learning.completedRights);
      setBookmarks(learning.bookmarks);
      setCheckedPreservationSteps(learning.checkedPreservationSteps);
      setQuizAttempts(learning.quizAttempts);
      setActivityAttempts(learning.activityAttempts);
      setNotifications(notifs);
    } finally {
      setLoadingData(false);
    }
  }, [user, isGuest]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const awardXp = useCallback(
    async (delta: number) => {
      if (!user || delta <= 0) return;
      try {
        await updateUserProfile({ xpPoints: (user.xpPoints ?? 0) + delta });
      } catch {
        // Non-blocking XP update
      }
    },
    [user, updateUserProfile]
  );

  const createEvidenceRecord = useCallback(
    async (input: CreateEvidenceInput) => {
      if (!user || isGuest) {
        throw new Error('Sign in with an EVIDORA account to record private evidence.');
      }
      const created = await evidenceService.createEvidence(user.id, input);
      setEvidenceList((prev) => [created, ...prev]);
      await awardXp(30);
      const n = await notificationService.addNotification(
        user.id,
        'Evidence Preserved',
        `Case ${created.caseRef} ("${created.title}") was logged with a SHA-256 integrity hash.`,
        'evidence'
      );
      setNotifications((prev) => [n, ...prev]);
      return created;
    },
    [user, isGuest, awardXp]
  );

  const updateEvidenceRecord = useCallback(
    async (
      id: string,
      updates: Partial<CreateEvidenceInput & { status: EvidenceStatus; reportReference: string }>,
      custodyNote?: { action: string; detail: string }
    ) => {
      if (!user || isGuest) {
        throw new Error('Sign in with an EVIDORA account to update private evidence.');
      }
      const updated = await evidenceService.updateEvidence(user.id, id, updates, custodyNote);
      setEvidenceList((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return updated;
    },
    [user, isGuest]
  );

  const deleteEvidenceRecord = useCallback(
    async (id: string) => {
      if (!user || isGuest) {
        throw new Error('Sign in with an EVIDORA account to delete private evidence.');
      }
      await evidenceService.deleteEvidence(user.id, id);
      setEvidenceList((prev) => prev.filter((r) => r.id !== id));
    },
    [user, isGuest]
  );

  const attachFileToEvidence = useCallback(
    async (
      evidenceId: string,
      file: Parameters<typeof evidenceService.addAttachment>[2]
    ) => {
      if (!user || isGuest) {
        throw new Error('Sign in with an EVIDORA account to upload private evidence files.');
      }
      const att = await evidenceService.addAttachment(user.id, evidenceId, file);
      const refreshed = await evidenceService.listEvidence(user.id);
      setEvidenceList(refreshed);
      await awardXp(15);
      return att;
    },
    [user, isGuest, awardXp]
  );

  const removeFileFromEvidence = useCallback(
    async (evidenceId: string, attachment: EvidenceAttachment) => {
      if (!user || isGuest) {
        throw new Error('Sign in with an EVIDORA account to manage private evidence files.');
      }
      await evidenceService.removeAttachment(user.id, evidenceId, attachment);
      const refreshed = await evidenceService.listEvidence(user.id);
      setEvidenceList(refreshed);
    },
    [user, isGuest]
  );

  const recordCustodyEvent = useCallback(
    async (evidenceId: string, action: string, detail: string) => {
      if (!user || isGuest) return;
      await evidenceService.logCustodyEvent(user.id, evidenceId, action, detail);
      const refreshed = await evidenceService.listEvidence(user.id);
      setEvidenceList(refreshed);
    },
    [user, isGuest]
  );

  const toggleModuleComplete = useCallback(
    async (moduleId: string) => {
      if (!user) return;
      const done = completedModules.includes(moduleId);
      await learningService.toggleLearningComplete(user.id, 'module', moduleId, done);
      setCompletedModules((prev) =>
        done ? prev.filter((id) => id !== moduleId) : Array.from(new Set([...prev, moduleId]))
      );
      if (!done) await awardXp(20);
    },
    [user, completedModules, awardXp]
  );

  const toggleRightComplete = useCallback(
    async (rightId: string) => {
      if (!user) return;
      const done = completedRights.includes(rightId);
      await learningService.toggleLearningComplete(user.id, 'right', rightId, done);
      setCompletedRights((prev) =>
        done ? prev.filter((id) => id !== rightId) : Array.from(new Set([...prev, rightId]))
      );
      if (!done) await awardXp(15);
    },
    [user, completedRights, awardXp]
  );

  const toggleBookmarkItem = useCallback(
    async (itemType: 'module' | 'right', itemId: string) => {
      if (!user) return;
      const token = `${itemType}:${itemId}`;
      const exists = bookmarks.includes(token);
      await learningService.toggleBookmark(user.id, itemType, itemId, exists);
      setBookmarks((prev) =>
        exists ? prev.filter((b) => b !== token) : Array.from(new Set([...prev, token]))
      );
    },
    [user, bookmarks]
  );

  const togglePreservationCheck = useCallback(
    async (stepId: string) => {
      if (!user) return;
      const checked = checkedPreservationSteps.includes(stepId);
      await learningService.togglePreservationStep(user.id, stepId, checked);
      setCheckedPreservationSteps((prev) =>
        checked ? prev.filter((s) => s !== stepId) : Array.from(new Set([...prev, stepId]))
      );
      if (!checked) await awardXp(5);
    },
    [user, checkedPreservationSteps, awardXp]
  );

  const recordQuizAttempt = useCallback(
    async (attempt: Omit<QuizAttempt, 'id' | 'userId' | 'completedAt'>) => {
      if (!user) throw new Error('Please sign in first.');
      const saved = await learningService.saveQuizAttempt(user.id, attempt);
      setQuizAttempts((prev) => [saved, ...prev]);
      const xpEarned = attempt.passed ? 40 + attempt.score * 5 : 15;
      await awardXp(xpEarned);
      const n = await notificationService.addNotification(
        user.id,
        attempt.passed ? 'Quiz Passed!' : 'Quiz Completed',
        `You scored ${attempt.percentage}% on "${attempt.quizTitle}".`,
        'quiz'
      );
      setNotifications((prev) => [n, ...prev]);
      return saved;
    },
    [user, awardXp]
  );

  const recordActivityAttempt = useCallback(
    async (
      activityId: string,
      activityType: 'red_flag' | 'triage',
      score: number,
      maxScore: number,
      xpReward: number
    ) => {
      if (!user) return;
      const saved = await learningService.saveActivityAttempt(
        user.id,
        activityId,
        activityType,
        score,
        maxScore
      );
      setActivityAttempts((prev) => [saved, ...prev]);
      await awardXp(xpReward);
    },
    [user, awardXp]
  );

  const resetProgress = useCallback(async () => {
    if (!user) return;
    await learningService.resetLearningProgress(user.id);
    setCompletedModules([]);
    setCompletedRights([]);
    setCheckedPreservationSteps([]);
    setQuizAttempts([]);
    setActivityAttempts([]);
  }, [user]);

  const pushNotification = useCallback(
    async (title: string, body: string, type: AppNotification['type']) => {
      if (!user) return;
      const item = await notificationService.addNotification(user.id, title, body, type);
      setNotifications((prev) => [item, ...prev]);
    },
    [user]
  );

  const markNotifRead = useCallback(
    async (id: string) => {
      if (!user) return;
      await notificationService.markNotificationRead(user.id, id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    },
    [user]
  );

  const markAllNotifsRead = useCallback(async () => {
    if (!user) return;
    await notificationService.markAllNotificationsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [user]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Composite Legal Readiness Score (0–100)
  const readinessScore = useMemo(() => {
    const moduleRatio = completedModules.length / Math.max(1, FRAUD_MODULES.length);
    const rightsRatio = completedRights.length / Math.max(1, LEGAL_RIGHTS.length);
    const presRatio = checkedPreservationSteps.length / Math.max(1, PRESERVATION_STEPS.length);
    const uniquePassedQuizzes = new Set(
      quizAttempts.filter((a) => a.passed).map((a) => a.quizId)
    ).size;
    const quizRatio = uniquePassedQuizzes / Math.max(1, QUIZ_SETS.length);
    return Math.round(moduleRatio * 30 + rightsRatio * 20 + presRatio * 20 + quizRatio * 30);
  }, [completedModules, completedRights, checkedPreservationSteps, quizAttempts]);

  return (
    <AppContext.Provider
      value={{
        loadingData,
        evidenceList,
        completedModules,
        completedRights,
        bookmarks,
        checkedPreservationSteps,
        quizAttempts,
        activityAttempts,
        notifications,
        unreadCount,
        readinessScore,
        refreshAll,
        createEvidenceRecord,
        updateEvidenceRecord,
        deleteEvidenceRecord,
        attachFileToEvidence,
        removeFileFromEvidence,
        recordCustodyEvent,
        toggleModuleComplete,
        toggleRightComplete,
        toggleBookmarkItem,
        togglePreservationCheck,
        recordQuizAttempt,
        recordActivityAttempt,
        resetProgress,
        pushNotification,
        markNotifRead,
        markAllNotifsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppData(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppData must be used inside AppProvider');
  return ctx;
}
