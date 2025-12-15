import React from 'react';
import RecentActivityWidget from '@/components/dashboard/RecentActivityWidget';
import reimbursementService from '@/services/reimbursementService';

export default function ManagerDashboardPage() {
    return (
        <div className="space-y-6 fade-in">
             <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Manager Dashboard</h2>
                    <p className="text-muted-foreground">Overview of your team's reimbursement requests.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                 <RecentActivityWidget 
                    fetcher={reimbursementService.getPendingApprovals}
                    title="Team Reimbursements"
                 />
            </div>
        </div>
    );
}
