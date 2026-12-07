import { Suspense } from 'react';
import Deck from './Deck';

export const metadata = { title: 'AI와 함께하는 2시간 · 강의안 | 영유아교육디자인연구소' };

export default function Lecture() {
  return <Suspense fallback={null}><Deck /></Suspense>;
}
