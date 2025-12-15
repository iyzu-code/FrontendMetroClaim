import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileClock, Loader2, FileText, CheckCircle2, History, Check, X, RotateCcw } from 'lucide-react';
import reimbursementService from '@/services/reimbursementService';
import { format } from 'date-fns';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import EditReimbursementForm from '@/components/reimbursement/EditReimbursementForm';
import useAuthStore from '@/store/authStore';
import { toast } from 'sonner';

const getStatusVariant = (status) => {
    switch(status) {
        case 'Approved': case 'ManagerApproved': case 'FinanceApproved': return 'default';
        case 'Rejected': case 'Revise': return 'destructive';
        case 'Pending': case 'Submitted': return 'secondary';
        default: return 'outline';
    }
};

export default function RecentActivityWidget({ fetcher = reimbursementService.getMyReimbursements, title = "Recent Activity" }) {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Detail View State
    const [selectedId, setSelectedId] = useState(null);
    const [detailData, setDetailData] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    
    // Update Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Approval State
    const [approvalModalOpen, setApprovalModalOpen] = useState(false);
    const [approvalAction, setApprovalAction] = useState(null); // 0: Approve, 1: Reject, 2: Revise
    const [approvalComment, setApprovalComment] = useState("");
    const [processingApproval, setProcessingApproval] = useState(false);
    
    // Image Preview State
    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        const fetchRecent = async () => {
            try {
                const data = await fetcher();
                const recentSlice = data.slice(0, 5); // Just top 5? The manager might want more.
                // If fetcher is "Pending Approvals", maybe show more? Or pagination? For now sticking to widget style.

                const detailedRequests = await Promise.all(recentSlice.map(async (req) => {
                    try {
                        const detail = await reimbursementService.getById(req.id);
                        const sortedLogs = detail.logs?.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) || [];
                        const latestAction = sortedLogs.length > 0 ? sortedLogs[0].action : req.status;
                        
                        return { ...req, displayStatus: latestAction }; 
                    } catch (e) {
                        console.error(`Failed to fetch detail for ${req.id}`, e);
                        return { ...req, displayStatus: req.status };
                    }
                }));

                setRequests(detailedRequests);
            } catch (error) {
                console.error("Failed to fetch activity", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecent();
    }, [fetcher, refreshTrigger]);

    const handleRowClick = async (id) => {
        setSelectedId(id);
        setDetailLoading(true);
        try {
            const details = await reimbursementService.getById(id);
            setDetailData(details);
        } catch (error) {
            console.error("Failed to fetch details", error);
        } finally {
            setDetailLoading(false);
        }
    };

    const closeDetail = () => {
         setSelectedId(null);
         setDetailData(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        closeDetail(); // Close detail sheet
        setRefreshTrigger(prev => prev + 1); // Refresh list
    };

    // Approval Logic
    const openApprovalModal = (action) => {
        setApprovalAction(action);
        setApprovalComment("");
        setApprovalModalOpen(true);
    };

    const submitApproval = async () => {
        if (!selectedId || approvalAction === null) return;
        setProcessingApproval(true);
        try {
            await reimbursementService.processApproval(selectedId, approvalAction, approvalComment);
            toast.success("Request processed successfully.");
            setApprovalModalOpen(false);
            closeDetail();
            setRefreshTrigger(prev => prev + 1);
        } catch (error) {
            console.error(error);
            toast.error("Failed to process request.");
        } finally {
            setProcessingApproval(false);
        }
    };

    const canApprove = (detail) => {
        if (!user || !detail) return false;
        if (user.role === 'Manager' && (detail.status === 'Submitted' || detail.status === 'Pending')) return true;
        if (user.role === 'Finance' && detail.status === 'ManagerApproved') return true;
         // Special case where Finance might override? For now stick to flow.
        return false;
    };

  return (
    <>
    <Card className="col-span-1 md:col-span-2 lg:col-span-4">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
             <div className="p-4 text-center text-sm text-gray-500">Loading activity...</div>
        ) : requests.length > 0 ? (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Reference ID</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map((req) => (
                        <TableRow 
                            key={req.id} 
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleRowClick(req.id)}
                        >
                            <TableCell className="font-medium text-xs">{req.id.substring(0, 8)}...</TableCell>
                            <TableCell>{req.title}</TableCell>
                            <TableCell>
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(req.totalAmount || req.amount)}
                            </TableCell>
                            <TableCell>
                                <Badge variant={getStatusVariant(req.displayStatus)}>{req.displayStatus}</Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <FileClock className="h-12 w-12 mb-4 text-gray-300" />
                <p>No recent activity found.</p>
            </div>
        )}
      </CardContent>
    </Card>

    {/* Detail Sheet */}
    <Sheet open={!!selectedId} onOpenChange={(open) => !open && closeDetail()}>
        <SheetContent className="sm:max-w-xl w-full flex flex-col h-full">
            <SheetHeader className="mb-6">
                <SheetTitle>Claim Details</SheetTitle>
                <SheetDescription>Reference ID: {selectedId}</SheetDescription>
            </SheetHeader>
            
            {detailLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
            ) : detailData ? (
                <>
                <ScrollArea className="flex-1 pr-4 -mr-4 px-1">
                    <div className="space-y-6 pb-6">
                        {/* Header Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Title</label>
                                <p className="font-semibold">{detailData.title}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Category</label>
                                <p>{detailData.categoryName || detailData.category?.name}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Total Amount</label>
                                <p className="font-bold text-lg text-primary">
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(detailData.totalAmount)}
                                </p>
                            </div>
                             <div>
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <div className="mt-1"><Badge variant={getStatusVariant(detailData.status)}>{detailData.status}</Badge></div>
                            </div>
                            <div className="col-span-2">
                                <label className="text-xs font-medium text-muted-foreground">Description</label>
                                <p className="text-sm text-gray-700">{detailData.description || "-"}</p>
                            </div>
                             <div className="col-span-2">
                                <label className="text-xs font-medium text-muted-foreground">Submitted Date</label>
                                <p className="text-sm">{detailData.createdAt ? format(new Date(detailData.createdAt), "dd MMM yyyy, HH:mm") : "-"}</p>
                            </div>
                             <div className="col-span-2">
                                <label className="text-xs font-medium text-muted-foreground">Employee</label>
                                <p className="text-sm font-medium">{detailData.employeeName || detailData.employeeId}</p>
                            </div>
                        </div>

                        <Separator />
                        
                        {/* Update Action (Employee) */}
                        {detailData.logs && detailData.logs.length > 0 && 
                        (['ManagerRevision', 'Drafted'].includes(detailData.logs.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))[0].action)) &&
                        user?.id === detailData.employeeId && // Only if I am the owner
                        (
                            <div className="py-4">
                                <Button className="w-full" onClick={() => setIsEditModalOpen(true)}>
                                    Update Claim
                                </Button>
                            </div>
                        )}
                        
                        {/* Approval Actions (Manager/Finance) */}
                        {canApprove(detailData) && (
                            <div className="py-4 grid grid-cols-3 gap-2">
                                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => openApprovalModal(0)}>
                                    <Check className="w-4 h-4 mr-2" /> Approve
                                </Button>
                                <Button variant="outline" className="w-full text-yellow-600 border-yellow-200 hover:bg-yellow-50" onClick={() => openApprovalModal(2)}>
                                    <RotateCcw className="w-4 h-4 mr-2" /> Revise
                                </Button>
                                <Button variant="destructive" className="w-full" onClick={() => openApprovalModal(1)}>
                                    <X className="w-4 h-4 mr-2" /> Reject
                                </Button>
                            </div>
                        )}

                        <Separator />
                        
                        {/* Items Section */}
                        <div>
                            <h4 className="text-sm font-semibold mb-3 flex items-center"><FileText className="w-4 h-4 mr-2"/> Expense Items</h4>
                            <div className="space-y-3">
                                {detailData.items?.map((item) => (
                                    <div key={item.id} className="border rounded-lg p-3 text-sm bg-muted/20">
                                        <div className="flex justify-between mb-1">
                                            <span className="font-medium text-gray-900">{format(new Date(item.dateOfExpense), "dd MMM yyyy")}</span>
                                            <span className="font-bold">
                                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.amount)}
                                            </span>
                                        </div>
                                        {item.receipt && (
                                            <div className="mt-2">
                                                 <span className="text-xs text-blue-600 underline cursor-pointer" onClick={() => setPreviewImage(item.receipt)}>View Receipt</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <Separator />

                        {/* Logs Section */}
                        <div>
                            <h4 className="text-sm font-semibold mb-3 flex items-center"><History className="w-4 h-4 mr-2"/> Approval History</h4>
                            <ol className="relative border-l border-gray-200 dark:border-gray-700 ml-2">                  
                                {detailData.logs?.map((log) => (
                                    <li key={log.id} className="mb-6 ml-4">
                                        <div className="absolute w-3 h-3 bg-gray-200 rounded-full mt-1.5 -left-1.5 border border-white dark:border-gray-900 dark:bg-gray-700"></div>
                                        <time className="mb-1 text-xs font-normal leading-none text-gray-400 dark:text-gray-500">
                                            {format(new Date(log.createdAt), "dd MMM yyyy, HH:mm")}
                                        </time>
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {log.action} <span className="text-muted-foreground font-normal">by {log.approverName || "System"}</span>
                                        </h3>
                                        {log.comment && <p className="mb-4 text-sm font-normal text-gray-500 dark:text-gray-400 italic">"{log.comment}"</p>}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </ScrollArea>
                </>
            ) : (
                <div className="text-red-500 text-center">Failed to load details</div>
            )}
            
        </SheetContent>
    </Sheet>

    {/* Edit Modal (Employee) */}
    <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>Update Reimbursement</DialogTitle>
                <DialogDescription>Revise your reimbursement request.</DialogDescription>
            </DialogHeader>
            {selectedId && (
                <EditReimbursementForm 
                    reimbursementId={selectedId} 
                    onSuccess={handleEditSuccess} 
                />
            )}
        </DialogContent>
    </Dialog>

    {/* Approval Modal (Manager/Finance) */}
    <Dialog open={approvalModalOpen} onOpenChange={setApprovalModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>
                    {approvalAction === 0 ? "Approve Request" : approvalAction === 1 ? "Reject Request" : "Request Revision"}
                </DialogTitle>
                <DialogDescription>
                    {approvalAction === 0 ? "Are you sure you want to approve this request?" : "Please provide a reason for this action."}
                </DialogDescription>
            </DialogHeader>
            
            {(approvalAction === 1 || approvalAction === 2) && (
                <div className="grid gap-4 py-4">
                    <Textarea 
                        placeholder="Add a comment (required)..." 
                        value={approvalComment} 
                        onChange={(e) => setApprovalComment(e.target.value)} 
                    />
                </div>
            )}
            
            <DialogFooter>
                <Button variant="outline" onClick={() => setApprovalModalOpen(false)}>Cancel</Button>
                <Button 
                    variant={approvalAction === 1 ? "destructive" : "default"} 
                    onClick={submitApproval}
                    disabled={processingApproval || ((approvalAction === 1 || approvalAction === 2) && !approvalComment.trim())}
                >
                    {processingApproval && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirm
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    {/* Image Preview Modal */}
    <Dialog open={!!previewImage} onOpenChange={(open) => !open && setPreviewImage(null)}>
        <DialogContent className="sm:max-w-4xl p-0 bg-transparent border-none shadow-none flex justify-center items-center">
             <div className="relative max-w-full max-h-[90vh]">
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute -top-10 -right-0 text-white hover:bg-white/20 rounded-full md:-right-10 md:top-0" 
                    onClick={() => setPreviewImage(null)}
                >
                    <X className="w-6 h-6"/>
                 </Button>
                 <img src={previewImage} alt="Receipt Preview" className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain bg-white" />
             </div>
        </DialogContent>
    </Dialog>
    </>
  );
}
