'use client';

import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { motion } from 'framer-motion';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    ChartDataLabels
);

interface Props {
    byCompany: Record<string, number>;
    byType: Record<string, number>;
}

export default function LicenseCharts({ byCompany, byType }: Props) {

    const companyData = {
        labels: Object.keys(byCompany),
        datasets: [
            {
                label: 'Licencias por Empresa',
                data: Object.values(byCompany),
                backgroundColor: 'rgba(56, 189, 248, 0.6)',
                borderColor: 'rgba(56, 189, 248, 1)',
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    const typeData = {
        labels: Object.keys(byType),
        datasets: [
            {
                label: '# de Licencias',
                data: Object.values(byType),
                backgroundColor: [
                    'rgba(244, 114, 182, 0.6)', // Pink
                    'rgba(129, 140, 248, 0.6)', // Indigo
                    'rgba(52, 211, 153, 0.6)',  // Emerald
                    'rgba(251, 191, 36, 0.6)',  // Amber
                ],
                borderColor: [
                    'rgba(244, 114, 182, 1)',
                    'rgba(129, 140, 248, 1)',
                    'rgba(52, 211, 153, 1)',
                    'rgba(251, 191, 36, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const commonOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: { color: '#94a3b8' }
            },
            datalabels: {
                color: '#fff',
                font: {
                    weight: 'bold' as const,
                },
                formatter: (value: number) => value,
            },
        },
    };

    const optionsBar = {
        ...commonOptions,
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(148, 163, 184, 0.1)' },
                ticks: { color: '#94a3b8' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#94a3b8' }
            }
        }
    };

    const optionsDoughnut = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right' as const,
                labels: { color: '#94a3b8', font: { size: 12 } }
            },
            datalabels: {
                color: '#fff',
                font: {
                    weight: 'bold' as const,
                },
            },
        },
        cutout: '70%',
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel p-6 lg:col-span-2"
            >
                <h3 className="text-lg font-semibold mb-4 text-slate-200">Distribución por Empresa</h3>
                <div className="h-64">
                    <Bar data={companyData} options={optionsBar} />
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel p-6"
            >
                <h3 className="text-lg font-semibold mb-4 text-slate-200">Tipos de Licencia</h3>
                <div className="h-64 flex justify-center">
                    <Doughnut data={typeData} options={optionsDoughnut} />
                </div>
            </motion.div>
        </div>
    );
}
