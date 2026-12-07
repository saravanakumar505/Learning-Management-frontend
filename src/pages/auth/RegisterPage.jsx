import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { GraduationCap, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import SeoHead from '../../components/common/SeoHead';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Valid email is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
    applyAsTrainer: z.boolean().optional(),
    expertise: z.string().optional(),
    experienceYears: z.coerce.number().min(0).max(50).optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const [applyTrainer, setApplyTrainer] = useState(false);
  const { register: registerUser, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { applyAsTrainer: false, experienceYears: 0 },
  });

  const onSubmit = async (values) => {
    try {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        applyAsTrainer: applyTrainer,
        ...(applyTrainer
          ? {
            expertise: values.expertise || '',
            experienceYears: values.experienceYears || 0,
          }
          : {}),
      };
      const result = await registerUser(payload);
      toast.success('Account created! Welcome to LearnForge.');
      navigate(getDashboardPath(result.user.role), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-mesh-hero px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-70" />
      <SeoHead title="Create Account" description="Register as a student or apply as a trainer on LearnForge LMS." />
      <div className="relative w-full max-w-md animate-fade-up">
        <div className="card overflow-hidden p-7 sm:p-9 shadow-elevated">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-600 via-indigo-500 to-sky-500" />
          <div className="mb-7 text-center">
            <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-600/25">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Create your account</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Start learning with expert-led courses today
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label-text" htmlFor="name">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  placeholder="Aarav Sharma"
                  {...register('name')}
                  className="input-field pl-10"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="label-text" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="input-field pl-10"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    placeholder="Min 8 chars"
                    {...register('password')}
                    className="input-field pl-10"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label-text" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  {...register('confirmPassword')}
                  className="input-field"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={applyTrainer}
                  onChange={(e) => setApplyTrainer(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                Also apply to become a course trainer
              </label>

              {applyTrainer && (
                <div className="mt-3 space-y-3 border-t border-slate-200 pt-3">
                  <div>
                    <label className="label-text text-xs">Area of Expertise</label>
                    <input
                      type="text"
                      placeholder="e.g., Full-Stack React, Data Science"
                      {...register('expertise')}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text text-xs">Years of Experience</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      {...register('experienceYears')}
                      className="input-field"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-2.5"
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

