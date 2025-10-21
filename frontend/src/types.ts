export interface Course {
  id: number;
  title: string;
  instructor: string;
  category: string;
  duration_weeks: number;
  students_count: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CourseFormData {
  title: string;
  instructor: string;
  category: string;
  duration_weeks: number;
  students_count: number;
  description: string;
}
