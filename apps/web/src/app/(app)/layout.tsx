'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

const TABS = [
  { href: '/', label: 'ホーム' },
  { href: '/graph', label: 'グラフ' },
  { href: '/input', label: '記録する' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { session, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !session) router.replace('/login');
  }, [loading, session, router]);

  if (loading || !session) {
    return <div className="center muted">読み込み中…</div>;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/login');
    } catch {
      window.alert('ログアウトに失敗しました');
    }
  };

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <span className="nav-brand">資産管理</span>
          {TABS.map((tab) => (
            <Link key={tab.href} href={tab.href} className={pathname === tab.href ? 'active' : ''}>
              {tab.label}
            </Link>
          ))}
          <span className="spacer" />
          <button className="link-button" onClick={handleSignOut}>
            ログアウト
          </button>
        </div>
      </nav>
      <main className="container">{children}</main>
    </>
  );
}
