import { ArrowRight, Boxes, Clock, Film, Languages, Plus, Settings, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppStore } from '../store';
import { FilmStill } from './FilmStill';
import { Button, Chip, cx } from './ui';

interface ProjectCard {
  id: string;
  title: string;
  subtitle: string;
  model: string;
  step: number;
  coverFilter: string;
  enabled: boolean;
  updated: string;
}

export function Home() {
  const { tr, lang } = useI18n();
  const openNewProject = useAppStore((s) => s.openNewProject);
  const openSample = useAppStore((s) => s.openSample);
  const toggleLang = useAppStore((s) => s.toggleLang);
  const showToast = useAppStore((s) => s.showToast);

  const stepLabels = [
    tr('Ingest', '导入'),
    tr('Analyze', '解析'),
    tr('Stage', '场景'),
    tr('Prompt', '方案'),
    tr('Deliver', '输出'),
  ];

  const projects: ProjectCard[] = [
    {
      id: 'wedding',
      title: tr("Zhang's Wedding", '老张的婚礼录像'),
      subtitle: tr('1988 · 02:31 · 4:3 · mono', '1988 · 02:31 · 4:3 · 单声道'),
      model: 'Kling 3.0',
      step: 3,
      coverFilter: 'none',
      enabled: true,
      updated: tr('Edited just now', '刚刚编辑'),
    },
    {
      id: 'sixtieth',
      title: tr("Grandma's 60th", '奶奶的六十大寿'),
      subtitle: tr('1994 · 01:12 · 4:3 · mono', '1994 · 01:12 · 4:3 · 单声道'),
      model: 'Seedance 2.6',
      step: 2,
      coverFilter: 'hue-rotate(-18deg) saturate(0.78)',
      enabled: false,
      updated: tr('2 days ago', '2 天前'),
    },
    {
      id: 'town',
      title: tr('Old Town, 1984', '老城，1984'),
      subtitle: tr('1984 · 00:48 · 4:3 · mono', '1984 · 00:48 · 4:3 · 单声道'),
      model: 'Veo 3.1',
      step: 4,
      coverFilter: 'grayscale(0.55) sepia(0.22) brightness(0.92)',
      enabled: false,
      updated: tr('Last week', '上周'),
    },
  ];

  const openProject = (project: ProjectCard) => {
    if (project.enabled) {
      openSample();
    } else {
      showToast(
        tr(
          'P0 prototype: only “Zhang’s Wedding” is wired up for now.',
          'P0 原型目前只接入了「老张的婚礼录像」这一个示例。',
        ),
      );
    }
  };

  return (
    <div className="relative h-full w-full overflow-y-auto bg-bg0">
      {/* warm ambient light */}
      <div className="pointer-events-none absolute -right-40 -top-56 h-[620px] w-[820px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(240,179,90,0.16),transparent_65%)]" />
      <div className="pointer-events-none absolute -left-56 top-[460px] h-[460px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(73,112,145,0.13),transparent_68%)]" />

      <div className="relative mx-auto flex min-h-full w-full max-w-[1200px] flex-col px-8 pb-10 pt-5">
        <header className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-[17px] font-bold leading-none tracking-tight text-t1">
                Relumine
              </div>
              <div className="mt-1 text-[9px] uppercase tracking-[0.22em] text-t3">
                {tr('Old films, second light', '让旧影像，再亮一次')}
              </div>
            </div>
          </div>

          <div className="ml-6 hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() =>
                showToast(tr('Module center arrives in P2.', '模块中心将在 P2 开放。'))
              }
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] text-t2 transition-colors hover:bg-bg2 hover:text-t1"
            >
              <Boxes size={13} />
              {tr('Modules', '模块中心')}
            </button>
            <button
              type="button"
              onClick={() =>
                showToast(tr('A documentation site comes with M1.', '文档站将在 M1 一起上线。'))
              }
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] text-t2 transition-colors hover:bg-bg2 hover:text-t1"
            >
              <Film size={13} />
              {tr('Design docs', '设计文档')}
            </button>
            <button
              type="button"
              onClick={() => showToast(tr('Settings arrive with P1.', '设置将在 P1 接入。'))}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] text-t2 transition-colors hover:bg-bg2 hover:text-t1"
            >
              <Settings size={13} />
              {tr('Settings', '设置')}
            </button>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-line bg-bg1/70 px-2.5 py-1 text-[10px] text-t3 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent soft-pulse" />
              {tr('P0 UI prototype · mock data', 'P0 UI 原型 · 模拟数据')}
            </span>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-bg1/70 px-2.5 text-[11px] text-t2 transition-colors hover:text-t1"
            >
              <Languages size={13} />
              {lang === 'zh' ? 'EN' : '中文'}
            </button>
          </div>
        </header>

        <section className="mt-11 grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.04fr_0.96fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1 text-[10.5px] text-accent">
              <Sparkles size={12} />
              {tr('Prompts + cards for the AI video model you choose', '为你选定的 AI 视频模型，生成提示词 + 卡片')}
            </div>
            <h1 className="mt-5 max-w-[560px] text-[42px] font-semibold leading-[1.12] tracking-[-0.03em] text-t1">
              {lang === 'zh' ? (
                <>
                  让旧影像，
                  <br />
                  再亮一次。
                </>
              ) : (
                <>
                  Old films,
                  <br />
                  second light.
                </>
              )}
            </h1>
            <p className="mt-5 max-w-[520px] text-[13.5px] leading-6 text-t2">
              {tr(
                'Relumine takes a blurry old film apart into characters, props, sets and cinematic language — then rebuilds it as an editable 3D previs and compiles the prompt + card plan for your AI video model.',
                'Relumine 把一段模糊的老影像拆解成角色、物体、布景与镜头语言，重建成可编辑的 3D 预演，再编译成目标 AI 视频模型的提示词 + 卡片方案。',
              )}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg" onClick={openNewProject} className="px-5">
                <Plus size={16} />
                {tr('New project', '新建项目')}
                <ArrowRight size={14} className="ml-0.5 opacity-75" />
              </Button>
              <Button variant="secondary" size="lg" onClick={openSample}>
                <Film size={15} />
                {tr('Open sample project', '打开示例项目')}
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[10.5px] text-t3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-accent" />
                {tr('Local-first, works on modest hardware', '本地优先，低配置也能跑')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-success" />
                {tr('Open source under Apache-2.0', 'Apache-2.0 完全开源')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-info" />
                {tr('Web + desktop from one UI', '网页 + 桌面共用同一界面')}
              </span>
            </div>
          </div>

          {/* Hero preview frame */}
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute -inset-5 rounded-[30px] bg-accent/[0.05] blur-2xl" />
            <div className="relative overflow-hidden rounded-[22px] border border-[#3B2D1C] bg-bg1 p-2 shadow-panel">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[15px] bg-black">
                <FilmStill quality="after" />
                <div
                  className="absolute inset-0"
                  style={{ clipPath: 'inset(0 54% 0 0)' }}
                >
                  <FilmStill quality="before" />
                </div>
                <div className="absolute inset-y-0 left-[46%] w-px bg-accent/90 shadow-[0_0_10px_rgba(240,179,90,0.6)]" />
                <div className="absolute left-[46%] top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent bg-bg0/85 text-[10px] text-accent">
                  ↔
                </div>
                <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] text-t1 backdrop-blur-sm">
                  {tr('Original · 1988', '原片 · 1988')}
                </div>
                <div className="absolute right-4 top-4 rounded-full border border-accent/30 bg-black/55 px-2.5 py-1 text-[10px] text-accent backdrop-blur-sm">
                  {tr('Cleaned', '清洗后')}
                </div>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">
                      {tr('Sample project', '示例项目')}
                    </div>
                    <div className="mt-1 text-[17px] font-semibold text-white">
                      {tr("Zhang's Wedding", '老张的婚礼录像')}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-right backdrop-blur-sm">
                    <div className="text-[9px] text-white/45">{tr('Target model', '目标模型')}</div>
                    <div className="text-[11px] font-medium text-white">Kling 3.0</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-5 hidden items-center gap-2 rounded-xl border border-line bg-bg1/95 px-3 py-2 shadow-card md:flex">
              <div className="flex -space-x-1.5">
                <span className="h-5 w-5 rounded-full border border-bg1 bg-[#D9A441]" />
                <span className="h-5 w-5 rounded-full border border-bg1 bg-[#7E95AC]" />
                <span className="h-5 w-5 rounded-full border border-bg1 bg-[#B58C99]" />
              </div>
              <span className="text-[10.5px] text-t2">{tr('3 character cards', '3 张角色卡')}</span>
            </div>
            <div className="absolute -right-3 top-24 hidden rounded-xl border border-line bg-bg1/95 px-3 py-2 shadow-card sm:block">
              <div className="flex items-center gap-1.5 text-[10px] text-t2">
                <Sparkles size={11} className="text-accent" />
                {tr('30 shots mapped', '30 个镜头已映射')}
              </div>
              <div className="mt-1.5 h-1 w-28 overflow-hidden rounded-full bg-bg3">
                <div className="h-full w-[64%] rounded-full bg-accent" />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[17px] font-semibold tracking-tight text-t1">
                {tr('Recent projects', '最近项目')}
              </h2>
              <p className="mt-1 text-[11.5px] text-t3">
                {tr(
                  'Everything stays on your machine. Pick up where you left off.',
                  '一切留在你的电脑里。从上次停下的地方继续。',
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProject}
              className="inline-flex items-center gap-1.5 text-[11.5px] text-t2 transition-colors hover:text-accent"
            >
              <Plus size={13} />
              {tr('New project', '新建项目')}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => openProject(project)}
                className={cx(
                  'group overflow-hidden rounded-2xl border bg-bg1 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-card',
                  project.enabled ? 'border-line' : 'border-line/80',
                )}
              >
                <div className="relative h-[132px] overflow-hidden bg-black">
                  <div
                    className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ filter: project.coverFilter }}
                  >
                    <FilmStill quality="after" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bg1 via-transparent to-black/10" />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[9.5px] text-white/80 backdrop-blur-sm">
                    <Film size={10} />
                    {project.subtitle.split('·')[0].trim()}
                  </div>
                  {project.enabled ? (
                    <span className="absolute right-3 top-3 rounded-full bg-accent px-2 py-0.5 text-[9px] font-semibold text-[#1A1307]">
                      {tr('Continue', '继续')}
                    </span>
                  ) : (
                    <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[9px] text-white/55 backdrop-blur-sm">
                      {tr('Sample', '示例')}
                    </span>
                  )}
                </div>
                <div className="px-4 pb-4 pt-3">
                  <div className="truncate text-[13.5px] font-semibold text-t1">
                    {project.title}
                  </div>
                  <div className="mt-1 text-[10px] text-t3">{project.subtitle}</div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Chip tone={project.enabled ? 'accent' : 'neutral'}>
                      {project.model}
                    </Chip>
                    <span className="min-w-0 flex-1 truncate text-right text-[10px] text-t2">
                      {project.step}/5 · {stepLabels[project.step - 1]}
                    </span>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-bg3">
                    <div
                      className={cx(
                        'h-full rounded-full',
                        project.enabled ? 'bg-accent' : 'bg-[#4A5868]',
                      )}
                      style={{ width: `${(project.step / 5) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[9.5px] text-t3">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={10} />
                      {project.updated}
                    </span>
                    <span className="inline-flex items-center gap-1 text-t2 opacity-0 transition-opacity group-hover:opacity-100">
                      {tr('Open', '打开')}
                      <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              </button>
            ))}

            <button
              type="button"
              onClick={openNewProject}
              className="group flex min-h-[250px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-bg1/35 text-center transition-colors hover:border-accent/45 hover:bg-bg1/60"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-bg2 text-t2 transition-colors group-hover:border-accent/40 group-hover:text-accent">
                <Plus size={17} />
              </span>
              <span>
                <span className="block text-[12px] font-medium text-t1">
                  {tr('Start a new project', '新建一个项目')}
                </span>
                <span className="mt-1 block text-[10px] text-t3">
                  {tr('Drop in an old video to begin', '拖入一段老视频，开始重光')}
                </span>
              </span>
            </button>
          </div>
        </section>

        <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-12 text-[10px] text-t3">
          <span>
            Relumine · Apache-2.0 ·{' '}
            {tr('P0 UI prototype, all content is mock data', 'P0 UI 原型，页面内容均为模拟数据')}
          </span>
          <span>{tr('Made for old films and the people who keep them.', '为老电影，也为记得它们的人。')}</span>
        </footer>
      </div>
    </div>
  );
}
