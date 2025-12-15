import React from 'react';
import { useQuery } from '@tanstack/react-query';
import reimbursementService from '@/services/reimbursementService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function MyReimbursementsPage() {
  const { data: requests, isLoading } = useQuery({
    queryKey: ['my-reimbursements'],
    queryFn: reimbursementService.getMyReimbursements
  });

  const getStatusColor = (status) => {
    switch(status) {
        case 'Approved': return 'default'; // dark/primary
        case 'Rejected': return 'destructive';
        case 'Pending': return 'secondary';
        default: return 'outline';
    }
  };

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-3xl font-bold tracking-tight">My Requests</h2>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests?.map((req) => (
                    <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.title}</TableCell>
                        <TableCell>{format(new Date(req.createdDate || new Date()), 'dd MMM yyyy')}</TableCell>
                        <TableCell>{/* Need to sum items or get from DTO */}</TableCell>
                        <TableCell><Badge variant={getStatusColor(req.status)}>{req.status}</Badge></TableCell>
                    </TableRow>
                ))}
                {!requests || requests.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                            No requests found.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
