import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Download,
  ExternalLink,
  ShieldCheck,
  Calendar,
  BookOpen,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import StatCard from '../../components/dashboard/StatCard';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, getAssetUrl, getInitials } from '../../utils/formatters';

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/admin/certificates?${params.toString()}`);
      setCertificates(res.data.data || []);
      if (res.data.meta?.counts) {
        setCounts(res.data.meta.counts);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load certificate requests'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const handleApprove = async (cert) => {
    setProcessingId(cert._id);
    try {
      const res = await api.put(`/admin/certificates/${cert._id}/approve`);
      toast.success(res.data.message || 'Certificate request confirmed!');
      await loadCertificates();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to confirm certificate'));
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return toast.error('Please enter a reason.');
    setProcessingId(rejectModal._id);
    try {
      const res = await api.put(`/admin/certificates/${rejectModal._id}/reject`, {
        reason: rejectReason.trim(),
      });
      toast.success(res.data.message || 'Certificate request declined.');
      setRejectModal(null);
      setRejectReason('');
      await loadCertificates();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to decline request'));
    } finally {
      setProcessingId(null);
    }
  };

  const handleDownloadPDF = async (certificateId) => {
    try {
      const response = await api.get(`/certificates/${certificateId}/download`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${certificateId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to download PDF'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70">
            <ShieldCheck className="h-3.5 w-3.5" /> Academic Verification Queue
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Certificate Requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review student certificate requests. Students can view and download their certificate only after your confirmation.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending Confirmation"
          value={counts.pending}
          subtext="Awaiting admin approval"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Confirmed & Issued"
          value={counts.approved}
          subtext="Available for student download"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Declined Requests"
          value={counts.rejected}
          subtext="Returned with admin feedback"
          icon={XCircle}
          tone="rose"
        />
      </div>

      {/* Filters Toolbar */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200/80 bg-slate-50/80 p-1">
          {[
            { id: 'pending', label: `Pending (${counts.pending})` },
            { id: 'approved', label: `Confirmed (${counts.approved})` },
            { id: 'rejected', label: `Declined (${counts.rejected})` },
            { id: 'all', label: `All (${counts.total})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, course, or ID..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Request List */}
      {loading ? (
        <PageLoader />
      ) : certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title={
            statusFilter === 'pending'
              ? 'No pending certificate requests'
              : 'No certificate records found'
          }
          description={
            statusFilter === 'pending'
              ? 'All student certificate requests have been reviewed.'
              : 'Try switching the status filter or clearing your search query.'
          }
        />
      ) : (
        <div className="space-y-4">
          {certificates.map((cert) => {
            const isBusy = processingId === cert._id;
            return (
              <div
                key={cert._id}
                className="card p-5 transition hover:border-slate-300/90"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-xs font-bold text-brand-700 ring-2 ring-white shadow-sm">
                      {cert.student?.avatar ? (
                        <img
                          src={getAssetUrl(cert.student.avatar)}
                          alt={cert.studentName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(cert.studentName)
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusBadgeVariant(cert.status)} className="capitalize">
                          {cert.status === 'pending'
                            ? 'Pending Confirmation'
                            : cert.status === 'approved'
                            ? 'Confirmed'
                            : 'Declined'}
                        </Badge>
                        {cert.status === 'approved' && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                            {cert.certificateId}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1.5 text-base font-bold text-slate-900">
                        {cert.studentName}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          ({cert.student?.email})
                        </span>
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                          <BookOpen className="h-3.5 w-3.5 text-brand-500" />
                          {cert.courseTitle}
                        </span>
                        <span>Instructor: {cert.trainerName}</span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Calendar className="h-3.5 w-3.5" />
                          Requested {formatDate(cert.requestedAt || cert.createdAt)}
                        </span>
                        {cert.approvedAt && (
                          <span className="text-emerald-700 font-medium">
                            Confirmed {formatDate(cert.approvedAt)}
                          </span>
                        )}
                      </div>

                      {cert.status === 'rejected' && cert.rejectionReason && (
                        <p className="mt-2 rounded-lg border border-rose-200/70 bg-rose-50/70 px-3 py-1.5 text-xs text-rose-700">
                          <strong>Decline reason:</strong> {cert.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 lg:justify-end">
                    {cert.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(cert)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {isBusy ? 'Confirming...' : 'Confirm Certificate'}
                      </button>
                    )}

                    {cert.status === 'pending' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setRejectModal(cert);
                          setRejectReason('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" /> Decline
                      </button>
                    )}

                    {cert.status === 'approved' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(cert.certificateId)}
                          className="btn-secondary py-2 px-3 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" /> PDF
                        </button>
                        <Link
                          to={`/verify-certificate/${cert.certificateId}`}
                          className="btn-secondary py-2 px-3 text-xs"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Verify
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Decline Modal */}
      <Modal
        isOpen={Boolean(rejectModal)}
        onClose={() => setRejectModal(null)}
        title={`Decline Certificate Request`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-sm text-slate-600">
            Declining certificate request for <strong>{rejectModal?.studentName}</strong> —{' '}
            <span className="font-semibold text-slate-800">{rejectModal?.courseTitle}</span>.
          </p>
          <div>
            <label className="label-text">Reason for Declining (visible to student) *</label>
            <textarea
              rows={4}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explain why this request cannot be confirmed yet (e.g., pending assignment verification)..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectModal(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={Boolean(processingId)} className="btn-danger">
              Decline Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

