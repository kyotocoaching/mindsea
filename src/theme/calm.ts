export const QUICK_EMOJIS = ["😌", "🙂", "😐", "🌊", "☀️", "🌙", "🫧"];

/** 波の「種類」を選ぶための、ゆるい語彙。自己申告のみ、AIが推測することはしない。 */
export const EMOTION_TYPES = ["不安", "恐れ", "怒り", "悲しみ", "焦り", "嫉妬", "嬉しい", "安心", "高ぶり", "その他"];

export const HABIT_COLOR_CLASSES: Record<string, { bg: string; ring: string; text: string }> = {
  sun: { bg: "bg-sun-300/20", ring: "ring-sun-300/40", text: "text-sun-200" },
  foam: { bg: "bg-foam-200/15", ring: "ring-foam-200/40", text: "text-foam-100" },
  mist: { bg: "bg-mist-300/20", ring: "ring-mist-300/40", text: "text-foam-200" },
  deep: { bg: "bg-deep-500/30", ring: "ring-mist-400/40", text: "text-foam-200" },
};
