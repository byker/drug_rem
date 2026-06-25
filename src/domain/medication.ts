export type DoseStatus = "onTime" | "late" | "missed";

export type MedicationSettings = {
  doseTimes: string[];
  configuredAt: string;
};

type StoredMedicationSettings = MedicationSettings & {
  doseTime?: string;
};

export type DoseRecord = {
  id: string;
  scheduledAt: string;
  takenAt?: string;
  status: DoseStatus;
};

export type CurrentDoseStatus =
  | { kind: "unconfigured" }
  | { kind: "upcoming"; scheduledAt: Date; remainingMs: number }
  | { kind: "due"; scheduledAt: Date; minutesSinceScheduled: number }
  | { kind: "late"; scheduledAt: Date; minutesSinceScheduled: number }
  | { kind: "taken"; record: DoseRecord }
  | { kind: "missed"; record: DoseRecord };

export type DoseSummary = {
  onTime: number;
  late: number;
  missed: number;
};

const ONE_HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function createDefaultSettings(now = new Date()): MedicationSettings {
  return {
    doseTimes: ["08:00"],
    configuredAt: now.toISOString(),
  };
}

export function normalizeMedicationSettings(
  settings: StoredMedicationSettings | null,
  now = new Date(),
): MedicationSettings | null {
  if (!settings) {
    return null;
  }

  const doseTimes = normalizeDoseTimes(
    settings.doseTimes ?? (settings.doseTime ? [settings.doseTime] : []),
  );

  if (doseTimes.length === 0) {
    return null;
  }

  return {
    configuredAt: settings.configuredAt ?? now.toISOString(),
    doseTimes,
  };
}

export function normalizeDoseTimes(doseTimes: string[]) {
  const normalizedDoseTimes = doseTimes.map((doseTime) => {
    const { hours, minutes } = parseDoseTime(doseTime);

    return normalizeDoseTime(hours, minutes);
  });

  return Array.from(new Set(normalizedDoseTimes)).sort();
}

export function normalizeDoseTime(hours: number, minutes: number) {
  const normalizedHours = wrap(hours, 24);
  const normalizedMinutes = wrap(minutes, 60);

  return `${String(normalizedHours).padStart(2, "0")}:${String(normalizedMinutes).padStart(2, "0")}`;
}

export function parseDoseTime(doseTime: string) {
  const [hours = "8", minutes = "0"] = doseTime.split(":");

  return {
    hours: clamp(Number.parseInt(hours, 10) || 0, 0, 23),
    minutes: clamp(Number.parseInt(minutes, 10) || 0, 0, 59),
  };
}

export function getTodayScheduledDose(
  settings: MedicationSettings,
  now = new Date(),
) {
  return getCurrentActiveDose(settings, now) ?? getFirstScheduledDose(settings);
}

export function getNextScheduledDose(
  settings: MedicationSettings,
  now = new Date(),
) {
  const firstScheduledDose = getFirstScheduledDose(settings);

  if (!firstScheduledDose || now.getTime() < firstScheduledDose.getTime()) {
    return firstScheduledDose;
  }

  return (
    getScheduledDosesAround(settings, now, 2).find(
      (scheduledAt) => scheduledAt.getTime() > now.getTime(),
    ) ?? firstScheduledDose
  );
}

export function getCurrentDoseStatus(
  settings: MedicationSettings | null,
  records: DoseRecord[],
  now = new Date(),
): CurrentDoseStatus {
  if (!settings) {
    return { kind: "unconfigured" };
  }

  const firstScheduledDose = getFirstScheduledDose(settings);

  if (!firstScheduledDose) {
    return { kind: "unconfigured" };
  }

  if (now.getTime() < firstScheduledDose.getTime()) {
    return {
      kind: "upcoming",
      scheduledAt: firstScheduledDose,
      remainingMs: firstScheduledDose.getTime() - now.getTime(),
    };
  }

  const activeScheduledDose = getCurrentActiveDose(settings, now);

  if (!activeScheduledDose) {
    const nextScheduledDose = getNextScheduledDose(settings, now);

    if (!nextScheduledDose) {
      return { kind: "unconfigured" };
    }

    return {
      kind: "upcoming",
      scheduledAt: nextScheduledDose,
      remainingMs: nextScheduledDose.getTime() - now.getTime(),
    };
  }

  const activeRecord = findRecordForScheduledAt(records, activeScheduledDose);

  if (activeRecord?.status === "missed") {
    return { kind: "missed", record: activeRecord };
  }

  if (activeRecord) {
    return { kind: "taken", record: activeRecord };
  }

  const minutesSinceScheduled = Math.floor(
    (now.getTime() - activeScheduledDose.getTime()) / 60000,
  );

  if (now.getTime() - activeScheduledDose.getTime() <= ONE_HOUR_MS) {
    return {
      kind: "due",
      scheduledAt: activeScheduledDose,
      minutesSinceScheduled,
    };
  }

  return {
    kind: "late",
    scheduledAt: activeScheduledDose,
    minutesSinceScheduled,
  };
}

export function markDoseAsTaken(
  settings: MedicationSettings,
  records: DoseRecord[],
  now = new Date(),
) {
  const scheduledAt = getCurrentActiveDose(settings, now);

  if (!scheduledAt || now.getTime() < scheduledAt.getTime()) {
    return records;
  }

  const existingRecord = findRecordForScheduledAt(records, scheduledAt);

  if (existingRecord) {
    return records;
  }

  const status: DoseStatus =
    now.getTime() - scheduledAt.getTime() <= ONE_HOUR_MS ? "onTime" : "late";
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
  now = new Date(),
) {
  const nextRecords = [...records];
  const firstScheduledDose = getFirstScheduledDose(settings);
  const currentActiveDose = getCurrentActiveDose(settings, now);

  if (!firstScheduledDose || !currentActiveDose) {
    return sortRecords(nextRecords);
  }

  for (const scheduledAt of getScheduledDosesBetween(
    settings,
    firstScheduledDose,
    currentActiveDose,
  )) {
    if (!findRecordForScheduledAt(nextRecords, scheduledAt)) {
      nextRecords.push({
        id: getDoseId(scheduledAt),
        scheduledAt: scheduledAt.toISOString(),
        status: "missed",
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
    { onTime: 0, late: 0, missed: 0 },
  );
}

export function formatTime(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function formatCountdown(milliseconds: number) {
  const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getStatusLabel(status: DoseStatus) {
  switch (status) {
    case "onTime":
      return "O czasie";
    case "late":
      return "Z opóźnieniem";
    case "missed":
      return "Pominięto";
  }
}

function getFirstScheduledDose(settings: MedicationSettings) {
  const configuredAt = new Date(settings.configuredAt);
  const scheduledDoses = getScheduledDosesAround(settings, configuredAt, 2);

  return (
    scheduledDoses.find(
      (scheduledAt) => scheduledAt.getTime() >= configuredAt.getTime(),
    ) ?? null
  );
}

function getCurrentActiveDose(settings: MedicationSettings, now: Date) {
  const firstScheduledDose = getFirstScheduledDose(settings);

  if (!firstScheduledDose || now.getTime() < firstScheduledDose.getTime()) {
    return null;
  }

  return (
    getScheduledDosesAround(settings, now, 2)
      .filter((scheduledAt) => scheduledAt.getTime() <= now.getTime())
      .at(-1) ?? null
  );
}

function getScheduledDosesForDate(settings: MedicationSettings, date: Date) {
  return normalizeDoseTimes(settings.doseTimes).map((doseTime) => {
    const { hours, minutes } = parseDoseTime(doseTime);
    const scheduledAt = new Date(date);

    scheduledAt.setHours(hours, minutes, 0, 0);

    return scheduledAt;
  });
}

function getScheduledDosesAround(
  settings: MedicationSettings,
  date: Date,
  daysAround: number,
) {
  const scheduledDoses: Date[] = [];

  for (let offset = -daysAround; offset <= daysAround; offset += 1) {
    scheduledDoses.push(
      ...getScheduledDosesForDate(settings, addDays(date, offset)),
    );
  }

  return scheduledDoses.sort((left, right) => left.getTime() - right.getTime());
}

function getScheduledDosesBetween(
  settings: MedicationSettings,
  start: Date,
  end: Date,
) {
  const scheduledDoses: Date[] = [];

  for (
    let date = startOfDay(start);
    date.getTime() <= end.getTime();
    date = addDays(date, 1)
  ) {
    scheduledDoses.push(...getScheduledDosesForDate(settings, date));
  }

  return scheduledDoses
    .filter(
      (scheduledAt) =>
        scheduledAt.getTime() >= start.getTime() &&
        scheduledAt.getTime() < end.getTime(),
    )
    .sort((left, right) => left.getTime() - right.getTime());
}

function findRecordForScheduledAt(records: DoseRecord[], scheduledAt: Date) {
  const doseId = getDoseId(scheduledAt);

  return records.find((record) => record.id === doseId);
}

function getDoseId(scheduledAt: Date) {
  const year = scheduledAt.getFullYear();
  const month = String(scheduledAt.getMonth() + 1).padStart(2, "0");
  const day = String(scheduledAt.getDate()).padStart(2, "0");
  const hours = String(scheduledAt.getHours()).padStart(2, "0");
  const minutes = String(scheduledAt.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}-${hours}:${minutes}`;
}

function startOfDay(date: Date) {
  const nextDate = new Date(date);

  nextDate.setHours(0, 0, 0, 0);

  return nextDate;
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date.getTime() + days * DAY_MS);
  nextDate.setHours(
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );

  return nextDate;
}

function sortRecords(records: DoseRecord[]) {
  return [...records].sort(
    (left, right) =>
      new Date(right.scheduledAt).getTime() -
      new Date(left.scheduledAt).getTime(),
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function wrap(value: number, max: number) {
  return ((value % max) + max) % max;
}
