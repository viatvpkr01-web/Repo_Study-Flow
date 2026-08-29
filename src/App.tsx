import { useState } from "react";
import { StoreProvider } from "./lib/store";
import { Shell } from "./components/Shell";
import { OverviewSection } from "./components/Overview";
import { WeeklySection } from "./components/Weekly";
import { TopicsSection } from "./components/Topics";
import { LogSection } from "./components/LogAndTimer";
import { useNow } from "./components/bits";

function Planner() {
  const today = useNow(30_000); // rolls the date over at midnight
  const [manualOpen, setManualOpen] = useState(false);

  return (
    <Shell today={today}>
      <OverviewSection today={today} onLogStudy={() => setManualOpen(true)} />
      <WeeklySection today={today} />
      <TopicsSection />
      <LogSection today={today} manualOpen={manualOpen} setManualOpen={setManualOpen} />
    </Shell>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Planner />
    </StoreProvider>
  );
}
