import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-[#0B1120] text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 shadow-lg shadow-brand-600/25">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">LearnForge</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              A modern online learning platform empowering students, trainers, and academic
              institutions with structured courses, interactive assessments, and admin-verified
              certificates.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/courses" className="text-slate-400 hover:text-white transition">
                  Browse Courses
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/verify-certificate" className="text-slate-400 hover:text-white transition">
                  Certificate Verification
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 hover:text-white transition">
                  Become a Trainer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
              Legal &amp; Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white transition">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-slate-400 hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-400 hover:text-white transition">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
              Contact Info
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>support@learnforge.edu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>+91 (80) 4123-9800</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>Outer Ring Road, Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} LearnForge LMS. All rights reserved.</p>
          <p>Enterprise MERN Learning Platform &bull; Verified Academic Credentials</p>
        </div>
      </div>
    </footer>
  );
}
