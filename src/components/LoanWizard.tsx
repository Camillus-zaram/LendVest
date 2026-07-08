import { useState, useRef, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { 
  CheckCircle2, AlertCircle, ChevronRight, Calculator, FileText, 
  Send, Clock, ShieldCheck, User, Building, X, Briefcase, FileSignature, 
  Banknote, Sparkles, Download, ArrowRightLeft 
} from "lucide-react";

interface LoanWizardProps {
  onClose: () => void;
}

export default function LoanWizard({ onClose }: LoanWizardProps) {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(12);
  const [loanType, setLoanType] = useState<"PERSONAL" | "BUSINESS">("PERSONAL");
  const [purpose, setPurpose] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  
  // Employment State
  const [employmentType, setEmploymentType] = useState("Salaried");
  const [employerName, setEmployerName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [salaryAmount, setSalaryAmount] = useState("");
  const [salaryDate, setSalaryDate] = useState("25");

  // Profile Eligibility State
  const [bvn, setBvn] = useState("");
  const [nin, setNin] = useState("");
  const [monthlyIncomeInput, setMonthlyIncomeInput] = useState("");

  // Underwriting State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Agreement State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const utils = trpc.useUtils();
  const { data: eligibility, isLoading: checkingEligibility } = trpc.loan.checkEligibility.useQuery();
  const updateProfileMutation = trpc.customAuth.updateProfile.useMutation({
    onSuccess: () => {
      utils.loan.checkEligibility.invalidate();
    }
  });

  const applyMutation = trpc.loan.submitApplication.useMutation({
    onSuccess: () => {
      utils.loan.getApplications.invalidate();
      setStep(8); // Tracking step
    },
  });

  const monthlyRate = 35.76 / 100 / 12;
  const monthlyPayment = Math.round(
    (amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
    (Math.pow(1 + monthlyRate, tenure) - 1)
  );
  const totalRepayable = monthlyPayment * tenure;
  const processingFee = amount * 0.02; // 2% fee

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);

  const generateOffer = () => {
    setIsAnalyzing(true);
    setStep(6);
    setTimeout(() => setIsAnalyzing(false), 2500);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      ctx.beginPath();
      ctx.moveTo(clientX - rect.left, clientY - rect.top);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      ctx.lineTo(clientX - rect.left, clientY - rect.top);
      ctx.stroke();
      setHasSignature(true);
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  return (
    <div className="fixed inset-0 bg-[#0B1A2C]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-[#0B1A2C] text-white">
          <div>
            <h2 className="text-xl font-bold">Apply for a Loan</h2>
            <p className="text-sm text-gray-300 mt-1">Step {Math.min(step, 8)} of 8</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-1.5">
          <div 
            className="bg-[#10B981] h-1.5 transition-all duration-500 ease-out" 
            style={{ width: `${(Math.min(step, 8) / 8) * 100}%` }}
          />
        </div>

        {/* Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1">
          
          {/* STEP 1: Eligibility */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Eligibility Check</h3>
                  <p className="text-sm text-gray-500">Prequalification assessment</p>
                </div>
              </div>

              {checkingEligibility ? (
                <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                  <div className="w-8 h-8 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mb-4" />
                  <p>Running checks...</p>
                </div>
              ) : eligibility ? (
                <div className="space-y-4">
                  <div className={`p-4 rounded-xl border flex gap-3 ${eligibility.eligible ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    {eligibility.eligible ? <CheckCircle2 className="w-6 h-6 shrink-0" /> : <AlertCircle className="w-6 h-6 shrink-0" />}
                    <div>
                      <h4 className="font-semibold">{eligibility.eligible ? "You are prequalified!" : "Action Required"}</h4>
                      {!eligibility.eligible && eligibility.reasons.length > 0 && (
                        <ul className="mt-2 space-y-1 text-sm list-disc list-inside">
                          {eligibility.reasons.map((r, i) => <li key={i}>{r}</li>)}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                    <h4 className="text-sm font-semibold text-[#0B1A2C] uppercase tracking-wider mb-2">Requirements</h4>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Age 18-59 years</span>
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Active Nigerian Bank Account</span>
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Min. Income ₦150k</span>
                      {eligibility.reasons.some(r => r.includes("income")) ? <X className="w-4 h-4 text-red-500" /> : <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">BVN Verified</span>
                      {eligibility.reasons.some(r => r.includes("BVN")) ? <X className="w-4 h-4 text-red-500" /> : <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">KYC Completed</span>
                      {eligibility.reasons.some(r => r.includes("KYC")) ? <X className="w-4 h-4 text-red-500" /> : <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
                    </div>
                  </div>

                  {!eligibility.eligible && (
                    <div className="mt-6 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="text-sm font-bold text-[#0B1A2C] mb-4">Complete your profile to become eligible</h4>
                      <div className="space-y-4">
                        {eligibility.reasons.some((r: string) => r.includes("BVN")) && (
                          <div>
                            <label className="text-xs font-semibold text-gray-500 mb-1 block">BVN</label>
                            <input type="text" value={bvn} onChange={(e) => setBvn(e.target.value)} placeholder="11-digit BVN" className="w-full px-3 py-2 border rounded-lg outline-none focus:border-[#10B981] text-sm" />
                          </div>
                        )}
                        {eligibility.reasons.some((r: string) => r.includes("NIN")) && (
                          <div>
                            <label className="text-xs font-semibold text-gray-500 mb-1 block">NIN</label>
                            <input type="text" value={nin} onChange={(e) => setNin(e.target.value)} placeholder="11-digit NIN" className="w-full px-3 py-2 border rounded-lg outline-none focus:border-[#10B981] text-sm" />
                          </div>
                        )}
                        {eligibility.reasons.some((r: string) => r.includes("income")) && (
                          <div>
                            <label className="text-xs font-semibold text-gray-500 mb-1 block">Monthly Income (₦)</label>
                            <input type="number" value={monthlyIncomeInput} onChange={(e) => setMonthlyIncomeInput(e.target.value)} placeholder="Min ₦150,000" className="w-full px-3 py-2 border rounded-lg outline-none focus:border-[#10B981] text-sm" />
                          </div>
                        )}
                        {eligibility.reasons.some((r: string) => r.includes("KYC")) && (
                          <div className="text-xs text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100 flex gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>You must also complete KYC Verification. Please go to your Profile settings to upload identity documents.</span>
                          </div>
                        )}
                        
                        {(eligibility.reasons.some((r: string) => r.includes("BVN") || r.includes("NIN") || r.includes("income"))) && (
                          <button 
                            onClick={() => {
                              updateProfileMutation.mutate({
                                ...(bvn && { bvn }),
                                ...(nin && { nin }),
                                ...(monthlyIncomeInput && { monthlyIncome: Number(monthlyIncomeInput) }),
                              });
                            }}
                            disabled={updateProfileMutation.isPending}
                            className="w-full btn-primary py-2.5 text-sm mt-2 disabled:opacity-50"
                          >
                            {updateProfileMutation.isPending ? "Saving..." : "Save Details & Recheck"}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 flex justify-end">
                    <button onClick={handleNext} disabled={!eligibility.eligible} className="btn-primary py-3 px-8 flex items-center gap-2 disabled:opacity-50">
                      Continue <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* STEP 2: Calculator */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/10 flex items-center justify-center text-[#10B981]">
                  <Calculator className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Loan Calculator</h3>
                  <p className="text-sm text-gray-500">Estimate your borrowing capacity</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-sm font-medium text-gray-700">How much do you need?</label>
                    <span className="text-2xl font-bold text-[#0B1A2C]">₦{amount.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" min={50000} max={eligibility?.maxAmount || 6000000} step={50000} 
                    value={amount} onChange={(e) => setAmount(Number(e.target.value))} 
                    className="w-full accent-[#10B981] h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" 
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>₦50,000</span>
                    <span>Max: ₦{(eligibility?.maxAmount || 6000000).toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-sm font-medium text-gray-700">How long to repay?</label>
                    <span className="text-xl font-bold text-[#0B1A2C]">{tenure} Months</span>
                  </div>
                  <input 
                    type="range" min={3} max={24} step={1} 
                    value={tenure} onChange={(e) => setTenure(Number(e.target.value))} 
                    className="w-full accent-[#10B981] h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" 
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>3 Months</span>
                    <span>24 Months</span>
                  </div>
                </div>

                <div className="bg-[#0B1A2C] text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-xl" />
                  <h4 className="text-xs font-semibold text-[#10B981] mb-4 uppercase tracking-wider">Estimated Repayment Breakdown</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Monthly Repayment</span>
                      <span className="font-bold text-white">₦{monthlyPayment.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Processing Fee (2%)</span>
                      <span className="font-semibold text-white">₦{processingFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Interest Rate (APR)</span>
                      <span className="font-semibold text-[#10B981]">35.76%</span>
                    </div>
                    <div className="w-full h-px bg-white/10 my-2" />
                    <div className="flex justify-between text-lg">
                      <span className="text-gray-200 font-medium">Total Cost of Loan</span>
                      <span className="font-bold text-[#10B981]">₦{totalRepayable.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium">Back</button>
                  <button onClick={handleNext} className="btn-primary py-3 px-8 flex items-center gap-2">
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Documents */}
          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Document Collection</h3>
                  <p className="text-sm text-gray-500">Secure document upload center</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-2 mb-8">
                <div className="p-4 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <div className="font-medium text-[#0B1A2C]">Government ID</div>
                      <div className="text-xs text-gray-400">NIN, Driver's License</div>
                    </div>
                  </div>
                  <span className="text-xs bg-[#10B981]/10 text-[#10B981] px-2 py-1 rounded-md font-medium">OCR Verified</span>
                </div>
                <div className="p-4 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <div className="font-medium text-[#0B1A2C]">Proof of Address</div>
                      <div className="text-xs text-gray-400">Utility Bill</div>
                    </div>
                  </div>
                  <span className="text-xs bg-[#10B981]/10 text-[#10B981] px-2 py-1 rounded-md font-medium">OCR Verified</span>
                </div>
                <div className="p-4 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <div className="font-medium text-[#0B1A2C]">Bank Statement</div>
                      <div className="text-xs text-gray-400">6 Months History</div>
                    </div>
                  </div>
                  <span className="text-xs bg-[#10B981]/10 text-[#10B981] px-2 py-1 rounded-md font-medium">Verified</span>
                </div>
                <div className="p-4 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <div className="font-medium text-[#0B1A2C]">Proof of Income</div>
                      <div className="text-xs text-gray-400">Salary Slip</div>
                    </div>
                  </div>
                  <span className="text-xs bg-[#10B981]/10 text-[#10B981] px-2 py-1 rounded-md font-medium">Verified</span>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium">Back</button>
                <button onClick={handleNext} className="btn-primary py-3 px-8 flex items-center gap-2">
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Employment Information */}
          {step === 4 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Employment & Income</h3>
                  <p className="text-sm text-gray-500">Tell us about your finances</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Employment Type</label>
                  <select 
                    value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm bg-white"
                  >
                    <option>Salaried</option>
                    <option>Self-Employed / Business</option>
                    <option>Contractor</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">{employmentType === 'Self-Employed / Business' ? 'Business Name' : 'Employer Name'}</label>
                    <input type="text" value={employerName} onChange={(e) => setEmployerName(e.target.value)} placeholder="E.g. Access Bank" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Job Title</label>
                    <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="E.g. Branch Manager" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Monthly Income (₦)</label>
                    <input type="number" value={salaryAmount} onChange={(e) => setSalaryAmount(e.target.value)} placeholder="E.g. 250000" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Salary/Pay Date</label>
                    <select value={salaryDate} onChange={(e) => setSalaryDate(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm bg-white">
                      {[...Array(31)].map((_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium">Back</button>
                  <button onClick={handleNext} disabled={!employerName || !jobTitle || !salaryAmount} className="btn-primary py-3 px-8 flex items-center gap-2 disabled:opacity-50">
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Loan Purpose */}
          {step === 5 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Loan Purpose</h3>
                  <p className="text-sm text-gray-500">What are you using the funds for?</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Loan Product</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setLoanType("PERSONAL")} 
                      className={`p-4 rounded-xl border text-left flex gap-3 transition-all ${loanType === "PERSONAL" ? "border-[#10B981] bg-[#10B981]/5 shadow-sm" : "border-gray-200 hover:border-[#10B981]/30"}`}
                    >
                      <User className={`w-5 h-5 ${loanType === "PERSONAL" ? "text-[#10B981]" : "text-gray-400"}`} />
                      <div>
                        <div className={`font-semibold ${loanType === "PERSONAL" ? "text-[#0B1A2C]" : "text-gray-600"}`}>Personal</div>
                        <div className="text-xs text-gray-400 mt-1">For personal expenses</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => setLoanType("BUSINESS")} 
                      className={`p-4 rounded-xl border text-left flex gap-3 transition-all ${loanType === "BUSINESS" ? "border-[#10B981] bg-[#10B981]/5 shadow-sm" : "border-gray-200 hover:border-[#10B981]/30"}`}
                    >
                      <Building className={`w-5 h-5 ${loanType === "BUSINESS" ? "text-[#10B981]" : "text-gray-400"}`} />
                      <div>
                        <div className={`font-semibold ${loanType === "BUSINESS" ? "text-[#0B1A2C]" : "text-gray-600"}`}>Business</div>
                        <div className="text-xs text-gray-400 mt-1">Working capital & growth</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Purpose Description</label>
                  <textarea 
                    value={purpose} 
                    onChange={(e) => setPurpose(e.target.value)} 
                    placeholder="E.g. Paying for rent, buying inventory..." 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm resize-none" 
                    rows={2} 
                    required
                  />
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <h4 className="text-sm font-semibold text-[#0B1A2C] mb-4 flex items-center gap-2"><Banknote className="w-4 h-4 text-[#10B981]"/> Disbursement Bank Account</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">Bank Name</label>
                      <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="E.g. GTBank" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">Account Number</label>
                      <input type="text" value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder="10-digit number" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 outline-none text-sm" />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between mt-8">
                  <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium">Back</button>
                  <button onClick={generateOffer} disabled={!purpose.trim() || !bankName || !bankAccountNumber} className="btn-primary py-3 px-8 flex items-center gap-2 disabled:opacity-50">
                    Analyze & Generate Offer <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Loan Offer (Underwriting) */}
          {step === 6 && (
            <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col">
              {isAnalyzing ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-4 border-[#10B981]/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-[#10B981] animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#0B1A2C] mb-2">Analyzing Profile...</h3>
                  <p className="text-gray-500">Running automated underwriting and risk scoring engine</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#10B981]/10 text-[#10B981] mb-4">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#0B1A2C]">Personalized Offer Generated!</h3>
                    <p className="text-gray-500">Congratulations! You've been approved based on your profile.</p>
                  </div>

                  <div className="bg-[#0B1A2C] text-white rounded-2xl p-6 shadow-xl relative overflow-hidden mb-6 border border-white/10">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-[#10B981]/20 rounded-full -mr-20 -mt-20 blur-3xl" />
                    <div className="text-center mb-6 relative z-10">
                      <div className="text-gray-400 text-sm mb-1 uppercase tracking-wider">Approved Amount</div>
                      <div className="text-4xl font-bold text-[#10B981]">₦{amount.toLocaleString()}</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 relative z-10">
                      <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                        <div className="text-gray-400 text-xs mb-1">Repayment Duration</div>
                        <div className="font-semibold text-lg">{tenure} Months</div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                        <div className="text-gray-400 text-xs mb-1">Monthly Repayment</div>
                        <div className="font-semibold text-lg text-[#10B981]">₦{monthlyPayment.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    <button onClick={handleNext} className="w-full btn-primary py-4 text-lg font-medium shadow-lg shadow-[#10B981]/20">
                      Accept Offer
                    </button>
                    <button onClick={() => setStep(2)} className="w-full py-4 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                      <ArrowRightLeft className="w-4 h-4" /> Request Lower Amount / Compare Tenures
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 7: Digital Agreement */}
          {step === 7 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                  <FileSignature className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1A2C]">Digital Agreement</h3>
                  <p className="text-sm text-gray-500">Review terms and sign digitally</p>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 h-48 overflow-y-auto mb-6 text-xs text-gray-600 leading-relaxed font-mono">
                <h4 className="font-bold text-gray-800 text-sm mb-2 font-sans">LENDVEST LOAN AGREEMENT</h4>
                <p className="mb-2">This Loan Agreement is made electronically between LENDVEST LIMITED (the "Lender") and the Borrower.</p>
                <p className="mb-2">1. The Lender agrees to disburse the Principal Amount of ₦{amount.toLocaleString()} to the Borrower.</p>
                <p className="mb-2">2. The Borrower agrees to repay the Principal plus an APR of 35.76% in {tenure} equal monthly installments of ₦{monthlyPayment.toLocaleString()}.</p>
                <p className="mb-2">3. An upfront processing fee of 2% (₦{processingFee.toLocaleString()}) will be deducted from the disbursement or added to the total cost.</p>
                <p className="mb-2">4. The Borrower authorizes the Lender to setup a direct debit mandate on their BVN-linked accounts for repayment recovery.</p>
                <p>5. Defaulting on payments will severely impact the Borrower's National Credit Score and may result in legal recovery actions.</p>
              </div>

              <div className="flex items-start gap-3 mb-6">
                <input 
                  type="checkbox" id="terms" 
                  checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} 
                  className="mt-1 w-4 h-4 text-[#10B981] border-gray-300 rounded focus:ring-[#10B981]" 
                />
                <label htmlFor="terms" className="text-sm text-gray-700 font-medium cursor-pointer">
                  I have read, understood, and accept the Terms & Conditions and Loan Agreement.
                </label>
              </div>

              <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700">Digital Signature</label>
                  <button onClick={clearSignature} className="text-xs text-[#10B981] hover:underline font-medium">Clear Canvas</button>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-2xl bg-white overflow-hidden relative touch-none cursor-crosshair">
                  <canvas 
                    ref={canvasRef}
                    width={500}
                    height={150}
                    className="w-full h-[150px]"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseOut={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                  {!hasSignature && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-gray-300 font-medium">
                      Draw your signature here
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={handleBack} disabled={applyMutation.isPending} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium">Back</button>
                <button 
                  onClick={() => applyMutation.mutate({ loanType, amount, tenureMonths: tenure, purpose })}
                  disabled={applyMutation.isPending || !acceptedTerms || !hasSignature} 
                  className="btn-primary py-3 px-8 flex items-center gap-2 disabled:opacity-50"
                >
                  {applyMutation.isPending ? "Processing..." : "Sign & Finalize"}
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: Disbursement Tracking */}
          {step === 8 && (
            <div className="animate-in zoom-in-95 duration-500 py-6">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-[#10B981]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-[#10B981]" />
                </div>
                <h2 className="text-2xl font-bold text-[#0B1A2C] mb-2">Agreement Signed</h2>
                <p className="text-gray-500 max-w-md mx-auto">
                  Your loan is now in the funding queue. Tracking your disbursement status below.
                </p>
              </div>
              
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 max-w-md mx-auto relative">
                {/* Timeline line */}
                <div className="absolute left-[39px] top-10 bottom-10 w-0.5 bg-gray-200" />
                
                <div className="space-y-6 relative">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#10B981] flex items-center justify-center shrink-0 z-10 shadow ring-4 ring-white">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Verification Complete</h4>
                      <p className="text-xs text-gray-500">Identity and documents verified.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#10B981] flex items-center justify-center shrink-0 z-10 shadow ring-4 ring-white">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Approval Complete</h4>
                      <p className="text-xs text-gray-500">Underwriting confirmed offer.</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 z-10 ring-4 ring-white">
                      <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-ping absolute" />
                      <div className="w-2.5 h-2.5 bg-blue-500 rounded-full relative" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-700">Transfer Processing</h4>
                      <p className="text-xs text-blue-600/80">Initiating transfer to linked bank account.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 opacity-40">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0 z-10 ring-4 ring-white">
                      <Banknote className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Funds Sent</h4>
                      <p className="text-xs text-gray-500">Expect arrival within 10 minutes to 24 hours.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <button className="py-3 px-6 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 flex items-center gap-2">
                  <Download className="w-4 h-4" /> Download Agreement
                </button>
                <button onClick={onClose} className="btn-primary py-3 px-8">
                  Go to Dashboard
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
