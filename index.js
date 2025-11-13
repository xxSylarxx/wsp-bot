const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');


const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Guardar usuarios que ya recibieron el menú hoy
const usuariosAtendidosHoy = new Map();
// Guardar el contexto/menú actual de cada usuario
const contextoUsuarios = new Map();


let countdownInterval = null;
let qrCount = 0;
let lastQrTime = null;

client.on('qr', qr => {
    qrCount++;
    const now = Date.now();
    const timestamp = new Date().toLocaleString();

    let estimatedDuration = 60;
    if (lastQrTime && qrCount > 1) {
        const actualDuration = Math.round((now - lastQrTime) / 1000);
        console.log(`\n QR anterior duró ${actualDuration}s (real)`);
        estimatedDuration = actualDuration > 10 ? actualDuration : 20;
    }
    lastQrTime = now;
    
    console.log(`\n QR #${qrCount} generado a las ${timestamp}`);
    qrcode.generate(qr, { small: true });
    
    if (countdownInterval) clearInterval(countdownInterval);
    
    let secondsLeft = estimatedDuration;
    console.log(` Tiempo estimado: ${secondsLeft}s`);
    
    countdownInterval = setInterval(() => {
        secondsLeft--;
        if (secondsLeft > 0) {
            process.stdout.write(`\r Tiempo restante: ${secondsLeft}s `);
        } else {
            clearInterval(countdownInterval);
            console.log('\n QR expirado. Esperando renovación...');
        }
    }, 1000);
});


client.on('ready', () => {
    console.log('Bot conectado a WhatsApp');
});

client.on('authenticated', () => {
    console.log('Sesión autenticada correctamente');
});

client.on('auth_failure', msg => {
    console.error('Error de autenticación:', msg);
});

client.on('disconnected', (reason) => {
    console.log('Cliente desconectado:', reason);
});


client.on('message', async msg => {
    try {
        // Ignorar mensajes de grupos PRIMERO antes de hacer cualquier cosa
        const chat = await msg.getChat();
        if (chat.isGroup) {
            return;
        }

        console.log("📩 Mensaje recibido:", msg.body);
        const text = msg.body.toLowerCase();

        const userId = msg.from;
        const hoy = new Date().toDateString();

        // Verificar si es el primer mensaje del usuario hoy
        const ultimaInteraccion = usuariosAtendidosHoy.get(userId);
        const esPrimerMensajeHoy = !ultimaInteraccion || ultimaInteraccion !== hoy;

        // Si es el primer mensaje del día, mostrar el menú automáticamente
        if (esPrimerMensajeHoy) {
            usuariosAtendidosHoy.set(userId, hoy);
            await msg.reply(
                "📚 *Bienvenido al Colegio Demo* 📚\n\n" +
                "Selecciona una opción:\n\n" +
                "1️⃣ Información de Admisión\n" +
                "2️⃣ Niveles Educativos\n" +
                "3️⃣ Horarios de Atención\n" +
                "4️⃣ Actividades y Talleres\n" +
                "5️⃣ Ubicación\n" +
                "6️⃣ Requisitos de Matrícula\n\n" +
                "👉 Responde con el número de tu elección.\n\n" +
                "📞 O escribe *contactar* para hablar con un representante."
            );
            return; // Salir para que no procese el mensaje como comando
        }

    if (text === 'menu') {
        contextoUsuarios.set(userId, 'menu-principal');
        await msg.reply(
            "📚 *Bienvenido al Colegio Demo* 📚\n\n" +
            "Selecciona una opción:\n\n" +
            "1️⃣ Información de Admisión\n" +
            "2️⃣ Niveles Educativos\n" +
            "3️⃣ Horarios de Atención\n" +
            "4️⃣ Actividades y Talleres\n" +
            "5️⃣ Ubicación\n" +
            "6️⃣ Requisitos de Matrícula\n\n" +
            "👉 Responde con el número de tu elección.\n\n" +
            "📞 O escribe *contactar* para hablar con un representante."
        );
    } 
    
    // Obtener contexto del usuario
    const contexto = contextoUsuarios.get(userId) || 'menu-principal';

    // Menú principal
    if (text === '1' && contexto === 'menu-principal') {
        contextoUsuarios.set(userId, 'admision');
        await msg.reply(
            "📝 *Admisión 2025:* \n\nLas inscripciones están abiertas.\n\n" +
            "1️⃣ Requisitos\n" +
            "2️⃣ Fechas importantes\n" +
            "3️⃣ Costos\n\n" +
            "👉 Responde con el número de la opción.\n\n" +
            "📞 Escribe *menu* para volver al menú principal."
        );
    }
    else if (text === '2' && contexto === 'menu-principal') {
        contextoUsuarios.set(userId, 'niveles');
        await msg.reply(
            "🎓 *Niveles Educativos:* \n\n" +
            "1️⃣ Inicial\n" +
            "2️⃣ Primaria\n" +
            "3️⃣ Secundaria\n\n" +
            "👉 Responde con el número de la opción.\n\n" +
            "✳️ Escribe *menu* para volver al menú principal."
        );
    }
    else if (text === '3' && contexto === 'menu-principal') {
        await msg.reply("🕐 *Horario de Atención:* Lunes a Viernes de 8:00 a.m. a 5:00 p.m.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '4' && contexto === 'menu-principal') {
        await msg.reply("🏀 *Talleres:* Deportes, arte, música, ciencia y tecnología.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '5' && contexto === 'menu-principal') {
        await msg.reply("📍 *Ubicación:* Av. Principal 123, Lima, Perú.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '6' && contexto === 'menu-principal') {
        await msg.reply("📑 *Matrícula:* Presentar documentos, entrevista y pago de matrícula.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }

    // Submenú: Admisión
    else if (text === '1' && contexto === 'admision') {
        await msg.reply("📑 *Requisitos de admisión:* DNI, partida de nacimiento, libreta de notas.\n\n📞 Escribe *menu* para volver al menú principal.");
    }
    else if (text === '2' && contexto === 'admision') {
        await msg.reply("📅 *Fechas:* Inscripciones abiertas de marzo a junio.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '3' && contexto === 'admision') {
        await msg.reply("💰 *Costos:* Matrícula S/ 300, pensión S/ 500.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }

    // Submenú: Niveles Educativos
    else if (text === '1' && contexto === 'niveles') {
        await msg.reply("👶 *Inicial:* Desde los 3 años, enfoque en juego y aprendizaje.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '2' && contexto === 'niveles') {
        await msg.reply("📘 *Primaria:* Desarrollo integral, matemáticas, comunicación, ciencia.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }
    else if (text === '3' && contexto === 'niveles') {
        await msg.reply("📗 *Secundaria:* Preparación académica sólida, talleres, orientación vocacional.\n\n✳️ Escribe *menu* para volver al menú principal.");
    }

    // Contactar
    else if (text === 'contactar') {
        await msg.reply("👩‍💼 Un representante se pondrá en contacto contigo pronto.\nPuedes llamar directamente al 📞 +51 999 999 999 o escribir a 📧 admision@colegio.edu.pe.");
    }
    
    } catch (error) {
        console.error('❌ Error procesando mensaje:', error);
    }
});


// Iniciar cliente
client.initialize();

