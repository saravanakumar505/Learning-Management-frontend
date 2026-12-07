import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, Search, XCircle, ShieldCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import SeoHead from '../../components/common/SeoHead';

export default function CertificateVerifyPage() {
  const { certificateId: paramId } = useParams();
  const navigate = useNavigate();
  const [certInput, setCertInput] = useState(paramId || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = useCallback(async (idToCheck) => {
    if (!idToCheck?.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(
        `/certificates/verify/${encodeURIComponent(idToCheck.trim())}`
      );
      setResult(data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Certificate ID not found.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (paramId) {
      setCertInput(paramId);
      verify(paramId);
    }
  }, [paramId, verify]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!certInput.trim()) return;
    navigate(`/verify-certificate/${encodeURIComponent(certInput.trim())}`);
    verify(certInput);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <SeoHead
        title="Verify Certificate"
        description="Verify the authenticity of any LearnForge course completion certificate using its unique ID."
      />

      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Certificate Verification
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter a LearnForge Certificate ID (for example,{' '}
          <button
            type="button"
            onClick={() => {
              setCertInput('LF-2026-DEMO001');
              verify('LF-2026-DEMO001');
            }}
            className="font-mono font-semibold text-brand-600 underline"
          >
            LF-2026-DEMO001
          </button>
          ) to confirm authenticity.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            placeholder="Enter Certificate ID (e.g., LF-2026-DEMO001)"
            className="input-field py-3 pl-10 font-mono"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary py-3 px-6">
          {loading ? 'Checking...' : 'Verify'}
        </button>
      </form>

      {error && (
        <div className="mt-8 card border-rose-200 bg-rose-50/70 p-6 text-center">
          <XCircle className="mx-auto h-10 w-10 text-rose-600" />
          <h2 className="mt-3 text-lg font-bold text-rose-900">Not Verified</h2>
          <p className="mt-1 text-sm text-rose-700">{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-8 card overflow-hidden border-emerald-200">
          <div className="flex items-center gap-3 bg-emerald-600 px-6 py-4 text-white">
            <CheckCircle2 className="h-6 w-6 shrink-0" />
            <div>
              <p className="text-sm font-bold">Valid Official Certificate</p>
              <p className="text-xs text-emerald-100">
                Verified directly against {result.platformName} academic records
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 text-brand-600">
              <Award className="h-6 w-6" />
              <span className="font-mono text-sm font-bold">{result.certificateId}</span>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Awarded To
                </dt>
                <dd className="mt-1 text-lg font-extrabold text-slate-900">
                  {result.studentName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Completion Date
                </dt>
                <dd className="mt-1 text-base font-bold text-slate-900">
                  {formatDate(result.completionDate)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Course Completed
                </dt>
                <dd className="mt-1 text-lg font-bold text-brand-700">
                  {result.courseTitle}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Instructor
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {result.trainerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Issuing Platform
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {result.platformName}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}

