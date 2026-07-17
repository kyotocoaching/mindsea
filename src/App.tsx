import { useEffect, useState } from "react";
import { Nav, type Screen } from "./components/Nav";
import { Flow } from "./screens/Flow";
import { Reflection } from "./screens/Reflection";
import { Sea } from "./screens/Sea";
import { SplashMoment } from "./components/SplashMoment";
import { dedupeHabitsByName, seedIfEmpty } from "./db/repo";

type Phase = "loading" | "splash" | "app";

function App() {
  const [screen, setScreen] = useState<Screen>("flow");
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    seedIfEmpty()
      .then(() => dedupeHabitsByName())
      .then(() => setPhase("splash"));
  }, []);

  if (phase === "loading") {
    return (
      <div className="flex h-dvh items-center justify-center text-foam-200/40">
        <p>静かに、準備しています…</p>
      </div>
    );
  }

  if (phase === "splash") {
    return <SplashMoment onDone={() => setPhase("app")} />;
  }

  return (
    <div className="min-h-dvh">
      {screen === "flow" && <Flow />}
      {screen === "reflection" && <Reflection />}
      {screen === "sea" && <Sea />}
      <Nav screen={screen} onChange={setScreen} />
    </div>
  );
}

export default App;
