import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useGame } from '../lib/store';
import { fetchDaily } from '../lib/daily';
import { CountryShape } from '../components/CountryShape';
import { supabase } from '../lib/supabase';

const CHOICES: Record<string, string[]> = {
  USA: ['United States','France','Brazil','Egypt'],
  FRA: ['France','United States','Japan','Australia'],
  BRA: ['Brazil','France','Egypt','Japan'],
  EGY: ['Egypt','France','United States','Australia'],
  JPN: ['Japan','Brazil','Egypt','France'],
  AUS: ['Australia','United States','Japan','Brazil'],
};

const NAME_BY_ISO: Record<string,string> = {
  USA:'United States', FRA:'France', BRA:'Brazil', EGY:'Egypt', JPN:'Japan', AUS:'Australia'
};

export default function Daily() {
  const { guesses, addGuess, score, setScore, reset } = useGame();
  const [iso, setIso] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<'idle' | 'win' | 'lose'>('idle');
  const [streak, setStreak] = useState<number | null>(null);
  const maxGuesses = 6;

  useEffect(() => {
    (async () => {
      setLoading(true);
      const d = await fetchDaily();
      setIso(d.iso);
      setLoading(false);
    })();
  }, []);

  if (loading || !iso) {
    return <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator /></View>;
  }

  const answerName = NAME_BY_ISO[iso];
  const choices = CHOICES[iso] || [answerName];

  async function submitAttempt(finalResult: 'win'|'lose') {
    try {
      // ensure app_user row exists (requires auth session in real app)
      await supabase.rpc('ensure_app_user');
      const { data, error } = await supabase.rpc('record_attempt', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_mode: 'daily',
        p_date: new Date().toISOString().slice(0,10),
        p_iso_guess: iso,
        p_correct: finalResult === 'win',
        p_guesses: JSON.stringify(guesses),
        p_score: score
      });
      if (error) throw error;
      if (data && data.length > 0) setStreak((data[0] as any).streak);
    } catch (e:any) {
      console.warn('record_attempt failed', e?.message);
      Alert.alert('Saved locally', 'Could not sync attempt (dev mode).');
    }
  }

  async function guess(name: string) {
    if (result !== 'idle') return;
    addGuess(name);
    if (name === answerName) {
      setResult('win');
      await submitAttempt('win');
    } else if (guesses.length + 1 >= maxGuesses) {
      setResult('lose');
      await submitAttempt('lose');
    } else {
      setScore(Math.max(0, score - 10));
    }
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: '700' }}>Country of the Day</Text>
      <CountryShape iso={iso} />
      <View style={{ gap: 8 }}>
        {choices.map((c) => (
          <Pressable key={c} onPress={() => guess(c)} style={{ padding: 12, backgroundColor: '#e2e8f0', borderRadius: 10, opacity: guesses.includes(c) ? 0.6 : 1 }}>
            <Text>{c}</Text>
          </Pressable>
        ))}
      </View>
      <Text>Score: {score}  {streak!==null ? `· Streak: ${streak}` : ''}</Text>
      {result !== 'idle' && (
        <View style={{ padding: 12, backgroundColor: '#ecfeff', borderRadius: 12 }}>
          <Text style={{ fontWeight: '600' }}>{result === 'win' ? 'Nice!' : 'Good try'}</Text>
          <Text>Answer: {answerName}</Text>
        </View>
      )}
    </View>
  );
}
