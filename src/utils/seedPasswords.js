import { prisma } from '../config/prisma.js';
import { hashPassword } from './auth.utils.js';

const encryptInitialUsers = async () => {
    try {
        const pendingUsers = await prisma.users.findMany({
            where: { password_hash: 'PENDIENTE_BCRYPT' },
            select: { id: true, first_name: true, email: true }
        });

        if (pendingUsers.length === 0) {
            console.log('No hay usuarios pendientes de encriptación.');
            return;
        }

        const encrypted = await hashPassword('Hemeroteca123+');
        await prisma.users.updateMany({
            where: { password_hash: 'PENDIENTE_BCRYPT' },
            data: { password_hash: encrypted, updated_at: new Date() }
        });

        console.log('Usuarios encriptados en Neon:', pendingUsers);
    } catch (error) {
        console.error('Error encriptando usuarios:', error.message);
    } finally {
        await prisma.$disconnect();
    }
};

encryptInitialUsers();
