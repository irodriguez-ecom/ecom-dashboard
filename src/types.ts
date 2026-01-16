export interface LicenseData {
    usuario: string; // Was nombre_usuario_licencia
    Codigo: string; // Was nro_registro
    Cliente: string; // Was cuenta
    Tipo: string; // Was detalle_adicional
    fecha_solicitud: string; // Was fecha_movimiento
    fecha_creacion?: string;
}

export interface LicenseStats {
    total: number;
    byCompany: Record<string, number>;
    byType: Record<string, number>;
}
