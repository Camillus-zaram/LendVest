import { useState } from "react";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Wallet, Target, TrendingUp, Calendar, ChevronRight, X, ArrowDownLeft,
  CheckCircle, Plus, Info, Check, Clock
} from "lucide-react";

export default function TargetGoalPage() {
  const [showWizard, setShowWizard] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(0);

  // Form State
  const [planName, setPlanName] = useState("");
  const [targetAmount, setTargetAmount] = useState(50000);
  const [durationMonths, setDurationMonths] = useState(6);
  const [frequency, setFrequency] = useState<"WEEKLY" | "MONTHLY">("MONTHLY");
  const [autoDebitDate, setAutoDebitDate] = useState(1);
  const [initialDeposit, setInitialDeposit] = useState(10000);

  const utils = trpc.useUtils();
  const { data: accountsData } = trpc.savings.getAccounts.useQuery();
  const accounts = accountsData?.accounts || [];

  const createMutation = trpc.savings.createAccount.useMutation({
    onSuccess: () => {
      utils.savings.getAccounts.invalidate();
      setStep(1);
      setShowWizard(false);
      resetForm();
    },
  });

  const withdrawMutation = trpc.savings.withdraw.useMutation({
    onSuccess: () => {
      utils.savings.getAccounts.invalidate();
      setShowWithdraw(false);
      setWithdrawAmount(0);
      setSelectedGoalId(null);
    },
  });

  const resetForm = () => {
    setPlanName("");
    setTargetAmount(50000);
    setDurationMonths(6);
    setFrequency("MONTHLY");
    setAutoDebitDate(1);
    setInitialDeposit(10000);
  };

  const totalSavings = accounts.reduce((sum: number, acc: any) => sum + Number(acc.balance), 0);
  const activeGoalsCount = accounts.filter((a: any) => a.status === "ACTIVE").length;
  const completedGoalsCount = accounts.filter((a: any) => a.status === "COMPLETED").length;
  const totalInterest = accounts.reduce((sum: number, acc: any) => sum + Number(acc.totalInterestEarned), 0);

  // Selected account for withdrawal
  const selectedAccount = selectedGoalId ? accounts.find((a: any) => a.id === selectedGoalId) : null;
  const isMatured = selectedAccount ? Date.now() >= selectedAccount.maturityDate : false;

  const handleNext = () => setStep((s) => Math.min(s + 1, 6));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));
  const handleSubmit = () => {
    createMutation.mutate({
      planName,
      targetAmount,
      durationMonths,
      frequency,
      autoDebitDate,
      initialDeposit,
    });
  };

  // Projected Interest Calc (Approx 18% p.a.)
  const projectedInterest = targetAmount * (18 / 100) * (durationMonths / 12);

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2D2D] mb-1">Achieve Your Financial Goals</h1>
          <p className="text-gray-500">Reach your financial goals faster with smart savings.</p>
        </div>
        <button
          onClick={() => { resetForm(); setStep(1); setShowWizard(true); }}
          className="bg-[#52B27E] hover:bg-[#52B27E]/90 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all"
        >
          <Plus className="w-5 h-5" /> New Goal
        </button>
      </div>

      {/* Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-[#00A86B]">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-gray-500">Total Goal Savings</div>
          </div>
          <div className="text-2xl font-bold text-[#2D2D2D]">₦{totalSavings.toLocaleString()}</div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-[#2D2D2D]">
              <Target className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-gray-500">Active Goals</div>
          </div>
          <div className="text-2xl font-bold text-[#2D2D2D]">{activeGoalsCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-[#00A86B]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-gray-500">Interest Earned</div>
          </div>
          <div className="text-2xl font-bold text-[#2D2D2D]">₦{totalInterest.toLocaleString()}</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-[#2D2D2D]">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-gray-500">Completed Goals</div>
          </div>
          <div className="text-2xl font-bold text-[#2D2D2D]">{completedGoalsCount}</div>
        </div>
      </div>

      {/* Active Goal Tracking */}
      {accounts.length > 0 ? (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-[#2D2D2D]">Your Goals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((acc: any) => {
              const balance = Number(acc.balance);
              const target = Number(acc.targetAmount);
              const progress = Math.min((balance / target) * 100, 100);
              const isMatured = Date.now() >= acc.maturityDate;
              const daysLeft = Math.max(0, Math.ceil((acc.maturityDate - Date.now()) / (1000 * 60 * 60 * 24)));

              return (
                <div key={acc.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group">
                  {acc.status === "COMPLETED" && (
                    <div className="absolute top-4 right-4 bg-[#00A86B]/10 text-[#00A86B] px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Completed
                    </div>
                  )}
                  {acc.status === "ACTIVE" && isMatured && (
                    <div className="absolute top-4 right-4 bg-yellow-100 text-yellow-700 px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Matured
                    </div>
                  )}

                  <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] flex items-center justify-center text-[#2D2D2D] mb-4 group-hover:scale-110 transition-transform">
                    <Target className="w-6 h-6" />
                  </div>
                  
                  <h3 className="font-bold text-[#2D2D2D] text-lg mb-1">{acc.planName}</h3>
                  <div className="text-sm text-gray-500 mb-6 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> 
                    {acc.status === "COMPLETED" ? "Goal Reached" : isMatured ? "Ready for Withdrawal" : `${daysLeft} days left`}
                  </div>

                  <div className="mb-2 flex justify-between items-end">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Saved so far</div>
                      <div className="font-bold text-[#00A86B] text-xl">₦{balance.toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mb-1">Target</div>
                      <div className="font-semibold text-[#2D2D2D]">₦{target.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="w-full bg-gray-100 rounded-full h-2.5 mb-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[#52B27E] to-[#00A86B] h-2.5 rounded-full transition-all duration-1000" 
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>

                  {acc.status !== "COMPLETED" && (
                    <button 
                      onClick={() => {
                        setSelectedGoalId(acc.id);
                        setWithdrawAmount(balance);
                        setShowWithdraw(true);
                      }}
                      disabled={!isMatured && balance < target}
                      className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                        isMatured || balance >= target 
                          ? "bg-[#52B27E] text-white hover:bg-[#52B27E]/90" 
                          : "bg-gray-50 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      {isMatured || balance >= target ? (
                        <><ArrowDownLeft className="w-4 h-4" /> Withdraw Funds</>
                      ) : (
                        <><Calendar className="w-4 h-4" /> Locked until {new Date(acc.maturityDate).toLocaleDateString()}</>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm max-w-2xl mx-auto mt-12">
          <div className="w-20 h-20 rounded-3xl bg-[#F8FAFC] flex items-center justify-center text-[#2D2D2D] mx-auto mb-6">
            <Target className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-[#2D2D2D] mb-3">No Active Goals Yet</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
            Start saving for your dream car, rent, or vacation with disciplined target savings. Earn up to 18% p.a.
          </p>
          <button onClick={() => { resetForm(); setStep(1); setShowWizard(true); }} className="bg-[#00A86B] hover:bg-[#00A86B]/90 text-white px-8 py-4 rounded-xl font-medium text-lg inline-flex items-center gap-2 transition-all shadow-lg shadow-[#00A86B]/20">
            Create Your First Goal <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* 9-Step Creation Wizard Modal (Combined into 6 UI steps for smoothness) */}
      {showWizard && (
        <div className="fixed inset-0 bg-[#52B27E]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Wizard Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#52B27E] flex items-center justify-center text-white font-bold">
                  {step}
                </div>
                <div>
                  <h2 className="font-bold text-[#2D2D2D]">
                    {step === 1 && "Goal Introduction"}
                    {step === 2 && "Create Goal"}
                    {step === 3 && "Goal Setup"}
                    {step === 4 && "Savings Calculator"}
                    {step === 5 && "Funding Setup"}
                    {step === 6 && "Review & Confirm"}
                  </h2>
                  <div className="text-xs text-gray-500">Step {step} of 6</div>
                </div>
              </div>
              <button onClick={() => setShowWizard(false)} className="w-10 h-10 rounded-xl hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Wizard Body */}
            <div className="p-8 overflow-y-auto">
              {step === 1 && (
                <div className="text-center py-6">
                  <div className="w-24 h-24 rounded-full bg-[#00A86B]/10 flex items-center justify-center mx-auto mb-6 text-[#00A86B]">
                    <Target className="w-12 h-12" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#2D2D2D] mb-4">Smart Target Savings</h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Set a financial goal, automate your savings, and earn premium interest up to 18% p.a. Your funds will be securely locked until maturity to ensure you hit your target without distractions.
                  </p>
                  <ul className="text-left space-y-4 max-w-sm mx-auto mb-8">
                    <li className="flex items-center gap-3 text-gray-700">
                      <div className="w-6 h-6 rounded-full bg-[#00A86B]/20 flex items-center justify-center text-[#00A86B]"><Check className="w-4 h-4" /></div> Lock funds until maturity
                    </li>
                    <li className="flex items-center gap-3 text-gray-700">
                      <div className="w-6 h-6 rounded-full bg-[#00A86B]/20 flex items-center justify-center text-[#00A86B]"><Check className="w-4 h-4" /></div> Earn daily interest
                    </li>
                    <li className="flex items-center gap-3 text-gray-700">
                      <div className="w-6 h-6 rounded-full bg-[#00A86B]/20 flex items-center justify-center text-[#00A86B]"><Check className="w-4 h-4" /></div> Automated auto-debits
                    </li>
                  </ul>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">What are you saving for?</label>
                    <input 
                      type="text" 
                      placeholder="e.g. New Macbook, Rent, Vacation"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      className="w-full px-5 py-4 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] focus:ring-4 focus:ring-[#00A86B]/10 outline-none text-[#2D2D2D] font-medium transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">Overall Target Amount (₦)</label>
                    <input 
                      type="number" 
                      value={targetAmount || ""}
                      onChange={(e) => setTargetAmount(Number(e.target.value))}
                      className="w-full px-5 py-4 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] focus:ring-4 focus:ring-[#00A86B]/10 outline-none text-[#2D2D2D] font-medium text-xl transition-all"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">Duration (Months)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" 
                        min={1} max={24} 
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full accent-[#00A86B]"
                      />
                      <span className="font-bold text-[#2D2D2D] w-12 text-right">{durationMonths}M</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">Saving Frequency</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setFrequency("WEEKLY")}
                        className={`py-4 rounded-xl font-bold border-2 transition-all ${frequency === "WEEKLY" ? "border-[#00A86B] bg-[#00A86B]/5 text-[#00A86B]" : "border-gray-100 text-gray-500 hover:border-gray-200"}`}
                      >
                        Weekly
                      </button>
                      <button 
                        onClick={() => setFrequency("MONTHLY")}
                        className={`py-4 rounded-xl font-bold border-2 transition-all ${frequency === "MONTHLY" ? "border-[#00A86B] bg-[#00A86B]/5 text-[#00A86B]" : "border-gray-100 text-gray-500 hover:border-gray-200"}`}
                      >
                        Monthly
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">Preferred Auto-Debit Day</label>
                    <input 
                      type="number" 
                      min={1} max={frequency === "MONTHLY" ? 28 : 7}
                      value={autoDebitDate}
                      onChange={(e) => setAutoDebitDate(Number(e.target.value))}
                      className="w-full px-5 py-4 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] focus:ring-4 focus:ring-[#00A86B]/10 outline-none text-[#2D2D2D] font-medium transition-all"
                    />
                    <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Day of the {frequency.toLowerCase()} we will debit your account.
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="py-4">
                  <div className="bg-[#52B27E] text-white rounded-3xl p-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    <h3 className="text-white/80 font-medium mb-2">Projected Maturity Value</h3>
                    <div className="text-4xl font-bold mb-6">₦{(targetAmount + projectedInterest).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                    
                    <div className="bg-white/10 rounded-2xl p-4 flex justify-between items-center text-sm">
                      <div className="text-left">
                        <div className="text-white/60 mb-1">Your Target</div>
                        <div className="font-bold">₦{targetAmount.toLocaleString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[#2D2D2D] mb-1">Interest (18% p.a.)</div>
                        <div className="font-bold text-[#2D2D2D]">+ ₦{projectedInterest.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm">
                    <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p>Consistent deposits are required to achieve the projected interest. Missing auto-debits may reduce your total earnings.</p>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[#2D2D2D] mb-2 block">Initial Deposit Amount (₦)</label>
                    <p className="text-xs text-gray-500 mb-3">Kickstart your goal with an initial deposit.</p>
                    <input 
                      type="number" 
                      value={initialDeposit || ""}
                      onChange={(e) => setInitialDeposit(Number(e.target.value))}
                      className="w-full px-5 py-4 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] focus:ring-4 focus:ring-[#00A86B]/10 outline-none text-[#2D2D2D] font-medium text-xl transition-all"
                    />
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-4">
                  <h3 className="font-bold text-[#2D2D2D] text-lg mb-4">Review Your Goal</h3>
                  
                  <div className="bg-[#F8FAFC] rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-500">Goal Name</span>
                      <span className="font-bold text-[#2D2D2D]">{planName}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-500">Target Amount</span>
                      <span className="font-bold text-[#2D2D2D]">₦{targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-500">Duration</span>
                      <span className="font-bold text-[#2D2D2D]">{durationMonths} Months</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-500">Maturity Date</span>
                      <span className="font-bold text-[#2D2D2D]">
                        {new Date(Date.now() + durationMonths * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Initial Deposit</span>
                      <span className="font-bold text-[#2D2D2D]">₦{initialDeposit.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-start gap-3 text-sm">
                    <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p>I acknowledge that my funds will be locked until the maturity date and cannot be withdrawn prior.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Wizard Footer */}
            <div className="p-6 border-t border-gray-100 flex gap-4 bg-white">
              {step > 1 && (
                <button 
                  onClick={handlePrev} 
                  className="px-6 py-4 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  Back
                </button>
              )}
              
              <button 
                onClick={step === 6 ? handleSubmit : handleNext}
                disabled={createMutation.isPending || (step === 2 && (!planName || targetAmount < 1000))}
                className="flex-1 bg-[#00A86B] hover:bg-[#00A86B]/90 text-white rounded-xl font-bold py-4 transition-all shadow-lg shadow-[#00A86B]/20 disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2"
              >
                {createMutation.isPending ? "Creating..." : step === 6 ? "Confirm & Create" : "Continue"}
                {step !== 6 && !createMutation.isPending && <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdraw && selectedAccount && (
        <div className="fixed inset-0 bg-[#52B27E]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#2D2D2D]">Withdraw Goal Funds</h2>
              <button onClick={() => setShowWithdraw(false)} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500"><X className="w-5 h-5" /></button>
            </div>

            {!isMatured && selectedAccount.balance < selectedAccount.targetAmount ? (
               <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm mb-6">
                 Your goal has not reached maturity. Funds are strictly locked.
               </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-6">Congratulations! You can now withdraw your savings from <strong>{selectedAccount.planName}</strong>.</p>
                <div className="bg-[#F8FAFC] rounded-2xl p-4 mb-6 text-center">
                  <div className="text-sm text-gray-500 mb-1">Available to Withdraw</div>
                  <div className="text-2xl font-bold text-[#00A86B]">₦{Number(selectedAccount.balance).toLocaleString()}</div>
                </div>
                <button 
                  onClick={() => withdrawMutation.mutate({ accountId: selectedAccount.id, amount: selectedAccount.balance })}
                  disabled={withdrawMutation.isPending}
                  className="bg-[#52B27E] hover:bg-[#52B27E]/90 text-white w-full py-4 rounded-xl font-bold transition-all disabled:opacity-50"
                >
                  {withdrawMutation.isPending ? "Processing..." : "Withdraw All to Wallet"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}
