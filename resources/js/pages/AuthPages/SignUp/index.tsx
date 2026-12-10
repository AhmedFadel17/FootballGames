import PageMeta from "@/components/common/PageMeta";
import AuthLayout from "./../AuthPageLayout";
import SignUpForm from "./components/SignUpForm";
import { useAppAuth } from "@/hooks/useAppAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function SignUp() {
  const { t } = useTranslation();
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
        title={t("auth.signUpMetaTitle")}
        description={t("auth.signUpMetaDescription")}
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
