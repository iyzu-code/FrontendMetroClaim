import React from 'react';
import { Bell, Search, Menu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import useAuthStore from '@/store/authStore';

export default function Topbar({ onMenuClick }) {
  const user = useAuthStore(state => state.user);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center flex-1">
        <Button variant="ghost" size="icon" className="md:hidden mr-4" onClick={onMenuClick}>
            <Menu className="h-5 w-5" />
        </Button>
        <div className="relative w-full max-w-md hidden md:block">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input 
                placeholder="Search requests..." 
                className="pl-9 bg-gray-50 border-gray-200 focus-visible:ring-sidebar" 
            />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-sidebar">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border border-white"></span>
        </Button>
        <div className="h-8 w-px bg-gray-200 mx-2"></div>
        <Avatar className="h-8 w-8 cursor-pointer">
            <AvatarFallback className="bg-sidebar text-white text-xs">
                {user?.name?.substring(0,2).toUpperCase() || "US"}
            </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
