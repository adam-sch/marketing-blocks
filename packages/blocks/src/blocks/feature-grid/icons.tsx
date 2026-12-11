import type { FeatureIconName } from '@marketing-blocks/content';
import {
  ChartColumn,
  Cloud,
  Code,
  Globe,
  LifeBuoy,
  Lock,
  type LucideIcon,
  ShieldCheck,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

/** Maps the content model's icon names to drawings. Every name must have one. */
export const featureIcons: Record<FeatureIconName, LucideIcon> = {
  analytics: ChartColumn,
  bolt: Zap,
  cloud: Cloud,
  code: Code,
  globe: Globe,
  lock: Lock,
  shield: ShieldCheck,
  support: LifeBuoy,
  users: Users,
  workflow: Workflow,
};
