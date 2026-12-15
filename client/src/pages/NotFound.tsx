
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem('user');
  const user = storedUser ? JSON.parse(storedUser) : null;

  const homePath =
    user?.role === 'admin'
      ? '/admin/overview'
      : user?.role === 'user'
      ? '/user/dashboard'
      : '/login';

  return (
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-600 px-5 py-12 text-white">

      <div className="w-full max-w-xl text-center">
{/* 
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
          <span className="h-2 w-2 rounded-full bg-violet-300" />
          AnalyticsPro
        </div> */}

        <h1 className="text-8xl font-extrabold tracking-tight text-violet-300 sm:text-9xl">
          404
        </h1>

        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          Oops! Page Not Found
        </h2>

        <p className="mt-3 text-sm leading-7 text-indigo-100 sm:text-base">
          Hey! You're on the wrong page.
          The page you're looking for doesn't exist
          or may have been moved.
        </p>

        <div className="my-5 flex justify-center">
          <img
            src="/images/oops-robot.gif"
            alt="AnalyticsPro robot mascot"
             className="w-72 max-w-full object-contain drop-shadow-2xl sm:w-80 md:w-96"
          />
        </div>

        <p className="mb-8 text-sm font-medium text-indigo-100">
          Don't worry! Let's get you back on track.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            to={homePath}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>

        </div>

      </div>
    </main>
  );
};

export default NotFound;
