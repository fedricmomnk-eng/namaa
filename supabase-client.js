(function(){
 const c=window.NAMAA_SUPABASE_CONFIG||{};
 if(!window.supabase||!c.url||!c.anonKey){console.warn('NAMAA: configure supabase-config.js first.');return;}
 window.namaaSupabase=window.supabase.createClient(c.url,c.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
})();
