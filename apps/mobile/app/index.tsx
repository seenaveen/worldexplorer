import React, { useMemo } from 'react';
import { View, Text, Pressable, FlatList, Appearance } from 'react-native';
import { Link } from 'expo-router';
import { useThemePref } from '../lib/theme';

const COUNTRIES = [
  { iso: 'USA', name: 'United States' },
  { iso: 'FRA', name: 'France' },
  { iso: 'BRA', name: 'Brazil' },
  { iso: 'EGY', name: 'Egypt' },
  { iso: 'JPN', name: 'Japan' },
  { iso: 'AUS', name: 'Australia' },
];

function seededPick(dateStr: string, bucket: string) {
  const s = `${dateStr}|${bucket}|WEA`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const idx = h % COUNTRIES.length;
  return COUNTRIES[idx];
}

export default function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const answer = useMemo(() => seededPick(today, tz), [today, tz]);
  const { dark, pref, setPref } = useThemePref();

  const bg = { backgroundColor: dark ? '#0f172a' : '#ffffff' };
  const fg = { color: dark ? '#e2e8f0' : '#0f172a' };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: 'center', ...bg }}>
      <Text style={{ fontSize: 28, fontWeight: '700', ...fg }}>World Explorers</Text>
      <Text style={{ ...fg }}>Daily puzzle is ready. Can you guess the country from its shape?</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={() => setPref('light')} style={{ padding:8, backgroundColor:'#e2e8f0', borderRadius:8 }}><Text>Light</Text></Pressable>
        <Pressable onPress={() => setPref('dark')} style={{ padding:8, backgroundColor:'#e2e8f0', borderRadius:8 }}><Text>Dark</Text></Pressable>
        <Pressable onPress={() => setPref('system')} style={{ padding:8, backgroundColor:'#e2e8f0', borderRadius:8 }}><Text>System</Text></Pressable>
      </View>
      <Link href="/daily" asChild>
        <Pressable style={{ padding: 12, backgroundColor: '#0f766e', borderRadius: 12 }}><Text style={{ color: 'white', textAlign: 'center' }}>Play Daily</Text></Pressable>
      </Link>
      <Link href="/practice" asChild>
        <Pressable style={{ padding: 12, backgroundColor: '#e2e8f0', borderRadius: 12 }}><Text style={{ textAlign: 'center' }}>Practice (Pro)</Text></Pressable>
      </Link>
      <Text style={{ marginTop: 24, fontWeight: '600', ...fg }}>Today’s (demo): {answer.name}</Text>
      <FlatList
        data={COUNTRIES}
        keyExtractor={(item) => item.iso}
        renderItem={({ item }) => <Text style={{ color: dark ? '#94a3b8' : '#64748b' }}>{item.name}</Text>}
      />
    </View>
  );
}
