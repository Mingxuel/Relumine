import { useRef, useState } from 'react';
import { Check, ChevronRight, Clapperboard, Cpu, Loader2, Upload } from 'lucide-react';
import { MODELS, formatTime } from '../data/mock';
import { useI18n } from '../i18n';
import { probeVideoFile } from '../lib/videoProbe';
import { useAppStore } from '../store';
import type { ImportedVideo } from '../types';
import { Button, Chip, cx, Modal } from './ui';

export function NewProjectModal() {
  const { tr, b } = useI18n();
  const closeNewProject = useAppStore((s) => s.closeNewProject);
  const createProject = useAppStore((s) => s.createProject);

  const [name, setName] = useState('');
  const [modelId, setModelId] = useState('kling-3');
  const [fileName, setFileName] = useState('');
  const [source, setSource] = useState<'sample' | 'file' | null>(null);
  const [importedVideo, setImportedVideo] = useState<ImportedVideo | null>(null);
  const [probing, setProbing] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const probeSeq = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedModel = MODELS.find((model) => model.id === modelId) ?? MODELS[0];
  const fileReady = source === 'sample' || (source === 'file' && importedVideo !== null);
  const canCreate = Boolean(modelId && fileReady && !probing);

  const useSampleClip = () => {
    probeSeq.current += 1;
    setSource('sample');
    setFileName('wedding_1988.mov');
    setImportedVideo(null);
    setProbing(false);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    const seq = ++probeSeq.current;
    setSource('file');
    setFileName(file.name);
    setImportedVideo(null);
    setFileError(null);
    setProbing(true);
    try {
      const meta = await probeVideoFile(file);
      if (probeSeq.current !== seq) return;
      setImportedVideo(meta);
    } catch (error) {
      console.error('Unable to read the selected video', error);
      if (probeSeq.current !== seq) return;
      setFileError('unreadable');
    } finally {
      if (probeSeq.current === seq) setProbing(false);
    }
  };

  const create = () => {
    if (!canCreate) return;
    const fallbackName =
      source === 'sample'
        ? "Zhang's Wedding"
        : fileName.replace(/\.[^.]+$/, '') || 'Untitled project';
    createProject({
      name: name.trim() || fallbackName,
      model: selectedModel.name,
      video: source === 'file' ? importedVideo : null,
    });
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
            {probing
              ? tr('Reading video metadata…', '正在读取视频元数据…')
              : fileError
                ? tr(
                    'Could not read this video. Try another file or the sample clip.',
                    '无法读取这个视频，请换一个文件或使用示例片段。',
                  )
                : canCreate
              ? tr(
                  'P0 prototype: the file is read locally for metadata and one preview frame. Later steps still use sample data.',
                  'P0 原型：文件只在本地读取元数据与首帧预览；后续步骤仍使用示例数据。',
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
              onClick={useSampleClip}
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
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void handleFile(event.dataTransfer.files?.[0]);
            }}
            className={cx(
              'flex w-full items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-left transition-colors',
              fileError
                ? 'border-danger/40 bg-danger/[0.05]'
                : fileReady
                ? 'border-success/40 bg-success/[0.05]'
                : 'border-line bg-bg2/40 hover:border-accent/40 hover:bg-bg2/70',
            )}
          >
            <span
              className={cx(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                fileError
                  ? 'border-danger/30 bg-danger/10 text-danger'
                  : fileReady
                    ? 'border-success/30 bg-success/10 text-success'
                    : 'border-line bg-bg2 text-t2',
              )}
            >
              {probing ? (
                <Loader2 size={17} className="animate-spin text-accent" />
              ) : fileReady ? (
                <Clapperboard size={18} />
              ) : (
                <Upload size={17} />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-t1">
                {fileName ||
                  tr('Drop a video here, or click to browse', '把视频拖到这里，或点击选择文件')}
              </span>
              <span className="mt-1 block text-[10px] text-t3">
                {source === 'file' && probing
                  ? tr('Reading video metadata locally…', '正在本地读取视频元数据…')
                  : source === 'file' && importedVideo
                    ? `${formatTime(importedVideo.duration, true)} · ${importedVideo.width} × ${importedVideo.height}${
                        importedVideo.fps ? ` · ${importedVideo.fps} fps` : ''
                      } · ${(importedVideo.size / (1024 * 1024)).toFixed(1)} MB`
                    : source === 'file' && fileError
                      ? tr('Unreadable video — try another file.', '无法读取该视频，请换一个文件。')
                      : source === 'sample'
                  ? tr(
                      'Sample metadata: 02:31 · 720 × 480 · 25 fps · mono · 4:3',
                      '示例元数据：02:31 · 720 × 480 · 25 fps · 单声道 · 4:3',
                    )
                  : tr('MP4, MOV, MKV, AVI · stays local during processing', 'MP4、MOV、MKV、AVI · 处理过程留在本地')}
              </span>
            </span>
            {probing ? (
              <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[9.5px] text-accent">
                {tr('Reading…', '读取中…')}
              </span>
            ) : fileError ? (
              <Chip tone="danger">{tr('Unreadable', '无法读取')}</Chip>
            ) : fileReady ? (
              <span className="shrink-0 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[9.5px] text-success">
                {tr('Ready', '已就绪')}
              </span>
            ) : (
              <Chip>{tr('Required', '必填')}</Chip>
            )}
          </button>
          <p className="mt-2 text-[10px] leading-4 text-t3">
            {tr(
              'P0 prototype: a chosen video is read locally in the browser for metadata and one preview frame. AI analysis, cleaning and audio restoration are not connected yet.',
              'P0 原型：选择的视频只在本机浏览器里读取元数据与一帧预览画面；AI 解析、清洗与音频修复暂未接入。',
            )}
          </p>
        </div>
      </div>
    </Modal>
  );
}
