import type { DoseRecord, MedicationSettings } from '@/domain/medication';

const SETTINGS_KEY = 'medication.settings';
const RECORDS_KEY = 'medication.doseRecords';

export async function loadMedicationSettings() {
  return readJson<MedicationSettings | null>(SETTINGS_KEY, null);
}

export async function saveMedicationSettings(settings: MedicationSettings) {
  writeValue(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadDoseRecords() {
  return readJson<DoseRecord[]>(RECORDS_KEY, []);
}

export async function saveDoseRecords(records: DoseRecord[]) {
  writeValue(RECORDS_KEY, JSON.stringify(records));
}

function readJson<TValue>(key: string, fallback: TValue) {
  const rawValue = readValue(key);

  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as TValue;
  } catch {
    return fallback;
  }
}

function readValue(key: string) {
  if (typeof globalThis.localStorage === 'undefined') {
    return null;
  }

  return globalThis.localStorage.getItem(key);
}

function writeValue(key: string, value: string) {
  if (typeof globalThis.localStorage === 'undefined') {
    return;
  }

  globalThis.localStorage.setItem(key, value);
}