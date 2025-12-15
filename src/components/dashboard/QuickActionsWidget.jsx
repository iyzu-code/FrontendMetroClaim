import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, Utensils, Briefcase, Plus, Loader2, Wallet } from 'lucide-react';
import userLimitService from '@/services/userLimitService';
import categoryService from '@/services/categoryService';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Need to create Select or use native
import { toast } from 'sonner';

// Helper to map icon based on name
const getIconForCategory = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('transport') || lower.includes('taxi') || lower.includes('travel')) return Car;
    if (lower.includes('meal') || lower.includes('food') || lower.includes('dinner')) return Utensils;
    if (lower.includes('office') || lower.includes('supplies')) return Briefcase;
    return Wallet;
};

export default function QuickActionsWidget({ onQuickClaim }) {
    const [limits, setLimits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [selectedCategoryToAdd, setSelectedCategoryToAdd] = useState('');
    const [adding, setAdding] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const myLimits = await userLimitService.getMyLimits();
            setLimits(myLimits);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenAddModal = async () => {
        try {
            const allCats = await categoryService.getAll();
            // Filter out categories that user already has limits for
            const existingCategoryIds = limits.map(l => l.categoryId || l.Category?.id); // Safe check depending on DTO
            // Assuming Limit DTO has categoryId or similar. Let's rely on name matching if ID is missing in Limit DTO
            const existingNames = limits.map(l => l.categoryName);
            
            const filtered = allCats.filter(c => !existingNames.includes(c.name));
            setAvailableCategories(filtered);
            setIsAddModalOpen(true);
        } catch (e) {
            toast.error("Failed to load categories");
        }
    };

    const handleCreateLimit = async () => {
        if (!selectedCategoryToAdd) return;
        setAdding(true);
        try {
            await userLimitService.generateLimit(selectedCategoryToAdd);
            toast.success("Limit generated successfully!");
            setIsAddModalOpen(false);
            fetchData(); // Refresh limits
        } catch (e) {
            toast.error("Failed to generate limit");
        } finally {
            setAdding(false);
        }
    };

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Category</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-4 overflow-x-auto pb-2 items-start">
        {loading ? (
             <div className="flex w-full justify-center py-4"><Loader2 className="animate-spin text-gray-400" /></div>
        ) : (
            <>
                {limits.map((limit) => {
                    const Icon = getIconForCategory(limit.categoryName || "Other");
                    return (
                        <div key={limit.id} className="flex flex-col items-center gap-2 min-w-[80px]">
                            <button 
                                onClick={() => onQuickClaim(limit.categoryName)} // Pass ID if available, using Name for now to match Dashboard logic
                                className="h-14 w-14 rounded-full flex items-center justify-center transition-colors bg-blue-100 text-blue-600 hover:bg-blue-200"
                            >
                                <Icon className="h-6 w-6" />
                            </button>
                            <span className="text-xs font-medium text-gray-600 text-center truncate w-20" title={limit.categoryName}>{limit.categoryName}</span>
                            <span className="text-[10px] text-gray-400 font-semibold">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumSignificantDigits: 3 }).format(limit.remainingBalance)}
                            </span>
                        </div>
                    );
                })}
                
                {/* Add New Limit Button */}
                 <div className="flex flex-col items-center gap-2 min-w-[80px]">
                    <button 
                        onClick={handleOpenAddModal}
                        className="h-14 w-14 rounded-full flex items-center justify-center transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200 border-2 border-dashed border-gray-300"
                    >
                        <Plus className="h-6 w-6" />
                    </button>
                    <span className="text-xs font-medium text-gray-600">Add New</span>
                </div>
            </>
        )}
      </CardContent>

      {/* Add Limit Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Activate Category Limit</DialogTitle>
                <DialogDescription>Select a category to start claiming expenses.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
                {availableCategories.length > 0 ? (
                    <select 
                        className="w-full p-2 border rounded-md"
                        value={selectedCategoryToAdd}
                        onChange={(e) => setSelectedCategoryToAdd(e.target.value)}
                    >
                        <option value="">-- Select Category --</option>
                        {availableCategories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                ) : (
                    <p className="text-sm text-gray-500">You have activated all available categories.</p>
                )}
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateLimit} disabled={!selectedCategoryToAdd || adding}>
                    {adding ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                    Activate
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
