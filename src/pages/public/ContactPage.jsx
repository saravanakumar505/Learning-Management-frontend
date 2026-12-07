import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import SeoHead from '../../components/common/SeoHead';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      const res = await api.post('/contact', values);
      toast.success(res.data.message || 'Message sent successfully!');
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to send message'));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title="Contact Us" description="Reach out to LearnForge LMS support and partnerships team." />

      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Get In Touch
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Contact LearnForge</h1>
        <p className="mt-2 text-sm text-slate-600">
          Have a question about enrollment, trainer onboarding, or institutional licensing? Send
          us a message.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            { icon: Mail, label: 'Email Support', value: 'support@learnforge.edu' },
            { icon: Phone, label: 'Phone', value: '+91 (80) 4123-9800' },
            { icon: MapPin, label: 'Campus Office', value: 'Outer Ring Road, Bengaluru, India' },
            { icon: Clock, label: 'Support Hours', value: 'Mon – Sat, 9:00 AM – 7:00 PM IST' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="card flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card p-6 sm:p-8 lg:col-span-7">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text" htmlFor="c-name">
                  Full Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  placeholder="Your name"
                  {...register('name')}
                  className="input-field"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="label-text" htmlFor="c-email">
                  Email Address
                </label>
                <input
                  id="c-email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="input-field"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="c-subject">
                Subject
              </label>
              <input
                id="c-subject"
                type="text"
                placeholder="How can we help?"
                {...register('subject')}
                className="input-field"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-rose-600">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="label-text" htmlFor="c-message">
                Message
              </label>
              <textarea
                id="c-message"
                rows={5}
                placeholder="Tell us more about your inquiry..."
                {...register('message')}
                className="input-field"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto px-6">
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

