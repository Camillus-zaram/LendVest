import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

export const businessRouter = createRouter({
  create: authedQuery
    .input(z.object({
      businessName: z.string().min(2),
      businessType: z.enum(["SOLE_PROPRIETORSHIP", "PARTNERSHIP", "LIMITED_LIABILITY", "ENTERPRISE"]),
      rcNumber: z.string().optional(),
      taxId: z.string().optional(),
      industry: z.string().optional(),
      yearEstablished: z.number().optional(),
      annualRevenue: z.number().optional(),
      employeeCount: z.number().optional(),
      website: z.string().url().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();

      // Check if business profile already exists
      const existing = db.data.businesses.find((b: any) => b.userId === ctx.user!.id);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "Business profile already exists" });
      }

      // Update user role to LENDER
      const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
      if (user) {
        user.role = "LENDER";
      }

      const businessId = generateId(db.data.businesses);
      db.data.businesses.push({
        id: businessId,
        userId: ctx.user!.id,
        businessName: input.businessName,
        businessType: input.businessType,
        rcNumber: input.rcNumber || null,
        taxId: input.taxId || null,
        industry: input.industry || null,
        yearEstablished: input.yearEstablished || null,
        annualRevenue: input.annualRevenue?.toString() || null,
        employeeCount: input.employeeCount || null,
        website: input.website || null,
        description: input.description || null,
        verified: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      await db.write();

      return { success: true, businessId };
    }),

  getProfile: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const business = db.data.businesses.find((b: any) => b.userId === ctx.user!.id);
    if (!business) return { business: null };
    return { business };
  }),

  update: authedQuery
    .input(z.object({
      businessName: z.string().min(2).optional(),
      industry: z.string().optional(),
      annualRevenue: z.number().optional(),
      employeeCount: z.number().optional(),
      website: z.string().url().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const business = db.data.businesses.find((b: any) => b.userId === ctx.user!.id);
      
      if (business) {
        if (input.businessName !== undefined) business.businessName = input.businessName;
        if (input.industry !== undefined) business.industry = input.industry;
        if (input.annualRevenue !== undefined) business.annualRevenue = input.annualRevenue.toString();
        if (input.employeeCount !== undefined) business.employeeCount = input.employeeCount;
        if (input.website !== undefined) business.website = input.website;
        if (input.description !== undefined) business.description = input.description;
        
        business.updatedAt = Date.now();
        await db.write();
      }

      return { success: true, business: business || null };
    }),

  getVerificationStatus: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const business = db.data.businesses.find((b: any) => b.userId === ctx.user!.id);

    if (!business) {
      return { verified: false, requirements: ["Create a business profile first"] };
    }

    const requirements: string[] = [];
    if (!business.rcNumber) requirements.push("Provide CAC registration number (RC Number)");
    if (!business.taxId) requirements.push("Provide Tax Identification Number (TIN)");
    if (!business.verified) requirements.push("Awaiting verification review");

    return { verified: business.verified, requirements };
  }),
});
