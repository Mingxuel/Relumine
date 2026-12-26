import { Check, ChevronDown, Download, Languages, ListTodo, Loader2, Redo2, Undo2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppStore } from '../store';
import type { Step } from '../types';
import { Button, cx, IconButton } from './ui';
import { ArrowLeft } from 'lucide-react';

const stepNumbers: Step[] = [1, 2, 3, 4, 5];

function TaskPopover() {
  const { tr } = useI18n();
  const setTaskOpen = useAppStore((s) => s.setTaskOpen);

  const jobs = [
    {
      name: tr('Building 3D assets', '正在构建 3D 资产'),
      detail: tr('Role: 2 of 3 ready · scanning wardrobe', '角色 2/3 已就绪 · 扫描服装中'),
      progress: 64,
      running: true,
    },
    {
      name: tr('Audio restoration', '音频修复'),
      detail: tr('De-hiss + separation · original untouched', '去嘶声 + 分离 · 原音轨未改动'),
      progress: 38,
      running: true,
    },
    {
      name: tr('Shot & character analysis', '镜头与角色解析'),
      detail: tr('30 shots · 3 character cards', '30 个镜头 · 3 张角色卡'),
      progress: 100,
      running: false,
    },
  ];

  return (
    <div className="absolute right-0 top-10 z-50 w-[320px] overflow-hidden rounded-xl border border-line bg-bg1 shadow-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="text-[12.5px] font-semibold text-t1">{tr('Task center', '任务中心')}</p>
          <p className="mt-0.5 text-[10.5px] text-t3">
            {tr('Background jobs keep running while you review.', '后台任务持续运行，你可以先审阅已有结果。')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTaskOpen(false)}
          className="text-[10.5px] text-t3 hover:text-t1"
        >
          {tr('Close', '收起')}
        </button>
      </div>
      <div className="flex flex-col gap-3 px-4 py-3">
        {jobs.map((job) => (
          <div key={job.name}>
            <div className="flex items-center gap-2">
              {job.running ? (
                <Loader2 size={13} className="animate-spin text-accent" />
              ) : (
                <Check size={13} className="text-success" />
              )}
              <span className="text-[11.5px] text-t1">{job.name}</span>
              <span className="ml-auto font-mono text-[10px] text-t2">{job.progress}%</span>
            </div>
            <p className="mt-1 pl-5 text-[10px] leading-4 text-t3">{job.detail}</p>
            <div className="ml-5 mt-1.5 h-1 overflow-hidden rounded-full bg-bg3">
              <div
                className={cx('h-full rounded-full', job.running ? 'bg-accent' : 'bg-success')}
                style={{ width: `${job.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopBar() {
  const { tr } = useI18n();
  const step = useAppStore((s) => s.step);
  const setStep = useAppStore((s) => s.setStep);
  const projectName = useAppStore((s) => s.projectName);
  const model = useAppStore((s) => s.model);
  const lang = useAppStore((s) => s.lang);
  const toggleLang = useAppStore((s) => s.toggleLang);
  const goHome = useAppStore((s) => s.goHome);
  const taskOpen = useAppStore((s) => s.taskOpen);
  const setTaskOpen = useAppStore((s) => s.setTaskOpen);
  const showToast = useAppStore((s) => s.showToast);

  const labels = [
    tr('Ingest', '导入'),
    tr('Analyze', '解析'),
    tr('Stage', '场景'),
    tr('Prompt', '方案'),
    tr('Deliver', '输出'),
  ];

  return (
    <header className="relative flex h-12 shrink-0 items-center gap-2 border-b border-line bg-bg1 px-3">
      <div className="flex min-w-0 items-center gap-1.5">
        <IconButton label={tr('Back to projects', '返回项目库')} onClick={goHome}>
          <ArrowLeft size={16} />
        </IconButton>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="hidden text-[14px] font-bold tracking-tight text-accent lg:inline">
            Relumine
          </span>
          <span className="hidden text-t3 xl:inline">/</span>
          <span className="max-w-[150px] truncate text-[12.5px] font-medium text-t1">
            {projectName}
          </span>
        </div>
        <span className="ml-1 hidden items-center gap-1 text-[10px] text-t3 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          {tr('Saved', '已保存')}
        </span>
      </div>

      <nav
        className="flex flex-1 items-center justify-center gap-1"
        aria-label={tr('Workflow steps', '工作流步骤')}
      >
        {stepNumbers.map((n, index) => {
          const complete = n < step;
          const active = n === step;
          return (
            <button
              key={n}
              type="button"
              onClick={() => setStep(n)}
              title={tr(`Go to step ${n}`, `前往第 ${n} 步`)}
              className={cx(
                'group flex items-center gap-1.5 rounded-full px-2 py-1 text-[11.5px] transition-colors',
                active ? 'text-t1' : 'text-t3 hover:bg-bg2 hover:text-t2',
              )}
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cx(
                  'flex h-[22px] w-[22px] items-center justify-center rounded-full border text-[10px] font-semibold transition-colors',
                  active
                    ? 'border-accent bg-accent text-[#1A1307]'
                    : complete
                      ? 'border-success/60 bg-success/10 text-success'
                      : 'border-line bg-bg0/30 text-t3 group-hover:border-[#3A4655]',
                )}
              >
                {complete ? <Check size={12} strokeWidth={2.6} /> : n}
              </span>
              <span className={cx('whitespace-nowrap', active && 'font-semibold')}>
                {labels[index]}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-1">
        <IconButton
          label={tr('Undo (prototype)', '撤销（原型）')}
          onClick={() => showToast(tr('Undo history arrives in P1.', '撤销历史将在 P1 接入。'))}
        >
          <Undo2 size={15} />
        </IconButton>
        <IconButton
          label={tr('Redo (prototype)', '重做（原型）')}
          onClick={() => showToast(tr('Redo history arrives in P1.', '重做历史将在 P1 接入。'))}
        >
          <Redo2 size={15} />
        </IconButton>

        <div className="relative">
          <button
            type="button"
            onClick={() => setTaskOpen(!taskOpen)}
            className={cx(
              'ml-1 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[10.5px] transition-colors',
              taskOpen
                ? 'border-accent/35 bg-accent/10 text-accent'
                : 'border-line bg-bg2/70 text-t2 hover:border-[#3A4655] hover:text-t1',
            )}
            aria-expanded={taskOpen}
          >
            <ListTodo size={12} />
            <span className="hidden xl:inline">{tr('Tasks', '任务')}</span>
            <span className="rounded-full bg-accent px-1.5 py-px font-mono text-[9px] font-bold leading-4 text-[#1A1307]">
              2
            </span>
          </button>
          {taskOpen ? <TaskPopover /> : null}
        </div>

        <button
          type="button"
          onClick={() =>
            showToast(tr('Model profiles arrive in P1.', '模型档案将在 P1 接入。'))
          }
          className="ml-1 hidden h-7 items-center gap-1.5 rounded-md border border-line bg-bg2/70 px-2.5 text-[10.5px] text-t2 transition-colors hover:border-[#3A4655] hover:text-t1 2xl:inline-flex"
          title={tr('Target model profile', '目标模型档案')}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {model}
          <ChevronDown size={11} className="text-t3" />
        </button>

        <button
          type="button"
          onClick={toggleLang}
          title={tr('Switch language', '切换语言')}
          className="ml-1 inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[10.5px] text-t2 transition-colors hover:bg-bg2 hover:text-t1"
        >
          <Languages size={13} />
          {lang === 'zh' ? 'EN' : '中文'}
        </button>

        <Button
          variant="primary"
          size="sm"
          className="ml-1.5 h-7 rounded-md px-3 text-[11px]"
          onClick={() => setStep(5)}
        >
          <Download size={12} />
          {tr('Export', '导出')}
        </Button>
      </div>
    </header>
  );
}
