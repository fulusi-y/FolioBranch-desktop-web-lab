import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ThemeBackdrop } from '../components/ui/ThemeBackdrop';
import { DesktopWelcomeAppearanceStep } from '../features/onboarding/components/DesktopWelcomeAppearanceStep';
import { DesktopWelcomeDataStep } from '../features/onboarding/components/DesktopWelcomeDataStep';
import { DesktopWelcomeFooter } from '../features/onboarding/components/DesktopWelcomeFooter';
import { DesktopWelcomeHeader } from '../features/onboarding/components/DesktopWelcomeHeader';
import { DesktopWelcomeIconStep } from '../features/onboarding/components/DesktopWelcomeIconStep';
import { DesktopWelcomeShellStep } from '../features/onboarding/components/DesktopWelcomeShellStep';
import { DesktopWelcomeStartStep } from '../features/onboarding/components/DesktopWelcomeStartStep';
import {
  DESKTOP_WELCOME_STEPS,
  type DesktopWelcomePageProps,
} from '../features/onboarding/desktopWelcomeModel';
import { useDesktopWelcome } from '../features/onboarding/useDesktopWelcome';
import { cn } from '../lib/utils';

export type { DesktopWelcomePageProps };

/**
 * Desktop onboarding: one decision per step instead of a long information
 * page. The full customizer remains available in Settings.
 */
export const DesktopWelcomePage: React.FC<DesktopWelcomePageProps> = (props) => {
  const { onOpenExtensionsSettings } = props;
  const welcome = useDesktopWelcome(props);
  const { step, version, isDark, finish, goBack, goNext } = welcome;

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <ThemeBackdrop />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <DesktopWelcomeHeader
          version={version}
          isDark={isDark}
          onToggleQuick={welcome.toggleQuick}
          onFinish={finish}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[1040px] items-center px-6 py-8 md:py-10">
          <div className="w-full">
            <div className="mb-3 flex items-center justify-between gap-4 text-2xs">
              <span className="font-medium text-[var(--color-text-muted)]">
                桌面引导 · {DESKTOP_WELCOME_STEPS[step].label}
              </span>
              <span className="font-mono tabular-nums text-[var(--color-text-faint)]">
                {step + 1} / {DESKTOP_WELCOME_STEPS.length}
              </span>
            </div>
            <div className="mb-7 flex gap-1.5">
              {DESKTOP_WELCOME_STEPS.map((item, index) => (
                <div
                  key={item.id}
                  className={cn(
                    'h-1 flex-1 rounded-full transition-colors',
                    index <= step
                      ? 'bg-[var(--color-accent)]'
                      : 'bg-[var(--color-border)]'
                  )}
                />
              ))}
            </div>

            <section
              key={step}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8"
            >
              {step === 0 ? (
                <DesktopWelcomeDataStep
                  info={welcome.info}
                  onOpenDataDirectory={welcome.handleOpenDataDirectory}
                />
              ) : null}
              {step === 1 ? (
                <DesktopWelcomeShellStep
                  shells={welcome.shells}
                  shellId={welcome.shellId}
                  onSelectShell={welcome.setShellId}
                />
              ) : null}
              {step === 2 ? (
                <DesktopWelcomeAppearanceStep
                  chrome={welcome.chrome}
                  theme={welcome.theme}
                  onSelectTheme={welcome.setTheme}
                  mode={welcome.mode}
                  onSelectMode={welcome.setMode}
                />
              ) : null}
              {step === 3 ? (
                <DesktopWelcomeIconStep
                  iconPacks={welcome.iconPacks}
                  iconPack={welcome.iconPack}
                  onSelectIconPack={welcome.setIconPack}
                />
              ) : null}
              {step === 4 ? (
                <DesktopWelcomeStartStep
                  ingressUrl={welcome.ingressUrl}
                  onDownloadExtension={welcome.handleDownloadExtension}
                  onOpenExtensionsSettings={onOpenExtensionsSettings}
                />
              ) : null}
            </section>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 0}
                onClick={goBack}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                上一步
              </button>

              {step < DESKTOP_WELCOME_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
                >
                  下一步
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finish}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
                >
                  进入工作台
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

        <DesktopWelcomeFooter version={version} />
      </div>
    </div>
  );
};
