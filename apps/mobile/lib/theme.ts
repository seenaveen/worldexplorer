import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback } from 'react';

const KEY = 'theme preference'; // 'light' | 'dark' | 'system'

export type ThemePref = 'light' | 'dark' | 'system';

export function useThemePref() {
  const system = useColorScheme();
  const [pref, setPref] = useState<ThemePref>('system');
  const [dark, setDarkState] = useState<boolean>(system === 'dark');

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setPref(saved as ThemePref);
        setDarkState(saved === 'system' ? system === 'dark' : saved === 'dark');
      }
    })();
  }, []);

  useEffect(() => {
    if (pref === 'system') setDarkState(system === 'dark');
  }, [system, pref]);

  const setPrefPersist = useCallback(async (p: ThemePref) => {
    setPref(p);
    await AsyncStorage.setItem(KEY, p);
    setDarkState(p === 'system' ? (system === 'dark') : p === 'dark');
  }, [system]);

  return { dark, pref, setPref: setPrefPersist };
}
