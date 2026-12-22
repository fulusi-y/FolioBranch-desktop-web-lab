import React from 'react';
import { useAssetUrl } from '../../hooks/useAssetUrl';
import { isSafeMediaUrl, type DirectiveAttrs } from '../../lib/markdownDirectives';

interface DirectiveMediaProps {
  kind: 'audio' | 'video';
  attrs: DirectiveAttrs;
}

/**
 * Shared audio/video renderer for MarkdownView and Tiptap NodeViews. Keeping
 * this in one component guarantees identical URL resolution, playback flags
 * and placeholder behavior in preview and editing.
 */
export const DirectiveMedia: React.FC<DirectiveMediaProps> = ({ kind, attrs }) => {
  const safeSrc = attrs.src && isSafeMediaUrl(attrs.src) ? attrs.src : '';
  const safePoster = attrs.poster && isSafeMediaUrl(attrs.poster) ? attrs.poster : '';
  const src = useAssetUrl(safeSrc);
  const poster = useAssetUrl(safePoster);
  if (!src) {
    return (
      <div className="md-media-placeholder">
        在源码中为 `::{kind}` 填写 src 地址，或使用属性面板导入 / 填写资源。
      </div>
    );
  }
  if (kind === 'audio') {
    return (
      <div className={poster ? 'md-audio-card has-poster' : 'md-audio-card'}>
        {poster ? (
          <img
            src={poster}
            alt={attrs.title || attrs.alt || '音频封面'}
            className="md-audio-poster"
            loading="lazy"
          />
        ) : null}
        <audio
          src={src}
          controls
          autoPlay={attrs.autoplay === 'true'}
          loop={attrs.loop === 'true'}
          muted={attrs.muted === 'true'}
        />
      </div>
    );
  }
  return (
    <video
      src={src}
      poster={poster || undefined}
      controls
      autoPlay={attrs.autoplay === 'true'}
      loop={attrs.loop === 'true'}
      muted={attrs.muted === 'true'}
    />
  );
};
