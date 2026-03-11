import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { DmMsg } from './models';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket = io({ withCredentials:true });

  on(event:string, cb:(...a:any[])=>void) { this.socket.on(event, cb); }
  emit(event:string, payload:any) { this.socket.emit(event, payload); }

  joinAs(userId:number) { this.socket.emit('auth:login', { userId }); }
  sendDm(to:number, text:string, from?:number) { this.socket.emit('dm:send', { to, text, from }); }
  onDm(cb:(m:DmMsg)=>void) { this.socket.on('dm:msg', cb); }
}
