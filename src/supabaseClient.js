import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://anirvxqooaryuwiogzqj.supabase.co";

const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFuaXJ2eHFvb2FyeXV3aW9nenFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyODg4NjcsImV4cCI6MjA5NDg2NDg2N30.QHNKo4APY7U9uvpxd4rWv0Gc92pRk-lTDFjpfY8VbMI";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);