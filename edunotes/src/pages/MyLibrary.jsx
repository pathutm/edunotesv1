import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Library, BookOpen, Search, Clock, FileText, Filter, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SecurePDFViewer from '@/components/viewer/SecurePDFViewer';
import { format } from 'date-fns';

export default function MyLibrary() {
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterSubject, setFilterSubject] = useState('all');
    const [viewContent, setViewContent] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
            } catch (e) {
                base44.auth.redirectToLogin();
            }
        };
        loadUser();
    }, []);

    const { data: allContents = [] } = useQuery({
        queryKey: ['all-contents'],
        queryFn: () => base44.entities.Content.list('-created_date'),
        enabled: !!user,
    });

    const { data: transactions = [] } = useQuery({
        queryKey: ['my-transactions', user?.email],
        queryFn: () => base44.entities.Transaction.filter({ 
            student_email: user?.email,
            payment_status: 'success'
        }, '-created_date'),
        enabled: !!user,
    });

    const purchasedContents = allContents.filter(c => 
        user?.purchased_content_ids?.includes(c.id)
    );

    const filteredContents = purchasedContents.filter(c => {
        const searchMatch = !searchQuery || 
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.subject.toLowerCase().includes(searchQuery.toLowerCase());
        const subjectMatch = filterSubject === 'all' || c.subject === filterSubject;
        return searchMatch && subjectMatch;
    });

    const subjects = [...new Set(purchasedContents.map(c => c.subject))];

    const getTransactionDate = (contentId) => {
        const transaction = transactions.find(t => t.content_id === contentId);
        return transaction?.created_date;
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-pulse text-slate-400">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                            <Library className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">My Library</h1>
                            <p className="text-slate-500">Access your purchased study materials anytime</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                            placeholder="Search your library..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-12 bg-white"
                        />
                    </div>
                    <Select value={filterSubject} onValueChange={setFilterSubject}>
                        <SelectTrigger className="w-full sm:w-48 h-12 bg-white">
                            <Filter className="w-4 h-4 mr-2 text-slate-400" />
                            <SelectValue placeholder="Filter by subject" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Subjects</SelectItem>
                            {subjects.map(subject => (
                                <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Content Grid */}
            <div className="max-w-7xl mx-auto px-4 pb-12">
                {filteredContents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {filteredContents.map((content, index) => {
                                const purchaseDate = getTransactionDate(content.id);
                                return (
                                    <motion.div
                                        key={content.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-indigo-200 transition-all duration-300"
                                    >
                                        {/* Thumbnail */}
                                        <div className="relative h-36 bg-gradient-to-br from-indigo-50 to-slate-50 flex items-center justify-center">
                                            {content.thumbnail_url ? (
                                                <img 
                                                    src={content.thumbnail_url} 
                                                    alt={content.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <FileText className="w-12 h-12 text-indigo-300" />
                                            )}
                                            <Badge className="absolute top-3 right-3 bg-emerald-500 text-white">
                                                Owned
                                            </Badge>
                                        </div>

                                        {/* Info */}
                                        <div className="p-5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                                                    Grade {content.grade}
                                                </Badge>
                                                <Badge variant="outline">{content.subject}</Badge>
                                            </div>
                                            <h3 className="font-semibold text-slate-900 text-lg mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                                {content.title}
                                            </h3>
                                            {purchaseDate && (
                                                <div className="flex items-center gap-1 text-sm text-slate-400 mb-4">
                                                    <Clock className="w-4 h-4" />
                                                    Purchased {format(new Date(purchaseDate), 'MMM d, yyyy')}
                                                </div>
                                            )}
                                            <Button
                                                onClick={() => setViewContent(content)}
                                                className="w-full bg-indigo-600 hover:bg-indigo-700"
                                            >
                                                <BookOpen className="w-4 h-4 mr-2" />
                                                Read Now
                                            </Button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Library className="w-10 h-10 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            {purchasedContents.length === 0 ? "Your library is empty" : "No results found"}
                        </h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-6">
                            {purchasedContents.length === 0 
                                ? "Purchase study materials from the store to access them here"
                                : "Try adjusting your search or filter criteria"
                            }
                        </p>
                        {purchasedContents.length === 0 && (
                            <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
                                <Link to={createPageUrl('Store')}>
                                    <ShoppingBag className="w-4 h-4 mr-2" />
                                    Browse Store
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Link>
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {/* PDF Viewer */}
            <AnimatePresence>
                {viewContent && (
                    <SecurePDFViewer
                        content={viewContent}
                        userEmail={user?.email}
                        userName={user?.full_name}
                        onClose={() => setViewContent(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

