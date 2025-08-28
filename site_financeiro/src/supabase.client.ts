import { createClient } from '@supabase/supabase-js'

// Substitua pela URL do seu projeto Supabase
const supabaseUrl = 'https://wbsqlbglqhopeewvpkfe.supabase.co' 

// Substitua pela sua chave Anon (pública)
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indic3FsYmdscWhvcGVld3Zwa2ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyOTkwOTEsImV4cCI6MjA3MTg3NTA5MX0.ZfcLkYfRihLXhct2gGRL-OxKyIk8ETfVO36k5g_jZ1U'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
