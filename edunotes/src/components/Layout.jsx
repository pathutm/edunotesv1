import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Store, Library, LayoutDashboard, Menu, X, 
    GraduationCap, LogIn, LogOut, User, ChevronDown 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        // Temporarily disabled auth check to debug page rendering
        // const loadUser = async () => {
        //     try {
        //         const currentUser = await base44.auth.me();
        //         setUser(currentUser);
        //     } catch (e) {
        //         // Not logged in or authentication error
        //         console.log('Authentication check failed:', e.message);
        //         setUser(null);
        //     }
        // };
        // loadUser();
        setUser(null); // Set to null for now
    }, []);

    const navItems = [
        { name: 'Home', icon: GraduationCap, href: createPageUrl('Home') },
        { name: 'Store', icon: Store, href: createPageUrl('Store') },
        { name: 'My Library', icon: Library, href: createPageUrl('MyLibrary'), requiresAuth: true },
    ];

    const isAdmin = user?.role === 'admin';

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Navigation */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link to={createPageUrl('Home')} className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                                <GraduationCap className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-slate-900 hidden sm:block">EduNotes</span>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden md:flex items-center gap-1">
                            {navItems.map(item => {
                                if (item.requiresAuth && !user) return null;
                                const isActive = currentPageName === item.name;
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.href}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                                            isActive 
                                                ? 'bg-indigo-50 text-indigo-700' 
                                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                    >
                                        <item.icon className="w-4 h-4" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                            {isAdmin && (
                                <Link
                                    to={createPageUrl('AdminDashboard')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                                        currentPageName === 'AdminDashboard'
                                            ? 'bg-indigo-50 text-indigo-700' 
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    Admin
                                </Link>
                            )}
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center gap-2">
                            {user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="gap-2">
                                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                                <User className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <span className="hidden sm:inline max-w-[120px] truncate">
                                                {user.full_name || user.email}
                                            </span>
                                            <ChevronDown className="w-4 h-4 text-slate-400" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                        <div className="px-2 py-2">
                                            <p className="font-medium text-slate-900">{user.full_name}</p>
                                            <p className="text-sm text-slate-500 truncate">{user.email}</p>
                                        </div>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link to={createPageUrl('MyLibrary')} className="cursor-pointer">
                                                <Library className="w-4 h-4 mr-2" />
                                                My Library
                                            </Link>
                                        </DropdownMenuItem>
                                        {isAdmin && (
                                            <DropdownMenuItem asChild>
                                                <Link to={createPageUrl('AdminDashboard')} className="cursor-pointer">
                                                    <LayoutDashboard className="w-4 h-4 mr-2" />
                                                    Admin Dashboard
                                                </Link>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem 
                                            onClick={() => base44.auth.logout()}
                                            className="text-red-600 cursor-pointer"
                                        >
                                            <LogOut className="w-4 h-4 mr-2" />
                                            Sign Out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <Button 
                                    onClick={() => base44.auth.redirectToLogin()}
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    <LogIn className="w-4 h-4 mr-2" />
                                    Sign In
                                </Button>
                            )}

                            {/* Mobile Menu Button */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="md:hidden"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden border-t border-slate-200 bg-white"
                        >
                            <div className="px-4 py-3 space-y-1">
                                {navItems.map(item => {
                                    if (item.requiresAuth && !user) return null;
                                    const isActive = currentPageName === item.name;
                                    return (
                                        <Link
                                            key={item.name}
                                            to={item.href}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                                                isActive 
                                                    ? 'bg-indigo-50 text-indigo-700' 
                                                    : 'text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                                {isAdmin && (
                                    <Link
                                        to={createPageUrl('AdminDashboard')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                                            currentPageName === 'AdminDashboard'
                                                ? 'bg-indigo-50 text-indigo-700' 
                                                : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        <LayoutDashboard className="w-5 h-5" />
                                        Admin Dashboard
                                    </Link>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* Main Content */}
            <main>
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                                <GraduationCap className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-semibold text-slate-900">EduNotes</span>
                        </div>
                        <p className="text-sm text-slate-500">
                            © {new Date().getFullYear()} EduNotes. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

