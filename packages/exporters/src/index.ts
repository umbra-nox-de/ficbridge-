import type { Story, Chapter, FormattedContent } from '@ficbridge/core';
export interface ExportDocument { story: Story; chapters: Array<Chapter & { content: FormattedContent }>; }
export interface StoryExporter { readonly format: 'epub' | 'cbz'; export(document: ExportDocument): Promise<Blob>; }
// EPUB and CBZ serializers are planned for later phases; this contract decouples import parsing from output formats.
