'use client';

import { useState, useEffect } from 'react';
import { getAllStudents, deleteStudent } from '../../lib/firestore';
import AddStudentModal from './AddStudentModal';
import StudentDetail from './StudentDetail';

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [detailStudent, setDetailStudent] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    setLoading(true);
    try {
      const s = await getAllStudents();
      setStudents(s);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(student) {
    await deleteStudent(student.code);
    setStudents((prev) => prev.filter((s) => s.code !== student.code));
    setDeleteConfirm(null);
  }

  function handleAdded(newStudent) {
    setStudents((prev) => [{ ...newStudent, quizResults: [] }, ...prev]);
    setShowAdd(false);
  }

  const latestQuiz = (s) => {
    const results = s.quizResults || [];
    return results.find((r) => r.quizId === 'canada-geo-v1');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800">Students</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + Add Student
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
          No students yet. Click &ldquo;+ Add Student&rdquo; to get started.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Code</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Last Quiz</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Date</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => {
                const quiz = latestQuiz(s);
                return (
                  <tr key={s.code} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-slate-800">{s.displayName}</td>
                    <td className="px-5 py-3 font-mono text-slate-600">{s.code}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {quiz ? `${quiz.score}/${quiz.total}` : '—'}
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs">
                      {quiz?.completedAt
                        ? new Date(quiz.completedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setDetailStudent(s)}
                          className="text-blue-600 hover:underline text-xs font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(s)}
                          className="text-red-500 hover:underline text-xs font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <AddStudentModal
          onClose={() => setShowAdd(false)}
          onAdded={handleAdded}
        />
      )}

      {detailStudent && (
        <StudentDetail
          student={detailStudent}
          onClose={() => setDetailStudent(null)}
        />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Delete student?</h3>
            <p className="text-slate-600 mb-6">
              Delete {deleteConfirm.displayName}? This will remove all their maps and quiz data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
