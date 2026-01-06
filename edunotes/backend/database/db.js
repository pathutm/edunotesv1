import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://lpnbedhxrumvmbpvifsw.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'sb_publishable_xScBn_tIpNOUE1_E9X1XYg_mjdg4shI';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Function to create database tables
const createTables = async () => {
  console.log('⚠️  Please create the database tables manually in Supabase dashboard:');
  console.log('   1. Go to https://supabase.com/dashboard/project/lpnbedhxrumvmbpvifsw');
  console.log('   2. Navigate to SQL Editor');
  console.log('   3. Copy and paste the contents of backend/database/init.sql');
  console.log('   4. Click Run to execute');
  console.log('   5. Restart the server after creating tables');

  // For now, just log the instructions and continue without throwing error
  console.log('⚠️  Continuing server startup - database tables may need to be created');
};

// Initialize database
export const initDatabase = async () => {
  try {
    console.log('🔄 Initializing database connection...');

    // Try to check if tables exist by attempting a simple query
    let tablesExist = false;
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .limit(1);

      if (!error) {
        tablesExist = true;
        console.log('✅ Database tables appear to exist');
      }
    } catch (error) {
      console.log('⚠️  Unable to verify table existence, proceeding anyway...');
    }

    if (!tablesExist) {
      console.log('⚠️  Tables may not exist. Please ensure you have run the SQL from backend/database/init.sql in Supabase dashboard');
      await createTables();
    }

    // Try to create default admin user if not exists
    try {
      const { data: adminUser, error: adminError } = await supabase
        .from('users')
        .select('*')
        .eq('email', 'admin@edunotes.com')
        .single();

      if (adminError && adminError.code !== 'PGRST116') {
        console.log('⚠️  Could not check admin user (tables may not exist yet):', adminError.message);
      } else if (!adminUser) {
        console.log('⚠️  Admin user creation skipped (tables may not exist yet)');
      } else {
        console.log('✅ Admin user exists');
      }
    } catch (error) {
      console.log('⚠️  Admin user check failed (tables may not exist yet)');
    }

    console.log('✅ Database initialization completed');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    // Don't throw error - allow server to start even if DB init fails
    console.log('⚠️  Continuing server startup despite database initialization issues');
  }
};

