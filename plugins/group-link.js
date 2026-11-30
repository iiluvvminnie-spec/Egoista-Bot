import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn }) => {
    const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
    const react = async (text) => {
        try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
    }

    try {
        await react('💜')
        let link = await conn.groupInviteCode(m.chat)
        let groupMetadata = await conn.groupMetadata(m.chat)

        let texto = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱

─── ꒰👑꒱ LINK DEL GRUPO ───
꒰꒱ ${fecha}

꒰💜꒱ Invitación del grupo
꒰꒱
꒰👑꒱ Grupo: *${groupMetadata.subject}*
꒰💜꒱ Egoísta te pasa el link

꒰👑꒱ Enlace
꒰꒱ https://chat.whatsapp.com/${link}

꒰💜꒱ Solo admins pueden resetear el link
꒰👑꒱ No lo compartas con desconocidos

─── ꒰👑꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ───
꒰💜꒱ Número: +51 916 441 521`

        await conn.sendMessage(m.chat, { text: texto }, { quoted: m })
    } catch (e) {
        await react('💜')
        let error = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱

─── ꒰👑꒱ ERROR LINK ───
꒰꒱ ${fecha}

꒰💜꒱ No pude obtener el link
꒰꒱
꒰👑꒱ ¿Soy admin del grupo?
꒰💜꒱ Egoísta dice: hazme admin

─── ꒰👑꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ───
꒰💜꒱ Número: +51 916 441 521`
        conn.sendMessage(m.chat, { text: error }, { quoted: m })
    }
}

handler.help = ['link']
handler.tags = ['grupo']
handler.command = ['link', 'linkgroup', 'grouplink']
handler.group = true
handler.admin = true

export default handler