import crash from './crashtext.cjs'

const { crashtext } = crash

let handler = async (m, { conn }) => {
    await conn.sendMessage(m.chat, {
        text: crashtext
    }, { quoted: m })
}

handler.command = ['testcrash']

export default handler