import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Trash2, Loader2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import reimbursementService from '@/services/reimbursementService';
import { toast } from 'sonner';

// Schema
const itemSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
  dateOfExpense: z.string().min(1, "Date is required"),
  receipt: z.any().optional(),
});

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  categoryId: z.string().min(1, "Category is required"),
  items: z.array(itemSchema).min(1, "At least one item is required"),
});

export default function CreateReimbursementForm({ defaultCategoryId, onSuccess, categoryName }) {
  const [loading, setLoading] = useState(false);

  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: defaultCategoryId || "",
      items: [{ amount: "", dateOfExpense: "", receipt: null }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  useEffect(() => {
    if (defaultCategoryId) {
        setValue('categoryId', defaultCategoryId);
    }
  }, [defaultCategoryId, setValue]);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
        const processedItems = await Promise.all(data.items.map(async (item) => {
            let receiptBase64 = null;
            if (item.receipt && item.receipt.length > 0) {
                receiptBase64 = await convertToBase64(item.receipt[0]);
            }
            return {
                amount: parseFloat(item.amount),
                dateOfExpense: item.dateOfExpense,
                receipt: receiptBase64
            };
        }));

        await reimbursementService.create({
            title: data.title,
            description: data.description,
            categoryId: data.categoryId,
            items: processedItems
        });

        toast.success("Reimbursement submitted successfully!");
        if (onSuccess) onSuccess();
    } catch (error) {
        toast.error("Failed to submit reimbursement.");
        console.error(error);
    } finally {
        setLoading(false);
    }
  };

  return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Main Details */}
        <div className="space-y-4">
            <div className="grid gap-2">
                <Label>Title</Label>
                <Input placeholder={`e.g. ${categoryName || 'Expense'} Claim`} {...register("title")} />
                {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
            </div>
            
             <div className="grid gap-2">
                <Label>Description</Label>
                <Input placeholder="Optional details..." {...register("description")} />
            </div>
        </div>

        {/* Items */}
        <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-medium">Expense Items</h3>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ amount: "", dateOfExpense: "", receipt: null })}>
                    <Plus className="h-3 w-3 mr-2" /> Add Item
                </Button>
            </div>

            <div className="max-h-[300px] overflow-y-auto pr-2 space-y-4">
            {fields.map((field, index) => (
                <div key={field.id} className="grid gap-4 p-4 border rounded-md bg-gray-50/50 relative">
                    {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-red-500 hover:text-red-700 hover:bg-red-50 h-6 w-6" onClick={() => remove(index)}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    )}
                    
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs">Amount</Label>
                            <Input type="number" placeholder="0" className="h-8" {...register(`items.${index}.amount`)} />
                            {errors.items?.[index]?.amount && <p className="text-red-500 text-xs">{errors.items[index].amount.message}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label className="text-xs">Date</Label>
                            <Input type="date" className="h-8" {...register(`items.${index}.dateOfExpense`)} />
                            {errors.items?.[index]?.dateOfExpense && <p className="text-red-500 text-xs">{errors.items[index].dateOfExpense.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs">Receipt</Label>
                        <Input type="file" accept="image/*,.pdf" className="h-8 text-xs" {...register(`items.${index}.receipt`)} />
                    </div>
                </div>
            ))}
            </div>
        </div>

        <div className="pt-2 flex justify-end">
            <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Claim
            </Button>
        </div>

      </form>
  );
}
