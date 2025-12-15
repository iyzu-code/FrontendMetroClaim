import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Plane, Calendar, MapPin, Users, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import tripService from '@/services/tripService';
import userService from '@/services/userService';
import useAuthStore from '@/store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const tripSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().optional(),
  destination: z.string().min(1, "Destination is required"),
  startDate: z.string().min(1, "Start Date is required"),
  endDate: z.string().min(1, "End Date is required"),
  participantIds: z.array(z.string()).min(1, "At least one participant is required")
});

export default function TripsPage() {
  const { user } = useAuthStore();
  const [trips, setTrips] = useState([]);
  const [managerTrips, setManagerTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [openCombobox, setOpenCombobox] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { register, handleSubmit, control, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      title: "",
      description: "",
      destination: "",
      startDate: "",
      endDate: "",
      participantIds: []
    }
  });

  const selectedParticipants = watch("participantIds");

  useEffect(() => {
    // Only fetching manager trips as per simplified requirement
    fetchManagerTrips();
    if (user?.role === 'Manager') {
        fetchParticipantsData();
    }
  }, [user]);

  const fetchManagerTrips = async () => {
      setLoading(true);
      try {
          const data = await tripService.getManagerTrips();
          setManagerTrips(data);
      } catch (error) {
          console.error(error);
      } finally {
          setLoading(false);
      }
  };

  const fetchParticipantsData = async () => {
      try {
          const [subs, all] = await Promise.all([
              userService.getSubordinates(),
              userService.getAll()
          ]);
          
          // Logic: Subs first, then others. Remove duplicates (subs are in all).
          const subIds = new Set(subs.map(s => s.id));
          const others = all.filter(u => !subIds.has(u.id));
          
          // Mark them for UI distinction if needed, or just sort
          const sorted = [
              ...subs.map(s => ({ ...s, isSubordinate: true })),
              ...others.map(o => ({ ...o, isSubordinate: false }))
          ];
          
          setAvailableUsers(sorted);
      } catch (error) {
          console.error(error);
      }
  };

  const onSubmit = async (data) => {
    setCreateLoading(true);
    try {
        // Ensure dates are ISO
        const payload = {
            ...data,
            startDate: new Date(data.startDate).toISOString(),
            endDate: new Date(data.endDate).toISOString(),
        };

        await tripService.create(payload);
        toast.success("Trip created successfully!");
        setIsCreateOpen(false);
        reset();
        fetchTrips(); 
    } catch (error) {
        console.error(error);
        toast.error("Failed to create trip.");
    } finally {
        setCreateLoading(false);
    }
  };

  const toggleParticipant = (id) => {
      const current = selectedParticipants || [];
      if (current.includes(id)) {
          setValue('participantIds', current.filter(p => p !== id));
      } else {
          setValue('participantIds', [...current, id]);
      }
  };
  
  const removeParticipant = (id) => {
      const current = selectedParticipants || [];
      setValue('participantIds', current.filter(p => p !== id));
  };

  const handlePublishTrip = async () => {
      if (!selectedTrip) return;
      setActionLoading('publish');
      try {
          await tripService.publish(selectedTrip.id);
          toast.success("Trip published successfully!");
          setIsDetailOpen(false);
          fetchManagerTrips();
      } catch (error) {
          console.error(error);
          toast.error("Failed to publish trip.");
      } finally {
          setActionLoading(null);
      }
  };

  const handleCancelTrip = async () => {
      if (!selectedTrip) return;
      setActionLoading('cancel');
      try {
          await tripService.cancel(selectedTrip.id);
          toast.success("Trip cancelled successfully.");
          setIsDetailOpen(false);
          fetchManagerTrips();
      } catch (error) {
          console.error(error);
          toast.error("Failed to cancel trip.");
      } finally {
          setActionLoading(null);
      }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="text-3xl font-bold tracking-tight">Trip Management</h2>
            <p className="text-muted-foreground">Plan and manage your business trips.</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Create Trip
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Create New Trip</DialogTitle>
                    <DialogDescription>Plan a new business trip and invite participants.</DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <div className="grid gap-2">
                        <Label>Trip Title</Label>
                        <Input placeholder="e.g. Client Visit Jakarta" {...register("title")} />
                        {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label>Destination</Label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="City, Country" {...register("destination")} />
                        </div>
                        {errors.destination && <p className="text-red-500 text-xs">{errors.destination.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Start Date</Label>
                            <Input type="date" {...register("startDate")} />
                            {errors.startDate && <p className="text-red-500 text-xs">{errors.startDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input type="date" {...register("endDate")} />
                            {errors.endDate && <p className="text-red-500 text-xs">{errors.endDate.message}</p>}
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Description</Label>
                        <Textarea placeholder="Trip purpose and details..." {...register("description")} />
                    </div>

                    <div className="grid gap-2">
                        <Label>Participants</Label>
                        
                        {/* Selected Participants List (Tags) */}
                        <div className="flex flex-wrap gap-2 mb-2">
                            {selectedParticipants.map(id => {
                                const participant = availableUsers.find(u => u.id === id) || (id === user?.id ? user : null);
                                if (!participant) return null;
                                return (
                                    <Badge key={id} variant="secondary" className="flex items-center gap-1">
                                        {participant.name || participant.fullName || participant.username || participant.email}
                                        {id !== user?.id && (
                                            <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => removeParticipant(id)} />
                                        )}
                                    </Badge>
                                );
                            })}
                        </div>

                        <Popover open={openCombobox} onOpenChange={setOpenCombobox} modal={true}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" aria-expanded={openCombobox} className="w-full justify-between">
                                    Select participants...
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0 z-[60]" align="start">
                                <div className="flex flex-col h-[300px]">
                                    <div className="p-3 border-b">
                                        <Input 
                                            placeholder="Search user..." 
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="h-9"
                                        />
                                    </div>
                                    <ScrollArea className="flex-1">
                                        <div className="p-2 space-y-1">
                                           {/* Subordinates Group */}
                                            {availableUsers.some(u => u.isSubordinate) && (
                                               <div className="mb-2">
                                                   <h4 className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Subordinates</h4>
                                                   {availableUsers.filter(u => {
                                                        const name = u.name || u.fullName || u.username || "";
                                                        const email = u.email || "";
                                                        return u.isSubordinate && (name.toLowerCase().includes(searchTerm.toLowerCase()) || email.toLowerCase().includes(searchTerm.toLowerCase()));
                                                   }).map(u => (
                                                        <div 
                                                            key={u.id}
                                                            onClick={() => toggleParticipant(u.id)}
                                                            className={cn(
                                                                "flex items-center justify-between w-full px-2 py-2 rounded-sm cursor-pointer text-sm hover:bg-accent hover:text-accent-foreground",
                                                                selectedParticipants.includes(u.id) ? "bg-accent/50" : ""
                                                            )}
                                                        >
                                                            <div className="flex flex-col">
                                                                <span className="font-medium">{u.name || u.fullName || u.username || "Unknown"}</span>
                                                                <span className="text-xs text-muted-foreground">{u.email || "No email"}</span>
                                                            </div>
                                                            {selectedParticipants.includes(u.id) && <Check className="h-4 w-4 text-primary" />}
                                                        </div>
                                                   ))}
                                               </div>
                                            )}
                                            
                                            {/* Other Group */}
                                            <div className="mb-2">
                                                 <h4 className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Other Employees</h4>
                                                 {availableUsers
                                                    .filter(u => {
                                                        const name = u.name || u.fullName || u.username || "";
                                                        const email = u.email || "";
                                                        return !u.isSubordinate && u.id !== user?.id && (name.toLowerCase().includes(searchTerm.toLowerCase()) || email.toLowerCase().includes(searchTerm.toLowerCase()));
                                                    })
                                                    .map(u => (
                                                        <div 
                                                            key={u.id}
                                                            onClick={() => toggleParticipant(u.id)}
                                                            className={cn(
                                                                "flex items-center justify-between w-full px-2 py-2 rounded-sm cursor-pointer text-sm hover:bg-accent hover:text-accent-foreground",
                                                                selectedParticipants.includes(u.id) ? "bg-accent/50" : ""
                                                            )}
                                                        >
                                                            <div className="flex flex-col text-left">
                                                                <span className="font-medium">{u.name || u.fullName || u.username || "Unknown"}</span>
                                                                <span className="text-xs text-muted-foreground">{u.email || "No email"}</span>
                                                            </div>
                                                            {selectedParticipants.includes(u.id) && <Check className="h-4 w-4 text-primary" />}
                                                        </div>
                                                    ))
                                                 }
                                                 {availableUsers.filter(u => {
                                                     const name = u.name || u.fullName || u.username || "";
                                                     const email = u.email || "";
                                                     return (name.toLowerCase().includes(searchTerm.toLowerCase()) || email.toLowerCase().includes(searchTerm.toLowerCase()));
                                                 }).length === 0 && (
                                                     <div className="text-center py-4 text-sm text-muted-foreground">No users found.</div>
                                                 )}
                                            </div>
                                        </div>
                                    </ScrollArea>
                                </div>
                            </PopoverContent>
                        </Popover>
                        
                        {errors.participantIds && <p className="text-red-500 text-xs">{errors.participantIds.message}</p>}
                    </div>
                    
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={createLoading}>
                            {createLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Trip
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
          <CardHeader>
              <CardTitle>Managed Trips</CardTitle>
              <CardDescription>Overview of trips you have organized.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                 <TableHeader>
                     <TableRow>
                         <TableHead>Title</TableHead>
                         <TableHead>Destination</TableHead>
                         <TableHead>Dates</TableHead>
                         <TableHead>Participants</TableHead>
                         <TableHead>Status</TableHead>
                     </TableRow>
                 </TableHeader>
                 <TableBody>
                     {loading ? (
                          <TableRow>
                             <TableCell colSpan={5} className="text-center h-24">
                                 <div className="flex justify-center"><Loader2 className="animate-spin h-6 w-6 text-primary" /></div>
                             </TableCell>
                         </TableRow>
                     ) : managerTrips.length === 0 ? (
                         <TableRow>
                             <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                 No trips found.
                             </TableCell>
                         </TableRow>
                     ) : (
                         managerTrips.map(trip => (
                             <TableRow 
                                key={trip.id} 
                                className="cursor-pointer hover:bg-muted/50"
                                onClick={() => {
                                    setSelectedTrip(trip);
                                    setIsDetailOpen(true);
                                }}
                             >
                                 <TableCell className="font-medium">{trip.title}</TableCell>
                                 <TableCell>{trip.destination}</TableCell>
                                 <TableCell>
                                     {format(new Date(trip.startDate), 'dd MMM')} - {format(new Date(trip.endDate), 'dd MMM yyyy')}
                                 </TableCell>
                                 <TableCell>
                                      <div className="flex items-center">
                                          <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                                          <span>{trip.participants?.length || 0}</span>
                                      </div>
                                 </TableCell>
                                 <TableCell>
                                     <Badge variant={trip.status === 'Approved' ? 'default' : 'secondary'}>
                                         {trip.status}
                                     </Badge>
                                 </TableCell>
                             </TableRow>
                         ))
                     )}
                 </TableBody>
             </Table>
          </CardContent>
      </Card>

      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent className="sm:max-w-xl overflow-y-auto">
              <SheetHeader>
                  <SheetTitle>Trip Details</SheetTitle>
                  <SheetDescription>View complete details and participant status.</SheetDescription>
              </SheetHeader>
              
              {selectedTrip && (
                  <div className="mt-6 space-y-6">
                      {/* Header Info */}
                      <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-primary">{selectedTrip.title}</h3>
                          <Badge variant={selectedTrip.status === 'Approved' ? 'default' : 'outline'}>
                              {selectedTrip.status}
                          </Badge>
                      </div>
                      
                      {/* Description */}
                      {selectedTrip.description && (
                          <div className="text-sm text-gray-600 bg-muted/30 p-3 rounded-md">
                              {selectedTrip.description}
                          </div>
                      )}
                      
                      {/* Key Details Grid */}
                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                              <Label className="text-xs text-muted-foreground">Destination</Label>
                              <div className="flex items-center text-sm font-medium">
                                  <MapPin className="h-3.5 w-3.5 mr-1.5 text-primary" />
                                  {selectedTrip.destination}
                              </div>
                          </div>
                          <div className="space-y-1">
                              <Label className="text-xs text-muted-foreground">Manager</Label>
                              <div className="flex items-center text-sm font-medium">
                                  <Users className="h-3.5 w-3.5 mr-1.5 text-primary" />
                                  {selectedTrip.managerName || "Unknown"}
                              </div>
                          </div>
                          <div className="col-span-2 space-y-1">
                              <Label className="text-xs text-muted-foreground">Dates</Label>
                              <div className="flex items-center text-sm font-medium">
                                  <Calendar className="h-3.5 w-3.5 mr-1.5 text-primary" />
                                  {format(new Date(selectedTrip.startDate), 'dd MMM yyyy')} - {format(new Date(selectedTrip.endDate), 'dd MMM yyyy')}
                              </div>
                          </div>
                          <div className="col-span-2 space-y-1">
                              <Label className="text-xs text-muted-foreground">Est. Cost</Label>
                              <div className="text-sm font-medium">
                                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(selectedTrip.cost || 0)}
                              </div>
                          </div>
                      </div>
                      
                      {/* Participants Table */}
                      <div>
                          <h4 className="text-sm font-semibold mb-3 flex items-center">
                              <Users className="h-4 w-4 mr-2" /> Participants
                          </h4>
                          <div className="border rounded-md overflow-hidden">
                              <Table>
                                  <TableHeader>
                                      <TableRow className="bg-muted/50">
                                          <TableHead className="h-8 text-xs">Employee</TableHead>
                                          <TableHead className="h-8 text-xs">Claim Status</TableHead>
                                          <TableHead className="h-8 text-xs text-right">Amount</TableHead>
                                      </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                      {selectedTrip.participants?.map((p, idx) => (
                                          <TableRow key={idx} className="h-10">
                                              <TableCell className="text-sm font-medium py-2">{p.fullName || "User"}</TableCell>
                                              <TableCell className="py-2">
                                                  <Badge variant="outline" className={cn(
                                                      "text-[10px] px-1.5 py-0 h-5",
                                                      p.reimbursementStatus === 'Pending' ? "bg-yellow-50 text-yellow-700 border-yellow-200" :
                                                      p.reimbursementStatus === 'Approved' ? "bg-green-50 text-green-700 border-green-200" :
                                                      p.reimbursementStatus === 'Rejected' ? "bg-red-50 text-red-700 border-red-200" :
                                                      "text-muted-foreground"
                                                  )}>
                                                      {p.reimbursementStatus}
                                                  </Badge>
                                              </TableCell>
                                              <TableCell className="text-sm text-right py-2">
                                                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p.currentAmount || 0)}
                                              </TableCell>
                                          </TableRow>
                                      ))}
                                      {(!selectedTrip.participants || selectedTrip.participants.length === 0) && (
                                          <TableRow>
                                              <TableCell colSpan={3} className="text-center text-xs text-muted-foreground py-4">
                                                  No participants found.
                                              </TableCell>
                                          </TableRow>
                                      )}
                                  </TableBody>
                              </Table>
                          </div>
                      </div>
                      
                      {selectedTrip.status === 'FinanceApproved' && (
                          <SheetFooter className="mt-6 sm:justify-between gap-4 border-t pt-4">
                              <Button 
                                  variant="destructive" 
                                  onClick={handleCancelTrip}
                                  disabled={!!actionLoading}
                                  className="w-full sm:w-auto"
                              >
                                  {actionLoading === 'cancel' ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cancel Trip"}
                              </Button>
                              <Button 
                                  onClick={handlePublishTrip} 
                                  disabled={!!actionLoading}
                                  className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                              >
                                  {actionLoading === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm & Publish"}
                              </Button>
                          </SheetFooter>
                      )}
                  </div>
              )}
          </SheetContent>
      </Sheet>
    </div>
  );
}


