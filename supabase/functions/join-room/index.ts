import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { room_code, nickname } = await req.json();

    if (!room_code || typeof room_code !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Kode room wajib diisi.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!nickname || typeof nickname !== 'string' || nickname.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: 'Nickname minimal 2 karakter.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanCode = room_code.trim().toUpperCase();
    const cleanNickname = nickname.trim().slice(0, 16);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Cari room berdasarkan kode
    const { data: room, error: roomError } = await supabaseAdmin
      .from('rooms')
      .select('*')
      .eq('room_code', cleanCode)
      .maybeSingle();

    if (roomError || !room) {
      return new Response(
        JSON.stringify({ error: 'Room tidak ditemukan. Periksa kembali kodenya.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (room.status !== 'LOBBY') {
      return new Response(
        JSON.stringify({ error: 'Permainan di room ini sudah dimulai.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Cek kapasitas & duplikasi nickname
    const { data: players } = await supabaseAdmin
      .from('room_players')
      .select('id, nickname')
      .eq('room_id', room.id);

    if (players && players.length >= 12) {
      return new Response(
        JSON.stringify({ error: 'Room sudah penuh (maksimal 12 pemain).' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isDuplicate = players?.some(
      (p) => p.nickname.toLowerCase() === cleanNickname.toLowerCase()
    );
    if (isDuplicate) {
      return new Response(
        JSON.stringify({ error: 'Nickname sudah dipakai pemain lain di room ini.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Tambahkan pemain ke room_players
    const { data: newPlayer, error: playerError } = await supabaseAdmin
      .from('room_players')
      .insert({
        room_id: room.id,
        nickname: cleanNickname,
        is_host: false,
        is_alive: true,
        is_connected: true,
      })
      .select()
      .single();

    if (playerError || !newPlayer) throw playerError;

    // 4. Buat session_token rahasia di player_secrets
    const sessionToken = crypto.randomUUID();
    const { error: secretError } = await supabaseAdmin
      .from('player_secrets')
      .insert({
        player_id: newPlayer.id,
        room_id: room.id,
        session_token: sessionToken,
      });

    if (secretError) throw secretError;

    return new Response(
      JSON.stringify({
        room,
        player: newPlayer,
        session_token: sessionToken,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});