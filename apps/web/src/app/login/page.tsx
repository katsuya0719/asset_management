'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

function toMessage(e: unknown): string {
  const message = e instanceof Error ? e.message : String(e);
  if (/Invalid login credentials/i.test(message)) {
    return 'メールアドレスまたはパスワードが正しくありません';
  }
  if (/network|fetch/i.test(message)) {
    return '通信に失敗しました。ネットワーク接続を確認してください';
  }
  return 'ログインに失敗しました';
}

export default function LoginPage() {
  const { session, loading, configError, signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session) router.replace('/');
  }, [loading, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (err) {
      setError(toMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-login" onSubmit={handleSubmit}>
      <h1>資産管理</h1>
      <p className="muted" style={{ textAlign: 'center', marginBottom: 24 }}>
        ログインしてください
      </p>
      {configError && <p className="error">{configError}</p>}
      <p>
        <input
          className="input"
          type="email"
          placeholder="メールアドレス"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </p>
      <p>
        <input
          className="input"
          type="password"
          placeholder="パスワード"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </p>
      {error && <p className="error">{error}</p>}
      <button className="btn" style={{ width: '100%' }} disabled={submitting || !!configError}>
        {submitting ? 'ログイン中…' : 'ログイン'}
      </button>
    </form>
  );
}
