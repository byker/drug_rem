import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { createDefaultSettings, normalizeDoseTime, normalizeDoseTimes, parseDoseTime } from '@/domain/medication';
import { useMedication } from '@/hooks/use-medication';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const safeAreaInsets = useSafeAreaInsets();
  const { isLoading, settings, saveDoseTimes } = useMedication();
  const activeSettings = settings ?? createDefaultSettings();
  const doseTimes = activeSettings.doseTimes.length > 0 ? activeSettings.doseTimes : ['08:00'];
  const [draftDoseTime, setDraftDoseTime] = useState<string | null>(null);
  const doseTime = draftDoseTime ?? getNextSuggestedDoseTime(doseTimes);
  const { hours, minutes } = parseDoseTime(doseTime);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  async function handleSave() {
    await saveDoseTimes([...doseTimes, doseTime]);
    setDraftDoseTime(null);
    router.navigate('/');
  }

  async function removeDoseTime(doseTimeToRemove: string) {
    const nextDoseTimes = doseTimes.filter((savedDoseTime) => savedDoseTime !== doseTimeToRemove);

    await saveDoseTimes(nextDoseTimes);
  }

  function changeHours(nextHours: number) {
    setDraftDoseTime(normalizeDoseTime(nextHours, minutes));
  }

  function changeMinutes(nextMinutes: number) {
    setDraftDoseTime(normalizeDoseTime(hours, nextMinutes));
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: safeAreaInsets.top + Spacing.three,
          paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.four,
        },
      ]}>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>Ustawienia</Text>
          <Text style={[styles.title, { color: theme.text }]}>Godzina przyjęcia leku</Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}> 
          <View style={[styles.iconBadge, { backgroundColor: theme.primary }]}> 
            <SymbolView name="pills.fill" tintColor={theme.onPrimary} size={28} />
          </View>

          <Text style={[styles.currentTime, { color: theme.text }]}>{doseTime}</Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>Codzienna dawka będzie sprawdzana lokalnie na tym urządzeniu.</Text>

          <View style={styles.savedTimesList}>
            {doseTimes.map((savedDoseTime) => (
              <View key={savedDoseTime} style={[styles.savedTimeRow, { borderColor: theme.border }]}> 
                <View>
                  <Text style={[styles.savedTimeLabel, { color: theme.textSecondary }]}>Dawka</Text>
                  <Text style={[styles.savedTimeValue, { color: theme.text }]}>{savedDoseTime}</Text>
                </View>
                {doseTimes.length > 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Usuń dawkę ${savedDoseTime}`}
                    onPress={() => removeDoseTime(savedDoseTime)}
                    style={({ pressed }) => [
                      styles.removeButton,
                      { backgroundColor: theme.dangerContainer, opacity: pressed ? 0.65 : 1 },
                    ]}> 
                    <Text style={[styles.removeButtonText, { color: theme.onDangerContainer }]}>Usuń</Text>
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>

          <View style={styles.pickerGrid}>
            <TimeColumn
              label="Godzina"
              value={hours}
              onDecrease={() => changeHours(hours - 1)}
              onIncrease={() => changeHours(hours + 1)}
            />
            <TimeColumn
              label="Minuty"
              value={minutes}
              onDecrease={() => changeMinutes(minutes - 5)}
              onIncrease={() => changeMinutes(minutes + 5)}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleSave}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: theme.primary, opacity: pressed ? 0.78 : 1 },
            ]}>
            <Text style={[styles.primaryButtonText, { color: theme.onPrimary }]}>Dodaj dawkę</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

function getNextSuggestedDoseTime(doseTimes: string[]) {
  const lastDoseTime = normalizeDoseTimes(doseTimes).at(-1) ?? '08:00';
  const { hours, minutes } = parseDoseTime(lastDoseTime);

  return normalizeDoseTime(hours + 8, minutes);
}

type TimeColumnProps = {
  label: string;
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

function TimeColumn({ label, value, onDecrease, onIncrease }: TimeColumnProps) {
  const theme = useTheme();

  return (
    <View style={[styles.timeColumn, { borderColor: theme.border }]}> 
      <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onIncrease}
        style={({ pressed }) => [styles.stepperButton, { opacity: pressed ? 0.65 : 1 }]}> 
        <SymbolView name="chevron.up" tintColor={theme.primary} size={22} />
      </Pressable>
      <Text style={[styles.timeValue, { color: theme.text }]}>{String(value).padStart(2, '0')}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onDecrease}
        style={({ pressed }) => [styles.stepperButton, { opacity: pressed ? 0.65 : 1 }]}> 
        <SymbolView name="chevron.down" tintColor={theme.primary} size={22} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  safeArea: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.one,
    marginTop: Spacing.six,
  },
  eyebrow: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentTime: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '700',
  },
  description: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  savedTimesList: {
    alignSelf: 'stretch',
    gap: Spacing.two,
  },
  savedTimeRow: {
    minHeight: 60,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savedTimeLabel: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  savedTimeValue: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  removeButton: {
    minWidth: 68,
    height: 44,
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  pickerGrid: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignSelf: 'stretch',
  },
  timeColumn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
  },
  timeLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  stepperButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeValue: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 8,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  primaryButtonText: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
  },
});