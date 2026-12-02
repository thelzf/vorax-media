import type { CSSProperties, ReactNode } from 'react';
import { cockpitFrameForPage } from '../../../lib/vorax-layout.mjs';
import { CockpitHeader } from './CockpitHeader';
import { CockpitSidebar } from './CockpitSidebar';

export function CockpitFrame({
  activePage,
  dispatch,
  footer,
  children,
  overlay,
  scale,
}: {
  activePage: string;
  dispatch: (action: Record<string, unknown>) => void;
  footer: ReactNode;
  children: ReactNode;
  overlay?: ReactNode;
  scale: number;
}) {
  const frame = cockpitFrameForPage(activePage);
  const style = { '--cockpit-scale': scale } as CSSProperties;
  return (
    <div className="cockpitStage">
      <main data-screen={activePage} className={frame.className} style={style}>
        <CockpitHeader spotify={activePage === 'spotify'} onHome={() => dispatch({ type: 'navigate', page: 'home' })} />
        <div className="cockpitNeonLine" aria-hidden="true"><i /><i /></div>
        <div className="cockpitBody">
          <CockpitSidebar activePage={frame.activePage} onNavigate={(page) => dispatch({ type: 'navigate', page })} />
          <article className="cockpitContent" data-page={frame.activePage}>{children}</article>
        </div>
        {footer}
        {overlay}
      </main>
    </div>
  );
}
