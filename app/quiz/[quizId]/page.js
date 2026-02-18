'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const QuizMap = dynamic(() => import('../../../components/quiz/QuizMap'), { ssr: false });

export default function QuizPage() {
  const { quizId } = useParams();
  const [studentCode, setStudentCode] = useState(undefined);

  useEffect(() => {
    const code = localStorage.getItem('studentCode');
    setStudentCode(code || null);
  }, []);

  // Wait until we've read localStorage
  if (studentCode === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  return <QuizMap quizId={quizId} studentCode={studentCode} />;
}
