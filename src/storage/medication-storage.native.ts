import Storage from 'expo-sqlite/kv-store';

import type { DoseRecord, MedicationSettings } from '@/domain/medication';

const SETTINGS_KEY = 'medication.settings';
const RECORDS_KEY = 'medication.doseRecords';

export async function loadMedicationSettings() {
  return readJson<MedicationSettings | null>(SETTINGS_KEY, null);
}

export async function saveMedicationSettings(settings: MedicationSettings) {
  await Storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadDoseRecords() {
  return readJson<DoseRecord[]>(RECORDS_KEY, []);
}

export async function saveDoseRecords(records: DoseRecord[]) {
  await Storage.setItem(RECORDS_KEY, JSON.stringify(records));
}

async function readJson<TValue>(key: string, fallback: TValue) {
  const rawValue = await Storage.getItem(key);

  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as TValue;
  } catch {
    return fallback;
  }
}