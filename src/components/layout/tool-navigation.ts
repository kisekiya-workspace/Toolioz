import { CATEGORIES, PUBLIC_TOOLS, type Category } from '@/lib/tools';
import { canonicalToolPath } from '@/lib/tool-routes';

const categoryRoots: Partial<Record<Category, string[]>> = {
  utility: ['/tools'],
  gaming: ['/gaming', '/minecraft', '/pokemon', '/dnd'],
  makers: ['/makers', '/craft', '/kitchen', '/maker', '/home', '/music', '/electronics', '/converters'],
};

export const toolGroups = CATEGORIES.map((category) => ({
  ...category,
  hub: categoryRoots[category.id as Category]?.[0] ?? `/${category.id}`,
  tools: PUBLIC_TOOLS.filter((tool) => tool.category === category.id && tool.href !== '/resume-builder')
    .sort((first, second) => first.title.localeCompare(second.title, 'en')),
}));

export function activeToolCategory(pathname: string): string | undefined {
  const path = canonicalToolPath(pathname);
  return PUBLIC_TOOLS.find((tool) => tool.href === path)?.category ?? toolGroups.find(({ id, hub }) =>
    (categoryRoots[id as Category] ?? [hub]).some((root) => path === root || path.startsWith(`${root}/`)),
  )?.id;
}
