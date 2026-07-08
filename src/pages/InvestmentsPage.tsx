import { useState } from "react";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Lock, Plus, X, ChevronRight, ChevronLeft, TrendingUp, Check,
  BadgeCheck, Calendar, Banknote, LayoutGrid, Sparkles, CircleCheck,
} from "lucide-react";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────
type PayoutOption = "UPFRONT" | "AT_MATURITY";

interface WizardState {
  selectedProductId: number | null;
  agreedToTerms: boolean;
  amount: number;
  planName: string;
  duration: number;
  payoutOption: PayoutOption;
}

// ────────────────────────────────────────────────────────────
// Step Indicator
// ────────────────────────────────────────────────────────────
function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5 mb-6">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i + 1 <= current
              ? "bg-[#52B27E] flex-1"
              : "bg-gray-200 flex-1"
          }`}
        />
      ))}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 1 – Open Investment (Onboarding)
// ────────────────────────────────────────────────────────────
function OpenInvestmentStep({ onNext }: { onNext: () => void }) {
  const perks = [
    { icon: <TrendingUp className="w-5 h-5" />, label: "Earn up to 24% per annum" },
    { icon: <BadgeCheck className="w-5 h-5" />, label: "100% secured & insured" },
    { icon: <Calendar className="w-5 h-5" />, label: "Flexible 1–24 month plans" },
    { icon: <Banknote className="w-5 h-5" />, label: "Interest paid upfront or at maturity" },
  ];
  return (
    <div className="text-center py-4">
      <div className="w-20 h-20 rounded-3xl bg-[#52B27E]/10 flex items-center justify-center mx-auto mb-6">
        <Lock className="w-10 h-10 text-[#52B27E]" />
      </div>
      <h3 className="text-2xl font-bold text-[#2D2D2D] mb-3">Open Investment</h3>
      <p className="text-gray-500 leading-relaxed mb-8 max-w-sm mx-auto">
        Grow your money securely with fixed returns. Start with as little as ₦10,000.
      </p>
      <ul className="space-y-3 text-left max-w-xs mx-auto mb-8">
        {perks.map((p, i) => (
          <li key={i} className="flex items-center gap-3 text-gray-700">
            <div className="w-8 h-8 rounded-xl bg-[#52B27E]/10 flex items-center justify-center text-[#52B27E] flex-shrink-0">
              {p.icon}
            </div>
            <span className="text-sm font-medium">{p.label}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={onNext}
        className="w-full bg-[#52B27E] hover:bg-[#52B27E]/90 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-[#52B27E]/20 flex items-center justify-center gap-2"
      >
        Get Started <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 2 – Select Product
// ────────────────────────────────────────────────────────────
function ProductSelectionStep({
  products,
  selectedId,
  onSelect,
}: {
  products: any[];
  selectedId: number | null;
  onSelect: (id: number, duration: number) => void;
}) {
  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">Select Investment Product</h3>
      <p className="text-sm text-gray-500 mb-5">Choose the plan that fits your goal.</p>
      <div className="space-y-3">
        {products.map((p) => {
          const isSelected = selectedId === p.id;
          const maturity = new Date(Date.now() + p.durationMonths * 30 * 24 * 60 * 60 * 1000);
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p.id, p.durationMonths)}
              className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
                isSelected
                  ? "border-[#52B27E] bg-[#52B27E]/5"
                  : "border-gray-100 hover:border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                    <span className="text-xs bg-[#52B27E]/10 text-[#52B27E] px-2 py-0.5 rounded-full font-semibold">
                      {p.interestRate}% p.a.
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {p.durationMonths} month{p.durationMonths > 1 ? "s" : ""} · Min ₦{Number(p.minAmount).toLocaleString()}
                  </div>
                  {p.description && (
                    <div className="text-xs text-gray-400 mt-1 leading-relaxed">{p.description}</div>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs text-gray-400 mb-1">Matures ~</div>
                  <div className="text-xs font-semibold text-[#2D2D2D]">{maturity.toLocaleDateString("en-NG", { month: "short", year: "numeric" })}</div>
                  {isSelected && (
                    <div className="mt-2 w-6 h-6 rounded-full bg-[#52B27E] flex items-center justify-center ml-auto">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 3 – Review Product Terms
// ────────────────────────────────────────────────────────────
function ProductTermsStep({
  product,
  agreed,
  onAgree,
}: {
  product: any;
  agreed: boolean;
  onAgree: (v: boolean) => void;
}) {
  const maturity = new Date(Date.now() + product.durationMonths * 30 * 24 * 60 * 60 * 1000);
  const terms = [
    { label: "Interest Rate", value: `${product.interestRate}% per annum` },
    { label: "Lock Period", value: `${product.durationMonths} month${product.durationMonths > 1 ? "s" : ""}` },
    { label: "Maturity Date", value: maturity.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) },
    { label: "Early Withdrawal", value: "Not permitted before maturity" },
    { label: "Payout Options", value: "Upfront or At Maturity" },
    { label: "Min. Investment", value: `₦${Number(product.minAmount).toLocaleString()}` },
  ];

  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">Investment Terms</h3>
      <p className="text-sm text-gray-500 mb-5">Please review the terms for <strong>{product.name}</strong>.</p>
      <div className="bg-[#F6FCF8] rounded-2xl p-5 space-y-4 mb-5">
        {terms.map((t, i) => (
          <div key={i} className="flex justify-between items-center">
            <span className="text-sm text-gray-500">{t.label}</span>
            <span className="text-sm font-semibold text-[#2D2D2D] text-right max-w-[55%]">{t.value}</span>
          </div>
        ))}
      </div>
      <button
        onClick={() => onAgree(!agreed)}
        className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
          agreed ? "border-[#52B27E] bg-[#52B27E]/5" : "border-gray-200"
        }`}
      >
        <div className={`w-5 h-5 rounded flex-shrink-0 border-2 flex items-center justify-center transition-all ${agreed ? "bg-[#52B27E] border-[#52B27E]" : "border-gray-300"}`}>
          {agreed && <Check className="w-3 h-3 text-white" />}
        </div>
        <span className="text-sm text-gray-700 font-medium">I have read and agree to the investment terms.</span>
      </button>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 4 – Enter Investment Amount
// ────────────────────────────────────────────────────────────
function AmountStep({
  amount,
  minAmount,
  planName,
  onChange,
  onPlanChange,
}: {
  amount: number;
  minAmount: number;
  planName: string;
  onChange: (v: number) => void;
  onPlanChange: (v: string) => void;
}) {
  const chips = [10000, 50000, 100000, 500000, 1000000];
  const isValid = amount >= minAmount;

  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">How much would you like to invest?</h3>
      <p className="text-sm text-gray-500 mb-5">Minimum amount: ₦{minAmount.toLocaleString()}</p>

      <div className="mb-4">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 block">Investment Amount (₦)</label>
        <div className={`flex items-center border-2 rounded-2xl px-5 py-4 transition-all ${isValid || amount === 0 ? "border-gray-100 focus-within:border-[#52B27E]" : "border-red-300 bg-red-50"}`}>
          <span className="text-2xl font-bold text-gray-400 mr-2">₦</span>
          <input
            type="number"
            value={amount || ""}
            onChange={(e) => onChange(Number(e.target.value))}
            className="flex-1 text-2xl font-bold text-[#2D2D2D] outline-none bg-transparent"
            placeholder="0"
          />
        </div>
        {!isValid && amount > 0 && (
          <p className="text-xs text-red-500 mt-1.5 ml-1">Minimum investment is ₦{minAmount.toLocaleString()}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        {chips.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={`py-2.5 rounded-xl text-sm font-semibold transition-all border ${
              amount === c
                ? "bg-[#52B27E] text-white border-[#52B27E]"
                : "bg-gray-50 text-gray-600 border-transparent hover:bg-[#F6FCF8]"
            }`}
          >
            ₦{c >= 1000000 ? `${c / 1000000}M` : `${c / 1000}K`}
          </button>
        ))}
      </div>

      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 block">Plan Name (Optional)</label>
        <input
          type="text"
          value={planName}
          onChange={(e) => onPlanChange(e.target.value)}
          placeholder="e.g. Emergency Fund, Dream Car"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#52B27E] outline-none text-sm"
        />
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 5 – Choose Tenure
// ────────────────────────────────────────────────────────────
function TenureStep({
  duration,
  products,
  onSelect,
}: {
  duration: number;
  products: any[];
  onSelect: (d: number, productId: number) => void;
}) {
  const tenures = [1, 3, 6, 12, 24];
  const rateMap: Record<number, { rate: number; productId: number }> = {};
  products.forEach((p) => { rateMap[p.durationMonths] = { rate: Number(p.interestRate), productId: p.id }; });

  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">Choose Tenure</h3>
      <p className="text-sm text-gray-500 mb-5">Longer duration = higher interest rate.</p>
      <div className="space-y-3">
        {tenures.map((d) => {
          const info = rateMap[d];
          const isSelected = duration === d;
          return (
            <button
              key={d}
              onClick={() => info && onSelect(d, info.productId)}
              className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                isSelected
                  ? "border-[#52B27E] bg-[#52B27E]/5"
                  : "border-gray-100 hover:border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${isSelected ? "bg-[#52B27E] text-white" : "bg-gray-100 text-gray-600"}`}>
                  {d}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-[#2D2D2D]">{d} Month{d > 1 ? "s" : ""}</div>
                  <div className="text-xs text-gray-400">
                    Matures {new Date(Date.now() + d * 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-NG", { month: "short", year: "numeric" })}
                  </div>
                </div>
              </div>
              <div className="text-right">
                {info ? (
                  <span className={`text-lg font-bold ${isSelected ? "text-[#52B27E]" : "text-[#2D2D2D]"}`}>{info.rate}%</span>
                ) : (
                  <span className="text-sm text-gray-300">N/A</span>
                )}
                <div className="text-xs text-gray-400">per annum</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 6 – Confirm Interest & Maturity
// ────────────────────────────────────────────────────────────
function ReturnsPreviewStep({
  amount,
  duration,
  payoutOption,
  onPayoutChange,
  calcData,
}: {
  amount: number;
  duration: number;
  payoutOption: PayoutOption;
  onPayoutChange: (v: PayoutOption) => void;
  calcData: any;
}) {
  const maturityDate = new Date(Date.now() + duration * 30 * 24 * 60 * 60 * 1000);
  const startDate = new Date();

  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">Investment Summary</h3>
      <p className="text-sm text-gray-500 mb-5">Here's what your money will earn.</p>

      {/* Returns Card */}
      <div className="bg-gradient-to-br from-[#2D5A3D] to-[#52B27E] rounded-3xl p-6 text-white mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
        <div className="text-white/70 text-sm mb-1">Total Return at Maturity</div>
        <div className="text-4xl font-bold mb-4">
          ₦{calcData ? calcData.totalReturns.toLocaleString() : "—"}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-2xl p-3">
            <div className="text-white/60 text-xs mb-1">Principal</div>
            <div className="font-bold">₦{amount.toLocaleString()}</div>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <div className="text-[#b9ffd5] text-xs mb-1">Interest Earned</div>
            <div className="font-bold text-[#b9ffd5]">
              +₦{calcData ? calcData.interestEarned.toLocaleString() : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="bg-[#F8F9FA] rounded-2xl p-4 space-y-3 mb-4">
        {[
          { label: "Interest Rate", value: calcData ? `${calcData.interestRate}% p.a.` : "—" },
          { label: "Start Date", value: startDate.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) },
          { label: "Maturity Date", value: maturityDate.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) },
        ].map((row, i) => (
          <div key={i} className="flex justify-between items-center">
            <span className="text-sm text-gray-500">{row.label}</span>
            <span className="text-sm font-semibold text-[#2D2D2D]">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Payout Option */}
      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 block">Payout Option</label>
        <div className="grid grid-cols-2 gap-2">
          {(["UPFRONT", "AT_MATURITY"] as PayoutOption[]).map((opt) => (
            <button
              key={opt}
              onClick={() => onPayoutChange(opt)}
              className={`py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
                payoutOption === opt ? "border-[#52B27E] bg-[#52B27E]/5 text-[#52B27E]" : "border-gray-100 text-gray-500"
              }`}
            >
              {opt === "UPFRONT" ? "Interest Upfront" : "At Maturity"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 7 – Fund Investment (Final Review)
// ────────────────────────────────────────────────────────────
function FundingStep({
  wizard,
  product,
  calcData,
  onConfirm,
  isPending,
}: {
  wizard: WizardState;
  product: any;
  calcData: any;
  onConfirm: () => void;
  isPending: boolean;
}) {
  const maturityDate = new Date(Date.now() + wizard.duration * 30 * 24 * 60 * 60 * 1000);
  const rows = [
    { label: "Product", value: product?.name },
    { label: "Plan Name", value: wizard.planName || `Investment ${wizard.duration}mo` },
    { label: "Amount", value: `₦${wizard.amount.toLocaleString()}` },
    { label: "Duration", value: `${wizard.duration} Month${wizard.duration > 1 ? "s" : ""}` },
    { label: "Interest Rate", value: calcData ? `${calcData.interestRate}% p.a.` : "—" },
    { label: "Interest Earned", value: calcData ? `₦${calcData.interestEarned.toLocaleString()}` : "—" },
    { label: "Total Return", value: calcData ? `₦${calcData.totalReturns.toLocaleString()}` : "—" },
    { label: "Maturity Date", value: maturityDate.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) },
    { label: "Payout Option", value: wizard.payoutOption === "UPFRONT" ? "Interest Upfront" : "At Maturity" },
  ];

  return (
    <div>
      <h3 className="text-lg font-bold text-[#2D2D2D] mb-1">Confirm & Fund</h3>
      <p className="text-sm text-gray-500 mb-5">Review your investment details before confirming.</p>

      <div className="bg-[#F8F9FA] rounded-2xl p-5 space-y-3.5 mb-5">
        {rows.map((r, i) => (
          <div key={i} className={`flex justify-between items-center ${i < rows.length - 1 ? "pb-3.5 border-b border-gray-100" : ""}`}>
            <span className="text-sm text-gray-500">{r.label}</span>
            <span className={`text-sm font-semibold ${r.label === "Total Return" || r.label === "Interest Earned" ? "text-[#52B27E]" : "text-[#2D2D2D]"}`}>
              {r.value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 bg-blue-50 text-blue-700 p-4 rounded-xl text-sm mb-5">
        <Sparkles className="w-4 h-4 flex-shrink-0" />
        <span>Funds will be debited from your linked wallet and locked until maturity.</span>
      </div>

      <button
        onClick={onConfirm}
        disabled={isPending}
        className="w-full bg-[#52B27E] hover:bg-[#52B27E]/90 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-[#52B27E]/20 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isPending ? "Processing..." : "Confirm & Fund Investment"}
      </button>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Success Screen
// ────────────────────────────────────────────────────────────
function SuccessStep({
  wizard,
  calcData,
  onViewInvestments,
  onCreateAnother,
}: {
  wizard: WizardState;
  calcData: any;
  onViewInvestments: () => void;
  onCreateAnother: () => void;
}) {
  const maturityDate = new Date(Date.now() + wizard.duration * 30 * 24 * 60 * 60 * 1000);
  return (
    <div className="text-center py-4">
      <div className="w-20 h-20 rounded-full bg-[#52B27E]/10 flex items-center justify-center mx-auto mb-4">
        <CircleCheck className="w-12 h-12 text-[#52B27E]" />
      </div>
      <h3 className="text-2xl font-bold text-[#2D2D2D] mb-2">Investment Created! 🎉</h3>
      <p className="text-gray-500 mb-6 text-sm">Your funds are now securely locked in Investment.</p>

      <div className="bg-[#F6FCF8] rounded-2xl p-5 text-left space-y-3 mb-6">
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Amount Invested</span>
          <span className="font-bold text-[#2D2D2D]">₦{wizard.amount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Expected Return</span>
          <span className="font-bold text-[#52B27E]">₦{calcData ? calcData.totalReturns.toLocaleString() : "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Matures On</span>
          <span className="font-bold text-[#2D2D2D]">
            {maturityDate.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCreateAnother}
          className="flex-1 border-2 border-[#52B27E] text-[#52B27E] font-bold py-3.5 rounded-2xl hover:bg-[#52B27E]/5 transition-all"
        >
          Create Another
        </button>
        <button
          onClick={onViewInvestments}
          className="flex-1 bg-[#52B27E] text-white font-bold py-3.5 rounded-2xl hover:bg-[#52B27E]/90 transition-all"
        >
          View Investments
        </button>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Investment Wizard Modal
// ────────────────────────────────────────────────────────────
function InvestmentWizard({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const TOTAL_STEPS = 7;
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [wizard, setWizard] = useState<WizardState>({
    selectedProductId: null,
    agreedToTerms: false,
    amount: 100000,
    planName: "",
    duration: 6,
    payoutOption: "AT_MATURITY",
  });

  const { data: productsData } = trpc.investment.getProducts.useQuery();
  const utils = trpc.useUtils();

  const calcQuery = trpc.investment.calculateReturns.useQuery(
    { amount: wizard.amount, durationMonths: wizard.duration, payoutOption: wizard.payoutOption },
    { enabled: wizard.amount > 0 }
  );

  const createMutation = trpc.investment.create.useMutation({
    onSuccess: () => {
      utils.investment.getInvestments.invalidate();
      setShowSuccess(true);
    },
  });

  const products = productsData?.products || [];
  const selectedProduct = products.find((p) => p.id === wizard.selectedProductId);

  const update = (patch: Partial<WizardState>) => setWizard((prev) => ({ ...prev, ...patch }));

  const canNext = () => {
    if (step === 2) return wizard.selectedProductId !== null;
    if (step === 3) return wizard.agreedToTerms;
    if (step === 4) return wizard.amount >= Number(selectedProduct?.minAmount || 1000);
    if (step === 5) return wizard.duration > 0;
    return true;
  };

  const handleSubmit = () => {
    if (!wizard.selectedProductId) return;
    createMutation.mutate({
      productId: wizard.selectedProductId,
      amount: wizard.amount,
      planName: wizard.planName || `Investment ${wizard.duration}mo`,
      payoutOption: wizard.payoutOption,
    });
  };

  const reset = () => {
    setStep(1);
    setShowSuccess(false);
    setWizard({ selectedProductId: null, agreedToTerms: false, amount: 100000, planName: "", duration: 6, payoutOption: "AT_MATURITY" });
  };

  if (!open) return null;

  const stepLabels = ["", "Introduction", "Select Product", "Review Terms", "Amount", "Tenure", "Summary", "Fund"];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        {!showSuccess && (
          <div className="px-6 py-5 border-b border-gray-100 bg-[#F8F9FA] flex-shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#52B27E] flex items-center justify-center text-white text-xs font-bold">
                  {step}
                </div>
                <div>
                  <div className="font-bold text-[#2D2D2D] text-sm">{stepLabels[step]}</div>
                  <div className="text-xs text-gray-400">Step {step} of {TOTAL_STEPS}</div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <StepIndicator current={step} total={TOTAL_STEPS} />
          </div>
        )}

        {showSuccess && (
          <div className="px-6 py-5 border-b border-gray-100 flex justify-end flex-shrink-0">
            <button onClick={onClose} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="px-6 py-6 overflow-y-auto flex-1">
          {showSuccess ? (
            <SuccessStep
              wizard={wizard}
              calcData={calcQuery.data}
              onViewInvestments={() => { onClose(); onSuccess(); }}
              onCreateAnother={() => { reset(); }}
            />
          ) : (
            <>
              {step === 1 && <OpenInvestmentStep onNext={() => setStep(2)} />}
              {step === 2 && (
                <ProductSelectionStep
                  products={products}
                  selectedId={wizard.selectedProductId}
                  onSelect={(id, d) => update({ selectedProductId: id, duration: d })}
                />
              )}
              {step === 3 && selectedProduct && (
                <ProductTermsStep
                  product={selectedProduct}
                  agreed={wizard.agreedToTerms}
                  onAgree={(v) => update({ agreedToTerms: v })}
                />
              )}
              {step === 4 && (
                <AmountStep
                  amount={wizard.amount}
                  minAmount={Number(selectedProduct?.minAmount || 1000)}
                  planName={wizard.planName}
                  onChange={(v) => update({ amount: v })}
                  onPlanChange={(v) => update({ planName: v })}
                />
              )}
              {step === 5 && (
                <TenureStep
                  duration={wizard.duration}
                  products={products}
                  onSelect={(d, pid) => update({ duration: d, selectedProductId: pid })}
                />
              )}
              {step === 6 && (
                <ReturnsPreviewStep
                  amount={wizard.amount}
                  duration={wizard.duration}
                  payoutOption={wizard.payoutOption}
                  onPayoutChange={(v) => update({ payoutOption: v })}
                  calcData={calcQuery.data}
                />
              )}
              {step === 7 && selectedProduct && (
                <FundingStep
                  wizard={wizard}
                  product={selectedProduct}
                  calcData={calcQuery.data}
                  onConfirm={handleSubmit}
                  isPending={createMutation.isPending}
                />
              )}
            </>
          )}
        </div>

        {/* Footer nav (hidden on step 1 and success) */}
        {!showSuccess && step > 1 && step < 7 && (
          <div className="px-6 py-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
            <button
              onClick={() => setStep((s) => s - 1)}
              className="w-12 h-12 rounded-xl border-2 border-gray-100 flex items-center justify-center text-gray-500 hover:border-gray-200 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext()}
              className="flex-1 bg-[#52B27E] hover:bg-[#52B27E]/90 text-white font-bold rounded-xl transition-all shadow-md shadow-[#52B27E]/20 disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2"
            >
              Continue <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Main Page
// ────────────────────────────────────────────────────────────
export default function InvestmentsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [duration, setDuration] = useState(12);

  const { data: productsData } = trpc.investment.getProducts.useQuery();
  const { data: investmentsData } = trpc.investment.getInvestments.useQuery();
  const utils = trpc.useUtils();

  const withdrawMutation = trpc.investment.withdraw.useMutation({
    onSuccess: () => utils.investment.getInvestments.invalidate(),
  });

  const rateMap: Record<number, number> = {};
  productsData?.products.forEach((p) => { rateMap[p.durationMonths] = Number(p.interestRate); });
  const durations = [1, 3, 6, 12, 24];

  return (
    <DashboardLayout>
      {/* Summary */}
      {investmentsData?.summary && (
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0">
            <div className="text-xs text-gray-500 mb-1">Total Invested</div>
            <div className="text-xl font-bold text-[#2D2D2D]">₦{investmentsData.summary.totalInvested.toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0">
            <div className="text-xs text-gray-500 mb-1">Expected Returns</div>
            <div className="text-xl font-bold text-[#52B27E]">₦{investmentsData.summary.totalReturns.toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 card-lendvest border-0 flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 mb-1">Active Plans</div>
              <div className="text-xl font-bold text-[#2D2D2D]">{investmentsData.summary.activeCount}</div>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary flex items-center gap-2 text-xs py-2 px-4"
            >
              <Plus className="w-4 h-4" /> New
            </button>
          </div>
        </div>
      )}

      {/* Rate Tiers */}
      <div className="bg-white rounded-2xl p-6 card-lendvest border-0 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#2D2D2D]">Investment Interest Rates</h3>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-primary flex items-center gap-2 text-xs py-2 px-4"
          >
            <LayoutGrid className="w-4 h-4" /> Open Investment
          </button>
        </div>
        <div className="grid grid-cols-5 gap-3">
          {durations.map((d) => (
            <div
              key={d}
              className={`text-center p-3 rounded-xl transition-all cursor-pointer ${duration === d ? "bg-[#52B27E] text-white" : "bg-gray-50 hover:bg-[#F6FCF8]"}`}
              onClick={() => setDuration(d)}
            >
              <div className="text-xs opacity-80">{d}mo</div>
              <div className="text-lg font-bold">{rateMap[d] || "—"}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Investments List */}
      <div className="space-y-3">
        {investmentsData?.investments && investmentsData.investments.length > 0
          ? investmentsData.investments.map((inv) => (
              <div key={inv.id} className="bg-white rounded-2xl p-6 card-lendvest border-0">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#F6FCF8] flex items-center justify-center">
                      <Lock className="w-6 h-6 text-[#52B27E]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#2D2D2D]">{inv.planName}</h3>
                      <p className="text-sm text-gray-500">{inv.durationMonths} months · {inv.interestRate}% p.a.</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    inv.status === "ACTIVE" ? "bg-[#F6FCF8] text-[#52B27E]" :
                    inv.status === "MATURED" ? "bg-green-50 text-green-600" :
                    "bg-gray-50 text-gray-500"
                  }`}>{inv.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-50">
                  <div>
                    <div className="text-xs text-gray-400">Principal</div>
                    <div className="text-sm font-semibold">₦{Number(inv.principalAmount).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Expected Returns</div>
                    <div className="text-sm font-semibold text-[#52B27E]">₦{Number(inv.expectedReturns).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Matures</div>
                    <div className="text-sm font-semibold">{new Date(inv.maturityDate).toLocaleDateString()}</div>
                  </div>
                </div>
                {inv.status === "MATURED" && (
                  <button
                    onClick={() => withdrawMutation.mutate({ id: inv.id })}
                    className="mt-4 btn-primary w-full py-2.5 text-xs"
                  >
                    Withdraw to Bank Account
                  </button>
                )}
              </div>
            ))
          : (
            <div className="bg-white rounded-2xl p-12 text-center card-lendvest border-0">
              <Lock className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No investments yet</p>
              <p className="text-sm text-gray-400 mt-1">Open a Investment to start earning</p>
            </div>
          )}
      </div>

      {/* Wizard */}
      <InvestmentWizard
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={() => utils.investment.getInvestments.invalidate()}
      />
    </DashboardLayout>
  );
}
