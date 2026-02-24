/**
 * Migration Runner for Spec Groups and Group Types
 * Run with: node runMigrations.js
 * 
 * This script will:
 * 1. Create spec_group_types table if it doesn't exist
 * 2. Migrate existing spec_groups data to use group_type_id
 * 3. Apply foreign key constraints
 */

const sequelize = require('./config/database');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  try {
    console.log('🔄 Starting migrations...');

    // Read the migration file
    const migrationPath = path.join(__dirname, 'migrations', 'fix_group_type_id_migration.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Split by semicolon and filter empty statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--'));

    // Execute each statement
    for (const statement of statements) {
      try {
        console.log(`⏳ Executing: ${statement.substring(0, 60)}...`);
        await sequelize.query(statement);
        console.log('✅ Statement executed successfully');
      } catch (error) {
        console.error('❌ Error in statement:', error.message);
        // Continue with next statement (don't stop on error)
      }
    }

    console.log('✅ Migrations completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
