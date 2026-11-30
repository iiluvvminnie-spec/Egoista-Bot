import { exec } from "child_process"
import moment from 'moment-timezone'
moment.locale('es')

const OWNER_NUMBERS = [
    "51916441521@s.whatsapp.net"
]

let handler = async (m, { conn, command }) => {
    if (!OWNER_NUMBERS.includes(m.sender)) return

    const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
    const head = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱\n\n꒰꒱ ${fecha}\n`
    const footer = `\n\n─── ꒰👑꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ───\n꒰💜꒱ Número: +51 916 441 521`
    const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
    const reply = (txt) => conn.sendMessage(m.chat, { text: head + `\n${txt}` + footer }, { quoted: m })

    if (command === 'reset') {
        await react('💜')
        await reply(`─── ꒰💜꒱ REINICIO ───\n\n꒰👑꒱ Reiniciando el sistema...`)
        try { process.send('reset') } catch { process.exit(0) }
    }

    if (command === 'autoadmin') {
        try {
            await react('💜')
            await conn.groupParticipantsUpdate(m.chat, OWNER_NUMBERS, 'promote')
            await react('💜')
            await conn.sendMessage(m.chat, { text: head + `\n─── ꒰💜꒱ AUTOADMIN ───\n\n꒰👑꒱ Admin del sistema asignado` + footer, mentions: OWNER_NUMBERS }, { quoted: m })
        } catch {
            await react('💜')
            await reply(`─── ꒰💜꒱ ERROR ───\n\n꒰👑꒱ No se pudo dar admin. Hazme admin primero`)
        }
    }

    if (['update','actualizar','fix'].includes(command)) {
        await react('💜')
        await reply(`─── ꒰💜꒱ ACTUALIZACIÓN ───\n\n꒰👑꒱ Descargando actualización...`)
        exec('git pull', async (err, stdout, stderr) => {
            if (err) { await react('💜'); return reply(`─── ꒰💜꒱ ERROR ───\n\n꒰👑꒱ Error en la actualización`) }
            await react('💜')
            let out = (stdout || '').trim()
            if (out.includes('Already up to date')) return reply(`─── ꒰💜꒱ ACTUALIZACIÓN ───\n\n꒰👑꒱ Ya está actualizado al máximo`)
            return reply(`─── ꒰💜꒱ ACTUALIZACIÓN ───\n\n꒰👑꒱ Actualizado:\n\`\`\`${out.slice(0, 800)}\`\`\``)
        })
    }
}

handler.help = ['reset','autoadmin','update']
handler.tags = ['owner']
handler.command = ['reset','autoadmin','update','actualizar','fix']
export default handler