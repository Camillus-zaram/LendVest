import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/providers/trpc";
import { CreditCard, Building2, Plus, Trash2, CheckCircle, X, Loader2 } from "lucide-react";

export default function FundingPage() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.funding.getFundingSources.useQuery();
  const sources = data?.sources || [];

  const [showAddBank, setShowAddBank] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("");
  const [expiryYear, setExpiryYear] = useState("");
  const [cvv, setCvv] = useState("");

  const addBankMutation = trpc.funding.addBankAccount.useMutation({
    onSuccess: () => {
      utils.funding.getFundingSources.invalidate();
      setShowAddBank(false);
      setBankName("");
      setAccountNumber("");
      setAccountName("");
    }
  });

  const addCardMutation = trpc.funding.addDebitCard.useMutation({
    onSuccess: () => {
      utils.funding.getFundingSources.invalidate();
      setShowAddCard(false);
      setCardNumber("");
      setExpiryMonth("");
      setExpiryYear("");
      setCvv("");
    }
  });

  const setDefaultMutation = trpc.funding.setDefault.useMutation({
    onSuccess: () => {
      utils.funding.getFundingSources.invalidate();
    }
  });

  const removeSourceMutation = trpc.funding.removeSource.useMutation({
    onSuccess: () => {
      utils.funding.getFundingSources.invalidate();
    }
  });

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2D52] mb-1">Payment Methods</h1>
          <p className="text-gray-500">Manage your linked bank accounts and debit cards for funding savings.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowAddBank(true)}
            className="bg-white border-2 border-gray-100 hover:border-[#00A86B] text-[#0F2D52] px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all"
          >
            <Building2 className="w-5 h-5 text-[#00A86B]" /> Link Bank
          </button>
          <button 
            onClick={() => setShowAddCard(true)}
            className="bg-[#0F2D52] hover:bg-[#0F2D52]/90 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all"
          >
            <CreditCard className="w-5 h-5" /> Add Card
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && <Loader2 className="w-8 h-8 animate-spin text-[#00A86B] mx-auto col-span-full" />}
        
        {sources.length === 0 && !isLoading && (
          <div className="col-span-full bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm max-w-2xl mx-auto mt-6">
            <div className="w-20 h-20 rounded-3xl bg-[#F8FAFC] flex items-center justify-center text-[#0F2D52] mx-auto mb-6">
              <CreditCard className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-[#0F2D52] mb-3">No Payment Methods</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
              Link a bank account for seamless auto-debits, or add a debit card for instant top-ups.
            </p>
          </div>
        )}

        {sources.map((source: any) => (
          <div key={source.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative group overflow-hidden">
            {source.isDefault && (
              <div className="absolute top-4 right-4 bg-[#00A86B]/10 text-[#00A86B] px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Default
              </div>
            )}
            
            <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] flex items-center justify-center text-[#0F2D52] mb-6">
              {source.type === "BANK_ACCOUNT" ? <Building2 className="w-6 h-6" /> : <CreditCard className="w-6 h-6" />}
            </div>

            <div className="mb-6">
              <div className="text-sm text-gray-500 mb-1">
                {source.type === "BANK_ACCOUNT" ? "Bank Account" : "Debit Card"}
              </div>
              <h3 className="font-bold text-[#0F2D52] text-xl tracking-tight">
                {source.type === "BANK_ACCOUNT" 
                  ? `${source.bankName} •••• ${source.accountNumber?.slice(-4)}` 
                  : `${source.cardBrand} •••• ${source.last4}`
                }
              </h3>
              {source.type === "BANK_ACCOUNT" && source.accountName && (
                <div className="text-sm text-gray-600 mt-1">{source.accountName}</div>
              )}
              {source.type === "DEBIT_CARD" && (
                <div className="text-sm text-gray-600 mt-1">Expires {source.expiryMonth}/{source.expiryYear}</div>
              )}
            </div>

            <div className="flex items-center gap-3 mt-6 border-t border-gray-50 pt-4">
              {!source.isDefault && (
                <button 
                  onClick={() => setDefaultMutation.mutate({ sourceId: source.id })}
                  className="flex-1 text-sm font-bold text-[#00A86B] hover:bg-[#00A86B]/5 py-2 rounded-lg transition-colors"
                >
                  Set as Default
                </button>
              )}
              <button 
                onClick={() => removeSourceMutation.mutate({ sourceId: source.id })}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-auto"
                title="Remove funding source"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Bank Account Modal */}
      {showAddBank && (
        <div className="fixed inset-0 bg-[#0F2D52]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#0F2D52]">Link Bank Account</h2>
              <button onClick={() => setShowAddBank(false)} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-bold text-[#0F2D52] mb-2 block">Bank Name</label>
                <input type="text" value={bankName} onChange={e => setBankName(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none" placeholder="e.g. Zenith Bank" />
              </div>
              <div>
                <label className="text-sm font-bold text-[#0F2D52] mb-2 block">Account Number</label>
                <input type="text" maxLength={10} value={accountNumber} onChange={e => setAccountNumber(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none" placeholder="10-digit number" />
              </div>
              <div>
                <label className="text-sm font-bold text-[#0F2D52] mb-2 block">Account Name</label>
                <input type="text" value={accountName} onChange={e => setAccountName(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none" placeholder="Name on account" />
              </div>
            </div>
            <button 
              onClick={() => addBankMutation.mutate({ bankName, accountNumber, accountName })}
              disabled={!bankName || accountNumber.length < 10 || !accountName || addBankMutation.isPending}
              className="w-full bg-[#00A86B] text-white py-4 rounded-xl font-bold hover:bg-[#00A86B]/90 transition-all disabled:opacity-50"
            >
              {addBankMutation.isPending ? "Linking..." : "Securely Link Bank"}
            </button>
          </div>
        </div>
      )}

      {/* Add Debit Card Modal */}
      {showAddCard && (
        <div className="fixed inset-0 bg-[#0F2D52]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#0F2D52]">Add Debit Card</h2>
              <button onClick={() => setShowAddCard(false)} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-bold text-[#0F2D52] mb-2 block">Card Number</label>
                <input type="text" maxLength={19} value={cardNumber} onChange={e => setCardNumber(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none" placeholder="0000 0000 0000 0000" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-bold text-[#0F2D52] mb-2 block">MM</label>
                  <input type="text" maxLength={2} value={expiryMonth} onChange={e => setExpiryMonth(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none text-center" placeholder="12" />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#0F2D52] mb-2 block">YY</label>
                  <input type="text" maxLength={2} value={expiryYear} onChange={e => setExpiryYear(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none text-center" placeholder="25" />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#0F2D52] mb-2 block">CVV</label>
                  <input type="password" maxLength={4} value={cvv} onChange={e => setCvv(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#00A86B] outline-none text-center" placeholder="123" />
                </div>
              </div>
            </div>
            <button 
              onClick={() => addCardMutation.mutate({ cardNumber, expiryMonth, expiryYear, cvv })}
              disabled={cardNumber.length < 16 || !expiryMonth || !expiryYear || !cvv || addCardMutation.isPending}
              className="w-full bg-[#0F2D52] text-white py-4 rounded-xl font-bold hover:bg-[#0F2D52]/90 transition-all disabled:opacity-50"
            >
              {addCardMutation.isPending ? "Adding..." : "Add Secure Card"}
            </button>
            <p className="text-xs text-gray-500 text-center mt-4">Your card details are securely tokenized and stored.</p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
