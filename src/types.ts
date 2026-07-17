// このアプリの中心的な型。
// 気持ちは自動で言葉に変換しない。毎回、自分の言葉で残す。

/** 輪 = ひとつの習慣。鎖の中の一石。 */
export interface Habit {
  id: number;
  name: string;
  emoji: string;
  /** Tailwindのユーティリティに使う淡いアクセント色（例: "sun" | "foam" | "mist"） */
  color: HabitColor;
  createdAt: number;
  archived: boolean;
}

export type HabitColor = "sun" | "foam" | "mist" | "deep";

/** 鎖 = 輪を自由につなげ、並び替えられる、ひとつの流れ。時間帯には縛られない。 */
export interface Chain {
  id: number;
  name: string;
  habitIds: number[];
  createdAt: number;
}

/** 一滴 = 輪を通った直後に残す、心の記録。 */
export interface Log {
  id: number;
  habitId?: number;
  chainId?: number;
  at: number;
  emoji?: string;
  note?: string;
  /** 感情の種類（不安・怒りなど）。自己申告、AIによる推測はしない。 */
  emotionType?: string;
  /** 感情の強さ、1〜10。自分で選ぶ数字。波の高さの元になる。 */
  intensity?: number;
}

/** 週の振り返り = 金曜日に、その週を読み返して残す一言。 */
export interface WeeklyReflection {
  id: number;
  /** その週の月曜日の日付（例: "2026-07-13"） */
  weekKey: string;
  at: number;
  note: string;
}

/** アプリ全体の設定。今は「今どの流れを使っているか」だけを覚えておく、単一行の器。 */
export interface AppSettings {
  id: string;
  activeChainId: number | null;
}
