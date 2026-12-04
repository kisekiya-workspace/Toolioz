import type { NewToolDefinition } from '@/lib/new-tool-catalog';
import DeveloperUtilityClient from './DeveloperUtilityClient';
import ImageUtilityClient from './ImageUtilityClient';

const imageFileModes = new Set(['exif', 'gps', 'dimensions', 'ocr']);

export default function DeveloperWorkbench({ tool }: { tool: NewToolDefinition }) {
  return imageFileModes.has(tool.mode)
    ? <ImageUtilityClient tool={tool} />
    : <DeveloperUtilityClient tool={tool} />;
}
