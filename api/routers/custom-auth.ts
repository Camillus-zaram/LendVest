import { z } from "zod";
import bcrypt from "bcryptjs";
import { createRouter, publicQuery, authedQuery } from "../middleware";
import { signToken } from "../lib/jwt";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; expires: number }>();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function getNigerianPhone(phone: string): string {
  let cleaned = phone.replace(/\s/g, "").replace(/\+/g, "");
  if (cleaned.startsWith("0") && cleaned.length === 11) {
    cleaned = "234" + cleaned.slice(1);
  }
  if (!cleaned.startsWith("234")) {
    cleaned = "234" + cleaned;
  }
  return cleaned;
}

export const customAuthRouter = createRouter({
  register: publicQuery
    .input(
      z.object({
        email: z.string().email().optional(),
        phone: z.string().min(10).optional(),
        password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain uppercase, lowercase, and number"),
        fullName: z.string().min(2),
      }).refine((data) => data.email || data.phone, "Either email or phone is required")
    )
    .mutation(async ({ input }) => {
      const db = await getJsonDb();

      // Check if user already exists
      if (input.email) {
        const existing = db.data.users.find((u: any) => u.email === input.email);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
      }
      if (input.phone) {
        const phone = getNigerianPhone(input.phone);
        const existing = db.data.users.find((u: any) => u.phone === phone);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Phone number already registered" });
      }

      const hashedPassword = await bcrypt.hash(input.password, 12);
      const phone = input.phone ? getNigerianPhone(input.phone) : null;
      
      const userId = generateId(db.data.users);
      db.data.users.push({
        id: userId,
        unionId: null,
        email: input.email || null,
        phone: phone,
        password: hashedPassword,
        fullName: input.fullName,
        dateOfBirth: null,
        bvn: null,
        nin: null,
        address: null,
        city: null,
        state: null,
        monthlyIncome: null,
        employerName: null,
        jobTitle: null,
        bankName: null,
        bankAccountNumber: null,
        bankAccountName: null,
        role: "CUSTOMER",
        kycStatus: "PENDING",
        creditScore: 0,
        isEmailVerified: false,
        isPhoneVerified: false,
        avatar: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastSignInAt: Date.now(),
      });

      // Create initial credit score
      db.data.creditScores.push({
        id: generateId(db.data.creditScores),
        userId,
        score: 0,
        factors: JSON.stringify(["New account - no credit history"]),
        source: "LENDVEST",
        reportedAt: Date.now()
      });
      
      await db.write();

      const token = await signToken({
        userId,
        email: input.email,
        phone: phone,
        role: "CUSTOMER",
        type: "custom",
      });

      return { success: true, token, userId, message: "Registration successful" };
    }),

  login: publicQuery
    .input(
      z.object({
        email: z.string().email().optional(),
        phone: z.string().optional(),
        password: z.string(),
      }).refine((data) => data.email || data.phone, "Either email or phone is required")
    )
    .mutation(async ({ input }) => {
      const db = await getJsonDb();
      let user;

      if (input.email) {
        user = db.data.users.find((u: any) => u.email === input.email);
      } else if (input.phone) {
        const phone = getNigerianPhone(input.phone);
        user = db.data.users.find((u: any) => u.phone === phone);
      }

      if (!user || !user.password) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(input.password, user.password);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      }

      // Update last sign in
      user.lastSignInAt = Date.now();
      await db.write();

      const token = await signToken({
        userId: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        type: "custom",
      });

      return { success: true, token, user: { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role } };
    }),

  forgotPassword: publicQuery
    .input(z.object({
      email: z.string().email().optional(),
      phone: z.string().optional(),
    }).refine((data) => data.email || data.phone, "Either email or phone is required"))
    .mutation(async ({ input }) => {
      const identifier = input.email || getNigerianPhone(input.phone!);
      const otp = generateOtp();
      otpStore.set(identifier, { otp, expires: Date.now() + 10 * 60 * 1000 });

      console.log(`[OTP] Password reset OTP for ${identifier}: ${otp}`);

      return { success: true, message: "OTP sent. Check your email/phone." };
    }),

  resetPassword: publicQuery
    .input(z.object({
      identifier: z.string(),
      otp: z.string().length(6),
      newPassword: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    }))
    .mutation(async ({ input }) => {
      const stored = otpStore.get(input.identifier);
      if (!stored || stored.otp !== input.otp || stored.expires < Date.now()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired OTP" });
      }

      const db = await getJsonDb();
      const hashedPassword = await bcrypt.hash(input.newPassword, 12);

      let user;
      if (input.identifier.includes("@")) {
        user = db.data.users.find((u: any) => u.email === input.identifier);
      } else {
        user = db.data.users.find((u: any) => u.phone === getNigerianPhone(input.identifier));
      }
      
      if (user) {
        user.password = hashedPassword;
        await db.write();
      }

      otpStore.delete(input.identifier);
      return { success: true, message: "Password reset successful" };
    }),

  verifyOtp: publicQuery
    .input(z.object({
      phone: z.string(),
      otp: z.string().length(6),
    }))
    .mutation(async ({ input }) => {
      const phone = getNigerianPhone(input.phone);
      const stored = otpStore.get(phone);
      if (!stored || stored.otp !== input.otp || stored.expires < Date.now()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired OTP" });
      }

      const db = await getJsonDb();
      const user = db.data.users.find((u: any) => u.phone === phone);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      user.isPhoneVerified = true;
      await db.write();

      const token = await signToken({
        userId: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        type: "custom",
      });

      otpStore.delete(phone);
      return { success: true, token };
    }),

  resendOtp: publicQuery
    .input(z.object({ phone: z.string() }))
    .mutation(async ({ input }) => {
      const phone = getNigerianPhone(input.phone);
      const otp = generateOtp();
      otpStore.set(phone, { otp, expires: Date.now() + 10 * 60 * 1000 });

      console.log(`[OTP] New OTP for ${phone}: ${otp}`);
      return { success: true, message: "OTP resent" };
    }),

  me: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

    const scoreRows = db.data.creditScores
      .filter((c: any) => c.userId === user.id)
      .sort((a: any, b: any) => a.reportedAt - b.reportedAt);

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        kycStatus: user.kycStatus,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
      },
      creditScore: scoreRows.length > 0 ? scoreRows[0].score : 0,
    };
  }),

  updateProfile: authedQuery
    .input(z.object({
      fullName: z.string().min(2).optional(),
      dateOfBirth: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      bvn: z.string().length(11).optional(),
      nin: z.string().length(11).optional(),
      employerName: z.string().optional(),
      jobTitle: z.string().optional(),
      monthlyIncome: z.number().optional(),
      bankName: z.string().optional(),
      bankAccountNumber: z.string().optional(),
      bankAccountName: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      if (input.fullName !== undefined) user.fullName = input.fullName;
      if (input.dateOfBirth !== undefined) user.dateOfBirth = input.dateOfBirth;
      if (input.address !== undefined) user.address = input.address;
      if (input.city !== undefined) user.city = input.city;
      if (input.state !== undefined) user.state = input.state;
      if (input.bvn !== undefined) user.bvn = input.bvn;
      if (input.nin !== undefined) user.nin = input.nin;
      if (input.employerName !== undefined) user.employerName = input.employerName;
      if (input.jobTitle !== undefined) user.jobTitle = input.jobTitle;
      if (input.monthlyIncome !== undefined) user.monthlyIncome = input.monthlyIncome.toString();
      if (input.bankName !== undefined) user.bankName = input.bankName;
      if (input.bankAccountNumber !== undefined) user.bankAccountNumber = input.bankAccountNumber;
      if (input.bankAccountName !== undefined) user.bankAccountName = input.bankAccountName;

      user.updatedAt = Date.now();
      await db.write();

      return { success: true, user: user };
    }),

  changePassword: authedQuery
    .input(z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const user = db.data.users.find((u: any) => u.id === ctx.user!.id);

      if (!user?.password) throw new TRPCError({ code: "BAD_REQUEST", message: "No password set" });

      const valid = await bcrypt.compare(input.currentPassword, user.password);
      if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Current password is incorrect" });

      const hashed = await bcrypt.hash(input.newPassword, 12);
      user.password = hashed;
      user.updatedAt = Date.now();
      await db.write();

      return { success: true, message: "Password changed successfully" };
    }),
});
