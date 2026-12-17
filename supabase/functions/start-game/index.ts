import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { getImpostorMinimumPlayers, getImpostorRoleDistribution } from '../_shared/the-impostor.ts';
import type { ImpostorRoleId } from '../_shared/the-impostor.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

type Team = 'RESIDENT' | 'CRIMINAL';

const ROLE_TEAMS: Record<ImpostorRoleId, Team> = {
  maling: 'CRIMINAL',
  kaki_tangan: 'CRIMINAL',
  ketua_kos: 'RESIDENT',
  satpam: 'RESIDENT',
  penghuni_kos: 'RESIDENT',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const { room_id } = await req.json();

    if (!room_id || !sessionToken) {
      return new Response(
        JSON.stringify({ error: 'Sesi atau room tidak valid.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Verifikasi bahwa pemanggil adalah Host room ini
    const { data: callerSecret } = await supabaseAdmin
      .from('player_secrets')
      .select('player_id, room_id')
      .eq('session_token', sessionToken)
      .eq('room_id', room_id)
      .maybeSingle();

    const { data: room } = await supabaseAdmin
      .from('rooms')
      .select('*')
      .eq('id', room_id)
      .maybeSingle();

    if (!room || !callerSecret || room.host_player_id !== callerSecret.player_id) {
      return new Response(
        JSON.stringify({ error: 'Hanya Host yang dapat memulai permainan.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Ambil daftar pemain di room
    const { data: players } = await supabaseAdmin
      .from('room_players')
      .select('*')
      .eq('room_id', room_id)
      .order('joined_at', { ascending: true });

    const minimumPlayers = getImpostorMinimumPlayers(room.scenario);
    if (!players || players.length < minimumPlayers) {
      return new Response(
        JSON.stringify({ error: `Minimal ${minimumPlayers} pemain diperlukan untuk memulai permainan.` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Bersihkan data ronde lama (jika fitur Play Again digunakan)
    await supabaseAdmin.from('night_actions').delete().eq('room_id', room_id);
    await supabaseAdmin.from('votes').delete().eq('room_id', room_id);
    await supabaseAdmin
      .from('room_players')
      .update({ is_alive: true })
      .eq('room_id', room_id);

    // 4. Acak & distribusikan role rahasia
    const roles = shuffle(getImpostorRoleDistribution(players.length));
    const assigned = players.map((p, idx) => {
      const roleId = roles[idx] ?? 'penghuni_kos';
      return {
        player: p,
        role_id: roleId,
        team: ROLE_TEAMS[roleId],
      };
    });

    const criminals = assigned
      .filter((a) => a.team === 'CRIMINAL')
      .map((a) => ({
        id: a.player.id,
        nickname: a.player.nickname,
        role_id: a.role_id,
      }));

    for (const item of assigned) {
      const intel =
        item.team === 'CRIMINAL'
          ? { teammates: criminals.filter((c) => c.id !== item.player.id) }
          : {};

      const { error: updateSecretErr } = await supabaseAdmin
        .from('player_secrets')
        .update({
          role_id: item.role_id,
          team: item.team,
          secret_intel: intel,
        })
        .eq('player_id', item.player.id);

      if (updateSecretErr) throw updateSecretErr;
    }

    // 5. Ubah status room ke PLAYING & fase ROLE_REVEAL (timer 20 detik)
    const phaseEndsAt = new Date(Date.now() + 20 * 1000).toISOString();
    const introNarrative =
      room.scenario === 'werewolf'
        ? 'Malam pertama tiba di desa berkabus. Periksa identitas rahasiamu dengan hati-hati—jangan sampai ada yang mengintip.'
        : 'Darurat jemuran di Sigmakos! Kancut raib, jepitannya masih rapi, dan semua penghuni mengaku sudah tidur. Intip peranmu sebelum rapat kos dimulai.';

    const { error: roomUpdateErr } = await supabaseAdmin
      .from('rooms')
      .update({
        status: 'PLAYING',
        current_phase: 'ROLE_REVEAL',
        round_number: 1,
        phase_ends_at: phaseEndsAt,
        public_narrative: introNarrative,
        last_phase_summary: {},
      })
      .eq('id', room_id);

    if (roomUpdateErr) throw roomUpdateErr;

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memulai permainan.';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
