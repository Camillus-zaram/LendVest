import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Banknote, Lock, Wallet, TrendingUp, ArrowRight, Clock, AlertCircle } from "lucide-react";

function StatCard({ icon: Icon, label, value, color, onClick }: { icon: React.ElementType; label: string; value: string; color: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="bg-white rounded-2xl p-6 card-lendvest border-0 text-left w-full">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-2xl font-bold text-[#2D2D2D] mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = trpc.dashboard.getCustomerDashboard.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-[#52B27E] border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const quickStats = [
    { icon: Banknote, label: "Active Loans", value: data?.activeLoansCount?.toString() || "0", color: "bg-[#52B27E]", path: "/dashboard/loans" },
    { icon: Lock, label: "Invested", value: `₦${(data?.totalInvested || 0).toLocaleString()}`, color: "bg-[#3D8F62]", path: "/dashboard/investments" },
    { icon: Wallet, label: "Savings Balance", value: `₦${(data?.savingsBalance || 0).toLocaleString()}`, color: "bg-[#2D7A5C]", path: "/dashboard/savings" },
    { icon: TrendingUp, label: "Credit Score", value: (data?.creditScore || 0).toString(), color: "bg-[#1B5E45]", path: "/dashboard/credit-score" },
  ];

  return (
    <DashboardLayout>
      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quickStats.map((stat) => (
          <StatCard key={stat.label} {...stat} onClick={() => navigate(stat.path)} />
        ))}
      </div>

      {/* Quick Stats Row */}
      {data?.quickStats && (
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {data.quickStats.nextPaymentDue && (
            <div className="bg-white rounded-2xl p-5 card-lendvest border-0 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Next Payment Due</div>
                <div className="text-sm font-semibold text-[#2D2D2D]">{new Date(data.quickStats.nextPaymentDue).toLocaleDateString()}</div>
              </div>
            </div>
          )}
          {data.quickStats.investmentMaturity && (
            <div className="bg-white rounded-2xl p-5 card-lendvest border-0 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Investment Maturity</div>
                <div className="text-sm font-semibold text-[#2D2D2D]">{new Date(data.quickStats.investmentMaturity).toLocaleDateString()}</div>
              </div>
            </div>
          )}
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#F6FCF8] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#52B27E]" />
            </div>
            <div>
              <div className="text-xs text-gray-500">Today's Interest</div>
              <div className="text-sm font-semibold text-[#52B27E]">+₦{data.quickStats.savingsInterestToday.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl p-6 card-lendvest border-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-[#2D2D2D]">Recent Activity</h2>
          <button onClick={() => navigate("/dashboard/transactions")} className="text-sm text-[#52B27E] font-medium flex items-center gap-1 hover:underline">
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {data?.recentActivity && data.recentActivity.length > 0 ? (
          <div className="space-y-3">
            {data.recentActivity.map((tx: { id: number; type: string; amount: string; description: string; createdAt: Date; status: string }) => (
              <div key={tx.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    tx.type.includes("DEPOSIT") || tx.type.includes("DISBURSEMENT") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                  }`}>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#2D2D2D]">{tx.description}</div>
                    <div className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className={`text-sm font-semibold ${
                  tx.type.includes("DEPOSIT") || tx.type.includes("DISBURSEMENT") || tx.type.includes("INTEREST")
                    ? "text-green-600" : "text-red-600"
                }`}>
                  {tx.type.includes("DEPOSIT") || tx.type.includes("DISBURSEMENT") || tx.type.includes("INTEREST") ? "+" : "-"}₦{Number(tx.amount).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No recent activity</p>
            <p className="text-xs mt-1">Your transactions will appear here</p>
          </div>
        )}
      </div>

      {/* Loan Eligibility Banner */}
      {data?.quickStats?.loanEligibility && (
        <div className="mt-6 bg-gradient-to-r from-[#52B27E] to-[#3D8F62] rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">You're eligible for a loan!</h3>
              <p className="text-sm text-white/80">Apply now and get funds within 24 hours</p>
            </div>
            <button onClick={() => navigate("/dashboard/loans")} className="bg-white text-[#52B27E] px-6 py-2.5 rounded-full text-sm font-semibold hover:scale-[1.03] transition-transform">
              Apply Now
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
