import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing, type ThemeColor } from '@/constants/theme';
import { formatCountdown, formatDate, formatTime } from '@/domain/medication';
import { useMedication } from '@/hooks/use-medication';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const { isLoading, settings, status, takeDose } = useMedication();

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  const statusTone = getStatusTone(status.kind);
  const canConfirmDose = status.kind === 'due' || status.kind === 'late';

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
          <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>Dzisiaj</Text>
          <Text style={[styles.title, { color: theme.text }]}>Godziny przyjęcia leku</Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}> 
          <View style={[styles.iconBadge, { backgroundColor: theme[statusTone.container as ThemeColor] }]}> 
            <SymbolView name={statusTone.symbol} tintColor={theme[statusTone.foreground as ThemeColor]} size={28} />
          </View>
          <Text style={[styles.statusTitle, { color: theme.text }]}>{getStatusTitle(status)}</Text>
          <Text style={[styles.statusText, { color: theme.textSecondary }]}>{getStatusText(status)}</Text>

          {settings ? (
            <View style={[styles.scheduleRow, { borderColor: theme.border }]}> 
              <Text style={[styles.scheduleLabel, { color: theme.textSecondary }]}>Ustalone godziny przyjęcia</Text>
              <Text style={[styles.scheduleValue, { color: theme.text }]}>{settings.doseTimes.join(', ')}</Text>
            </View>
          ) : null}

          {canConfirmDose ? (
            <Pressable
              accessibilityRole="button"
              onPress={takeDose}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: theme.primary, opacity: pressed ? 0.78 : 1 },
              ]}>
              <Text style={[styles.primaryButtonText, { color: theme.onPrimary }]}>Wziąłem lek</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={[styles.secondaryCard, { backgroundColor: theme.backgroundElement }]}> 
          <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>Następna informacja</Text>
          <Text style={[styles.cardValue, { color: theme.text }]}>{getDetailText(status)}</Text>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

function getStatusTitle(status: ReturnType<typeof useMedication>['status']) {
  switch (status.kind) {
    case 'unconfigured':
      return 'Ustaw godzinę leku';
    case 'upcoming':
      return `Za ${formatCountdown(status.remainingMs)}`;
    case 'due':
      return 'Czas wziąć lek';
    case 'late':
      return 'Dawka jest opóźniona';
    case 'taken':
      return status.record.status === 'onTime' ? 'Dawka przyjęta o czasie' : 'Dawka przyjęta z opóźnieniem';
    case 'missed':
      return 'Dawka pominięta';
  }
}

function getStatusText(status: ReturnType<typeof useMedication>['status']) {
  switch (status.kind) {
    case 'unconfigured':
      return 'Przejdź do ustawień i wybierz godzinę codziennej dawki.';
    case 'upcoming':
      return `Następna godzina przyjęcia jest zaplanowana na ${formatDate(status.scheduledAt)}, ${formatTime(status.scheduledAt)}.`;
    case 'due':
      return 'Jesteś w godzinnym oknie przyjęcia dawki o czasie.';
    case 'late':
      return `Minęło ${status.minutesSinceScheduled} min od zaplanowanej godziny.`;
    case 'taken':
      return status.record.takenAt
        ? `Potwierdzono o ${formatTime(new Date(status.record.takenAt))}.`
        : 'Dzisiejsza dawka została potwierdzona.';
    case 'missed':
      return 'Nie odnotowano przyjęcia tej dawki przed kolejnym terminem.';
  }
}

function getDetailText(status: ReturnType<typeof useMedication>['status']) {
  switch (status.kind) {
    case 'unconfigured':
      return 'Brak aktywnego harmonogramu.';
    case 'upcoming':
      return `Odliczanie do ${formatTime(status.scheduledAt)}.`;
    case 'due':
      return 'Przycisk potwierdzenia jest aktywny.';
    case 'late':
      return 'Potwierdzenie zostanie zapisane jako opóźnione.';
    case 'taken':
      return 'Przycisk wróci przy następnej zaplanowanej dawce.';
    case 'missed':
      return 'Status został zapisany lokalnie w historii.';
  }
}

function getStatusTone(status: ReturnType<typeof useMedication>['status']['kind']) {
  switch (status) {
    case 'due':
    case 'upcoming':
      return { container: 'primary', foreground: 'onPrimary', symbol: 'clock.fill' as const };
    case 'late':
      return { container: 'warningContainer', foreground: 'onWarningContainer', symbol: 'clock.badge.exclamationmark.fill' as const };
    case 'taken':
      return { container: 'successContainer', foreground: 'onSuccessContainer', symbol: 'checkmark.circle.fill' as const };
    case 'missed':
      return { container: 'dangerContainer', foreground: 'onDangerContainer', symbol: 'xmark.circle.fill' as const };
    case 'unconfigured':
      return { container: 'backgroundSelected', foreground: 'textSecondary', symbol: 'calendar.badge.plus' as const };
  }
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
    minHeight: 360,
    justifyContent: 'center',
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
  statusTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusText: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  scheduleRow: {
    width: '100%',
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  scheduleValue: {
    fontSize: 22,
    lineHeight: 28,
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
  secondaryCard: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  cardLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
});
