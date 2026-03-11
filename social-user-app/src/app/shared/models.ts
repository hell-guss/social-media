export interface User {
  id:number; fullName:string;
  status:'active'|'blocked'; role:'user'|'admin';
  email?:string; avatar?:string;
}
export interface News { id:number; authorId:number; text:string; images?:string[]; active:boolean; createdAt:string; author?:User }
export interface DmMsg { chatId:string; from:number; to:number; text:string; ts:string }
