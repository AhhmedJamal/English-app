export type Difficulty = "mid" | "senior";

export type QuestionCategory = string;

export interface TrackSummary {
  trackId: string;
  trackTitle: string;
  topicCount: number;
  questionCount: number;
  durationMinutes: number;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface PublicQuestionOption {
  id: string;
  text: string;
}

export interface QuestionVariation {
  id: string;
  topicId: string;
  topicTitle: string;
  difficulty: Difficulty;
  selectPrompt: string;
  options: QuestionOption[];
  textPrompt: string;
  codeStarter?: string;
  codeLanguage?: "tsx" | "ts" | "php" | "sql" | "http";
  seniorRubric: string[];
  idealAnswer: string;
}

export interface TopicGroup {
  topicId: string;
  orderIndex: number;
  topicTitle: string;
  category: QuestionCategory;
  questions: QuestionVariation[];
}

export interface QuestionBank {
  trackId: string;
  trackTitle: string;
  durationMinutes: number;
  topics: TopicGroup[];
}

export interface ClientQuestion {
  id: string;
  orderIndex: number;
  topicId: string;
  topicTitle: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  selectPrompt: string;
  options: PublicQuestionOption[];
  textPrompt: string;
  codeStarter?: string;
  codeLanguage?: "tsx" | "ts" | "php" | "sql" | "http";
}

export interface CandidateAnswer {
  questionId: string;
  topicId: string;
  selectedOptionId: string | null;
  codeAnswer: string;
  explanationAnswer: string;
  isSkipped: boolean;
}

export type RatingLevel =
  | "excellent"
  | "good"
  | "needs_polish"
  | "superficial"
  | "needs_review";

export interface QuestionEvaluation {
  questionId: string;
  topicId: string;
  topicTitle: string;
  selectCorrect: boolean;
  selectedOptionText: string | null;
  correctOptionText: string;
  ratingLevel: RatingLevel;
  ratingLabel: string;
  score: number;
  seniorFeedback: string;
  idealAnswer: string;
  candidateCode: string;
  candidateExplanation: string;
}

export interface EvaluationReport {
  overallScore: number;
  starRating: number;
  verdict: string;
  summarySubtitle: string;
  recommendations: string[];
  evaluations: QuestionEvaluation[];
}

export interface StartInterviewResponse {
  sessionId: string;
  trackId: string;
  trackTitle: string;
  durationMinutes: number;
  totalQuestions: number;
  questions: ClientQuestion[];
  unseenPoolExhausted: boolean;
  availableTracks: TrackSummary[];
}
