import { useState } from "react";
import { trpc } from "@/providers/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { ShieldCheck, Upload, FileText, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function KycVerification() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.kyc.getDocuments.useQuery();
  const uploadMutation = trpc.kyc.uploadDocument.useMutation({
    onSuccess: () => {
      utils.kyc.getDocuments.invalidate();
      utils.customAuth.me.invalidate();
    }
  });

  const [activeTab, setActiveTab] = useState<"GOVT_ID" | "PROOF_OF_ADDRESS" | "EMPLOYMENT_LETTER">("GOVT_ID");

  const handleUpload = (type: "GOVT_ID" | "PROOF_OF_ADDRESS" | "EMPLOYMENT_LETTER") => {
    const mockFile = `${type.toLowerCase()}_document.pdf`;
    uploadMutation.mutate({
      documentType: type,
      fileUrl: `https://mock-storage.lendvest.com/${mockFile}`,
      fileName: mockFile,
    });
  };

  const docs = data?.documents || [];
  const getDoc = (type: string) => docs.find((d: any) => d.documentType === type);

  const tabs = [
    { id: "GOVT_ID", label: "Government ID", desc: "NIN, Driver's License, or Passport" },
    { id: "PROOF_OF_ADDRESS", label: "Proof of Address", desc: "Utility Bill or Tenancy Agreement" },
    { id: "EMPLOYMENT_LETTER", label: "Proof of Income", desc: "Salary Slip or Employment Letter" }
  ] as const;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0B1A2C]">Document Verification Center</h1>
            <p className="text-gray-500">Upload required documents to complete your KYC</p>
          </div>
        </div>

        {data?.kycStatus === "VERIFIED" && (
          <div className="bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] p-4 rounded-xl flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <div>
              <div className="font-bold">KYC Fully Verified!</div>
              <div className="text-sm opacity-90">All your documents have been approved. You are eligible to apply for loans.</div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col md:flex-row shadow-sm min-h-[500px]">
          {/* Sidebar */}
          <div className="w-full md:w-64 bg-gray-50 border-r border-gray-200 p-4 space-y-2">
            {tabs.map(tab => {
              const doc = getDoc(tab.id);
              return (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${activeTab === tab.id ? "bg-white shadow-sm border border-gray-200" : "hover:bg-gray-100 border border-transparent"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${activeTab === tab.id ? "text-[#0B1A2C]" : "text-gray-600"}`}>{tab.label}</span>
                    {doc ? (
                      doc.status === "VERIFIED" ? <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> :
                      doc.status === "PENDING" ? <Clock className="w-4 h-4 text-amber-500" /> :
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : null}
                  </div>
                  <div className="text-xs text-gray-400 mt-1 truncate">{tab.desc}</div>
                </button>
              )
            })}
          </div>

          {/* Main Area */}
          <div className="flex-1 p-8">
            <h3 className="text-xl font-bold text-[#0B1A2C] mb-2">{tabs.find(t => t.id === activeTab)?.label}</h3>
            <p className="text-sm text-gray-500 mb-8">{tabs.find(t => t.id === activeTab)?.desc}</p>

            {isLoading ? (
              <div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin" /></div>
            ) : getDoc(activeTab) ? (
              <div className="border border-gray-200 rounded-2xl p-6 bg-gray-50 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <div className="font-semibold text-gray-800 mb-1">{getDoc(activeTab).fileName}</div>
                <div className="text-sm text-gray-500 mb-6">Uploaded on {new Date(getDoc(activeTab).uploadedAt).toLocaleDateString()}</div>
                
                {getDoc(activeTab).status === "PENDING" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm font-medium">
                    <Clock className="w-4 h-4" /> Pending Review
                  </span>
                )}
                {getDoc(activeTab).status === "VERIFIED" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" /> OCR Verified
                  </span>
                )}
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:bg-gray-50 transition-colors">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-500">
                  {uploadMutation.isPending ? (
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-8 h-8" />
                  )}
                </div>
                <h4 className="text-[#0B1A2C] font-semibold mb-2">Drag and drop file here</h4>
                <p className="text-sm text-gray-500 mb-6">PDF, JPG, or PNG (max 5MB)</p>
                
                <button 
                  onClick={() => handleUpload(activeTab)} 
                  disabled={uploadMutation.isPending}
                  className="btn-primary py-2.5 px-6 disabled:opacity-50"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Upload Document"}
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
