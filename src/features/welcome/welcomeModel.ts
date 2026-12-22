import { DESKTOP_RELEASE_CHANNELS } from '../../config/releases';

export interface WelcomePageProps {
  isNewUser: boolean;
  onComplete: () => void;
  onOpenExtensionsSettings: () => void;
}

export const WELCOME_PLATFORM_NAMES = Array.from(
  new Set(DESKTOP_RELEASE_CHANNELS.map((channel) => channel.name)),
);
