import {describe,it,expect} from 'vitest';
import { isFontStyle } from '@/lib/seven-fonts';
import {validSoulCode,validPin,capsuleLocked,canDeleteMessage,canViewStory,canSeeStoryViewers,createStoryLayout,parseStoryLayout} from '@/lib/seven-rules';
import { SNIPPET } from '@/components/seven/soundtrack';
describe('7Mins privacy rules',()=>{
 it('hides stories from selected connected friends',()=>{expect(canViewStory('owner','hidden',true,['hidden'])).toBe(false);expect(canViewStory('owner','allowed',true,['hidden'])).toBe(true)});
 it('allows story owners but not unconnected visitors',()=>{expect(canViewStory('owner','owner',false,[])).toBe(true);expect(canViewStory('owner','visitor',false,[])).toBe(false)});
 it('supports exactly the four requested aesthetic font preferences',()=>{expect(['clean','serif','script','mono'].every(isFontStyle)).toBe(true);expect(isFontStyle('unknown')).toBe(false)});
 it('requires exactly four numbers followed by three uppercase letters',()=>{expect(validSoulCode('1402MAH')).toBe(true);expect(validSoulCode('0707LOV')).toBe(true);expect(validSoulCode('1402mah')).toBe(false);expect(validSoulCode('140MAHH')).toBe(false);expect(validSoulCode('1402MAHH')).toBe(false)});
 it('requires exactly four numeric PIN digits',()=>{expect(validPin('7777')).toBe(true);expect(validPin('777')).toBe(false);expect(validPin('77a7')).toBe(false);expect(validPin('77777')).toBe(false)});
 it('keeps a time capsule locked until the chosen future instant',()=>{const date='2027-01-01T00:00:00Z';expect(capsuleLocked(date,Date.parse('2026-12-31T23:59:59Z'))).toBe(true);expect(capsuleLocked(date,Date.parse(date))).toBe(false);expect(capsuleLocked(null)).toBe(false)});
 it('only allows a user to manually delete their own sent message',()=>{expect(canDeleteMessage('sender','sender')).toBe(true);expect(canDeleteMessage('sender','recipient')).toBe(false)});
 it('allows a 25-second Soul Soundtrack clip',()=>{expect(SNIPPET).toBe(25)});
 it('only reveals story viewer identities to the story creator',()=>{expect(canSeeStoryViewers('owner','owner')).toBe(true);expect(canSeeStoryViewers('owner','friend')).toBe(false)});
 it('saves safe photo and overlay transforms for story playback',()=>{const layout=createStoryLayout();layout.photo={x:.25,y:-.5,scale:2};layout.caption={x:20,y:70,scale:1.4,rotation:15};layout.stickerText='Little moments worth sharing';expect(parseStoryLayout(JSON.parse(JSON.stringify(layout)))).toEqual(layout);expect(parseStoryLayout({photo:{scale:99},caption:{x:-20}}).photo.scale).toBe(4);expect(parseStoryLayout({caption:{x:-20}}).caption.x).toBe(0)});
});
