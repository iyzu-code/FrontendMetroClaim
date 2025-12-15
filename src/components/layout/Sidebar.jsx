import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, Settings, LogOut, PlusCircle, Plane, FileClock } from 'lucide-react';
import { cn } from '@/lib/utils';
import useAuthStore from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Sidebar({ className }) {
  const { user, logout } = useAuthStore();





  return (
    <div className={cn("flex flex-col h-full bg-sidebar text-sidebar-foreground w-64", className)}>
      <div className="p-6">
         <h1 className="text-2xl font-bold tracking-tight text-white mb-6">MetroClaim</h1>
         
         <div className="bg-sidebar-accent rounded-lg p-3 flex items-center space-x-3 mb-6">
            <Avatar className="h-10 w-10 border-2 border-white/20">
                <AvatarFallback className="bg-blue-200 text-blue-800 font-bold">
                    {user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user?.name || 'User Name'}</p>
                <p className="text-xs text-blue-200 truncate">{user?.role || 'Staff'}</p>
            </div>
         </div>
      </div>

      <div className="px-3 flex-1 overflow-y-auto space-y-6">
        
        {/* Employee Section */}
        <div className="space-y-1">
            <p className="px-3 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2">Employee</p>
            <NavLink to="/dashboard" end className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
            </NavLink>
        </div>

        {/* Manager Section */}
        {(user?.role === 'Manager' || user?.role === 'Admin') && (
        <div className="space-y-1">
            <p className="px-3 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2">Manager</p>
            <NavLink to="/dashboard/manager" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
            </NavLink>
            <NavLink to="/dashboard/manager/history" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <FileClock className="h-5 w-5" />
                <span>History</span>
            </NavLink>
             <NavLink to="/dashboard/trips" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <Plane className="h-5 w-5" />
                <span>Trips</span>
            </NavLink>
        </div>
        )}

        {/* Finance Section */}
        {(user?.role === 'Finance' || user?.role === 'Admin') && (
        <div className="space-y-1">
            <p className="px-3 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2">Finance</p>
            <NavLink to="/dashboard/finance" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
            </NavLink>
             <NavLink to="/dashboard/trips" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <Plane className="h-5 w-5" />
                <span>Trips</span>
            </NavLink>
        </div>
        )}
        
        {/* Admin Section */}
        {user?.role === 'Admin' && (
        <div className="space-y-1">
             <p className="px-3 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2">Admin</p>
             <NavLink to="/dashboard/admin" className={({ isActive }) => cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-white/10 text-white" : "text-blue-100 hover:bg-white/5 hover:text-white"
            )}>
                <Settings className="h-5 w-5" />
                <span>Dashboard</span>
            </NavLink>
        </div>
        )}

      </div>

      <div className="p-4 border-t border-white/10">
        <Button variant="ghost" className="w-full justify-start text-blue-100 hover:text-white hover:bg-white/10" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
        </Button>
      </div>
    </div>
  );
}
