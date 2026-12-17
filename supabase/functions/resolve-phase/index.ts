import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

function buildFallbackNarrative(
  scenario: string,
  phase: string,
  summary: Record<string, unknown>
): string {
  const isWerewolf = scenario === 'werewolf';

  if (phase === 'NIGHT') {
    return isWerewolf
      ? 'Kabut malam menyelimuti desa. Seluruh warga menutup pintu rapat-rapat, sementara bayangan mengintai dalam gelap.'
      : 'Lampu lorong padam. Satu kos pura-pura tidur, sementara jemuran masih penuh. Yang punya tugas malam, cek HP masing-masing.';
  }

  if (phase === 'MORNING') {
    const victimName = summary.victim_nickname as string | undefined;
    const wasSaved = Boolean(summary.was_saved);
    if (victimName) {
      return isWerewolf
        ? `Matahari terbit dengan kabar duka. Warga menemukan jejak serangan di rumah ${victimName}—ia telah menjadi korban malam ini.`
        : `Kancut ${victimName} raib dari jemuran. Jepitannya masih rapi, tapi ${victimName} tersingkir dari permainan.`;
    }
    if (wasSaved) {
      return isWerewolf
        ? 'Sempat terdengar auman di tengah malam, namun perlindungan Bodyguard berhasil menggagalkan serangan! Tidak ada korban jiwa.'
        : 'Patroli Satpam sukses menggagalkan aksi Maling Kancut. Jemuran aman dan semua penghuni masih ikut main.';
    }
    return isWerewolf
      ? 'Malam berlalu dengan tenang tanpa serangan. Seluruh warga desa masih lengkap pagi ini.'
      : 'Jemuran pagi ini masih lengkap. Tumben, rapat kos bisa mulai tanpa ada yang teriak dari lorong.';
  }

  if (phase === 'DISCUSSION') {
    return isWerewolf
      ? 'Waktunya berdiskusi secara langsung! Saling tanya alibi masing-masing dan temukan siapa yang berbohong sebelum waktu habis.'
      : 'Rapat darurat jemuran dimulai. Saling tanya siapa yang semalam lewat lorong dan apa alasannya.';
  }

  if (phase === 'VOTING') {
    return isWerewolf
      ? 'Diskusi selesai. Saatnya menentukan pilihanmu lewat layar HP—siapa yang paling mencurigakan?'
      : 'Rapat kos selesai. Pilih penghuni yang kamu curigai sebagai Maling Kancut, atau lewati voting.';
  }

  if (phase === 'RESOLUTION') {
    const eliminatedName = summary.eliminated_nickname as string | undefined;
    const isTie = Boolean(summary.is_tie);
    if (eliminatedName) {
      return isWerewolf
        ? `Keputusan bulat telah diambil! Mayoritas suara sepakat untuk mengeliminasi ${eliminatedName} dari permainan.`
        : `Hasil voting kos sudah keluar. ${eliminatedName} tersingkir dan mulai sekarang cuma bisa menyimak rapat jemuran.`;
    }
    if (isTie) {
      return 'Suara terbelah imbang! Tidak ada kesepakatan yang tercapai, sehingga tidak ada pemain yang dieliminasi hari ini.';
    }
    return 'Mayoritas pemain memilih menahan diri. Tidak ada yang dieliminasi pada ronde ini.';
  }

  if (phase === 'RESULT') {
    if (!isWerewolf) {
      return summary.winning_team === 'RESIDENT'
        ? 'Warga kos menang! Akhirnya bisa jemur kancut dengan tenang. Cek siapa saja yang tadi paling jago ngarang alibi.'
        : 'Kubu Maling Kancut menang! Rapat kos bubar dan identitas para pemain akhirnya terbongkar.';
    }
    const winner = summary.winning_team === 'RESIDENT' ? 'Tim Penghuni (Resident)' : 'Tim Pelaku (Criminal)';
    return `Permainan berakhir! ${winner} keluar sebagai pemenang. Lihat identitas asli seluruh pemain di bawah ini.`;
  }

  return 'Fase baru dimulai. Perhatikan instruksi di layarmu.';
}

async function generateNarrative(
  supabaseUrl: string,
  serviceKey: string,
  context: Record<string, unknown>,
  fallback: string
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`${supabaseUrl}/functions/v1/ai-narrator`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify(context),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    if (!res.ok) return fallback;
    const data = await res.json();
    return typeof data?.narrative === 'string' && data.narrative.trim().length > 0
      ? data.narrative.trim()
      : fallback;
  } catch {
    return fallback;
  }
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

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // 1. Verifikasi Host
    const { data: callerSecret } = await supabaseAdmin
      .from('player_secrets')
      .select('player_id')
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
        JSON.stringify({ error: 'Hanya Host yang dapat melanjutkan fase permainan.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: players } = await supabaseAdmin
      .from('room_players')
      .select('*')
      .eq('room_id', room_id);

    const { data: secrets } = await supabaseAdmin
      .from('player_secrets')
      .select('*')
      .eq('room_id', room_id);

    if (!players || !secrets) throw new Error('Data pemain tidak ditemukan.');

    const playerMap = new Map(players.map((p) => [p.id, p]));
    const secretMap = new Map(secrets.map((s) => [s.player_id, s]));
    const config = room.config ?? {};

    let nextPhase = room.current_phase;
    let nextRound = room.round_number;
    let nextStatus = room.status;
    let durationSec = 15;
    let summary: Record<string, unknown> = {};

    // =========================================================================
    // TRANSISI STATE MACHINE
    // =========================================================================
    if (room.current_phase === 'ROLE_REVEAL') {
      nextPhase = 'NIGHT';
      durationSec = Number(config.night_duration_sec ?? 35);
    } else if (room.current_phase === 'NIGHT') {
      // Proses aksi malam
      const { data: actions } = await supabaseAdmin
        .from('night_actions')
        .select('*')
        .eq('room_id', room_id)
        .eq('round_number', room.round_number);

      const aliveIds = new Set(players.filter((p) => p.is_alive).map((p) => p.id));

      // Prioritas 1: Protect
      const protectAct = (actions ?? []).find(
        (a) => a.action_type === 'PROTECT' && a.target_player_id && aliveIds.has(a.target_player_id)
      );
      const protectedId = protectAct?.target_player_id ?? null;

      // Prioritas 2: Attack
      const attackCounts: Record<string, number> = {};
      for (const a of actions ?? []) {
        if (a.action_type === 'ATTACK' && a.target_player_id && aliveIds.has(a.target_player_id)) {
          attackCounts[a.target_player_id] = (attackCounts[a.target_player_id] ?? 0) + 1;
        }
      }
      let attackedId: string | null = null;
      let maxAttack = 0;
      for (const [tid, cnt] of Object.entries(attackCounts)) {
        if (cnt > maxAttack) {
          maxAttack = cnt;
          attackedId = tid;
        }
      }

      const wasSaved = Boolean(attackedId && attackedId === protectedId);
      const victimId = attackedId && !wasSaved ? attackedId : null;

      if (victimId) {
        await supabaseAdmin
          .from('room_players')
          .update({ is_alive: false })
          .eq('id', victimId);
      }

      // Prioritas 3: Investigate (simpan hasil rahasia ke secret_intel milik Ketua Kos)
      for (const a of actions ?? []) {
        if (a.action_type === 'INVESTIGATE' && a.target_player_id && aliveIds.has(a.target_player_id)) {
          const actorSec = secretMap.get(a.actor_player_id);
          const targetPl = playerMap.get(a.target_player_id);
          const targetSec = secretMap.get(a.target_player_id);
          if (actorSec && targetPl && targetSec) {
            const currentIntel = actorSec.secret_intel ?? {};
            const prevInv = Array.isArray(currentIntel.investigations) ? currentIntel.investigations : [];
            const updatedIntel = {
              ...currentIntel,
              investigations: [
                ...prevInv,
                {
                  round: room.round_number,
                  target_id: targetPl.id,
                  target_nickname: targetPl.nickname,
                  team: targetSec.team,
                },
              ],
            };
            await supabaseAdmin
              .from('player_secrets')
              .update({ secret_intel: updatedIntel })
              .eq('player_id', a.actor_player_id);
          }
        }
      }

      summary = {
        victim_id: victimId,
        victim_nickname: victimId ? playerMap.get(victimId)?.nickname : null,
        was_saved: wasSaved,
      };
      nextPhase = 'MORNING';
      durationSec = 15;
    } else if (room.current_phase === 'MORNING') {
      // Cek kemenangan setelah korban malam
      const { data: freshPlayers } = await supabaseAdmin
        .from('room_players')
        .select('*')
        .eq('room_id', room_id);

      const alive = (freshPlayers ?? []).filter((p) => p.is_alive);
      const aliveMaling = alive.filter((p) => secretMap.get(p.id)?.role_id === 'maling').length;
      const aliveCrim = alive.filter((p) => secretMap.get(p.id)?.team === 'CRIMINAL').length;
      const aliveRes = alive.filter((p) => secretMap.get(p.id)?.team === 'RESIDENT').length;

      if (aliveMaling === 0) {
        nextPhase = 'RESULT';
        nextStatus = 'FINISHED';
        summary = { winning_team: 'RESIDENT', reason: 'Seluruh pelaku utama telah tereliminasi.' };
      } else if (aliveCrim >= aliveRes) {
        nextPhase = 'RESULT';
        nextStatus = 'FINISHED';
        summary = { winning_team: 'CRIMINAL', reason: 'Kelompok pelaku telah menguasai jumlah penghuni.' };
      } else {
        nextPhase = 'DISCUSSION';
        durationSec = Number(config.discussion_duration_sec ?? 180);
      }
    } else if (room.current_phase === 'DISCUSSION') {
      nextPhase = 'VOTING';
      durationSec = Number(config.voting_duration_sec ?? 45);
    } else if (room.current_phase === 'VOTING') {
      const { data: votes } = await supabaseAdmin
        .from('votes')
        .select('*')
        .eq('room_id', room_id)
        .eq('round_number', room.round_number);

      const voteCounts: Record<string, number> = {};
      let skipCount = 0;

      for (const v of votes ?? []) {
        if (!v.target_player_id) {
          skipCount += 1;
        } else {
          voteCounts[v.target_player_id] = (voteCounts[v.target_player_id] ?? 0) + 1;
        }
      }

      let highest = 0;
      let topTargets: string[] = [];
      for (const [tid, cnt] of Object.entries(voteCounts)) {
        if (cnt > highest) {
          highest = cnt;
          topTargets = [tid];
        } else if (cnt === highest && cnt > 0) {
          topTargets.push(tid);
        }
      }

      let eliminatedId: string | null = null;
      let isTie = false;

      if (highest > 0 && skipCount < highest) {
        if (topTargets.length === 1) {
          eliminatedId = topTargets[0];
        } else {
          isTie = true;
          if (config.tie_break_rule === 'RANDOM_TIE') {
            eliminatedId = topTargets[Math.floor(Math.random() * topTargets.length)];
          }
        }
      } else if (highest > 0 && skipCount === highest) {
        isTie = true;
      }

      if (eliminatedId) {
        await supabaseAdmin
          .from('room_players')
          .update({ is_alive: false })
          .eq('id', eliminatedId);
      }

      summary = {
        eliminated_id: eliminatedId,
        eliminated_nickname: eliminatedId ? playerMap.get(eliminatedId)?.nickname : null,
        eliminated_role: eliminatedId ? secretMap.get(eliminatedId)?.role_id : null,
        is_tie: isTie,
        vote_counts: voteCounts,
        skip_count: skipCount,
      };
      nextPhase = 'RESOLUTION';
      durationSec = 15;
    } else if (room.current_phase === 'RESOLUTION') {
      // Cek kemenangan setelah voting siang
      const { data: freshPlayers } = await supabaseAdmin
        .from('room_players')
        .select('*')
        .eq('room_id', room_id);

      const alive = (freshPlayers ?? []).filter((p) => p.is_alive);
      const aliveMaling = alive.filter((p) => secretMap.get(p.id)?.role_id === 'maling').length;
      const aliveCrim = alive.filter((p) => secretMap.get(p.id)?.team === 'CRIMINAL').length;
      const aliveRes = alive.filter((p) => secretMap.get(p.id)?.team === 'RESIDENT').length;

      if (aliveMaling === 0) {
        nextPhase = 'RESULT';
        nextStatus = 'FINISHED';
        summary = { winning_team: 'RESIDENT', reason: 'Seluruh pelaku utama berhasil dieliminasi!' };
      } else if (aliveCrim >= aliveRes) {
        nextPhase = 'RESULT';
        nextStatus = 'FINISHED';
        summary = { winning_team: 'CRIMINAL', reason: 'Kelompok pelaku telah menguasai permainan!' };
      } else {
        nextPhase = 'NIGHT';
        nextRound = room.round_number + 1;
        durationSec = Number(config.night_duration_sec ?? 35);
      }
    }

    const fallbackNarrative = buildFallbackNarrative(room.scenario, nextPhase, summary);
    const narrative = await generateNarrative(
      supabaseUrl,
      serviceKey,
      {
        scenario: room.scenario,
        persona: room.narrator_persona,
        phase: nextPhase,
        round_number: nextRound,
        summary,
      },
      fallbackNarrative
    );

    const phaseEndsAt =
      nextStatus === 'FINISHED' ? null : new Date(Date.now() + durationSec * 1000).toISOString();

    const { error: updateErr } = await supabaseAdmin
      .from('rooms')
      .update({
        status: nextStatus,
        current_phase: nextPhase,
        round_number: nextRound,
        phase_ends_at: phaseEndsAt,
        public_narrative: narrative,
        last_phase_summary: summary,
      })
      .eq('id', room_id);

    if (updateErr) throw updateErr;

    return new Response(
      JSON.stringify({ success: true, next_phase: nextPhase }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memproses fase permainan.';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
