import { useEffect } from 'react';
import { Home } from './components/Home';
import { NewProjectModal } from './components/NewProjectModal';
import { ToastHost } from './components/ui';
import { Workspace } from './components/Workspace';
import { useAppStore } from './store';
import type { Step } from './types';

const DEMO_STEPS: Record<string, Step> = {
  ingest: 1,
  analyze: 2,
  stage: 3,
  prompt: 4,
  deliver: 5,
};

export default function App() {
  const page = useAppStore((s) => s.page);
  const newProjectOpen = useAppStore((s) => s.newProjectOpen);

  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get('demo');
    if (!demo) return;
    const store = useAppStore.getState();
    store.openSample();
    if (demo === 'overview') {
      store.setStep(3);
      store.setStageView('overview');
    } else if (DEMO_STEPS[demo]) {
      store.setStep(DEMO_STEPS[demo]);
    }
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden bg-bg0 text-t1">
      {page === 'home' ? <Home /> : <Workspace />}
      {newProjectOpen ? <NewProjectModal /> : null}
      <ToastHost />
    </div>
  );
}
