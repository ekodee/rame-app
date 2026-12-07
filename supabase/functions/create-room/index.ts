import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

function generateRoomCode(length = 5): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Tanpa I, O, 0, 1 agar mudah dibaca
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { nickname, scenario = 'kos_kosan_404', narrator_persona = 'THE_HOST' } = await req.json();

    if (!nickname || typeof nickname !== 'string' || nickname.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: 'Nickname minimal 2 karakter.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Generate room_code unik
    let roomCode = generateRoomCode();
    let isUnique = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: existing } = await supabaseAdmin
        .from('rooms')
        .select('id')
        .eq('room_code', roomCode)
        .maybeSingle();

      if (!existing) {
        isUnique = true;
        break;
      }
      roomCode = generateRoomCode();
    }

    if (!isUnique) {
      throw new Error('Gagal membuat kode room unik, silakan coba lagi.');
    }

    // 2. Buat baris di tabel rooms
    const { data: room, error: roomError } = await supabaseAdmin
      .from('rooms')
      .insert({
        room_code: roomCode,
        scenario,
        narrator_persona,
        status: 'LOBBY',
        current_phase: 'LOBBY',
      })
      .select()
      .single();

    if (roomError || !room) throw roomError;

    // 3. Daftarkan Host sebagai pemain pertama di room_players
    const { data: hostPlayer, error: playerError } = await supabaseAdmin
      .from('room_players')
      .insert({
        room_id: room.id,
        nickname: nickname.trim().slice(0, 16),
        is_host: true,
        is_alive: true,
        is_connected: true,
      })
      .select()
      .single();

    if (playerError || !hostPlayer) throw playerError;

    // 4. Update host_player_id di tabel rooms
    await supabaseAdmin
      .from('rooms')
      .update({ host_player_id: hostPlayer.id })
      .eq('id', room.id);

    // 5. Buat session_token rahasia di player_secrets
    const sessionToken = crypto.randomUUID();
    const { error: secretError } = await supabaseAdmin
      .from('player_secrets')
      .insert({
        player_id: hostPlayer.id,
        room_id: room.id,
        session_token: sessionToken,
      });

    if (secretError) throw secretError;

    return new Response(
      JSON.stringify({
        room: { ...room, host_player_id: hostPlayer.id },
        player: hostPlayer,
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