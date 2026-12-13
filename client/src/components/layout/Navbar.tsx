
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Sun,
  Moon,
  ChevronDown,
  Settings,
  LogOut,
  UserRound,
  LoaderCircle,
  X,
  Users,
  CreditCard,
  Receipt,
  Menu
} from "lucide-react";

import api from "../../services/api";

interface StoredUser {
  name?: string;
  email?: string;
  role?: "admin" | "user";
}

interface SearchResult {
  type: "User" | "Subscription" | "Transaction";
  title: string;
  subtitle: string;
  path: string;
}

interface NavbarProps {
  onMenuClick: () => void;
}

const getStoredUser = (): StoredUser => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : {};
  } catch {
    return {};
  }
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

const Navbar = ({ onMenuClick }: NavbarProps) => {
  const navigate = useNavigate();

  const [user] = useState<StoredUser>(getStoredUser);
  const [profileOpen, setProfileOpen] = useState(false);

  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("theme") === "dark" ? "dark" : "light"
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState("");

  const isAdmin = user.role === "admin";
  const settingsPath = isAdmin
    ? "/admin/settings"
    : "/user/settings";

  // Apply theme.
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    localStorage.setItem("theme", theme);
  }, [theme]);

  // Global search with debounce.
  useEffect(() => {
    const query = searchTerm.trim();
    let isActive = true;

    if (query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await api.get("/search", {
          params: { q: query },
        });

        if (isActive) {
          setSearchResults(response.data.results || []);
        }
      } catch (error) {
        if (isActive) {
          setSearchResults([]);
          setSearchError("Unable to search. Please try again.");
        }
      } finally {
        if (isActive) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      isActive = false;
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const handleResultClick = (path: string) => {
    setSearchOpen(false);
    setSearchTerm("");
    setSearchResults([]);
    navigate(path);
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case "User":
        return <Users size={18} />;
      case "Subscription":
        return <CreditCard size={18} />;
      case "Transaction":
        return <Receipt size={18} />;
      default:
        return <Search size={18} />;
    }
  };

  return (
    <header className="relative z-30 flex h-20 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 transition-colors dark:border-gray-700 dark:bg-gray-900 sm:px-8">
     <button
  type="button"
  onClick={onMenuClick}
  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 md:hidden"
  aria-label="Open sidebar"
>
  <Menu size={22} />
</button>
      {/* Global Search */}
      <div className="relative w-full max-w-md">
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 dark:border-gray-700 dark:bg-gray-800 dark:focus-within:ring-indigo-900">
          {searchLoading ? (
            <LoaderCircle
              size={19}
              className="shrink-0 animate-spin text-indigo-500"
            />
          ) : (
            <Search
              size={19}
              className="shrink-0 text-gray-400"
            />
          )}

          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearchOpen(false);
              }

              if (
                e.key === "Enter" &&
                searchResults.length > 0
              ) {
                handleResultClick(searchResults[0].path);
              }
            }}
            placeholder={
              isAdmin
                ? "Search users, subscriptions, transactions..."
                : "Search your subscriptions, transactions..."
            }
            className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400 dark:text-white"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSearchResults([]);
                setSearchOpen(true);
              }}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {searchOpen && searchTerm.trim().length >= 2 && (
          <div className="absolute left-0 top-14 z-50 max-h-96 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white py-2 shadow-xl dark:border-gray-700 dark:bg-gray-800">

            <div className="border-b border-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:border-gray-700">
              Search Results
            </div>

            {searchLoading && (
              <p className="px-4 py-5 text-center text-sm text-gray-500">
                Searching...
              </p>
            )}

            {!searchLoading && searchError && (
              <p className="px-4 py-5 text-center text-sm text-red-500">
                {searchError}
              </p>
            )}

            {!searchLoading &&
              !searchError &&
              searchResults.length === 0 && (
                <p className="px-4 py-5 text-center text-sm text-gray-500 dark:text-gray-400">
                  No results found for "{searchTerm}"
                </p>
              )}

            {!searchLoading &&
              searchResults.map((result, index) => (
                <button
                  key={`${result.type}-${index}`}
                  type="button"
                  onClick={() => handleResultClick(result.path)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    {getResultIcon(result.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800 dark:text-white">
                      {result.title}
                    </p>

                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {result.subtitle}
                    </p>
                  </div>

                  <span className="shrink-0 text-[10px] font-medium text-gray-400">
                    {result.type}
                  </span>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={() =>
            setTheme((prev) =>
              prev === "light" ? "dark" : "light"
            )
          }
          aria-label="Toggle theme"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-yellow-400 dark:hover:bg-gray-700"
        >
          {theme === "light" ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}
        </button>

        {/* Profile Dropdown */}
        <div className="relative border-l border-gray-200 pl-3 dark:border-gray-700 sm:pl-5">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100 dark:hover:bg-gray-800 sm:gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {getInitials(user.name || "User")}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-gray-800 dark:text-white">
                {user.name || "Account"}
              </p>

              <p className="text-xs capitalize text-gray-500 dark:text-gray-400">
                {user.role || "User"}
              </p>
            </div>

            <ChevronDown
              size={16}
              className="text-gray-500 dark:text-gray-400"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl dark:border-gray-700 dark:bg-gray-800">

              <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                <p className="truncate text-sm font-semibold text-gray-800 dark:text-white">
                  {user.name || "Account"}
                </p>

                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {user.email || ""}
                </p>
              </div>

              <Link
                to={settingsPath}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <UserRound size={17} />
                My Profile
              </Link>

              <Link
                to={settingsPath}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <Settings size={17} />
                Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50 dark:border-gray-700 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
