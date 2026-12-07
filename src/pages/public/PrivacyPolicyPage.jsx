import SeoHead from '../../components/common/SeoHead';

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title="Privacy Policy" />
      <div className="card p-8 space-y-5">
        <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last updated: {new Date().getFullYear()}</p>
        <p className="text-sm leading-relaxed text-slate-600">
          LearnForge respects your privacy and protects the personal information you share when
          registering, enrolling in courses, taking quizzes, and earning certificates.
        </p>
        <h2 className="text-lg font-bold text-slate-900">1. Data We Collect</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          We collect your account details (name, email, hashed password), course enrollments,
          lesson progress, quiz attempts, assignment submissions, and payment transaction IDs
          required to provide platform functionality.
        </p>
        <h2 className="text-lg font-bold text-slate-900">2. Security Controls</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Passwords are salted and hashed with bcrypt. Sessions use JWT tokens and secure
          HTTP-only refresh cookies. Certificate verification pages intentionally reveal only
          the recipient&apos;s name, course title, completion date, and certificate ID—never
          private contact details.
        </p>
        <h2 className="text-lg font-bold text-slate-900">3. Contact</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          For privacy or data deletion inquiries, contact support@learnforge.edu.
        </p>
      </div>
    </div>
  );
}

