import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma.js';

// Semilla idempotente (solo upsert, nunca deleteMany/reset) para respaldo local o verificación segura
const main = async () => {
    const passwordHash = await bcrypt.hash('Hemeroteca123+', 10);

    // 1. Roles base (4 roles)
    const rolesData = [
        { name: 'master', description: 'Control total del sistema, seguridad y respaldos' },
        { name: 'admin', description: 'Administrador general de operaciones de la hemeroteca' },
        { name: 'cataloger', description: 'Encargado de registro y catalogación hemerográfica' },
        { name: 'room_attendant', description: 'Encargado de atención al lector y préstamos en sala' }
    ];

    const roleMap = {};
    for (const r of rolesData) {
        const role = await prisma.roles.upsert({
            where: { name: r.name },
            update: {},
            create: r,
            select: { id: true, name: true }
        });
        roleMap[role.name] = role.id;
    }

    // 2. Personal base (4 usuarios con Hemeroteca123+)
    const usersData = [
        {
            role_id: roleMap.master,
            document_id: 'V-12345678',
            first_name: 'Yilbert',
            last_name: 'Torres',
            gender: 'male',
            email: 'yilbert.torres@hemeroteca.gob.ve',
            password_hash: passwordHash,
            phone: '04147043797'
        },
        {
            role_id: roleMap.admin,
            document_id: 'V-19876543',
            first_name: 'Luis',
            last_name: 'Torres',
            gender: 'male',
            email: 'luis.torres@hemeroteca.gob.ve',
            password_hash: passwordHash,
            phone: '04147043797'
        },
        {
            role_id: roleMap.cataloger,
            document_id: 'V-20111222',
            first_name: 'Rosa',
            last_name: 'Rodríguez',
            gender: 'female',
            email: 'rosa.rodriguez@hemeroteca.gob.ve',
            password_hash: passwordHash,
            phone: '04247000002'
        },
        {
            role_id: roleMap.room_attendant,
            document_id: 'V-24567890',
            first_name: 'Maiby',
            last_name: 'García',
            gender: 'female',
            email: 'maiby.garcia@hemeroteca.gob.ve',
            password_hash: passwordHash,
            phone: '04243476658'
        }
    ];

    const userMap = {};
    for (const u of usersData) {
        const user = await prisma.users.upsert({
            where: { email: u.email },
            update: {},
            create: u,
            select: { id: true, email: true }
        });
        userMap[user.email] = user.id;
    }

    // 3. Publicaciones base
    const laNacion = await prisma.publications.upsert({
        where: { name: 'Diario La Nación' },
        update: {},
        create: {
            issn: '1315-1001',
            name: 'Diario La Nación',
            publisher_name: 'Editorial Torbes C.A.',
            origin_city: 'San Cristóbal',
            type: 'newspaper',
            periodicity: 'daily',
            foundation_year: 1968,
            description: 'Principal diario informativo moderno del Estado Táchira'
        },
        select: { id: true }
    });

    await prisma.publications.upsert({
        where: { name: 'Diario Católico' },
        update: {},
        create: {
            issn: '1315-1002',
            name: 'Diario Católico',
            publisher_name: 'Diócesis de San Cristóbal',
            origin_city: 'San Cristóbal',
            type: 'newspaper',
            periodicity: 'daily',
            foundation_year: 1924,
            description: 'Decano de la prensa tachirense y archivo eclesiástico regional'
        },
        select: { id: true }
    });

    // 4. Categoría temática base
    const sucesos = await prisma.categories.upsert({
        where: { name: 'Sucesos y Desastres Naturales' },
        update: {},
        create: {
            name: 'Sucesos y Desastres Naturales',
            description: 'Sismos, inundaciones, deslaves y emergencias en el estado'
        },
        select: { id: true }
    });

    // 5. Edición histórica de 1980 y titular principal
    const editionDate1980 = new Date('1980-03-22T00:00:00.000Z');
    const edition1980 = await prisma.editions.upsert({
        where: {
            publication_id_publication_date_edition_number: {
                publication_id: laNacion.id,
                publication_date: editionDate1980,
                edition_number: 'ED-4120'
            }
        },
        update: {},
        create: {
            publication_id: laNacion.id,
            cataloged_by: userMap['rosa.rodriguez@hemeroteca.gob.ve'],
            edition_number: 'ED-4120',
            publication_date: editionDate1980,
            cover_thumbnail_url: 'https://hemeroteca.gob.ve/covers/ln-1980-03-22.jpg',
            page_count: 32,
            is_special_edition: true,
            summary: 'Edición especial sobre el fuerte movimiento sísmico ocurrido en San Cristóbal.'
        },
        select: { id: true }
    });

    await prisma.headlines.upsert({
        where: {
            edition_id_page_number_title: {
                edition_id: edition1980.id,
                page_number: 1,
                title: 'Fuerte terremoto sacudió a San Cristóbal'
            }
        },
        update: {},
        create: {
            edition_id: edition1980.id,
            category_id: sucesos.id,
            title: 'Fuerte terremoto sacudió a San Cristóbal',
            subtitle: 'Daños en fachadas del casco central y despliegue inmediato de los cuerpos de socorro',
            section_name: 'Primera Plana',
            page_number: 1,
            author: 'Redacción Sucesos'
        },
        select: { id: true }
    });

    // 6. Ubicación topográfica (estante, contenedor y ejemplar físico)
    const shelfA1 = await prisma.shelves.upsert({
        where: { code: 'EST-A1' },
        update: {},
        create: {
            code: 'EST-A1',
            room_name: 'Sala Principal de Prensa Siglo XX',
            aisle: 'Pasillo 1',
            levels_count: 5,
            is_climate_controlled: true
        },
        select: { id: true }
    });

    const box1980 = await prisma.containers.upsert({
        where: { code: 'BOX-LN-1980-03' },
        update: {},
        create: {
            shelf_id: shelfA1.id,
            code: 'BOX-LN-1980-03',
            shelf_level: 2,
            type: 'archive_box',
            max_capacity: 31,
            date_range_label: 'Diario La Nación - Marzo 1980'
        },
        select: { id: true }
    });

    await prisma.physical_copies.upsert({
        where: { call_number: 'COTA-LN-1980-0322-C1' },
        update: {},
        create: {
            edition_id: edition1980.id,
            container_id: box1980.id,
            call_number: 'COTA-LN-1980-0322-C1',
            copy_number: 1,
            conservation_status: 'good',
            availability_status: 'available',
            is_complete: true,
            physical_notes: 'Verificado por catalogación para consulta en sala'
        },
        select: { id: true }
    });

    // 7. Lector externo base
    await prisma.readers.upsert({
        where: { document_id: 'V-18999888' },
        update: {},
        create: {
            document_id: 'V-18999888',
            first_name: 'José',
            last_name: 'Osorio',
            phone: '04127554433',
            email: 'jose.osorio@unet.edu.ve',
            category: 'researcher',
            institution: 'UNET',
            status: 'active'
        },
        select: { id: true }
    });

    console.log('Seed idempotente completado exitosamente (roles, usuarios, catálogo, edición 1980 y topografía verificados).');
};

main()
    .catch((error) => {
        console.error('Error ejecutando prisma/seed.js:', error.message);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
