import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Shield } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function SecurePDFViewer({ content, userEmail, userName, onClose }) {
    const [zoom, setZoom] = useState(100);

    // Prevent right-click and text selection
    useEffect(() => {
        const preventContext = (e) => e.preventDefault();
        const preventKeys = (e) => {
            if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c'].includes(e.key.toLowerCase())) {
                e.preventDefault();
            }
        };

        document.addEventListener('contextmenu', preventContext);
        document.addEventListener('keydown', preventKeys);

        return () => {
            document.removeEventListener('contextmenu', preventContext);
            document.removeEventListener('keydown', preventKeys);
        };
    }, []);

    const watermarkText = `Licensed to: ${userName || userEmail}`;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm"
            style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
        >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 bg-slate-800/90 backdrop-blur-md border-b border-slate-700 px-4 py-3 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="text-white hover:bg-slate-700"
                    >
                        <X className="w-5 h-5" />
                    </Button>
                    <div>
                        <h2 className="text-white font-semibold">{content.title}</h2>
                        <p className="text-slate-400 text-sm">{content.subject} • Grade {content.grade}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-emerald-400 text-sm mr-4">
                        <Shield className="w-4 h-4" />
                        <span>Protected Content</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setZoom(Math.max(50, zoom - 10))}
                        className="text-white hover:bg-slate-700"
                    >
                        <ZoomOut className="w-5 h-5" />
                    </Button>
                    <span className="text-white min-w-[4rem] text-center">{zoom}%</span>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        className="text-white hover:bg-slate-700"
                    >
                        <ZoomIn className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            {/* PDF Viewer Area */}
            <div className="h-full pt-16 overflow-auto">
                <div 
                    className="relative min-h-full flex items-start justify-center p-8"
                    style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                >
                    {/* PDF iframe with restrictions */}
                    <div className="relative bg-white rounded-lg shadow-2xl overflow-hidden max-w-4xl w-full">
                        <iframe
                            src={`${content.file_url}#toolbar=0&navpanes=0&scrollbar=0`}
                            className="w-full h-[80vh] pointer-events-auto"
                            style={{ 
                                border: 'none',
                            }}
                            title={content.title}
                        />
                        
                        {/* Watermark Overlay */}
                        <div 
                            className="absolute inset-0 pointer-events-none flex items-center justify-center"
                            style={{
                                background: 'repeating-linear-gradient(45deg, transparent, transparent 200px, rgba(100,100,100,0.03) 200px, rgba(100,100,100,0.03) 400px)'
                            }}
                        >
                            <div className="absolute inset-0 flex flex-wrap content-start p-8 gap-y-32 opacity-20">
                                {[...Array(12)].map((_, i) => (
                                    <div 
                                        key={i}
                                        className="w-full text-center text-slate-500 font-medium text-sm"
                                        style={{
                                            transform: `rotate(-30deg)`,
                                        }}
                                    >
                                        {watermarkText}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Notice */}
            <div className="absolute bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-md border-t border-slate-700 px-4 py-2 text-center">
                <p className="text-slate-400 text-xs">
                    This content is protected. Screenshots and sharing are prohibited. Licensed to {userEmail}
                </p>
            </div>
        </motion.div>
    );
}

