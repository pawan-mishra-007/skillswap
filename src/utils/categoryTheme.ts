import type { BadgeVariant } from '../components/ui/Badge';
import type { SkillCategory } from '../types';

export function getCategoryBadgeVariant(category: SkillCategory): BadgeVariant {
  switch (category) {
    case 'Web Development':
    case 'Programming':
    case 'Mathematics':
      return 'indigo';
    case 'Design':
    case 'Music':
    case 'Photography':
      return 'coral';
    case 'Data Science':
    case 'Productivity':
      return 'blue';
    case 'Languages':
    case 'Communication':
      return 'yellow';
  }
}
