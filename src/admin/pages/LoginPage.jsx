import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CircleAlert, Eye, EyeOff, Info, LoaderCircle, LogIn } from 'lucide-react';
import { Button, Card } from '@/components/common';
import { cn } from '@/utils';
import { FieldShell } from '../components/form/FieldControls';
import { CONTROL, controlBorder, describedBy } from '../components/form/fieldStyles';
import { useAuth } from '../hooks';

const NOTICES = {
  expired: 'Your session has expired. Please sign in again.',
  'signed-out': 'You have been signed out.',
};

export default function LoginPage() {
  const { status, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const destination = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin';
  if (status === 'authenticated' && !submitting) return <Navigate to={destination} replace />;

  const notice = NOTICES[location.state?.reason];

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const clientErrors = {};
    if (!values.email.trim()) clientErrors.email = 'Please enter your email address.';
    if (!values.password) clientErrors.password = 'Please enter your password.';
    setErrors(clientErrors);
    setFormError('');
    if (Object.keys(clientErrors).length) return;

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate(destination, { replace: true });
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR' && err.details) setErrors(err.details);
      else setFormError(err.message);
      setValues((v) => ({ ...v, password: '' }));
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-cinematic px-4 py-12">
      <title>Sign in | Admin</title>
      <meta name="robots" content="noindex, nofollow" />

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span
            aria-hidden="true"
            className="mx-auto grid size-14 place-items-center rounded-2xl border border-line-accent bg-surface font-mono text-lg text-cyan shadow-glow"
          >
            {'</>'}
          </span>
          <h1 className="mt-6 text-2xl font-semibold">Admin sign in</h1>
          <p className="mt-2 text-sm text-muted">Manage your portfolio content.</p>
        </div>

        <Card>
          {notice && (
            <p
              role="status"
              className="mb-5 flex items-start gap-2 rounded-xl border border-line-accent bg-accent/10 px-4 py-3 text-sm text-body"
            >
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-bright" />
              {notice}
            </p>
          )}
          {formError && (
            <p
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
            >
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {formError}
            </p>
          )}

          <form noValidate onSubmit={submit} aria-busy={submitting} className="space-y-5">
            <FieldShell id="login-email" label="Email" error={errors.email}>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                autoFocus
                value={values.email}
                onChange={set('email')}
                disabled={submitting}
                className={cn(CONTROL, controlBorder(errors.email))}
                {...describedBy('login-email', null, errors.email)}
              />
            </FieldShell>

            <FieldShell id="login-password" label="Password" error={errors.password}>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={set('password')}
                  disabled={submitting}
                  className={cn(CONTROL, controlBorder(errors.password), 'pr-11')}
                  {...describedBy('login-password', null, errors.password)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-heading"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="size-4" />
                  ) : (
                    <Eye aria-hidden="true" className="size-4" />
                  )}
                </button>
              </div>
            </FieldShell>

            <Button
              type="submit"
              size="lg"
              icon={submitting ? LoaderCircle : LogIn}
              iconPosition="left"
              disabled={submitting}
              className={cn('w-full', submitting && '[&_svg]:animate-spin')}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-subtle">
          <Link to="/" className="hover:text-heading">
            ← Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}
