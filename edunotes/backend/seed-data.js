import { supabase } from './database/db.js';

async function seedData() {
  try {
    console.log('🌱 Starting data seeding...');

    // First, temporarily disable RLS for seeding
    console.log('Temporarily disabling RLS for seeding...');
    await supabase.rpc('disable_rls_for_seeding');

    // Create dummy users
    console.log('Creating dummy users...');
    const users = [
      {
        id: 'user-1',
        email: 'student1@example.com',
        full_name: 'Rahul Sharma',
        role: 'student',
        purchased_content_ids: []
      },
      {
        id: 'user-2',
        email: 'student2@example.com',
        full_name: 'Priya Patel',
        role: 'student',
        purchased_content_ids: []
      },
      {
        id: 'user-3',
        email: 'student3@example.com',
        full_name: 'Amit Kumar',
        role: 'student',
        purchased_content_ids: []
      }
    ];

    for (const user of users) {
      const { error } = await supabase
        .from('users')
        .upsert(user, { onConflict: 'id' });

      if (error) {
        console.error('Error creating user:', error);
      }
    }

    // Create dummy content
    console.log('Creating dummy content...');
    const content = [
      // Grade 9 Mathematics
      {
        id: 'content-1',
        title: 'Algebra Fundamentals',
        description: 'Complete guide to basic algebra concepts including equations, inequalities, and functions',
        grade: 9,
        subject: 'Mathematics',
        section: 'Textbook',
        chapter: 'Chapter 1',
        content_type: 'notes',
        price: 49.99,
        file_url: '/uploads/math-grade9-algebra.pdf',
        thumbnail_url: '/uploads/thumbnails/math-grade9-algebra.jpg',
        is_published: true,
        purchase_count: 15,
        uploaded_by: 'admin-user-id' // Will be set to actual admin ID
      },
      {
        id: 'content-2',
        title: 'Geometry Basics',
        description: 'Introduction to geometric shapes, theorems, and proofs',
        grade: 9,
        subject: 'Mathematics',
        section: 'Textbook',
        chapter: 'Chapter 2',
        content_type: 'notes',
        price: 39.99,
        file_url: '/uploads/math-grade9-geometry.pdf',
        thumbnail_url: '/uploads/thumbnails/math-grade9-geometry.jpg',
        is_published: true,
        purchase_count: 22,
        uploaded_by: 'admin-user-id'
      },
      {
        id: 'content-3',
        title: 'Math Practice Questions',
        description: '300+ practice questions with detailed solutions',
        grade: 9,
        subject: 'Mathematics',
        section: 'Supplementary',
        chapter: 'Practice Set',
        content_type: 'answer_key',
        price: 29.99,
        file_url: '/uploads/math-grade9-practice.pdf',
        thumbnail_url: '/uploads/thumbnails/math-grade9-practice.jpg',
        is_published: true,
        purchase_count: 8,
        uploaded_by: 'admin-user-id'
      },

      // Grade 9 Science
      {
        id: 'content-4',
        title: 'Matter and Its Properties',
        description: 'Comprehensive study of matter, states, and chemical properties',
        grade: 9,
        subject: 'Science',
        section: 'Textbook',
        chapter: 'Chapter 1',
        content_type: 'notes',
        price: 44.99,
        file_url: '/uploads/science-grade9-matter.pdf',
        thumbnail_url: '/uploads/thumbnails/science-grade9-matter.jpg',
        is_published: true,
        purchase_count: 18,
        uploaded_by: 'admin-user-id'
      },
      {
        id: 'content-5',
        title: 'Life Processes',
        description: 'Biology fundamentals including nutrition, respiration, and transportation',
        grade: 9,
        subject: 'Science',
        section: 'Textbook',
        chapter: 'Chapter 2',
        content_type: 'notes',
        price: 42.99,
        file_url: '/uploads/science-grade9-life.pdf',
        thumbnail_url: '/uploads/thumbnails/science-grade9-life.jpg',
        is_published: true,
        purchase_count: 12,
        uploaded_by: 'admin-user-id'
      },

      // Grade 10 Mathematics
      {
        id: 'content-6',
        title: 'Trigonometry Complete Guide',
        description: 'Master trigonometry with identities, equations, and applications',
        grade: 10,
        subject: 'Mathematics',
        section: 'Textbook',
        chapter: 'Chapter 3',
        content_type: 'notes',
        price: 59.99,
        file_url: '/uploads/math-grade10-trig.pdf',
        thumbnail_url: '/uploads/thumbnails/math-grade10-trig.jpg',
        is_published: true,
        purchase_count: 25,
        uploaded_by: 'admin-user-id'
      },
      {
        id: 'content-7',
        title: 'Coordinate Geometry',
        description: 'Straight lines, circles, and conic sections',
        grade: 10,
        subject: 'Mathematics',
        section: 'Textbook',
        chapter: 'Chapter 4',
        content_type: 'notes',
        price: 54.99,
        file_url: '/uploads/math-grade10-coord.pdf',
        thumbnail_url: '/uploads/thumbnails/math-grade10-coord.jpg',
        is_published: true,
        purchase_count: 19,
        uploaded_by: 'admin-user-id'
      },

      // Grade 10 English
      {
        id: 'content-8',
        title: 'Grammar Essentials',
        description: 'Complete grammar rules with examples and exercises',
        grade: 10,
        subject: 'English',
        section: 'Grammar',
        chapter: 'All Chapters',
        content_type: 'notes',
        price: 34.99,
        file_url: '/uploads/english-grade10-grammar.pdf',
        thumbnail_url: '/uploads/thumbnails/english-grade10-grammar.jpg',
        is_published: true,
        purchase_count: 31,
        uploaded_by: 'admin-user-id'
      },
      {
        id: 'content-9',
        title: 'Literature Analysis',
        description: 'Critical analysis of prescribed literature texts',
        grade: 10,
        subject: 'English',
        section: 'Textbook',
        chapter: 'Literature',
        content_type: 'notes',
        price: 47.99,
        file_url: '/uploads/english-grade10-lit.pdf',
        thumbnail_url: '/uploads/thumbnails/english-grade10-lit.jpg',
        is_published: true,
        purchase_count: 14,
        uploaded_by: 'admin-user-id'
      },

      // Bundles
      {
        id: 'content-10',
        title: 'Grade 9 Complete Mathematics Package',
        description: 'All mathematics content for Grade 9 - Notes + Practice Questions',
        grade: 9,
        subject: 'Mathematics',
        section: null,
        chapter: null,
        content_type: 'bundle',
        price: 99.99,
        file_url: '/uploads/bundle-math-grade9.zip',
        thumbnail_url: '/uploads/thumbnails/bundle-math-grade9.jpg',
        is_published: true,
        purchase_count: 7,
        uploaded_by: 'admin-user-id'
      },
      {
        id: 'content-11',
        title: 'Grade 10 Science Bundle',
        description: 'Complete science package for Grade 10 students',
        grade: 10,
        subject: 'Science',
        section: null,
        chapter: null,
        content_type: 'bundle',
        price: 89.99,
        file_url: '/uploads/bundle-science-grade10.zip',
        thumbnail_url: '/uploads/thumbnails/bundle-science-grade10.jpg',
        is_published: true,
        purchase_count: 5,
        uploaded_by: 'admin-user-id'
      }
    ];

    // Get admin user ID from Supabase Auth
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    if (authError) {
      console.log('Could not get admin user ID, using placeholder');
    } else {
      const adminUser = authUsers.users.find(u => u.email === 'admin@edunotes.com');
      if (adminUser) {
        content.forEach(c => c.uploaded_by = adminUser.id);
      }
    }

    for (const item of content) {
      const { error } = await supabase
        .from('content')
        .upsert(item, { onConflict: 'id' });

      if (error) {
        console.error('Error creating content:', error);
      }
    }

    // Create dummy transactions
    console.log('Creating dummy transactions...');
    const transactions = [
      {
        id: 'txn-1',
        user_id: 'user-1',
        content_id: 'content-1',
        amount: 49.99,
        status: 'completed',
        payment_method: 'razorpay',
        transaction_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days ago
      },
      {
        id: 'txn-2',
        user_id: 'user-1',
        content_id: 'content-4',
        amount: 44.99,
        status: 'completed',
        payment_method: 'razorpay',
        transaction_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
      },
      {
        id: 'txn-3',
        user_id: 'user-2',
        content_id: 'content-6',
        amount: 59.99,
        status: 'completed',
        payment_method: 'stripe',
        transaction_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
      },
      {
        id: 'txn-4',
        user_id: 'user-3',
        content_id: 'content-8',
        amount: 34.99,
        status: 'completed',
        payment_method: 'razorpay',
        transaction_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      },
      {
        id: 'txn-5',
        user_id: 'user-2',
        content_id: 'content-10',
        amount: 99.99,
        status: 'completed',
        payment_method: 'razorpay',
        transaction_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
      }
    ];

    for (const transaction of transactions) {
      const { error } = await supabase
        .from('transactions')
        .upsert(transaction, { onConflict: 'id' });

      if (error) {
        console.error('Error creating transaction:', error);
      }
    }

    // Update user purchased_content_ids based on transactions
    console.log('Updating user purchased content...');
    const userUpdates = [
      { id: 'user-1', purchased_content_ids: ['content-1', 'content-4'] },
      { id: 'user-2', purchased_content_ids: ['content-6', 'content-10'] },
      { id: 'user-3', purchased_content_ids: ['content-8'] }
    ];

    for (const update of userUpdates) {
      const { error } = await supabase
        .from('users')
        .update({ purchased_content_ids: update.purchased_content_ids })
        .eq('id', update.id);

      if (error) {
        console.error('Error updating user:', error);
      }
    }

    console.log('✅ Data seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - ${users.length} users created`);
    console.log(`   - ${content.length} content items created`);
    console.log(`   - ${transactions.length} transactions created`);

  } catch (error) {
    console.error('❌ Seeding error:', error);
  }
}

seedData();
