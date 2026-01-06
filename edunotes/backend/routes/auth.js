import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

// GET /api/auth/me - Get current user
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify the JWT token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Get additional user profile data from our custom users table
    let { data: profile, error: profileError } = await supabase
      .from('users')
      .select('id, email, full_name, role, purchased_content_ids')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code === 'PGRST116') {
      // Profile doesn't exist, create it
      console.log('Creating user profile for:', user.email);
      const { error: createError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || 'User',
          role: user.email === 'admin@edunotes.com' ? 'admin' : 'student',
          purchased_content_ids: []
        });

      if (createError) {
        console.error('Profile creation error:', createError);
        return res.status(500).json({ error: 'Failed to create user profile' });
      }

      // Fetch the newly created profile
      const { data: newProfile, error: fetchError } = await supabase
        .from('users')
        .select('id, email, full_name, role, purchased_content_ids')
        .eq('id', user.id)
        .single();

      if (fetchError) {
        console.error('Profile fetch error after creation:', fetchError);
        return res.status(500).json({ error: 'Failed to fetch user profile' });
      }

      profile = newProfile;
    } else if (profileError) {
      console.error('Profile fetch error:', profileError);
      return res.status(500).json({ error: 'Failed to fetch user profile' });
    }

    res.json({ user: profile });
  } catch (error) {
    console.error('Auth me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/signup - Register new user with Supabase
router.post('/signup', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: full_name,
          role: 'student'
        }
      }
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Create user profile in our custom users table
    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email: data.user.email,
          full_name: full_name,
          role: 'student',
          purchased_content_ids: []
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        // Don't fail the registration if profile creation fails
      }
    }

    res.status(201).json({
      user: data.user,
      session: data.session
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/signin - Login user with Supabase
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Signin attempt for:', email);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log('Supabase signin error:', error);
      return res.status(401).json({ error: error.message });
    }

    console.log('Signin successful for:', email);
    res.json({
      user: data.user,
      session: data.session
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/signin-with-otp - Send OTP to email
router.post('/signin-with-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true
      }
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'OTP sent to email' });
  } catch (error) {
    console.error('OTP signin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/verify-otp - Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, token, type = 'email' } = req.body;

    if (!email || !token) {
      return res.status(400).json({ error: 'Email and token are required' });
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Ensure user profile exists
    if (data.user) {
      const { data: existingProfile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (!existingProfile) {
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata?.full_name || 'User',
            role: 'student',
            purchased_content_ids: []
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
        }
      }
    }

    res.json({
      user: data.user,
      session: data.session
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/login - Redirect to login (for compatibility)
router.get('/login', (req, res) => {
  const redirect = req.query.redirect || '/';
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?redirect=${encodeURIComponent(redirect)}`);
});

// POST /api/auth/logout - Logout user
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// PATCH /api/auth/me - Update current user
router.patch('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const token = authHeader.replace('Bearer ', '');

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const updates = req.body;

    // Only allow specific fields to be updated
    const allowedUpdates = {};
    if (updates.full_name !== undefined) allowedUpdates.full_name = updates.full_name;
    if (updates.phone !== undefined) allowedUpdates.phone = updates.phone;
    if (updates.purchased_content_ids !== undefined) {
      allowedUpdates.purchased_content_ids = updates.purchased_content_ids;
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    // Update user metadata in Supabase Auth
    const { error: updateError } = await supabase.auth.updateUser({
      data: allowedUpdates
    });

    if (updateError) {
      return res.status(500).json({ error: updateError.message });
    }

    // Update profile in our custom users table
    const { error: profileError } = await supabase
      .from('users')
      .update(allowedUpdates)
      .eq('id', user.id);

    if (profileError) {
      return res.status(500).json({ error: 'Failed to update profile' });
    }

    res.json({ user: { ...user, ...allowedUpdates } });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
