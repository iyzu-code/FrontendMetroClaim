import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import EditReimbursementForm from '@/components/reimbursement/EditReimbursementForm';

export default function EditReimbursementPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto pb-10 fade-in">
      <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent" onClick={() => navigate(-1)}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Update Reimbursement</CardTitle>
          <CardDescription>Revise your reimbursement request.</CardDescription>
        </CardHeader>
        <CardContent>
           <EditReimbursementForm 
                reimbursementId={id} 
                onSuccess={() => navigate('/dashboard')} 
           />
        </CardContent>
      </Card>
    </div>
  );
}
