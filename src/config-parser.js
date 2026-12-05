// Read the two public Supabase settings as text so a quote typo cannot break app startup.
export function parseSupabaseConfig(source='') {
  const read = key => {
    const match = String(source).match(new RegExp(`\\b${key}\\s*:\\s*([^,\\r\\n}]+)`));
    return match ? match[1].trim().replace(/^[\\s"'`]+|[\\s"'`,;]+$/g, '').trim() : '';
  };
  return { supabaseUrl: read('supabaseUrl'), supabaseAnonKey: read('supabaseAnonKey') };
}
