import type { NewToolDefinition } from '@/lib/new-tool-catalog';
import PdfLocalToolsClient from './PdfLocalToolsClient';
import PdfToWordClient from './PdfToWordClient';
import PdfUtilityClient from './PdfUtilityClient';

export default function PdfWorkbench({ tool }: { tool: NewToolDefinition }) {
  const Workbench = tool.mode === 'pdf-to-word' ? PdfToWordClient
    : ['compress', 'rotate', 'attachments'].includes(tool.mode) ? PdfLocalToolsClient : PdfUtilityClient;
  return <Workbench tool={tool} />;
}
