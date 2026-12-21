import type { AchievementItem } from '../types';

export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    slug: 'first-mission',
    title: 'First Mission',
    description: 'Completed your very first coding mission in LogicGalaxy.',
    icon: 'Rocket',
  },
  {
    slug: 'initial-explorer',
    title: 'Skill Explorer',
    description: 'Finished a 5-question initial skill assessment.',
    icon: 'Compass',
  },
  {
    slug: 'loop-explorer',
    title: 'Loop Explorer',
    description: 'Solved a Python loops mission and traced execution in the Robot Laboratory.',
    icon: 'Repeat',
  },
  {
    slug: 'sql-navigator',
    title: 'SQL Navigator',
    description: 'Solved a SQL query mission in Database City.',
    icon: 'Database',
  },
  {
    slug: 'what-if-challenger',
    title: 'What-If Scientist',
    description: 'Predicted and solved a changed-condition edge case in the What If Lab.',
    icon: 'FlaskConical',
  },
  {
    slug: 'debug-detective',
    title: 'Debug Detective',
    description: 'Fixed an initial mistake and turned a failed attempt into a passing solution.',
    icon: 'SearchCheck',
  },
  {
    slug: 'galaxy-builder',
    title: 'Galaxy Builder',
    description: 'Completed 5 or more missions across your personal skill galaxy.',
    icon: 'Sparkles',
  },
];
