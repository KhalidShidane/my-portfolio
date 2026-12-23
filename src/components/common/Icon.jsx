import {
  Award,
  BookOpen,
  Briefcase,
  Circle,
  Clock,
  Code,
  Database,
  GraduationCap,
  Languages,
  Layers,
  Mail,
  MapPin,
  Monitor,
  Server,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, XBrandIcon } from './BrandIcons';

/**
 * Icon registry: lets data files reference icons by string key
 * (keeps portfolioData.js free of component imports).
 */
const ICONS = {
  award: Award,
  'book-open': BookOpen,
  briefcase: Briefcase,
  clock: Clock,
  code: Code,
  database: Database,
  github: GithubIcon,
  'graduation-cap': GraduationCap,
  languages: Languages,
  layers: Layers,
  linkedin: LinkedinIcon,
  mail: Mail,
  'map-pin': MapPin,
  monitor: Monitor,
  server: Server,
  sparkles: Sparkles,
  trophy: Trophy,
  wrench: Wrench,
  x: XBrandIcon,
};

export default function Icon({ name, ...props }) {
  const Component = ICONS[name] ?? Circle;
  return <Component aria-hidden="true" focusable="false" {...props} />;
}
