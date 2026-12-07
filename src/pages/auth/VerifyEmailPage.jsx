import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import SeoHead from '../../components/common/SeoHead';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing.');
      return;
    }

    (async () => {
      try {
        await api.post('/auth/verify-email', { token });
        setStatus('success');
        setMessage('Your email has been verified! You now have full access to LearnForge.');
      } catch (err) {
        setStatus('error');
        setMessage(getErrorMessage(err, 'Verification link is invalid or expired.'));
      }
    })();
  }, [token]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <SeoHead title="Verify Email" />
      <div className="card w-full max-w-md p-8 text-center">
        {status === 'loading' && (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-600" />
        )}
        {status === 'success' && (
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        )}
        {status === 'error' && (
          <XCircle className="mx-auto h-12 w-12 text-rose-600" />
        )}

        <h1 className="mt-4 text-xl font-bold text-slate-900">
          {status === 'loading'
            ? 'Verifying Email'
            : status === 'success'
            ? 'Email Verified'
            : 'Verification Failed'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{message}</p>

        <Link to="/login" className="btn-primary mt-6 w-full">
          Continue to Sign In
        </Link>
      </div>
    </div>
  );
}

