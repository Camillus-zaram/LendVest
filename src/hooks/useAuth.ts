import { trpc } from "@/providers/trpc";
import { useCallback, useMemo } from "react";

export type AuthUser = {
  id: number;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  avatar: string | null;
  kycStatus: string;
  isEmailVerified: boolean | null;
  isPhoneVerified: boolean | null;
};

export function useAuth() {
  const utils = trpc.useUtils();

  const {
    data: authData,
    isLoading,
    error,
  } = trpc.customAuth.me.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: async () => {
      localStorage.removeItem("auth_token");
      await utils.invalidate();
      window.location.reload();
    },
  });

  const logout = useCallback(() => {
    localStorage.removeItem("auth_token");
    logoutMutation.mutate();
    window.location.reload();
  }, [logoutMutation]);

  const user: AuthUser | null = authData?.user
    ? {
        id: authData.user.id,
        fullName: authData.user.fullName,
        email: authData.user.email,
        phone: authData.user.phone,
        role: authData.user.role,
        avatar: authData.user.avatar,
        kycStatus: authData.user.kycStatus,
        isEmailVerified: authData.user.isEmailVerified,
        isPhoneVerified: authData.user.isPhoneVerified,
      }
    : null;

  return useMemo(
    () => ({
      user,
      creditScore: authData?.creditScore || 0,
      isAuthenticated: !!user,
      isLoading,
      isAdmin: user?.role === "ADMIN",
      isLender: user?.role === "LENDER",
      error,
      logout,
    }),
    [user, authData, isLoading, error, logout],
  );
}
