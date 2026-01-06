import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";

const grades = [9, 10];

export default function GradeSelector({ selectedGrade, onSelect }) {
    return (
        <div className="flex flex-wrap gap-3 justify-center">
            {grades.map((grade, index) => (
                <motion.button
                    key={grade}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => onSelect(grade === selectedGrade ? null : grade)}
                    className={cn(
                        "relative px-6 py-3 rounded-2xl font-semibold text-lg transition-all duration-300",
                        "border-2 hover:shadow-lg hover:-translate-y-0.5",
                        selectedGrade === grade
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-indigo-200 shadow-lg"
                            : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                    )}
                >
                    <span className="relative z-10">Grade {grade}</span>
                    {selectedGrade === grade && (
                        <motion.div
                            layoutId="gradeHighlight"
                            className="absolute inset-0 bg-indigo-600 rounded-2xl"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                </motion.button>
            ))}
        </div>
    );
}

