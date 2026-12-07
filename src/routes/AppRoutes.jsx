import { Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Heart,
  ClipboardList,
  HelpCircle,
  Award,
  TrendingUp,
  Bell,
  User,
  Settings,
  PlusCircle,
  Users,
  MessageSquare,
  IndianRupee,
  ShieldCheck,
  FolderKanban,
  Receipt,
  BarChart3,
  UserCheck,
  CheckSquare,
} from 'lucide-react';

import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public Pages
import HomePage from '../pages/public/HomePage';
import CoursesPage from '../pages/public/CoursesPage';
import CourseDetailPage from '../pages/public/CourseDetailPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import CertificateVerifyPage from '../pages/public/CertificateVerifyPage';
import PrivacyPolicyPage from '../pages/public/PrivacyPolicyPage';
import TermsPage from '../pages/public/TermsPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';

// Common Dashboard Pages
import ProfilePage from '../pages/common/ProfilePage';
import SettingsPage from '../pages/common/SettingsPage';
import NotificationsPage from '../pages/common/NotificationsPage';

// Student Pages
import StudentOverviewPage from '../pages/student/StudentOverviewPage';
import StudentCoursesPage from '../pages/student/StudentCoursesPage';
import StudentWishlistPage from '../pages/student/StudentWishlistPage';
import StudentAssignmentsPage from '../pages/student/StudentAssignmentsPage';
import StudentQuizzesPage from '../pages/student/StudentQuizzesPage';
import QuizAttemptPage from '../pages/student/QuizAttemptPage';
import StudentCertificatesPage from '../pages/student/StudentCertificatesPage';
import StudentProgressPage from '../pages/student/StudentProgressPage';
import CoursePlayerPage from '../pages/student/CoursePlayerPage';

// Trainer Pages
import TrainerOverviewPage from '../pages/trainer/TrainerOverviewPage';
import TrainerCoursesPage from '../pages/trainer/TrainerCoursesPage';
import CreateEditCoursePage from '../pages/trainer/CreateEditCoursePage';
import CourseBuilderPage from '../pages/trainer/CourseBuilderPage';
import TrainerStudentsPage from '../pages/trainer/TrainerStudentsPage';
import TrainerAssignmentsPage from '../pages/trainer/TrainerAssignmentsPage';
import TrainerQuizzesPage from '../pages/trainer/TrainerQuizzesPage';
import TrainerReviewsPage from '../pages/trainer/TrainerReviewsPage';
import TrainerEarningsPage from '../pages/trainer/TrainerEarningsPage';

// Admin Pages
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminCoursesPage from '../pages/admin/AdminCoursesPage';
import AdminCertificatesPage from '../pages/admin/AdminCertificatesPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminEnrollmentsPaymentsPage from '../pages/admin/AdminEnrollmentsPaymentsPage';
import AdminReviewsReportsPage from '../pages/admin/AdminReviewsReportsPage';
import AdminNotificationsSettingsPage from '../pages/admin/AdminNotificationsSettingsPage';

const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/courses', label: 'Browse Courses', icon: Compass },
  { to: '/student/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/student/assignments', label: 'My Assignments', icon: ClipboardList },
  { to: '/student/quizzes', label: 'My Quizzes', icon: HelpCircle },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
  { to: '/student/progress', label: 'Learning Progress', icon: TrendingUp },
  { to: '/student/notifications', label: 'Notifications', icon: Bell },
  { to: '/student/profile', label: 'Profile', icon: User },
  { to: '/student/settings', label: 'Settings', icon: Settings },
];

const TRAINER_NAV = [
  { to: '/trainer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/trainer/courses', label: 'My Courses', icon: BookOpen },
  { to: '/trainer/courses/new', label: 'Create Course', icon: PlusCircle },
  { to: '/trainer/students', label: 'Students', icon: Users },
  { to: '/trainer/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/trainer/quizzes', label: 'Quizzes', icon: HelpCircle },
  { to: '/trainer/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/trainer/earnings', label: 'Earnings', icon: IndianRupee },
  { to: '/trainer/profile', label: 'Profile', icon: User },
  { to: '/trainer/settings', label: 'Settings', icon: Settings },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'All Users', icon: Users },
  { to: '/admin/students', label: 'Students', icon: User },
  { to: '/admin/trainers', label: 'Trainers & Apps', icon: UserCheck },
  { to: '/admin/courses', label: 'All Courses', icon: BookOpen },
  { to: '/admin/approvals', label: 'Course Approvals', icon: CheckSquare },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/enrollments', label: 'Enrollments', icon: ShieldCheck },
  { to: '/admin/payments', label: 'Payments', icon: Receipt },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/notifications', label: 'Broadcasts', icon: Bell },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
];

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/verify-certificate" element={<CertificateVerifyPage />} />
        <Route path="/verify-certificate/:certificateId" element={<CertificateVerifyPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
      </Route>

      {/* Course Learning Interface */}
      <Route
        path="/learn/:courseId"
        element={
          <ProtectedRoute>
            <CoursePlayerPage />
          </ProtectedRoute>
        }
      />

      {/* Student Dashboard */}
      <Route
        path="/student"
        element={
          <ProtectedRoute roles={['student', 'trainer', 'admin']}>
            <DashboardLayout title="Student Portal" navItems={STUDENT_NAV} />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentOverviewPage />} />
        <Route path="courses" element={<StudentCoursesPage />} />
        <Route path="wishlist" element={<StudentWishlistPage />} />
        <Route path="assignments" element={<StudentAssignmentsPage />} />
        <Route path="quizzes" element={<StudentQuizzesPage />} />
        <Route path="quizzes/:quizId" element={<QuizAttemptPage />} />
        <Route path="certificates" element={<StudentCertificatesPage />} />
        <Route path="progress" element={<StudentProgressPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Trainer Dashboard */}
      <Route
        path="/trainer"
        element={
          <ProtectedRoute roles={['trainer', 'admin']}>
            <DashboardLayout title="Trainer Studio" navItems={TRAINER_NAV} />
          </ProtectedRoute>
        }
      >
        <Route index element={<TrainerOverviewPage />} />
        <Route path="courses" element={<TrainerCoursesPage />} />
        <Route path="courses/new" element={<CreateEditCoursePage />} />
        <Route path="courses/:id/edit" element={<CreateEditCoursePage />} />
        <Route path="courses/:id/builder" element={<CourseBuilderPage />} />
        <Route path="students" element={<TrainerStudentsPage />} />
        <Route path="assignments" element={<TrainerAssignmentsPage />} />
        <Route path="quizzes" element={<TrainerQuizzesPage />} />
        <Route path="reviews" element={<TrainerReviewsPage />} />
        <Route path="earnings" element={<TrainerEarningsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <DashboardLayout title="Admin Console" navItems={ADMIN_NAV} />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="users" element={<AdminUsersPage defaultRole="all" />} />
        <Route path="students" element={<AdminUsersPage defaultRole="student" />} />
        <Route path="trainers" element={<AdminUsersPage defaultRole="trainer" />} />
        <Route path="trainer-applications" element={<AdminUsersPage trainerAppsOnly />} />
        <Route path="courses" element={<AdminCoursesPage defaultStatus="all" />} />
        <Route path="approvals" element={<AdminCoursesPage defaultStatus="pending" />} />
        <Route path="certificates" element={<AdminCertificatesPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="enrollments" element={<AdminEnrollmentsPaymentsPage mode="enrollments" />} />
        <Route path="payments" element={<AdminEnrollmentsPaymentsPage mode="payments" />} />
        <Route path="reviews" element={<AdminReviewsReportsPage mode="reviews" />} />
        <Route path="reports" element={<AdminReviewsReportsPage mode="reports" />} />
        <Route path="notifications" element={<AdminNotificationsSettingsPage mode="notifications" />} />
        <Route path="settings" element={<AdminNotificationsSettingsPage mode="settings" />} />
      </Route>

      {/* 404 Catch-All */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

