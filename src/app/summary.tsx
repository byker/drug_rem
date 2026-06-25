import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing, type ThemeColor } from '@/constants/theme';
import { formatDate, formatTime, getStatusLabel, type DoseStatus } from '@/domain/medication';
import { useMedication } from '@/hooks/use-medication';
import { useTheme } from '@/hooks/use-theme';

export default function SummaryScreen() {
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const { isLoading, records, summary } = useMedication();
  const recentRecords = records.slice(0, 7);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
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
          <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>Podsumowanie</Text>
          <Text style={[styles.title, { color: theme.text }]}>Historia dawek</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="O czasie" value={summary.onTime} status="onTime" />
          <StatCard label="Opóźnione" value={summary.late} status="late" />
          <StatCard label="Pominięte" value={summary.missed} status="missed" />
        </View>

        <View style={[styles.historyCard, { backgroundColor: theme.backgroundElement }]}> 
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Ostatnie wpisy</Text>
          {recentRecords.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Brak zapisanych dawek. Pierwszy wpis pojawi się po potwierdzeniu lub pominięciu dawki.</Text>
          ) : (
            recentRecords.map((record) => (
              <View key={record.id} style={[styles.recordRow, { borderColor: theme.border }]}> 
                <StatusIcon status={record.status} />
                <View style={styles.recordContent}>
                  <Text style={[styles.recordTitle, { color: theme.text }]}>{getStatusLabel(record.status)}</Text>
                  <Text style={[styles.recordMeta, { color: theme.textSecondary }]}>Plan: {formatDate(new Date(record.scheduledAt))}, {formatTime(new Date(record.scheduledAt))}</Text>
                  {record.takenAt ? (
                    <Text style={[styles.recordMeta, { color: theme.textSecondary }]}>Przyjęto: {formatTime(new Date(record.takenAt))}</Text>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

type StatCardProps = {
  label: string;
  value: number;
  status: DoseStatus;
};

function StatCard({ label, value, status }: StatCardProps) {
  const theme = useTheme();
  const tone = getTone(status);

  return (
    <View style={[styles.statCard, { backgroundColor: theme.backgroundElement }]}> 
      <View style={[styles.statIcon, { backgroundColor: theme[tone.container as ThemeColor] }]}> 
        <SymbolView name={tone.symbol} tintColor={theme[tone.foreground as ThemeColor]} size={20} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
    </View>
  );
}

function StatusIcon({ status }: { status: DoseStatus }) {
  const theme = useTheme();
  const tone = getTone(status);

  return (
    <View style={[styles.rowIcon, { backgroundColor: theme[tone.container as ThemeColor] }]}> 
      <SymbolView name={tone.symbol} tintColor={theme[tone.foreground as ThemeColor]} size={18} />
    </View>
  );
}

function getTone(status: DoseStatus) {
  switch (status) {
    case 'onTime':
      return { container: 'successContainer', foreground: 'onSuccessContainer', symbol: 'checkmark.circle.fill' as const };
    case 'late':
      return { container: 'warningContainer', foreground: 'onWarningContainer', symbol: 'clock.badge.exclamationmark.fill' as const };
    case 'missed':
      return { container: 'dangerContainer', foreground: 'onDangerContainer', symbol: 'xmark.circle.fill' as const };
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
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  statCard: {
    flex: 1,
    minHeight: 148,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.one,
    justifyContent: 'center',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  historyCard: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 20,
  },
  recordRow: {
    borderTopWidth: 1,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordContent: {
    flex: 1,
  },
  recordTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
  },
  recordMeta: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
});