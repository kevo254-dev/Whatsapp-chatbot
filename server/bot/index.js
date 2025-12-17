/**
 * Mr. Kelvin Karani's WhatsApp Business Assistant
 * 
 * Main entry point for the WhatsApp bot application.
 */

import dotenv from 'dotenv';
import { initDatabase, closeDatabase } from './database/db.js';
import { initWhatsAppBot, disconnectBot } from './whatsapp.js';
import { getPendingEscalations } from './services/escalationService.js';
import { getAllLeads } from './services/leadService.js';

// Load environment variables
dotenv.config({ path: '.env.bot' });

/**
 * Initialize and start the bot
 */
async function startBot() {
    console.clear();
    console.log('━'.repeat(60));
    console.log('   WhatsApp Business Assistant for Mr. Kelvin Karani');
    console.log('━'.repeat(60));
    console.log('');

    try {
        // Initialize database
        console.log('📊 Initializing database...');
        const dbPath = process.env.DATABASE_PATH || './server/bot/data/leads.db';
        initDatabase(dbPath);

        // Show current stats
        displayStats();

        // Initialize WhatsApp bot
        console.log('\n🔌 Connecting to WhatsApp...');
        const sessionPath = process.env.SESSION_PATH || './server/bot/auth_info';
        await initWhatsAppBot(sessionPath);

        console.log('\n✨ Bot is now running!');
        console.log('💡 Press Ctrl+C to stop\n');

    } catch (error) {
        console.error('❌ Failed to start bot:', error);
        process.exit(1);
    }
}

/**
 * Display current statistics
 */
function displayStats() {
    try {
        const allLeads = getAllLeads();
        const newLeads = getAllLeads('New');
        const qualifiedLeads = getAllLeads('Qualified');
        const escalatedLeads = getAllLeads('Escalated');
        const pendingEscalations = getPendingEscalations();

        console.log('\n📈 Current Statistics:');
        console.log(`   Total Leads: ${allLeads.length}`);
        console.log(`   New: ${newLeads.length} | Qualified: ${qualifiedLeads.length} | Escalated: ${escalatedLeads.length}`);
        console.log(`   Pending Escalations: ${pendingEscalations.length}`);

        if (pendingEscalations.length > 0) {
            console.log('\n🚨 Pending Escalations:');
            pendingEscalations.slice(0, 3).forEach(esc => {
                console.log(`   - ${esc.phone}: ${esc.reason}`);
            });
        }
    } catch (error) {
        console.log('   (Stats unavailable - database initializing)');
    }
}

/**
 * Graceful shutdown
 */
async function shutdown() {
    console.log('\n\n🛑 Shutting down bot...');

    try {
        await disconnectBot();
        closeDatabase();
        console.log('✅ Shutdown complete');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
}

// Handle shutdown signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Handle uncaught errors
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught exception:', error);
    shutdown();
});

process.on('unhandledRejection', (error) => {
    console.error('❌ Unhandled rejection:', error);
    shutdown();
});

// Start the bot
startBot();
