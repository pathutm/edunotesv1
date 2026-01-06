import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Check, ShoppingCart, BookOpen, Key, Package } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const typeIcons = {
    'notes': BookOpen,
    'answer_key': Key,
    'bundle': Package
};

const typeLabels = {
    'notes': 'Notes',
    'answer_key': 'Answer Key',
    'bundle': 'Bundle'
};

export default function ContentCard({ content, isPurchased, onPurchase, onView, index }) {
    const Icon = typeIcons[content.content_type] || FileText;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group relative bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300"
        >
            {/* Thumbnail/Preview Area */}
            <div className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden">
                {content.thumbnail_url ? (
                    <img 
                        src={content.thumbnail_url} 
                        alt={content.title}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                        <FileText className="w-12 h-12" />
                        <span className="text-xs uppercase tracking-wider">PDF Preview</span>
                    </div>
                )}
                
                {/* Type Badge */}
                <Badge 
                    className={cn(
                        "absolute top-3 left-3",
                        content.content_type === 'bundle' 
                            ? "bg-amber-100 text-amber-700 border-amber-200" 
                            : "bg-white/90 text-slate-600 border-slate-200"
                    )}
                >
                    <Icon className="w-3 h-3 mr-1" />
                    {typeLabels[content.content_type]}
                </Badge>

                {/* Purchased Badge */}
                {isPurchased && (
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Owned
                    </div>
                )}
            </div>

            {/* Content Info */}
            <div className="p-5">
                <div className="mb-2">
                    <span className="text-xs font-medium text-indigo-600 uppercase tracking-wider">
                        {content.subject} • Chapter {content.chapter}
                    </span>
                </div>
                <h3 className="font-semibold text-slate-900 text-lg mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                    {content.title}
                </h3>
                {content.description && (
                    <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                        {content.description}
                    </p>
                )}

                {/* Price & Action */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex flex-col">
                        <span className="text-2xl font-bold text-slate-900">
                            ₹{content.price}
                        </span>
                        {content.purchase_count > 0 && (
                            <span className="text-xs text-slate-400">
                                {content.purchase_count} students bought
                            </span>
                        )}
                    </div>
                    
                    {isPurchased ? (
                        <Button 
                            onClick={() => onView(content)}
                            className="bg-indigo-600 hover:bg-indigo-700"
                        >
                            <BookOpen className="w-4 h-4 mr-2" />
                            Read Now
                        </Button>
                    ) : (
                        <Button 
                            onClick={() => onPurchase(content)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                        >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Buy Now
                        </Button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

