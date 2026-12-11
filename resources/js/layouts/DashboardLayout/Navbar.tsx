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
    const { data: userProgressData } = useGetMyProgressQuery(undefined, { skip: isAdmin });
    const userProgress = userProgressData?.data;
    const appName = "FotFun";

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

    const headerCrumbs = (() => {
        const clean = pathname.replace(/^\/dashboard(\/admin)?/, '').split('/').filter(Boolean);
        const crumbs: { label: string; to?: string }[] = [{ label: t('nav.dashboard', { defaultValue: 'Dashboard' }), to: '/dashboard' }];
        let acc = isAdmin ? '/dashboard/admin' : '/dashboard';
        clean.forEach((seg, idx) => {
            acc += `/${seg}`;
            const isId = /^\d+$/.test(seg);
            const label = isId
                ? `#${seg}`
                : seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
            crumbs.push({ label, to: idx < clean.length - 1 ? acc : undefined });
        });
        return crumbs;
    })();

    return (
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-surface-container-low/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors duration-200">
            {/* Header Container */}
            <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">

                {/* Left Section: Menu Toggle + Mobile Logo + Header Breadcrumb */}
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <button
                        onClick={handleMenuClick}
                        className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-all duration-150 flex items-center justify-center outline-none shrink-0"
                        aria-label={t('common.toggleSidebar')}
                    >
                        <span className="material-symbols-outlined text-2xl">
                            {iconName}
                        </span>
                    </button>

                    {/* Logo visible only on mobile/tablet because sidebar is hidden */}
                    <div className="lg:hidden text-xl font-headline font-bold text-slate-900 dark:text-white tracking-tight flex items-center shrink-0">
                        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/dashboard')}>
                            <img src="/images/logo/fotfun.png" alt="FotFun" className="rounded-lg w-9 h-9 object-contain" />
                            <span className="font-headline font-black italic tracking-tighter text-xl md:text-2xl text-gradient-primary uppercase">{appName}</span>
                        </div>
                    </div>

                    {/* Desktop Header Breadcrumb (Stitch Design) */}
                    <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-2 text-sm font-medium truncate">
                        {headerCrumbs.map((crumb, idx) => {
                            const isLast = idx === headerCrumbs.length - 1;
                            return (
                                <Fragment key={`${crumb.label}-${idx}`}>
                                    {idx > 0 && <span className="text-slate-300 dark:text-white/20">/</span>}
                                    {crumb.to && !isLast ? (
                                        <Link
                                            to={crumb.to}
                                            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                                        >
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span className="text-primary font-bold truncate">
                                            {crumb.label}
                                        </span>
                                    )}
                                </Fragment>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Section: Role-Aware Stats + Theme + Lang + User Menu */}
                <div className="flex items-center gap-2.5 md:gap-3.5">
                    {/* Game Stats Badges — User / Guest ONLY */}
                    {!isAdmin && (
                        <div className="hidden sm:flex items-center gap-2 md:gap-2.5 border-e border-slate-200 dark:border-white/10 pe-3 md:pe-4">

                            {/* Stamina */}
                            <div className="bg-emerald-500/10 dark:bg-surface-container-high/80 border border-emerald-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                                <span className="material-symbols-outlined text-[16px] text-emerald-500">
                                    bolt
                                </span>
                                <span>{userProgress?.stamina ?? 100}/{userProgress?.max_stamina ?? 100}</span>
                            </div>

                            {/* Level */}
                            <div className="bg-tertiary/15 dark:bg-surface-container-high/80 border border-tertiary/40 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-amber-700 dark:text-tertiary flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                                <span className="material-symbols-outlined text-[16px] text-amber-500 dark:text-tertiary">
                                    military_tech
                                </span>
                                <span>{t('common.lvl')} {userProgress?.level ?? 1}</span>
                            </div>

                            {/* Coins */}
                            <div className="bg-amber-500/10 dark:bg-surface-container-high/80 border border-amber-500/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-amber-700 dark:text-amber-400 flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                                <img
                                    src="/images/icons/coin.png" alt="Coins" className="w-4 h-4" />
                                <span>{userProgress?.coins?.toLocaleString() ?? 0}</span>
                            </div>

                            {/* XP */}
                            <div className="hidden md:flex bg-primary/10 dark:bg-surface-container-high/80 border border-primary/30 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-primary-container dark:text-primary items-center gap-1.5 text-xs font-semibold tabular-nums">
                                <span className="material-symbols-outlined text-[16px] text-primary">
                                    auto_awesome
                                </span>
                                <span>{userProgress?.xp?.toLocaleString() ?? 0} {t('common.xp')}</span>
                            </div>

                        </div>
                    )}

                    {/* Theme & Language Toggles */}
                    <div className="flex items-center gap-1.5">
                        <ThemeToggleButton />
                        <LanguageSwitcher />
                    </div>

                    <div className="h-5 w-px bg-slate-200 dark:bg-white/10" />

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
                            <Menu.Items className="absolute end-0 mt-2 w-64 p-2 font-medium text-sm origin-top-right rounded-xl overflow-hidden focus:outline-none z-50 bg-white dark:bg-surface-container-low border border-slate-200 dark:border-white/10 shadow-xl">
                                <div className="p-3 border-b border-slate-200 dark:border-white/10">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold capitalize text-slate-900 dark:text-white truncate">
                                            {user?.first_name || user?.username}
                                        </span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                            {user?.email}
                                        </span>
                                    </div>
                                </div>
                                <div className="py-2 space-y-0.5">
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/dashboard/account?tab=profile")}
                                                className={`${active ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                                                    } group flex w-full justify-between items-center rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 uppercase tracking-wider`}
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
                                                className={`${active ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                                                    } group flex w-full justify-between items-center rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 uppercase tracking-wider`}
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
                                                className={`${active ? "bg-secondary text-white" : "text-secondary"
                                                    } group flex justify-between w-full items-center rounded-lg px-3 py-2 text-xs font-bold transition-all duration-200 uppercase tracking-wider`}
                                            >
                                                {t('common.logout')}
                                                <span className="material-symbols-outlined text-lg rtl:rotate-180">
                                                    logout
                                                </span>
                                            </button>
                                        )}
                                    </Menu.Item>
                                </div>
                                <div className="border-t border-slate-200 dark:border-white/10 pt-2 space-y-0.5">
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/privacy")}
                                                className={`${active ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"
                                                    } group flex w-full items-center rounded-lg px-3 py-1.5 text-xs transition-all duration-200 uppercase tracking-wider`}
                                            >
                                                {t('nav.privacyPolicy')}
                                            </button>
                                        )}
                                    </Menu.Item>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <button
                                                onClick={() => navigate("/terms")}
                                                className={`${active ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"
                                                    } group flex justify-between w-full items-center rounded-lg px-3 py-1.5 text-xs transition-all duration-200 uppercase tracking-wider`}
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
                <div className="lg:hidden bg-white dark:bg-surface-container-low border-t border-slate-200 dark:border-white/10 px-4 py-5 flex flex-col gap-4 animate-in fade-in slide-in-from-top-5 duration-200 overflow-y-auto max-h-[calc(100vh-4.5rem)]">

                    {/* Navigation Links */}
                    <nav className="flex flex-col gap-1.5">
                        {routes.map((route) => {
                            if ('group' in route) return null;
                            const isActive = pathname === route.path;
                            return (
                                <Link
                                    key={route.path || route.label}
                                    to={route.path || '#'}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-3.5 px-4 py-2.5 rounded-lg transition-all duration-200
                    ${isActive
                                            ? 'bg-primary/10 text-primary dark:text-white border border-primary/30'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
                                >
                                    <span className={`material-symbols-outlined text-xl ${isActive ? 'text-primary' : ''}`}>
                                        {route.icon}
                                    </span>
                                    <span className="font-semibold text-sm tracking-wide">{t(route.label, { defaultValue: route.label })}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            )}
        </header>
    );
}