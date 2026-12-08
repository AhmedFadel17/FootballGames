import PageMeta from "@/components/common/PageMeta";
import AuthLayout from "./../AuthPageLayout";
import SignUpForm from "./components/SignUpForm";
import { useAppAuth } from "@/hooks/useAppAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function SignUp() {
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
        title="SignUp"
        description="This is the SignUp page for Football Games Dashboard"
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
