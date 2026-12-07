import { useState, useCallback } from 'react';

export interface PlayerSession {
  room_code: string;
  player_id: string;
  session_token: string;
  nickname: string;
}

const STORAGE_PREFIX = 'rame_session_';

export function useSession(roomCode?: string) {
  const normalizedCode = roomCode?.trim().toUpperCase() ?? '';

  const [session, setSession] = useState<PlayerSession | null>(() => {
    if (!normalizedCode) return null;
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${normalizedCode}`);
      return raw ? (JSON.parse(raw) as PlayerSession) : null;
    } catch {
      return null;
    }
  });

  const saveSession = useCallback((newSession: PlayerSession) => {
    const code = newSession.room_code.trim().toUpperCase();
    const payload: PlayerSession = { ...newSession, room_code: code };
    localStorage.setItem(`${STORAGE_PREFIX}${code}`, JSON.stringify(payload));
    setSession(payload);
  }, []);

  const clearSession = useCallback((targetCode?: string) => {
    const code = (targetCode ?? normalizedCode).trim().toUpperCase();
    if (!code) return;
    localStorage.removeItem(`${STORAGE_PREFIX}${code}`);
    setSession(null);
  }, [normalizedCode]);

  return { session, saveSession, clearSession };
}