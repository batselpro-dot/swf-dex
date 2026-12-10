const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    ChannelSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    AttachmentBuilder,
    ChannelType,
    MessageFlags
} = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const http = require('http');

const EPHEMERAL_FLAG = MessageFlags?.Ephemeral ?? 64;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.on('error', (err) => {
    console.error('[Client Error]:', err?.message || err);
});

process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled Rejection]:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('[Uncaught Exception]:', err);
});

// Símbolos subidos directamente en la raíz del repositorio (junto a index.js)
const SYMBOLS_DIR = __dirname;

const SWIMMER_SYMBOL_FILES = {
    ataques_simples: 'AtaquesSimples.png',
    botella_de_agua: 'BotellaDeAgua.png',
    burbuja: 'Burbuja.png',
    chispas: 'Chispas.png',
    corredor: 'Corredor.png',
    defensa: 'Defensa.png',
    elastico: 'Elastico.png',
    gigante: 'Gigante.png',
    hammer: 'Hammer.png',
    luna: 'Luna.png',
    ofensa: 'Ofensa.png',
    plataforma: 'Plataforma.png',
    saltador: 'Saltador.png',
    toque_de_midas: 'ToqueDeMidas.png',
    trampa_de_marea: 'TrampaDeMarea.png',
    trampolin: 'Trampolin.png',
    tsunami: 'Tsunami.png'
};

const TRADUCCIONES_SWIMMERS = {
    chispas: {
        es: 'Chispas',
        en: 'Sparks',
        pt: 'Faíscas',
        pl: 'Iskry'
    },
    saltador: {
        es: 'Saltador',
        en: 'Jumper',
        pt: 'Saltador',
        pl: 'Skoczek'
    },
    corredor: {
        es: 'Corredor',
        en: 'Runner',
        pt: 'Corredor',
        pl: 'Biegacz'
    },
    luna: {
        es: 'Luna',
        en: 'Moon',
        pt: 'Lua',
        pl: 'Księżyc'
    },
    plataforma: {
        es: 'Plataforma',
        en: 'Platform',
        pt: 'Plataforma',
        pl: 'Platforma'
    },
    burbuja: {
        es: 'Burbuja',
        en: 'Bubble',
        pt: 'Bolha',
        pl: 'Bańka'
    },
    trampolin: {
        es: 'Trampolín',
        en: 'Trampoline',
        pt: 'Trampolim',
        pl: 'Trampolina'
    },
    trampa_de_marea: {
        es: 'Trampa de marea',
        en: 'Tide Trap',
        pt: 'Armadilha de maré',
        pl: 'Pułapka pływowa'
    },
    ataques_simples: {
        es: 'Ataques Simples',
        en: 'Simple Attacks',
        pt: 'Ataques simples',
        pl: 'Proste ataki'
    },
    elastico: {
        es: 'Elástico',
        en: 'Elastic',
        pt: 'Elástico',
        pl: 'Elastyczny'
    },
    toque_de_midas: {
        es: 'Toque de Midas',
        en: "Midas Touch",
        pt: 'Toque de Midas',
        pl: 'Dotyk Midasa'
    },
    gigante: {
        es: 'Gigante',
        en: 'Giant',
        pt: 'Gigante',
        pl: 'Olbrzym'
    },
    botella_de_agua: {
        es: 'Botella de agua',
        en: 'Water Bottle',
        pt: 'Garrafa de água',
        pl: 'Butelka wody'
    },
    defensa: {
        es: 'Defensa',
        en: 'Defense',
        pt: 'Defesa',
        pl: 'Obrona'
    },
    ofensa: {
        es: 'Ofensa',
        en: 'Offense',
        pt: 'Ataque',
        pl: 'Atak'
    },
    hammer: {
        es: 'Hammer',
        en: 'Hammer',
        pt: 'Martelo',
        pl: 'Młot'
    },
    tsunami: {
        es: 'Tsunami',
        en: 'Tsunami',
        pt: 'Tsunami',
        pl: 'Tsunami'
    }
};

const IDIOMAS_INFO = {
    es: { etiqueta: 'Español 🇪🇸', nombre: 'Español' },
    en: { etiqueta: 'Inglés 🏴󠁧󠁢󠁥󠁮󠁧󠁿', nombre: 'English' },
    pt: { etiqueta: 'Portugués 🇵🇹', nombre: 'Português' },
    pl: { etiqueta: 'Polaco 🇵🇱', nombre: 'Polski' }
};

function normalizarClaveSwimmer(nombre = '') {
    return String(nombre)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');
}

function obtenerNombreTraducido(nombreSwimmer, idioma = 'es') {
    const clave = normalizarClaveSwimmer(nombreSwimmer);
    const mapa = TRADUCCIONES_SWIMMERS[clave];
    if (!mapa) return nombreSwimmer;
    return mapa[idioma] || mapa.es || nombreSwimmer;
}

function obtenerAdjuntoSimbolo(nombreSwimmer) {
    const clave = normalizarClaveSwimmer(nombreSwimmer);
    const archivo = SWIMMER_SYMBOL_FILES[clave];
    if (!archivo) return null;

    const rutaCompleta = path.join(SYMBOLS_DIR, archivo);
    if (!fs.existsSync(rutaCompleta)) {
        console.warn(`[SwF-Dex] No existe el símbolo en disco: ${rutaCompleta}`);
        return null;
    }

    return {
        archivo,
        url: `attachment://${archivo}`,
        attachment: new AttachmentBuilder(rutaCompleta, { name: archivo })
    };
}

async function responderSeguro(interaction, payload) {
    try {
        if (interaction.replied || interaction.deferred) {
            return await interaction.editReply(payload);
        }
        return await interaction.reply(payload);
    } catch (err) {
        if (err?.code !== 10062) {
            console.error('[Error respondiendo interacción]:', err?.message || err);
        }
        return null;
    }
}

async function deferirSeguro(interaction, ephemeral = false) {
    try {
        if (!interaction.deferred && !interaction.replied) {
            await interaction.deferReply(ephemeral ? { flags: EPHEMERAL_FLAG } : {});
        }
        return true;
    } catch (err) {
        if (err?.code !== 10062) {
            console.error('[Error en deferReply]:', err?.message || err);
        }
        return false;
    }
}

const personajesSWF = [
    { nombre: "Chispas", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486566562603148/1827_sin_titulo_0000-17-02_20261018160811.png?ex=6ad68730&is=6ad535b0&hm=bd2637c7e616549b3a68791f741dbc63459dc3ed22ac9f7e300b4bb528054d96&", raridad: "Especial", valor: 5000 },
    { nombre: "Saltador", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486527681273876/1827_sin_titulo_20261018155009.png?ex=6ad68727&is=6ad535a7&hm=2f0f7dfbb73cfe586276a9316079cda427b7e68c92706651029df6470039cd5b&", raridad: "Raro", valor: 1000 },
    { nombre: "Corredor", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486527979323452/1827_sin_titulo_20261018155053.png?ex=6ad68727&is=6ad535a7&hm=b662e6a170011281d0f7824b0aaa28127d954739dc4d76c4db2bededf7fa2d28&", raridad: "Común", valor: 700 },
    { nombre: "Luna", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486527312298094/1827_sin_titulo_20261018154726.png?ex=6ad68727&is=6ad535a7&hm=822555fe73ead8887100617c0c0a88b6d95659b321990e5072d1fbd449a3d076&", raridad: "Raro", valor: 1000 },
    { nombre: "Plataforma", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486528348426291/1827_sin_titulo_20261018155305.png?ex=6ad68727&is=6ad535a7&hm=b998bd861cab4df2fbcb3b5da41d0650ff721fd46e7d9c64d2040d4c85c10ea9&", raridad: "Común", valor: 700 },
    { nombre: "Burbuja", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486528767725769/1827_sin_titulo_20261018155625.png?ex=6ad68727&is=6ad535a7&hm=0b9243251723bfd4b6b8aee7e5d70ed823bd46f1838f8f22b9ec61764aa5074b&", raridad: "Común", valor: 700 },
    { nombre: "Trampolín", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486529187029022/1827_sin_titulo_20261018155745.png?ex=6ad68727&is=6ad535a7&hm=07b880e4a2424006763c6175ddce222ee2e7fd5edcf053d83953f30cbbd8faae&", raridad: "Raro", valor: 1000 },
    { nombre: "Trampa de marea", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486529954709665/1827_sin_titulo_20261018155849.png?ex=6ad68727&is=6ad535a7&hm=6e101abb846e8e7e912075e6ec1584c44e93500a3807c8b9e77a3158420d2ed9&", raridad: "Épico", valor: 1875 },
    { nombre: "Ataques Simples", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486529572896768/1827_sin_titulo_20261018155816.png?ex=6ad68727&is=6ad535a7&hm=38433ac3c265b1b97d976397877610d83a278d927e01f062251c08a58bd6728c&", raridad: "Común", valor: 700 },
    { nombre: "Elástico", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486530252378272/1827_sin_titulo_20261018160003.png?ex=6ad68727&is=6ad535a7&hm=57565de945571b0875482b0b73c87665d4c63f99efc91d78259fa83c3d3e75b1&", raridad: "Raro", valor: 1000 },
    { nombre: "Toque de Midas", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486530722136175/1827_sin_titulo_20261018160034.png?ex=6ad68727&is=6ad535a7&hm=f2124ce2aaae22fc5356f023b8b1cca3b81385802c4be6f456cf4941a76b83f7&", raridad: "Legendario", valor: 2500 },
    { nombre: "Gigante", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486564528361565/1827_sin_titulo_20261018155912.png?ex=6ad68730&is=6ad535b0&hm=30176539b3dfc4f6bdc9986a007944eebec7d59c5a35f7ec96ad7da19f50c013&", raridad: "Épico", valor: 1875 },
    { nombre: "Botella de agua", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486564834418708/1827_sin_titulo_20261018160229.png?ex=6ad68730&is=6ad535b0&hm=aaf0bcc2f2a1751d8133d7a6a4284cc618e8f02d83e186be0c6c44e6523275f4&", raridad: "Común", valor: 700 },
    { nombre: "Defensa", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486565128278259/1827_sin_titulo_20261018160335.png?ex=6ad68730&is=6ad535b0&hm=b21e4da6dcc1f0f40bb236a937176cd1434ae3a4f6f5de2f131095b8a8f0da20&", raridad: "Raro", valor: 1000 },
    { nombre: "Ofensa", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486565455306752/1827_sin_titulo_20261018160433.png?ex=6ad68730&is=6ad535b0&hm=8a75a4603091141f2c0060d4ba900a802a8969db78e30301fe1709e47c1fdbc5&", raridad: "Raro", valor: 1000 },
    { nombre: "Hammer", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486565828595782/1827_sin_titulo_0000-17-02_20261018160524.png?ex=6ad68730&is=6ad535b0&hm=91060ddd5d82730086d10b954c44eee1f13aa7c744e08c388a99c82287a96770&", raridad: "Raro", valor: 1000 },
    { nombre: "Tsunami", imagen: "https://cdn.discordapp.com/attachments/1556851534573211740/1561486566281445406/1827_sin_titulo_0000-17-02_20261018160613.png?ex=6ad68730&is=6ad535b0&hm=fe6dc09b83ed6cc76de3860de609be3b716a3ff435deca5f58d11a6f98ec87c6&", raridad: "Legendario", valor: 2500 }
];

const configsPorServidor = {};
const balances = {};
const inventarios = {};
const cooldowns = { diario: {}, minas: {}, ruleta: {} };
const buffsSuerte = {};
let personajeActual = null;
const timersSpawnTiempo = {};
const timersInactividadCanal = {};

let tiendaActual = { items: [], proximoRestock: [], timestampProximo: Date.now() + 6 * 3600 * 1000 };

function generarTiendaSinRepetidos() {
    const copiaPool = [...personajesSWF];
    const seleccionados = [];
    for (let i = 0; i < 3; i++) {
        if (copiaPool.length === 0) break;
        const indexAleatorio = Math.floor(Math.random() * copiaPool.length);
        const itemElegido = copiaPool.splice(indexAleatorio, 1)[0];
        seleccionados.push({ ...itemElegido, stock: Math.floor(Math.random() * 3) + 1 });
    }
    return seleccionados;
}

tiendaActual.items = generarTiendaSinRepetidos();
tiendaActual.proximoRestock = generarTiendaSinRepetidos();

setInterval(() => {
    if (Date.now() >= tiendaActual.timestampProximo) {
        tiendaActual.items = tiendaActual.proximoRestock;
        tiendaActual.proximoRestock = generarTiendaSinRepetidos();
        tiendaActual.timestampProximo = Date.now() + 6 * 3600 * 1000;
    }
}, 60000);

function getConfig(guildId) {
    if (!configsPorServidor[guildId]) {
        configsPorServidor[guildId] = {
            idioma: 'es',
            canalAprobado: null,
            submodoAleatorio: 'mensajes', // 'tiempo' (5-75 min) | 'mensajes' (3-100 msgs)
            minutosObjetivo: generarMinutosAleatorios(),
            mensajesObjetivo: generarMensajesAleatorios(),
            contadorMensajes: 0,
            fallbackTiempoActivo: false
        };
    }
    return configsPorServidor[guildId];
}

function generarMinutosAleatorios() {
    return Math.floor(Math.random() * (75 - 5 + 1)) + 5;
}

function generarMensajesAleatorios() {
    return Math.floor(Math.random() * (100 - 3 + 1)) + 3;
}

function esCanalValido(config, channelId) {
    return Boolean(config.canalAprobado && channelId === config.canalAprobado);
}

function limpiarTimersServidor(guildId) {
    if (timersSpawnTiempo[guildId]) {
        clearTimeout(timersSpawnTiempo[guildId]);
        timersSpawnTiempo[guildId] = null;
    }
    if (timersInactividadCanal[guildId]) {
        clearTimeout(timersInactividadCanal[guildId]);
        timersInactividadCanal[guildId] = null;
    }
}

function programarSpawnPorTiempo(guildId) {
    if (timersSpawnTiempo[guildId]) {
        clearTimeout(timersSpawnTiempo[guildId]);
        timersSpawnTiempo[guildId] = null;
    }

    const config = getConfig(guildId);
    if (!config.canalAprobado) return;

    const minutos = generarMinutosAleatorios();
    config.minutosObjetivo = minutos;

    timersSpawnTiempo[guildId] = setTimeout(async () => {
        const cfg = getConfig(guildId);
        if (!cfg.canalAprobado) return;
        const usaTiempo = cfg.submodoAleatorio === 'tiempo' || cfg.fallbackTiempoActivo;
        if (!usaTiempo) return;

        try {
            const canal = await client.channels.fetch(cfg.canalAprobado);
            if (canal) {
                await lanzarSwimmerEspecifico(canal, null);
            }
        } catch (err) {
            console.error('[Error spawn aleatorio por tiempo]:', err);
        }

        programarSpawnPorTiempo(guildId);
    }, minutos * 60 * 1000);
}

function reiniciarTimerInactividad5Min(guildId) {
    if (timersInactividadCanal[guildId]) {
        clearTimeout(timersInactividadCanal[guildId]);
        timersInactividadCanal[guildId] = null;
    }

    const config = getConfig(guildId);
    if (!config.canalAprobado) return;

    // Si pasan 5 minutos sin hablar/comentar en el canal, cambia automáticamente al modo de tiempo
    timersInactividadCanal[guildId] = setTimeout(() => {
        const cfg = getConfig(guildId);
        if (!cfg.canalAprobado) return;
        if (cfg.submodoAleatorio === 'mensajes' && !cfg.fallbackTiempoActivo) {
            cfg.fallbackTiempoActivo = true;
            programarSpawnPorTiempo(guildId);
        }
    }, 5 * 60 * 1000);
}

function aplicarTipoAleatorio(guildId, tipo) {
    const config = getConfig(guildId);
    config.submodoAleatorio = tipo;
    config.fallbackTiempoActivo = false;
    config.contadorMensajes = 0;

    if (tipo === 'tiempo') {
        config.minutosObjetivo = generarMinutosAleatorios();
        programarSpawnPorTiempo(guildId);
    } else {
        config.mensajesObjetivo = generarMensajesAleatorios();
        if (timersSpawnTiempo[guildId]) {
            clearTimeout(timersSpawnTiempo[guildId]);
            timersSpawnTiempo[guildId] = null;
        }
        if (config.canalAprobado) {
            reiniciarTimerInactividad5Min(guildId);
        }
    }
}

function construirEmbedConfiguracion(guildId) {
    const config = getConfig(guildId);
    const idiomaActual = IDIOMAS_INFO[config.idioma]?.etiqueta || 'Español 🇪🇸';
    const canalTexto = config.canalAprobado ? `<#${config.canalAprobado}>` : 'No configurado';
    const modoEfectivo = (config.submodoAleatorio === 'tiempo' || config.fallbackTiempoActivo) ? 'tiempo' : 'mensajes';

    const detalleAleatorio = modoEfectivo === 'tiempo'
        ? `Cualquier momento (${config.minutosObjetivo} min fijados, rango 5–75 min)${config.fallbackTiempoActivo && config.submodoAleatorio === 'mensajes' ? ' · Activado automáticamente por 5 min sin actividad' : ''}`
        : `Cualquier mensaje (${config.contadorMensajes}/${config.mensajesObjetivo} msgs fijados, rango 3–100 msgs · Cambio auto a tiempo tras 5 min sin hablar)`;

    return new EmbedBuilder()
        .setTitle('⚙️ Panel de Configuración — SwF-Dex')
        .setDescription('Configura el idioma del bot, la única zona aprobada para spawns y el modo aleatorio.')
        .addFields(
            { name: '🌐 Idioma del bot', value: idiomaActual, inline: true },
            { name: '📍 Zona aprobada', value: canalTexto, inline: true },
            { name: '🎲 Modo aleatorio', value: detalleAleatorio, inline: false }
        )
        .setColor('#0099ff');
}

function construirComponentesConfiguracion(guildId) {
    const config = getConfig(guildId);

    const selectorCanal = new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
            .setCustomId('cfg_select_canal')
            .setPlaceholder('Selecciona el único canal aprobado para spawns')
            .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            .setMinValues(1)
            .setMaxValues(1)
    );

    const selectorIdioma = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('cfg_select_idioma')
            .setPlaceholder('Selecciona el idioma del bot')
            .addOptions([
                { label: 'Español', value: 'es', emoji: '🇪🇸', default: config.idioma === 'es' },
                { label: 'Inglés', value: 'en', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', default: config.idioma === 'en' },
                { label: 'Portugués', value: 'pt', emoji: '🇵🇹', default: config.idioma === 'pt' },
                { label: 'Polaco', value: 'pl', emoji: '🇵🇱', default: config.idioma === 'pl' }
            ])
    );

    const botonesAleatorio = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('cfg_rand_tiempo')
            .setLabel('Cualquier momento (5–75 min)')
            .setStyle(config.submodoAleatorio === 'tiempo' ? ButtonStyle.Primary : ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('cfg_rand_mensajes')
            .setLabel('Cualquier mensaje (3–100 msgs)')
            .setStyle(config.submodoAleatorio === 'mensajes' ? ButtonStyle.Primary : ButtonStyle.Secondary)
    );

    return [selectorCanal, selectorIdioma, botonesAleatorio];
}

async function lanzarSwimmerEspecifico(channel, personaje) {
    if (!channel) return;
    personajeActual = personaje || personajesSWF[Math.floor(Math.random() * personajesSWF.length)];

    const simbolo = obtenerAdjuntoSimbolo(personajeActual.nombre);
    const files = [];

    const embedSpawn = new EmbedBuilder()
        .setTitle("¡Un nuevo Swimmer ha aparecido!")
        .setDescription("¡Presiona el botón de abajo para intentarlo atrapar!")
        .setColor("#0099ff");

    if (simbolo) {
        embedSpawn.setImage(simbolo.url);
        files.push(simbolo.attachment);
    } else if (personajeActual.imagen) {
        embedSpawn.setImage(personajeActual.imagen);
    }

    const botonCatch = new ButtonBuilder()
        .setCustomId('btn_catch')
        .setLabel('Catch me!')
        .setStyle(ButtonStyle.Primary);

    const fila = new ActionRowBuilder().addComponents(botonCatch);
    await channel.send({ embeds: [embedSpawn], components: [fila], files });
}

const commands = [
    new SlashCommandBuilder().setName('inventario').setDescription('Muestra tus Swimmers atrapados'),
    new SlashCommandBuilder().setName('dex').setDescription('Muestra la lista de todos los Swimmers disponibles'),
    new SlashCommandBuilder().setName('progreso').setDescription('Muestra el estado actual del modo aleatorio'),
    new SlashCommandBuilder().setName('ayuda').setDescription('Muestra la lista de comandos disponibles del bot'),

    new SlashCommandBuilder().setName('saldoburbujas').setDescription('Muestra tu saldo de burbujas disponibles'),
    new SlashCommandBuilder()
        .setName('regaloburbujas')
        .setDescription('Regala burbujas a otro usuario')
        .addUserOption(opt => opt.setName('user').setDescription('Usuario a regalar').setRequired(true))
        .addIntegerOption(opt => opt.setName('cantidad').setDescription('Cantidad de burbujas').setRequired(true).setMinValue(1)),
    new SlashCommandBuilder().setName('recompensadiaria').setDescription('Reclama tu recompensa diaria de burbujas'),

    new SlashCommandBuilder().setName('shop').setDescription('Abre la tienda limitada de Swimmers'),
    new SlashCommandBuilder().setName('nextrestock').setDescription('Muestra lo que viene en el próximo restock (Disponible a 5h o menos)'),

    new SlashCommandBuilder().setName('minas').setDescription('Minijuego de minería de minerales con cooldown'),
    new SlashCommandBuilder().setName('ruleta').setDescription('Gira la ruleta semanal de premios'),
    new SlashCommandBuilder()
        .setName('venderswimmer')
        .setDescription('Vende un Swimmer por burbujas (75% de su valor)')
        .addStringOption(opt =>
            opt.setName('swimmer')
                .setDescription('Nombre del Swimmer a vender')
                .setRequired(true)
                .addChoices(...personajesSWF.map(p => ({ name: p.nombre, value: p.nombre })))
        ),

    new SlashCommandBuilder()
        .setName('configurar')
        .setDescription('Configura zona aprobada, idioma y modo aleatorio (moderadores o superiores)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
].map(command => command.toJSON());

client.once('clientReady', async () => {
    console.log(`¡Bot iniciado como ${client.user.tag}!`);
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Comandos registrados correctamente.');
    } catch (error) {
        console.error(error);
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    const config = getConfig(message.guild.id);
    if (!esCanalValido(config, message.channel.id)) return;

    // Cada comentario/mensaje en el canal reinicia la cuenta de 5 minutos de inactividad
    reiniciarTimerInactividad5Min(message.guild.id);

    // Si estaba en respaldo por tiempo tras 5 min sin hablar y vuelven a comentar, vuelve al modo mensajes
    if (config.submodoAleatorio === 'mensajes' && config.fallbackTiempoActivo) {
        config.fallbackTiempoActivo = false;
        config.contadorMensajes = 0;
        config.mensajesObjetivo = generarMensajesAleatorios();
        if (timersSpawnTiempo[message.guild.id]) {
            clearTimeout(timersSpawnTiempo[message.guild.id]);
            timersSpawnTiempo[message.guild.id] = null;
        }
    }

    if (config.submodoAleatorio === 'mensajes' && !config.fallbackTiempoActivo) {
        config.contadorMensajes += 1;
        if (config.contadorMensajes >= config.mensajesObjetivo) {
            config.contadorMensajes = 0;
            config.mensajesObjetivo = generarMensajesAleatorios();
            await lanzarSwimmerEspecifico(message.channel, null).catch((err) => {
                console.error('Error al lanzar swimmer por mensajes:', err);
            });
        }
    }
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.guild) return;
    const userId = String(interaction.user.id);
    const config = getConfig(interaction.guild.id);

    try {
        if (interaction.isChatInputCommand()) {
            if (interaction.commandName === 'ayuda') {
                const embedAyuda = new EmbedBuilder()
                    .setTitle('📖 Menú de Ayuda - SwF-Dex')
                    .setDescription('Lista de comandos disponibles para usuarios y moderadores:')
                    .addFields(
                        { name: '🫧 Economía', value: '`/saldoburbujas` - Revisa tus burbujas\n`/regaloburbujas` - Regala burbujas\n`/recompensadiaria` - Recompensa diaria' },
                        { name: '🛒 Tienda y Colección', value: '`/shop` - Abre la tienda limitada\n`/nextrestock` - Próximo restock\n`/inventario` - Tus personajes\n`/dex` - Lista de Swimmers\n`/progreso` - Estado del modo aleatorio\n`/venderswimmer` - Vende un Swimmer' },
                        { name: '⛏️ Minijuegos', value: '`/minas` - Minería de minerales\n`/ruleta` - Giro semanal' },
                        { name: '⚙️ Moderación', value: '`/configurar` - Configura zona, idioma y modo aleatorio' }
                    )
                    .setColor('#0099ff');
                return await responderSeguro(interaction, { embeds: [embedAyuda] });
            }

            if (interaction.commandName === 'saldoburbujas') {
                const saldo = balances[userId] || 0;
                return await responderSeguro(interaction, { content: `🫧 Tienes **${saldo}** burbujas en tu cuenta.`, flags: EPHEMERAL_FLAG });
            }

            if (interaction.commandName === 'regaloburbujas') {
                const targetUser = interaction.options.getUser('user');
                const cantidad = interaction.options.getInteger('cantidad');
                const targetId = String(targetUser.id);

                if (targetId === userId) {
                    return await responderSeguro(interaction, { content: "❌ No puedes regalarte burbujas a ti mismo.", flags: EPHEMERAL_FLAG });
                }

                const saldoActual = balances[userId] || 0;
                if (saldoActual < cantidad) {
                    return await responderSeguro(interaction, { content: `❌ No tienes suficientes burbujas. Tu saldo es **${saldoActual}** 🫧.`, flags: EPHEMERAL_FLAG });
                }

                balances[userId] = saldoActual - cantidad;
                balances[targetId] = (balances[targetId] || 0) + cantidad;

                return await responderSeguro(interaction, `🎁 Has regalado **${cantidad}** 🫧 a ${targetUser}.`);
            }

            if (interaction.commandName === 'recompensadiaria') {
                const ahora = Date.now();
                const ultimoUso = cooldowns.diario[userId] || 0;
                const unDia = 24 * 3600 * 1000;

                if (ahora - ultimoUso < unDia) {
                    const restante = Math.ceil((unDia - (ahora - ultimoUso)) / 3600000);
                    return await responderSeguro(interaction, { content: `⏳ Ya reclamaste tu recompensa hoy. Vuelve en **${restante}** hora(s).`, flags: EPHEMERAL_FLAG });
                }

                const recompensa = Math.floor(Math.random() * 91) + 10;
                balances[userId] = (balances[userId] || 0) + recompensa;
                cooldowns.diario[userId] = ahora;

                return await responderSeguro(interaction, `🎉 ¡Has reclamado tu recompensa diaria y recibido **${recompensa}** 🫧!`);
            }

            if (interaction.commandName === 'dex') {
                const listaDex = personajesSWF.map(p => `• **${obtenerNombreTraducido(p.nombre, config.idioma)}** (${p.raridad})`).join('\n');
                const embed = new EmbedBuilder().setTitle('SwF-Dex - Coleccionables').setDescription(listaDex).setColor('#0099ff');
                return await responderSeguro(interaction, { embeds: [embed] });
            }

            if (interaction.commandName === 'inventario') {
                const lista = inventarios[userId];
                if (!lista || lista.length === 0) {
                    return await responderSeguro(interaction, { content: "Todavía no has atrapado ningún Swimmer.", flags: EPHEMERAL_FLAG });
                }
                const conteo = {};
                lista.forEach(p => {
                    const nombreLocal = obtenerNombreTraducido(p.nombre, config.idioma);
                    conteo[nombreLocal] = (conteo[nombreLocal] || 0) + 1;
                });
                const texto = Object.entries(conteo).map(([nombre, cant]) => `• **${nombre}** x${cant}`).join('\n');

                const embed = new EmbedBuilder().setTitle(`Inventario de ${interaction.user.username}`).setDescription(texto).setColor('#00ff88');
                return await responderSeguro(interaction, { embeds: [embed] });
            }

            if (interaction.commandName === 'progreso') {
                if (!config.canalAprobado) {
                    return await responderSeguro(interaction, { content: "⚠️ Aún no hay una zona aprobada configurada en `/configurar`.", flags: EPHEMERAL_FLAG });
                }
                const usaTiempo = config.submodoAleatorio === 'tiempo' || config.fallbackTiempoActivo;
                if (usaTiempo) {
                    return await responderSeguro(interaction, {
                        content: `🎲 Modo aleatorio por **tiempo** (${config.minutosObjetivo} min, rango fijo 5–75 min) en <#${config.canalAprobado}>.`,
                        flags: EPHEMERAL_FLAG
                    });
                }
                return await responderSeguro(interaction, {
                    content: `🎲 Modo aleatorio por **mensajes** (**${config.contadorMensajes}/${config.mensajesObjetivo}**, rango fijo 3–100 msgs) en <#${config.canalAprobado}>.`,
                    flags: EPHEMERAL_FLAG
                });
            }

            if (interaction.commandName === 'shop') {
                const tiempoRestanteMs = tiendaActual.timestampProximo - Date.now();
                const horasRestantes = Math.floor(tiempoRestanteMs / 3600000);
                const minutosRestantes = Math.floor((tiempoRestanteMs % 3600000) / 60000);

                const embed = new EmbedBuilder()
                    .setTitle(`Limited Shop (Reinicio en ${horasRestantes}h ${minutosRestantes}m)`)
                    .setColor('#0099ff');

                const row = new ActionRowBuilder();
                tiendaActual.items.forEach((item, index) => {
                    const nombreLocal = obtenerNombreTraducido(item.nombre, config.idioma);
                    embed.addFields({ name: `${nombreLocal} (${item.raridad})`, value: `Precio: **${item.valor}** 🫧\nStock: **${item.stock}**`, inline: true });
                    row.addComponents(
                        new ButtonBuilder()
                            .setCustomId(`comprar_item_${index}`)
                            .setLabel(`Comprar ${nombreLocal}`)
                            .setStyle(ButtonStyle.Success)
                            .setDisabled(item.stock <= 0)
                    );
                });

                return await responderSeguro(interaction, { embeds: [embed], components: [row] });
            }

            if (interaction.commandName === 'nextrestock') {
                const tiempoRestanteMs = tiendaActual.timestampProximo - Date.now();
                const horasRestantes = tiempoRestanteMs / 3600000;

                if (horasRestantes > 5) {
                    return await responderSeguro(interaction, { content: "⏳ Este comando solo funciona cuando faltan **5 horas o menos** para el siguiente restock.", flags: EPHEMERAL_FLAG });
                }

                const embed = new EmbedBuilder()
                    .setTitle("🔮 Próximo Restock de la Tienda")
                    .setColor('#ffaa00');

                tiendaActual.proximoRestock.forEach(item => {
                    const nombreLocal = obtenerNombreTraducido(item.nombre, config.idioma);
                    embed.addFields({ name: `${nombreLocal} (${item.raridad})`, value: `Valor: **${item.valor}** 🫧 | Stock: **${item.stock}**`, inline: true });
                });

                return await responderSeguro(interaction, { embeds: [embed], flags: EPHEMERAL_FLAG });
            }

            if (interaction.commandName === 'minas') {
                const ahora = Date.now();
                const ultimoUso = cooldowns.minas[userId] || 0;
                const cooldownMs = 10 * 3600 * 1000;

                if (ahora - ultimoUso < cooldownMs) {
                    const horas = Math.ceil((cooldownMs - (ahora - ultimoUso)) / 3600000);
                    return await responderSeguro(interaction, { content: `⏳ Tus picos están cansados. Vuelve a minar en **${horas}** hora(s).`, flags: EPHEMERAL_FLAG });
                }

                cooldowns.minas[userId] = ahora;

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('btn_minar').setLabel('⛏️ ¡Minar (0/75 clicks)!').setStyle(ButtonStyle.Primary)
                );

                client.sesionesMinas = client.sesionesMinas || {};
                client.sesionesMinas[userId] = { clicks: 0, ultimosMinerales: [] };

                return await responderSeguro(interaction, { content: "⛏️ **¡Sesión de minería iniciada!** Haz clic en el botón de abajo hasta completar los 75 clicks.", components: [row], flags: EPHEMERAL_FLAG });
            }

            if (interaction.commandName === 'ruleta') {
                const ahora = Date.now();
                const ultimoUso = cooldowns.ruleta[userId] || 0;
                const cooldownRuleta = 7 * 24 * 3600 * 1000;

                if (ahora - ultimoUso < cooldownRuleta) {
                    return await responderSeguro(interaction, { content: "⏳ La ruleta solo se puede girar una vez cada **7 días**.", flags: EPHEMERAL_FLAG });
                }

                cooldowns.ruleta[userId] = ahora;

                const premios = [
                    { emoji: "🔴", desc: "+10% de suerte en /Minar por 1 día", tipo: "suerte" },
                    { emoji: "🔶", desc: "500 Burbujas", tipo: "burbujas", valor: 500 },
                    { emoji: "⭐", desc: "Personaje raro aleatorio", tipo: "swimmer", raridad: "Raro" },
                    { emoji: "💚", desc: "750 Burbujas", tipo: "burbujas", valor: 750 },
                    { emoji: "🌀", desc: "Personaje épico aleatorio", tipo: "swimmer", raridad: "Épico" },
                    { emoji: "💷", desc: "1250 Burbujas", tipo: "burbujas", valor: 1250 }
                ];

                const premioGana = premios[Math.floor(Math.random() * premios.length)];
                let textoPremio = premioGana.desc;

                if (premioGana.tipo === 'burbujas') {
                    balances[userId] = (balances[userId] || 0) + premioGana.valor;
                } else if (premioGana.tipo === 'swimmer') {
                    const filtrados = personajesSWF.filter(p => p.raridad === premioGana.raridad);
                    const ganado = filtrados[Math.floor(Math.random() * filtrados.length)];
                    if (!inventarios[userId]) inventarios[userId] = [];
                    inventarios[userId].push(ganado);
                    textoPremio += ` (**${obtenerNombreTraducido(ganado.nombre, config.idioma)}**)`;
                } else if (premioGana.tipo === 'suerte') {
                    buffsSuerte[userId] = ahora + 24 * 3600 * 1000;
                }

                return await responderSeguro(interaction, `🎰 ¡La ruleta giró y cayó en **${premioGana.emoji}**! Premio obtenido: **${textoPremio}**.`);
            }

            if (interaction.commandName === 'venderswimmer') {
                const nombreTarget = interaction.options.getString('swimmer');
                const lista = inventarios[userId] || [];
                const index = lista.findIndex(p => p.nombre.toLowerCase() === nombreTarget.toLowerCase());

                if (index === -1) {
                    return await responderSeguro(interaction, { content: "❌ No tienes ese Swimmer en tu inventario.", flags: EPHEMERAL_FLAG });
                }

                const swimmerVendido = lista.splice(index, 1)[0];
                const valorVenta = Math.floor(swimmerVendido.valor * 0.75);
                balances[userId] = (balances[userId] || 0) + valorVenta;
                const nombreLocal = obtenerNombreTraducido(swimmerVendido.nombre, config.idioma);

                return await responderSeguro(interaction, `💰 Has vendido a **${nombreLocal}** por **${valorVenta}** 🫧 (75% de su valor).`);
            }

            if (interaction.commandName === 'configurar') {
                const esModeradorOSuperior = interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
                if (!esModeradorOSuperior) {
                    return await responderSeguro(interaction, {
                        content: "❌ Este comando está reservado para moderadores o superiores.",
                        flags: EPHEMERAL_FLAG
                    });
                }

                const deferido = await deferirSeguro(interaction, true);
                if (!deferido) return;

                return await responderSeguro(interaction, {
                    embeds: [construirEmbedConfiguracion(interaction.guild.id)],
                    components: construirComponentesConfiguracion(interaction.guild.id),
                    flags: EPHEMERAL_FLAG
                });
            }
        }

        if (interaction.isChannelSelectMenu() && interaction.customId === 'cfg_select_canal') {
            if (!interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
                return await responderSeguro(interaction, { content: "❌ Solo moderadores o superiores pueden cambiar esto.", flags: EPHEMERAL_FLAG });
            }

            const canalElegido = interaction.channels.first();
            config.canalAprobado = canalElegido ? canalElegido.id : null;
            config.contadorMensajes = 0;
            config.fallbackTiempoActivo = false;

            if (config.canalAprobado) {
                reiniciarTimerInactividad5Min(interaction.guild.id);
                if (config.submodoAleatorio === 'tiempo') {
                    programarSpawnPorTiempo(interaction.guild.id);
                }
            } else {
                limpiarTimersServidor(interaction.guild.id);
            }

            return await interaction.update({
                embeds: [construirEmbedConfiguracion(interaction.guild.id)],
                components: construirComponentesConfiguracion(interaction.guild.id)
            }).catch((err) => {
                if (err?.code !== 10062) console.error('[Error update cfg canal]:', err?.message || err);
            });
        }

        if (interaction.isStringSelectMenu() && interaction.customId === 'cfg_select_idioma') {
            if (!interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
                return await responderSeguro(interaction, { content: "❌ Solo moderadores o superiores pueden cambiar esto.", flags: EPHEMERAL_FLAG });
            }

            const idiomaElegido = interaction.values?.[0];
            if (IDIOMAS_INFO[idiomaElegido]) {
                config.idioma = idiomaElegido;
            }

            return await interaction.update({
                embeds: [construirEmbedConfiguracion(interaction.guild.id)],
                components: construirComponentesConfiguracion(interaction.guild.id)
            }).catch((err) => {
                if (err?.code !== 10062) console.error('[Error update cfg idioma]:', err?.message || err);
            });
        }

        if (interaction.isButton()) {
            if (interaction.customId === 'cfg_rand_tiempo' || interaction.customId === 'cfg_rand_mensajes') {
                if (!interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
                    return await responderSeguro(interaction, { content: "❌ Solo moderadores o superiores pueden cambiar esto.", flags: EPHEMERAL_FLAG });
                }

                const nuevoTipo = interaction.customId === 'cfg_rand_tiempo' ? 'tiempo' : 'mensajes';
                aplicarTipoAleatorio(interaction.guild.id, nuevoTipo);

                return await interaction.update({
                    embeds: [construirEmbedConfiguracion(interaction.guild.id)],
                    components: construirComponentesConfiguracion(interaction.guild.id)
                }).catch((err) => {
                    if (err?.code !== 10062) console.error('[Error update cfg aleatorio]:', err?.message || err);
                });
            }

            if (interaction.customId === 'btn_catch') {
                if (!personajeActual) {
                    return await responderSeguro(interaction, { content: "Este Swimmer ya fue atrapado o desapareció.", flags: EPHEMERAL_FLAG });
                }
                const modal = new ModalBuilder().setCustomId('modal_catch').setTitle('¡Atrapa al Swimmer!');
                const campoNombre = new TextInputBuilder().setCustomId('input_nombre').setLabel("¿Cuál es el nombre de este Swimmer?").setStyle(TextInputStyle.Short).setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(campoNombre));
                return await interaction.showModal(modal).catch((err) => {
                    if (err?.code !== 10062) console.error('[Error modal catch]:', err?.message || err);
                });
            }

            if (interaction.customId.startsWith('comprar_item_')) {
                const index = parseInt(interaction.customId.split('_')[2]);
                const item = tiendaActual.items[index];
                const saldo = balances[userId] || 0;

                if (!item) {
                    return await responderSeguro(interaction, { content: "❌ Artículo no disponible.", flags: EPHEMERAL_FLAG });
                }
                if (item.stock <= 0) {
                    return await responderSeguro(interaction, { content: "❌ Este artículo ya no tiene stock.", flags: EPHEMERAL_FLAG });
                }
                if (saldo < item.valor) {
                    return await responderSeguro(interaction, { content: `❌ No tienes suficientes burbujas. Necesitas **${item.valor}** 🫧.`, flags: EPHEMERAL_FLAG });
                }

                balances[userId] -= item.valor;
                item.stock--;

                if (!inventarios[userId]) inventarios[userId] = [];
                inventarios[userId].push({ nombre: item.nombre, imagen: item.imagen, raridad: item.raridad, valor: item.valor });
                const nombreLocal = obtenerNombreTraducido(item.nombre, config.idioma);

                return await interaction.update({ content: `✅ ¡Has comprado a **${nombreLocal}** por **${item.valor}** 🫧!` }).catch((err) => {
                    if (err?.code !== 10062) console.error('[Error update shop]:', err?.message || err);
                });
            }

            if (interaction.customId === 'btn_minar') {
                client.sesionesMinas = client.sesionesMinas || {};
                const sesion = client.sesionesMinas[userId];
                if (!sesion || sesion.clicks >= 75) {
                    return await responderSeguro(interaction, { content: "❌ Sesión de minería finalizada.", flags: EPHEMERAL_FLAG });
                }

                sesion.clicks++;

                const minerales = [
                    { nombre: "Antimateria", recompensa: 10000, prob: 0.0000007 },
                    { nombre: "Diamante", recompensa: 1000, prob: 0.25 },
                    { nombre: "Oro", recompensa: 500, prob: 0.75 },
                    { nombre: "Plata", recompensa: 250, prob: 1 },
                    { nombre: "Bronce", recompensa: 100, prob: 2 },
                    { nombre: "Amatista", recompensa: 50, prob: 3 },
                    { nombre: "Esmeralda", recompensa: 30, prob: 4.4 },
                    { nombre: "Rubí", recompensa: 25, prob: 5 },
                    { nombre: "Cobre", recompensa: 10, prob: 10 },
                    { nombre: "Carbón", recompensa: 2, prob: 20 }
                ];

                let minEncontrado = null;
                const rand = Math.random() * 100;
                let acumulado = 0;

                for (const m of minerales) {
                    acumulado += m.prob;
                    if (rand <= acumulado) {
                        if (!sesion.ultimosMinerales.includes(m.nombre)) {
                            minEncontrado = m;
                            break;
                        }
                    }
                }

                let mensajeResultado = `⛏️ ¡Golpe #${sesion.clicks}/75!`;
                if (minEncontrado) {
                    sesion.ultimosMinerales.push(minEncontrado.nombre);
                    if (sesion.ultimosMinerales.length > 7) sesion.ultimosMinerales.shift();
                    balances[userId] = (balances[userId] || 0) + minEncontrado.recompensa;
                    mensajeResultado += ` Encontraste **${minEncontrado.nombre}** (+${minEncontrado.recompensa} 🫧).`;
                } else {
                    mensajeResultado += ` No minaste nada en este golpe...`;
                }

                if (sesion.clicks >= 75) {
                    const rowFin = new ActionRowBuilder().addComponents(
                        new ButtonBuilder().setCustomId('btn_minar').setLabel('⛏️ ¡Minería Terminada!').setStyle(ButtonStyle.Secondary).setDisabled(true)
                    );
                    return await interaction.update({ content: `${mensajeResultado}\n🏁 **¡Has completado los 75 clicks de minería!**`, components: [rowFin] }).catch((err) => {
                        if (err?.code !== 10062) console.error('[Error update minas fin]:', err?.message || err);
                    });
                }

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('btn_minar').setLabel(`⛏️ Minar (${sesion.clicks}/75 clicks)`).setStyle(ButtonStyle.Primary)
                );

                return await interaction.update({ content: mensajeResultado, components: [row] }).catch((err) => {
                    if (err?.code !== 10062) console.error('[Error update minas]:', err?.message || err);
                });
            }
        }

        if (interaction.isModalSubmit() && interaction.customId === 'modal_catch') {
            const respuesta = interaction.fields.getTextInputValue('input_nombre').trim().toLowerCase();
            if (!personajeActual) return await responderSeguro(interaction, { content: "¡Alguien más lo atrapó antes!", flags: EPHEMERAL_FLAG });

            const claveObjetivo = normalizarClaveSwimmer(personajeActual.nombre);
            const variantesValidas = new Set([
                personajeActual.nombre.toLowerCase(),
                ...Object.values(TRADUCCIONES_SWIMMERS[claveObjetivo] || {}).map(v => String(v).toLowerCase())
            ]);
            if (personajeActual.nombre === "Hammer") {
                variantesValidas.add("martillo");
            }

            if (variantesValidas.has(respuesta)) {
                if (!inventarios[userId]) inventarios[userId] = [];
                inventarios[userId].push(personajeActual);
                const atrapado = personajeActual;
                personajeActual = null;

                const nombreLocal = obtenerNombreTraducido(atrapado.nombre, config.idioma);
                const simbolo = obtenerAdjuntoSimbolo(atrapado.nombre);
                const embedCaptura = new EmbedBuilder()
                    .setTitle(`¡Swimmer atrapado: ${nombreLocal}!`)
                    .setDescription(`${interaction.user} ha atrapado a **${nombreLocal}** (${atrapado.raridad}).`)
                    .setColor('#00ff88');

                const files = [];
                if (simbolo) {
                    embedCaptura.setThumbnail(simbolo.url);
                    files.push(simbolo.attachment);
                }

                await responderSeguro(interaction, { embeds: [embedCaptura], files });
            } else {
                await responderSeguro(interaction, { content: "¡Nombre incorrecto!", flags: EPHEMERAL_FLAG });
            }
        }
    } catch (err) {
        if (err?.code !== 10062) {
            console.error("Error ejecutando interacción:", err);
        }
        await responderSeguro(interaction, { content: "❌ Ocurrió un error al procesar esta interacción.", flags: EPHEMERAL_FLAG });
    }
});

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Bot activo!');
});
server.listen(process.env.PORT || 3000);

client.login(process.env.DISCORD_TOKEN);
