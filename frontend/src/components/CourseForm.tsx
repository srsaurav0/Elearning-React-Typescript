import { useState, useEffect } from 'react';
import type { Course, CourseFormData } from '../types';

interface CourseFormProps {
  onSubmit: (data: CourseFormData) => void;
  onCancel: () => void;
  initial?: Course;
}

export default function CourseForm({ onSubmit, onCancel, initial }: CourseFormProps) {
  const [form, setForm] = useState({
    title: '',
    instructor: '',
    category: '',
    duration_weeks: 4,
    students_count: 0,
    description: ''
  });

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title,
        instructor: initial.instructor,
        category: initial.category,
        duration_weeks: initial.duration_weeks,
        students_count: initial.students_count,
        description: initial.description || ''
      });
    }
  }, [initial]);

  const change = (k: keyof CourseFormData, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // basic validation
    if (!form.title) return alert('Title is required');
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid md:grid-cols-2 gap-3">
        <input value={form.title} onChange={e => change('title', e.target.value)} placeholder="Course title" className="border p-2 rounded" required />
        <input value={form.instructor} onChange={e => change('instructor', e.target.value)} placeholder="Instructor" className="border p-2 rounded" />
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <input value={form.category} onChange={e => change('category', e.target.value)} placeholder="Category (Programming, Design...)" className="border p-2 rounded" />
        <input type="number" value={form.duration_weeks} onChange={e => change('duration_weeks', parseInt(e.target.value) || 0)} placeholder="Duration (weeks)" className="border p-2 rounded" />
        <input type="number" value={form.students_count} onChange={e => change('students_count', parseInt(e.target.value) || 0)} placeholder="Students count" className="border p-2 rounded" />
      </div>

      <textarea value={form.description} onChange={e => change('description', e.target.value)} placeholder="Short description" className="border p-2 rounded w-full" rows={4}></textarea>

      <div className="flex gap-3">
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Save</button>
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded border">Cancel</button>
      </div>
    </form>
  );
}
