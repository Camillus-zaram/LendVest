import { z } from "zod";
import { createRouter, authedQuery, publicQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

const APR = 35.76;

function calculateMonthlyPayment(principal: number, annualRate: number, months: number): number {
  const monthlyRate = annualRate / 100 / 12;
  const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
  return Math.round(payment * 100) / 100;
}

export const loanRouter = createRouter({
  checkEligibility: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

    const reasons: string[] = [];
    let eligible = true;

    if (!user.monthlyIncome || Number(user.monthlyIncome) < 150000) {
      eligible = false;
      reasons.push("Minimum monthly income of \u20a6150,000 required");
    }
    if (!user.bvn) {
      eligible = false;
      reasons.push("BVN verification required");
    }
    if (!user.nin) {
      eligible = false;
      reasons.push("NIN verification required");
    }
    if (user.kycStatus !== "VERIFIED") {
      eligible = false;
      reasons.push("KYC verification required");
    }

    const maxAmount = user.monthlyIncome
      ? Math.min(Number(user.monthlyIncome) * 10, 6000000)
      : 0;

    return { eligible, reasons, maxAmount };
  }),

  calculate: publicQuery
    .input(z.object({ amount: z.number().min(1000), tenureMonths: z.number().min(3).max(24) }))
    .query(({ input }) => {
      const monthlyRepayment = calculateMonthlyPayment(input.amount, APR, input.tenureMonths);
      const totalRepayable = monthlyRepayment * input.tenureMonths;
      const totalInterest = totalRepayable - input.amount;

      return {
        monthlyRepayment,
        totalRepayable: Math.round(totalRepayable * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
        interestRate: APR,
      };
    }),

  submitApplication: authedQuery
    .input(z.object({
      loanType: z.enum(["PERSONAL", "BUSINESS"]),
      amount: z.number().min(1000).max(6000000),
      tenureMonths: z.number().min(3).max(24),
      purpose: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const monthlyRepayment = calculateMonthlyPayment(input.amount, APR, input.tenureMonths);
      const totalRepayable = monthlyRepayment * input.tenureMonths;

      const applicationId = generateId(db.data.loanApplications);
      db.data.loanApplications.push({
        id: applicationId,
        userId: ctx.user!.id,
        loanType: input.loanType,
        requestedAmount: input.amount.toString(),
        approvedAmount: null,
        tenureMonths: input.tenureMonths,
        interestRate: APR.toString(),
        monthlyRepayment: monthlyRepayment.toString(),
        totalRepayable: totalRepayable.toString(),
        purpose: input.purpose || null,
        status: "SUBMITTED",
        rejectionReason: null,
        reviewedBy: null,
        submittedAt: Date.now(),
        reviewedAt: null,
        disbursedAt: null,
        dueDate: null,
      });

      await db.write();

      return { success: true, applicationId };
    }),

  getApplications: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const applications = db.data.loanApplications
      .filter((a: any) => a.userId === ctx.user!.id)
      .sort((a: any, b: any) => b.submittedAt - a.submittedAt);
    return { applications };
  }),

  getApplication: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const app = db.data.loanApplications.find((a: any) => a.id === input.id && a.userId === ctx.user!.id);
      if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
      return { application: app };
    }),

  cancelApplication: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const app = db.data.loanApplications.find((a: any) => a.id === input.id && a.userId === ctx.user!.id);
      if (app) {
        app.status = "CLOSED";
        await db.write();
      }
      return { success: true };
    }),

  getLoans: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const loanList = db.data.loans
      .filter((l: any) => l.userId === ctx.user!.id)
      .sort((a: any, b: any) => b.createdAt - a.createdAt);

    const summary = {
      totalBorrowed: loanList.reduce((sum: number, l: any) => sum + Number(l.principalAmount), 0),
      totalPaid: loanList.reduce((sum: number, l: any) => sum + Number(l.totalPaid || 0), 0),
      totalOutstanding: loanList.reduce((sum: number, l: any) => sum + Number(l.remainingBalance), 0),
      activeCount: loanList.filter((l: any) => l.status === "ACTIVE").length,
    };

    return { loans: loanList, summary };
  }),

  getLoan: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const loan = db.data.loans.find((l: any) => l.id === input.id && l.userId === ctx.user!.id);
      if (!loan) throw new TRPCError({ code: "NOT_FOUND", message: "Loan not found" });

      const repayments = db.data.loanRepayments
        .filter((r: any) => r.loanId === loan.id)
        .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

      return { loan, repayments };
    }),

  makeRepayment: authedQuery
    .input(z.object({
      loanId: z.number(),
      amount: z.number().positive(),
      paymentMethod: z.enum(["AUTO_DEBIT", "MANUAL_TRANSFER", "CASH_DEPOSIT", "CHEQUE"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const loan = db.data.loans.find((l: any) => l.id === input.loanId && l.userId === ctx.user!.id);
      if (!loan) throw new TRPCError({ code: "NOT_FOUND", message: "Loan not found" });

      const newTotalPaid = Number(loan.totalPaid || 0) + input.amount;
      const newBalance = Number(loan.remainingBalance) - input.amount;
      const interestPortion = input.amount * (Number(loan.interestRate) / 100 / 12);
      const principalPortion = input.amount - interestPortion;

      db.data.loanRepayments.push({
        id: generateId(db.data.loanRepayments),
        loanId: input.loanId,
        userId: ctx.user!.id,
        amount: input.amount.toString(),
        principalPortion: principalPortion.toString(),
        interestPortion: interestPortion.toString(),
        paymentMethod: input.paymentMethod,
        status: "COMPLETED",
        dueDate: loan.nextDueDate,
        paidAt: Date.now(),
        reference: null,
        createdAt: Date.now(),
      });

      loan.totalPaid = newTotalPaid.toString();
      loan.remainingBalance = Math.max(0, newBalance).toString();
      if (newBalance <= 0) {
        loan.status = "SETTLED";
      }

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: ctx.user!.id,
        type: "LOAN_REPAYMENT",
        amount: input.amount.toString(),
        referenceId: input.loanId,
        referenceType: "loans",
        description: `Loan repayment for Loan #${input.loanId}`,
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });

      if (newBalance <= 0) {
        const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
        if (user) {
          const currentScore = user.creditScore || 0;
          const newScore = Math.min(850, currentScore + 75);
          user.creditScore = newScore;
          
          db.data.creditScores.push({
            id: generateId(db.data.creditScores),
            userId: ctx.user!.id,
            score: newScore,
            factors: JSON.stringify(["Loan fully repaid — score increased"]),
            source: "LENDVEST",
            reportedAt: Date.now()
          });
        }
      }

      await db.write();

      return { success: true };
    }),

  getRepaymentSchedule: authedQuery
    .input(z.object({ loanId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const schedule = db.data.loanRepayments
        .filter((r: any) => r.loanId === input.loanId && r.userId === ctx.user!.id)
        .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      return { schedule };
    }),
});
