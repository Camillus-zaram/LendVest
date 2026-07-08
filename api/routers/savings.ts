import { z } from "zod";
import { createRouter, authedQuery, publicQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

const TARGETSAVING_RATE = 18.0;
const DAILY_RATE = TARGETSAVING_RATE / 100 / 365;

export const savingsRouter = createRouter({
  getAccounts: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const accounts = db.data.savingsAccounts.filter((a: any) => a.userId === ctx.user!.id);
    
    // Get recent transactions for all user accounts
    const accountIds = accounts.map((a: any) => a.id);
    const recentTransactions = db.data.savingsTransactions
      .filter((t: any) => accountIds.includes(t.accountId))
      .sort((a: any, b: any) => b.createdAt - a.createdAt)
      .slice(0, 10);

    return { accounts, recentTransactions };
  }),

  getAccount: authedQuery
    .input(z.object({ accountId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const account = db.data.savingsAccounts.find((a: any) => a.id === input.accountId && a.userId === ctx.user!.id);
      
      if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "Account not found" });

      const recentTransactions = db.data.savingsTransactions
        .filter((t: any) => t.accountId === account.id)
        .sort((a: any, b: any) => b.createdAt - a.createdAt)
        .slice(0, 10);

      return { account, recentTransactions };
    }),

  calculateInterest: publicQuery
    .input(z.object({ amount: z.number().min(0), days: z.number().min(1) }))
    .query(({ input }) => {
      const dailyInterest = input.amount * DAILY_RATE;
      const totalInterest = dailyInterest * input.days;
      return {
        totalInterest: Math.round(totalInterest * 100) / 100,
        dailyRate: DAILY_RATE,
        annualRate: TARGETSAVING_RATE,
      };
    }),

  createAccount: authedQuery
    .input(z.object({
      planName: z.string().min(1),
      targetAmount: z.number().min(1000),
      durationMonths: z.number().min(1).max(24),
      frequency: z.enum(["WEEKLY", "MONTHLY"]),
      autoDebitDate: z.number().min(1).max(28),
      initialDeposit: z.number().min(0),
      fundingSourceId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const accountId = generateId(db.data.savingsAccounts);
      const startDate = Date.now();
      // Rough approximation of months to ms
      const maturityDate = startDate + (input.durationMonths * 30 * 24 * 60 * 60 * 1000);

      db.data.savingsAccounts.push({
        id: accountId,
        userId: ctx.user!.id,
        planName: input.planName,
        targetAmount: input.targetAmount.toString(),
        durationMonths: input.durationMonths,
        frequency: input.frequency,
        autoDebitDate: input.autoDebitDate,
        initialDeposit: input.initialDeposit.toString(),
        startDate,
        maturityDate,
        fundingSourceId: input.fundingSourceId || null,
        balance: input.initialDeposit.toString(),
        totalDeposited: input.initialDeposit.toString(),
        interestRate: TARGETSAVING_RATE.toString(),
        totalWithdrawn: "0",
        totalInterestEarned: "0",
        status: "ACTIVE",
        minBalance: "0",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      if (input.initialDeposit > 0) {
        db.data.savingsTransactions.push({
          id: generateId(db.data.savingsTransactions),
          accountId,
          userId: ctx.user!.id,
          type: "DEPOSIT",
          amount: input.initialDeposit.toString(),
          balanceAfter: input.initialDeposit.toString(),
          description: "Initial deposit",
          reference: null,
          createdAt: Date.now(),
        });

        db.data.transactions.push({
          id: generateId(db.data.transactions),
          userId: ctx.user!.id,
          type: "SAVINGS_DEPOSIT",
          amount: input.initialDeposit.toString(),
          referenceId: accountId,
          referenceType: "savings_accounts",
          description: `Target Saving initial deposit for ${input.planName}`,
          status: "COMPLETED",
          metadata: null,
          createdAt: Date.now(),
        });
      }

      await db.write();

      return { success: true, accountId };
    }),

  deposit: authedQuery
    .input(z.object({
      accountId: z.number(),
      amount: z.number().min(100),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const account = db.data.savingsAccounts.find((a: any) => a.id === input.accountId && a.userId === ctx.user!.id);
      if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "Target Saving account not found." });

      const newBalance = Number(account.balance) + input.amount;
      const newTotalDeposited = Number(account.totalDeposited) + input.amount;

      account.balance = newBalance.toString();
      account.totalDeposited = newTotalDeposited.toString();
      account.updatedAt = Date.now();

      db.data.savingsTransactions.push({
        id: generateId(db.data.savingsTransactions),
        accountId: account.id,
        userId: ctx.user!.id,
        type: "DEPOSIT",
        amount: input.amount.toString(),
        balanceAfter: newBalance.toString(),
        description: input.description || "Deposit",
        reference: null,
        createdAt: Date.now(),
      });

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: ctx.user!.id,
        type: "SAVINGS_DEPOSIT",
        amount: input.amount.toString(),
        referenceId: account.id,
        referenceType: "savings_accounts",
        description: input.description || "Target Saving deposit",
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });

      await db.write();

      return { success: true, newBalance: Math.round(newBalance * 100) / 100 };
    }),

  withdraw: authedQuery
    .input(z.object({
      accountId: z.number(),
      amount: z.number().positive(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const account = db.data.savingsAccounts.find((a: any) => a.id === input.accountId && a.userId === ctx.user!.id);
      if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "Target Saving account not found" });
      
      // Lock funds until maturity
      if (Date.now() < account.maturityDate) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Funds are locked until maturity date" });
      }

      if (Number(account.balance) < input.amount) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient balance" });
      }

      const newBalance = Number(account.balance) - input.amount;
      const newTotalWithdrawn = Number(account.totalWithdrawn) + input.amount;

      account.balance = newBalance.toString();
      account.totalWithdrawn = newTotalWithdrawn.toString();
      account.updatedAt = Date.now();

      // If fully withdrawn, maybe mark as COMPLETED
      if (newBalance === 0) {
        account.status = "COMPLETED";
      }

      db.data.savingsTransactions.push({
        id: generateId(db.data.savingsTransactions),
        accountId: account.id,
        userId: ctx.user!.id,
        type: "WITHDRAWAL",
        amount: input.amount.toString(),
        balanceAfter: newBalance.toString(),
        description: input.description || "Withdrawal at maturity",
        reference: null,
        createdAt: Date.now(),
      });

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: ctx.user!.id,
        type: "SAVINGS_WITHDRAWAL",
        amount: input.amount.toString(),
        referenceId: account.id,
        referenceType: "savings_accounts",
        description: input.description || "Target Saving withdrawal",
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });

      await db.write();

      return { success: true, newBalance: Math.round(newBalance * 100) / 100 };
    }),

  getTransactions: authedQuery
    .input(z.object({
      accountId: z.number(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const limit = input.limit || 20;
      const offset = input.offset || 0;

      const account = db.data.savingsAccounts.find((a: any) => a.id === input.accountId && a.userId === ctx.user!.id);
      if (!account) return { transactions: [], total: 0 };

      const allTx = db.data.savingsTransactions.filter((t: any) => t.accountId === account.id);
      const txList = allTx
        .sort((a: any, b: any) => b.createdAt - a.createdAt)
        .slice(offset, offset + limit);

      return { transactions: txList, total: allTx.length };
    }),

  updatePlanName: authedQuery
    .input(z.object({ accountId: z.number(), planName: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const account = db.data.savingsAccounts.find((a: any) => a.id === input.accountId && a.userId === ctx.user!.id);
      if (account) {
        account.planName = input.planName;
        account.updatedAt = Date.now();
        await db.write();
      }
      return { success: true };
    }),
});
