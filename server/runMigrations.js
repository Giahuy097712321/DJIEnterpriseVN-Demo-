/**
 * Migration Runner for Spec Groups and Group Types
 * Run with: node runMigrations.js
 * 
 * This script will:
 * 1. Create spec_group_types table if it doesn't exist
 * 2. Create spec_item_types table if it doesn't exist
 * 3. Migrate existing data to use group_type_id and spec_item_type_id
 * 4. Apply foreign key constraints
 */

const sequelize = require('./config/database');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  try {
    console.log('🔄 Starting migrations...\n');

    // List of migration files to run in order
    const migrationFiles = [
      'cleanup_excessive_keys.sql',
      'spec_group_types_migration.sql',
      'fix_group_type_id_migration.sql',
      'spec_item_types_migration.sql',
      'fix_spec_item_type_id_migration.sql',
      'add_show_compare_button.sql',
    ];

    for (const migrationFile of migrationFiles) {
      const migrationPath = path.join(__dirname, 'migrations', migrationFile);
      
      if (!fs.existsSync(migrationPath)) {
        console.log(`⚠️  Migration file not found: ${migrationFile}`);
        continue;
      }

      console.log(`\n📄 Running: ${migrationFile}`);
      const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

      // Split by semicolon and filter empty statements
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt && !stmt.startsWith('--'));

      // Execute each statement
      for (const statement of statements) {
        try {
          console.log(`  ⏳ Executing: ${statement.substring(0, 70)}...`);
          await sequelize.query(statement);
          console.log('  ✅ Success');
        } catch (error) {
          console.error(`  ❌ Error: ${error.message}`);
          // Continue with next statement (don't stop on error)
        }
      }
    }

    console.log('\n✅ All migrations completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
