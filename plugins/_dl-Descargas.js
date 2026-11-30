import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'
import moment from 'moment-timezone'
moment.locale('es')

const APIKEY = 'proyectsV2'
const BASE = 'https://api.stellarwa.xyz'
const ownerNum = '51916441521'

const react = async (conn, m, text) => {
  try { await conn.sendMessage(m.chat, { react: { text: text, key: m.key } }) } catch {}
}
const getBuffer = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('No se pudo descargar el buffer')
  return Buffer.from(await res.arrayBuffer())
}
const formatNum = (n) => {
  n = Number(n)
  if (!n) return "0"
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return n.toString()
}

let handler = async (m, { conn, command, text, args, usedPrefix }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const head = `💜 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 👑\n\n─── 👑 ${command.toUpperCase()} ───\nFecha: ${fecha}\n\n`
  const footer = `\n\n─── 👑 CONTACTO ───\nNúmero: +51 916 441 521`
  command = command.toLowerCase()

  if (!text && ['play','igdl','ig','instagram','igreel','tiktok','tt','ttmp3','fb','facebook','apk','apksearch','apkdl'].includes(command)) {
    if (command === 'play') return conn.reply(m.chat, head + `💜 Ejemplo:\n👑 .play diles - bad bunny` + footer, m)
    if (['igdl','ig','instagram','igreel'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix+command} https://www.instagram.com/reel/xxx/` + footer, m)
    if (['tiktok','tt'].includes(command)) return conn.reply(m.chat, head + `💜 Descarga videos de TikTok sin marca\n👑 Uso: .tiktok <link>` + footer, m)
    if (command === 'ttmp3') return conn.reply(m.chat, head + `💜 Uso: .ttmp3 <link de tiktok>` + footer, m)
    if (['fb','facebook'].includes(command)) return conn.reply(m.chat, head + `💜 Uso: .fb <link de facebook>` + footer, m)
    if (['apk','apksearch','apkdl'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} WhatsApp` + footer, m)
  }

  try {
    await react(conn, m, '💜')

    if (command === 'play') {
      let link = text, info = null
      if (!/^https?:\/\//.test(text)) {
        const s = await yts(text)
        if (!s.videos.length) throw new Error('No se encontró nada')
        info = s.videos[0]
        link = info.url
      }
      let thumb = info?.thumbnail || info?.image || `https://i.ytimg.com/vi/${link.split('v=')[1]?.split('&')[0] || ''}/hqdefault.jpg`
      try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando audio...\n👑 Título: ${info?.title || 'Cargando...'}` + footer }, { quoted: m }) } catch {}
      const j = await fetch(`https://api-faa.my.id/faa/ytmp3?url=${encodeURIComponent(link)}`).then(r => r.json())
      if (!j.status || !j.result) throw new Error('API caída')
      const buffer = Buffer.from((await axios.get(j.result.mp3, { responseType: 'arraybuffer' })).data)
      const size = (buffer.length / 1024 / 1024).toFixed(2)
      const title = (j.result.title || info?.title || 'egoista').replace(/[^\w\s-]/gi, '').trim()
      const caption = head + `💜 Título: ${title}\n${info ? `👑 Canal: ${info.author.name}\n💜 Duración: ${info.timestamp}\n👑 Vistas: ${info.views.toLocaleString()}\n` : ''}💜 Peso: ${size} MB\n👑 API: FAA-BOT\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    if (['igdl','ig','instagram','igreel'].includes(command)) {
      let url = text.trim()
      if (!url.includes('instagram.com')) throw new Error(`Usa: ${usedPrefix+command} https://www.instagram.com/reel/xxx/`)
      let json = null
      for (let i = 0; i < 3; i++) {
        try {
          let res = await fetch(`https://api-faa.my.id/faa/igdl?url=${encodeURIComponent(url)}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 20000 })
          json = await res.json()
          if (json?.result?.url || json?.result?.length) break
        } catch { await new Promise(r => setTimeout(r, 1500)) }
      }
      if (!json) throw new Error('API no respondió')
      let result = json.result || json.data || json
      let urls = result.url || result.urls || result.download || []
      if (!Array.isArray(urls)) urls = [urls]
      urls = urls.map(u => typeof u === 'string' ? u : u?.url).filter(v => typeof v === 'string' && v.startsWith('http'))
      if (!urls.length) throw new Error('Sin links')
      let dl = urls[0]
      let caption = head + `💜 IGDL\n👑 Likes: ${result.metadata?.like || '?'}\n💜 Caption: ${(result.metadata?.caption || '').slice(0,100) || 'Sin caption'}\n👑 Link: ${url}` + footer
      await conn.sendFile(m.chat, dl, 'ig.mp4', caption, m)
      await react(conn, m, '💜')
      return
    }

    if (['tiktok','tt'].includes(command)) {
      let url = args[0]
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const tk = await (await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, { signal: AbortSignal.timeout(20000) })).json()
      if (!tk?.data) throw new Error('No se pudo obtener el video.')
      let cover = tk.data.cover || tk.data.origin_cover || tk.data.ai_dynamic_cover
      if (cover) { try { await conn.sendMessage(m.chat, { image: { url: cover }, caption: head + `💜 Descargando TikTok...\n👑 Título: ${tk.data.title || 'Sin título'}` + footer }, { quoted: m }) } catch {} }
      let caption = head + `💜 Título: ${tk.data.title || 'Sin título'}\n👑 Autor: @${tk.data.author?.nickname || 'Desconocido'}\n💜 Likes: ${formatNum(tk.data.digg_count)}\n👑 Comentarios: ${formatNum(tk.data.comment_count)}\n💜 Link: ${url}\n\n👑 Video sin marca de agua` + footer
      await conn.sendMessage(m.chat, { video: { url: tk.data.play }, mimetype: 'video/mp4', fileName: 'tiktok.mp4', caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    if (command === 'ttmp3') {
      const res = await fetch(`${BASE}/dl/tiktokmp3?url=${encodeURIComponent(text)}&key=${APIKEY}`).then(r => r.json())
      const data = res?.data || res?.result
      let dl = data?.download || data?.dl || data?.music
      if (!dl) throw new Error('No se pudo descargar. Link mal o privado')
      const audioBuffer = await getBuffer(dl)
      let caption = head + `💜 Título: ${data?.title || 'TikTok'}\n👑 Fuente: TikTok\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { audio: audioBuffer, mimetype: 'audio/mpeg', fileName: `${data?.title || 'TikTok'}.mp3`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ FACEBOOK - API FAA ═══════════
    if (['fb','facebook'].includes(command)) {
      const apiUrl = `https://api-faa.my.id/faa/fbdownload?url=${encodeURIComponent(text.trim())}`
      const j = await fetch(apiUrl).then(r => r.json())
      if (!j.status || !j.result) throw new Error('Error API FB')
      let thumb = j.result.thumbnail
      let videoUrl = j.result.media
      if (!videoUrl) throw new Error('API no devolvió video')
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando Facebook...\n👑 Espera un momento pe` + footer }, { quoted: m }) } catch {} }
      let videoBuffer = await getBuffer(videoUrl)
      let caption = head + `💜 Video de Facebook descargado\n👑 Fuente: Facebook\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { video: videoBuffer, mimetype: 'video/mp4', fileName: 'facebook.mp4', caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    if (['apk','apksearch','apkdl'].includes(command)) {
      let r = await fetch(`${BASE}/search/apk?query=${encodeURIComponent(text)}&key=${APIKEY}`)
      let txt = await r.text()
      if (txt.startsWith('<!DOCTYPE')) throw new Error(`Sin resultados para "${text}"`)
      let j = JSON.parse(txt)
      let list = j.data || j.result || []
      if (!Array.isArray(list)) list = [list]
      list = list.flat().filter(Boolean)
      if (!list.length) throw new Error(`Sin resultados para "${text}"`)
      let v = list[0]
      let dl = v.dl || v.url
      let title = v.name || v.title || text
      let icon = v.icon || v.image || v.thumbnail
      if (icon) { try { await conn.sendMessage(m.chat, { image: { url: icon }, caption: head + `💜 Descargando APK...\n👑 APK - ${title}` + footer }, { quoted: m }) } catch {} }
      await conn.sendMessage(m.chat, { document: { url: dl }, mimetype: 'application/vnd.android.package-archive', fileName: `${title.replace(/[^a-z0-9]/gi,'_')}.apk`, caption: head + `💜 APK - ${title}\n👑 Descargando...` + footer }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

  } catch (e) {
    console.log(e)
    await react(conn, m, '💜')
    return conn.reply(m.chat, head + `💜 Error: ${e.message}\n👑 Verifica que el link sea válido` + footer, m)
  }
}

handler.help = ['play <texto>', 'ig <url>', 'tiktok <link>', 'ttmp3 <link>', 'fb <link>', 'apk <texto>']
handler.tags = ['descargas']
handler.command = /^(play|igdl|ig|instagram|igreel|tiktok|tt|ttmp3|fb|facebook|apk|apksearch|apkdl)$/i
export default handler