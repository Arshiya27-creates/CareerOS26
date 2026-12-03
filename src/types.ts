export type AcademicLevel = '12th_mpc' | 'btech_1' | 'btech_2' | 'btech_3';

export type BTechBranch =
  | 'CSE'
  | 'AI & Data Science'
  | 'ECE'
  | 'EEE'
  | 'Mechanical'
  | 'Civil'
  | 'IT';

export type CareerPathId =
  | 'tech_explorer'
  | 'full_stack'
  | 'ai_ml'
  | 'data_science'
  | 'cybersecurity'
  | 'cloud_devops'
  | 'app_dev'
  | 'iot_robotics';

export type LearningStyle = 'visual_videos' | 'hands_on' | 'reading_notes' | 'mixed';

export type TopicStatus = 'locked' | 'ready' | 'in_progress' | 'completed' | 'quiz_due';

export type NavPage =
  | 'home'
  | 'roadmap'
  | 'learn'
  | 'opportunities'
  | 'progress'
  | 'ask'
  | 'settings';

export type OpportunityCategory =
  | 'internship'
  | 'hackathon'
  | 'scholarship'
  | 'workshop'
  | 'competition'
  | 'program';

export interface SubtopicItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExternalResourceLink {
  label: string;
  provider: string;
  url: string;
  kind: 'video' | 'article' | 'practice';
}

export interface RoadmapTopic {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  status: TopicStatus;
  subtopics: SubtopicItem[];
  lessonSummary: string;
  keyTakeaways: string[];
  practiceTask: string;
  externalResources: ExternalResourceLink[];
  quiz: QuizQuestion[];
}

export interface RoadmapStage {
  id: string;
  title: string;
  subtitle: string;
  order: number;
  topics: RoadmapTopic[];
}

export interface CareerPathMeta {
  id: CareerPathId;
  title: string;
  shortTitle: string;
  tagline: string;
  bestForLevels: AcademicLevel[];
  relevantBranches: BTechBranch[];
  difficultyLabel: string;
  weeklyHoursHint: string;
  exampleProjects: string[];
}

export interface QuizResult {
  id: string;
  topicId: string;
  topicTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAtISO: string;
  source: 'curated' | 'gemini';
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  eligibilityLevels: AcademicLevel[];
  eligibilityLabel: string;
  location: string;
  isRemote: boolean;
  skills: string[];
  deadlineISO: string;
  dateRangeLabel: string;
  summary: string;
  sampleLinkUrl: string;
  isDemoData: true;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestampISO: string;
  read: boolean;
  category: 'deadline' | 'achievement' | 'reminder' | 'system';
  targetPage: NavPage;
  targetId?: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestampISO: string;
  mode: 'gemini' | 'demo' | 'user' | 'error';
  suggestedAction?: {
    label: string;
    page: NavPage;
    topicId?: string;
  };
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
  badgeLabel: string;
}

export interface StudentProfile {
  name: string;
  academicLevel: AcademicLevel;
  branch: BTechBranch | '';
  interests: string[];
  familiarity: 'beginner' | 'some_coding' | 'intermediate';
  learningStyle: LearningStyle;
  hasExistingGoal: boolean;
  careerGoal: string;
  selectedPathId: CareerPathId;
  completedPriorSkills: string[];
  studyDaysPerWeek: number;
  remindersEnabled: boolean;
  browserNotificationsEnabled: boolean;
  deadlineAlertDays: number;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface DiscoveryAnswers {
  workPreference?: string;
  problemFocus?: string;
  toolCuriosity?: string;
  paceComfort?: string;
}

export interface AppState {
  schemaVersion: number;
  onboardingComplete: boolean;
  onboardingStep: number;
  profile: StudentProfile;
  discoveryAnswers: DiscoveryAnswers;
  stages: RoadmapStage[];
  reflections: Record<string, string>;
  quizResults: QuizResult[];
  activityDates: string[]; // Local calendar dates YYYY-MM-DD
  savedOpportunityIds: string[];
  appliedOpportunityIds: string[];
  notifications: NotificationItem[];
  mentorMessages: MentorMessage[];
  earnedAchievementIds: string[];
}
