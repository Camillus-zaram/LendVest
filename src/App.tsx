import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import LoansPage from './pages/LoansPage'
import InvestmentsPage from './pages/InvestmentsPage'
import TargetGoalPage from './pages/TargetGoalPage'
import TransactionsPage from './pages/TransactionsPage'
import CreditScorePage from './pages/CreditScorePage'
import KycVerification from './pages/KycVerification'
import BankStatement from './pages/BankStatement'
import FundingPage from './pages/FundingPage'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/loans" element={<LoansPage />} />
      <Route path="/dashboard/investments" element={<InvestmentsPage />} />
      <Route path="/dashboard/savings" element={<TargetGoalPage />} />
      <Route path="/dashboard/transactions" element={<TransactionsPage />} />
      <Route path="/dashboard/credit-score" element={<CreditScorePage />} />
      <Route path="/dashboard/kyc" element={<KycVerification />} />
      <Route path="/dashboard/bank-statement" element={<BankStatement />} />
      <Route path="/dashboard/funding" element={<FundingPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
