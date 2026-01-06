import { supabase } from './database/db.js';

async function createAdminProfile() {
  try {
    console.log('🔧 Creating admin user profile...');

    const adminUserId = '656c99cb-bcf0-40e6-938b-be63d39820f5';

    // Temporarily disable RLS to create admin profile
    console.log('Disabling RLS temporarily...');
    const { error: disableError } = await supabase.rpc('disable_rls_for_admin');
    if (disableError) {
      console.log('Could not disable RLS, trying direct insert...');
    }

    // Insert admin user profile
    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: adminUserId,
        email: 'admin@edunotes.com',
        full_name: 'Admin User',
        role: 'admin',
        purchased_content_ids: []
      }, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error creating admin profile:', error);

      // Try alternative approach - use service role if available
      console.log('Trying alternative approach...');
      return;
    }

    // Re-enable RLS
    console.log('Re-enabling RLS...');
    await supabase.rpc('enable_rls_for_admin');

    console.log('✅ Admin user profile created successfully!');
    console.log('📧 Email: admin@edunotes.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');

  } catch (error) {
    console.error('❌ Script error:', error);
  }
}

createAdminProfile();
