import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n';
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
  const importedVideo = useAppStore((s) => s.importedVideo);
  const { tr } = useI18n();

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-bg0 text-t1">
      <TopBar />
      <div className="flex min-h-0 flex-1 flex-col">
        {importedVideo && step >= 2 ? (
          <div className="flex h-7 shrink-0 items-center justify-center gap-1.5 border-b border-warning/20 bg-warning/[0.06] px-4 text-[10px] text-warning/90">
            <AlertTriangle size={11} className="shrink-0" />
            <span className="truncate">
              {tr(
                `P0 prototype: the analysis, cards and 3D scene below are still sample data — not derived from “${importedVideo.name}” yet.`,
                `P0 原型：下方解析、卡片与 3D 场景仍为示例数据，尚未由「${importedVideo.name}」生成。`,
              )}
            </span>
          </div>
        ) : null}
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
