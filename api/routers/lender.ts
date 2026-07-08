import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";
import { TRPCError } from "@trpc/server";

export const lenderRouter = createRouter({
  getApplications: authedQuery
    .input(z.object({
      status: z.string().optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).optional())
    .query(async ({ input }) => {
      const db = await getJsonDb();
      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      let applications = db.data.loanApplications;
      if (input?.status) {
        applications = applications.filter((a: any) => a.status === input.status);
      }
      
      applications = applications
        .sort((a: any, b: any) => b.submittedAt - a.submittedAt)
        .slice(offset, offset + limit);

      return { applications, total: applications.length };
    }),

  getApplication: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx: _ctx, input }) => {
      const db = await getJsonDb();
      const application = db.data.loanApplications.find((a: any) => a.id === input.id);
      if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

      const fullUser = db.data.users.find((u: any) => u.id === application.userId);
      const user = fullUser ? {
        id: fullUser.id, fullName: fullUser.fullName, email: fullUser.email,
        phone: fullUser.phone, monthlyIncome: fullUser.monthlyIncome,
        employerName: fullUser.employerName, jobTitle: fullUser.jobTitle,
        kycStatus: fullUser.kycStatus, creditScore: fullUser.creditScore,
      } : null;

      const documents = db.data.kycDocuments.filter((d: any) => d.userId === application.userId);

      const scoreRows = db.data.creditScores
        .filter((c: any) => c.userId === application.userId)
        .sort((a: any, b: any) => b.reportedAt - a.reportedAt);

      return {
        application,
        user,
        documents,
        creditScore: scoreRows.length > 0 ? scoreRows[0].score : 0,
      };
    }),

  reviewApplication: authedQuery
    .input(z.object({
      id: z.number(),
      decision: z.enum(["APPROVE", "REJECT"]),
      approvedAmount: z.number().optional(),
      interestRate: z.number().optional(),
      rejectionReason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const application = db.data.loanApplications.find((a: any) => a.id === input.id);
      if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

      if (input.decision === "APPROVE") {
        const approvedAmount = input.approvedAmount || Number(application.requestedAmount);
        const rate = input.interestRate || Number(application.interestRate);
        const monthlyRate = rate / 100 / 12;
        const months = application.tenureMonths;
        const monthlyPayment = (approvedAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
          (Math.pow(1 + monthlyRate, months) - 1);
        const totalRepayable = monthlyPayment * months;

        application.status = "APPROVED";
        application.approvedAmount = approvedAmount.toString();
        application.interestRate = rate.toString();
        application.monthlyRepayment = monthlyPayment.toString();
        application.totalRepayable = totalRepayable.toString();
        application.reviewedBy = ctx.user!.id;
        application.reviewedAt = Date.now();

        db.data.notifications.push({
          id: generateId(db.data.notifications),
          userId: application.userId,
          type: "LOAN_STATUS",
          title: "Loan Application Approved",
          message: `Your ${application.loanType.toLowerCase()} loan application for \u20a6${approvedAmount.toLocaleString()} has been approved!`,
          actionUrl: "/dashboard/loans",
          isRead: false,
          createdAt: Date.now()
        });
      } else {
        application.status = "REJECTED";
        application.rejectionReason = input.rejectionReason || "Application does not meet our lending criteria";
        application.reviewedBy = ctx.user!.id;
        application.reviewedAt = Date.now();

        db.data.notifications.push({
          id: generateId(db.data.notifications),
          userId: application.userId,
          type: "LOAN_STATUS",
          title: "Loan Application Declined",
          message: `Your loan application was not approved. Reason: ${input.rejectionReason || "Does not meet lending criteria"}`,
          actionUrl: null,
          isRead: false,
          createdAt: Date.now()
        });
      }

      await db.write();
      return { success: true };
    }),

  disburseLoan: authedQuery
    .input(z.object({ applicationId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getJsonDb();
      const application = db.data.loanApplications.find((a: any) => a.id === input.applicationId);
      if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
      if (application.status !== "APPROVED") throw new TRPCError({ code: "BAD_REQUEST", message: "Application must be approved first" });

      const principal = Number(application.approvedAmount || application.requestedAmount);
      const monthlyPayment = Number(application.monthlyRepayment);
      const totalRepayable = Number(application.totalRepayable);
      const months = application.tenureMonths;

      const disbursedAt = new Date();
      const nextDueDate = new Date();
      nextDueDate.setMonth(nextDueDate.getMonth() + 1);
      const finalDueDate = new Date();
      finalDueDate.setMonth(finalDueDate.getMonth() + months);

      const loanId = generateId(db.data.loans);
      db.data.loans.push({
        id: loanId,
        applicationId: application.id,
        userId: application.userId,
        principalAmount: principal.toString(),
        interestRate: application.interestRate,
        tenureMonths: months,
        monthlyRepayment: monthlyPayment.toString(),
        totalRepayable: totalRepayable.toString(),
        remainingBalance: totalRepayable.toString(),
        totalPaid: "0",
        status: "ACTIVE",
        disbursedAt: disbursedAt.getTime(),
        nextDueDate: nextDueDate.toISOString().split('T')[0],
        finalDueDate: finalDueDate.toISOString().split('T')[0],
        createdAt: Date.now(),
      });

      application.status = "DISBURSED";
      application.disbursedAt = disbursedAt.getTime();
      application.dueDate = finalDueDate.toISOString().split('T')[0];

      db.data.transactions.push({
        id: generateId(db.data.transactions),
        userId: application.userId,
        type: "LOAN_DISBURSEMENT",
        amount: principal.toString(),
        referenceId: loanId,
        referenceType: "loans",
        description: `Loan disbursement: ${application.loanType}`,
        status: "COMPLETED",
        metadata: null,
        createdAt: Date.now(),
      });

      for (let i = 1; i <= months; i++) {
        const dueDate = new Date();
        dueDate.setMonth(dueDate.getMonth() + i);
        const interestPortion = principal * (Number(application.interestRate) / 100 / 12);
        const principalPortion = monthlyPayment - interestPortion;

        db.data.loanRepayments.push({
          id: generateId(db.data.loanRepayments),
          loanId: loanId,
          userId: application.userId,
          amount: monthlyPayment.toString(),
          principalPortion: principalPortion.toString(),
          interestPortion: interestPortion.toString(),
          paymentMethod: "AUTO_DEBIT",
          status: "PENDING",
          dueDate: dueDate.toISOString().split('T')[0],
          paidAt: null,
          reference: null,
          createdAt: Date.now(),
        });
      }

      db.data.notifications.push({
        id: generateId(db.data.notifications),
        userId: application.userId,
        type: "LOAN_STATUS",
        title: "Loan Disbursed",
        message: `\u20a6${principal.toLocaleString()} has been disbursed to your linked bank account.`,
        actionUrl: "/dashboard/loans",
        isRead: false,
        createdAt: Date.now()
      });

      await db.write();

      return { success: true, loanId };
    }),

  getBorrowers: authedQuery
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).optional())
    .query(async ({ input }) => {
      const db = await getJsonDb();
      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const borrowers = db.data.users
        .filter((u: any) => u.role === "CUSTOMER")
        .sort((a: any, b: any) => b.createdAt - a.createdAt)
        .slice(offset, offset + limit);

      return { borrowers, total: borrowers.length };
    }),

  getPortfolio: authedQuery.query(async () => {
    const db = await getJsonDb();
    const allLoans = db.data.loans;
    const active = allLoans.filter((l: any) => l.status === "ACTIVE");
    const overdue = allLoans.filter((l: any) => l.status === "OVERDUE");
    const settled = allLoans.filter((l: any) => l.status === "SETTLED");

    const recoveryRate = allLoans.length > 0
      ? (settled.length / allLoans.length) * 100
      : 0;

    return {
      stats: {
        totalLoans: allLoans.length,
        activeLoans: active.length,
        overdueLoans: overdue.length,
        totalDisbursed: allLoans.reduce((sum: number, l: any) => sum + Number(l.principalAmount), 0),
        totalOutstanding: allLoans.reduce((sum: number, l: any) => sum + Number(l.remainingBalance), 0),
        recoveryRate: Math.round(recoveryRate * 100) / 100,
      },
      loans: allLoans,
      overdue,
    };
  }),
});
