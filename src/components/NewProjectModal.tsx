import { useRef, useState } from 'react';
import { Check, ChevronRight, Clapperboard, Cpu, Upload } from 'lucide-react';
import { MODELS } from '../data/mock';
import { useI18n } from '../i18n';
import { useAppStore } from '../store';
import { Button, Chip, cx, Modal } from './ui';

export function NewProjectModal() {
  const { tr, b } = useI18n();
  const closeNewProject = useAppStore((s) => s.closeNewProject);
  const createProject = useAppStore((s) => s.createProject);

  const [name, setName] = useState('');
  const [modelId, setModelId] = useState('kling-3');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedModel = MODELS.find((model) => model.id === modelId) ?? MODELS[0];
  const canCreate = Boolean(modelId && fileName);

  const handleFile = (file: File | null | undefined) => {
    if (!file) return;
    setFileName(file.name);
  };

  const create = () => {
    if (!canCreate) return;
    createProject({ name, model: selectedModel.name });
  };

  return (
    <Modal
      title={tr('New project', '新建项目')}
      subtitle={tr(
        'Choose the target AI video model first — cards and prompts are compiled to its input format from day one.',
        '先选定目标 AI 视频模型——从第一步开始，卡片和提示词都会按它的输入格式编译。',
      )}
      onClose={closeNewProject}
      width="max-w-[700px]"
      footer={
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10.5px] leading-5 text-t3">
            {canCreate
              ? tr(
                  'P0 prototype: creating the project opens the workspace with mock data.',
                  'P0 原型：创建后将进入带模拟数据的工作台。',
                )
              : tr('Pick a target model and add a video to continue.', '请选择目标模型并添加视频后继续。')}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="sm" onClick={closeNewProject}>
              {tr('Cancel', '取消')}
            </Button>
            <Button variant="primary" size="sm" disabled={!canCreate} onClick={create}>
              {tr('Create project', '创建项目')}
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <label className="block">
          <span className="mb-2 block text-[11.5px] font-medium text-t2">
            {tr('Project name', '项目名称')}
          </span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={tr('e.g. Zhang’s Wedding', '例如：老张的婚礼录像')}
            className="h-10 w-full rounded-lg border border-line bg-bg2 px-3 text-[13px] text-t1 placeholder:text-t3 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
        </label>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[11.5px] font-medium text-t2">
              {tr('Target AI video model', '目标 AI 视频模型')}
              <span className="ml-0.5 text-accent">*</span>
            </span>
            <span className="text-[10px] text-t3">
              {tr('One model for the whole film', '全片统一使用同一个模型')}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {MODELS.map((model) => {
              const active = model.id === modelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setModelId(model.id)}
                  className={cx(
                    'relative rounded-xl border p-3 text-left transition-colors',
                    active
                      ? 'border-accent/60 bg-accent/[0.06]'
                      : 'border-line bg-bg2/50 hover:border-[#3A4655] hover:bg-bg2',
                  )}
                >
                  <span
                    className={cx(
                      'absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full border',
                      active
                        ? 'border-accent bg-accent text-[#1A1307]'
                        : 'border-line bg-bg1',
                    )}
                    aria-hidden="true"
                  >
                    {active ? <Check size={11} strokeWidth={3} /> : null}
                  </span>
                  <div className="flex items-center gap-1.5 pr-5">
                    <Cpu size={13} className={active ? 'text-accent' : 'text-t3'} />
                    <span className="text-[12.5px] font-semibold text-t1">{model.name}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-t3">
                    {tr('Up to ', '单次最多 ')}
                    {model.maxSeconds}
                    {tr(' s per call', ' 秒')}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {model.capabilities.map((cap) => (
                      <span
                        key={cap.en}
                        className="rounded border border-line bg-bg1/70 px-1.5 py-0.5 text-[9px] leading-3 text-t2"
                      >
                        {b(cap)}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'The model is a project-level setting. Changing it later recompiles every card and prompt, and warns you first.',
              '模型是项目级设定。之后可以修改，但会先提示并重新编译所有卡片与提示词。',
            )}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[11.5px] font-medium text-t2">
              {tr('Import video', '导入视频')}
              <span className="ml-0.5 text-accent">*</span>
            </span>
            <button
              type="button"
              onClick={() => setFileName('wedding_1988.mov')}
              className="text-[10px] text-accent/80 underline decoration-dotted underline-offset-2 hover:text-accent"
            >
              {tr('Use the sample clip', '使用示例片段')}
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer.files?.[0]);
            }}
            className={cx(
              'flex w-full items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-left transition-colors',
              fileName
                ? 'border-success/40 bg-success/[0.05]'
                : 'border-line bg-bg2/40 hover:border-accent/40 hover:bg-bg2/70',
            )}
          >
            <span
              className={cx(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                fileName ? 'border-success/30 bg-success/10 text-success' : 'border-line bg-bg2 text-t2',
              )}
            >
              {fileName ? <Clapperboard size={18} /> : <Upload size={17} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-t1">
                {fileName || tr('Drop a video here, or click to browse', '把视频拖到这里，或点击选择文件')}
              </span>
              <span className="mt-1 block text-[10px] text-t3">
                {fileName
                  ? tr(
                      'Sample metadata: 02:31 · 720 × 480 · 25 fps · mono · 4:3',
                      '示例元数据：02:31 · 720 × 480 · 25 fps · 单声道 · 4:3',
                    )
                  : tr('MP4, MOV, MKV, AVI · stays local during processing', 'MP4、MOV、MKV、AVI · 处理过程留在本地')}
              </span>
            </span>
            {fileName ? (
              <span className="shrink-0 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[9.5px] text-success">
                {tr('Ready', '已就绪')}
              </span>
            ) : (
              <Chip>{tr('Required', '必填')}</Chip>
            )}
          </button>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'P0 prototype: files are not decoded yet. Import, cleaning and audio restoration arrive with the core pipeline.',
              'P0 原型暂不解码真实文件；导入、清洗和音频修复将随核心流程一起接入。',
            )}
          </p>
        </div>
      </div>
    </Modal>
  );
}
