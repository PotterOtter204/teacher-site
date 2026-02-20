'use client';

import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const QuizMap = dynamic(() => import('../../../components/quiz/QuizMap'), { ssr: false });

export default function PracticeQuizPage() {
  const { quizId } = useParams();

  return <QuizMap quizId={quizId} studentCode={null} />;
}
