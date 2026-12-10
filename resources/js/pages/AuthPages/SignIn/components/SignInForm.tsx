import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import { GuestLogin } from "../../Shared/GuestLogin";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useAppAuth } from "@/hooks/useAppAuth";

export default function SignInForm() {
  const { t } = useTranslation();
  const { login, isLoading } = useAppAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const schema = yup.object().shape({
    email: yup.string().email(t("validation.invalidEmail")).required(t("validation.emailRequired")),
    password: yup.string().required(t("validation.passwordRequired")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: { email: string; password: string }) => {
    const user = await toast.promise(login(data), {
      loading: t("auth.signingIn"),
      success: t("auth.signedInSuccess"),
      error: (err: any) => err?.data?.message || err?.message || t("auth.invalidCredentials"),
    });

    navigate(user.role === "admin" ? "/dashboard/admin" : "/dashboard", { replace: true });
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5 rtl:rotate-180" />
          {t("auth.backToDashboard")}
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              {t("auth.signIn")}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("auth.signInSubtitle")}
            </p>
          </div>
          <div>
            {/* Guest Login option */}
            <div className="grid grid-cols-1">
              <GuestLogin />
            </div>

            <div className="relative py-3 sm:py-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="p-2 text-gray-400 bg-white dark:bg-gray-900 sm:px-5 sm:py-2">
                  {t("auth.or")}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-5">
                {/* <!-- Email --> */}
                <div>
                  <Label htmlFor="email">
                    {t("auth.email")}<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    dir="ltr"
                    {...register("email")}
                    id="email"
                    error={errors.email ? true : false}
                    hint={errors.email && errors.email.message}
                    placeholder={t("auth.emailPlaceholder")}
                  />
                </div>
                {/* <!-- Password --> */}
                <div>
                  <Label htmlFor="password">
                    {t("auth.password")}<span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder={t("auth.passwordPlaceholder")}
                      type={showPassword ? "text" : "password"}
                      {...register("password")}
                      id="password"
                      error={errors.password ? true : false}
                      hint={errors.password && errors.password.message}
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer end-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>

                {/* <!-- Button --> */}
                <div>
                  <button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="flex items-center justify-center w-full px-4 py-3 border text-sm font-medium text-secondary transition rounded-lg bg-primary uppercase shadow-theme-xs hover:bg-gray-100 hover:text-primary hover:border-primary disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting || isLoading ? t("auth.signingIn") : t("auth.signIn")}
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                {t("auth.dontHaveAccount")}{" "}
                <Link
                  to="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  {t("auth.signUp")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
