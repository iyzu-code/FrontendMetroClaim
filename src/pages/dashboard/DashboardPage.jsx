import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import SummaryWidget from '@/components/dashboard/SummaryWidget';
import QuickActionsWidget from '@/components/dashboard/QuickActionsWidget';
import RecentActivityWidget from '@/components/dashboard/RecentActivityWidget';
import userLimitService from '@/services/userLimitService';
import categoryService from '@/services/categoryService';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import CreateReimbursementForm from '@/components/reimbursement/CreateReimbursementForm';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); // to force refresh widgets

  useEffect(() => {
    categoryService.getAll().then(data => setCategories(data)).catch(console.error);
  }, []);

  const handleQuickClaim = async (categoryName) => {
    const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
    
    if (!category) {
        toast.error(`Category '${categoryName}' not found.`);
        return;
    }

    setSelectedCategory(category);
    setIsClaimModalOpen(true);
  };

  const handleSuccess = () => {
      setIsClaimModalOpen(false);
      setRefreshKey(prev => prev + 1); // Refresh widgets
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h2>
                <p className="text-muted-foreground mt-1">Overview of your reimbursement activities.</p>
            </div>
        </div>
        
        {/* Widgets Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <SummaryWidget key={`summary-${refreshKey}`} />
            <QuickActionsWidget key={`quick-${refreshKey}`} onQuickClaim={handleQuickClaim} />
            <RecentActivityWidget key={`recent-${refreshKey}`} />
        </div>

        <Dialog open={isClaimModalOpen} onOpenChange={setIsClaimModalOpen}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>New Reimbursement Claim</DialogTitle>
                    <DialogDescription>Submit your expenses for {selectedCategory?.name}.</DialogDescription>
                </DialogHeader>
                {selectedCategory && (
                    <CreateReimbursementForm 
                        defaultCategoryId={selectedCategory.id} 
                        categoryName={selectedCategory.name}
                        onSuccess={handleSuccess} 
                    />
                )}
            </DialogContent>
        </Dialog>
    </div>
  )
}
