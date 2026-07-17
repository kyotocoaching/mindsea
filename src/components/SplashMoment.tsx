import { useEffect, useState } from "react";
import { CORE_MANTRA, CORE_SUBLINE } from "../theme/vision";

interface Props {
  onDone: () => void;
}

/** アプリを開くたびに、一瞬だけ現れる核心の一言。タップ不要、待つだけで消えていく。 */
export function SplashMoment({ onDone }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const appear = setTimeout(() => setVisible(true), 30);
    const startFade = setTimeout(() => setVisible(false), 2000);
    const finish = setTimeout(onDone, 2700);
    return () => {
      clearTimeout(appear);
      clearTimeout(startFade);
      clearTimeout(finish);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4
                  bg-gradient-to-b from-deep-600 via-deep-800 to-deep-950
                  transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <p className="text-3xl tracking-wide text-sun-100">{CORE_MANTRA}</p>
      <p className="text-sm text-foam-200/70">{CORE_SUBLINE}</p>
    </div>
  );
}
