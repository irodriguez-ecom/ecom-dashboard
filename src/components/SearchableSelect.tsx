'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface Props {
    options: string[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string; // e.g. "Todas las Empresas"
}

export default function SearchableSelect({ options, value, onChange, placeholder = "Buscar...", label = "Todos" }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter options based on search
    const filteredOptions = options.filter(opt =>
        opt.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Close when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="relative w-full" ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2 pl-4 pr-10 text-sm text-white text-left focus:outline-none focus:border-blue-500 transition-colors flex items-center justify-between"
            >
                <span className="truncate">
                    {value === 'all' ? label : value}
                </span>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg shadow-xl max-h-60 overflow-hidden flex flex-col">
                    <div className="p-2 border-b border-slate-700 sticky top-0 bg-slate-900">
                        <div className="relative">
                            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                            <input
                                type="text"
                                autoFocus
                                placeholder={placeholder}
                                className="w-full bg-slate-800 rounded px-2 py-1 pl-7 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        <button
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-800 transition-colors ${value === 'all' ? 'text-blue-400 bg-slate-800/50' : 'text-slate-300'}`}
                            onClick={() => handleSelect('all')}
                        >
                            {label}
                        </button>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => handleSelect(opt)}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-800 transition-colors ${value === opt ? 'text-blue-400 bg-slate-800/50' : 'text-slate-300'}`}
                                >
                                    {opt}
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-2 text-xs text-slate-500">No hay resultados</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
