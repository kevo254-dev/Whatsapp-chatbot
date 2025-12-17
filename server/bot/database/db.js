import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class DatabaseService {
    constructor(dbPath) {
        this.dbPath = dbPath;
        this.db = null;
        this.SQL = null;
    }

    /**
     * Initialize database connection and create tables
     */
    async initialize() {
        try {
            // Ensure directory exists
            const dir = path.dirname(this.dbPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // Initialize SQL.js
            this.SQL = await initSqlJs();

            // Load existing database or create new one
            if (fs.existsSync(this.dbPath)) {
                const buffer = fs.readFileSync(this.dbPath);
                this.db = new this.SQL.Database(buffer);
            } else {
                this.db = new this.SQL.Database();
            }

            // Load and execute schema
            const schemaPath = path.join(__dirname, 'schema.sql');
            const schema = fs.readFileSync(schemaPath, 'utf-8');

            this.db.exec(schema);

            // Save to disk
            this.save();

            console.log('✅ Database initialized successfully');
            return true;
        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            throw error;
        }
    }

    /**
     * Save database to disk
     */
    save() {
        if (this.db) {
            const data = this.db.export();
            const buffer = Buffer.from(data);
            fs.writeFileSync(this.dbPath, buffer);
        }
    }

    /**
     * Get database instance
     */
    getDb() {
        if (!this.db) {
            throw new Error('Database not initialized. Call initialize() first.');
        }
        return this.db;
    }

    /**
     * Execute a query and return results
     */
    prepare(sql) {
        const db = this.getDb();

        return {
            run: (...params) => {
                db.run(sql, params);
                this.save();
                return { lastInsertRowid: this.getLastInsertRowId(), changes: db.getRowsModified() };
            },
            get: (...params) => {
                const stmt = db.prepare(sql);
                stmt.bind(params);
                if (stmt.step()) {
                    const row = stmt.getAsObject();
                    stmt.free();
                    return row;
                }
                stmt.free();
                return null;
            },
            all: (...params) => {
                const stmt = db.prepare(sql);
                stmt.bind(params);
                const rows = [];
                while (stmt.step()) {
                    rows.push(stmt.getAsObject());
                }
                stmt.free();
                return rows;
            }
        };
    }

    /**
     * Get last insert row ID
     */
    getLastInsertRowId() {
        const result = this.db.exec('SELECT last_insert_rowid() as id');
        return result[0]?.values[0]?.[0] || 0;
    }

    /**
     * Close database connection
     */
    close() {
        if (this.db) {
            this.save();
            this.db.close();
            console.log('Database connection closed');
        }
    }
}

// Singleton instance
let dbInstance = null;

export async function initDatabase(dbPath) {
    if (!dbInstance) {
        dbInstance = new DatabaseService(dbPath);
        await dbInstance.initialize();
    }
    return dbInstance;
}

export function getDatabase() {
    if (!dbInstance) {
        throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return dbInstance;
}

export function closeDatabase() {
    if (dbInstance) {
        dbInstance.close();
        dbInstance = null;
    }
}
