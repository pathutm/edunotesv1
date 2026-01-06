import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://lpnbedhxrumvmbpvifsw.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_xScBn_tIpNOUE1_E9X1XYg_mjdg4shI'

export const supabase = createClient(supabaseUrl, supabaseKey)
