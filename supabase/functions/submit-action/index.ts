import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

const ROLE_ALLOWED_ACTION: Record<string, string | null> = {
  satpam: 'PROTECT',
  maling: 'ATTACK',
  ketua_kos: 'INVESTIGATE',
  kaki_tangan: null,
  penghuni_kos: null,
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const { room_id, kind, action_type, target_player_id } = await req.json();

    if (!room_id || !sessionToken || !kind) {
      return new Response(
        JSON.stringify({ error: 'Permintaan tidak lengkap.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Verifikasi pemain & status hidupnya
    const { data: secret } = await supabaseAdmin
      .from('player_secrets')
      .select('player_id, role_id, team')
      .eq('session_token', sessionToken)
      .eq('room_id', room_id)
      .maybeSingle();

    if (!secret) {
      return new Response(
        JSON.stringify({ error: 'Sesi pemain tidak valid.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: player } = await supabaseAdmin
      .from('room_players')
      .select('id, is_alive')
      .eq('id', secret.player_id)
      .maybeSingle();

    if (!player || !player.is_alive) {
      return new Response(
        JSON.stringify({ error: 'Pemain yang sudah tereliminasi tidak dapat melakukan aksi.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Ambil status room saat ini
    const { data: room } = await supabaseAdmin
      .from('rooms')
      .select('id, status, current_phase, round_number')
      .eq('id', room_id)
      .maybeSingle();

    if (!room || room.status !== 'PLAYING') {
      return new Response(
        JSON.stringify({ error: 'Permainan tidak sedang berlangsung.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Validasi target (jika bukan skip)
    if (target_player_id) {
      const { data: targetPlayer } = await supabaseAdmin
        .from('room_players')
        .select('id, is_alive')
        .eq('id', target_player_id)
        .eq('room_id', room_id)
        .maybeSingle();

      if (!targetPlayer || !targetPlayer.is_alive) {
        return new Response(
          JSON.stringify({ error: 'Target tidak valid atau sudah tereliminasi.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 4. Proses NIGHT ACTION
    if (kind === 'NIGHT_ACTION') {
      if (room.current_phase !== 'NIGHT') {
        return new Response(
          JSON.stringify({ error: 'Aksi malam hanya bisa dikirim saat fase Malam.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const expectedAction = ROLE_ALLOWED_ACTION[secret.role_id ?? ''] ?? null;
      if (!expectedAction) {
        return new Response(
          JSON.stringify({ error: 'Peranmu tidak memiliki aksi khusus di malam hari.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (action_type !== expectedAction && action_type !== 'SKIP') {
        return new Response(
          JSON.stringify({ error: 'Jenis aksi tidak sesuai dengan peranmu.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (action_type === 'INVESTIGATE' && target_player_id === player.id) {
        return new Response(
          JSON.stringify({ error: 'Kamu tidak bisa menyelidiki dirimu sendiri.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { error: upsertErr } = await supabaseAdmin
        .from('night_actions')
        .upsert(
          {
            room_id,
            round_number: room.round_number,
            actor_player_id: player.id,
            action_type,
            target_player_id: action_type === 'SKIP' ? null : target_player_id,
          },
          { onConflict: 'room_id,round_number,actor_player_id' }
        );

      if (upsertErr) throw upsertErr;

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Proses VOTING
    if (kind === 'VOTE') {
      if (room.current_phase !== 'VOTING') {
        return new Response(
          JSON.stringify({ error: 'Voting hanya bisa dilakukan saat fase Voting.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { error: voteErr } = await supabaseAdmin
        .from('votes')
        .upsert(
          {
            room_id,
            round_number: room.round_number,
            voter_player_id: player.id,
            target_player_id: target_player_id || null,
          },
          { onConflict: 'room_id,round_number,voter_player_id' }
        );

      if (voteErr) throw voteErr;

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Tipe aksi tidak dikenali.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memproses aksi.';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});