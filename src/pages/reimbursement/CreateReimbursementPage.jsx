import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import CreateReimbursementForm from '@/components/reimbursement/CreateReimbursementForm';

export default function CreateReimbursementPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryIdParam = searchParams.get('categoryId');
  
  return (
    <div className="max-w-3xl mx-auto pb-10 fade-in">
      <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent" onClick={() => navigate(-1)}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>New Reimbursement Claim</CardTitle>
          <CardDescription>Submit your expenses.</CardDescription>
        </CardHeader>
        <CardContent>
           <CreateReimbursementForm 
                defaultCategoryId={categoryIdParam} 
                categoryName="Selected Category"
                onSuccess={() => navigate('/dashboard/requests')} 
           />
        </CardContent>
      </Card>
    </div>
  );
}
