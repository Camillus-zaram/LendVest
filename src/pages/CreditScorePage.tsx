import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { TrendingUp, AlertCircle, CheckCircle2, Star } from "lucide-react";

function getScoreColor(score: number): string {
  if (score >= 740) return "text-green-500";
  if (score >= 670) return "text-[#52B27E]";
  if (score >= 580) return "text-amber-500";
  return "text-red-500";
}

function getScoreBg(score: number): string {
  if (score >= 740) return "bg-green-50";
  if (score >= 670) return "bg-[#F6FCF8]";
  if (score >= 580) return "bg-amber-50";
  return "bg-red-50";
}

function getScoreRing(score: number): string {
  if (score >= 740) return "stroke-green-500";
  if (score >= 670) return "stroke-[#52B27E]";
  if (score >= 580) return "stroke-amber-500";
  return "stroke-red-500";
}

export default function CreditScorePage() {
  const { data, isLoading } = trpc.creditScore.getScore.useQuery();

  const score = data?.currentScore || 0;
  const maxScore = 850;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (score / maxScore) * circumference;

  return (
    <DashboardLayout>
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-[#52B27E] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          {/* Score Circle */}
          <div className="bg-white rounded-2xl p-8 card-lendvest border-0 text-center mb-6">
            <div className="relative w-56 h-56 mx-auto mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#f0f0f0" strokeWidth="12" />
                <circle cx="100" cy="100" r="90" fill="none" className={getScoreRing(score)} strokeWidth="12"
                  strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                  style={{ transition: "stroke-dashoffset 1s ease" }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-5xl font-bold ${getScoreColor(score)}`}>{score}</div>
                <div className="text-sm text-gray-400 mt-1">of {maxScore}</div>
              </div>
            </div>

            <div className={`inline-flex items-center gap-2 ${getScoreBg(score)} rounded-full px-4 py-2 mb-4`}>
              <Star className={`w-4 h-4 ${getScoreColor(score)}`} />
              <span className={`text-sm font-semibold ${getScoreColor(score)}`}>{data?.rating || "No Rating"}</span>
            </div>

            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              {score === 0
                ? "Your credit score journey starts here. Complete KYC verification and take a loan to build your credit history."
                : `Your credit score is ${data?.rating?.toLowerCase()}. Keep making on-time payments to improve your score.`}
            </p>
          </div>

          {/* Factors */}
          <div className="bg-white rounded-2xl p-6 card-lendvest border-0 mb-6">
            <h3 className="font-semibold text-[#2D2D2D] mb-4">Score Factors</h3>
            <div className="space-y-3">
              {data?.factors?.map((factor, i) => (
                <div key={i} className="flex items-start gap-3">
                  {score > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-[#52B27E] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <span className="text-sm text-gray-600">{factor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* How to Improve */}
          <div className="bg-gradient-to-r from-[#52B27E] to-[#3D8F62] rounded-2xl p-6 text-white">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" /> How to Improve Your Score
            </h3>
            <div className="space-y-2 text-sm text-white/90">
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0">1.</span>
                <span>Complete KYC verification (+50 points)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0">2.</span>
                <span>Take and repay a loan on time (+100 points for first repayment)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0">3.</span>
                <span>Maintain consistent on-time payments (+25 points/month)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0">4.</span>
                <span>Fully repay your loan (+75 points)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
