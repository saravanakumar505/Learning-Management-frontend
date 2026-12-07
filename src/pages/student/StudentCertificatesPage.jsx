import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  Download,
  ExternalLink,
  Copy,
  Eye,
  Clock,
  Lock,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function StudentCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [eligibleCourses, setEligibleCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [requestingCourseId, setRequestingCourseId] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [certsRes, eligRes] = await Promise.all([
        api.get('/certificates/my'),
        api.get('/certificates/eligible'),
      ]);
      setCertificates(certsRes.data.data || []);
      setEligibleCourses(eligRes.data.data || []);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRequestCertificate = async (courseId) => {
    setRequestingCourseId(courseId);
    try {
      const res = await api.post(`/certificates/course/${courseId}`);
      toast.success(
        res.data.message || 'Certificate request submitted! Waiting for admin confirmation.'
      );
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to submit certificate request'));
    } finally {
      setRequestingCourseId(null);
    }
  };

  const handleDownloadPDF = async (certId, mode = 'download') => {
    setDownloadingId(`${certId}-${mode}`);
    try {
      const response = await api.get(`/certificates/${certId}/download?mode=${mode}`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      if (mode === 'view') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = `${certId}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Certificate PDF downloaded!');
      }
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to access certificate PDF'));
    } finally {
      setDownloadingId(null);
    }
  };

  const copyVerifyLink = (certId) => {
    const url = `${window.location.origin}/verify-certificate/${certId}`;
    navigator.clipboard.writeText(url);
    toast.success('Verification link copied to clipboard!');
  };

  if (loading) return <PageLoader />;

  const approvedCount = certificates.filter((c) => c.status === 'approved').length;
  const pendingCount = certificates.filter((c) => c.status === 'pending').length;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
              <Award className="h-3.5 w-3.5" /> Official Credentials
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Certificates
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Request completion certificates once you finish a course. After admin confirmation,
              you can view, download official PDFs, and share verified links.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <div className="rounded-xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm ring-1 ring-white/10">
              <p className="text-2xl font-extrabold tabular-nums">{approvedCount}</p>
              <p className="text-[11px] font-medium text-emerald-300">Confirmed</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm ring-1 ring-white/10">
              <p className="text-2xl font-extrabold tabular-nums">{pendingCount}</p>
              <p className="text-[11px] font-medium text-amber-300">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Eligible Completed Courses Ready to Request */}
      {eligibleCourses.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-brand-600" />
            <h3 className="text-base font-bold text-slate-900">
              Completed Courses — Request Certification
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {eligibleCourses.map((item) => (
              <div
                key={item.course._id}
                className="card flex flex-col justify-between gap-4 border-brand-200/70 bg-gradient-to-br from-white to-brand-50/30 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.eligible ? 'brand' : 'amber'}>
                      {item.eligible ? 'Eligible to Request' : 'Action Required'}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      Completed {formatDate(item.completedAt)}
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-base font-bold text-slate-900">
                    {item.course.title}
                  </h4>
                  {!item.eligible && item.reason && (
                    <p className="mt-1.5 text-xs font-medium text-amber-700">{item.reason}</p>
                  )}
                  {item.eligible && (
                    <p className="mt-1.5 text-xs text-slate-600">
                      Submit a certificate request to the admin team for official verification and issuance.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {item.eligible ? (
                    <button
                      type="button"
                      disabled={requestingCourseId === item.course._id}
                      onClick={() => handleRequestCertificate(item.course._id)}
                      className="btn-primary text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {requestingCourseId === item.course._id
                        ? 'Submitting Request...'
                        : 'Request Certificate'}
                    </button>
                  ) : (
                    <Link to={`/learn/${item.course._id}`} className="btn-secondary text-xs">
                      Complete Requirements
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certificate Requests & Confirmed Certificates */}
      {certificates.length === 0 ? (
        eligibleCourses.length === 0 && (
          <EmptyState
            icon={Award}
            title="No certificate requests yet"
            description="Complete all lessons and pass required quizzes in an enrolled course, then request your certificate for admin confirmation."
            action={
              <Link to="/student/courses" className="btn-primary">
                Continue Learning
              </Link>
            }
          />
        )
      ) : (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Certificate Requests &amp; Issued Credentials
          </h3>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {certificates.map((cert) => {
              const isApproved = cert.status === 'approved';
              const isPending = cert.status === 'pending';
              const isRejected = cert.status === 'rejected';
              const courseId = cert.course?._id || cert.course;

              return (
                <div
                  key={cert._id}
                  className={`card overflow-hidden transition ${
                    isApproved
                      ? 'border-emerald-200/80'
                      : isPending
                      ? 'border-amber-200/80'
                      : 'border-rose-200/80'
                  }`}
                >
                  {/* Card Top Ribbon */}
                  <div
                    className={`flex items-center justify-between gap-2 border-b px-6 py-4 ${
                      isApproved
                        ? 'border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-brand-50/50'
                        : isPending
                        ? 'border-amber-100 bg-amber-50/60'
                        : 'border-rose-100 bg-rose-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isApproved ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : isPending ? (
                        <Clock className="h-5 w-5 text-amber-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-600" />
                      )}
                      {isApproved && cert.certificateId ? (
                        <span className="font-mono text-xs font-bold text-slate-800">
                          {cert.certificateId}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-700">
                          {isPending ? 'Awaiting Admin Confirmation' : 'Request Declined'}
                        </span>
                      )}
                    </div>

                    <Badge variant={statusBadgeVariant(cert.status)}>
                      {isApproved ? 'Confirmed' : isPending ? 'Pending Approval' : 'Declined'}
                    </Badge>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Certificate of Completion
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                      {cert.courseTitle}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">
                      Awarded to <strong>{cert.studentName}</strong> &bull; Instructor:{' '}
                      <strong>{cert.trainerName}</strong>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Requested {formatDate(cert.requestedAt || cert.createdAt)}
                      {isApproved && cert.approvedAt
                        ? ` • Confirmed ${formatDate(cert.approvedAt)}`
                        : ''}
                    </p>

                    {/* Pending Lock Notice */}
                    {isPending && (
                      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <div>
                          <p className="font-bold">Viewing &amp; Download Locked</p>
                          <p className="mt-0.5 text-amber-800/90">
                            Your certificate request has been sent to the admin team. Once confirmed,
                            the View and Download PDF options will unlock here automatically.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Rejected Notice + Re-request */}
                    {isRejected && (
                      <div className="mt-5 space-y-3">
                        <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5 text-xs text-rose-800">
                          <p className="font-bold text-rose-900">Admin Feedback</p>
                          <p className="mt-0.5">
                            {cert.rejectionReason || 'Request was declined by administrator.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={requestingCourseId === courseId}
                          onClick={() => handleRequestCertificate(courseId)}
                          className="btn-primary text-xs"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          {requestingCourseId === courseId
                            ? 'Resubmitting...'
                            : 'Re-request Certificate'}
                        </button>
                      </div>
                    )}

                    {/* Confirmed Actions: View & Download */}
                    {isApproved && cert.certificateId && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          className="btn-primary text-xs"
                        >
                          <Eye className="h-4 w-4" /> View Certificate
                        </button>
                        <button
                          type="button"
                          disabled={downloadingId === `${cert.certificateId}-download`}
                          onClick={() => handleDownloadPDF(cert.certificateId, 'download')}
                          className="btn-secondary text-xs"
                        >
                          <Download className="h-4 w-4" />
                          {downloadingId === `${cert.certificateId}-download`
                            ? 'Generating...'
                            : 'Download PDF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyVerifyLink(cert.certificateId)}
                          className="btn-secondary text-xs"
                        >
                          <Copy className="h-4 w-4" /> Copy Link
                        </button>
                        <Link
                          to={`/verify-certificate/${cert.certificateId}`}
                          className="btn-secondary text-xs"
                        >
                          <ExternalLink className="h-4 w-4" /> Verify
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Certificate Preview Modal (only for approved certificates) */}
      <Modal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title="Official Certificate Preview"
        maxWidth="max-w-3xl"
      >
        {previewCert && (
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl border-4 border-brand-600/90 bg-gradient-to-br from-white via-slate-50/40 to-brand-50/40 p-6 text-center shadow-inner sm:p-10">
              <div className="rounded-xl border border-brand-200/90 px-5 py-8 sm:px-10">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-600/25">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.25em] text-brand-600">
                  {previewCert.platformName || 'LearnForge'}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Official Certificate of Completion
                </p>

                <div className="mx-auto my-5 h-0.5 w-24 rounded-full bg-gradient-to-r from-brand-400 via-brand-600 to-indigo-500" />

                <p className="text-sm text-slate-500">This certifies that</p>
                <h4 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {previewCert.studentName}
                </h4>
                <p className="mt-3 text-sm text-slate-500">
                  has successfully completed all coursework and assessments for
                </p>
                <p className="mt-2 text-lg font-extrabold text-brand-700 sm:text-xl">
                  {previewCert.courseTitle}
                </p>
                <p className="mt-3 text-xs font-medium text-slate-500">
                  Completed on {formatDate(previewCert.completionDate)}
                </p>

                <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200/80 pt-5 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{previewCert.trainerName}</p>
                    <p className="text-slate-500">Course Instructor</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {previewCert.platformName || 'LearnForge'}
                    </p>
                    <p className="text-slate-500">Admin Verification Board</p>
                  </div>
                </div>

                <p className="mt-5 font-mono text-[11px] font-semibold text-slate-500">
                  ID: {previewCert.certificateId}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={downloadingId === `${previewCert.certificateId}-view`}
                onClick={() => handleDownloadPDF(previewCert.certificateId, 'view')}
                className="btn-secondary text-xs"
              >
                <ExternalLink className="h-4 w-4" /> Open PDF in Tab
              </button>
              <button
                type="button"
                disabled={downloadingId === `${previewCert.certificateId}-download`}
                onClick={() => handleDownloadPDF(previewCert.certificateId, 'download')}
                className="btn-primary text-xs"
              >
                <Download className="h-4 w-4" /> Download Official PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
