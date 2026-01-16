'use client';

import React, { useEffect, useState } from 'react';
import { Users, Building2, Ticket, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import LicenseTable from './LicenseTable';
import LicenseCharts from './LicenseCharts';
import { LicenseData } from '@/types';

export default function Dashboard() {
    const [data, setData] = useState<LicenseData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/licenses');
                const json = await res.json();

                if (json.success) {
                    setData(json.data);
                    if (json.warning) {
                        console.warn(json.warning);
                    }
                } else {
                    setError('Failed to load data');
                }
            } catch (err) {
                setError('Error fetching data');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Calculate Stats
    const totalLicenses = data.length;
    const byCompany = data.reduce((acc, curr) => {
        const company = curr.Cliente || 'Unknown';
        acc[company] = (acc[company] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const byType = data.reduce((acc, curr) => {
        const type = curr.Tipo || 'Unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const uniqueCompanies = Object.keys(byCompany).length;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] text-red-400 gap-2">
                <AlertCircle /> {error}
            </div>
        );
    }

    return (
        <div className="container mx-auto pb-12">
            <header className="mb-10">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-2"
                >
                    ECOM Dashboard
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-slate-400"
                >
                    Monitor de Licencias Activas
                </motion.p>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Licencias"
                    value={totalLicenses}
                    icon={<Users className="w-6 h-6 text-blue-400" />}
                    delay={0}
                />
                <StatCard
                    title="Empresas Activas"
                    value={uniqueCompanies}
                    icon={<Building2 className="w-6 h-6 text-purple-400" />}
                    delay={0.1}
                />
                <StatCard
                    title="Tipos de Licencia"
                    value={Object.keys(byType).length}
                    icon={<Ticket className="w-6 h-6 text-emerald-400" />}
                    delay={0.2}
                />
            </div>

            <LicenseCharts byCompany={byCompany} byType={byType} />

            <LicenseTable data={data} />
        </div>
    );
}

function StatCard({ title, value, icon, delay }: { title: string, value: number, icon: React.ReactNode, delay: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay }}
            className="glass-panel p-6 flex items-center justify-between hover:bg-slate-800/40 transition-colors"
        >
            <div>
                <p className="text-sm text-slate-400 uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-white">{value}</h3>
            </div>
            <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                {icon}
            </div>
        </motion.div>
    );
}
