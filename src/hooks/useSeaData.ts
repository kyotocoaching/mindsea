import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/schema";
import { getFirstEmotionAt, listEmotionPoints, listLogsForHabit } from "../db/repo";

export function useHabits() {
  return useLiveQuery(async () => {
    const all = await db.habits.orderBy("createdAt").toArray();
    return all.filter((h) => !h.archived);
  }, []);
}

export function useChains() {
  return useLiveQuery(() => db.chains.orderBy("createdAt").toArray(), []);
}

export function useActiveChainId() {
  return useLiveQuery(() => db.settings.get("singleton").then((row) => row?.activeChainId ?? null), []);
}

export function useTodayLogs() {
  return useLiveQuery(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return db.logs.where("at").aboveOrEqual(start.getTime()).toArray();
  }, []);
}

export function useWeeklyReflections() {
  return useLiveQuery(() => db.weeklyReflections.orderBy("at").reverse().toArray(), []);
}

export function useLogsForHabit(habitId: number | undefined) {
  return useLiveQuery(() => (habitId == null ? Promise.resolve([]) : listLogsForHabit(habitId)), [habitId]);
}

export function useAllLogs() {
  return useLiveQuery(() => db.logs.toArray(), []);
}

export function useEmotionPoints(windowDays = 30) {
  return useLiveQuery(() => listEmotionPoints(windowDays), [windowDays]);
}

export function useFirstEmotionAt() {
  return useLiveQuery(() => getFirstEmotionAt(), []);
}
