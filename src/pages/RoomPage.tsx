import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Crown, Users, Play, LogOut, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSession } from '../hooks/useSession';
import { getScenarioConfig } from '../games/the-impostor/roles';
import type { PublicPlayer, Room } from '../core/types/game';

export default function RoomPage() {
  const { roomCode = '' } = useParams();
  const navigate = useNavigate();
  const { session, clearSession } = useSession(roomCode);

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<PublicPlayer[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cleanCode = roomCode.trim().toUpperCase();
  const joinUrl = `${window.location.origin}/join?code=${cleanCode}`;

  useEffect(() => {
    if (!session) {
      navigate(`/join?code=${cleanCode}`, { replace: true });
      return;
    }

    let isMounted = true;

    async function loadInitialData() {
      const { data: roomData, error: roomErr } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', cleanCode)
        .maybeSingle();

      if (!isMounted) return;
      if (roomErr || !roomData) {
        setError('Room tidak ditemukan atau sudah berakhir.');
        setLoading(false);
        return;
      }

      setRoom(roomData as Room);

      const { data: playersData } = await supabase
        .from('room_players')
        .select('*')
        .eq('room_id', roomData.id)
        .order('joined_at', { ascending: true });

      if (isMounted && playersData) {
        setPlayers(playersData as PublicPlayer[]);
      }
      setLoading(false);
    }

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [cleanCode, session, navigate]);

  // Subscribe ke perubahan Realtime pada tabel rooms dan room_players
  useEffect(() => {
    if (!room?.id) return;

    const channel = supabase
      .channel(`room-realtime-${room.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` },
        (payload) => {
          if (payload.new) {
            setRoom(payload.new as Room);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${room.id}` },
        async () => {
          const { data } = await supabase
            .from('room_players')
            .select('*')
            .eq('room_id', room.id)
            .order('joined_at', { ascending: true });
          if (data) setPlayers(data as PublicPlayer[]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room?.id]);

  function handleCopyCode() {
    navigator.clipboard.writeText(cleanCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLeave() {
    clearSession(cleanCode);
    navigate('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-rame-bg text-rame-text flex items-center justify-center">
        <p className="text-sm text-rame-muted animate-pulse">Memuat room...</p>
      </div>
    );
  }

  if (error || !room || !session) {
    return (
      <div className="min-h-screen bg-rame-bg text-rame-text flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-rame-danger">{error ?? 'Sesi tidak valid.'}</p>
        <button
          onClick={() => navigate('/')}
          className="min-h-[44px] px-6 bg-rame-card border border-white/10 rounded-xl text-sm font-semibold cursor-pointer"
        >
          Ke Beranda
        </button>
      </div>
    );
  }

  const scenarioConfig = getScenarioConfig(room.scenario);
  const isHost = room.host_player_id === session.player_id;
  const canStart = players.length >= scenarioConfig.minPlayers;

  return (
    <div className="min-h-screen bg-rame-bg text-rame-text p-6 max-w-md mx-auto flex flex-col justify-between space-y-6">
      <div className="space-y-5">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs text-rame-muted uppercase tracking-wider">Lobby Room</span>
            <h1 className="text-xl font-bold text-rame-primary">{scenarioConfig.title}</h1>
          </div>
          <button
            onClick={handleLeave}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rame-card border border-white/10 text-rame-muted hover:text-rame-danger transition cursor-pointer"
            title="Keluar Room"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Kartu Kode Room & QR */}
        <div className="bg-rame-card border border-white/10 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs text-rame-muted">Kode Room</p>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-2.5 text-3xl font-black tracking-widest text-rame-text hover:text-rame-secondary transition cursor-pointer"
            >
              <span>{room.room_code}</span>
              {copied ? (
                <Check className="w-5 h-5 text-rame-success" />
              ) : (
                <Copy className="w-5 h-5 text-rame-muted" />
              )}
            </button>
            <div className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-rame-primary/15 text-rame-secondary">
              <Sparkles className="w-3 h-3" />
              <span>AI: {room.narrator_persona.replaceAll('_', ' ')}</span>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded-xl shrink-0">
            <QRCodeSVG value={joinUrl} size={88} />
          </div>
        </div>

        {/* Daftar Pemain Realtime */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-rame-muted">
            <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wider">
              <Users className="w-4 h-4 text-rame-primary" />
              Pemain Bergabung
            </span>
            <span>
              {players.length} / {scenarioConfig.maxPlayers} (Min. {scenarioConfig.minPlayers})
            </span>
          </div>

          <div className="bg-rame-card border border-white/10 rounded-2xl divide-y divide-white/5">
            {players.map((p) => {
              const isMe = p.id === session.player_id;
              return (
                <div key={p.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-rame-success" />
                    <span className="font-medium text-sm">
                      {p.nickname}{' '}
                      {isMe && <span className="text-xs text-rame-secondary">(Kamu)</span>}
                    </span>
                  </div>
                  {p.is_host && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                      <Crown className="w-3 h-3" />
                      Host
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Kontrol Mulai Permainan */}
      <div className="pt-2">
        {isHost ? (
          <button
            disabled={!canStart}
            onClick={() => alert('Siap dihubungkan ke Phase 3: start-game Edge Function!')}
            className="w-full min-h-[52px] bg-rame-primary hover:bg-rame-primary/90 disabled:bg-rame-card disabled:text-rame-muted disabled:border disabled:border-white/10 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Play className="w-5 h-5" />
            <span>
              {canStart
                ? 'Mulai Permainan'
                : `Butuh ${scenarioConfig.minPlayers - players.length} Pemain Lagi`}
            </span>
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-rame-card border border-white/10 text-center text-xs text-rame-muted">
            Menunggu Host memulai permainan...
          </div>
        )}
      </div>
    </div>
  );
}