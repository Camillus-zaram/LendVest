import { useState } from "react";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Banknote, Plus, AlertCircle, CheckCircle2, Clock, XCircle, ChevronRight } from "lucide-react";
import LoanWizard from "@/components/LoanWizard";

export default function LoansPage() {
  const [showApply, setShowApply] = useState(false);
  const [tab, setTab] = useState<"loans" | "applications">("loans");

  const utils = trpc.useUtils();
  const { data: eligibility } = trpc.loan.checkEligibility.useQuery();
  const { data: loansData } = trpc.loan.getLoans.useQuery();
  const { data: applicationsData } = trpc.loan.getApplications.useQuery();

  const statusConfig: Record<string, { color: string; icon: React.ElementType; label: string }> = {
    SUBMITTED: { color: "text-blue-600 bg-blue-50", icon: Clock, label: "Submitted" },
    UNDER_REVIEW: { color: "text-amber-600 bg-amber-50", icon: Clock, label: "Under Review" },
    APPROVED: { color: "text-green-600 bg-green-50", icon: CheckCircle2, label: "Approved" },
    REJECTED: { color: "text-red-600 bg-red-50", icon: XCircle, label: "Rejected" },
    DISBURSED: { color: "text-[#52B27E] bg-[#F6FCF8]", icon: CheckCircle2, label: "Disbursed" },
    CLOSED: { color: "text-gray-600 bg-gray-50", icon: XCircle, label: "Closed" },
    ACTIVE: { color: "text-[#52B27E] bg-[#F6FCF8]", icon: CheckCircle2, label: "Active" },
    SETTLED: { color: "text-green-600 bg-green-50", icon: CheckCircle2, label: "Settled" },
    OVERDUE: { color: "text-red-600 bg-red-50", icon: AlertCircle, label: "Overdue" },
  };

  return (
    <DashboardLayout>
      {/* Eligibility Banner */}
      {eligibility && (
        <div className={`rounded-2xl p-5 mb-6 ${eligibility.eligible ? "bg-[#F6FCF8] border border-[#52B27E]/20" : "bg-amber-50 border border-amber-200"}`}>
          <div className="flex items-center gap-3">
            {eligibility.eligible ? (
              <CheckCircle2 className="w-5 h-5 text-[#52B27E]" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-500" />
            )}
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-[#2D2D2D]">
                {eligibility.eligible ? "You're eligible for a loan!" : "Complete requirements to unlock loans"}
              </h3>
              {eligibility.reasons.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {eligibility.reasons.map((r, i) => (
                    <li key={i} className="text-xs text-gray-500">{r}</li>
                  ))}
                </ul>
              )}
            </div>
            {eligibility.eligible && (
              <span className="text-sm font-semibold text-[#52B27E]">Max: ₦{eligibility.maxAmount.toLocaleString()}</span>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab("loans")} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === "loans" ? "bg-[#52B27E] text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
          My Loans ({loansData?.loans?.length || 0})
        </button>
        <button onClick={() => setTab("applications")} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === "applications" ? "bg-[#52B27E] text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
          Applications ({applicationsData?.applications?.length || 0})
        </button>
        <button onClick={() => setShowApply(true)} className="ml-auto btn-primary flex items-center gap-2 text-xs py-2 px-4">
          <Plus className="w-4 h-4" /> Apply
        </button>
      </div>

      {/* Apply Modal */}
      {showApply && <LoanWizard onClose={() => setShowApply(false)} />}

      {/* Content */}
      {tab === "loans" ? (
        <div className="space-y-3">
          {loansData?.loans && loansData.loans.length > 0 ? loansData.loans.map((loan) => {
            const status = statusConfig[loan.status] || statusConfig.ACTIVE;
            return (
              <div key={loan.id} className="bg-white rounded-2xl p-6 card-lendvest border-0">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#F6FCF8] flex items-center justify-center">
                      <Banknote className="w-6 h-6 text-[#52B27E]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[#2D2D2D]">Loan #{loan.id}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.color} flex items-center gap-1`}>
                          <status.icon className="w-3 h-3" /> {status.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">₦{Number(loan.principalAmount).toLocaleString()} · {loan.tenureMonths} months · {loan.interestRate}% APR</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300" />
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-50">
                  <div>
                    <div className="text-xs text-gray-400">Monthly</div>
                    <div className="text-sm font-semibold">₦{Number(loan.monthlyRepayment).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Total</div>
                    <div className="text-sm font-semibold">₦{Number(loan.totalRepayable).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Balance</div>
                    <div className="text-sm font-semibold text-[#52B27E]">₦{Number(loan.remainingBalance).toLocaleString()}</div>
                  </div>
                </div>

                {status.label === "Active" && (
                  <div className="mt-6 border-t border-gray-100 pt-6 space-y-4">
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs text-amber-700 font-semibold uppercase tracking-wider">Next Payment Due</div>
                          <div className="text-lg font-bold text-amber-900">₦{Number(loan.monthlyRepayment).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-amber-800">In 14 Days</div>
                        <div className="text-xs text-amber-600/80">Oct 28, 2026</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">Auto-Debit</div>
                          <div className="text-xs text-gray-500">Automatically deduct from Bank</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#52B27E]"></div>
                        </label>
                      </div>

                      <button onClick={() => alert("Redirecting to Payment Gateway (Simulated)")} className="w-full btn-primary py-4 rounded-xl flex items-center justify-center gap-2 shadow-sm text-sm">
                        Make Manual Payment <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          }) : (
            <div className="bg-white rounded-2xl p-12 text-center card-lendvest border-0">
              <Banknote className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No active loans</p>
              <p className="text-sm text-gray-400 mt-1">Apply for a loan to get started</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {applicationsData?.applications && applicationsData.applications.length > 0 ? applicationsData.applications.map((app) => {
            const status = statusConfig[app.status] || statusConfig.SUBMITTED;
            return (
              <div key={app.id} className="bg-white rounded-2xl p-5 card-lendvest border-0 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F6FCF8] flex items-center justify-center">
                    <Banknote className="w-5 h-5 text-[#52B27E]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#2D2D2D]">{app.loanType} Loan</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>{status.label}</span>
                    </div>
                    <p className="text-xs text-gray-400">₦{Number(app.requestedAmount).toLocaleString()} · {app.tenureMonths} months · {new Date(app.submittedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="bg-white rounded-2xl p-12 text-center card-lendvest border-0">
              <Clock className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No applications yet</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
