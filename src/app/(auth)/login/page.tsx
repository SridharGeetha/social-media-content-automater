'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import AuthShell from '@/components/AuthShell';
import styles from '@/app/auth.module.css';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get('registered') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error || 'Invalid email or password.');
        setLoading(false);
      } else {
        // Fetch session to determine proper role-based redirection
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();
        const role = sessionData?.user?.role;
        const workspaceId = sessionData?.user?.workspaceId;

        if (!workspaceId) {
          router.push('/create-workspace');
        } else if (role === 'ADMIN') {
          router.push('/dashboard/admin');
        } else if (role === 'MANAGER') {
          router.push('/dashboard/manager');
        } else if (role === 'CREATOR') {
          router.push('/dashboard/creator');
        } else {
          router.push('/dashboard/admin');
        }
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px' }} className={`${styles.authCard} animate-fade-in`}>
      <div className={styles.authCardBody}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc', marginBottom: '6px' }}>
            Welcome Back
          </h2>
          <p style={{ fontSize: '0.9rem', color: '#aaa98c' }}>
            Sign in to access your Social Automater workspace
          </p>
        </div>

        {/* Success Alert if just registered */}
        {isRegistered && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#b9e769',
              fontSize: '0.88rem',
              marginBottom: '20px',
            }}
          >
            <CheckCircle2 style={{ width: '18px', height: '18px', flexShrink: 0 }} />
            <span>Account created successfully! Please sign in below.</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '0.88rem',
              marginBottom: '20px',
            }}
          >
            <AlertCircle style={{ width: '18px', height: '18px', flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label className="input-label">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="input-label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} aria-busy={loading} className="btn-primary" style={{ width: '100%', marginTop: '6px' }}>
            {loading ? (
              <>
                <Loader2 className="animate-spin" style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} />
                Authenticating...
              </>
            ) : (
              <>
                Sign In to Workspace
                <ArrowRight style={{ width: '18px', height: '18px' }} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <p style={{ fontSize: '0.88rem', color: '#aaa98c' }}>
            Don&apos;t have an account yet?{' '}
            <Link href="/register" style={{ fontWeight: 600, textDecoration: 'none' }}>
              Register as Admin
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div style={{ color: '#aaa98c' }}>Loading login...</div>}>
        <LoginFormContent />
      </Suspense>
    </AuthShell>
  );
}
