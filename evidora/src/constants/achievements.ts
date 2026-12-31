export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bg: string;
  certificateTitle: string;
  requirementType: 'modules' | 'rights' | 'preservation' | 'activities' | 'quizzes' | 'readiness';
  threshold: number;
}

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'ach-first-lesson',
    title: 'Fraud Scout',
    description: 'Complete your first fraud awareness module.',
    icon: 'eye-outline',
    color: '#2563EB',
    bg: '#DBEAFE',
    certificateTitle: 'Fraud Awareness Foundations',
    requirementType: 'modules',
    threshold: 1,
  },
  {
    id: 'ach-scam-scholar',
    title: 'Scam Shield Scholar',
    description: 'Complete 5 fraud awareness modules.',
    icon: 'shield-checkmark-outline',
    color: '#142B4A',
    bg: '#E2ECFA',
    certificateTitle: 'Digital Scam Recognition',
    requirementType: 'modules',
    threshold: 5,
  },
  {
    id: 'ach-rights-advocate',
    title: 'Rights Aware Citizen',
    description: 'Review at least 3 Indian legal rights guides.',
    icon: 'book-outline',
    color: '#0284C7',
    bg: '#E0F2FE',
    certificateTitle: 'Indian Legal Rights Awareness',
    requirementType: 'rights',
    threshold: 3,
  },
  {
    id: 'ach-preservation-pro',
    title: 'Evidence Custodian',
    description: 'Complete 6 items in the Evidence Preservation Guide.',
    icon: 'checkbox-outline',
    color: '#059669',
    bg: '#D1FAE5',
    certificateTitle: 'Digital Evidence Preservation',
    requirementType: 'preservation',
    threshold: 6,
  },
  {
    id: 'ach-lab-practitioner',
    title: 'Red-Flag Inspector',
    description: 'Complete 2 interactive learning activities.',
    icon: 'flag-outline',
    color: '#D97706',
    bg: '#FEF3C7',
    certificateTitle: 'Interactive Fraud Identification',
    requirementType: 'activities',
    threshold: 2,
  },
  {
    id: 'ach-quiz-master',
    title: 'Quiz Champion',
    description: 'Pass 2 or more multiple-choice quizzes.',
    icon: 'trophy-outline',
    color: '#4F46E5',
    bg: '#E0E7FF',
    certificateTitle: 'Fraud Evidence Assessment',
    requirementType: 'quizzes',
    threshold: 2,
  },
  {
    id: 'ach-readiness-gold',
    title: 'EVIDORA Guardian',
    description: 'Reach 80% overall Legal Readiness score.',
    icon: 'ribbon-outline',
    color: '#B45309',
    bg: '#FEF3C7',
    certificateTitle: 'Comprehensive Legal Awareness Program',
    requirementType: 'readiness',
    threshold: 80,
  },
];

export const CERTIFICATE_DISCLAIMER =
  'This is an educational completion certificate issued by EVIDORA for self-paced legal awareness learning. It is NOT a professional legal qualification, licence, or academic degree.';
