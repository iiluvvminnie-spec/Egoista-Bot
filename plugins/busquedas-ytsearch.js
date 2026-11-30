import axios from 'axios'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text }) => {
    const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
    let user = `@${m.sender.split('@')[0]}`
    let groupName = m.isGroup ? (await conn.groupMetadata(m.chat)).subject : 'Privado'
    const APIKEY = 'proyectsV2'

    const react = async (text) => {
        try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
    }

    if (!text) {
        await react('💜')
        let error = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 ERROR YOUTUBE ───
Fecha: ${fecha}

💜 ¿Qué deseas buscar en YouTube?
👑 Egoísta dice: escribe algo pe

👑 Ejemplo:
💜 .ytsearch Egoísta

─── 👑 CONTACTO ───
Número: +51 916 441 521`
        return conn.sendMessage(m.chat, { text: error }, { quoted: m })
    }

    await react('💜')

    try {
        let { data } = await axios.get(`https://api.stellarwa.xyz/search/yt?query=${encodeURIComponent(text)}&key=${APIKEY}`)

        if (!data.status || !data.result || data.result.length === 0) {
            await react('💜')
            let vacio = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 SIN RESULTADOS YOUTUBE ───
Fecha: ${fecha}

💜 No se encontraron resultados para: *${text}*
👑 Egoísta no encontró nada

─── 👑 CONTACTO ───
Número: +51 916 441 521`
            return conn.sendMessage(m.chat, { text: vacio }, { quoted: m })
        }

        let res = data.result.slice(0, 5).map((v, i) => 
`── ${i+1} ──
💜 *${v.title}*
👑 Duración: *${v.duration}*
💜 Vistas: *${v.views}*
👑 Canal: *${v.author}*
💜 ${v.url}`).join('\n\n')

        let caption = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 TOP 5 RESULTADOS ───
Fecha: ${fecha}

💜 Búsqueda: ${text}

${res}

─── 👑 INFORMACIÓN ───
👑 Solicitado por: ${user}
💜 Grupo: *${groupName}*
👑 Buscado por Egoísta

👑 Tip:
💜 .ytmp4 + link
💜 .ytmp3 + link

─── 👑 CONTACTO ───
Número: +51 916 441 521`

        // Portada del primer resultado
        let first = data.result[0]
        let thumb = first.thumbnail || first.thumb || first.image || first.cover || `https://i.ytimg.com/vi/${first.id || first.videoId || ''}/hqdefault.jpg`

        try {
            await conn.sendMessage(m.chat, { image: { url: thumb }, caption, mentions: [m.sender] }, { quoted: m })
        } catch {
            // Si falla la portada, manda solo el texto
            await conn.sendMessage(m.chat, { text: caption, mentions: [m.sender] }, { quoted: m })
        }
        await react('💜')
    } catch (e) { 
        console.error(e)
        await react('💜')
        let error = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 ERROR YOUTUBE ───
Fecha: ${fecha}

💜 Error al conectar con StellarWA
👑 Intenta más tarde
💜 Egoísta dice: el api se cayó

─── 👑 CONTACTO ───
Número: +51 916 441 521`
        conn.sendMessage(m.chat, { text: error }, { quoted: m })
    }
}

handler.help = ['yts <busqueda>']
handler.tags = ['búsqueda']
handler.command = /^(yts|ytsearch)$/i
export default handler