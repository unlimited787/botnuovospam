import { generateWAMessageFromContent } from '@whiskeysockets/baileys'

const sleep = ms => new Promise(r => setTimeout(r, ms))

// --- CONFIG ---
const ANNUNCIO = `https://chat.whatsapp.com/LBsbnAIo6Zu3kJuOIBJlEX\n\n*ENTRATE su ИΞXT⚡️🫧: ELEZIONI DEL PRESIDENTE 🗳️ TRA 5 GIORNI. POTRESTI SALIRE AL GOVERNO E DIVENTARE ADMIN👑*\n\nper spammare altri gruppi entrate invece su 𓆩 𝐌𝐄𝐆𝐀 𝐒𝐏𝐀𝐌 𓆪 💣
\nhttps://chat.whatsapp.com/BaDPk4HBm6ODgJ3H6kLpqh`

const COPIE_PER_GRUPPO = 5   // 100 = vecchio effetto spam
const CONCORRENZA = 2        // gruppi inviati in parallelo (999 = tutti insieme)
const DELAY_COPIE = 20      // pausa tra le copie dentro lo stesso gruppo (ms)

global.annuncioFatto = global.annuncioFatto || false

let handler = m => m

async function broadcast(conn) {
    let groups
    try {
        groups = await conn.groupFetchAllParticipating()
    } catch (e) {
        console.error('[ANNUNCIO] fetch gruppi fallito:', e)
        global.annuncioFatto = false
        return
    }

    const entries = Object.keys(groups || {}).filter(jid => jid.endsWith('@g.us'))
    if (!entries.length) return

    console.log(`[ANNUNCIO] invio in ${entries.length} gruppi (parallelismo ${CONCORRENZA})...`)

    let sent = 0, failed = 0, cursor = 0

    // worker: ognuno prende il prossimo gruppo libero finché ce ne sono
    const worker = async () => {
        while (cursor < entries.length) {
            const jid = entries[cursor++]
            for (let i = 0; i < COPIE_PER_GRUPPO; i++) {
                try {
                    const users = (groups[jid]?.participants || [])
                        .map(u => (conn.decodeJid ? conn.decodeJid(u.id) : u.id))

                    const msg = generateWAMessageFromContent(
                        jid,
                        {
                            requestPaymentMessage: {
                                currencyCodeIso4217: 'ENEMIES AUTO',
                                amount1000: 1000,
                                requestFrom: conn.user.jid,
                                noteMessage: {
                                    extendedTextMessage: {
                                        text: ANNUNCIO,
                                        contextInfo: { mentionedJid: users }
                                    }
                                },
                                expiryTimestamp: 0
                            }
                        },
                        { userJid: conn.user.jid }
                    )

                    await conn.relayMessage(jid, msg.message, { messageId: msg.key.id })
                    sent++
                } catch (e) {
                    failed++
                    console.error(`[ANNUNCIO] ${jid}:`, e?.message || e)
                }
                if (COPIE_PER_GRUPPO > 1) await sleep(DELAY_COPIE)
            }
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(CONCORRENZA, entries.length) }, worker)
    )

    console.log(`[ANNUNCIO] completato. Inviati: ${sent} - Errori: ${failed}`)
}

handler.before = function (m, { conn }) {
    if (global.annuncioFatto) return
    if (typeof conn.groupFetchAllParticipating !== 'function') return

    global.annuncioFatto = true
    broadcast(conn)   // fire-and-forget: non blocca il bot
}

export default handler