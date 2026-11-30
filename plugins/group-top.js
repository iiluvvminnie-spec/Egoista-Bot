import moment from 'moment-timezone'
moment.locale('es')

let user = a => '@' + a.split('@')[0]
const pickRandom = (l) => l[Math.floor(Math.random()*l.length)]

let handler = async (m, { groupMetadata, command, conn, text }) => {
    const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
    const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
    const head = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱\n\n꒰꒱ ${fecha}\n`
    const foot = `\n\n─── ꒰👑꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ───\n꒰💜꒱ Número: +51 916 441 521`

    if (!groupMetadata) return m.reply(head+`\n─── ꒰👑꒱ ERROR ───\n\n꒰💜꒱ Solo en grupos`+foot, m)
    if (!text) { 
        await react('💜'); 
        return m.reply(head+`\n─── ꒰👑꒱ USO ───\n\n꒰💜꒱ Usa: *.top <motivo>*\n꒰👑꒱ Ej: *.top Más lindas*`+foot, m) 
    }

    let ps = groupMetadata.participants.map(v=>v.id)
    if (ps.length < 2) { 
        await react('💜'); 
        return m.reply(head+`\n─── ꒰👑꒱ ERROR ───\n\n꒰💜꒱ Mínimo 2 usuarios`+foot, m) 
    }

    let titulo = text.slice(0, 20).toUpperCase()
    // Mezcla y repite si hay menos de 10 para siempre completar el TOP 10
    let mezclados = [...ps].sort(() => Math.random() - 0.5)
    let picks = []
    while (picks.length < 10) {
        for (let p of mezclados) {
            if (picks.length >= 10) break
            picks.push(p)
        }
        // Re-mezcla para que la repetición no salga en el mismo orden
        mezclados = [...ps].sort(() => Math.random() - 0.5)
    }

    let x = pickRandom(['💜','👑'])

    let top = `꒰💜꒱ 𝗘𝗚𝗢𝗜́𝗦𝗧𝗔 𝗕𝗢𝗧 ꒰👑꒱

─── ꒰👑꒱ TOP 10 ${titulo} ───
꒰꒱ ${fecha}

` + picks.map((p,i)=>`꒰${x}꒱ *${i+1}.* ${user(p)}`).join('\n') + `

─── ꒰👑꒱ ALEATORIO ───
꒰💜꒱ Aleatorio del sistema` + foot

    await react(x)
    return m.reply(top, null, { mentions: picks })
}

handler.help = ['top <texto>']
handler.tags = ['fun']
handler.command = /^(top)$/i
handler.group = true
export default handler