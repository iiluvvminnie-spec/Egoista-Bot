import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')

  if (!global.db.data.chats) global.db.data.chats = {}
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let chat = global.db.data.chats[m.chat]

  let q = m.quoted || m
  let mime = (q.msg || q).mimetype || ''

  const react = async (text) => {
    try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
  }

  // ─── .audio0 / .delaudio0 : BORRAR TODOS LOS AUDIOS ───
  if (command === 'audio0' || command === 'delaudio0') {
    await react('💜')
    // Solo borra los audios, no toca customs ni bienvenida
    delete chat.audiowelcome
    delete chat.audiobye
    delete chat.audiokick

    let reset = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 AUDIOS ELIMINADOS ───
Fecha: ${fecha}

💜 audiowelcome: *Eliminado*
👑 audiobye: *Eliminado*
💜 audiokick: *Eliminado*

👑 Ya no se reproducirá ningún audio en welcome / bye / kick
💜 Customs y bienvenida quedan intactos

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: reset }, { quoted: m })
  }

  let type = ''
  if (command.includes('welcome')) type = 'welcome'
  else if (command.includes('bye')) type = 'bye'
  else if (command.includes('kick')) type = 'kick'
  else return m.reply('💜 Comando no válido')

  if (command.startsWith('audio')) {
    await react('💜')

    if (!m.quoted) {
      let uso = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 AUDIO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Debes responder a un audio
👑 Egoísta dice: responde al audio pe

👑 Uso:
💜 Envía o reenvía un audio
💜 Responde al audio con: .${command}

👑 Ejemplo:
💜 Manda un audio → responde → .${command}

💜 Para borrar todos los audios:
👑 .audio0 / .delaudio0

─── 👑 CONTACTO ───
Número: +51 916 441 521`
      return conn.sendMessage(m.chat, { text: uso }, { quoted: m })
    }

    if (!mime ||!/audio/.test(mime)) {
      await react('💜')
      return m.reply(`💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑\n\n💜 Responde a un audio válido pe - Egoísta quiere escuchar`, { quoted: m })
    }

    let buffer = await q.download()
    chat[`audio${type}`] = buffer.toString('base64')

    let ok = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 AUDIO GUARDADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Audio de *${type}* guardado
👑 Se reproducirá cuando alguien ${type === 'welcome'? 'entre' : type === 'bye'? 'salga' : 'sea kickeado'}
💜 Egoísta aprobó el audio

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: ok }, { quoted: m })
  }

  if (command.startsWith('delaudio')) {
    await react('💜')
    if (!chat[`audio${type}`]) {
      let vacio = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 NO CONFIGURADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 No hay un audio de *${type}* configurado
👑 Egoísta dice: no hay nada que borrar

─── 👑 CONTACTO ───
Número: +51 916 441 521`
      return conn.sendMessage(m.chat, { text: vacio }, { quoted: m })
    }

    delete chat[`audio${type}`]
    let del = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑

─── 👑 AUDIO ELIMINADO ${type.toUpperCase()} ───
Fecha: ${fecha}

💜 Audio de *${type}* eliminado
👑 Ya no se reproducirá
💜 Egoísta lo borró

─── 👑 CONTACTO ───
Número: +51 916 441 521`
    return conn.sendMessage(m.chat, { text: del }, { quoted: m })
  }
}

handler.help = ['audiowelcome', 'audiobye', 'audiokick', 'delaudiowelcome', 'delaudiobye', 'delaudiokick', 'audio0', 'delaudio0']
handler.tags = ['configuración']
handler.command = /^(audio(welcome|bye|kick)|delaudio(welcome|bye|kick)|audio0|delaudio0)$/i
handler.group = true
handler.admin = true
export default handler