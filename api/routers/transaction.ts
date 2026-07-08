import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

export const transactionRouter = createRouter({
  getHistory: authedQuery
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      type: z.string().optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      let allTx = db.data.transactions.filter((t: any) => t.userId === ctx.user!.id);

      const txList = allTx
        .sort((a: any, b: any) => b.createdAt - a.createdAt)
        .slice(offset, offset + limit);

      // Calculate summary
      const totalIn = allTx
        .filter((t: any) => ["LOAN_DISBURSEMENT", "INVESTMENT_WITHDRAWAL", "SAVINGS_DEPOSIT", "SAVINGS_INTEREST"].includes(t.type))
        .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

      const totalOut = allTx
        .filter((t: any) => ["LOAN_REPAYMENT", "INVESTMENT_DEPOSIT", "SAVINGS_WITHDRAWAL"].includes(t.type))
        .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

      return { transactions: txList, total: allTx.length, summary: { totalIn, totalOut } };
    }),

  getTransaction: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const tx = db.data.transactions.find((t: any) => t.id === input.id && t.userId === ctx.user!.id);
      if (!tx) throw new TRPCError({ code: "NOT_FOUND", message: "Transaction not found" });
      return { transaction: tx };
    }),
});
