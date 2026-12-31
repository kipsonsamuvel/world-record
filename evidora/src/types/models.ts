export type BackendMode = 'supabase' | 'local';

export type FraudCategory =
  | 'Payment Fraud'
  | 'Phishing'
  | 'Impersonation'
  | 'Investment Scam'
  | 'E-Commerce Fraud'
  | 'Identity Theft'
  | 'Job & Loan Scam'
  | 'Other';

export type EvidenceSeverity = 'low' | 'medium' | 'high' | 'critical';
export type EvidenceStatus = 'draft' | 'preserved' | 'reported' | 'archived';
export type AttachmentSource = 'camera' | 'gallery' | 'document';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  city: string;
  country: string;
  avatarUri?: string;
  language?: 'en' | 'ta' | 'hi';
  xpPoints: number;
  streakDays: number;
  dailyTipEnabled: boolean;
  quizReminderEnabled: boolean;
  evidenceReminderEnabled: boolean;
  isGuest?: boolean;
  createdAt: string;
}

export interface EvidenceAttachment {
  id: string;
  evidenceId: string;
  userId: string;
  fileName: string;
  storagePath: string; // local URI or supabase storage path
  previewUri?: string; // resolved playable/viewable URI
  mimeType: string;
  sizeBytes: number;
  sourceType: AttachmentSource;
  caption: string;
  sha256Hash: string;
  capturedAt: string;
}

export interface CustodyLog {
  id: string;
  evidenceId: string;
  action: string;
  detail: string;
  actorLabel: string;
  hashSnapshot: string;
  createdAt: string;
}

export interface EvidenceRecord {
  id: string;
  userId: string;
  caseRef: string;
  title: string;
  category: FraudCategory;
  evidenceType?: string;
  severity: EvidenceSeverity;
  status: EvidenceStatus;
  incidentDate: string; // ISO string
  incidentTime?: string; // HH:MM
  amountLost: number;
  currency: string;
  platform: string;
  suspectName: string;
  suspectPhone: string;
  suspectEmail: string;
  suspectUpiOrAccount: string;
  suspectUrl: string;
  transactionRef: string;
  description: string;
  tags: string[];
  integrityHash: string;
  reportReference: string;
  notes: string;
  attachments: EvidenceAttachment[];
  custodyLogs: CustodyLog[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateEvidenceInput {
  title: string;
  category: FraudCategory;
  evidenceType?: string;
  severity: EvidenceSeverity;
  incidentDate: string;
  incidentTime?: string;
  amountLost: number;
  currency: string;
  platform: string;
  suspectName: string;
  suspectPhone: string;
  suspectEmail: string;
  suspectUpiOrAccount: string;
  suspectUrl: string;
  transactionRef: string;
  description: string;
  tags: string[];
  notes: string;
}

export interface FraudModule {
  id: string;
  category: FraudCategory;
  title: string;
  subtitle: string;
  icon: string;
  difficulty: DifficultyLevel;
  readMinutes: number;
  summary: string; // Meaning in simple English
  commonMethods: string[];
  keyPoints: string[];
  redFlags: string[]; // Warning signs
  realExample: {
    title: string;
    scenario: string;
    outcome: string;
    lesson: string;
  };
  moreExamples?: {
    title: string;
    scenario: string;
    lesson: string;
  }[];
  preventionTips: string[];
  recommendedActions: string[];
  legalTip: string;
}

export interface OfficialSourceLink {
  label: string;
  url: string;
  description?: string;
}

export interface LegalRight {
  id: string;
  category: string;
  title: string;
  legalBasis: string;
  icon: string;
  urgencyLevel: 'critical' | 'high' | 'standard';
  summary: string;
  yourRights: string[];
  actionSteps: string[];
  importantNotice: string;
  sources: OfficialSourceLink[];
}

export interface PreservationStep {
  id: string;
  group: string;
  title: string;
  description: string;
  doTip: string;
  dontTip: string;
  priority: 'critical' | 'high' | 'recommended';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  legalRef: string;
}

export interface QuizSet {
  id: string;
  category: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  passingScore: number;
  icon: string;
  questions: QuizQuestion[];
}

export interface QuizAnswerRecord {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  durationSeconds: number;
  answers: QuizAnswerRecord[];
  completedAt: string;
}

export interface RedFlagClue {
  id: string;
  label: string;
  snippet: string;
  isRedFlag: boolean;
  explanation: string;
}

export interface InteractiveActivity {
  id: string;
  type: 'red_flag' | 'triage';
  title: string;
  category: FraudCategory;
  difficulty: DifficultyLevel;
  channel: string;
  scenarioPrompt: string;
  // For red_flag activities:
  messageSender?: string;
  messageTime?: string;
  clues?: RedFlagClue[];
  // For triage activities:
  triageSteps?: {
    id: string;
    label: string;
    correctOrder: number;
    reason: string;
  }[];
  xpReward: number;
}

export interface ActivityAttempt {
  id: string;
  activityId: string;
  activityType: 'red_flag' | 'triage';
  score: number;
  maxScore: number;
  completedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'tip' | 'reminder' | 'evidence' | 'quiz' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface ReportingStep {
  id: string;
  stepNumber: number;
  title: string;
  timeframe: string;
  description: string;
  checklist: string[];
  contactLabel?: string;
  contactValue?: string;
  url?: string;
}

// Navigation Param Lists
export type AuthStackParamList = {
  Onboarding: undefined;
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  LearnTab: undefined;
  EvidenceTab: undefined;
  QuizTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Search: undefined;
  Notifications: undefined;
  ModuleDetail: { moduleId: string };
  FraudTypes: undefined;
  LegalRights: { rightId?: string } | undefined;
  Preservation: undefined;
  Activities: undefined;
  ActivityPlayer: { activityId: string };
  ReportingGuide: { evidenceId?: string } | undefined;
  RecordEvidence: { editId?: string } | undefined;
  EvidenceDetail: { evidenceId: string };
  QuizPlay: { quizId: string };
  QuizResult: { attemptId: string };
  Achievements: undefined;
  InfoDocument: { docKey: 'about' | 'help' | 'terms' | 'privacy' };
  Settings: undefined;
  BackendGuide: undefined;
};
