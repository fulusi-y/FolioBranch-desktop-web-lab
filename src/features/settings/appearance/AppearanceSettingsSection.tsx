import React from 'react';
import { SunMoon } from 'lucide-react';
import { useAppearance } from '../../../appearance';
import { PageHeader } from '../../../components/ui/PageHeader';
import { AppearancePreferencesPanel } from './AppearancePreferencesPanel';
import { AppearancePresetPicker } from './AppearancePresetPicker';

export const AppearanceSettingsSection: React.FC = () => {
  const { preset, setPreset } = useAppearance();

  return (
    <section className="space-y-8">
      <PageHeader
        icon={<SunMoon className="h-4 w-4" />}
        title="外观"
        description="设定工作台整体视觉方向，以及排版、密度与材质细节。"
      />

      <AppearancePresetPicker preset={preset} onSelectPreset={setPreset} />
      <AppearancePreferencesPanel />
    </section>
  );
};
