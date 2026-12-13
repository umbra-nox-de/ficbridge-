import type { ImportBundle } from '../validation/import';
import { validateImportBundle } from '../validation/import';
import { db } from './db';
export async function saveImport(input:unknown):Promise<void>{const bundle:ImportBundle=validateImportBundle(input);await db.transaction('rw',db.stories,db.chapters,async()=>{await db.stories.put(bundle.story);await db.chapters.bulkPut(bundle.chapters);});}
export async function listStories(){return db.stories.orderBy('updatedAt').reverse().toArray();}
export async function getStoryWithChapters(storyId:string){const story=await db.stories.get(storyId);if(!story)return undefined;const chapters=await db.chapters.where('storyId').equals(storyId).sortBy('ordinal');return {story,chapters};}
