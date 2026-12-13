
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Wallet,
  CreditCard,
  Activity,
  Receipt,
  Settings,
  BarChart3,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { title: "Overview", path: "/admin/overview", icon: LayoutDashboard },
  { title: "Users", path: "/admin/users", icon: Users },
  { title: "Revenue", path: "/admin/revenue", icon: Wallet },
  { title: "Subscriptions", path: "/admin/subscriptions", icon: CreditCard },
  // { title: "Usage", path: "/admin/usage", icon: Activity },
  { title: "Transactions", path: "/admin/transaction", icon: Receipt },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
      isActive
        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
        : "text-gray-400 hover:bg-gray-800 hover:text-white"
    }`;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-[#111827] px-5 py-6 text-white transition-transform duration-300 ease-in-out md:relative md:z-20 md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <div className="mb-10 flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
            <BarChart3 size={23} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide">SaaSly</h1>
            <p className="text-xs text-gray-400">Analytics Platform</p>
          </div>
        </div>

        {/* <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white md:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button> */}
      </div>

      {/* Navigation */}
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
        Main Menu
      </p>

      <nav className="flex flex-1 flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={linkClass}
            >
              <Icon size={19} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="border-t border-gray-700 pt-5">
        <NavLink
          to="/admin/settings"
          onClick={onClose}
          className={linkClass}
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <p className="mt-5 px-2 text-xs text-gray-500">
          © 2026 SaaSly
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
