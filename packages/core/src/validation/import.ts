import { z } from 'zod';
import { StorySchema, ChapterSchema } from '../models/story';
import { FormattedContentSchema } from '../models/formatted-content';
export const ImportBundleSchema=z.object({formatVersion:z.literal(1),story:StorySchema,chapters:z.array(ChapterSchema).min(1)}).superRefine((bundle,ctx)=>{const ids=new Set<string>();bundle.chapters.forEach((chapter,index)=>{if(chapter.storyId!==bundle.story.id)ctx.addIssue({code:z.ZodIssueCode.custom,path:['chapters',index,'storyId'],message:'Chapter belongs to a different story.'});if(ids.has(chapter.id))ctx.addIssue({code:z.ZodIssueCode.custom,path:['chapters',index,'id'],message:'Duplicate chapter ID.'});ids.add(chapter.id);if(!FormattedContentSchema.safeParse(chapter.content).success)ctx.addIssue({code:z.ZodIssueCode.custom,path:['chapters',index,'content'],message:'Chapter contains unsupported formatted content.'});});});
export type ImportBundle=z.infer<typeof ImportBundleSchema>;
export function validateImportBundle(input:unknown):ImportBundle{return ImportBundleSchema.parse(input);}
