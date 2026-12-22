import {
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  Folder,
  Image,
  Link,
  Music,
  Sparkles,
  Video,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

/** Curated icon vocabulary for `:::card{icon="…"}` directives. */
export const DIRECTIVE_CARD_ICONS: Record<string, LucideIcon> = {
  book: BookOpen,
  check: CheckCircle2,
  code: Code2,
  database: Database,
  file: FileText,
  folder: Folder,
  image: Image,
  link: Link,
  music: Music,
  sparkles: Sparkles,
  video: Video,
  workflow: Workflow,
};

export function directiveCardIcon(name: string | undefined): LucideIcon {
  if (!name) return Sparkles;
  return DIRECTIVE_CARD_ICONS[name.trim().toLowerCase()] ?? Sparkles;
}
