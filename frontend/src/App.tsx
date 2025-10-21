import { useEffect, useState } from 'react';
import API from './api';
import CourseCard from './components/CourseCard';
import CourseForm from './components/CourseForm';
import type { Course, CourseFormData } from './types';

function App() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);

  async function fetchCourses() {
    setLoading(true);
    try {
      const res = await API.get('/courses', { params: { q } });
      setCourses(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    fetchCourses(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // initial load

  async function handleAdd(courseData: CourseFormData) {
    try {
      const res = await API.post('/courses', courseData);
      // add to top of list
      setCourses(prev => [res.data, ...prev]);
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert('Failed to add');
    }
  }

  async function handleUpdate(courseData: CourseFormData) {
    if (!editing) return;
    try {
      const res = await API.put(`/courses/${editing.id}`, courseData);
      setCourses(prev => prev.map(c => (c.id === res.data.id ? res.data : c)));
      setEditing(null);
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this course?')) return;
    try {
      await API.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  }

  function openEdit(course: Course) {
    setEditing(course);
    setShowForm(true);
  }

  function openNew() {
    setEditing(null);
    setShowForm(true);
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await fetchCourses();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📘</div>
            <div>
              <h1 className="text-3xl font-bold">Course Management</h1>
              <p className="text-slate-500">Manage your e-learning courses efficiently</p>
            </div>
          </div>
        </header>

        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <form onSubmit={handleSearch} className="flex gap-4 items-center">
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search courses, instructors, categories..."
              className="flex-1 border rounded-md px-4 py-3"
            />
            <button type="button" onClick={openNew} className="bg-indigo-600 text-white px-4 py-3 rounded-md">
              + Add New Course
            </button>
          </form>
        </div>

        {/* Form modal / panel */}
        {showForm && (
          <div className="mb-6 bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold mb-3">{editing ? 'Edit Course' : 'Add New Course'}</h2>
            <CourseForm
              onSubmit={editing ? handleUpdate : handleAdd}
              onCancel={() => { setShowForm(false); setEditing(null); }}
              initial={editing || undefined}
            />
          </div>
        )}

        <div className="space-y-6">
          {loading ? <div>Loading...</div> : courses.map(course => (
            <CourseCard key={course.id} course={course} onEdit={openEdit} onDelete={handleDelete}/>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
