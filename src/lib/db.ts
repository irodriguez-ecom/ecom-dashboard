import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: '209.127.181.126',
    user: 'ecom_nacho',
    password: 'Pic@r1882',
    database: 'ecom_crm',
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

export default pool;
