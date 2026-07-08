import { useState } from "react";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Upload, FileText, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function BankStatement() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.kyc.getDocuments.useQuery();
  const uploadMutation = trpc.kyc.uploadDocument.useMutation({
    onSuccess: () => utils.kyc.getDocuments.invalidate()
  });

  const docs = data?.documents || [];
  const bankDocs = docs.filter((d: any) => d.documentType === "BANK_STATEMENT");

  const handleUpload = () => {
    const mockFile = `bank_statement_document.pdf`;
    uploadMutation.mutate({
      documentType: "BANK_STATEMENT",
      fileUrl: `https://mock-storage.lendvest.com/${mockFile}`,
      fileName: mockFile,
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0B1A2C]">Bank Statement Upload</h1>
            <p className="text-gray-500">Upload your bank statement separately from KYC</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-8">
          {isLoading ? (
            <div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin" /></div>
          ) : bankDocs.length > 0 ? (
            bankDocs.map((doc: any) => (
              <div key={doc.id} className="border border-gray-200 rounded-2xl p-6 bg-gray-50 text-center mb-4">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <div className="font-semibold text-gray-800 mb-1">{doc.fileName}</div>
                <div className="text-sm text-gray-500 mb-6">Uploaded on {new Date(doc.uploadedAt).toLocaleDateString()}</div>
                {doc.status === "PENDING" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm font-medium">
                    <Clock className="w-4 h-4" /> Pending Review
                  </span>
                )}
                {doc.status === "VERIFIED" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                )}
              </div>
            ))
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-500">
                {uploadMutation.isPending ? (
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-8 h-8" />
                )}
              </div>
              <h4 className="text-[#0B1A2C] font-semibold mb-2">Upload Bank Statement</h4>
              <p className="text-sm text-gray-500 mb-6">PDF, JPG, or PNG (max 5MB)</p>

              <button 
                onClick={handleUpload} 
                disabled={uploadMutation.isPending}
                className="btn-primary py-2.5 px-6 disabled:opacity-50"
              >
                {uploadMutation.isPending ? "Uploading..." : "Upload Bank Statement"}
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
