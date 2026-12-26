import { Helmet } from '@dr.pogodin/react-helmet';
import AuthPage from './auth/AuthPage';
import { auth } from 'virtual:content';

export default function LoginPage() {
  return (
    <>
      <Helmet>
        <title>Sign In — Diamonday</title>
        <meta name="description" content="Sign in to your Diamonday account to view orders, manage your wishlist and saved addresses." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main style={{ background: 'var(--ivory)', minHeight: '80vh' }} className="flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md">
          {/* Brand header */}
          <div className="text-center mb-8">
            <p className="text-[10px] tracking-widest uppercase mb-3 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              {auth.loginEyebrow}
            </p>
            <h1 className="text-4xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
              {auth.loginTitle}
            </h1>
            <div className="mt-3 flex items-center justify-center gap-3">
              <div className="h-px w-12" style={{ background: 'var(--gold-border-30)' }} />
              <span style={{ color: 'var(--gold)' }}>◆</span>
              <div className="h-px w-12" style={{ background: 'var(--gold-border-30)' }} />
            </div>
          </div>
          <div
            className="border p-8"
            style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}
          >
            <AuthPage mode="login" />
          </div>
        </div>
      </main>
    </>
  );
}
