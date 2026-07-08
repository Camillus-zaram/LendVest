import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { motion, useInView } from "framer-motion";
import {
  Banknote, Lock, Wallet, Shield, CheckCircle2,
  ChevronRight, Star, Menu, X, ArrowRight,
  Users, Award, Smartphone, FileCheck
} from "lucide-react";

// ─── Animation Wrapper ──────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Header ─────────────────────────────────────────────────────
function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Products", href: "#products" },
    { label: "Rates", href: "#rates" },
    { label: "Calculator", href: "#calculator" },
    { label: "How It Works", href: "#how-it-works" },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className={`text-xl font-bold transition-colors ${scrolled ? "text-[#52B27E]" : "text-white"}`}>
            LendVest
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className={`text-sm font-medium transition-colors hover:text-[#52B27E] ${scrolled ? "text-gray-700" : "text-white/90"}`}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-4">
            <Link to="/login" className={`text-sm font-medium transition-colors ${scrolled ? "text-gray-700 hover:text-[#52B27E]" : "text-white/90 hover:text-white"}`}>
              Login
            </Link>
            <Link to="/register" className="btn-primary text-xs py-2.5 px-5">
              Get Started
            </Link>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className={`md:hidden p-2 ${scrolled ? "text-gray-700" : "text-white"}`}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="md:hidden bg-white border-t shadow-lg">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-gray-700 hover:text-[#52B27E] py-2">
                {link.label}
              </a>
            ))}
            <div className="pt-3 border-t flex flex-col gap-3">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-gray-700">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-center text-xs">Get Started</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Hero Section ───────────────────────────────────────────────
function HeroSection() {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-screen flex items-center bg-[#18181B] overflow-hidden">
      <div className="absolute inset-0 grid-pattern animate-pulse-slow" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[#52B27E]/10 blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#3D8F62]/10 blur-[100px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <FadeIn>
            <div className="inline-flex items-center gap-2 bg-[#52B27E]/10 border border-[#52B27E]/20 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#52B27E] animate-pulse" />
              <span className="text-xs font-medium text-[#52B27E]">Licensed by CBN | NDIC Insured</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.05] mb-6">
              Your Financial<br />
              Journey <span className="text-[#52B27E]">Starts Here</span>
            </h1>
            <p className="text-lg text-white/70 mb-8 max-w-lg leading-relaxed">
              Loans, savings, and investments — all in one place. No collateral, no hidden fees. Trusted by over 1 million Nigerians.
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate("/register")} className="btn-primary text-base px-8 py-4">
                Get Started
              </button>
              <a href="#products" className="flex items-center gap-2 text-white font-medium hover:text-[#52B27E] transition-colors px-6 py-4">
                Learn More <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="relative">
              <div className="absolute -top-8 -left-8 w-72 h-72 bg-[#52B27E]/10 rounded-full blur-[80px]" />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4 mt-8">
                  <div className="card-lendvest p-6 bg-white/5 backdrop-blur border-white/10">
                    <div className="text-3xl font-bold text-[#52B27E] mb-1">50B+</div>
                    <div className="text-xs text-white/60">in loans disbursed</div>
                    <div className="mt-4 h-12 flex items-end gap-1">
                      {[40, 60, 45, 80, 55, 90, 70].map((h, i) => (
                        <div key={i} className="flex-1 bg-[#52B27E] rounded-t" style={{ height: `${h}%`, opacity: 0.3 + i * 0.1 }} />
                      ))}
                    </div>
                  </div>
                  <div className="card-lendvest p-6 gradient-green">
                    <div className="text-xs text-white/80 mb-2">Loan up to</div>
                    <div className="text-2xl font-bold text-white">₦6 million</div>
                    <div className="text-xs text-white/70 mt-1">in 24 hours</div>
                    <Shield className="w-8 h-8 text-white/40 mt-4" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="rounded-3xl overflow-hidden h-48">
                    <img src="/hero-lifestyle.jpg" alt="Lifestyle" className="w-full h-full object-cover" />
                  </div>
                  <div className="card-lendvest p-6 bg-white/5 backdrop-blur border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-semibold text-white">4.5★</span>
                    </div>
                    <div className="text-xs text-white/60">App Store Rating</div>
                    <div className="text-xs text-white/40 mt-2">1M+ downloads</div>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── Products Section ───────────────────────────────────────────
function ProductsSection() {
  const products = [
    {
      icon: Banknote,
      title: "Personal & Business Loans",
      subtitle: "Loans",
      max: "Up to ₦6M",
      rate: "35.76% APR",
      desc: "Get loans from ₦50,000 to ₦6 million with flexible repayment terms of 3–24 months. No collateral required.",
      color: "bg-[#F6FCF8]",
      iconColor: "text-[#52B27E]",
    },
    {
      icon: Lock,
      title: "LendVault Fixed Savings",
      subtitle: "LendVault",
      max: "Up to 28% p.a.",
      rate: "1–24 months",
      desc: "Lock your funds for fixed terms and earn up to 28% per annum. Interest compounds monthly for maximum returns.",
      color: "bg-[#F0FAF4]",
      iconColor: "text-[#3D8F62]",
    },
    {
      icon: Wallet,
      title: "Target Savings",
      subtitle: "Target Savings",
      max: "Up to 18% p.a.",
      rate: "Daily interest",
      desc: "Save flexibly with daily interest payouts at 18% per annum. Withdraw anytime without penalties or lock-in periods.",
      color: "bg-[#F6FCF8]",
      iconColor: "text-[#52B27E]",
    },
  ];

  return (
    <section id="products" className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-[#52B27E] uppercase tracking-wider">Our Products</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2D2D2D] mt-3 mb-4">Choose What Works for You</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Three powerful financial products designed to help you borrow, save, and grow your wealth.</p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-6">
          {products.map((product, i) => (
            <FadeIn key={product.subtitle} delay={i * 0.1}>
              <div className={`${product.color} rounded-3xl p-8 h-full flex flex-col card-lendvest border-0`}>
                <div className={`w-12 h-12 rounded-2xl ${product.color} flex items-center justify-center mb-6`}>
                  <product.icon className={`w-6 h-6 ${product.iconColor}`} />
                </div>
                <span className="text-xs font-semibold text-[#52B27E] uppercase tracking-wider mb-2">{product.subtitle}</span>
                <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">{product.title}</h3>
                <p className="text-gray-500 text-sm mb-6 flex-1">{product.desc}</p>
                <div className="flex items-center justify-between pt-4 border-t border-gray-200/60">
                  <div>
                    <div className="text-lg font-bold text-[#2D2D2D]">{product.max}</div>
                    <div className="text-xs text-gray-400">{product.rate}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#52B27E]" />
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Statistics Section ─────────────────────────────────────────
function StatsSection() {
  const stats = [
    { value: "₦50B+", label: "Loans Disbursed", icon: Banknote },
    { value: "1M+", label: "Registered Users", icon: Users },
    { value: "4.5★", label: "App Store Rating", icon: Star },
    { value: "10+", label: "Years of Service", icon: Award },
  ];

  return (
    <section className="section-padding bg-[#F6FCF8]">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <FadeIn>
            <div className="rounded-3xl overflow-hidden h-[500px]">
              <img src="/family-home.jpg" alt="Family" className="w-full h-full object-cover" />
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div>
              <span className="text-xs font-semibold text-[#52B27E] uppercase tracking-wider">Trusted by Thousands</span>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#2D2D2D] mt-3 mb-4">
                Nigeria's Most Trusted<br />Fintech Platform
              </h2>
              <div className="w-16 h-1 bg-[#52B27E] rounded-full mb-8" />

              <div className="grid grid-cols-2 gap-6">
                {stats.map((stat, i) => (
                  <div key={i} className="bg-white rounded-2xl p-6 card-lendvest border-0">
                    <stat.icon className="w-5 h-5 text-[#52B27E] mb-3" />
                    <div className="text-2xl font-bold text-[#52B27E]">{stat.value}</div>
                    <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#52B27E]" />
                <span className="text-sm text-gray-600">Licensed by the Central Bank of Nigeria</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <CheckCircle2 className="w-5 h-5 text-[#52B27E]" />
                <span className="text-sm text-gray-600">All deposits insured by NDIC</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── Interest Rates Section ─────────────────────────────────────
function RatesSection() {
  const navigate = useNavigate();
  return (
    <section id="rates" className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2D2D2D] mb-4">Your Money Should Work for You</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Compare our competitive rates and choose the best savings option for your goals.</p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <FadeIn delay={0.1}>
            <div className="bg-[#F6FCF8] rounded-3xl p-8 card-lendvest border-0">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#52B27E]/10 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#52B27E]" />
                </div>
                <span className="font-semibold text-[#2D2D2D]">LendVault</span>
              </div>
              <div className="text-5xl font-bold text-[#52B27E] mb-1">28%</div>
              <div className="text-sm text-gray-500 mb-6">per annum</div>
              <p className="text-gray-600 text-sm mb-6">
                Fixed savings, fixed returns. Lock your funds for 1–24 months and watch your money grow with monthly compounding.
              </p>
              <div className="space-y-2 mb-8">
                {["Monthly compounding", "No hidden charges", "NDIC insured", "Interest UPFRONT or at maturity"].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-[#52B27E]" />
                    {item}
                  </div>
                ))}
              </div>
              <button onClick={() => navigate("/dashboard/investments")} className="btn-outline w-full text-center">
                Start Saving
              </button>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="bg-white rounded-3xl p-8 card-lendvest border border-[#52B27E]/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#52B27E]/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-[#52B27E]" />
                </div>
                <span className="font-semibold text-[#2D2D2D]">Target Savings</span>
              </div>
              <div className="text-5xl font-bold text-[#52B27E] mb-1">18%</div>
              <div className="text-sm text-gray-500 mb-6">per annum</div>
              <p className="text-gray-600 text-sm mb-6">
                Flexible savings with daily interest. Withdraw anytime without penalties. Perfect for emergency funds and short-term goals.
              </p>
              <div className="space-y-2 mb-8">
                {["Daily interest payouts", "Withdraw anytime", "No lock-in period", "Minimum ₦20,000"].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-[#52B27E]" />
                    {item}
                  </div>
                ))}
              </div>
              <button onClick={() => navigate("/dashboard/savings")} className="btn-primary w-full text-center">
                Open Target Savings
              </button>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── Loan Calculator Section ────────────────────────────────────
function LoanCalculatorSection() {
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(12);
  const navigate = useNavigate();

  const monthlyRate = 35.76 / 100 / 12;
  const monthlyPayment = Math.round(
    (amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
    (Math.pow(1 + monthlyRate, tenure) - 1)
  );
  const totalRepayable = monthlyPayment * tenure;
  const totalInterest = totalRepayable - amount;

  return (
    <section id="calculator" className="section-padding bg-[#F6FCF8]">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <FadeIn>
            <span className="text-xs font-semibold text-[#52B27E] uppercase tracking-wider">Loan Calculator</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2D2D2D] mt-3 mb-4">
              Plan Your Loan<br />Repayment
            </h2>
            <p className="text-gray-500 mb-8">Use our loan calculator to estimate your monthly repayment based on your desired loan amount and tenure.</p>

            <div className="bg-white rounded-3xl p-8 shadow-sm">
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Loan Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₦</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#52B27E] focus:ring-2 focus:ring-[#52B27E]/20 outline-none transition-all text-lg font-semibold"
                    min={50000}
                    max={6000000}
                    step={50000}
                  />
                </div>
                <input
                  type="range"
                  min={50000}
                  max={6000000}
                  step={50000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full mt-3 accent-[#52B27E]"
                />
              </div>

              <div className="mb-8">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Tenure: {tenure} months</label>
                <input
                  type="range"
                  min={3}
                  max={24}
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-full accent-[#52B27E]"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>3 months</span>
                  <span>24 months</span>
                </div>
              </div>

              <div className="bg-[#F6FCF8] rounded-2xl p-6">
                <div className="text-sm text-gray-500 mb-1">Monthly Repayment</div>
                <div className="text-3xl font-bold text-[#52B27E]">₦{monthlyPayment.toLocaleString()}</div>
                <div className="flex justify-between mt-4 text-sm">
                  <span className="text-gray-500">Total repayment</span>
                  <span className="font-semibold text-[#2D2D2D]">₦{totalRepayable.toLocaleString()}</span>
                </div>
                <div className="flex justify-between mt-1 text-sm">
                  <span className="text-gray-500">Total interest</span>
                  <span className="font-semibold text-[#2D2D2D]">₦{totalInterest.toLocaleString()}</span>
                </div>
                <div className="flex justify-between mt-1 text-sm">
                  <span className="text-gray-500">Interest rate</span>
                  <span className="font-semibold text-[#2D2D2D]">35.76% APR</span>
                </div>
              </div>

              <button onClick={() => navigate("/register")} className="btn-primary w-full mt-6">
                Apply for Loan
              </button>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="rounded-3xl overflow-hidden h-[500px]">
              <img src="/product-float.jpg" alt="Financial growth" className="w-full h-full object-cover" />
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── How It Works Section ───────────────────────────────────────
function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    {
      num: 1,
      title: "Apply Online",
      desc: "Fill out our simple application form in minutes. No paperwork, no branch visits. Just your phone and a few details.",
      icon: Smartphone,
    },
    {
      num: 2,
      title: "Verify Identity",
      desc: "Upload your government ID and proof of address. Our system verifies everything digitally.",
      icon: FileCheck,
    },
    {
      num: 3,
      title: "Get Approved",
      desc: "Receive a decision within minutes to 24 hours. We assess your profile using advanced credit scoring.",
      icon: CheckCircle2,
    },
    {
      num: 4,
      title: "Receive Funds",
      desc: "Once approved, funds are disbursed directly to your linked bank account within 10 minutes to 24 hours.",
      icon: Banknote,
    },
  ];

  return (
    <section id="how-it-works" className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-[#52B27E] uppercase tracking-wider">Simple Process</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2D2D2D] mt-3 mb-4">How It Works</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Four easy steps to access loans, savings, and investments.</p>
          </div>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          <FadeIn>
            <div className="flex flex-col gap-4">
              {steps.map((step, i) => (
                <button
                  key={step.num}
                  onClick={() => setActiveStep(i)}
                  className={`flex items-start gap-4 p-5 rounded-2xl text-left transition-all ${
                    activeStep === i ? "bg-[#F6FCF8] border-2 border-[#52B27E]/20" : "bg-white border-2 border-transparent hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    activeStep === i ? "bg-[#52B27E] text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    {activeStep > i ? <CheckCircle2 className="w-5 h-5" /> : step.num}
                  </div>
                  <div>
                    <h4 className={`font-semibold ${activeStep === i ? "text-[#52B27E]" : "text-[#2D2D2D]"}`}>{step.title}</h4>
                    {activeStep === i && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="text-sm text-gray-500 mt-1">
                        {step.desc}
                      </motion.p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="bg-[#F6FCF8] rounded-3xl p-8 flex flex-col items-center justify-center min-h-[300px]">
              {steps.map((step, i) => (
                activeStep === i && (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="text-center"
                  >
                    <step.icon className="w-16 h-16 text-[#52B27E] mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">Step {step.num}: {step.title}</h3>
                    <p className="text-gray-500 text-sm max-w-sm">{step.desc}</p>
                  </motion.div>
                )
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── CTA Section ────────────────────────────────────────────────
function CTASection() {
  const navigate = useNavigate();
  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <div className="gradient-green rounded-3xl p-12 lg:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 grid-pattern" />
            <div className="relative z-10">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">Take the First Step Today</h2>
              <p className="text-white/80 max-w-lg mx-auto mb-8">
                Whether you need a loan or want to grow your savings, we're here to help you achieve your financial goals.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button onClick={() => navigate("/dashboard/loans")} className="bg-white text-[#52B27E] px-8 py-3 rounded-full font-semibold text-sm hover:scale-[1.03] transition-transform">
                  Apply for Loan
                </button>
                <button onClick={() => navigate("/dashboard/savings")} className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-white/10 transition-colors">
                  Start Saving
                </button>
              </div>
              <p className="text-white/50 text-xs mt-8">Licensed by CBN | Deposits insured by NDIC</p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── Footer ─────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-[#18181B] text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="text-xl font-bold text-[#52B27E] mb-4">LendVest</div>
            <p className="text-sm text-white/60 mb-4">Your trusted financial partner for loans, savings, and investments.</p>
            <div className="flex gap-3">
              {["Twitter", "Instagram", "LinkedIn"].map((social) => (
                <div key={social} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs text-white/60 hover:bg-[#52B27E] hover:text-white transition-colors cursor-pointer">
                  {social[0]}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Products</h4>
            <ul className="space-y-2">
              {["Personal Loan", "Business Loan", "LendVault", "Target Savings"].map((item) => (
                <li key={item}><span className="text-sm text-white/60 hover:text-white transition-colors cursor-pointer">{item}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              {["About Us", "Careers", "Blog", "Press"].map((item) => (
                <li key={item}><span className="text-sm text-white/60 hover:text-white transition-colors cursor-pointer">{item}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              {["FAQs", "Contact Us", "Privacy Policy", "Terms of Service"].map((item) => (
                <li key={item}><span className="text-sm text-white/60 hover:text-white transition-colors cursor-pointer">{item}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/40">&copy; 2026 LendVest. All rights reserved.</p>
          <p className="text-xs text-white/40">Licensed by the Central Bank of Nigeria</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Home Page ──────────────────────────────────────────────────
export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <ProductsSection />
      <StatsSection />
      <RatesSection />
      <LoanCalculatorSection />
      <HowItWorksSection />
      <CTASection />
      <Footer />
    </div>
  );
}
