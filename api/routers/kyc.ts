import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getJsonDb, generateId } from "../queries/json-db";

export const kycRouter = createRouter({
  uploadDocument: authedQuery
    .input(z.object({
      documentType: z.enum(["GOVT_ID", "PROOF_OF_ADDRESS", "BANK_STATEMENT", "EMPLOYMENT_LETTER", "WORK_ID", "BVN_SLIP"]),
      documentSubType: z.string().optional(),
      fileUrl: z.string().url(),
      fileName: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const documentId = generateId(db.data.kycDocuments);
      
      db.data.kycDocuments.push({
        id: documentId,
        userId: ctx.user!.id,
        documentType: input.documentType,
        documentSubType: input.documentSubType || null,
        fileUrl: input.fileUrl,
        fileName: input.fileName,
        status: "VERIFIED",
        rejectionReason: null,
        uploadedAt: Date.now(),
        reviewedAt: Date.now(),
        reviewedBy: "system",
      });

      // Update user KYC status if all required docs are present
      const docs = db.data.kycDocuments.filter((d: any) => d.userId === ctx.user!.id);

      const hasGovtId = docs.some((d: any) => d.documentType === "GOVT_ID");
      const hasAddress = docs.some((d: any) => d.documentType === "PROOF_OF_ADDRESS");

      // Bank statement is no longer required for KYC verification. Only require ID and address.
      if (hasGovtId && hasAddress) {
        const user = db.data.users.find((u: any) => u.id === ctx.user!.id);
        if (user) {
          user.kycStatus = "VERIFIED";
        }
      }
      
      await db.write();

      return { success: true, documentId };
    }),

  getDocuments: authedQuery.query(async ({ ctx }) => {
    const db = await getJsonDb();
    const documents = db.data.kycDocuments
      .filter((d: any) => d.userId === ctx.user!.id)
      .sort((a: any, b: any) => a.uploadedAt - b.uploadedAt);

    const user = db.data.users.find((u: any) => u.id === ctx.user!.id);

    return { documents, kycStatus: user?.kycStatus || "PENDING" };
  }),

  deleteDocument: authedQuery
    .input(z.object({ documentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getJsonDb();
      const index = db.data.kycDocuments.findIndex((d: any) => d.id === input.documentId && d.userId === ctx.user!.id);
      if (index !== -1) {
        db.data.kycDocuments.splice(index, 1);
        await db.write();
      }
      return { success: true };
    }),
});
