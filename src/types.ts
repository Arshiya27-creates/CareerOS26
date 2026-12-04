export type AcademicLevel = '12th_mpc' | 'btech_1' | 'btech_2' | 'btech_3' | 'btech_4';

export type BTechBranch =
  | 'CSE'
  | 'CSM'
  | 'ECE'
  | 'EEE'
  | 'Mechanical'
  | 'Civil'
  | 'AI & Data Science'
  | 'IT';

export type ExperienceLevel = 'beginner' | 'exploring';

export type PreferredStudyTime = 'morning' | 'afternoon' | 'evening' | 'flexible';

export type ReminderFrequency = 'off' | 'daily' | 'deadline_only' | 'weekly';

export type CareerPathId =
  | 'undecided'
  | 'tech_explorer'
  | 'frontend'
  | 'backend'
  | 'full_stack'
  | 'app_dev'
  | 'data_science'
  | 'ai_ml'
  | 'cybersecurity'
  | 'cloud_devops'
  | 'qa_testing'
  | 'iot_robotics'
  | 'mech_cad_design'
  | 'mech_robotics_ev'
  | 'mech_thermal_mfg'
  | 'civil_structural'
  | 'civil_bim_smartcity'
  | 'ece_embedded_iot'
  | 'ece_vlsi'
  | 'eee_power_ev'
  | 'eee_automation';

export type LearningStyle = 'visual_videos' | 'hands_on' | 'reading_notes' | 'mixed';

export type TopicStatus = 'locked' | 'ready' | 'in_progress' | 'completed' | 'quiz_due';

export type NavPage =
  | 'home'
  | 'planner'
  | 'goals'
  | 'explorer'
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

export type SalaryGeography = 'India' | 'United States' | 'Remote / Global';

export interface SalaryEstimate {
  geography: SalaryGeography;
  currency: string;
  payPeriod: string;
  rangeText: string;
  isApproximate: boolean;
  needsVerification?: boolean;
  sourceLabel: string;
  lastCheckedISO: string;
  disclaimer: string;
}

export interface CareerExplorerProfile {
  id: CareerPathId;
  title: string;
  shortTitle: string;
  categoryLabel: string;
  relevantBranches: BTechBranch[];
  everydayDescription: string;
  exampleWork: string[];
  whoMightEnjoyIt: string;
  workStyleSummary: string;
  foundationSkills: string[];
  specializedSkills: string[];
  learningRoadmapSteps: string[];
  beginnerProjects: string[];
  salaries: Record<SalaryGeography, SalaryEstimate>;
  firstYearMilestones: string[];
}

export type GoalDomainCategory =
  | 'c_prog'
  | 'java'
  | 'python_ml'
  | 'git_github'
  | 'tech_events'
  | 'aptitude'
  | 'ai_tools'
  | 'cad_drafting'
  | 'mechanics_materials'
  | 'workshop_prototyping'
  | 'circuits_electronics'
  | 'embedded_c'
  | 'power_automation'
  | 'surveying_bim'
  | 'career_path'
  | 'custom';

export interface ShortTermGoal {
  id: string;
  title: string;
  description: string;
  whyItMatters: string;
  category: GoalDomainCategory;
  isRequired: boolean;
  isSuggested?: boolean;
  startDateISO?: string;
  durationValue?: number;
  durationUnit?: 'days' | 'months';
  targetDateISO: string;
  priority: 'high' | 'medium' | 'low';
  estimatedWeeklyMinutes: number;
  targetCount?: number;
  completedCount?: number;
  measurableMilestones: string[];
}

export interface TechnicalEventLog {
  id: string;
  title: string;
  eventType: 'hackathon' | 'codeathon' | 'workshop' | 'tech_event';
  dateISO: string;
  organizer: string;
  takeaway: string;
}

export type StudyTaskType = 'learn' | 'practice' | 'project' | 'review' | 'event' | 'catchup';

export type StudyTaskStatus = 'pending' | 'quiz_required' | 'completed';

export interface DailyStudyTask {
  id: string;
  scheduledDateISO: string;
  title: string;
  topic: string;
  estimatedMinutes: number;
  actualMinutesSpent?: number;
  instructions: string;
  learningOutcome: string;
  completionCriterion: string;
  goalId: string;
  goalLabel: string;
  careerPathTag?: string;
  domainCategory: GoalDomainCategory;
  taskType: StudyTaskType;
  status: StudyTaskStatus;
  quizPassThreshold: number; // e.g. 60 (%)
  lastQuizScorePercent?: number;
  lastQuizAttemptAtISO?: string;
  completedAtISO?: string;
  isCustom?: boolean;
  customQuizQuestions?: QuizQuestion[];
}

export interface StreakEvent {
  id: string;
  dateISO: string;
  type: 'earned' | 'missed_penalty';
  pointsDelta: number;
  pointsAfter: number;
  note: string;
}

export interface StreakState {
  flamePoints: number;
  consecutiveDays: number;
  bestRunDays: number;
  trackingStartDateISO: string;
  qualifyingDates: string[];
  penalizedMissedDates: string[];
  history: StreakEvent[];
}

export interface QuizResult {
  id: string;
  topicId: string;
  topicTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed?: boolean;
  completedAtISO: string;
  source: 'curated' | 'gemini';
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  eligibilityLevels: AcademicLevel[];
  relevantBranches?: BTechBranch[];
  eligibilityLabel: string;
  location: string;
  isRemote: boolean;
  skills: string[];
  deadlineISO: string;
  deadlineTimezone: string;
  dateRangeLabel: string;
  sourceLabel: string;
  officialLinkUrl: string;
  lastVerifiedISO: string;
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
  degreeProgram: 'BTech' | '12th_MPC';
  academicLevel: AcademicLevel;
  branch: BTechBranch | '';
  interests: string[];
  experienceLevel: ExperienceLevel;
  familiarity: 'beginner' | 'some_coding' | 'intermediate';
  learningStyle: LearningStyle;
  hasExistingGoal: boolean;
  careerGoal: string;
  selectedPathId: CareerPathId;
  longTermGoalUndecided: boolean;
  completedPriorSkills: string[];
  skillSelfRatings: Record<string, number>;
  dailyStudyMinutes: number;
  studyDaysPerWeek: number;
  preferredStudyDays: string[]; // ['Mon','Tue',...]
  preferredStudyTime: PreferredStudyTime;
  timezone: string;
  academicYearEndISO: string;
  salaryGeography: SalaryGeography;
  remindersEnabled: boolean;
  reminderFrequency: ReminderFrequency;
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

export interface StudyCoachNote {
  message: string;
  whyTodayMatters: string;
  adaptationTip: string;
  mode: 'gemini' | 'rule_based';
  updatedAtISO: string;
}

export interface AppState {
  schemaVersion: number;
  onboardingComplete: boolean;
  onboardingStep: number;
  profile: StudentProfile;
  discoveryAnswers: DiscoveryAnswers;
  goalsCustomized?: boolean;
  shortTermGoals: ShortTermGoal[];
  dailyTasks: DailyStudyTask[];
  technicalEvents: TechnicalEventLog[];
  streak: StreakState;
  studyCoachNote?: StudyCoachNote;
  stages: RoadmapStage[];
  reflections: Record<string, string>;
  quizResults: QuizResult[];
  activityDates: string[]; // Local calendar dates YYYY-MM-DD
  savedOpportunityIds: string[];
  opportunityReminderIds: string[];
  appliedOpportunityIds: string[];
  notifications: NotificationItem[];
  mentorMessages: MentorMessage[];
  earnedAchievementIds: string[];
  hasSeenMascotIntro?: boolean;
}
