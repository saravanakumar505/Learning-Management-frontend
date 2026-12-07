import SeoHead from '../../components/common/SeoHead';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title="Terms & Conditions" />
      <div className="card p-8 space-y-5">
        <h1 className="text-3xl font-extrabold text-slate-900">Terms & Conditions</h1>
        <p className="text-xs text-slate-500">Effective: {new Date().getFullYear()}</p>
        <p className="text-sm leading-relaxed text-slate-600">
          By accessing or using LearnForge LMS, you agree to comply with these terms of use,
          academic integrity standards, and role permissions.
        </p>
        <h2 className="text-lg font-bold text-slate-900">1. Account Responsibility</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Users must maintain accurate account information and keep login credentials
          confidential. Attempting to bypass access controls or share unauthorized accounts is
          strictly prohibited.
        </p>
        <h2 className="text-lg font-bold text-slate-900">2. Course Content & Certificates</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Trainers retain responsibility for the accuracy and originality of uploaded materials.
          Certificates are issued only upon meeting all verified lesson and quiz completion
          criteria.
        </p>
      </div>
    </div>
  );
}

