import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Eye, EyeOff, Mail, Phone, Lock, ArrowLeft } from "lucide-react";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");

  const loginMutation = trpc.customAuth.login.useMutation({
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("auth_token", data.token);
        window.location.href = "/dashboard";
      }
    },
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (loginMethod === "email") {
      loginMutation.mutate({ email: identifier, password });
    } else {
      loginMutation.mutate({ phone: identifier, password });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F6FCF8] to-white">
      <div className="w-full max-w-md px-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#52B27E] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-8">
            <Link to="/" className="text-2xl font-bold text-[#52B27E]">LendVest</Link>
            <h1 className="text-2xl font-bold text-[#2D2D2D] mt-4">Welcome Back</h1>
            <p className="text-sm text-gray-500 mt-1">Login to access your account</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-6 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex gap-2 mb-6 bg-gray-50 rounded-xl p-1">
            <button
              onClick={() => setLoginMethod("email")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${loginMethod === "email" ? "bg-white shadow-sm text-[#52B27E]" : "text-gray-500"}`}
            >
              Email
            </button>
            <button
              onClick={() => setLoginMethod("phone")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${loginMethod === "phone" ? "bg-white shadow-sm text-[#52B27E]" : "text-gray-500"}`}
            >
              Phone
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {loginMethod === "email" ? "Email Address" : "Phone Number"}
              </label>
              <div className="relative">
                {loginMethod === "email" ? (
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                ) : (
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                )}
                <input
                  type={loginMethod === "email" ? "email" : "tel"}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={loginMethod === "email" ? "you@example.com" : "+234 or 0XXXXXXXXXX"}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#52B27E] focus:ring-2 focus:ring-[#52B27E]/20 outline-none transition-all text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 focus:border-[#52B27E] focus:ring-2 focus:ring-[#52B27E]/20 outline-none transition-all text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full py-3.5 disabled:opacity-50"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#52B27E] font-medium hover:underline">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
