import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Sheet, SheetContent } from '@/components/ui/sheet'; // I will need to create this or mock it if complex

// Just using a mobile overlay logic for now if Sheet is missing, but let's try to validly use layout
export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-dashboard-bg overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
            <Sidebar />
        </div>

        {/* Mobile Sidebar (Mock Sheet for now if component missing, or I will implement Sheet separately) */}
        {sidebarOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
                <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
                <div className="relative bg-sidebar w-64 h-full shadow-lg animate-in slide-in-from-left">
                     <Sidebar />
                </div>
            </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
            <Topbar onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 overflow-y-auto p-6">
                <Outlet />
            </main>
        </div>
    </div>
  );
}
