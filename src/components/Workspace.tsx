import { useAppStore } from '../store';
import { StepAnalyze } from './StepAnalyze';
import { StepDeliver } from './StepDeliver';
import { StepIngest } from './StepIngest';
import { StepPrompt } from './StepPrompt';
import { StepStage } from './StepStage';
import { Timeline } from './Timeline';
import { TopBar } from './TopBar';

export function Workspace() {
  const step = useAppStore((s) => s.step);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-bg0 text-t1">
      <TopBar />
      <div className="flex min-h-0 flex-1 flex-col">
        {step === 1 ? <StepIngest /> : null}
        {step === 2 ? <StepAnalyze /> : null}
        {step === 3 ? <StepStage /> : null}
        {step === 4 ? <StepPrompt /> : null}
        {step === 5 ? <StepDeliver /> : null}
        {step >= 3 ? <Timeline /> : null}
      </div>
    </div>
  );
}
