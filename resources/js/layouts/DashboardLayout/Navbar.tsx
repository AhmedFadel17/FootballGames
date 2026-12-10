import { useGetMyProgressQuery } from "@/store/apis";
import { Menu, Transition } from "@headlessui/react";
import { Fragment, useState, useEffect } from "react";
import { useAppAuth } from "@/hooks/useAppAuth";
import { useNavigate, Link, useLocation } from "react-router-dom";
// import NotificationsDropdown from "@/components/ui/NotificationsDropdown";
import { SidebarAdminRoutes, SidebarUserRoutes } from "@/routes/sidebar";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/common/LanguageSwitcher";
import ThemeToggleButton from "@/components/common/ThemeToggleButton";

export default function DashboardNavbar({
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isAdmin
}: {
    isSidebarCollapsed: boolean;
    setIsSidebarCollapsed: (collapsed: boolean) => void;
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    isAdmin: boolean;
}) {
    const { t } = useTranslation();
    const { user, logout } = useAppAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { data: userProgressData } = useGetMyProgressQuery();
    const userProgress = userProgressData?.data;
    const appName = import.meta.env.VITE_APP_NAME;

    const [isMobile, setIsMobile] = useState(false);
    const routes = isAdmin ? SidebarAdminRoutes : SidebarUserRoutes;

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    const handleMenuClick = () => {
        if (isMobile) {
            setIsMobileMenuOpen(!isMobileMenuOpen);
        } else {
            setIsSidebarCollapsed(!isSidebarCollapsed);
        }
    };

    const iconName = isMobile
        ? (isMobileMenuOpen ? 'close' : 'menu')
        : (isSidebarCollapsed ? 'menu' : 'menu_open');

    return (
        <header className={`sticky top-0 z-30 ${isAdmin ? "bg-white/80 dark:bg-surface-container/80" : "bg-white/80 dark:bg-dashboard-bg/80"} backdrop-blur-md border-b border-gray-200 dark:border-white/5 transition-colors duration-200`}>
            {/* Header Container */}
            <div className="h-20 px-6 md:px-10 flex items-center justify-between">

                {/* Left Section: Menu Toggle + Mobile Logo */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleMenuClick}
                        className="p-2 text-gray-700 dark:text-white/60 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all duration-300 flex items-center justify-center outline-none"
                        aria-label={t('common.toggleSidebar')}
                    >
                        <span className="material-symbols-outlined text-2xl">
                            {iconName}
                        </span>
                    </button>

                    {/* Logo visible only on mobile/tablet because sidebar is hidden */}
                    <div className="lg:hidden text-xl font-headline font-bold text-gray-900 dark:text-white tracking-tight flex items-center">
                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                            <img src="/images/logo/fotfun.png" alt="Logo" className="rounded-xl w-10 h-10 object-contain" />
                            <span className="font-headline font-black italic tracking-tighter text-xl md:text-2xl text-primary uppercase">{appName}</span>
                        </div>
                    </div>
                </div>

                {/* Right Section: Game Stats + Theme + Lang + User Menu */}
                <div className="flex items-center gap-3 md:gap-4">
                    {/* Game Stats Badges */}
                    <div className="hidden sm:flex items-center gap-2 md:gap-3 border-e border-gray-200 dark:border-white/10 pe-3 md:pe-4">

                        {/* Stamina */}
                        <div className="bg-emerald-500/10 dark:bg-surface-container-high/60 border border-emerald-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 text-xs font-semibold">
                            <span className="material-symbols-outlined text-[16px] text-emerald-500">
                                bolt
                            </span>
                            <span>{userProgress?.stamina ?? 100}/{userProgress?.max_stamina ?? 100}</span>
                        </div>

                        {/* Level */}
                        <div className="bg-purple-500/10 dark:bg-surface-container-high/60 border border-purple-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-purple-600 dark:text-purple-300 flex items-center gap-1.5 text-xs font-semibold">
                            <span className="material-symbols-outlined text-[16px] text-purple-500">
                                military_tech
                            </span>
                            <span>{t('common.lvl')} {userProgress?.level ?? 1}</span>
                        </div>

                        {/* Coins */}
                        <div className="bg-amber-500/10 dark:bg-surface-container-high/60 border border-amber-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-amber-600 dark:text-amber-400 flex items-center gap-1.5 text-xs font-semibold">
                            <img
                                src="/images/icons/coin.png" alt="Coins" className="w-4 h-4" />
                            <span>{userProgress?.coins?.toLocaleString() ?? 0}</span>
                        </div>

                        {/* XP (Hidden on extra small screens for clean spacing) */}
                        <div className="hidden md:flex bg-blue-500/10 dark:bg-surface-container-high/60 border border-blue-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-blue-600 dark:text-blue-300 items-center gap-1.5 text-xs font-semibold">
                            <span className="material-symbols-outlined text-[16px] text-blue-500">
                                auto_awesome
                            </span>
                            <span>{userProgress?.xp?.toLocaleString() ?? 0} {t('common.xp')}</span>
                        </div>

                    </div>

                    {/* Theme & Language Toggles */}
                    <div className="flex items-center gap-2">
                        <ThemeToggleButton />
                        <LanguageSwitcher />
                    </div>

                    {/* User Dropdown */}
                    <Menu as="div" className="relative">
                        <Menu.Button className="flex items-center gap-4 p-1.5 outline-none">
                            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white/10 p-[2px] group-hover:border-primary/50 transition-all duration-300">
                                <img
                                    src={
                                        user?.avatar ||
                                        "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                                    }
                                    alt="Operator"
                                    className="w-full h-full object-cover rounded-full"
                                />
                            </div>
                        </Menu.Button>
                        <Transition
                            as={Fragment}
                            enter="transition ease-out duration-200"
                            enterFrom="transform opacity-0 scale-95 -translate-y-2"
                            enterTo="transform opacity-100 scale-100 translate-y-0"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100 translate-y-0"
                            leaveTo="transform opacity-0 scale-95 -translate-y-2"
                        >
                            <Menu.Items className="absolute end-0 w-64 p-2 font-medium text-sm origin-top-right glass-card rounded-lg overflow-hidden focus:outline-none z-50 ring-1 ring-white/10 bg-surface-container-low">
                                <div className="p-3 border-b border-gray-200 dark:border-white/5">
                                    <div className="flex flex-col">
                                        <span className="text-base capitalize text-gray-900 dark:text-white truncate">
                                            {user?.first_name || user?.username}
                                        </span>
                                        <span className="text-sm text-gray-500 dark:text-white/40 truncate">
                                            {user?.email}
                                        </span>
                                    </div>
                                </div>
                                <div className=" py-3">
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/dashboard/account?tab=profile")}
                                                className={`${active ? "bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white" : "text-gray-600 dark:text-white/60"
                                                    } group flex w-full justify-between items-center rounded px-3 py-1 text-xs transition-all duration-200 uppercase tracking-widest`}
                                            >
                                                {t('profile.myProfile')}
                                                <span className="material-symbols-outlined text-lg opacity-60">
                                                    person
                                                </span>
                                            </button>
                                        )}
                                    </Menu.Item>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() =>
                                                    navigate("/dashboard/account?tab=preferences")
                                                }
                                                className={`${active ? "bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white" : "text-gray-600 dark:text-white/60"
                                                    } group flex w-full justify-between items-center rounded px-3 py-1 text-xs transition-all duration-200 uppercase tracking-widest`}
                                            >
                                                {t('common.settings')}
                                                <span className="material-symbols-outlined text-lg opacity-60">
                                                    settings
                                                </span>
                                            </button>
                                        )}
                                    </Menu.Item>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={handleLogout}
                                                className={`${active ? "bg-red-500 text-white" : "text-red-500/80"
                                                    } group flex justify-between w-full items-center rounded px-3 py-1 text-xs font-bold transition-all duration-200 uppercase tracking-widest`}
                                            >
                                                {t('common.logout')}
                                                <span className="material-symbols-outlined text-lg rtl:rotate-180">
                                                    logout
                                                </span>
                                            </button>
                                        )}
                                    </Menu.Item>
                                </div>
                                <div className="border-t border-white/5 py-3">
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/privacy")}
                                                className={`${active ? "bg-white/10 text-white" : "text-white/60"
                                                    } group flex  w-full items-center rounded px-3 py-2 text-xs transition-all duration-200 uppercase tracking-widest`}
                                            >
                                                {t('nav.privacyPolicy')}
                                            </button>
                                        )}
                                    </Menu.Item>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/terms")}
                                                className={`${active ? "bg-white/10 text-white" : "text-white/60"
                                                    } group flex justify-between w-full items-center rounded px-3 py-2 text-xs transition-all duration-200 uppercase tracking-widest`}
                                            >
                                                {t('nav.termsOfUse')}
                                            </button>
                                        )}
                                    </Menu.Item>
                                </div>
                            </Menu.Items>
                        </Transition>
                    </Menu>
                </div>
            </div>

            {/* Mobile & Medium Overlay Menu */}
            {isMobile && isMobileMenuOpen && (
                <div className="lg:hidden bg-dashboard-bg border-t border-white/5 px-6 py-6 flex flex-col gap-6 animate-in fade-in slide-in-from-top-5 duration-200 overflow-y-auto max-h-[calc(100vh-5rem)]">

                    {/* Navigation Links */}
                    <nav className="flex flex-col gap-2">
                        {routes.map((route) => {
                            if ('group' in route) return null;
                            const isActive = pathname === route.path;
                            return (
                                <Link
                                    key={route.path || route.label}
                                    to={route.path || '#'}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-4 px-6 py-3 rounded-xl transition-all duration-300
                    ${isActive
                                            ? 'bg-accent-purple/10 text-white border border-accent-purple/20 shadow-[0_0_20px_rgba(138,43,226,0.1)]'
                                            : 'text-white/40 hover:bg-white/5 hover:text-white/80'}`}
                                >
                                    <span className={`material-symbols-outlined text-2xl ${isActive ? 'text-accent-purple' : ''}`}>
                                        {route.icon}
                                    </span>
                                    <span className="font-bold text-sm tracking-wide">{t(route.label, { defaultValue: route.label })}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            )}
        </header>
    );
}