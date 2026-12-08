import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy,
  Check,
  Crown,
  Users,
  Play,
  LogOut,
  Sparkles,
  Clock,
  ChevronRight,
  Loader2,
  MessageSquare,
  Volume2,
  VolumeX,
} from "lucide-react";
import { supabase, createSessionClient } from "../lib/supabase";
import { useSession } from "../hooks/useSession";
import { usePhaseTimer } from "../hooks/usePhaseTimer";
import { useNarratorVoice } from "../hooks/useNarratorVoice";
import { getScenarioConfig } from "../games/the-impostor/roles";
import SecretRoleCard from "../components/game/SecretRoleCard";
import NightActionPanel from "../components/game/NightActionPanel";
import VotingBoard from "../components/game/VotingBoard";
import ResultScreen from "../components/game/ResultScreen";
import type { PlayerSecret, PublicPlayer, Room } from "../core/types/game";

const PHASE_LABELS: Record<string, string> = {
  ROLE_REVEAL: "Pembagian Peran",
  NIGHT: "Fase Malam",
  MORNING: "Kabar Pagi",
  DISCUSSION: "Diskusi Tatap Muka",
  VOTING: "Sesi Voting",
  RESOLUTION: "Hasil Voting",
  RESULT: "Hasil Akhir",
};

export default function RoomPage() {
  const { roomCode = "" } = useParams();
  const navigate = useNavigate();
  const { session, clearSession } = useSession(roomCode);

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<PublicPlayer[]>([]);
  const [mySecret, setMySecret] = useState<PlayerSecret | null>(null);
  const [allSecrets, setAllSecrets] = useState<PlayerSecret[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);

  const cleanCode = roomCode.trim().toUpperCase();
  const joinUrl = `${window.location.origin}/join?code=${cleanCode}`;
  const isHost = Boolean(
    room && session && room.host_player_id === session.player_id,
  );

  const { formatted: timerText } = usePhaseTimer(room?.phase_ends_at ?? null);
  const {
    isSupported: ttsSupported,
    isSpeaking,
    speak,
    stop,
  } = useNarratorVoice(
    room?.status === "PLAYING" ? room.public_narrative : null,
    voiceEnabled,
  );

  useEffect(() => {
    if (isHost) setVoiceEnabled(true);
  }, [isHost]);

  const fetchSecrets = useCallback(
    async (roomId: string, status: string) => {
      if (!session?.session_token) return;
      const client = createSessionClient(session.session_token);

      if (status === "FINISHED") {
        const { data } = await client
          .from("player_secrets")
          .select("*")
          .eq("room_id", roomId);
        if (data) setAllSecrets(data as PlayerSecret[]);
      } else if (status === "PLAYING") {
        const { data } = await client
          .from("player_secrets")
          .select("*")
          .eq("player_id", session.player_id)
          .maybeSingle();
        if (data && data.role_id) setMySecret(data as PlayerSecret);
      }
    },
    [session],
  );

  useEffect(() => {
    if (!session) {
      navigate(`/join?code=${cleanCode}`, { replace: true });
      return;
    }

    let isMounted = true;

    async function loadInitialData() {
      const { data: roomData, error: roomErr } = await supabase
        .from("rooms")
        .select("*")
        .eq("room_code", cleanCode)
        .maybeSingle();

      if (!isMounted) return;
      if (roomErr || !roomData) {
        setError("Room tidak ditemukan atau sudah berakhir.");
        setLoading(false);
        return;
      }

      const typedRoom = roomData as Room;
      setRoom(typedRoom);

      const { data: playersData } = await supabase
        .from("room_players")
        .select("*")
        .eq("room_id", typedRoom.id)
        .order("joined_at", { ascending: true });

      if (isMounted && playersData) {
        setPlayers(playersData as PublicPlayer[]);
      }

      if (typedRoom.status !== "LOBBY") {
        await fetchSecrets(typedRoom.id, typedRoom.status);
      }

      if (isMounted) setLoading(false);
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [cleanCode, session, navigate, fetchSecrets]);

  // Realtime subscription
  useEffect(() => {
    if (!room?.id) return;

    const channel = supabase
      .channel(`room-realtime-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rooms",
          filter: `id=eq.${room.id}`,
        },
        async (payload) => {
          if (payload.new) {
            const updated = payload.new as Room;
            setRoom(updated);
            if (updated.status !== "LOBBY") {
              await fetchSecrets(updated.id, updated.status);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_players",
          filter: `room_id=eq.${room.id}`,
        },
        async () => {
          const { data } = await supabase
            .from("room_players")
            .select("*")
            .eq("room_id", room.id)
            .order("joined_at", { ascending: true });
          if (data) setPlayers(data as PublicPlayer[]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room?.id, fetchSecrets]);

  async function handleStartGame() {
    if (!room || !session) return;
    setActionLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        "start-game",
        {
          headers: { "x-session-token": session.session_token },
          body: { room_id: room.id },
        },
      );
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memulai permainan.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleNextPhase() {
    if (!room || !session) return;
    setActionLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        "resolve-phase",
        {
          headers: { "x-session-token": session.session_token },
          body: { room_id: room.id },
        },
      );
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal melanjutkan fase.");
    } finally {
      setActionLoading(false);
    }
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(cleanCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLeave() {
    clearSession(cleanCode);
    navigate("/");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-rame-bg text-rame-text flex items-center justify-center">
        <p className="text-sm text-rame-muted animate-pulse">Memuat room...</p>
      </div>
    );
  }

  if (!room || !session) {
    return (
      <div className="min-h-screen bg-rame-bg text-rame-text flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-rame-danger">
          {error ?? "Sesi tidak valid."}
        </p>
        <button
          onClick={() => navigate("/")}
          className="min-h-[44px] px-6 bg-rame-card border border-white/10 rounded-xl text-sm font-semibold cursor-pointer"
        >
          Ke Beranda
        </button>
      </div>
    );
  }

  const scenarioConfig = getScenarioConfig(room.scenario);
  const currentPlayer = players.find((p) => p.id === session.player_id);
  const alivePlayers = players.filter((p) => p.is_alive);

  // ===========================================================================
  // TAMPILAN 1: LOBBY
  // ===========================================================================
  if (room.status === "LOBBY") {
    const canStart = players.length >= scenarioConfig.minPlayers;

    return (
      <div className="min-h-screen bg-rame-bg text-rame-text p-6 max-w-md mx-auto flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <header className="flex items-center justify-between">
            <div>
              <span className="text-xs text-rame-muted uppercase tracking-wider">
                Lobby Room
              </span>
              <h1 className="text-xl font-bold text-rame-primary">
                {scenarioConfig.title}
              </h1>
            </div>
            <button
              onClick={handleLeave}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rame-card border border-white/10 text-rame-muted hover:text-rame-danger transition cursor-pointer"
              title="Keluar Room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </header>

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
                <span>AI: {room.narrator_persona.replaceAll("_", " ")}</span>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl shrink-0">
              <QRCodeSVG value={joinUrl} size={88} />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-rame-muted">
              <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                <Users className="w-4 h-4 text-rame-primary" />
                Pemain Bergabung
              </span>
              <span>
                {players.length} / {scenarioConfig.maxPlayers} (Min.{" "}
                {scenarioConfig.minPlayers})
              </span>
            </div>

            <div className="bg-rame-card border border-white/10 rounded-2xl divide-y divide-white/5">
              {players.map((p) => {
                const isMe = p.id === session.player_id;
                return (
                  <div
                    key={p.id}
                    className="px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-rame-success" />
                      <span className="font-medium text-sm">
                        {p.nickname}{" "}
                        {isMe && (
                          <span className="text-xs text-rame-secondary">
                            (Kamu)
                          </span>
                        )}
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

          {error && (
            <div className="p-3 rounded-xl bg-rame-danger/15 border border-rame-danger/30 text-xs text-rame-danger">
              {error}
            </div>
          )}
        </div>

        <div className="pt-2">
          {isHost ? (
            <button
              disabled={!canStart || actionLoading}
              onClick={handleStartGame}
              className="w-full min-h-[52px] bg-rame-primary hover:bg-rame-primary/90 disabled:bg-rame-card disabled:text-rame-muted disabled:border disabled:border-white/10 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {actionLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>
                    {canStart
                      ? "Mulai Permainan"
                      : `Butuh ${scenarioConfig.minPlayers - players.length} Pemain Lagi`}
                  </span>
                </>
              )}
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

  // ===========================================================================
  // TAMPILAN 2: RESULT SCREEN
  // ===========================================================================
  if (room.status === "FINISHED" || room.current_phase === "RESULT") {
    return (
      <div className="min-h-screen bg-rame-bg text-rame-text p-6 max-w-md mx-auto">
        <ResultScreen
          room={room}
          players={players}
          allSecrets={allSecrets}
          scenarioConfig={scenarioConfig}
          isHost={isHost}
          restarting={actionLoading}
          onPlayAgain={handleStartGame}
          onExit={handleLeave}
        />
      </div>
    );
  }

  // ===========================================================================
  // TAMPILAN 3: ACTIVE GAMEPLAY LOOP
  // ===========================================================================
  const myRoleDef = mySecret ? scenarioConfig.roles[mySecret.role_id] : null;

  return (
    <div className="min-h-screen bg-rame-bg text-rame-text p-6 max-w-md mx-auto flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Header Fase & Timer */}
        <header className="flex items-center justify-between bg-rame-card border border-white/10 rounded-2xl px-4 py-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rame-secondary">
              Ronde {room.round_number}
            </span>
            <h1 className="text-base font-bold">
              {PHASE_LABELS[room.current_phase] ?? room.current_phase}
            </h1>
          </div>

          {room.phase_ends_at && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rame-bg border border-white/10 font-mono text-sm font-bold text-rame-primary">
              <Clock className="w-4 h-4" />
              <span>{timerText}</span>
            </div>
          )}
        </header>

        {/* Kotak Narasi AI Game Master */}
        {room.public_narrative && (
          <div className="bg-rame-card border border-rame-primary/30 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  AI Game Master ({room.narrator_persona.replaceAll("_", " ")})
                </span>
              </div>

              {ttsSupported && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking ? stop() : speak(room.public_narrative!)
                    }
                    className="text-[11px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-rame-muted hover:text-rame-text cursor-pointer"
                  >
                    {isSpeaking ? "Stop" : "Putar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceEnabled) stop();
                      setVoiceEnabled((v) => !v);
                    }}
                    className={`p-1.5 rounded-lg border transition cursor-pointer ${
                      voiceEnabled
                        ? "bg-rame-primary/20 border-rame-primary/40 text-rame-primary"
                        : "bg-white/5 border-white/10 text-rame-muted"
                    }`}
                    title={
                      voiceEnabled
                        ? "Matikan Suara Otomatis"
                        : "Aktifkan Suara Otomatis"
                    }
                  >
                    {voiceEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
            <p className="text-sm text-rame-text/95 leading-relaxed selectable-text">
              {room.public_narrative}
            </p>
          </div>
        )}

        {/* Kartu Peran Rahasia (Selalu bisa diakses dengan Tap & Hold) */}
        {mySecret && myRoleDef && (
          <SecretRoleCard secret={mySecret} roleDef={myRoleDef} />
        )}

        {/* Konten Dinamis Berdasarkan Fase */}
        {room.current_phase === "NIGHT" && currentPlayer && myRoleDef && (
          <NightActionPanel
            key={`night-${room.round_number}`}
            roomId={room.id}
            sessionToken={session.session_token}
            currentPlayer={currentPlayer}
            alivePlayers={alivePlayers}
            roleDef={myRoleDef}
          />
        )}

        {room.current_phase === "DISCUSSION" && (
          <div className="bg-rame-card border border-white/10 rounded-2xl p-5 text-center space-y-2">
            <MessageSquare className="w-6 h-6 text-rame-primary mx-auto" />
            <h3 className="text-sm font-bold">Diskusi Langsung Dimulai!</h3>
            <p className="text-xs text-rame-muted leading-relaxed">
              Letakkan HP sejenak, tatap temanmu, dan diskusikan siapa yang
              mencurigakan sebelum sesi voting dibuka.
            </p>
          </div>
        )}

        {room.current_phase === "VOTING" && currentPlayer && (
          <VotingBoard
            key={`vote-${room.round_number}`}
            roomId={room.id}
            sessionToken={session.session_token}
            currentPlayer={currentPlayer}
            alivePlayers={alivePlayers}
          />
        )}

        {/* Daftar Status Pemain Aktif */}
        <div className="bg-rame-card border border-white/10 rounded-2xl p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
            Status Pemain ({alivePlayers.length}/{players.length} Bertahan)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {players.map((p) => (
              <span
                key={p.id}
                className={`text-xs px-2.5 py-1 rounded-lg border ${
                  p.is_alive
                    ? "bg-rame-bg/70 border-white/10 text-rame-text"
                    : "bg-rame-danger/10 border-rame-danger/20 text-rame-muted line-through"
                }`}
              >
                {p.nickname}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rame-danger/15 border border-rame-danger/30 text-xs text-rame-danger">
            {error}
          </div>
        )}
      </div>

      {/* Kontrol Host untuk Lanjut Fase */}
      {isHost && (
        <div className="pt-2">
          <button
            type="button"
            disabled={actionLoading}
            onClick={handleNextPhase}
            className="w-full min-h-[50px] bg-rame-primary hover:bg-rame-primary/90 disabled:opacity-50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {actionLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Lanjut ke Fase Berikutnya</span>
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
