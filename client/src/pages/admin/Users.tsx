
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Search,
  UsersRound,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  Building2,
} from 'lucide-react';

import api from '../../services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  company?: string;
  createdAt: string;
}

interface Pagination {
  totalUsers: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface UsersResponse {
  success: boolean;
  users: User[];
  pagination: Pagination;
}

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState<Pagination>({
    totalUsers: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search: wait 400ms after typing stops
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch users when filters, page or debounced search changes
  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get<UsersResponse>('/users', {
          params: {
            search: debouncedSearch,
            role: role || undefined,
            page,
            limit: 10,
          },
        });

        if (!cancelled) {
          setUsers(response.data.users);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          if (axios.isAxiosError(error)) {
            setError(
              error.response?.data?.message ||
                'Failed to fetch users. Please try again.'
            );
          } else {
            setError('Something went wrong.');
          }

          setUsers([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, role, page, refreshKey]);

  // Search Handler
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // Role Filter Handler
  const handleRoleChange = (value: string) => {
    setRole(value);
    setPage(1);
  };

  // Refresh Handler
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Date Formatter
  const formatDate = (date: string) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-300">
            Users Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor all registered users.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* TOTAL USERS CARD */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <UsersRound size={24} />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-100">
              Total Users
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              {loading && pagination.totalUsers === 0
                ? '...'
                : pagination.totalUsers}
            </h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row dark:bg-gray-800 border-none">

        {/* SEARCH */}
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute top-1/2 left-3 -translate-y-1/2 dark:text-white"
          />

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-4 pl-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:bg-gray-700 dark:border-none dark:text-white"
          />
        </div>

        {/* ROLE FILTER */}
        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="h-11 rounded-lg border border-gray-200 bg-white px-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:bg-gray-700 dark:border-none dark:text-white"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-800 dark:text-white">
              All Users
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Showing {users.length} of {pagination.totalUsers} users
            </p>
          </div>

          {loading && users.length > 0 && (
            <span className="text-xs font-medium text-indigo-600">
              Updating...
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-187.5 text-left">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  User
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Email
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Company
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Role
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Joined Date
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">

              {/* INITIAL LOADING */}
              {loading && users.length === 0 && !error && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    Loading users...
                  </td>
                </tr>
              )}

              {/* ERROR */}
              {!loading && error && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <p className="text-sm text-red-600">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              )}

              {/* EMPTY STATE */}
              {!loading && !error && users.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    No users found.
                  </td>
                </tr>
              )}

              {/* USER DATA */}
              {!error &&
                users.map((user) => (
                  <tr
                    key={user._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    {/* NAME */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold uppercase text-indigo-700">
                          {user.name.charAt(0)}
                        </div>

                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    {/* EMAIL */}
                    <td className="px-6 py-4 dark:text-white">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Mail size={15} className="text-gray-400" />
                        {user.email}
                      </div>
                    </td>

                    {/* COMPANY */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Building2 size={15} className="text-gray-400" />
                        {user.company || 'N/A'}
                      </div>
                    </td>

                    {/* ROLE */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          user.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {user.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>

                    {/* JOINED DATE */}
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION - Keep layout stable during search */}
        {!error && (
          <div className="flex flex-col justify-between gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Page {pagination.totalPages === 0 ? 0 : page} of{' '}
              {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage || loading}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-50"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-50"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Users;
