import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { FileClock, Loader2, FileText, History, Search, X } from 'lucide-react';
import reimbursementService from '@/services/reimbursementService';
import { format } from 'date-fns';

const getStatusVariant = (status) => {
    switch(status) {
        case 'Approved': case 'ManagerApproved': case 'FinanceApproved': return 'default';
        case 'Rejected': case 'Revise': return 'destructive';
        case 'Pending': case 'Submitted': return 'secondary';
        default: return 'outline';
    }
};

export default function ManagerHistoryPage() {
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Detail State
    const [selectedItem, setSelectedItem] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        const loadHistory = async () => {
             try {
                 const result = await reimbursementService.getManagerHistory();
                 const historyData = result.data || result; // Fallback
                 setData(Array.isArray(historyData) ? historyData : []);
                 setFilteredData(Array.isArray(historyData) ? historyData : []);
             } catch (error) {
                 console.error("Failed to load history", error);
             } finally {
                 setLoading(false);
             }
        };
        loadHistory();
    }, []);

    useEffect(() => {
        if (!searchTerm) {
            setFilteredData(data);
            return;
        }
        const lower = searchTerm.toLowerCase();
        setFilteredData(data.filter(item => 
            (item.employeeName?.toLowerCase().includes(lower) || item.userFullName?.toLowerCase().includes(lower)) ||
            (item.title?.toLowerCase().includes(lower)) ||
            (item.description?.toLowerCase().includes(lower)) ||
            (item.id?.toLowerCase().includes(lower))
        ));
    }, [searchTerm, data]);

    const handleRowClick = async (item) => {
        setSelectedItem(item);
        setDetailLoading(true);
        try {
            const fullDetails = await reimbursementService.getById(item.id);
            setSelectedItem(fullDetails);
        } catch (error) {
            console.error("Failed to fetch details", error);
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div className="space-y-6 fade-in">
             <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">History</h2>
                    <p className="text-muted-foreground">Archive of your team's processed requests.</p>
                </div>
            </div>

            <div className="flex items-center space-x-2">
                <Search className="text-muted-foreground w-4 h-4" />
                <Input 
                    placeholder="Search by employee, title, or ID..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Employee</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        <Loader2 className="animate-spin h-6 w-6 mx-auto" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredData.length > 0 ? (
                                filteredData.map((item) => (
                                    <TableRow 
                                        key={item.id} 
                                        onClick={() => handleRowClick(item)}
                                        className="cursor-pointer hover:bg-muted/50"
                                    >
                                        <TableCell className="text-xs">
                                            {format(new Date(item.createdAt), "dd MMM yyyy")}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{item.userFullName || item.userEmployeeId}</div>
                                            <div className="text-xs text-muted-foreground">{item.userEmployeeId}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{item.title}</div>
                                            <div className="text-xs text-muted-foreground truncate max-w-[200px]">{item.description}</div>
                                        </TableCell>
                                        <TableCell>
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.totalAmount)}
                                        </TableCell>
                                        <TableCell>
                                             <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                                        No history found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Detail Sheet */}
            <Sheet open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
                <SheetContent className="sm:max-w-xl w-full flex flex-col h-full">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Request Details</SheetTitle>
                        <SheetDescription>Reference ID: {selectedItem?.id}</SheetDescription>
                    </SheetHeader>
                    
                    {selectedItem && (
                        <ScrollArea className="flex-1 pr-4 -mr-4 px-1">
                            <div className="space-y-6 pb-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Title</label>
                                        <p className="font-semibold">{selectedItem.title}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Category</label>
                                        <p>{selectedItem.categoryName}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Total Amount</label>
                                        <p className="font-bold text-lg text-primary">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(selectedItem.totalAmount)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                                        <div className="mt-1"><Badge variant={getStatusVariant(selectedItem.status)}>{selectedItem.status}</Badge></div>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs font-medium text-muted-foreground">Employee</label>
                                        <p>{selectedItem.userFullName} ({selectedItem.userEmployeeId})</p>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs font-medium text-muted-foreground">Description</label>
                                        <p className="text-sm text-gray-700">{selectedItem.description || "-"}</p>
                                    </div>
                                </div>

                                <Separator />

                                {detailLoading ? (
                                     <div className="flex justify-center py-8">
                                         <Loader2 className="animate-spin h-8 w-8 text-primary" />
                                     </div>
                                ) : (
                                    <>
                                        {/* Items */}
                                        <div>
                                            <h4 className="text-sm font-semibold mb-3 flex items-center"><FileText className="w-4 h-4 mr-2"/> Expense Items</h4>
                                            <div className="space-y-3">
                                                {selectedItem.items?.length > 0 ? (
                                                    selectedItem.items.map((item) => (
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
                                                ))) : (
                                                    <p className="text-sm text-muted-foreground italic">No items found.</p>
                                                )}
                                            </div>
                                        </div>

                                        <Separator />

                                        {/* Logs */}
                                        <div>
                                            <h4 className="text-sm font-semibold mb-3 flex items-center"><History className="w-4 h-4 mr-2"/> History Logs</h4>
                                            <ol className="relative border-l border-gray-200 dark:border-gray-700 ml-2">                  
                                                {selectedItem.logs?.map((log) => (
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
                                    </>
                                )}
                            </div>
                        </ScrollArea>
                    )}
                </SheetContent>
            </Sheet>

            {/* Image Preview */}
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
        </div>
    );
}
