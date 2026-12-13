import Dexie, { type EntityTable } from 'dexie';
import type { Chapter, ReadingProgress, Story } from '../models/story';
export class FicBridgeDatabase extends Dexie {
  stories!: EntityTable<Story,'id'>;
  chapters!: EntityTable<Chapter,'id'>;
  readingProgress!: EntityTable<ReadingProgress,'storyId'>;
  constructor(name='FicBridge') { super(name); this.version(1).stores({stories:'id, source, title, authorName, importedAt, updatedAt, contentHash',chapters:'id, storyId, [storyId+ordinal], contentHash',readingProgress:'storyId, updatedAt'}); }
}
export const db=new FicBridgeDatabase();
