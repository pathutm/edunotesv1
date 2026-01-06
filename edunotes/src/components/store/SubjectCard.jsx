import React from 'react';
import { motion } from 'framer-motion';
import { 
    Calculator, Atom, FlaskConical, Leaf, BookOpen, 
    Languages, Globe2, Monitor 
} from 'lucide-react';
import { cn } from "@/lib/utils";

const subjectIcons = {
    'Mathematics': Calculator,
    'Physics': Atom,
    'Chemistry': FlaskConical,
    'Biology': Leaf,
    'English': BookOpen,
    'Hindi': Languages,
    'Social Studies': Globe2,
    'Computer Science': Monitor
};

const subjectColors = {
    'Mathematics': 'from-blue-500 to-indigo-600',
    'Physics': 'from-purple-500 to-violet-600',
    'Chemistry': 'from-emerald-500 to-teal-600',
    'Biology': 'from-green-500 to-lime-600',
    'English': 'from-amber-500 to-orange-600',
    'Hindi': 'from-rose-500 to-pink-600',
    'Social Studies': 'from-cyan-500 to-blue-600',
    'Computer Science': 'from-slate-600 to-zinc-700'
};

export default function SubjectCard({ subject, count, onClick, index }) {
    const Icon = subjectIcons[subject] || BookOpen;
    const gradient = subjectColors[subject] || 'from-slate-500 to-slate-600';

    return (
        <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className="group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 hover:shadow-xl"
        >
            <div className={cn(
                "absolute inset-0 bg-gradient-to-br opacity-90 transition-opacity group-hover:opacity-100",
                gradient
            )} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/20 to-transparent" />
            
            <div className="relative z-10">
                <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm">
                    <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{subject}</h3>
                <p className="text-white/80 text-sm">
                    {count} {count === 1 ? 'item' : 'items'} available
                </p>
            </div>
        </motion.button>
    );
}

