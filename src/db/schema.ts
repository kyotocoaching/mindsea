import Dexie, { type EntityTable } from "dexie";
import type { AppSettings, Chain, Habit, Log, WeeklyReflection } from "../types";

// すべてスマホの中だけ。ログインもサーバーも無い、完全にプライベートな器。
class SeaDB extends Dexie {
  habits!: EntityTable<Habit, "id">;
  chains!: EntityTable<Chain, "id">;
  logs!: EntityTable<Log, "id">;
  weeklyReflections!: EntityTable<WeeklyReflection, "id">;
  settings!: EntityTable<AppSettings, "id">;

  constructor() {
    super("sea-db");
    this.version(1).stores({
      habits: "++id, archived, createdAt",
      chains: "++id, createdAt",
      logs: "++id, habitId, chainId, at",
      reflections: "++id, at, forLogId",
    });
    this.version(2).stores({
      habits: "++id, archived, createdAt",
      chains: null,
      logs: "++id, habitId, at",
      reflections: "++id, at, forLogId",
    });
    // 時間軸グリッドをやめ、自由に並び替えられる鎖に戻す。時間帯には縛られない。
    this.version(3).stores({
      habits: "++id, archived, createdAt",
      chains: "++id, createdAt",
      logs: "++id, habitId, chainId, at",
      reflections: "++id, at, forLogId",
    });
    // 複数の流れを保存し、今使う一つだけを切り替えて表示できるように。
    this.version(4).stores({
      habits: "++id, archived, createdAt",
      chains: "++id, createdAt",
      logs: "++id, habitId, chainId, at",
      reflections: "++id, at, forLogId",
      settings: "id",
    });
    // ランダムな1週間前の振り返りをやめ、カレンダー（今日が既定）＋金曜の週の振り返りに一本化。
    this.version(5).stores({
      habits: "++id, archived, createdAt",
      chains: "++id, createdAt",
      logs: "++id, habitId, chainId, at",
      reflections: null,
      weeklyReflections: "++id, weekKey, at",
      settings: "id",
    });
  }
}

export const db = new SeaDB();
