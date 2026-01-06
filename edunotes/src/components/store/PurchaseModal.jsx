import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Shield, Check, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PurchaseModal({ content, user, onClose, onPurchaseComplete }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const handlePayment = async () => {
        setIsProcessing(true);
        
        // Simulate payment processing (in real app, integrate with Razorpay/Stripe)
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setPaymentSuccess(true);
        
        // Notify parent after animation
        setTimeout(() => {
            onPurchaseComplete();
        }, 1500);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
            >
                <AnimatePresence mode="wait">
                    {paymentSuccess ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-8 text-center"
                        >
                            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", delay: 0.2 }}
                                >
                                    <Check className="w-10 h-10 text-emerald-600" />
                                </motion.div>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2">Payment Successful!</h3>
                            <p className="text-slate-500">Your content is now available in My Library</p>
                        </motion.div>
                    ) : (
                        <motion.div key="form">
                            {/* Header */}
                            <div className="relative p-6 border-b border-slate-100">
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5 text-slate-400" />
                                </button>
                                <h2 className="text-xl font-bold text-slate-900">Complete Purchase</h2>
                                <p className="text-slate-500 text-sm mt-1">Secure payment via Razorpay</p>
                            </div>

                            {/* Content Summary */}
                            <div className="p-6 bg-slate-50 border-b border-slate-100">
                                <div className="flex gap-4">
                                    <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <CreditCard className="w-8 h-8 text-indigo-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-slate-900 truncate">{content.title}</h3>
                                        <p className="text-sm text-slate-500">{content.subject} • Grade {content.grade}</p>
                                        <p className="text-lg font-bold text-indigo-600 mt-1">₹{content.price}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Form */}
                            <div className="p-6 space-y-4">
                                <div>
                                    <Label className="text-slate-700">Email</Label>
                                    <Input 
                                        value={user?.email || ''} 
                                        disabled 
                                        className="mt-1.5 bg-slate-50"
                                    />
                                </div>
                                <div>
                                    <Label className="text-slate-700">Name</Label>
                                    <Input 
                                        value={user?.full_name || ''} 
                                        disabled 
                                        className="mt-1.5 bg-slate-50"
                                    />
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-500 pt-2">
                                    <Shield className="w-4 h-4 text-emerald-500" />
                                    <span>Your payment is secured with 256-bit encryption</span>
                                </div>

                                <Button
                                    onClick={handlePayment}
                                    disabled={isProcessing}
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-lg font-semibold mt-4"
                                >
                                    {isProcessing ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>Pay ₹{content.price}</>
                                    )}
                                </Button>

                                <p className="text-center text-xs text-slate-400">
                                    By proceeding, you agree to our Terms of Service
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
}

