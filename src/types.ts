export interface ClassItem {
  id: string;
  name: string;
  grade: number; // 6, 7, 8, 9
  teacher: string; // Giáo viên chủ nhiệm
  saoDoMembers: string[]; // Đội viên Sao Đỏ phụ trách
  students: string[]; // Danh sách học sinh
}

export interface SchoolWeek {
  week: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface Criterion {
  id: string;
  category: 'discipline' | 'study' | 'sanitation' | 'activity';
  name: string;
  points: number; // Thường là điểm trừ (âm), hoặc điểm cộng (dương)
  description: string;
}

export interface InspectionItem {
  criterionId: string;
  count: number; // Số lần vi phạm
  note?: string; // Ghi chú chi tiết (ví dụ: "Tên học sinh vi phạm...")
}

export interface InspectionRecord {
  id: string;
  classId: string; // Chi đội bị chấm điểm
  inspectorClassId: string; // Chi đội trực chấm (Sao Đỏ)
  date: string; // YYYY-MM-DD
  week: number; // Tuần học thứ mấy (ví dụ: Tuần 1, Tuần 2)
  items: InspectionItem[];
  totalDeduction: number; // Tổng điểm trừ
  totalBonus: number; // Tổng điểm cộng thi đua ngày thường
  finalScore: number; // Điểm cuối cùng trong ngày (mặc định xuất phát từ 100)
  note?: string;
}

export interface MovementRecord {
  id: string;
  classId: string; // Chi đội tham gia phong trào
  title: string; // Tên hoạt động (ví dụ: "Thi văn nghệ 20/11", "Kế hoạch nhỏ")
  points: number; // Điểm cộng hoặc trừ
  date: string; // YYYY-MM-DD
  type: 'bonus' | 'penalty';
  note?: string;
}

export interface RosterItem {
  id: string;
  week: number; // Tuần trực
  classId: string; // Chi đội trực tuần chính
  area: string; // Khu vực phụ trách (Khu A, Khu B, Cổng trường)
  notes?: string;
}

// === SCHEMA PHẦN KIỂM TRA NGHIỆP VỤ SAO ĐỎ (Quiz/Training) ===
export interface TrainingSubject {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  questionsCount: number;
  description: string;
}

export interface TrainingQuestion {
  id: string;
  subjectId: string;
  content: string;
  type: 'single' | 'boolean';
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface TrainingSession {
  id: string;
  subjectId: string;
  score: number; // Thang điểm 10 hoặc 100
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number; // Giây
  date: string; // YYYY-MM-DD
}

export interface Progress {
  totalAttempts: number;
  averageScore: number;
  streakDays: number;
  weakTopics: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  autoSave: boolean;
  geminiModel: string;
}

export interface AppData {
  classes: ClassItem[];
  criteria: Criterion[];
  inspections: InspectionRecord[];
  movements: MovementRecord[];
  rosters: RosterItem[];
  subjects: TrainingSubject[];
  questions: TrainingQuestion[];
  sessions: TrainingSession[];
  progress: Progress;
  settings: AppSettings;
  schoolWeeks: SchoolWeek[];
}
