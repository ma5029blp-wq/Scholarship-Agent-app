export type NavView =
  | 'chat'
  | 'search'
  | 'saved'
  | 'deadlines'
  | 'cgpa'
  | 'settings';

export type FundingType = 'Full Funding' | 'Partial Funding' | 'Tuition Waiver' | 'Stipend';
export type StudyLevel = "Bachelor's" | "Master's" | 'PhD' | 'Short Course';

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  country: string;
  location: string;
  studyLevel: StudyLevel[];
  fields: string[];
  fundingType: FundingType;
  awardAmount: string;
  deadline: string; // YYYY-MM-DD
  eligibilityTag: string;
  eligibilityHighlights: string[];
  summary: string;
  requiredDocuments: string[];
  officialUrl: string;
  minCgpa?: number;
}

export interface ChatAttachment {
  name: string;
  type: string;
  size: number;
  textPreview?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachment?: ChatAttachment;
  scholarships?: Scholarship[];
  sources?: Array<{ title: string; url: string }>;
  nextSteps?: string[];
  isDemo?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface DeadlineItem {
  id: string;
  title: string;
  scholarshipId?: string;
  scholarshipTitle?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes?: string;
  emailReminderQueued?: boolean;
  reminderEmail?: string;
  mode: 'demo' | 'live';
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  targetCountry: string;
  studyLevel: string;
  fieldOfStudy: string;
  currentCgpa: string;
  currentScale: string;
  timezone: string;
}

export interface ConnectionStatus {
  chatTriggerConfigured: boolean;
  webhookSecretConfigured: boolean;
}

export interface ToastNotice {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface SearchFilters {
  query: string;
  country: string;
  level: string;
  field: string;
  fundingType: string;
  deadlineWindow: string;
  eligibility: string;
}

export interface ConfirmationRequest {
  kind: 'calendar' | 'email' | 'sheet';
  title: string;
  description: string;
  details: Array<{ label: string; value: string }>;
  isLive: boolean;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}
