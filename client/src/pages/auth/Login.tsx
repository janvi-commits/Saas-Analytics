
import { useState, type FormEvent } from 'react';

import {
  BarChart3,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import api from '../../services/api';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const navigate = useNavigate();

const [loading, setLoading] = useState(false);
const [error, setError] = useState('');


const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  try {
    setLoading(true);
    setError('');

    const response = await api.post('/auth/login', {
      email: formData.email,
      password: formData.password,
    });

    const { token, user } = response.data;

    // Save authentication data
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    // Redirect to admin dashboard
    if (user.role === 'admin') {
  navigate('/admin/overview', { replace: true });
} else if (user.role === 'user') {
  navigate('/user/dashboard', { replace: true });
} else {
  setError('Invalid user role.');
}

  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      setError(
        error.response?.data?.message || 'Login failed. Please try again.'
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


{/* LEFT SIDE - MASCOT SECTION */}

<section className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-br from-indigo-950 via-indigo-800 to-violet-600 px-8 py-8 text-white sm:px-12 lg:px-14">

  {/* Decorative Background Circles */}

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

  {/* INTRODUCTION + MASCOT */}

  <div className="relative z-8 md:mt-10 flex flex-1 flex-col justify-center lg:mt-13">

    <div className="flex flex-col items-center gap-5 min-[640px]:max-[1023px]:flex-row min-[640px]:max-[1023px]:items-center min-[640px]:max-[1023px]:gap-3">

      {/* INTRODUCTION */}

      <div className="w-full max-w-lg min-[640px]:max-[1023px]:flex-1">

        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-indigo-100 backdrop-blur-sm">
          <Sparkles size={15} />
          YOUR BUSINESS, SIMPLIFIED
        </span>

        <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl lg:mt-6 lg:text-5xl">
          Make smarter
          <br />
          decisions with
          <br />
          <span className="text-violet-300">
            your data.
          </span>
        </h1>

        <p className="mt-4 max-w-md text-sm leading-7 text-indigo-100 sm:text-base">
          Track performance, understand your audience
          and grow your business with powerful analytics.
        </p>

      </div>

      {/* ROBOT MASCOT */}

      <div className="relative flex w-full flex-col items-center justify-center py-4 min-[640px]:max-[1023px]:w-[42%] min-[640px]:max-[1023px]:shrink-0 min-[640px]:max-[1023px]:py-0">

        <img
          src="/images/mascot.gif"
          alt="Cheerful AnalyticsPro robot mascot"
          className="w-84 max-w-full object-contain drop-shadow-2xl sm:w-92 min-[640px]:max-[1023px]:w-full min-[640px]:max-[1023px]:max-w-90 lg:w-2xl"
        />

        <p className="mt-2 text-center text-xs font-medium text-indigo-100 sm:text-sm">
          Your data is ready. Let's get started!
        </p>

        {/* Decorative Sparkles */}

        <span className="absolute left-[8%] top-[15%] text-3xl text-yellow-200 animate-pulse">
          ✦
        </span>

        <span className="absolute right-[8%] bottom-[20%] text-2xl text-violet-200 animate-pulse">
          ✧
        </span>

      </div>

    </div>

  </div>

</section>



      {/* RIGHT SIDE - LOGIN FORM */}

      <section className="flex min-h-screen items-center justify-center bg-line-to-br from-white via-white to-indigo-50/70 px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Brand */}

          <div className="mb-12 flex items-center gap-3 lg:hidden">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <BarChart3 size={24} />
            </div>

            <span className="text-xl font-bold text-indigo-950">
              AnalyticsPro
            </span>

          </div>


          {/* Form Heading */}

          <div>

            <span className="text-xs font-bold tracking-[0.2em] text-indigo-600">
              WELCOME BACK
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your details to access your dashboard.
            </p>

          </div>



{/* DEMO ADMIN CREDENTIALS */}

<div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">

  <div className="mb-3 flex items-center gap-2">
    <ShieldCheck size={19} className="text-indigo-600" />

    <h3 className="text-sm font-bold text-indigo-950">
      Demo Admin Login
    </h3>
  </div>

  <p className="mb-3 text-xs leading-5 text-gray-600">
    Want to explore the Admin Dashboard? Use these credentials to log in as Admin.
  </p>

  <div className="space-y-3 mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

    <div>
      <p className="mb-1 text-xs font-semibold text-gray-500">
        Email Address
      </p>

      <p className="rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm font-medium text-gray-800">
        admin@example.com
      </p>
    </div>

    <div>
      <p className="mb-1 text-xs font-semibold text-gray-500">
        Password
      </p>

      <p className="rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm font-medium text-gray-800">
        companyadmin123!
      </p>
    </div>

  </div>

  <p className="text-[11px] text-indigo-700">
    Demo access is provided for project evaluation.
  </p>

</div>


          {/* Login Form */}

          <form
            onSubmit={handleSubmit}
            className="mt-9 space-y-6"
          >

            {/* EMAIL FIELD */}

            <div className="space-y-2">

              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700"
              >
                Email address
              </label>

              <div className="flex h-14 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 ">

                <Mail
                  size={19}
                  className="shrink-0 text-gray-400"
                />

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


            {/* PASSWORD FIELD */}

            <div className="space-y-2">

              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="flex h-14 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <LockKeyhole
                  size={19}
                  className="shrink-0 text-gray-400"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value,
                    })
                  }
                  required
                  className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  className="shrink-0 text-gray-400 transition hover:text-indigo-600"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>


            {/* REMEMBER ME + FORGOT PASSWORD */}

            <div className="flex flex-wrap items-center justify-between gap-3">

              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-indigo-600"
                />

                Remember me

              </label>

             <Link
  to="/forgot-password"
  className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
>
  Forgot password?
</Link>

            </div>


            {/* SIGN IN BUTTON */}
          {error && (
  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
    {error}
  </p>
)}
          <button type="submit"
            disabled={loading}
            className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          
            {!loading && <ArrowRight size={19} />}
          </button>

          </form>


          {/* SECURITY DIVIDER */}

          <div className="mt-10 flex items-center gap-4">

            <span className="h-px flex-1 bg-gray-200" />

            <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400">
              SECURE LOGIN
            </p>

            <span className="h-px flex-1 bg-gray-200" />

          </div>


          {/* SECURITY MESSAGE */}

          <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs text-gray-500">

            <ShieldCheck
              size={18}
              className="shrink-0 text-indigo-500"
            />

            Your account and business data are protected.

          </div>


          {/* BOTTOM TEXT */}

<p className="mt-8 text-center text-sm text-gray-500">
  Don't have an account?{' '}
  <Link
    to="/signup"
    className="font-bold text-indigo-600 transition hover:text-indigo-800"
  >
    Create account
  </Link>
</p>
        </div>

      </section>

    </main>
  );
};

export default Login;
