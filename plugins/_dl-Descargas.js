import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'
import ytsearch from 'yt-search'
import fs from 'fs'
import path from 'path'
import { tmpdir } from 'os'
import { execSync } from 'child_process'
import moment from 'moment-timezone'
moment.locale('es')

const APIKEY = 'proyectsV2'
const BASE = 'https://api.stellarwa.xyz'
const ownerNum = '51916441521'
let ttCache = new Map()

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

  // ─── AYUDA GENERAL ───
  if (!text && ['play','igdl','ig','instagram','igreel','tiktok','tt','ttmp3','fb','facebook','pinterest','pin','pinterestsearch','pinvid','pinterestvideo','pinterestvid','ttsearch','tiktoksearch','ttss','apk','apksearch','apkdl'].includes(command)) {
    if (['play'].includes(command)) return conn.reply(m.chat, head + `💜 Ejemplo:\n👑 .play diles - bad bunny` + footer, m)
    if (['igdl','ig','instagram','igreel'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix+command} https://www.instagram.com/reel/xxx/` + footer, m)
    if (['tiktok','tt'].includes(command)) return conn.reply(m.chat, head + `💜 Descarga videos de TikTok sin marca\n👑 Uso: .tiktok <link>\n\n💜 Ejemplo:\n👑 https://vm.tiktok.com/xxx/` + footer, m)
    if (['ttmp3'].includes(command)) return conn.reply(m.chat, head + `💜 Uso: .ttmp3 <link de tiktok>` + footer, m)
    if (['fb','facebook'].includes(command)) return conn.reply(m.chat, head + `💜 Uso: .fb <link de facebook>` + footer, m)
    if (['pinterest','pin','pinterestsearch'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} Goku Black` + footer, m)
    if (['pinvid','pinterestvideo','pinterestvid'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} Goku Black` + footer, m)
    if (['ttsearch','tiktoksearch','ttss'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} Goku Black` + footer, m)
    if (['apk','apksearch','apkdl'].includes(command)) return conn.reply(m.chat, head + `💜 Usa: ${usedPrefix + command} WhatsApp` + footer, m)
  }

  try {
    await react(conn, m, '💜')

    // ═══════════ .PLAY (SOLO AUDIO) ═══════════
    if (command === 'play') {
      let link = text, info = null
      if (!/^https?:\/\//.test(text)) {
        const s = await yts(text)
        if (!s.videos.length) throw new Error('No se encontró nada')
        info = s.videos[0]
        link = info.url
      }
      // 🖼️ PORTADA ANTES DE DESCARGAR
      let thumb = info?.thumbnail || info?.image || `https://i.ytimg.com/vi/${link.split('v=')[1]?.split('&')[0] || ''}/hqdefault.jpg`
      try {
        await conn.sendMessage(m.chat, { image: { url: thumb }, caption: head + `💜 Descargando audio...\n👑 Título: ${info?.title || 'Cargando...'}\n💜 Espera un momento pe` + footer }, { quoted: m })
      } catch {}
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

    // ═══════════ IGDL ═══════════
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

    // ═══════════ TIKTOK VIDEO ═══════════
    if (['tiktok','tt'].includes(command)) {
      let url = args[0]
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const tk = await (await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, { signal: AbortSignal.timeout(20000) })).json()
      if (!tk?.data) throw new Error('No se pudo obtener el video.')
      // 🖼️ PORTADA
      let cover = tk.data.cover || tk.data.origin_cover || tk.data.ai_dynamic_cover
      if (cover) {
        try { await conn.sendMessage(m.chat, { image: { url: cover }, caption: head + `💜 Descargando TikTok...\n👑 Título: ${tk.data.title || 'Sin título'}\n💜 Autor: @${tk.data.author?.nickname || 'Desconocido'}` + footer }, { quoted: m }) } catch {}
      }
      let caption = head + `💜 Título: ${tk.data.title || 'Sin título'}\n👑 Autor: @${tk.data.author?.nickname || 'Desconocido'}\n💜 Likes: ${formatNum(tk.data.digg_count)}\n👑 Comentarios: ${formatNum(tk.data.comment_count)}\n💜 Link: ${url}\n\n👑 Video sin marca de agua` + footer
      await conn.sendMessage(m.chat, { video: { url: tk.data.play }, mimetype: 'video/mp4', fileName: 'tiktok.mp4', caption }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ TTMP3 ═══════════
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

    // ═══════════ FACEBOOK ═══════════
    if (['fb','facebook'].includes(command)) {
      const res = await fetch(`${BASE}/dl/facebook?url=${encodeURIComponent(text)}&key=${APIKEY}`)
      let videoBuffer
      const ct = res.headers.get('content-type')
      if (ct?.includes('application/json')) {
        const data = await res.json()
        if (!data.status) throw new Error(data.message || 'Error API')
        videoBuffer = await getBuffer(data.result.url)
      } else videoBuffer = Buffer.from(await res.arrayBuffer())
      await conn.sendMessage(m.chat, { video: videoBuffer, caption: head + `💜 Video descargado correctamente\n👑 Disfrútalo\n💜 Egoísta lo aprueba` + footer }, { quoted: m })
      await react(conn, m, '💜')
      return
    }

    // ═══════════ SEARCH: PINTEREST / PINVID / TTSEARCH / APK ═══════════
    let type = ''
    if (['ttsearch','tiktoksearch','ttss'].includes(command)) type = 'tiktok'
    if (['pinterest','pin','pinterestsearch'].includes(command)) type = 'pinterest'
    if (['pinvid','pinterestvideo','pinterestvid'].includes(command)) type = 'pinterestvideo'
    if (['apk','apksearch','apkdl'].includes(command)) type = 'apk'

    if (type) {
      let r = await fetch(`${BASE}/search/${type}?query=${encodeURIComponent(text)}&key=${APIKEY}`)
      let txt = await r.text()
      if (txt.startsWith('<!DOCTYPE')) throw new Error(`Sin resultados para "${text}"`)
      let j = JSON.parse(txt)
      let list = j.data || j.result || j.pins || j.videos || []
      if (!Array.isArray(list)) list = [list]
      list = list.flat().filter(Boolean)
      if (!list.length) throw new Error(`Sin resultados para "${text}"`)

      if (type === 'pinterestvideo') {
        let vids = []
        for (let o of list) {
          if (o.dl?.includes('.mp4')) vids.push(o)
          else { let str = JSON.stringify(o); let matches = str.match(/https:\/\/v1\.pinimg[^\"]+\.mp4/g); if (matches) matches.forEach(u => vids.push({ dl: u, title: text })) }
        }
        if (!vids.length) throw new Error('No hay mp4')
        let v = vids[Math.floor(Math.random() * vids.length)]
        // 🖼️ PORTADA = primer frame no, usamos thumbnail si hay
        let buf = Buffer.from(await (await fetch(v.dl, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.pinterest.com/' } })).arrayBuffer())
        let inF = path.join(tmpdir(), `in_${Date.now()}.mp4`)
        let outF = path.join(tmpdir(), `out_${Date.now()}.mp4`)
        fs.writeFileSync(inF, buf)
        try { execSync(`ffmpeg -y -i "${inF}" -c copy -movflags +faststart "${outF}"`) } catch { fs.copyFileSync(inF, outF) }
        await conn.sendFile(m.chat, outF, 'pinvid.mp4', head + `💜 PINVID - ${text}` + footer, m, false, { mimetype: 'video/mp4' })
        try { fs.unlinkSync(inF); fs.unlinkSync(outF) } catch {}
        await react(conn, m, '💜')
        return
      }

      if (type === 'pinterest') {
        let imgs = []
        for (let o of list) {
          let u = o.dl || o.url || o.image || o.img || o.imageUrl || o.src || o.thumbnail || ''
          if (typeof u === 'string' && u.startsWith('http') && !u.includes('.mp4')) imgs.push(u)
          let str = JSON.stringify(o); let mm = str.match(/https:\/\/i\.pinimg[^\"]+\.(jpg|jpeg|png|webp)/g); if (mm) imgs.push(...mm)
        }
        imgs = [...new Set(imgs)].sort(() => 0.5 - Math.random())
        if (!imgs.length) throw new Error('No hay imágenes')
        await conn.sendFile(m.chat, imgs[0], 'pin.jpg', head + `💜 PINTEREST - ${text}\n👑 Resultado para ${text}` + footer, m)
        await react(conn, m, '💜')
        return
      }

      if (type === 'tiktok') {
        let cache = ttCache.get(m.chat) || []
        let disp = list.filter(v => { let u = v.dl || v.play || v.hdplay || v.video || v.url; return u && !cache.includes(u) })
        if (!disp.length) { disp = list; cache = [] }
        let v = disp[Math.floor(Math.random() * disp.length)]
        let url = v.dl || v.play || v.hdplay || v.video || v.url
        cache.push(url); if (cache.length > 20) cache.shift()
        ttCache.set(m.chat, cache)
        // 🖼️ PORTADA TTSEARCH
        let cover = v.cover || v.thumbnail || v.image
        if (cover) { try { await conn.sendMessage(m.chat, { image: { url: cover }, caption: head + `💜 Descargando TTSEARCH...\n👑 Búsqueda: ${text}` + footer }, { quoted: m }) } catch {} }
        await conn.sendFile(m.chat, url, 'tt.mp4', head + `💜 TTSEARCH - ${text}` + footer, m)
        await react(conn, m, '💜')
        return
      }

      if (type === 'apk') {
        let v = list[0]
        let dl = v.dl || v.url
        let title = v.name || v.title || text
        // 🖼️ PORTADA APK (icono)
        let icon = v.icon || v.image || v.thumbnail
        if (icon) { try { await conn.sendMessage(m.chat, { image: { url: icon }, caption: head + `💜 Descargando APK...\n👑 APK - ${title}` + footer }, { quoted: m }) } catch {} }
        await conn.sendMessage(m.chat, { document: { url: dl }, mimetype: 'application/vnd.android.package-archive', fileName: `${title.replace(/[^a-z0-9]/gi,'_')}.apk`, caption: head + `💜 APK - ${title}\n👑 Descargando...` + footer }, { quoted: m })
        await react(conn, m, '💜')
        return
      }
    }

  } catch (e) {
    console.log(e)
    await react(conn, m, '💜')
    return conn.reply(m.chat, head + `💜 Error: ${e.message}\n👑 Verifica que el link sea válido` + footer, m)
  }
}

handler.help = ['play <texto>', 'ig <url>', 'tiktok <link>', 'ttmp3 <link>', 'fb <link>', 'pinterest <texto>', 'pinvid <texto>', 'ttsearch <texto>', 'apk <texto>']
handler.tags = ['descargas']
handler.command = /^(play|igdl|ig|instagram|igreel|tiktok|tt|ttmp3|fb|facebook|pinterest|pin|pinterestsearch|pinvid|pinterestvideo|pinterestvid|ttsearch|tiktoksearch|ttss|apk|apksearch|apkdl)$/i
export default handler