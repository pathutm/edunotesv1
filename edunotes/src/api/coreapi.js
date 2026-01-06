import { supabase } from '../lib/supabase.js';

// EduNotes API Client
// Configure your API URL in .env file as VITE_API_URL
// Defaults to local backend server

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('auth_token') || localStorage.getItem('token');
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

class Base44Client {
  constructor() {
    this.auth = {
      me: async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) throw new Error('Not authenticated');

        // Get additional user profile data from our custom users table
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('id, email, full_name, role, purchased_content_ids')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          throw new Error('Failed to fetch user profile');
        }

        return { user: profile };
      },

      signUp: async ({ email, password, full_name }) => {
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

        if (error) throw new Error(error.message);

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

        return { user: data.user, session: data.session };
      },

      signIn: async ({ email, password }) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw new Error(error.message);
        return { user: data.user, session: data.session };
      },

      signInWithOtp: async ({ email }) => {
        const { data, error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: true
          }
        });

        if (error) throw new Error(error.message);
        return { message: 'OTP sent to email' };
      },

      verifyOtp: async ({ email, token, type = 'email' }) => {
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token,
          type
        });

        if (error) throw new Error(error.message);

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

        return { user: data.user, session: data.session };
      },

      redirectToLogin: () => {
        // Redirect to login page
        const redirectUrl = encodeURIComponent(window.location.href);
        window.location.href = `/login?redirect=${redirectUrl}`;
      },

      logout: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
          console.error('Logout error:', error);
        }
        window.location.href = '/';
      },

      updateMe: async (data) => {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) throw new Error('Not authenticated');

        // Update user metadata in Supabase Auth
        const { error: updateError } = await supabase.auth.updateUser({
          data: data
        });

        if (updateError) throw new Error(updateError.message);

        // Update profile in our custom users table
        const { error: profileError } = await supabase
          .from('users')
          .update(data)
          .eq('id', user.id);

        if (profileError) throw new Error('Failed to update profile');

        return { user: { ...user, ...data } };
      }
    };

    this.entities = {
      Content: {
        list: async (sort = '') => {
          try {
            let query = supabase.from('content').select('*');
            if (sort) {
              // Handle sorting logic here if needed
            }
            const { data, error } = await query;
            if (error) {
              console.error('Content list error:', error);
              return [];
            }
            return data || [];
          } catch (e) {
            console.error('Content list error:', e);
            return [];
          }
        },

        filter: async (filters = {}, sort = '') => {
          try {
            let query = supabase.from('content').select('*');

            // Apply filters
            Object.entries(filters).forEach(([key, value]) => {
              if (value !== null && value !== undefined) {
                query = query.eq(key, value);
              }
            });

            // Apply sorting if specified
            if (sort) {
              // Handle sorting logic here if needed
            }

            const { data, error } = await query;
            if (error) {
              console.error('Content filter error:', error);
              return [];
            }
            return data || [];
          } catch (e) {
            console.error('Content filter error:', e);
            return [];
          }
        },

        create: async (data) => {
          const { data: result, error } = await supabase
            .from('content')
            .insert(data)
            .select()
            .single();

          if (error) throw new Error(error.message);
          return result;
        },

        update: async (id, data) => {
          const { data: result, error } = await supabase
            .from('content')
            .update(data)
            .eq('id', id)
            .select()
            .single();

          if (error) throw new Error(error.message);
          return result;
        },

        delete: async (id) => {
          const { error } = await supabase
            .from('content')
            .delete()
            .eq('id', id);

          if (error) throw new Error(error.message);
          return { success: true };
        }
      },

      Transaction: {
        list: async (sort = '') => {
          try {
            let query = supabase.from('transactions').select('*');
            if (sort) {
              // Handle sorting logic here if needed
            }
            const { data, error } = await query;
            if (error) {
              console.error('Transaction list error:', error);
              return [];
            }
            return data || [];
          } catch (e) {
            console.error('Transaction list error:', e);
            return [];
          }
        },

        filter: async (filters = {}, sort = '') => {
          try {
            let query = supabase.from('transactions').select('*');

            // Apply filters
            Object.entries(filters).forEach(([key, value]) => {
              if (value !== null && value !== undefined) {
                query = query.eq(key, value);
              }
            });

            // Apply sorting if specified
            if (sort) {
              // Handle sorting logic here if needed
            }

            const { data, error } = await query;
            if (error) {
              console.error('Transaction filter error:', error);
              return [];
            }
            return data || [];
          } catch (e) {
            console.error('Transaction filter error:', e);
            return [];
          }
        },

        create: async (data) => {
          const { data: result, error } = await supabase
            .from('transactions')
            .insert(data)
            .select()
            .single();

          if (error) throw new Error(error.message);
          return result;
        }
      }
    };

    this.integrations = {
      Core: {
        UploadFile: async ({ file }) => {
          const token = getAuthToken();
          if (!token) throw new Error('Not authenticated');
          
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await fetch(`${BASE_URL}/integrations/Core/UploadFile`, {
            method: 'POST',
            headers: { 
              'Authorization': `Bearer ${token}`
              // Don't set Content-Type for FormData, browser will set it with boundary
            },
            body: formData
          });
          
          const result = await handleResponse(response);
          return { file_url: result.url || result.file_url || result.data?.url };
        }
      }
    };
  }
}

export const base44 = new Base44Client();

