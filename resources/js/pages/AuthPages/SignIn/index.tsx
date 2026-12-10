import PageMeta from "@/components/common/PageMeta";
import AuthLayout from "./../AuthPageLayout";
import SignInForm from "./components/SignInForm";
import { useAppAuth } from "@/hooks/useAppAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function SignIn() {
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
        title={t("auth.signInMetaTitle")}
        description={t("auth.signInMetaDescription")}
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
