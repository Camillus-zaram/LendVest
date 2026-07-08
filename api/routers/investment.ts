import { z } from "zod";
import { createRouter, authedQuery, publicQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

function calculateCompoundInterest(principal: number, annualRate: number, months: number): number {
  const monthlyRate = annualRate / 100 / 12;
  return principal * Math.pow(1 + monthlyRate, months);
}

export const investmentRouter = createRouter({
  getProducts: publicQuery.query(async () => {
    const db = await getJsonDb();
    let products = db.data.investmentProducts
      .filter((p: any) => p.isActive)
      .sort((a: any, b: any) => a.durationMonths - b.durationMonths);

    if (products.length === 0) {
      const defaults = [
        { name: "LendVault 1 Month", durationMonths: 1, interestRate: "18.00", minAmount: "1000", description: "Short-term fixed savings at 18% per annum" },
        { name: "LendVault 3 Months", durationMonths: 3, interestRate: "22.00", minAmount: "1000", description: "Medium-term fixed savings at 22% per annum" },
        { name: "LendVault 6 Months", durationMonths: 6, interestRate: "25.00", minAmount: "1000", description: "Half-year fixed savings at 25% per annum" },
        { name: "LendVault 12 Months", durationMonths: 12, interestRate: "27.00", minAmount: "1000", description: "Annual fixed savings at 27% per annum" },
        { name: "LendVault 24 Months", durationMonths: 24, interestRate: "28.00", minAmount: "1000", description: "Long-term fixed savings at 28% per annum" },
      ];
      
      for (const p of defaults) {
        db.data.investmentProducts.push({
          id: generateId(db.data.investmentProducts),
          isActive: true,
          maxAmount: null,
          createdAt: Date.now(),
          ...p
        });
      }
      await db.write();
      
      products = db.data.investmentProducts
        .filter((p: any) => p.isActive)
        .sort((a: any, b: any) => a.durationMonths - b.durationMonths);
    }

    return { products };
  }),

  calculateReturns: publicQuery
    .input(z.object({
      amount: z.number().min(1000),
      durationMonths: z.number().min(1).max(24),
      payoutOption: z.enum(["UPFRONT", "AT_MATURITY"]),
    }))
    .query(async ({ input }) => {
      const db = await getJsonDb();
      const product = db.data.investmentProducts.find((p: any) => p.durationMonths === input.durationMonths);
      if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Product not found for this duration" });

      const rate = Number(product.interestRate);
      const totalReturns = calculateCompoundInterest(input.amount, rate, input.durationMonths);
      const interestEarned = totalReturns - input.amount;

      const monthlyBreakdown = [];
      let runningBalance = input.amount;
      const monthlyRate = rate / 100 / 12;
      for (let i = 1; i <= input.durationMonths; i++) {
        runningBalance = runningBalance * (1 + monthlyRate);
        monthlyBreakdown.push({ month: i, balance: Math.round(runningBalance * 100) / 100 });
      }

      return {
        totalReturns: Math.round(totalReturns * 100) / 100,
        interestEarned: Math.round(interestEarned * 100) / 100,
        interestRate: rate,
        monthlyBreakdown,
      };
    }),

  create: authedQuery
    .input(z.object({
      productId: z.number(),
      amount: z.number().min(1000),
      planName: z.string().min(1),
      payoutOption: z.enum(["UPFRONT", "AT_MATURITY"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const product = db.data.investmentProducts.find((p: any) => p.id === input.productId);
      if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Investment product not found" });

      const rate = Number(product.interestRate);
      const totalReturns = calculateCompoundInterest(input.amount, rate, product.durationMonths);
      const interestEarned = totalReturns - input.amount;

      const maturityDate = new Date();
      maturityDate.setMonth(maturityDate.getMonth() + product.durationMonths);

      const investmentId = generateId(db.data.investments);
      db.data.investments.push({
        id: investmentId,
        userId: ctx.user!.id,
        productId: input.productId,
        planName: input.planName,
        principalAmount: input.amount.toString(),
        interestRate: rate.toString(),
        durationMonths: product.durationMonths,
        payoutOption: input.payoutOption,
        expectedReturns: totalReturns.toString(),
        interestEarned: interestEarned.toString(),
        maturityDate: maturityDate.toISOString().split('T')[0],
        status: "ACTIVE",
        startedAt: Date.now(),
        maturedAt: null,
        withdrawnAt: null,
        createdAt: Date.now(),
      });

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: ctx.user!.id,
        type: "INVESTMENT_DEPOSIT",
        amount: input.amount.toString(),
        referenceId: investmentId,
        referenceType: "investments",
        description: `LendVault deposit: ${input.planName}`,
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });
      
      await db.write();

      return { success: true, investmentId };
    }),

  getInvestments: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const invList = db.data.investments
      .filter((i: any) => i.userId === ctx.user!.id)
      .sort((a: any, b: any) => b.createdAt - a.createdAt);

    const summary = {
      totalInvested: invList.reduce((sum: number, i: any) => sum + Number(i.principalAmount), 0),
      totalReturns: invList.reduce((sum: number, i: any) => sum + Number(i.expectedReturns), 0),
      activeCount: invList.filter((i: any) => i.status === "ACTIVE").length,
      maturedCount: invList.filter((i: any) => i.status === "MATURED").length,
    };

    return { investments: invList, summary };
  }),

  getInvestment: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const inv = db.data.investments.find((i: any) => i.id === input.id && i.userId === ctx.user!.id);
      if (!inv) throw new TRPCError({ code: "NOT_FOUND", message: "Investment not found" });
      return { investment: inv };
    }),

  withdraw: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const inv = db.data.investments.find((i: any) => i.id === input.id && i.userId === ctx.user!.id);
      if (!inv) throw new TRPCError({ code: "NOT_FOUND", message: "Investment not found" });
      if (inv.status !== "MATURED") throw new TRPCError({ code: "BAD_REQUEST", message: "Investment not yet matured" });

      inv.status = "WITHDRAWN";
      inv.withdrawnAt = Date.now();

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: ctx.user!.id,
        type: "INVESTMENT_WITHDRAWAL",
        amount: inv.expectedReturns,
        referenceId: input.id,
        referenceType: "investments",
        description: `LendVault withdrawal: ${inv.planName}`,
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });
      
      await db.write();

      return { success: true, message: "Withdrawal processed. Funds will be credited within 24 hours." };
    }),

  terminateEarly: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const inv = db.data.investments.find((i: any) => i.id === input.id && i.userId === ctx.user!.id);
      if (!inv) throw new TRPCError({ code: "NOT_FOUND", message: "Investment not found" });
      if (inv.status !== "ACTIVE") throw new TRPCError({ code: "BAD_REQUEST", message: "Can only terminate active investments" });

      const penaltyAmount = Number(inv.interestEarned) * 0.1;
      const refundAmount = Number(inv.principalAmount) + Number(inv.interestEarned) - penaltyAmount;

      inv.status = "EARLY_TERMINATED";
      inv.withdrawnAt = Date.now();
      await db.write();

      return { success: true, penaltyAmount: Math.round(penaltyAmount * 100) / 100, refundAmount: Math.round(refundAmount * 100) / 100 };
    }),
});
