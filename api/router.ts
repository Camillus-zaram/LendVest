import { customAuthRouter } from "./routers/custom-auth";
import { kycRouter } from "./routers/kyc";
import { loanRouter } from "./routers/loan";
import { investmentRouter } from "./routers/investment";
import { savingsRouter } from "./routers/savings";
import { transactionRouter } from "./routers/transaction";
import { creditScoreRouter } from "./routers/credit-score";
import { businessRouter } from "./routers/business";
import { dashboardRouter } from "./routers/dashboard";
import { lenderRouter } from "./routers/lender";
import { fundingRouter } from "./routers/funding";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  customAuth: customAuthRouter,
  kyc: kycRouter,
  loan: loanRouter,
  investment: investmentRouter,
  savings: savingsRouter,
  transaction: transactionRouter,
  creditScore: creditScoreRouter,
  business: businessRouter,
  dashboard: dashboardRouter,
  lender: lenderRouter,
  funding: fundingRouter,
});

export type AppRouter = typeof appRouter;
