import { useState, type FormEvent } from 'react';
import {
  BarChart3,
  Mail,
  LockKeyhole,
  UserRound,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../../services/api';

const Signup = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      // Password confirmation
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      // Password length validation
      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }

      const response = await api.post('/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        company: formData.company.trim(),
        password: formData.password,
      });

      const { token, user } = response.data;

      // Only user accounts are allowed through public signup
      if (!token || !user || user.role !== 'user') {
        setError('Registration failed. Please try again.');
        return;
      }

      // Save authentication data
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect to user dashboard
      navigate('/user/dashboard', { replace: true });

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
          'Registration failed. Please try again.'
        );
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">

      {/* LEFT SIDE - BRAND SECTION */}

      <section className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-br from-indigo-950 via-indigo-800 to-violet-600 px-8 py-8 text-white sm:px-12 lg:px-14">

        {/* Decorative Background */}

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-violet-300/10 blur-3xl" />

        {/* Brand */}

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <BarChart3 size={25} />
          </div>

          <span className="text-xl font-bold tracking-wide">
            AnalyticsPro
          </span>
        </div>

        {/* Introduction */}

        <div className="relative z-10 mt-10 max-w-lg lg:mt-13">

          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-indigo-100 backdrop-blur-sm">
            <Sparkles size={15} />
            START YOUR JOURNEY
          </span>

          <h1 className="mt-6 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            Build smarter
            <br />
            decisions with
            <br />
            <span className="text-violet-300">
              your data.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-indigo-100 sm:text-base">
            Create your account and explore powerful analytics
            to track performance, understand your audience
            and grow your business.
          </p>

        </div>

        {/* Mascot */}

        <div className="relative flex min-h-75 flex-1 flex-col items-center justify-center py-8">

          <img
            src="/images/mascot.gif"
            alt="AnalyticsPro robot mascot"
            className="mt-2 w-3xl max-w-full object-contain drop-shadow-2xl sm:w-72 lg:w-2xl"
          />

          <p className="mt-3 text-center text-sm font-medium text-indigo-100">
            Your analytics journey starts here!
          </p>

          <span className="absolute left-[12%] top-[38%] animate-pulse text-3xl text-yellow-200">
            ✦
          </span>

          <span className="absolute right-[13%] bottom-[28%] animate-pulse text-2xl text-violet-200">
            ✧
          </span>

        </div>

      </section>


      {/* RIGHT SIDE - SIGNUP FORM */}

      <section className="flex min-h-screen items-center justify-center bg-linear-to-br from-white via-white to-indigo-50/70 px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Brand */}

          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <BarChart3 size={24} />
            </div>

            <span className="text-xl font-bold text-indigo-950">
              AnalyticsPro
            </span>
          </div>


          {/* Heading */}

          <div>

            <span className="text-xs font-bold tracking-[0.2em] text-indigo-600">
              CREATE ACCOUNT
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Get started today
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Create your account to access your analytics dashboard.
            </p>

          </div>


          {/* Signup Form */}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >

            {/* NAME */}

            <div className="space-y-2">

              <label
                htmlFor="name"
                className="block text-sm font-semibold text-gray-700"
              >
                Full name
              </label>

              <div className="flex h-13 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <UserRound size={19} className="shrink-0 text-gray-400" />

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  required
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

              </div>

            </div>


            {/* EMAIL */}

            <div className="space-y-2">

              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700"
              >
                Email address
              </label>

              <div className="flex h-13 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <Mail size={19} className="shrink-0 text-gray-400" />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  required
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

              </div>

            </div>


            {/* COMPANY */}

            <div className="space-y-2">

              <label
                htmlFor="company"
                className="block text-sm font-semibold text-gray-700"
              >
                Company name
                <span className="ml-1 font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <div className="flex h-13 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <Building2 size={19} className="shrink-0 text-gray-400" />

                <input
                  type="text"
                  id="company"
                  name="company"
                  placeholder="Enter your company name"
                  autoComplete="organization"
                  value={formData.company}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      company: e.target.value,
                    })
                  }
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div className="space-y-2">

              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="flex h-13 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <LockKeyhole size={19} className="shrink-0 text-gray-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value,
                    })
                  }
                  minLength={8}
                  required
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="shrink-0 text-gray-400 transition hover:text-indigo-600"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>

              </div>

            </div>


            {/* CONFIRM PASSWORD */}

            <div className="space-y-2">

              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-gray-700"
              >
                Confirm password
              </label>

              <div className="flex h-13 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <LockKeyhole size={19} className="shrink-0 text-gray-400" />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="shrink-0 text-gray-400 transition hover:text-indigo-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}


            {/* SIGNUP BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>


          {/* LOGIN LINK */}

          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-indigo-600 transition hover:text-indigo-800"
            >
              Sign in
            </Link>
          </p>


          {/* SECURITY */}

          <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-gray-500">

            <ShieldCheck size={18} className="shrink-0 text-indigo-500" />

            Your account and business data are protected.

          </div>

        </div>

      </section>

    </main>
  );
};

export default Signup;