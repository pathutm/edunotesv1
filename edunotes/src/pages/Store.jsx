import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, ArrowLeft, Library } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import GradeSelector from '@/components/store/GradeSelector';
import SubjectCard from '@/components/store/SubjectCard';
import ContentCard from '@/components/store/ContentCard';
import PurchaseModal from '@/components/store/PurchaseModal';
import SecurePDFViewer from '@/components/viewer/SecurePDFViewer';

export default function Store() {
    const [user, setUser] = useState(null);
    const [selectedGrade, setSelectedGrade] = useState(null);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [purchaseContent, setPurchaseContent] = useState(null);
    const [viewContent, setViewContent] = useState(null);
    const queryClient = useQueryClient();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
            } catch (e) {
                // User not logged in
            }
        };
        loadUser();
    }, []);

    const { data: contents = [], isLoading } = useQuery({
        queryKey: ['contents'],
        queryFn: () => base44.entities.Content.filter({ is_published: true }, '-created_date'),
    });

    const purchaseMutation = useMutation({
        mutationFn: async (content) => {
            // Create transaction
            await base44.entities.Transaction.create({
                student_email: user.email,
                student_name: user.full_name,
                content_id: content.id,
                content_title: content.title,
                amount: content.price,
                payment_status: 'success'
            });

            // Update user's purchased content
            const purchasedIds = user.purchased_content_ids || [];
            await base44.auth.updateMe({
                purchased_content_ids: [...purchasedIds, content.id]
            });

            // Update content purchase count
            await base44.entities.Content.update(content.id, {
                purchase_count: (content.purchase_count || 0) + 1
            });
        },
        onSuccess: async () => {
            const updatedUser = await base44.auth.me();
            setUser(updatedUser);
            queryClient.invalidateQueries(['contents']);
        }
    });

    const handlePurchaseComplete = () => {
        purchaseMutation.mutate(purchaseContent);
        setPurchaseContent(null);
    };

    const isPurchased = (contentId) => {
        return user?.purchased_content_ids?.includes(contentId);
    };

    // Filter content based on selections
    const filteredContents = contents.filter(c => {
        const gradeMatch = !selectedGrade || c.grade === selectedGrade;
        const subjectMatch = !selectedSubject || c.subject === selectedSubject;
        const searchMatch = !searchQuery || 
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return gradeMatch && subjectMatch && searchMatch;
    });

    // Get subjects with counts for selected grade
    const subjectsWithCounts = [...new Set(contents
        .filter(c => !selectedGrade || c.grade === selectedGrade)
        .map(c => c.subject)
    )].map(subject => ({
        subject,
        count: contents.filter(c => 
            c.subject === subject && 
            (!selectedGrade || c.grade === selectedGrade)
        ).length
    }));

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Study Materials Store</h1>
                            <p className="text-slate-600 mt-1">Browse and purchase notes for your grade</p>
                        </div>
                        {user?.purchased_content_ids?.length > 0 && (
                            <Button asChild variant="outline" className="gap-2">
                                <Link to={createPageUrl('MyLibrary')}>
                                    <Library className="w-4 h-4" />
                                    My Library ({user.purchased_content_ids.length})
                                </Link>
                            </Button>
                        )}
                    </div>
                    
                    {/* Search Bar */}
                    <div className="relative max-w-xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                            placeholder="Search for notes, subjects, chapters..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-12 pl-12 pr-4 rounded-xl bg-slate-50 border-slate-200"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 py-12">
                {/* Grade Selector */}
                <div className="mb-12">
                    <h2 className="text-center text-lg font-medium text-slate-600 mb-6">Select Your Grade</h2>
                    <GradeSelector selectedGrade={selectedGrade} onSelect={setSelectedGrade} />
                </div>

                {/* Subject/Content View */}
                <AnimatePresence mode="wait">
                    {!selectedSubject ? (
                        <motion.div
                            key="subjects"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            {subjectsWithCounts.length > 0 ? (
                                <>
                                    <h2 className="text-2xl font-bold text-slate-900 mb-6">
                                        {selectedGrade ? `Grade ${selectedGrade} Subjects` : 'All Subjects'}
                                    </h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                        {subjectsWithCounts.map((item, index) => (
                                            <SubjectCard
                                                key={item.subject}
                                                subject={item.subject}
                                                count={item.count}
                                                index={index}
                                                onClick={() => setSelectedSubject(item.subject)}
                                            />
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-16">
                                    <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                    <p className="text-slate-500 text-lg">No content available for this selection</p>
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <Button
                                variant="ghost"
                                onClick={() => setSelectedSubject(null)}
                                className="mb-6 text-slate-600 hover:text-slate-900"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Subjects
                            </Button>

                            <h2 className="text-2xl font-bold text-slate-900 mb-6">
                                {selectedSubject} {selectedGrade && `• Grade ${selectedGrade}`}
                            </h2>

                            {filteredContents.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredContents.map((content, index) => (
                                        <ContentCard
                                            key={content.id}
                                            content={content}
                                            index={index}
                                            isPurchased={isPurchased(content.id)}
                                            onPurchase={(c) => {
                                                if (!user) {
                                                    base44.auth.redirectToLogin();
                                                    return;
                                                }
                                                setPurchaseContent(c);
                                            }}
                                            onView={(c) => setViewContent(c)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                    <p className="text-slate-500 text-lg">No content found</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Purchase Modal */}
            <AnimatePresence>
                {purchaseContent && (
                    <PurchaseModal
                        content={purchaseContent}
                        user={user}
                        onClose={() => setPurchaseContent(null)}
                        onPurchaseComplete={handlePurchaseComplete}
                    />
                )}
            </AnimatePresence>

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

