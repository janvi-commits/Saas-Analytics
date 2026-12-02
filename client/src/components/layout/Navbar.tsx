
import {
  Search,
  Bell,
  Sun,
//   Moon,
  ChevronDown,
} from 'lucide-react'

const Navbar = () => {
  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">

      {/* Page Title */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Dashboard Overview
        </h2>
        <p className="text-sm text-gray-500">
          Welcome back! Here's what's happening today.
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
          <Search size={18} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Theme Toggle - temporary UI */}
        <button
          type="button"
          aria-label="Toggle theme"
          className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-100"
        >
          <Sun size={19} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-100"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Profile */}
        <div className="flex cursor-pointer items-center gap-3 border-l border-gray-200 pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
            JD
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              Admin User
            </p>
            <p className="text-xs text-gray-500">
              Administrator
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-500" />
        </div>

      </div>
    </header>
  )
}

export default Navbar
