import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from 'lucide-react';

export default function SalesChart({ transactions }) {
    // Group transactions by date for last 7 days
    const last7Days = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split('T')[0];
    });

    const chartData = last7Days.map(date => {
        const dayTransactions = transactions.filter(t => 
            t.created_date?.startsWith(date) && t.payment_status === 'success'
        );
        return {
            date: new Date(date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            revenue: dayTransactions.reduce((sum, t) => sum + (t.amount || 0), 0),
            sales: dayTransactions.length
        };
    });

    const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
    const totalSales = chartData.reduce((sum, d) => sum + d.sales, 0);

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-indigo-600" />
                        Revenue (Last 7 Days)
                    </span>
                    <span className="text-2xl font-bold text-emerald-600">₹{totalRevenue.toLocaleString()}</span>
                </CardTitle>
                <p className="text-sm text-slate-500">{totalSales} total sales</p>
            </CardHeader>
            <CardContent>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis 
                                dataKey="date" 
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                axisLine={{ stroke: '#e2e8f0' }}
                            />
                            <YAxis 
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                axisLine={{ stroke: '#e2e8f0' }}
                                tickFormatter={(v) => `₹${v}`}
                            />
                            <Tooltip
                                contentStyle={{ 
                                    backgroundColor: 'white', 
                                    border: 'none', 
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                }}
                                formatter={(value, name) => [
                                    name === 'revenue' ? `₹${value}` : value,
                                    name === 'revenue' ? 'Revenue' : 'Sales'
                                ]}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="revenue" 
                                stroke="#6366f1" 
                                strokeWidth={2}
                                fill="url(#colorRevenue)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}

