import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppTheme } from '../../../hooks/useAppTheme';
import { usePrefs, useThemeMode } from '../../../hooks/usePrefs';
import {
  encodeSvg,
  normalizeCssColor,
  withMermaidNonce,
  type MermaidImage,
} from './mermaidDiagramModel';

export function useMermaidDiagram(code: string) {
  const { isDark } = useThemeMode();
  const [prefs] = usePrefs();
  const { theme: appTheme } = useAppTheme();
  const [image, setImage] = useState<MermaidImage | null>(null);
  const [error, setError] = useState('');
  const hostRef = useRef<HTMLDivElement>(null);
  const imageUrlRef = useRef<string | null>(null);
  const idRef = useRef(`folio-mermaid-${Math.random().toString(36).slice(2)}`);
  const normalized = useMemo(() => code.trim(), [code]);

  useEffect(() => {
    if (!normalized) {
      setImage(null);
      setError('');
      return;
    }
    let cancelled = false;
    setError('');
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        const styles = hostRef.current ? getComputedStyle(hostRef.current) : null;
        const resolveColor = (
          name: string,
          fallbackName: string,
          fallback: string,
        ) => {
          const raw =
            styles?.getPropertyValue(name).trim() ||
            styles?.getPropertyValue(fallbackName).trim() ||
            fallback;
          if (!raw) return fallback;
          // Mermaid cannot parse color-mix()/var() expressions. Resolve the
          // token through a probe element so Mermaid receives an rgb()/hex.
          const probe = document.createElement('span');
          probe.style.color = raw;
          probe.style.display = 'none';
          document.body.appendChild(probe);
          const resolved = getComputedStyle(probe).color.trim();
          probe.remove();
          return normalizeCssColor(resolved || fallback);
        };
        const token = (name: string, fallbackName: string, fallback: string) =>
          resolveColor(name, fallbackName, fallback);
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: 'inherit',
          themeVariables: {
            background: token('--md-surface', '--color-surface', 'transparent'),
            primaryColor: token(
              '--md-surface-subtle',
              '--color-surface-subtle',
              'transparent'
            ),
            primaryTextColor: token('--md-text', '--color-text', 'currentColor'),
            primaryBorderColor: token('--md-border', '--color-border', 'transparent'),
            lineColor: token('--md-border-strong', '--color-border-strong', 'transparent'),
            secondaryColor: token(
              '--md-success-soft',
              '--color-accent-soft',
              'transparent'
            ),
            tertiaryColor: token('--md-info-soft', '--color-info-soft', 'transparent'),
          },
        });
        const result = await withMermaidNonce(() =>
          mermaid.render(idRef.current, normalized),
        );
        if (cancelled) return;
        const url = URL.createObjectURL(
          new Blob([result.svg], { type: 'image/svg+xml' }),
        );
        if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
        imageUrlRef.current = url;
        setImage({ url, encoded: encodeSvg(result.svg) });
      } catch (err) {
        if (cancelled) return;
        setImage(null);
        setError(err instanceof Error ? err.message : '图表渲染失败');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [normalized, isDark, prefs.mdTheme, prefs.mdCustomCss, appTheme]);

  useEffect(
    () => () => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    },
    [],
  );

  return {
    hostRef,
    normalized,
    image,
    error,
  };
}

export type MermaidDiagramState = ReturnType<typeof useMermaidDiagram>;
