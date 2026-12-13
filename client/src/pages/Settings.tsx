import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import {
  User,
  Mail,
  Building2,
  ShieldCheck,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  type UserProfile,
} from "../services/profileService";


const Settings = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyProfile();

      setProfile(response.user);
      setName(response.user.name);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (fullName: string) => {
    return fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const handleProfileUpdate = async (e:SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSavingProfile(true);
      setError("");
      setSuccess("");

      const response = await updateMyProfile(name);

      setProfile(response.user);
      setName(response.user.name);
      setSuccess("Profile updated successfully.");

      // Keep the locally stored user name in sync.
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...parsedUser,
            name: response.user.name,
          })
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e:SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await changeMyPassword(
        currentPassword,
        newPassword
      );

      setSuccess(response.message || "Password changed successfully.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-600 dark:bg-slate-700 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20";

  const readOnlyClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-gray-300";

  const PasswordInput = ({
    label,
    value,
    onChange,
    visible,
    toggleVisibility,
    placeholder,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    toggleVisibility: () => void;
    placeholder: string;
  }) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pr-12`}
          required
        />

        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
        {error || "Profile could not be loaded."}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account information and security.
        </p>
      </div>

      {/* Feedback */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Profile Card */}
     <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-gray-100 px-6 py-5 dark:border-none">
          <h2 className="font-semibold text-gray-900  dark:text-gray-100">
            Profile Information
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Your basic account details.
          </p>
        </div>

        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-bold text-indigo-700 ">
            {getInitials(profile.name)}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {profile.name}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {profile.role === "admin" ? "Administrator" : "User Account"}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-5 px-6 pb-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 ">
                <User size={16} />
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className={inputClass} dark:bg-gray-600
                required
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <Mail size={16} />
                Email Address
              </label>

              <input
                type="email"
                value={profile.email}
                readOnly
                className={readOnlyClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <Building2 size={16} />
                Company
              </label>

              <input
                type="text"
                value={profile.company || "Not specified"}
                readOnly
                className={readOnlyClass}
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <ShieldCheck size={16} />
                Account Role
              </label>

              <input
                type="text"
                value={profile.role === "admin" ? "Admin" : "User"}
                readOnly
                className={readOnlyClass}
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={savingProfile || name.trim() === profile.name}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Password Card */}
      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:bg-gray-800 dark:text-gray-300 dark:border-none">
        <div className="border-b border-gray-100 px-6 py-5 dark:border-none">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <LockKeyhole size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-300">
                Change Password
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Keep your account secure with a strong password.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5 p-6">
          <div className="grid gap-5 md:grid-cols-2">
            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              visible={showCurrentPassword}
              toggleVisibility={() =>
                setShowCurrentPassword((prev) => !prev)
              }
              placeholder="Enter current password"
            />

            <div className="hidden md:block" />

            <PasswordInput
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              visible={showNewPassword}
              toggleVisibility={() =>
                setShowNewPassword((prev) => !prev)
              }
              placeholder="Enter new password"
            />

            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              visible={showConfirmPassword}
              toggleVisibility={() =>
                setShowConfirmPassword((prev) => !prev)
              }
              placeholder="Confirm new password"
            />
          </div>

          <p className="text-xs text-gray-400">
            Password must contain at least 8 characters.
          </p>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={
                changingPassword ||
                !currentPassword ||
                !newPassword ||
                !confirmPassword
              }
              className="flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={17} />
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Settings;