import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb } from "../queries/json-db";

function getRating(score: number): string {
  if (score >= 800) return "Excellent";
  if (score >= 740) return "Very Good";
  if (score >= 670) return "Good";
  if (score >= 580) return "Fair";
  return "Poor";
}

export const creditScoreRouter = createRouter({
  getScore: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    
    const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
    const currentScore = user?.creditScore || 0;

    const history = db.data.creditScores
      .filter((c: any) => c.userId === ctx.user!.id)
      .sort((a: any, b: any) => b.reportedAt - a.reportedAt)
      .slice(0, 12);

    const factors = currentScore === 0
      ? ["New account — no credit history yet", "Complete KYC verification to build score", "Take and repay a loan to establish credit"]
      : currentScore < 580
        ? ["Late payments detected", "High credit utilization", "Limited credit history"]
        : currentScore < 670
          ? ["Some late payments", "Moderate credit utilization", "Building credit history"]
          : currentScore < 740
            ? ["Good payment history", "Low credit utilization", "Diverse credit mix"]
            : ["Excellent payment history", "Low credit utilization", "Long credit history"];

    return {
      currentScore,
      history,
      factors,
      rating: getRating(currentScore),
    };
  }),

  getHistory: authedQuery
    .input(z.object({ months: z.number().min(1).max(24).default(12) }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const months = input?.months || 12;
      
      const history = db.data.creditScores
        .filter((c: any) => c.userId === ctx.user!.id)
        .sort((a: any, b: any) => b.reportedAt - a.reportedAt)
        .slice(0, months);
        
      return { history };
    }),
});
