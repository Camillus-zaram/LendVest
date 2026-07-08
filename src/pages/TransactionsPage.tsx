import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Receipt, ArrowDownLeft, ArrowUpRight, TrendingUp, Wallet, Banknote, Lock } from "lucide-react";

const typeConfig: Record<string, { icon: React.ElementType; color: string; label: string; sign: string }> = {
  LOAN_DISBURSEMENT: { icon: Banknote, color: "bg-green-50 text-green-600", label: "Loan Disbursed", sign: "+" },
  LOAN_REPAYMENT: { icon: Receipt, color: "bg-red-50 text-red-600", label: "Loan Repayment", sign: "-" },
  INVESTMENT_DEPOSIT: { icon: Lock, color: "bg-red-50 text-red-600", label: "Investment Deposit", sign: "-" },
  INVESTMENT_WITHDRAWAL: { icon: Lock, color: "bg-green-50 text-green-600", label: "Investment Withdrawal", sign: "+" },
  SAVINGS_DEPOSIT: { icon: Wallet, color: "bg-green-50 text-green-600", label: "Savings Deposit", sign: "+" },
  SAVINGS_WITHDRAWAL: { icon: Wallet, color: "bg-red-50 text-red-600", label: "Savings Withdrawal", sign: "-" },
  SAVINGS_INTEREST: { icon: TrendingUp, color: "bg-[#F6FCF8] text-[#52B27E]", label: "Interest Earned", sign: "+" },
};

export default function TransactionsPage() {
  const { data, isLoading } = trpc.transaction.getHistory.useQuery({ limit: 50 });

  return (
    <DashboardLayout>
      {/* Summary */}
      {data?.summary && (
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <ArrowDownLeft className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Total In</div>
                <div className="text-xl font-bold text-green-600">₦{data.summary.totalIn.toLocaleString()}</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Total Out</div>
                <div className="text-xl font-bold text-red-600">₦{data.summary.totalOut.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <div className="bg-white rounded-2xl p-6 card-lendvest border-0">
        <h2 className="text-lg font-semibold text-[#2D2D2D] mb-4">Transaction History</h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-[#52B27E] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data?.transactions && data.transactions.length > 0 ? (
          <div className="space-y-1">
            {data.transactions.map((tx) => {
              const config = typeConfig[tx.type] || { icon: Receipt, color: "bg-gray-50 text-gray-600", label: tx.type, sign: "" };
              return (
                <div key={tx.id} className="flex items-center justify-between py-3 px-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${config.color} flex items-center justify-center`}>
                      <config.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[#2D2D2D]">{tx.description}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleDateString()}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                          tx.status === "COMPLETED" ? "bg-green-50 text-green-600" :
                          tx.status === "PENDING" ? "bg-amber-50 text-amber-600" :
                          "bg-red-50 text-red-600"
                        }`}>{tx.status}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`text-sm font-semibold ${config.sign === "+" ? "text-green-600" : "text-red-600"}`}>
                    {config.sign}₦{Number(tx.amount).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Receipt className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No transactions yet</p>
            <p className="text-sm text-gray-400 mt-1">Your transaction history will appear here</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
