import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import {
    Shield,
    ArrowRight, CheckCircle, Star,
    Target, Heart, Brain,
    Trophy, Lightbulb
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ totalContent: 0, totalStudents: 0, totalSales: 0 });

    useEffect(() => {
        const loadData = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
            } catch (e) {
                // Not logged in
            }

            // Load stats
            try {
                const contents = await base44.entities.Content.list();
                const transactions = await base44.entities.Transaction.list();
                const uniqueStudents = [...new Set(transactions.map(t => t.student_email))].length;

                setStats({
                    totalContent: contents.length,
                    totalStudents: uniqueStudents,
                    totalSales: transactions.filter(t => t.payment_status === 'success').length
                });
            } catch (e) {
                // Stats loading failed
            }
        };
        loadData();
    }, []);

    const features = [
        {
            icon: Brain,
            title: "Expert-Curated Content",
            description: "Study materials created by experienced educators and subject matter experts"
        },
        {
            icon: Target,
            title: "Grade-Specific Learning",
            description: "Tailored content specifically for 9th and 10th grade students"
        },
        {
            icon: Trophy,
            title: "Proven Results",
            description: "Students using WordClass see an average 25% improvement in test scores"
        },
        {
            icon: Heart,
            title: "Trusted by Parents",
            description: "Over 10,000 parents trust WordClass for their children's education"
        },
        {
            icon: Lightbulb,
            title: "Interactive Learning",
            description: "Engaging visuals, practice questions, and step-by-step explanations"
        },
        {
            icon: Shield,
            title: "Safe & Secure",
            description: "Protected content with watermarking and secure payment processing"
        }
    ];

    const steps = [
        {
            number: "1",
            title: "Choose Your Grade",
            description: "Select your grade: 9th or 10th (Launching Soon)"
        },
        {
            number: "2",
            title: "Browse Subjects",
            description: "Pick the subject and chapter you need"
        },
        {
            number: "3",
            title: "Purchase & Learn",
            description: "Buy and access your notes instantly"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 text-white">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzLTIgMi0yIDR6bTAtMTBjMC0yIDItNCAyLTRzLTIgMi0yIDR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
                
                <div className="relative max-w-7xl mx-auto px-4 py-20 sm:py-32">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 1, x: 0 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                                <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                                <span className="text-sm font-medium">Trusted by {stats.totalStudents}+ Students</span>
                            </div>
                            
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                                Master Every
                                <span className="block text-yellow-300">Word & Concept</span>
                                with WordClass
                            </h1>

                            <p className="text-xl text-white/90 mb-8 leading-relaxed">
                                Transform your learning journey with interactive study materials, expert-curated content, and proven strategies for 9th and 10th grade academic excellence.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button
                                    asChild
                                    size="lg"
                                    className="bg-white text-black hover:bg-slate-100 text-lg h-14 px-8"
                                >
                                    <Link to={createPageUrl('Store')}>
                                        Browse Study Materials
                                        <ArrowRight className="w-5 h-5 ml-2" />
                                    </Link>
                                </Button>
                                
                                {!user && (
                                    <Button
                                        onClick={() => base44.auth.redirectToLogin()}
                                        size="lg"
                                        variant="outline"
                                        className="bg-transparent border-2 border-white text-black hover:bg-white/10 text-lg h-14 px-8"
                                    >
                                        Sign In
                                    </Button>
                                )}
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/20">
                                <div>
                                    <div className="text-3xl font-bold">{stats.totalContent}+</div>
                                    <div className="text-white/70 text-sm">Study Materials</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-bold">{stats.totalSales}+</div>
                                    <div className="text-white/70 text-sm">Happy Students</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-bold">8</div>
                                    <div className="text-white/70 text-sm">Subjects</div>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="hidden lg:block"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-pink-400 rounded-3xl blur-3xl opacity-30" />
                                <img 
                                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80" 
                                    alt="Students studying"
                                    className="relative rounded-3xl shadow-2xl"
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                            How It Works
                        </h2>
                        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                            Getting started is simple and takes less than a minute
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map((step, index) => (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.2 }}
                            >
                                <Card className="relative border-2 hover:border-indigo-200 transition-all hover:shadow-lg h-full">
                                    <CardContent className="p-8">
                                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mb-6">
                                            {step.number}
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900 mb-3">
                                            {step.title}
                                        </h3>
                                        <p className="text-slate-600 leading-relaxed">
                                            {step.description}
                                        </p>
                                    </CardContent>
                                    {index < steps.length - 1 && (
                                        <div className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 z-10">
                                            <ArrowRight className="w-8 h-8 text-indigo-300" />
                                        </div>
                                    )}
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 px-4 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                            Why Parents & Students Choose WordClass
                        </h2>
                        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                            Trusted by thousands of families for proven academic results
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.2 }}
                            >
                                <Card className="border-0 shadow-lg hover:shadow-xl transition-all h-full">
                                    <CardContent className="p-8">
                                        <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
                                            <feature.icon className="w-7 h-7 text-indigo-600" />
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900 mb-3">
                                            {feature.title}
                                        </h3>
                                        <p className="text-slate-600 leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Subjects Preview */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                            All Major Subjects Covered
                        </h2>
                        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                            From Mathematics to Computer Science, we have everything you need
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Social Studies', 'Computer Science'].map((subject, index) => (
                            <motion.div
                                key={subject}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white border-2 border-slate-200 rounded-2xl p-6 text-center hover:border-indigo-300 hover:shadow-lg transition-all"
                            >
                                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                                <h3 className="font-semibold text-slate-900">{subject}</h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 1, y: 0 }}
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                            Start Your WordClass Journey Today
                        </h2>
                        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                            Give your child the academic advantage they deserve. Join 10,000+ families who trust WordClass for proven learning results. Launching for 9th and 10th grades soon!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button
                                asChild
                                size="lg"
                                className="bg-white text-black hover:bg-slate-100 text-lg h-14 px-8"
                            >
                                <Link to={createPageUrl('Store')}>
                                    Start Browsing
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Link>
                            </Button>
                            {user ? (
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="bg-transparent border-2 border-white text-black hover:bg-white/10 text-lg h-14 px-8"
                                >
                                    <Link to={createPageUrl('MyLibrary')}>
                                        View My Library
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => base44.auth.redirectToLogin()}
                                    size="lg"
                                    variant="outline"
                                    className="bg-transparent border-2 border-white text-black hover:bg-white/10 text-lg h-14 px-8"
                                >
                                    Create Account
                                </Button>
                            )}
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}

