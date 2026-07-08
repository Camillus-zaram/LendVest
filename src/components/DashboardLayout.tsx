import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import {
  LayoutDashboard, Banknote, Lock, Wallet, Receipt,
  TrendingUp, Building2, Bell, LogOut, Menu, X,
  ChevronRight, ShieldCheck, CreditCard
} from "lucide-react";

const customerNav = [
  { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
  { icon: Banknote, label: "My Loans", path: "/dashboard/loans" },
  { icon: Lock, label: "Investment", path: "/dashboard/investments" },
  { icon: Wallet, label: "Target Savings", path: "/dashboard/savings" },
  { icon: ShieldCheck, label: "KYC Upload", path: "/dashboard/kyc" },
  { icon: Receipt, label: "Bank Statement", path: "/dashboard/bank-statement" },
  { icon: Receipt, label: "Transactions", path: "/dashboard/transactions" },
  { icon: TrendingUp, label: "Credit Score", path: "/dashboard/credit-score" },
  { icon: CreditCard, label: "Payment Methods", path: "/dashboard/funding" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F6FCF8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 h-screen sticky top-0">
        <div className="p-6">
          <Link to="/" className="text-xl font-bold text-[#52B27E]">LendVest</Link>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {customerNav.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#52B27E] text-white"
                    : "text-gray-600 hover:bg-gray-50 hover:text-[#52B27E]"
                }`}
              >
                <item.icon className="w-4.5 h-4.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-red-500 transition-all w-full"
          >
            <LogOut className="w-4.5 h-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 h-14">
          <Link to="/" className="text-lg font-bold text-[#52B27E]">LendVest</Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileOpen && (
          <div className="bg-white border-t border-gray-100 px-4 py-4 space-y-1 max-h-[70vh] overflow-auto">
            {customerNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive ? "bg-[#52B27E] text-white" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <item.icon className="w-4.5 h-4.5" />
                  {item.label}
                </Link>
              );
            })}
            <button onClick={() => { logout(); setMobileOpen(false); }} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 w-full">
              <LogOut className="w-4.5 h-4.5" /> Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:p-8 pt-20 lg:pt-8 px-4 pb-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-[#2D2D2D]">
              {customerNav.find((n) => n.path === location.pathname)?.label || "Dashboard"}
            </h1>
            <p className="text-sm text-gray-500">Welcome back, {user.fullName || "User"}</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-500 hover:text-[#52B27E] transition-colors relative">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-[#52B27E] flex items-center justify-center text-white font-semibold text-sm">
              {(user.fullName || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}
