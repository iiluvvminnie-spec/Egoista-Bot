import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'
import moment from 'moment-timezone'
moment.locale('es')

const APIKEY = 'proyectsV2'
const BASE = 'https://api.stellarwa.xyz'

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

  if (!text && ['play','spotify','apk','apksearch','apkdl','lyrics','letra','lirica','igdl','ig','instagram','igreel','tiktok','tt','ttmp3'].includes(command)) {
    if (command === 'play') return conn.reply(m.chat, head + `💜 Ejemplo:\n👑 .play diles - bad bunny` + footer, m)
    if (command === 'spotify') return conn.reply(m.chat, head + `💜 Ejemplo:\n👑 .spotify titi me pregunto` + footer, m)
    if (['apk','apksearch','apkdl'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} WhatsApp` + footer, m)
    if (['lyrics','letra','lirica'].includes(command)) return conn.reply(m.chat, head + `💜 Ejemplo:\n👑 .lyrics titi me pregunto` + footer, m)
    if (['igdl','ig','instagram','igreel'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} https://www.instagram.com/reel/xxx/` + footer, m)
    if (['tiktok','tt'].includes(command)) return conn.reply(m.chat, head + `💜 Uso: .tiktok <link>` + footer, m)
    if (command === 'ttmp3') return conn.reply(m.chat, head + `💜 Uso: .ttmp3 <link de tiktok>` + footer, m)
  }

  try {
    await react(conn, m, '💜')

    // ═══════════ LYRICS ═══════════
    if (['lyrics','letra','lirica'].includes(command)) {
      const q = text.trim()
      const j = await fetch(`${BASE}/tools/lyrics?query=${encodeURIComponent(q)}&key=${APIKEY}`).then(r => r.json())
      console.log('LYRICS:', JSON.stringify(j).slice(0, 1500))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API Lyrics')
      let data = j.result || j.data || j
      let lyrics = data?.lyrics || data?.letra || data?.lirica || data?.text || data?.result
      if (Array.isArray(lyrics)) lyrics = lyrics[0]?.lyrics || lyrics.join('\n')
      if (typeof lyrics === 'object') lyrics = lyrics.lyrics || lyrics.text
      let title = data?.title || data?.name || q
      let artist = data?.artist || data?.author || data?.artists || ''
      if (Array.isArray(artist)) artist = artist.map(a => a.name || a).join(', ')
      let thumb = data?.thumbnail || data?.cover || data?.image || data?.artwork
      if (!lyrics) throw new Error(`Sin letra para "${q}": ` + JSON.stringify(j).slice(0, 500))

      // 🖼️ PORTADA si viene
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Letra de: ${title}\n👑 Artista: ${artist || 'Desconocido'}` + footer }, { quoted: m }) } catch {} }

      let msg = head + `💜 Título: ${title}\n${artist ? `👑 Artista: ${artist}\n` : ''}💜 Letra:\n\n${String(lyrics).slice(0, 3500)}` + footer
      // Si la letra es muy larga, la manda en 2 partes
      if (String(lyrics).length > 3500) {
        await conn.reply(m.chat, msg, m)
        await conn.reply(m.chat, String(lyrics).slice(3500, 7000) + footer, m)
      } else {
        await conn.reply(m.chat, msg, m)
      }
      await react(conn, m, '💜')
      return
    }

    // ═══════════ APK ═══════════
    if (['apk','apksearch','apkdl'].includes(command)) {
      const q = text.trim()
      const j = await fetch(`${BASE}/search/apk?query=${encodeURIComponent(q)}&key=${APIKEY}`).then(r => r.json())
      console.log('APK:', JSON.stringify(j).slice(0, 1000))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API APK')
      let list = j.result || j.data || j.results || j
      if (!Array.isArray(list)) list = [list]
      list = list.flat().filter(Boolean)
      if (!list.length) throw new Error(`Sin resultados para "${q}"`)
      let v = list[0]
      let dl = v?.download || v?.dl || v?.url || v?.link || v?.apk
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = v?.name || v?.title || v?.app || q
      let icon = v?.icon || v?.image || v?.thumbnail || v?.logo || v?.cover
      let size = v?.size || v?.filesize || ''
      let version = v?.version || v?.ver || ''
      let developer = v?.developer || v?.author || ''
      if (!dl) throw new Error('API no devolvió APK: ' + JSON.stringify(j).slice(0, 500))
      if (icon) { try { await conn.sendMessage(m.chat, { image: { url: icon }, caption: head + `💜 Descargando APK...\n👑 APK: ${title}\n${version ? `💜 Versión: ${version}\n` : ''}${size ? `👑 Tamaño: ${size}` : ''}` + footer }, { quoted: m }) } catch {} }
      let caption = head + `💜 APK: ${title}\n${developer ? `👑 Desarrollador: ${developer}\n` : ''}${version ? `💜 Versión: ${version}\n` : ''}${size ? `👑 Tamaño: ${size}\n` : ''}💜 Descargando...` + footer
      await conn.sendMessage(m.chat, { document: { url: dl }, mimetype: 'application/vnd.android.package-archive', fileName: `${String(title).replace(/[^a-z0-9]/gi,'_')}.apk`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ SPOTIFY ═══════════
    if (command === 'spotify') {
      let url = text.trim()
      if (!url.includes('spotify.com')) {
        let found = null
        try {
          const sj = await fetch(`${BASE}/search/spotify?query=${encodeURIComponent(url)}&key=${APIKEY}`).then(r => r.json())
          console.log('SPOTIFY SEARCH:', JSON.stringify(sj).slice(0, 800))
          let list = sj.result || sj.data || sj.results || sj
          if (Array.isArray(list)) list = list[0]
          found = list?.url || list?.link || list?.external_url || list?.external_urls?.spotify
        } catch (e) { console.log('Spotify search falló:', e.message) }
        if (!found) throw new Error(`No se encontró "${url}" en Spotify. Usa el link directo:\n.spotify https://open.spotify.com/track/xxx`)
        url = found
      }
      const pre = await fetch(`${BASE}/dl/spotify?url=${encodeURIComponent(url)}&key=${APIKEY}`).then(r => r.json())
      console.log('SPOTIFY:', JSON.stringify(pre).slice(0, 1000))
      if (!pre.status && !pre.result && !pre.data) throw new Error(pre.message || 'Error API Spotify')
      let data = pre.result || pre.data || pre
      let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || data?.name || text
      let artist = data?.artist || data?.artists || data?.author || ''
      if (Array.isArray(artist)) artist = artist.map(a => a.name || a).join(', ')
      let thumb = data?.thumbnail || data?.cover || data?.image || data?.album?.images?.[0]?.url || data?.artwork
      let duration = data?.duration || data?.duration_ms || ''
      if (!dl) throw new Error('API no devolvió audio: ' + JSON.stringify(pre).slice(0, 500))
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando Spotify...\n👑 Título: ${title}\n💜 Artista: ${artist || 'Desconocido'}` + footer }, { quoted: m }) } catch {} }
      const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
      const size = (buffer.length / 1024 / 1024).toFixed(2)
      let cleanTitle = String(title).replace(/[^\w\s-]/gi, '').trim() || 'spotify'
      let caption = head + `💜 Título: ${title}\n${artist ? `👑 Artista: ${artist}\n` : ''}${duration ? `💜 Duración: ${duration}\n` : ''}💜 Peso: ${size} MB\n👑 Fuente: Spotify\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${cleanTitle}.mp3`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ PLAY ═══════════
    if (command === 'play') {
      let link = text.trim(), info = null
      if (!/^https?:\/\//.test(text)) {
        const s = await yts(text)
        if (!s.videos.length) throw new Error('No se encontró nada')
        info = s.videos[0]
        link = info.url
      }
      let thumb = info?.thumbnail || info?.image
      if (!thumb) {
        let vid = link.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/)?.[1]
        thumb = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : null
      }
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando audio...\n👑 Título: ${info?.title || 'Cargando...'}` + footer }, { quoted: m }) } catch {} }
      const j = await fetch(`${BASE}/dl/ytmp3v2?url=${encodeURIComponent(link)}&key=${APIKEY}`).then(r => r.json())
      console.log('PLAY:', JSON.stringify(j).slice(0, 1000))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API Play')
      let data = j.result || j.data || j
      let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || info?.title || 'egoista'
      if (!dl) throw new Error('API no devolvió audio: ' + JSON.stringify(j).slice(0, 500))
      const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
      const size = (buffer.length / 1024 / 1024).toFixed(2)
      title = String(title).replace(/[^\w\s-]/gi, '').trim() || 'egoista'
      let caption = head + `💜 Título: ${title}\n${info ? `👑 Canal: ${info.author.name}\n💜 Duración: ${info.timestamp}\n👑 Vistas: ${info.views.toLocaleString()}\n` : ''}💜 Peso: ${size} MB\n👑 API: Stellar YTMP3V2\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ IG ═══════════
    if (['igdl','ig','instagram','igreel'].includes(command)) {
      let url = text.trim()
      if (!url.includes('instagram.com')) throw new Error(`Usa: ${usedPrefix + command} https://www.instagram.com/reel/xxx/`)
      const j = await fetch(`${BASE}/dl/instagram?url=${encodeURIComponent(url)}&key=${APIKEY}`).then(r => r.json())
      console.log('IG:', JSON.stringify(j).slice(0, 1000))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API IG')
      let data = j.result || j.data || j
      let mediaUrl = data?.download || data?.dl || data?.url || data?.video || data?.media || data?.link
      if (Array.isArray(mediaUrl)) mediaUrl = mediaUrl[0]?.url || mediaUrl[0]?.download || mediaUrl[0]
      if (typeof mediaUrl === 'object') mediaUrl = mediaUrl.url || mediaUrl.download
      if (!mediaUrl && Array.isArray(data)) mediaUrl = data[0]?.url || data[0]?.download
      let thumb = data?.thumbnail || data?.thumb || data?.cover || data?.image || data?.poster
      let title = data?.title || data?.caption || ''
      let author = data?.author?.username || data?.username || data?.owner || ''
      if (!mediaUrl) throw new Error('API no devolvió media: ' + JSON.stringify(j).slice(0, 500))
      if (thumb && thumb !== mediaUrl) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando Instagram...\n👑 Autor: ${author || 'Desconocido'}` + footer }, { quoted: m }) } catch {} }
      let isVideo = mediaUrl.includes('.mp4') || mediaUrl.includes('video')
      let caption = head + `💜 IGDL\n${author ? `👑 Autor: @${author}\n` : ''}${title ? `💜 Caption: ${String(title).slice(0, 100)}\n` : ''}👑 Link: ${url}` + footer
      await conn.sendFile(m.chat, mediaUrl, isVideo ? 'ig.mp4' : 'ig.jpg', caption, m)
      await react(conn, m, '💜')
      return
    }

    // ═══════════ TIKTOK ═══════════
    if (['tiktok','tt'].includes(command)) {
      let url = (args[0] || text).trim()
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const j = await fetch(`${BASE}/dl/tiktok?url=${encodeURIComponent(url)}&key=${APIKEY}`).then(r => r.json())
      console.log('TIKTOK:', JSON.stringify(j).slice(0, 1000))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API TikTok')
      let data = j.result || j.data || j
      let videoUrl = data?.download || data?.dl || data?.url || data?.video || data?.play || data?.media || data?.no_watermark || data?.wm || data?.hdplay
      if (Array.isArray(videoUrl)) videoUrl = videoUrl[0]?.url || videoUrl[0]
      if (typeof videoUrl === 'object') videoUrl = videoUrl.url || videoUrl.download
      let thumb = data?.thumbnail || data?.thumb || data?.cover || data?.image || data?.poster || data?.origin_cover
      let title = data?.title || data?.desc || data?.caption || 'Sin título'
      let author = data?.author?.nickname || data?.author?.username || data?.author || data?.nickname || 'Desconocido'
      let likes = data?.digg_count || data?.likes || data?.like || 0
      let comments = data?.comment_count || data?.comments || 0
      if (!videoUrl) throw new Error('API no devolvió video: ' + JSON.stringify(j).slice(0, 500))
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando TikTok...\n👑 Título: ${title}` + footer }, { quoted: m }) } catch {} }
      let caption = head + `💜 Título: ${title}\n👑 Autor: @${author}\n💜 Likes: ${formatNum(likes)}\n👑 Comentarios: ${formatNum(comments)}\n💜 Link: ${url}\n\n👑 Video sin marca de agua` + footer
      await conn.sendMessage(m.chat, { video: { url: videoUrl }, mimetype: 'video/mp4', fileName: 'tiktok.mp4', caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ TTMP3 ═══════════
    if (command === 'ttmp3') {
      let url = (args[0] || text).trim()
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const j = await fetch(`${BASE}/dl/tiktokmp3?url=${encodeURIComponent(url)}&key=${APIKEY}`).then(r => r.json())
      console.log('TTMP3:', JSON.stringify(j).slice(0, 1000))
      if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API TTMP3')
      let data = j.result || j.data || j
      let dl = data?.download || data?.dl || data?.music || data?.audio || data?.url || data?.media || data?.mp3
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || data?.desc || 'TikTok'
      let thumb = data?.thumbnail || data?.cover || data?.image
      if (!dl) throw new Error('API no devolvió audio: ' + JSON.stringify(j).slice(0, 500))
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando TTMP3...\n👑 Título: ${title}` + footer }, { quoted: m }) } catch {} }
      const audioBuffer = await getBuffer(dl)
      let caption = head + `💜 Título: ${title}\n👑 Fuente: TikTok\n💜 Estado: Listo` + footer
      await conn.sendMessage(m.chat, { audio: audioBuffer, mimetype: 'audio/mpeg', fileName: `${String(title).replace(/[^\w\s-]/gi,'').trim() || 'TikTok'}.mp3`, caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

  } catch (e) {
    console.log(e)
    await react(conn, m, '💜')
    return conn.reply(m.chat, head + `💜 Error: ${e.message}` + footer, m)
  }
}

handler.help = ['play <texto>', 'spotify <texto>', 'ig <url>', 'tiktok <link>', 'ttmp3 <link>', 'apk <texto>', 'lyrics <texto>']
handler.tags = ['descargas']
handler.command = /^(play|spotify|apk|apksearch|apkdl|lyrics|letra|lirica|igdl|ig|instagram|igreel|tiktok|tt|ttmp3)$/i
export default handler