'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => { if (user) router.push('/dashboard'); }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <main className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-mono text-3xl font-bold text-white">
            Lead<span className="text-accent">Flow</span>
          </h1>
          <p className="text-muted text-sm mt-2">CRM para gestão de leads e vendas</p>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold mb-6">Entrar</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@leadflow.com" required className="input" />
            </div>
            <div>
              <label className="label">Senha</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required className="input" />
            </div>
            {error && <p className="text-danger text-sm bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={isLoading} className="btn-primary w-full py-2.5 disabled:opacity-50">
              {isLoading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <div className="mt-5 pt-5 border-t border-border">
            <p className="text-xs text-muted text-center mb-2">Credenciais de teste</p>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              {[
                ['Admin', 'admin@leadflow.com', 'admin123'],
                ['João', 'joao@leadflow.com', 'seller123'],
                ['Maria', 'maria@leadflow.com', 'seller123'],
              ].map(([name, em, pw]) => (
                <button key={em} onClick={() => { setEmail(em); setPassword(pw); }}
                  className="bg-surface rounded-lg p-2 text-left hover:border-accent border border-border transition-colors">
                  <p className="text-muted">{name}</p>
                  <p className="text-accent truncate">{pw}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
