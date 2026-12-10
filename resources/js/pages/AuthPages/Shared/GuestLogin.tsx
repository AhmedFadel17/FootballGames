import { FaUserSecret } from "react-icons/fa";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppAuth } from "@/hooks/useAppAuth";

/**
 * GuestLogin
 *
 * Initializes a rate-limited Sanctum cookie session for a temporary guest user.
 * Zero tokens are stored in localStorage.
 */
export const GuestLogin = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { loginAsGuest } = useAppAuth();

    const handleGuestLogin = async () => {
        await toast.promise(loginAsGuest(), {
            loading: t("auth.joiningAsGuest"),
            success: t("auth.welcomeGuest"),
            error: (err: any) => err?.data?.message || t("auth.guestLoginFailed"),
        });

        navigate("/dashboard", { replace: true });
    };

    return (
        <button
            type="button"
            onClick={handleGuestLogin}
            className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 hover:bg-gray-200 hover:text-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10"
        >
            <FaUserSecret />
            {t("auth.guestLogin")}
        </button>
    );
};
