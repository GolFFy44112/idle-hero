'use strict';
// ================= CLOUD CONFIG =================
// Fill these in to turn on accounts + cloud save (see README, "บัญชีผู้เล่น").
// Both values are PUBLIC and safe to commit: Supabase protects each player's
// data with row level security (supabase/schema.sql). Never put a secret key
// (sb_secret_... or service_role) here.
// Leave them empty and the game runs exactly as before: guest play, local save only.
var CLOUD_CONFIG={
  url:'',  // Project URL, e.g. 'https://abcdefgh.supabase.co'
  key:''   // publishable key (sb_publishable_...) or the legacy anon key
};
