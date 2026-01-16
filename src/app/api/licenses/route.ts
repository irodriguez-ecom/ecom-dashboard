import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
    try {
        // Try to connect to DB
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM licencias_activas');

        return NextResponse.json({ success: true, data: rows });
    } catch (error) {
        console.warn('Database connection failed, using dummy data:', error);

        // Dummy Data for Preview/Dev
        const dummyData = [
            { nombre_usuario_licencia: 'Juan Perez', nro_registro: '1001', cuenta: 'Empresa A', detalle_adicional: 'Standard', fecha_movimiento: '2023-01-15' },
            { nombre_usuario_licencia: 'Maria Gomez', nro_registro: '1002', cuenta: 'Empresa A', detalle_adicional: 'Premium', fecha_movimiento: '2023-02-10' },
            { nombre_usuario_licencia: 'Carlos Ruiz', nro_registro: '1003', cuenta: 'Empresa B', detalle_adicional: 'Standard', fecha_movimiento: '2023-03-05' },
            { nombre_usuario_licencia: 'Ana Lopez', nro_registro: '1004', cuenta: 'Empresa C', detalle_adicional: 'Enterprise', fecha_movimiento: '2023-04-20' },
            { nombre_usuario_licencia: 'Pedro Silva', nro_registro: '1005', cuenta: 'Empresa B', detalle_adicional: 'Standard', fecha_movimiento: '2023-05-12' },
        ];

        return NextResponse.json({
            success: true,
            data: dummyData,
            warning: 'Using dummy data. Configure .env.local with correct DB credentials.'
        });
    }
}
