import { addExif, sticker } from '../lib/sticker.js'
import axios from 'axios'
import moment from 'moment-timezone'
moment.locale('es')

const api = { url: 'https://api.stellarwa.xyz', key: 'proyectsV2' }

let handler = async (m, { conn, text, usedPrefix, command, args }) => {
    const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
    const head = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱\n\n꒰꒱ ${fecha}\n`
    const footer = `\n\n─── ꒰👑꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ───\n꒰💜꒱ Número: +51 916 441 521`
    const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
    const error = (msg, title = 'ERROR') => conn.sendMessage(m.chat, { text: head + `\n─── ꒰💜꒱ ${title} ───\n\n꒰👑꒱ ${msg}` + footer }, { quoted: m })
    const uso = (msg) => conn.sendMessage(m.chat, { text: head + `\n─── ꒰💜꒱ USO ───\n\n꒰👑꒱ ${msg}` + footer }, { quoted: m })

    if (['wm','take','robar'].includes(command)) {
        if (!m.quoted || !/webp/.test(m.quoted.mimetype||'')) { await react('💜'); return uso('Responde a un *sticker*') }
        let [packname,...author] = text.split('|')
        author = (author||[]).join('|')
        // Marca por defecto EGOÍSTA BOT
        packname = (packname || '').trim() || 'EGOÍSTA BOT'
        author = (author || '').trim() || '+51 916 441 521'
        try {
            await react('💜')
            let img = await m.quoted.download()
            let stiker = await addExif(img, packname, author)
            await conn.sendFile(m.chat, stiker, 'sticker.webp', '', m)
            await react('💜')
        } catch { await react('💜'); error('Error al cambiar marca') }
        return
    }

    if (['s','sticker','stiker'].includes(command)) {
        let q = m.quoted ? m.quoted : m
        let mime = (q.msg||q).mimetype || q.mediaType || ''
        if (!/webp|image|video|gif/.test(mime)) { await react('💜'); return uso('Responde a una *imagen, video o gif*') }
        // Si es video muy largo, avisar y no convertir
        let duration = q.msg?.seconds || q.seconds || q.msg?.duration || 0
        if (/video/.test(mime) && duration > 10) { await react('💜'); return error('Video muy largo, máximo 10 segundos') }
        try {
            await react('💜')
            let img = await q.download()
            let stiker = await sticker(img, false, '', '')
            await conn.sendFile(m.chat, stiker, 'sticker.webp', '', m)
            await react('💜')
        } catch { await react('💜'); error('Error al crear sticker') }
        return
    }

    if (['qc','quotly'].includes(command)) {
        let txt = args.join(" ").split("/").pop().trim() || m.quoted?.text || ""
        if (!txt) { await react('💜'); return uso(`Uso: *${usedPrefix}qc Hola*`) }
        // Cortar automático a 30 caracteres en vez de dar error
        if (txt.length > 30) txt = txt.slice(0, 30)
        try {
            await react('💜')
            let authorName = await conn.getName(m.sender).catch(()=> "Anónimo")
            let pp = await conn.profilePictureUrl(m.sender, 'image').catch(_ => 'https://telegra.ph/file/320b066dc81928b782c7b.png')
            const obj = { type:"quote", format:"png", backgroundColor:"#2a0a1a", width:512, height:768, scale:2,
              messages:[{ entities:[], avatar:true, from:{id:1,name:authorName,photo:{url:pp}}, text:txt, replyMessage:{}}] }
            const json = await axios.post('https://btzqc.betabotz.eu.org/generate', obj, { headers:{'Content-Type':'application/json'} })
            const buffer = Buffer.from(json.data.result.image, 'base64')
            let stiker = await sticker(buffer, false, '', '')
            await conn.sendFile(m.chat, stiker, 'quotly.webp', '', m)
            await react('💜')
        } catch { await react('💜'); error('Error al generar') }
        return
    }

    if (['emojimix','mix'].includes(command)) {
        let [emoji1, emoji2] = text.split(/[&+\s]+/)
        if (!emoji1 || !emoji2) { await react('💜'); return uso(`Uso: *${usedPrefix}emojimix* 💜+👑`) }
        try {
            await react('💜')
            let url = `${api.url}/tools/emojimix?emoji1=${encodeURIComponent(emoji1)}&emoji2=${encodeURIComponent(emoji2)}&key=${api.key}`
            await conn.sendMessage(m.chat, { sticker:{url} }, { quoted:m })
            await react('💜')
        } catch(e){ await react('💜'); error('Error al generar emojimix') }
    }
}

handler.help = ['wm', 's', 'qc <texto>', 'emojimix <emoji1>+<emoji2>']
handler.tags = ['sticker']
handler.command = /^(wm|take|robar|s|sticker|stiker|qc|quotly|emojimix|mix)$/i
export default handler