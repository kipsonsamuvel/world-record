import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { generateId } from '../lib/format';
import { ActivityAttempt, QuizAttempt } from '../types/models';

export interface LearningState {
  completedModules: string[];
  completedRights: string[];
  bookmarks: string[]; // "module:id" or "right:id"
  checkedPreservationSteps: string[];
  quizAttempts: QuizAttempt[];
  activityAttempts: ActivityAttempt[];
}

const emptyState: LearningState = {
  completedModules: [],
  completedRights: [],
  bookmarks: [],
  checkedPreservationSteps: [],
  quizAttempts: [],
  activityAttempts: [],
};

const keyFor = (userId: string) => `@evidora_learning_v1_${userId}`;

async function loadLocal(userId: string): Promise<LearningState> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    if (raw) return { ...emptyState, ...(JSON.parse(raw) as Partial<LearningState>) };
  } catch {
    // ignore
  }
  if (userId === 'usr-demo-evidora') {
    const seeded: LearningState = {
      completedModules: ['mod-upi-scam'],
      completedRights: ['right-golden-hour'],
      bookmarks: ['module:mod-upi-scam', 'right:right-electronic-evidence'],
      checkedPreservationSteps: ['pres-1', 'pres-4', 'pres-8'],
      quizAttempts: [
        {
          id: 'qa-demo-1',
          userId,
          quizId: 'quiz-evidence-basics',
          quizTitle: 'Digital Evidence Fundamentals',
          score: 5,
          totalQuestions: 6,
          percentage: 83,
          passed: true,
          durationSeconds: 94,
          answers: [],
          completedAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
      activityAttempts: [],
    };
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(seeded));
    return seeded;
  }
  return { ...emptyState };
}

async function saveLocal(userId: string, state: LearningState): Promise<void> {
  await AsyncStorage.setItem(keyFor(userId), JSON.stringify(state));
}

export async function loadLearningState(userId: string): Promise<LearningState> {
  if (supabase) {
    const [progRes, bmRes, presRes, quizRes, actRes] = await Promise.all([
      supabase.from('learning_progress').select('item_type,item_id').eq('user_id', userId),
      supabase.from('bookmarks').select('item_type,item_id').eq('user_id', userId),
      supabase.from('preservation_progress').select('step_id').eq('user_id', userId),
      supabase
        .from('quiz_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false }),
      supabase
        .from('activity_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false }),
    ]);

    const completedModules: string[] = [];
    const completedRights: string[] = [];
    for (const r of progRes.data ?? []) {
      if (r.item_type === 'module') completedModules.push(String(r.item_id));
      else completedRights.push(String(r.item_id));
    }

    return {
      completedModules,
      completedRights,
      bookmarks: (bmRes.data ?? []).map((b) => `${b.item_type}:${b.item_id}`),
      checkedPreservationSteps: (presRes.data ?? []).map((p) => String(p.step_id)),
      quizAttempts: (quizRes.data ?? []).map((q) => ({
        id: String(q.id),
        userId: String(q.user_id),
        quizId: String(q.quiz_id),
        quizTitle: String(q.quiz_title),
        score: Number(q.score),
        totalQuestions: Number(q.total_questions),
        percentage: Number(q.percentage),
        passed: Boolean(q.passed),
        durationSeconds: Number(q.duration_seconds ?? 0),
        answers: Array.isArray(q.answers) ? q.answers : [],
        completedAt: String(q.completed_at),
      })),
      activityAttempts: (actRes.data ?? []).map((a) => ({
        id: String(a.id),
        activityId: String(a.activity_id),
        activityType: String(a.activity_type) as 'red_flag' | 'triage',
        score: Number(a.score),
        maxScore: Number(a.max_score),
        completedAt: String(a.completed_at),
      })),
    };
  }

  return loadLocal(userId);
}

export async function toggleLearningComplete(
  userId: string,
  itemType: 'module' | 'right',
  itemId: string,
  isCurrentlyComplete: boolean
): Promise<void> {
  if (supabase) {
    if (isCurrentlyComplete) {
      await supabase
        .from('learning_progress')
        .delete()
        .eq('user_id', userId)
        .eq('item_type', itemType)
        .eq('item_id', itemId);
    } else {
      await supabase
        .from('learning_progress')
        .upsert({ user_id: userId, item_type: itemType, item_id: itemId });
    }
    return;
  }

  const state = await loadLocal(userId);
  const arr = itemType === 'module' ? state.completedModules : state.completedRights;
  const next = isCurrentlyComplete
    ? arr.filter((id) => id !== itemId)
    : Array.from(new Set([...arr, itemId]));
  if (itemType === 'module') state.completedModules = next;
  else state.completedRights = next;
  await saveLocal(userId, state);
}

export async function toggleBookmark(
  userId: string,
  itemType: 'module' | 'right',
  itemId: string,
  isCurrentlyBookmarked: boolean
): Promise<void> {
  if (supabase) {
    if (isCurrentlyBookmarked) {
      await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('item_type', itemType)
        .eq('item_id', itemId);
    } else {
      await supabase
        .from('bookmarks')
        .upsert({ user_id: userId, item_type: itemType, item_id: itemId });
    }
    return;
  }

  const state = await loadLocal(userId);
  const token = `${itemType}:${itemId}`;
  state.bookmarks = isCurrentlyBookmarked
    ? state.bookmarks.filter((b) => b !== token)
    : Array.from(new Set([...state.bookmarks, token]));
  await saveLocal(userId, state);
}

export async function togglePreservationStep(
  userId: string,
  stepId: string,
  isCurrentlyChecked: boolean
): Promise<void> {
  if (supabase) {
    if (isCurrentlyChecked) {
      await supabase
        .from('preservation_progress')
        .delete()
        .eq('user_id', userId)
        .eq('step_id', stepId);
    } else {
      await supabase
        .from('preservation_progress')
        .upsert({ user_id: userId, step_id: stepId });
    }
    return;
  }

  const state = await loadLocal(userId);
  state.checkedPreservationSteps = isCurrentlyChecked
    ? state.checkedPreservationSteps.filter((s) => s !== stepId)
    : Array.from(new Set([...state.checkedPreservationSteps, stepId]));
  await saveLocal(userId, state);
}

export async function saveQuizAttempt(
  userId: string,
  attempt: Omit<QuizAttempt, 'id' | 'userId' | 'completedAt'>
): Promise<QuizAttempt> {
  const now = new Date().toISOString();

  if (supabase) {
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert({
        user_id: userId,
        quiz_id: attempt.quizId,
        quiz_title: attempt.quizTitle,
        score: attempt.score,
        total_questions: attempt.totalQuestions,
        percentage: attempt.percentage,
        passed: attempt.passed,
        duration_seconds: attempt.durationSeconds,
        answers: attempt.answers,
        completed_at: now,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return {
      ...attempt,
      id: String(data.id),
      userId,
      completedAt: String(data.completed_at),
    };
  }

  const record: QuizAttempt = {
    ...attempt,
    id: generateId('qa'),
    userId,
    completedAt: now,
  };
  const state = await loadLocal(userId);
  state.quizAttempts = [record, ...state.quizAttempts];
  await saveLocal(userId, state);
  return record;
}

export async function saveActivityAttempt(
  userId: string,
  activityId: string,
  activityType: 'red_flag' | 'triage',
  score: number,
  maxScore: number
): Promise<ActivityAttempt> {
  const now = new Date().toISOString();
  if (supabase) {
    const { data, error } = await supabase
      .from('activity_attempts')
      .insert({
        user_id: userId,
        activity_id: activityId,
        activity_type: activityType,
        score,
        max_score: maxScore,
        completed_at: now,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return {
      id: String(data.id),
      activityId,
      activityType,
      score,
      maxScore,
      completedAt: String(data.completed_at),
    };
  }

  const record: ActivityAttempt = {
    id: generateId('act'),
    activityId,
    activityType,
    score,
    maxScore,
    completedAt: now,
  };
  const state = await loadLocal(userId);
  state.activityAttempts = [record, ...state.activityAttempts];
  await saveLocal(userId, state);
  return record;
}

export async function resetLearningProgress(userId: string): Promise<void> {
  if (supabase) {
    await Promise.all([
      supabase.from('learning_progress').delete().eq('user_id', userId),
      supabase.from('preservation_progress').delete().eq('user_id', userId),
      supabase.from('quiz_attempts').delete().eq('user_id', userId),
      supabase.from('activity_attempts').delete().eq('user_id', userId),
    ]);
    return;
  }
  await AsyncStorage.setItem(keyFor(userId), JSON.stringify(emptyState));
}
