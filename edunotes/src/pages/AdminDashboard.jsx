import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    LayoutDashboard, Upload, FileText, Users, IndianRupee, 
    TrendingUp, Plus, Edit, Trash2, Eye, EyeOff, Search,
    Package, BarChart3, ShoppingBag, X
} from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from 'date-fns';
import ContentUploadForm from '@/components/admin/ContentUploadForm';
import SalesChart from '@/components/admin/SalesChart';

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [showUploadDialog, setShowUploadDialog] = useState(false);
    const [editingContent, setEditingContent] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const queryClient = useQueryClient();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                if (currentUser.role !== 'admin') {
                    window.location.href = createPageUrl('Home');
                    return;
                }
                setUser(currentUser);
            } catch (e) {
                base44.auth.redirectToLogin();
            }
        };
        loadUser();
    }, []);

    const { data: contents = [] } = useQuery({
        queryKey: ['admin-contents'],
        queryFn: () => base44.entities.Content.list('-created_date'),
        enabled: !!user,
    });

    const { data: transactions = [] } = useQuery({
        queryKey: ['admin-transactions'],
        queryFn: () => base44.entities.Transaction.list('-created_date'),
        enabled: !!user,
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Content.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['admin-contents']),
    });

    const togglePublishMutation = useMutation({
        mutationFn: ({ id, is_published }) => base44.entities.Content.update(id, { is_published }),
        onSuccess: () => queryClient.invalidateQueries(['admin-contents']),
    });

    // Stats
    const totalRevenue = transactions
        .filter(t => t.payment_status === 'success')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalSales = transactions.filter(t => t.payment_status === 'success').length;
    const uniqueCustomers = [...new Set(transactions.map(t => t.student_email))].length;
    const publishedContent = contents.filter(c => c.is_published).length;

    const filteredContents = contents.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!user) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-pulse text-slate-400">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                            <LayoutDashboard className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
                            <p className="text-sm text-slate-500">Manage your content and sales</p>
                        </div>
                    </div>
                    <Button 
                        onClick={() => setShowUploadDialog(true)}
                        className="bg-indigo-600 hover:bg-indigo-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Upload Content
                    </Button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-emerald-100 text-sm">Total Revenue</p>
                                        <p className="text-3xl font-bold mt-1">₹{totalRevenue.toLocaleString()}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                        <IndianRupee className="w-6 h-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-indigo-100 text-sm">Total Sales</p>
                                        <p className="text-3xl font-bold mt-1">{totalSales}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                        <ShoppingBag className="w-6 h-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-purple-100 text-sm">Students</p>
                                        <p className="text-3xl font-bold mt-1">{uniqueCustomers}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                        <Users className="w-6 h-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500 to-amber-600 text-white">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-amber-100 text-sm">Published</p>
                                        <p className="text-3xl font-bold mt-1">{publishedContent}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                        <Package className="w-6 h-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Chart */}
                <div className="mb-8">
                    <SalesChart transactions={transactions} />
                </div>

                {/* Content Management */}
                <Tabs defaultValue="content" className="space-y-6">
                    <TabsList className="bg-white border shadow-sm">
                        <TabsTrigger value="content" className="gap-2">
                            <FileText className="w-4 h-4" />
                            Content
                        </TabsTrigger>
                        <TabsTrigger value="transactions" className="gap-2">
                            <BarChart3 className="w-4 h-4" />
                            Transactions
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="content">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b bg-slate-50 flex flex-row items-center justify-between">
                                <CardTitle>Content Library</CardTitle>
                                <div className="relative w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <Input
                                        placeholder="Search content..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-9 h-9"
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50">
                                            <TableHead>Title</TableHead>
                                            <TableHead>Grade</TableHead>
                                            <TableHead>Subject</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Sales</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredContents.map(content => (
                                            <TableRow key={content.id} className="hover:bg-slate-50">
                                                <TableCell className="font-medium max-w-[200px] truncate">
                                                    {content.title}
                                                </TableCell>
                                                <TableCell>Grade {content.grade}</TableCell>
                                                <TableCell>{content.subject}</TableCell>
                                                <TableCell className="font-semibold">₹{content.price}</TableCell>
                                                <TableCell>{content.purchase_count || 0}</TableCell>
                                                <TableCell>
                                                    <Badge className={content.is_published 
                                                        ? "bg-emerald-100 text-emerald-700" 
                                                        : "bg-slate-100 text-slate-600"
                                                    }>
                                                        {content.is_published ? 'Published' : 'Draft'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => togglePublishMutation.mutate({
                                                                id: content.id,
                                                                is_published: !content.is_published
                                                            })}
                                                        >
                                                            {content.is_published 
                                                                ? <EyeOff className="w-4 h-4 text-slate-500" />
                                                                : <Eye className="w-4 h-4 text-slate-500" />
                                                            }
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => {
                                                                setEditingContent(content);
                                                                setShowUploadDialog(true);
                                                            }}
                                                        >
                                                            <Edit className="w-4 h-4 text-slate-500" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => deleteMutation.mutate(content.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {filteredContents.length === 0 && (
                                    <div className="text-center py-12 text-slate-500">
                                        No content found
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="transactions">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b bg-slate-50">
                                <CardTitle>Recent Transactions</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50">
                                            <TableHead>Date</TableHead>
                                            <TableHead>Student</TableHead>
                                            <TableHead>Content</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {transactions.slice(0, 20).map(transaction => (
                                            <TableRow key={transaction.id} className="hover:bg-slate-50">
                                                <TableCell className="text-slate-500">
                                                    {transaction.created_date && format(new Date(transaction.created_date), 'MMM d, yyyy')}
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{transaction.student_name}</div>
                                                        <div className="text-sm text-slate-500">{transaction.student_email}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[200px] truncate">
                                                    {transaction.content_title}
                                                </TableCell>
                                                <TableCell className="font-semibold">₹{transaction.amount}</TableCell>
                                                <TableCell>
                                                    <Badge className={
                                                        transaction.payment_status === 'success'
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : transaction.payment_status === 'pending'
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-red-100 text-red-700"
                                                    }>
                                                        {transaction.payment_status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {transactions.length === 0 && (
                                    <div className="text-center py-12 text-slate-500">
                                        No transactions yet
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Upload Dialog */}
            <Dialog open={showUploadDialog} onOpenChange={(open) => {
                setShowUploadDialog(open);
                if (!open) setEditingContent(null);
            }}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <ContentUploadForm
                        editContent={editingContent}
                        onSuccess={() => {
                            setShowUploadDialog(false);
                            setEditingContent(null);
                            queryClient.invalidateQueries(['admin-contents']);
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}

