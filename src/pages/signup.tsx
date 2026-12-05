import { Helmet } from '@dr.pogodin/react-helmet';
import AuthPage from './auth/AuthPage';
import { auth } from 'virtual:content';

export default function SignupPage() {
  return (
    <>
      <Helmet>
        <title>Create Account — Diamonday</title>
        <meta name="description" content="Create your Diamonday account to track orders, save your wishlist and manage addresses." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main style={{ background: 'var(--ivory)', minHeight: '80vh' }} className="flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <p className="text-[11px] tracking-widest uppercase mb-3 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              {auth.signupEyebrow}
            </p>
            <h1 className="text-4xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
              {auth.signupTitle}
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
            <AuthPage mode="signup" />
          </div>
        </div>
      </main>
    </>
  );
}
