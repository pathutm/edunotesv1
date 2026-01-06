import { supabase } from './db.js';

// Helper functions for database operations
export const dbHelpers = {
  // Get single item by condition
  get: async (table, condition) => {
    if (typeof condition === 'function') {
      // For function conditions, we need to fetch all and filter
      const { data, error } = await supabase.from(table).select('*');
      if (error) throw error;
      return data.find(condition);
    }
    if (typeof condition === 'object') {
      const key = Object.keys(condition)[0];
      const { data, error } = await supabase.from(table).select('*').eq(key, condition[key]).single();
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
    return null;
  },

  // Get all items, optionally filtered
  all: async (table, condition) => {
    let query = supabase.from(table).select('*');
    if (typeof condition === 'function') {
      const { data, error } = await query;
      if (error) throw error;
      return data.filter(condition);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  // Insert new item
  insert: async (table, data) => {
    const { data: inserted, error } = await supabase.from(table).insert(data).select().single();
    if (error) throw error;
    return inserted;
  },

  // Update item by id
  update: async (table, id, updates) => {
    const { data, error } = await supabase.from(table).update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  // Delete item by id
  delete: async (table, id) => {
    const { data, error } = await supabase.from(table).delete().eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
};

