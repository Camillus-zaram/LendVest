import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "../middleware";
import { getJsonDb } from "../queries/json-db";

export const dashboardRouter = createRouter({
  getCustomerDashboard: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const userId = ctx.user!.id;

    const activeLoans = db.data.loans.filter((l: any) => l.userId === userId && l.status === "ACTIVE");

    const invList = db.data.investments.filter((i: any) => i.userId === userId);
    const totalInvested = invList
      .filter((i: any) => i.status === "ACTIVE")
      .reduce((sum: number, i: any) => sum + Number(i.principalAmount), 0);

    const savingsList = db.data.savingsAccounts.filter((s: any) => s.userId === userId);
    const savingsBalance = savingsList.length > 0 ? savingsList[0].balance : "0";

    const scoreRows = db.data.creditScores
      .filter((c: any) => c.userId === userId)
      .sort((a: any, b: any) => b.reportedAt - a.reportedAt);

    const recentActivity = db.data.transactions
      .filter((t: any) => t.userId === userId)
      .sort((a: any, b: any) => b.createdAt - a.createdAt)
      .slice(0, 5);

    const notifs = db.data.notifications
      .filter((n: any) => n.userId === userId)
      .sort((a: any, b: any) => b.createdAt - a.createdAt)
      .slice(0, 5);

    const nextPaymentDue = activeLoans.length > 0
      ? activeLoans[0].nextDueDate
      : null;

    const investmentMaturity = invList
      .filter((i: any) => i.status === "ACTIVE")
      .sort((a: any, b: any) => new Date(a.maturityDate).getTime() - new Date(b.maturityDate).getTime())[0]?.maturityDate || null;

    const dailyInterest = Number(savingsBalance) * (18 / 100 / 365);

    return {
      creditScore: scoreRows.length > 0 ? scoreRows[0].score : 0,
      activeLoansCount: activeLoans.length,
      totalInvested,
      savingsBalance: Number(savingsBalance),
      recentActivity,
      notifications: notifs,
      quickStats: {
        loanEligibility: activeLoans.length === 0,
        nextPaymentDue,
        investmentMaturity,
        savingsInterestToday: Math.round(dailyInterest * 100) / 100,
      },
    };
  }),

  getLenderDashboard: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();

    if (ctx.user!.role !== "LENDER" && ctx.user!.role !== "ADMIN") {
      return {
        totalApplications: 0, pendingReview: 0, approvedToday: 0, totalDisbursed: 0,
        recentApplications: [], portfolioStats: { totalLoans: 0, activeLoans: 0, overdueLoans: 0, recoveryRate: 0 },
      };
    }

    const allApplications = db.data.loanApplications;
    const pendingReview = allApplications.filter((a: any) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW");
    const totalDisbursed = allApplications
      .filter((a: any) => a.status === "DISBURSED")
      .reduce((sum: number, a: any) => sum + Number(a.approvedAmount || 0), 0);

    const allLoans = db.data.loans;
    const activeLoans = allLoans.filter((l: any) => l.status === "ACTIVE");
    const overdueLoans = allLoans.filter((l: any) => l.status === "OVERDUE");

    const recoveryRate = allLoans.length > 0
      ? (allLoans.filter((l: any) => l.status === "SETTLED").length / allLoans.length) * 100
      : 0;

    return {
      totalApplications: allApplications.length,
      pendingReview: pendingReview.length,
      approvedToday: allApplications.filter((a: any) => {
        if (!a.reviewedAt) return false;
        const reviewed = new Date(a.reviewedAt);
        const today = new Date();
        return reviewed.toDateString() === today.toDateString() && a.status === "APPROVED";
      }).length,
      totalDisbursed,
      recentApplications: allApplications
        .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
        .slice(0, 10),
      portfolioStats: {
        totalLoans: allLoans.length,
        activeLoans: activeLoans.length,
        overdueLoans: overdueLoans.length,
        recoveryRate: Math.round(recoveryRate * 100) / 100,
      },
    };
  }),

  getAdminDashboard: adminQuery.query(async () => {
    const db = await getJsonDb();

    const allUsers = db.data.users;
    const allLoans = db.data.loans;
    const allInvestments = db.data.investments;
    const allSavings = db.data.savingsAccounts;

    const pendingKyc = allUsers.filter((u: any) => u.kycStatus === "PENDING").length;

    const totalVolume = allLoans.reduce((sum: number, l: any) => sum + Number(l.principalAmount), 0) +
      allInvestments.reduce((sum: number, i: any) => sum + Number(i.principalAmount), 0) +
      allSavings.reduce((sum: number, s: any) => sum + Number(s.totalDeposited), 0);

    return {
      totalUsers: allUsers.length,
      totalLoans: allLoans.length,
      totalInvestments: allInvestments.length,
      totalSavings: allSavings.length,
      pendingKyc,
      recentUsers: [...allUsers]
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10),
      platformStats: {
        totalVolume,
        monthlyGrowth: 0,
      },
    };
  }),

  getNotifications: authedQuery
    .input(z.object({
      limit: z.number().min(1).max(50).default(10),
      unreadOnly: z.boolean().default(false),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const limit = input?.limit || 10;

      let notifs = db.data.notifications.filter((n: any) => n.userId === ctx.user!.id);
      if (input?.unreadOnly) {
        notifs = notifs.filter((n: any) => !n.isRead);
      }
      
      notifs = notifs.sort((a: any, b: any) => b.createdAt - a.createdAt).slice(0, limit);

      const unreadCount = db.data.notifications.filter((n: any) => n.userId === ctx.user!.id && !n.isRead).length;

      return { notifications: notifs, unreadCount };
    }),

  markNotificationRead: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const notif = db.data.notifications.find((n: any) => n.id === input.id && n.userId === ctx.user!.id);
      if (notif) {
        notif.isRead = true;
        await db.write();
      }
      return { success: true };
    }),

  markAllRead: authedQuery.mutation(async ({ ctx }) => {
    const db = await getJsonDb();
    let updated = false;
    db.data.notifications.forEach((n: any) => {
      if (n.userId === ctx.user!.id && !n.isRead) {
        n.isRead = true;
        updated = true;
      }
    });
    if (updated) {
      await db.write();
    }
    return { success: true };
  }),
});
