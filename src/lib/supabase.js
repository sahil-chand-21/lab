import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Function to check if URL is valid
const isValidUrl = (url) => {
  try {
    return url && (url.startsWith('http://') || url.startsWith('https://')) && url.includes('.')
  } catch {
    return false
  }
}

// Fallback values to prevent Next.js from crashing during setup
const finalUrl = isValidUrl(supabaseUrl) ? supabaseUrl : 'https://placeholder.supabase.co'
const finalKey = (supabaseAnonKey && supabaseAnonKey.length > 20) ? supabaseAnonKey : 'placeholder-key-long-enough-to-not-fail-basic-validation'

export const supabase = createClient(finalUrl, finalKey)

export const isSupabaseConfigured = () => {
  return isValidUrl(supabaseUrl) && 
         supabaseAnonKey && 
         supabaseAnonKey !== 'your_supabase_anon_key_here'
}
