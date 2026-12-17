import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-token',
};

const PERSONA_PROMPTS: Record<string, string> = {
  THE_HOST:
    'Kamu adalah Game Master bergaya pembawa acara misteri yang serius, dramatis, dan membangun ketegangan.',
  SI_PALING_TAHU:
    'Kamu adalah Game Master bergaya netizen Indonesia yang sarkastik, jenaka, sok tahu, dan suka menyindir alibi pemain secara halus.',
  DETEKTIF:
    'Kamu adalah Game Master bergaya detektif analitis yang tenang, tajam, dan fokus membedah kronologi kejadian.',
  CHAOS:
    'Kamu adalah Game Master bergaya anak tongkrongan yang heboh, absurd, dramatis berlebihan, tapi tetap jelas menyampaikan inti kejadian.',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('AIVENE_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'AIVENE_API_KEY belum dikonfigurasi.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { scenario, persona = 'THE_HOST', phase, round_number = 1, summary = {} } = await req.json();

    const personaInstruction = PERSONA_PROMPTS[persona] ?? PERSONA_PROMPTS.THE_HOST;
    const settingText =
      scenario === 'werewolf'
        ? 'Desa pegunungan berkabus (tema Werewolf klasik)'
        : 'Maling Kancut, komedi misteri di jemuran bersama Sigmakos. Dalam cerita, korban malam tersingkir karena kancutnya hilang dari jemuran. Olok-olok situasi dan alibinya, tanpa lelucon seksual atau komentar tentang tubuh pemain.';

    const userPrompt = `
Konteks Permainan:
- Latar: ${settingText}
- Ronde ke-${round_number}
- Fase saat ini: ${phase}
- Fakta kejadian dari sistem (WAJIB AKURAT, DILARANG MENGARANG NAMA/FAKTA DI LUAR DATA INI): ${JSON.stringify(summary)}

Aturan Ketat:
1. Tulis narasi dalam Bahasa Indonesia yang natural untuk dibacakan keras-keras di tongkrongan.
2. Maksimal 2 sampai 3 kalimat singkat saja (padat, punchy, tidak bertele-tele).
3. DILARANG membocorkan siapa pelaku atau peran rahasia pemain yang masih hidup.
4. Jika ada victim_nickname (pada fase MORNING), sebutkan namanya sebagai korban. Jika was_saved bernilai true, ceritakan bahwa target berhasil diselamatkan penjaga.
5. Jika ada eliminated_nickname (pada fase RESOLUTION), sebutkan namanya yang tereliminasi hasil voting.
6. Langsung tulis teks narasinya saja tanpa tanda kutip atau pembuka.
`.trim();

    const response = await fetch('https://api.aivene.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'qwen4-35b-a3b',
        messages: [
          { role: 'system', content: personaInstruction },
          { role: 'user', content: userPrompt },
        ],
        stream: false,
        temperature: 0.85,
        max_completion_tokens: 220,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Aivene API error (${response.status}): ${errText}`);
    }

    const result = await response.json();
    const narrative = result?.choices?.[0]?.message?.content?.trim() ?? '';

    return new Response(
      JSON.stringify({ narrative }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghasilkan narasi AI.';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
