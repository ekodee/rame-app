import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

export default function App() {
  const [status, setStatus] = useState<string>('Menguji koneksi ke Supabase...');

  useEffect(() => {
    async function checkConnection() {
      const { data, error } = await supabase.from('rooms').select('id').limit(1);
      if (error) {
        setStatus(`Gagal terhubung: ${error.message}`);
      } else {
        setStatus(`Terhubung ke Supabase! Jumlah data uji: ${data.length}`);
      }
    }
    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-rame-bg text-rame-text flex items-center justify-center p-6">
      <div className="bg-rame-card border border-white/10 rounded-2xl p-6 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-rame-primary mb-2">RAME.</h1>
        <p className="text-sm text-rame-muted">{status}</p>
      </div>
    </div>
  );
}