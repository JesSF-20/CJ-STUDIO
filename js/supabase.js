// CJ MEN STUDIO - Conexión con Supabase

const SUPABASE_URL = "https://bvayoqbjdsqibkjtaxqi.supabase.co";

const SUPABASE_KEY = "sb_publishable_NLDLwCjfK8DhcshiA--z-A_E1eEUcJj";

const CJ_SUPABASE = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

window.CJ_SUPABASE = CJ_SUPABASE;