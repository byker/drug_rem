import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import {
    createDefaultSettings,
    getCurrentDoseStatus,
    getSummary,
    markDoseAsTaken,
    markMissedDoses,
    normalizeDoseTimes,
    normalizeMedicationSettings,
    type DoseRecord,
    type MedicationSettings,
} from "@/domain/medication";
import {
    loadDoseRecords,
    loadMedicationSettings,
    saveDoseRecords,
    saveMedicationSettings,
} from "@/storage/medication-storage";

export function useMedication() {
  const [settings, setSettings] = useState<MedicationSettings | null>(null);
  const [records, setRecords] = useState<DoseRecord[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [storedSettings, storedRecords] = await Promise.all([
      loadMedicationSettings(),
      loadDoseRecords(),
    ]);
    const currentTime = new Date();
    const normalizedSettings = normalizeMedicationSettings(
      storedSettings,
      currentTime,
    );
    const nextRecords = normalizedSettings
      ? markMissedDoses(normalizedSettings, storedRecords, currentTime)
      : storedRecords;

    if (
      normalizedSettings &&
      JSON.stringify(normalizedSettings) !== JSON.stringify(storedSettings)
    ) {
      await saveMedicationSettings(normalizedSettings);
    }

    if (nextRecords.length !== storedRecords.length) {
      await saveDoseRecords(nextRecords);
    }

    setSettings(normalizedSettings);
    setRecords(nextRecords);
    setNow(currentTime);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      refresh();
    }, 0);

    return () => clearTimeout(timeout);
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const saveDoseTimes = useCallback(
    async (doseTimes: string[]) => {
      const nextSettings: MedicationSettings = settings
        ? { ...settings, doseTimes: normalizeDoseTimes(doseTimes) }
        : {
            ...createDefaultSettings(new Date()),
            doseTimes: normalizeDoseTimes(doseTimes),
          };

      await saveMedicationSettings(nextSettings);
      setSettings(nextSettings);
      await refresh();
    },
    [refresh, settings],
  );

  const takeDose = useCallback(async () => {
    if (!settings) {
      return;
    }

    const currentTime = new Date();
    const nextRecords = markDoseAsTaken(settings, records, currentTime);

    await saveDoseRecords(nextRecords);
    setRecords(nextRecords);
    setNow(currentTime);
  }, [records, settings]);

  return {
    isLoading,
    settings,
    records,
    now,
    status: getCurrentDoseStatus(settings, records, now),
    summary: getSummary(records),
    refresh,
    saveDoseTimes,
    takeDose,
  };
}
