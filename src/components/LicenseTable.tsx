'use client';

import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, Search, Smartphone, ShieldCheck, Filter, FileText } from 'lucide-react';
import { LicenseData } from '@/types';
import { motion } from 'framer-motion';
import SearchableSelect from './SearchableSelect';

interface Props {
    data: LicenseData[];
}

export default function LicenseTable({ data }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCompany, setSelectedCompany] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<string>('all');

    // Extract Unique Options for Filters
    const companies = useMemo(() => Array.from(new Set(data.map(d => d.Cliente || 'Unknown'))).sort(), [data]);
    const types = useMemo(() => Array.from(new Set(data.map(d => d.Tipo || 'Unknown'))).sort(), [data]);

    // Filtering Logic
    const filteredData = useMemo(() => {
        return data.filter(row => {
            const matchesSearch = Object.values(row).some(val =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            );
            const matchesCompany = selectedCompany === 'all' || row.Cliente === selectedCompany;
            const matchesType = selectedType === 'all' || row.Tipo === selectedType;

            return matchesSearch && matchesCompany && matchesType;
        });
    }, [data, searchTerm, selectedCompany, selectedType]);

    // Header Totals 
    const mobileCount = filteredData.filter(d => d.Tipo?.toLowerCase().includes('movil')).length;
    const adminCount = filteredData.filter(d => d.Tipo?.toLowerCase().includes('administrativ')).length;

    const handleExport = () => {
        const ws = XLSX.utils.json_to_sheet(filteredData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Licencias");
        XLSX.writeFile(wb, "Reporte_Licencias_ECOM.xlsx");
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const companyName = selectedCompany !== 'all' ? selectedCompany : 'Reporte General';
        const date = new Date().toLocaleDateString();

        // Title
        doc.setFontSize(18);
        doc.setTextColor(40, 40, 40);
        doc.text(`Reporte de Licencias: ${companyName}`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Fecha de emisión: ${date}`, 14, 30);

        let finalY = 35; // Start Y position

        // Group by License Type
        const groups = filteredData.reduce((acc, curr) => {
            const type = curr.Tipo || 'Otros';
            if (!acc[type]) acc[type] = [];
            acc[type].push(curr);
            return acc;
        }, {} as Record<string, LicenseData[]>);

        Object.keys(groups).forEach((type) => {
            const groupData = groups[type];

            // Subheader
            doc.setFontSize(14);
            doc.setTextColor(0, 80, 160); // Blueish
            doc.text(`Tipo de Licencia: ${type}`, 14, finalY + 10);

            // Table for this group
            autoTable(doc, {
                startY: finalY + 15,
                head: [['Usuario', 'Nro Registro', 'Empresa', 'Fecha Solicitud']],
                body: groupData.map(row => [
                    row.usuario,
                    row.Codigo,
                    row.Cliente,
                    new Date(row.fecha_solicitud || row.fecha_creacion || Date.now()).toLocaleDateString()
                ]),
                theme: 'striped',
                headStyles: { fillColor: [66, 66, 66] },
                styles: { fontSize: 9 },
                margin: { left: 14, right: 14 }
            });

            // @ts-expect-error - jspdf-autotable adds lastAutoTable to doc
            finalY = doc.lastAutoTable.finalY + 10;

            // Subtotal
            doc.setFontSize(10);
            doc.setTextColor(50);
            doc.setFont("helvetica", "bold");
            doc.text(`Subtotal ${type}: ${groupData.length} usuario(s)`, 14, finalY - 2);
            doc.setFont("helvetica", "normal");
        });

        // Global Total
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(`TOTAL GENERAL: ${filteredData.length} usuarios`, 14, finalY + 10);

        doc.save(`Reporte_Licencias_${companyName.replace(/ /g, '_')}.pdf`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel p-6 mt-8"
        >
            {/* Header Section */}
            <div className="flex flex-col gap-6 mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
                            📝 Detalle de Usuarios
                        </h2>
                        <div className="flex gap-3 text-sm">
                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/30 text-blue-300 border border-blue-800/50">
                                <Smartphone size={14} />
                                Móviles: <strong>{mobileCount}</strong>
                            </span>
                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-900/30 text-purple-300 border border-purple-800/50">
                                <ShieldCheck size={14} />
                                Administrativas: <strong>{adminCount}</strong>
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleExportPDF}
                            className="btn bg-slate-700/50 hover:bg-slate-700 text-white text-sm whitespace-nowrap px-4 py-2 border border-slate-600"
                        >
                            <FileText className="w-4 h-4" />
                            PDF
                        </button>
                        <button
                            onClick={handleExport}
                            className="btn btn-primary text-sm whitespace-nowrap px-4 py-2"
                        >
                            <Download className="w-4 h-4" />
                            Excel
                        </button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Buscar en todos los campos..."
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Company Filter */}
                    <SearchableSelect
                        options={companies}
                        value={selectedCompany}
                        onChange={setSelectedCompany}
                        label="Todas las Empresas"
                        placeholder="Buscar empresa..."
                    />

                    {/* Type Filter */}
                    <SearchableSelect
                        options={types}
                        value={selectedType}
                        onChange={setSelectedType}
                        label="Todos los Tipos"
                        placeholder="Buscar tipo..."
                    />
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800/80 text-xs uppercase bg-opacity-50 text-slate-400">
                        <tr>
                            <th className="px-6 py-4">Usuario</th>
                            <th className="px-6 py-4">Nro Registro</th>
                            <th className="px-6 py-4">Empresa</th>
                            <th className="px-6 py-4">Tipo Licencia</th>
                            <th className="px-6 py-4">Fecha Solicitud</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {filteredData.length > 0 ? (
                            filteredData.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-white">{row.usuario}</td>
                                    <td className="px-6 py-4">{row.Codigo}</td>
                                    <td className="px-6 py-4">{row.Cliente}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                      ${row.Tipo?.includes('Movil') ? 'bg-blue-900/30 text-blue-400 border-blue-800' :
                                                row.Tipo?.includes('Administrativ') ? 'bg-purple-900/30 text-purple-400 border-purple-800' :
                                                    'bg-emerald-900/30 text-emerald-400 border-emerald-800'}`}>
                                            {row.Tipo}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{new Date(row.fecha_solicitud || row.fecha_creacion || Date.now()).toLocaleDateString()}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                    No se encontraron resultados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 text-xs text-slate-500 text-right">
                Mostrando {filteredData.length} registros
            </div>
        </motion.div>
    );
}
