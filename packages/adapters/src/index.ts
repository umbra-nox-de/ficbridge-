import type { Chapter, Story, StorySource } from '@ficbridge/core';
import type { FormattedContent } from '@ficbridge/core';

export interface SourceAdapter {
  readonly source: StorySource;
  canImport(input: { fileName?: string; mimeType?: string; url?: string }): boolean;
  parseAuthorizedImport(file: File): Promise<{ story: Story; chapters: Array<Chapter & { content: FormattedContent }> }>;
}

// Network adapters must use source-approved, authorized access paths.
// The initial release supports user-supplied files and does not crawl story websites.
