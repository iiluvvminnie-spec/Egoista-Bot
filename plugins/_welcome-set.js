import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, args, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')

  if (!global.db.data.chats) global.db.data.chats = {}
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let chat = global.db.data.chats[m.chat]

  const react = async (text) => {
    try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
  }

  // ─── .set0 / .del0 : RESETEAR TODO ───
  if (command === 'set0' || command === 'del0') {
    await react('💜')
    // Borra TODA la configuración personalizada de bienvenida / bye / kick
    delete chat.customWelcome
    delete chat.customBye
    delete chat.customKick
    delete chat.audiowelcome
    delete chat.audiobye
    delete chat.audiokick
    chat.bienvenida = false

    let reset = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 CONFIGURACIÓN RESETEADA ───
Fecha: ${fecha}

💜 Todo reseteado a valores por defecto
👑 Bienvenida: *Desactivada*
💜 Mensaje welcome: *Por defecto*
👑 Mensaje bye: *Por defecto*
💜 Mensaje kick: *Por defecto*
👑 Audios welcome / bye / kick: *Eliminados*

💜 Egoísta borró toda la configuración

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: reset }, { quoted: m })
  }

  let type = ''
  if (command.includes('welcome')) type = 'welcome'
  else if (command.includes('bye')) type = 'bye'
  else if (command.includes('kick')) type = 'kick'
  else return m.reply('💜 Comando no válido')

  let text = args.join(' ').trim()
  let key = `custom${type.charAt(0).toUpperCase() + type.slice(1)}`

  if (command.startsWith('set')) {
    await react('💜')
    if (!text) {
      let uso = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 MENSAJE ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Uso:
👑 .${command} <texto del mensaje>

👑 Variables:
💜 @user = Menciona al usuario
💜 @group = Nombre del grupo
👑 @desc = Descripción del grupo
💜 @egoista = Frase Egoísta random

👑 Ejemplos:
💜 .setwelcome Bienvenido @user a @group
👑 .setbye Se fue @user de @group
💜 .setkick @user fue kickeado de @group

💜 Para resetear todo:
👑 .set0 / .del0

─── 👑 CONTACTO ───
Número: +51 916 441 521`
      return conn.sendMessage(m.chat, { text: uso }, { quoted: m })
    }

    chat[key] = text
    let ok = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 TEXTO GUARDADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Mensaje de *${type}* guardado
👑 Egoísta aprobó el texto

👑 Vista previa:
💜 ${text}

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: ok }, { quoted: m })
  }

  if (command.startsWith('del')) {
    await react('💜')
    if (!chat[key]) {
      let vacio = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 NO CONFIGURADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 No hay un mensaje de *${type}* personalizado
👑 Egoísta dice: no hay nada configurado

─── 👑 CONTACTO ───
Número: +51 916 441 521`
      return conn.sendMessage(m.chat, { text: vacio }, { quoted: m })
    }

    delete chat[key]
    let del = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 TEXTO ELIMINADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Mensaje de *${type}* eliminado
👑 Volverá al mensaje por defecto
💜 Egoísta borró el texto

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: del }, { quoted: m })
  }
}

handler.help = ['setwelcome', 'setbye', 'setkick', 'delwelcome', 'delbye', 'delkick', 'set0', 'del0']
handler.tags = ['configuración']
handler.command = /^(setwelcome|setbye|setkick|delwelcome|delbye|delkick|set0|del0)$/i
handler.group = true
handler.admin = true
export default handler