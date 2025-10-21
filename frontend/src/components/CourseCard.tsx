import type { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (id: number) => void;
}

export default function CourseCard({ course, onEdit, onDelete }: CourseCardProps) {
  return (
    <div className="relative bg-white rounded-xl shadow-sm border border-transparent overflow-hidden">
      {/* gradient top border */}
      <div className="h-2 course-top" />

      <div className="p-6 flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="inline-block bg-indigo-100 text-indigo-700 text-sm px-3 py-1 rounded-full mb-3">
            {course.category || 'General'}
          </div>

          <h3 className="text-xl font-semibold text-slate-900">{course.title}</h3>
          <p className="text-slate-500 mt-1">by {course.instructor || '—'}</p>

          <div className="mt-3 text-sm text-slate-500 flex items-center space-x-4">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7H3v12a2 2 0 002 2z"></path></svg>
              {course.duration_weeks ?? '—'} weeks
            </span>

            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 opacity-70" fill="currentColor" viewBox="0 0 20 20"><path d="M13 7a3 3 0 11-6 0 3 3 0 016 0zM4 14s1-1 4-1 4 1 4 1v1H4v-1zM15 14s-1-1-4-1-4 1-4 1v1h8v-1z"></path></svg>
              {course.students_count ?? 0} students
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button onClick={() => onEdit(course)} className="p-2 hover:bg-indigo-50 rounded-md text-indigo-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4h-1a2 2 0 00-2 2v1m-4 12v-3.586a1 1 0 01.293-.707l9.586-9.586a2 2 0 012.828 0l1.586 1.586a2 2 0 010 2.828L13 19.707A1 1 0 0112.293 20H8a2 2 0 01-2-2v-1"></path></svg>
          </button>
          <button onClick={() => onDelete(course.id)} className="p-2 hover:bg-red-50 rounded-md text-red-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5-4h4m-7 4h10"></path></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
