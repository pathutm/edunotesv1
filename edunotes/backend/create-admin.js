import { supabase } from './database/db.js';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  try {
    console.log('Creating admin user...');

    // First, check if admin user already exists in users table
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'admin@edunotes.com')
      .single();

    if (existingUser) {
      console.log('✅ Admin user already exists in users table');
      return;
    }

    // Get the admin user from Supabase Auth
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();

    if (authError) {
      console.error('Error fetching auth users:', authError);
      return;
    }

    const adminAuthUser = authUsers.users.find(user => user.email === 'admin@edunotes.com');

    if (!adminAuthUser) {
      console.error('❌ Admin user not found in Supabase Auth. Please create it first in the dashboard.');
      return;
    }

    // Hash the password for the users table (though Supabase handles auth)
    const passwordHash = await bcrypt.hash('admin123', 10);

    // Insert admin user into users table
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: adminAuthUser.id,
        email: 'admin@edunotes.com',
        full_name: 'Admin User',
        password_hash: passwordHash,
        role: 'admin',
        purchased_content_ids: []
      });

    if (insertError) {
      console.error('Error creating admin user:', insertError);
    } else {
      console.log('✅ Admin user created successfully');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

createAdminUser();
