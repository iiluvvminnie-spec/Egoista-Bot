import fetch from 'node-fetch'
import moment from 'moment-timezone'
moment.locale('es')

const APIKEY = 'api-97aSD'
const BASE = 'https://api.stellarwa.xyz'

const react = async (conn, m, text) => {
  try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
}

let handler = async (m, { conn, command, text, usedPrefix }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const head = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑\n\n─── 👑 IGDL ───\nFecha: ${fecha}\n\n`
  const footer = `\n\n─── 👑 CONTACTO ───\nNúmero: +51 916 441 521`

  if (!text) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} https://www.instagram.com/reel/xxx/` + footer, m)

  try {
    await react(conn, m, '💜')

    let url = text.trim()
    if (!url.includes('instagram.com')) throw new Error(`Usa: ${usedPrefix + command} https://www.instagram.com/reel/xxx/`)

    const apiUrl = `${BASE}/dl/instagram?url=${encodeURIComponent(url)}&key=${APIKEY}`
    const j = await fetch(apiUrl).then(r => r.json())
    console.log('IG STELLAR:', JSON.stringify(j).slice(0, 1000))

    if (!j.status && !j.result && !j.data) throw new Error(j.message || j.msg || 'Error API IG')

    let data = j.result || j.data || j

    // Busca video / imagen / thumbnail en cualquier campo
    let mediaUrl = data?.download || data?.dl || data?.url || data?.video || data?.media || data?.link
    if (Array.isArray(mediaUrl)) mediaUrl = mediaUrl[0]?.url || mediaUrl[0]?.download || mediaUrl[0]
    if (typeof mediaUrl === 'object') mediaUrl = mediaUrl.url || mediaUrl.download
    if (!mediaUrl && Array.isArray(data)) mediaUrl = data[0]?.url || data[0]?.download
    if (!mediaUrl && Array.isArray(data?.result)) mediaUrl = data.result[0]?.url

    let thumb = data?.thumbnail || data?.thumb || data?.cover || data?.image || data?.poster
    let title = data?.title || data?.caption || ''
    let author = data?.author?.username || data?.username || data?.owner || ''

    if (!mediaUrl) throw new Error('API no devolvió media: ' + JSON.stringify(j).slice(0, 500))

    // 🖼️ PORTADA
    if (thumb && thumb !== mediaUrl) {
      try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando Instagram...\n👑 Autor: ${author || 'Desconocido'}` + footer }, { quoted: m }) } catch {}
    }

    let isVideo = mediaUrl.includes('.mp4') || mediaUrl.includes('video')
    let caption = head + `💜 IGDL\n${author ? `👑 Autor: @${author}\n` : ''}${title ? `💜 Caption: ${String(title).slice(0, 100)}\n` : ''}👑 Link: ${url}` + footer

    await conn.sendFile(m.chat, mediaUrl, isVideo ? 'ig.mp4' : 'ig.jpg', caption, m)

    await react(conn, m, '💜')

  } catch (e) {
    console.log(e)
    await react(conn, m, '💜')
    return conn.reply(m.chat, head + `💜 Error: ${e.message}` + footer, m)
  }
}

handler.help = ['ig <url>']
handler.tags = ['descargas']
handler.command = /^(igdl|ig|instagram|igreel)$/i
export default handler