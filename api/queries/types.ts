export interface User {
  id: number;
  unionId: string | null;
  email: string | null;
  phone: string | null;
  password: string | null;
  fullName: string | null;
  dateOfBirth: string | null;
  bvn: string | null;
  nin: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  monthlyIncome: string | null;
  employerName: string | null;
  jobTitle: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountName: string | null;
  role: "CUSTOMER" | "LENDER" | "ADMIN";
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  creditScore: number | null;
  isEmailVerified: boolean | null;
  isPhoneVerified: boolean | null;
  avatar: string | null;
  createdAt: number;
  updatedAt: number;
  lastSignInAt: number;
}

export interface KycDocument {
  id: number;
  userId: number;
  documentType: "GOVT_ID" | "PROOF_OF_ADDRESS" | "BANK_STATEMENT" | "EMPLOYMENT_LETTER" | "WORK_ID" | "BVN_SLIP";
  documentSubType: string | null;
  fileUrl: string;
  fileName: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason: string | null;
  uploadedAt: number;
  reviewedAt: number | null;
  reviewedBy: number | null;
}

export interface LoanApplication {
  id: number;
  userId: number;
  loanType: "PERSONAL" | "BUSINESS";
  requestedAmount: string;
  approvedAmount: string | null;
  tenureMonths: number;
  interestRate: string;
  monthlyRepayment: string | null;
  totalRepayable: string | null;
  purpose: string | null;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "DISBURSED" | "CLOSED";
  rejectionReason: string | null;
  reviewedBy: number | null;
  submittedAt: number;
  reviewedAt: number | null;
  disbursedAt: number | null;
  dueDate: string | null;
}

export interface Loan {
  id: number;
  applicationId: number;
  userId: number;
  principalAmount: string;
  interestRate: string;
  tenureMonths: number;
  monthlyRepayment: string;
  totalRepayable: string;
  totalPaid: string | null;
  remainingBalance: string;
  status: "ACTIVE" | "OVERDUE" | "SETTLED" | "WRITTEN_OFF";
  disbursedAt: number;
  nextDueDate: string;
  finalDueDate: string;
  createdAt: number;
}

export interface LoanRepayment {
  id: number;
  loanId: number;
  userId: number;
  amount: string;
  principalPortion: string;
  interestPortion: string;
  paymentMethod: "AUTO_DEBIT" | "MANUAL_TRANSFER" | "CASH_DEPOSIT" | "CHEQUE";
  status: "PENDING" | "COMPLETED" | "FAILED";
  dueDate: string;
  paidAt: number | null;
  reference: string | null;
  createdAt: number;
}

export interface InvestmentProduct {
  id: number;
  name: string;
  durationMonths: number;
  interestRate: string;
  minAmount: string;
  maxAmount: string | null;
  isActive: boolean | null;
  description: string | null;
  createdAt: number;
}

export interface Investment {
  id: number;
  userId: number;
  productId: number;
  planName: string;
  principalAmount: string;
  interestRate: string;
  durationMonths: number;
  payoutOption: "UPFRONT" | "AT_MATURITY";
  expectedReturns: string;
  interestEarned: string | null;
  status: "ACTIVE" | "MATURED" | "WITHDRAWN" | "EARLY_TERMINATED";
  maturityDate: string;
  startedAt: number;
  maturedAt: number | null;
  withdrawnAt: number | null;
  createdAt: number;
}

export interface FundingSource {
  id: number;
  userId: number;
  type: "BANK_ACCOUNT" | "DEBIT_CARD";
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  cardBrand?: string;
  last4?: string;
  expiryMonth?: string;
  expiryYear?: string;
  token: string;
  isDefault: boolean;
  createdAt: number;
}

export interface SavingsAccount {
  id: number;
  userId: number;
  planName: string;
  targetAmount: string;
  durationMonths: number;
  frequency: "WEEKLY" | "MONTHLY";
  autoDebitDate: number;
  initialDeposit: string;
  startDate: number;
  maturityDate: number;
  fundingSourceId?: number | null;
  balance: string;
  interestRate: string;
  totalDeposited: string | null;
  totalWithdrawn: string | null;
  totalInterestEarned: string | null;
  status: "ACTIVE" | "COMPLETED" | "FROZEN" | "CLOSED";
  minBalance: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface SavingsTransaction {
  id: number;
  accountId: number;
  userId: number;
  type: "DEPOSIT" | "WITHDRAWAL" | "INTEREST";
  amount: string;
  balanceAfter: string;
  description: string | null;
  reference: string | null;
  createdAt: number;
}

export interface Transaction {
  id: number;
  userId: number;
  type: "LOAN_DISBURSEMENT" | "LOAN_REPAYMENT" | "INVESTMENT_DEPOSIT" | "INVESTMENT_WITHDRAWAL" | "SAVINGS_DEPOSIT" | "SAVINGS_WITHDRAWAL" | "SAVINGS_INTEREST";
  amount: string;
  referenceId: number | null;
  referenceType: string | null;
  description: string;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REVERSED";
  metadata: string | null;
  createdAt: number;
}

export interface CreditScore {
  id: number;
  userId: number;
  score: number;
  factors: string | null;
  source: "LENDVEST" | "CRC" | "CREDIT_BUREAU";
  reportedAt: number;
}

export interface Business {
  id: number;
  userId: number;
  businessName: string;
  businessType: "SOLE_PROPRIETORSHIP" | "PARTNERSHIP" | "LIMITED_LIABILITY" | "ENTERPRISE";
  rcNumber: string | null;
  taxId: string | null;
  industry: string | null;
  yearEstablished: number | null;
  annualRevenue: string | null;
  employeeCount: number | null;
  website: string | null;
  description: string | null;
  verified: boolean | null;
  createdAt: number;
  updatedAt: number;
}

export interface Notification {
  id: number;
  userId: number;
  type: "LOAN_STATUS" | "INVESTMENT_MATURED" | "SAVINGS_INTEREST" | "KYC_STATUS" | "PAYMENT_DUE" | "GENERAL";
  title: string;
  message: string;
  isRead: boolean | null;
  actionUrl: string | null;
  createdAt: number;
}

export interface DBSchema {
  users: User[];
  kycDocuments: KycDocument[];
  loanApplications: LoanApplication[];
  loans: Loan[];
  loanRepayments: LoanRepayment[];
  investmentProducts: InvestmentProduct[];
  investments: Investment[];
  savingsAccounts: SavingsAccount[];
  savingsTransactions: SavingsTransaction[];
  transactions: Transaction[];
  creditScores: CreditScore[];
  businesses: Business[];
  notifications: Notification[];
  fundingSources: FundingSource[];
}
