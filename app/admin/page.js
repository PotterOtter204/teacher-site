'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import StudentList from '../../components/admin/StudentList';

export default function AdminPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState(null);
  const [showBulk, setShowBulk] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthChecked(true);
      if (!u) router.replace('/admin/login');
    });
    return unsub;
  }, [router]);

  async function handleSignOut() {
    await signOut(auth);
    router.replace('/admin/login');
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-500">Checking auth…</p>
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">GeoMapApp Admin</h1>
        <button
          onClick={handleSignOut}
          className="text-slate-500 hover:text-slate-700 text-sm font-medium"
        >
          Sign Out
        </button>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        <StudentList />
      </main>
    </div>
  );
}
