import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import DashboardNavbar from './Navbar'
import { useAppAuth } from '@/hooks/useAppAuth';
import Footer from './Footer';

export default function DashboardLayout() {
    const { isAdmin } = useAppAuth();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    return (
        <div className="flex min-h-screen pb-20 overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-background dark:text-on-surface font-body selection:bg-primary/30 transition-colors duration-200">
            <Sidebar isCollapsed={isSidebarCollapsed} isAdmin={isAdmin} />
            <div className={`flex-1 flex flex-col min-h-screen min-w-0 overflow-x-hidden transition-all duration-300 ${isSidebarCollapsed ? 'lg:ms-20' : 'lg:ms-72'} ms-0`}>
                {/* Top Navbar */}
                <DashboardNavbar
                    isSidebarCollapsed={isSidebarCollapsed}
                    setIsSidebarCollapsed={setIsSidebarCollapsed}
                    isMobileMenuOpen={isMobileMenuOpen}
                    setIsMobileMenuOpen={setIsMobileMenuOpen}
                    isAdmin={isAdmin}
                />

                {/* Page Content */}
                <main className="flex-1 min-h-0 flex flex-col p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
                    <div className="max-w-7xl w-full mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
            <Footer isAdmin={isAdmin} />

        </div>
    )
}
