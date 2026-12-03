import nodemailer from 'nodemailer';

// Envía el correo de recuperación de contraseña usando Gmail (si está configurado) o Ethereal en pruebas
export const sendRecoveryPasswordEmail = async ({ to, firstName, temporaryPassword }) => {
    const mailUser = process.env.MAIL_USER?.trim();
    const mailPass = process.env.MAIL_PASS?.trim();
    const hasGmailCredentials = Boolean(mailUser && mailPass);

    let transporter;
    let mode;
    let fromAddress;

    if (hasGmailCredentials) {
        mode = 'gmail';
        fromAddress = `"Hemeroteca de San Cristóbal" <${mailUser}>`;
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: mailUser,
                pass: mailPass
            }
        });
    } else {
        mode = 'ethereal';
        const testAccount = await nodemailer.createTestAccount();
        fromAddress = `"Hemeroteca de San Cristóbal" <${testAccount.user}>`;
        transporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
    }

    const safeName = String(firstName || 'usuario')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const text = [
        `Hola ${firstName || 'usuario'},`,
        '',
        'Recibimos una solicitud para recuperar tu contraseña en el sistema de la Hemeroteca de San Cristóbal.',
        `Tu nueva contraseña temporal es: ${temporaryPassword}`,
        '',
        'Por seguridad, te recomendamos cambiar esta contraseña inmediatamente después de iniciar sesión.',
        '',
        'Hemeroteca de San Cristóbal'
    ].join('\n');

    const html = `
        <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 560px;">
            <h2 style="margin-bottom: 12px;">Recuperación de contraseña</h2>
            <p>Hola <strong>${safeName}</strong>,</p>
            <p>Recibimos una solicitud para recuperar tu contraseña en el sistema de la Hemeroteca de San Cristóbal.</p>
            <p>Tu nueva contraseña temporal es:</p>
            <p style="font-size: 18px; font-weight: bold; letter-spacing: 1px; background: #f4f4f4; padding: 10px 14px; display: inline-block; border-radius: 4px;">
                ${temporaryPassword}
            </p>
            <p>Por seguridad, te recomendamos cambiar esta contraseña inmediatamente después de iniciar sesión.</p>
            <p style="color: #666; font-size: 13px;">Hemeroteca de San Cristóbal</p>
        </div>
    `;

    const info = await transporter.sendMail({
        from: fromAddress,
        to,
        subject: 'Recuperación de contraseña — Hemeroteca de San Cristóbal',
        text,
        html
    });

    const previewUrl = mode === 'ethereal' ? nodemailer.getTestMessageUrl(info) || null : null;
    if (previewUrl) {
        console.log('[MAIL PREVIEW URL]:', previewUrl);
    }

    return {
        mode,
        messageId: info.messageId,
        previewUrl
    };
};
