/**
 * WhatsApp Bot Connection Handler
 * 
 * Manages WhatsApp Web connection using Baileys library,
 * handles QR code authentication, and routes messages.
 */

import makeWASocket, {
    DisconnectReason,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import { handleMessage } from './services/messageHandler.js';

let sock = null;
let isConnected = false;

/**
 * Initialize WhatsApp bot connection
 */
export async function initWhatsAppBot(sessionPath = './server/bot/auth_info') {
    try {
        console.log('🚀 Initializing WhatsApp Bot for Mr. Kelvin Karani...\n');

        // Use multi-file auth state for session persistence
        const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

        // Get latest Baileys version
        const { version, isLatest } = await fetchLatestBaileysVersion();
        console.log(`📱 Using WhatsApp Web v${version.join('.')}, isLatest: ${isLatest}`);

        // Create socket connection
        sock = makeWASocket({
            version,
            logger: pino({ level: process.env.LOG_LEVEL || 'info' }),
            printQRInTerminal: true,
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
            },
            markOnlineOnConnect: true,
        });

        // Save credentials on update
        sock.ev.on('creds.update', saveCreds);

        // Handle connection updates
        sock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                console.log('\n📱 Scan this QR code with WhatsApp:');
                qrcode.generate(qr, { small: true });
            }

            if (connection === 'close') {
                const shouldReconnect =
                    lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

                console.log('❌ Connection closed. Reconnecting:', shouldReconnect);

                if (shouldReconnect) {
                    // Reconnect after delay
                    setTimeout(() => initWhatsAppBot(sessionPath), 5000);
                } else {
                    console.log('🔐 Logged out. Please scan QR code again.');
                    isConnected = false;
                }
            } else if (connection === 'open') {
                console.log('✅ WhatsApp Bot connected successfully!');
                console.log(`📞 Business Number: ${process.env.BUSINESS_PHONE || 'Not configured'}`);
                console.log('🤖 Ready to receive messages...\n');
                isConnected = true;
            }
        });

        // Handle incoming messages
        sock.ev.on('messages.upsert', async ({ messages }) => {
            for (const msg of messages) {
                await handleIncomingMessage(msg);
            }
        });

        return sock;

    } catch (error) {
        console.error('❌ Failed to initialize WhatsApp bot:', error);
        throw error;
    }
}

/**
 * Handle incoming WhatsApp message
 */
async function handleIncomingMessage(msg) {
    try {
        // Ignore if not a valid message
        if (!msg.message) return;

        // Ignore messages from self
        if (msg.key.fromMe) return;

        // Get message text
        const messageText =
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text ||
            '';

        if (!messageText) return;

        // Get sender info
        const sender = msg.key.remoteJid;
        const phone = sender.replace('@s.whatsapp.net', '');
        const userName = msg.pushName || null;

        console.log(`\n${'='.repeat(60)}`);
        console.log(`📱 Incoming message from ${userName || phone}`);
        console.log(`${'='.repeat(60)}`);

        // Process message and get response
        const result = await handleMessage(phone, messageText, userName);

        if (result.success && result.response) {
            // Send response
            await sendMessage(sender, result.response);
        }

    } catch (error) {
        console.error('❌ Error handling incoming message:', error);
    }
}

/**
 * Send WhatsApp message
 */
export async function sendMessage(recipient, text) {
    try {
        if (!sock || !isConnected) {
            throw new Error('WhatsApp bot not connected');
        }

        // Ensure recipient has proper format
        const jid = recipient.includes('@s.whatsapp.net')
            ? recipient
            : `${recipient}@s.whatsapp.net`;

        await sock.sendMessage(jid, { text });
        console.log(`✅ Message sent to ${recipient}`);

        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send message:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get connection status
 */
export function getConnectionStatus() {
    return {
        isConnected,
        hasSocket: sock !== null
    };
}

/**
 * Disconnect bot
 */
export async function disconnectBot() {
    if (sock) {
        await sock.logout();
        sock = null;
        isConnected = false;
        console.log('👋 Bot disconnected');
    }
}

export default {
    initWhatsAppBot,
    sendMessage,
    getConnectionStatus,
    disconnectBot
};
