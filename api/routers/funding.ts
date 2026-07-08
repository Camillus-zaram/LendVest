import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

export const fundingRouter = createRouter({
  getFundingSources: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const sources = db.data.fundingSources.filter((s: any) => s.userId === ctx.user!.id);
    return { sources };
  }),

  addBankAccount: authedQuery
    .input(z.object({
      bankName: z.string().min(1),
      accountNumber: z.string().min(10).max(10),
      accountName: z.string().min(1)
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      
      const existingSources = db.data.fundingSources.filter((s: any) => s.userId === ctx.user!.id);
      const isFirst = existingSources.length === 0;

      const newSource = {
        id: generateId(db.data.fundingSources),
        userId: ctx.user!.id,
        type: "BANK_ACCOUNT" as const,
        bankName: input.bankName,
        accountNumber: input.accountNumber,
        accountName: input.accountName,
        token: `tok_bank_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        isDefault: isFirst,
        createdAt: Date.now(),
      };

      db.data.fundingSources.push(newSource);
      await db.write();

      return { success: true, source: newSource };
    }),

  addDebitCard: authedQuery
    .input(z.object({
      cardNumber: z.string().min(16).max(19),
      expiryMonth: z.string().min(2).max(2),
      expiryYear: z.string().min(2).max(4),
      cvv: z.string().min(3).max(4)
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      
      const existingSources = db.data.fundingSources.filter((s: any) => s.userId === ctx.user!.id);
      const isFirst = existingSources.length === 0;

      const last4 = input.cardNumber.slice(-4);
      const firstDigit = input.cardNumber[0];
      const brand = firstDigit === "4" ? "Visa" : firstDigit === "5" ? "Mastercard" : "Card";

      const newSource = {
        id: generateId(db.data.fundingSources),
        userId: ctx.user!.id,
        type: "DEBIT_CARD" as const,
        cardBrand: brand,
        last4,
        expiryMonth: input.expiryMonth,
        expiryYear: input.expiryYear.length === 2 ? `20${input.expiryYear}` : input.expiryYear,
        token: `tok_card_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        isDefault: isFirst,
        createdAt: Date.now(),
      };

      db.data.fundingSources.push(newSource);
      await db.write();

      return { success: true, source: newSource };
    }),

  setDefault: authedQuery
    .input(z.object({ sourceId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      
      const userSources = db.data.fundingSources.filter((s: any) => s.userId === ctx.user!.id);
      const targetSource = userSources.find((s: any) => s.id === input.sourceId);

      if (!targetSource) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Funding source not found" });
      }

      for (const source of userSources) {
        source.isDefault = source.id === input.sourceId;
      }

      await db.write();
      return { success: true };
    }),

  removeSource: authedQuery
    .input(z.object({ sourceId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      
      const sourceIndex = db.data.fundingSources.findIndex((s: any) => s.id === input.sourceId && s.userId === ctx.user!.id);
      
      if (sourceIndex === -1) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Funding source not found" });
      }

      const source = db.data.fundingSources[sourceIndex];
      db.data.fundingSources.splice(sourceIndex, 1);

      // If we removed the default, make another one default if it exists
      if (source.isDefault) {
        const remaining = db.data.fundingSources.filter((s: any) => s.userId === ctx.user!.id);
        if (remaining.length > 0) {
          remaining[0].isDefault = true;
        }
      }

      await db.write();
      return { success: true };
    })
});
