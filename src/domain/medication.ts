export type DoseStatus = 'onTime' | 'late' | 'missed';

export type MedicationSettings = {
  doseTime: string;
  configuredAt: string;
};

export type DoseRecord = {
  id: string;
  scheduledAt: string;
  takenAt?: string;
  status: DoseStatus;
};

export type CurrentDoseStatus =
  | { kind: 'unconfigured' }
  | { kind: 'upcoming'; scheduledAt: Date; remainingMs: number }
  | { kind: 'due'; scheduledAt: Date; minutesSinceScheduled: number }
  | { kind: 'late'; scheduledAt: Date; minutesSinceScheduled: number }
  | { kind: 'taken'; record: DoseRecord }
  | { kind: 'missed'; record: DoseRecord };

export type DoseSummary = {
  onTime: number;
  late: number;
  missed: number;
};

const ONE_HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function createDefaultSettings(now = new Date()): MedicationSettings {
  return {
    doseTime: '08:00',
    configuredAt: now.toISOString(),
  };
}

export function normalizeDoseTime(hours: number, minutes: number) {
  const normalizedHours = wrap(hours, 24);
  const normalizedMinutes = wrap(minutes, 60);

  return `${String(normalizedHours).padStart(2, '0')}:${String(normalizedMinutes).padStart(2, '0')}`;
}

export function parseDoseTime(doseTime: string) {
  const [hours = '8', minutes = '0'] = doseTime.split(':');

  return {
    hours: clamp(Number.parseInt(hours, 10) || 0, 0, 23),
    minutes: clamp(Number.parseInt(minutes, 10) || 0, 0, 59),
  };
}

export function getTodayScheduledDose(settings: MedicationSettings, now = new Date()) {
  return getScheduledDoseForDate(settings, now);
}

export function getNextScheduledDose(settings: MedicationSettings, now = new Date()) {
  const firstScheduledDose = getFirstScheduledDose(settings);
  const todayScheduledDose = getTodayScheduledDose(settings, now);

  if (todayScheduledDose.getTime() < firstScheduledDose.getTime()) {
    return firstScheduledDose;
  }

  if (now.getTime() < todayScheduledDose.getTime()) {
    return todayScheduledDose;
  }

  return addDays(todayScheduledDose, 1);
}

export function getCurrentDoseStatus(
  settings: MedicationSettings | null,
  records: DoseRecord[],
  now = new Date()
): CurrentDoseStatus {
  if (!settings) {
    return { kind: 'unconfigured' };
  }

  const firstScheduledDose = getFirstScheduledDose(settings);

  if (now.getTime() < firstScheduledDose.getTime()) {
    return {
      kind: 'upcoming',
      scheduledAt: firstScheduledDose,
      remainingMs: firstScheduledDose.getTime() - now.getTime(),
    };
  }

  const todayScheduledDose = getTodayScheduledDose(settings, now);

  if (todayScheduledDose.getTime() < firstScheduledDose.getTime()) {
    return {
      kind: 'upcoming',
      scheduledAt: firstScheduledDose,
      remainingMs: firstScheduledDose.getTime() - now.getTime(),
    };
  }

  const todayRecord = findRecordForScheduledAt(records, todayScheduledDose);

  if (todayRecord?.status === 'missed') {
    return { kind: 'missed', record: todayRecord };
  }

  if (todayRecord) {
    return { kind: 'taken', record: todayRecord };
  }

  if (now.getTime() < todayScheduledDose.getTime()) {
    return {
      kind: 'upcoming',
      scheduledAt: todayScheduledDose,
      remainingMs: todayScheduledDose.getTime() - now.getTime(),
    };
  }

  const minutesSinceScheduled = Math.floor((now.getTime() - todayScheduledDose.getTime()) / 60000);

  if (now.getTime() - todayScheduledDose.getTime() <= ONE_HOUR_MS) {
    return { kind: 'due', scheduledAt: todayScheduledDose, minutesSinceScheduled };
  }

  return { kind: 'late', scheduledAt: todayScheduledDose, minutesSinceScheduled };
}

export function markDoseAsTaken(
  settings: MedicationSettings,
  records: DoseRecord[],
  now = new Date()
) {
  const firstScheduledDose = getFirstScheduledDose(settings);
  const todayScheduledDose = getTodayScheduledDose(settings, now);
  const scheduledAt = todayScheduledDose.getTime() < firstScheduledDose.getTime()
    ? firstScheduledDose
    : todayScheduledDose;

  if (now.getTime() < scheduledAt.getTime()) {
    return records;
  }

  const existingRecord = findRecordForScheduledAt(records, scheduledAt);

  if (existingRecord) {
    return records;
  }

  const status: DoseStatus = now.getTime() - scheduledAt.getTime() <= ONE_HOUR_MS ? 'onTime' : 'late';
  const nextRecord: DoseRecord = {
    id: getDoseId(scheduledAt),
    scheduledAt: scheduledAt.toISOString(),
    takenAt: now.toISOString(),
    status,
  };

  return sortRecords([...records, nextRecord]);
}

export function markMissedDoses(
  settings: MedicationSettings,
  records: DoseRecord[],
  now = new Date()
) {
  const nextRecords = [...records];
  const firstScheduledDose = getFirstScheduledDose(settings);
  const todayScheduledDose = getTodayScheduledDose(settings, now);
  const currentActiveDose = now.getTime() >= todayScheduledDose.getTime()
    ? todayScheduledDose
    : addDays(todayScheduledDose, -1);

  for (
    let scheduledAt = new Date(firstScheduledDose);
    scheduledAt.getTime() < currentActiveDose.getTime();
    scheduledAt = addDays(scheduledAt, 1)
  ) {
    if (!findRecordForScheduledAt(nextRecords, scheduledAt)) {
      nextRecords.push({
        id: getDoseId(scheduledAt),
        scheduledAt: scheduledAt.toISOString(),
        status: 'missed',
      });
    }
  }

  return sortRecords(nextRecords);
}

export function getSummary(records: DoseRecord[]): DoseSummary {
  return records.reduce<DoseSummary>(
    (summary, record) => ({
      ...summary,
      [record.status]: summary[record.status] + 1,
    }),
    { onTime: 0, late: 0, missed: 0 }
  );
}

export function formatTime(date: Date) {
  return new Intl.DateTimeFormat('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatCountdown(milliseconds: number) {
  const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function getStatusLabel(status: DoseStatus) {
  switch (status) {
    case 'onTime':
      return 'O czasie';
    case 'late':
      return 'Z opóźnieniem';
    case 'missed':
      return 'Pominięto';
  }
}

function getFirstScheduledDose(settings: MedicationSettings) {
  const configuredAt = new Date(settings.configuredAt);
  const configuredDateDose = getScheduledDoseForDate(settings, configuredAt);

  if (configuredDateDose.getTime() < configuredAt.getTime()) {
    return addDays(configuredDateDose, 1);
  }

  return configuredDateDose;
}

function getScheduledDoseForDate(settings: MedicationSettings, date: Date) {
  const { hours, minutes } = parseDoseTime(settings.doseTime);
  const scheduledAt = new Date(date);

  scheduledAt.setHours(hours, minutes, 0, 0);

  return scheduledAt;
}

function findRecordForScheduledAt(records: DoseRecord[], scheduledAt: Date) {
  const doseId = getDoseId(scheduledAt);

  return records.find((record) => record.id === doseId);
}

function getDoseId(scheduledAt: Date) {
  const year = scheduledAt.getFullYear();
  const month = String(scheduledAt.getMonth() + 1).padStart(2, '0');
  const day = String(scheduledAt.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date.getTime() + days * DAY_MS);
  nextDate.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());

  return nextDate;
}

function sortRecords(records: DoseRecord[]) {
  return [...records].sort(
    (left, right) => new Date(right.scheduledAt).getTime() - new Date(left.scheduledAt).getTime()
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function wrap(value: number, max: number) {
  return ((value % max) + max) % max;
}