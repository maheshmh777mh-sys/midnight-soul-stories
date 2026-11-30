export const validSoulCode = (code: string) => /^\d{4}[A-Z]{3}$/.test(code);
export const validPin = (pin: string) => /^\d{4}$/.test(pin);
export const capsuleLocked = (date: string | null, now = Date.now()) => date !== null && new Date(date).getTime() > now;
export const canDeleteMessage = (senderId: string, userId: string) => senderId === userId;
export function canViewStory(ownerId:string,viewerId:string,connected:boolean,hiddenIds:readonly string[]) {
 return ownerId===viewerId || (connected && !hiddenIds.includes(viewerId));
}
