import type { ComponentType } from 'react';

export type VoraxPageTab = {
  id: string;
  label: string;
  icon?: ComponentType<{ 'aria-hidden'?: boolean }>;
};

export function VoraxPageHeader({
  title,
  description,
  tabs,
  activeTab,
  onTab,
}: {
  title: string;
  description: string;
  tabs: VoraxPageTab[];
  activeTab: string;
  onTab: (tab: string) => void;
}) {
  return (
    <header className="voraxPageHeader">
      <div className="voraxPageHeading">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <nav className="voraxPageTabs" aria-label={`${title}: seções`}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            aria-current={id === activeTab ? 'page' : undefined}
            className={id === activeTab ? 'isActive' : ''}
            key={id}
            onClick={() => onTab(id)}
            type="button"
          >
            {Icon && <Icon aria-hidden />}
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

