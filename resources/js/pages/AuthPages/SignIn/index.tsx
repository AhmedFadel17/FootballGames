import PageMeta from "@/components/common/PageMeta";
import AuthLayout from "./../AuthPageLayout";
import SignInForm from "./components/SignInForm";
import { useAppAuth } from "@/hooks/useAppAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function SignIn() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAppAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? "/dashboard/admin" : "/dashboard", { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  return (
    <>
      <PageMeta
        title="Login"
        description="This is Login page"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
