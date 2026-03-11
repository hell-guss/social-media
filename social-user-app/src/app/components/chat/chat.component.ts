import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SocketService } from '../../shared/socket.service';
import { SessionStore } from '../../shared/signals.store';
import { ApiService } from '../../shared/api.service';
import { DmMsg, User } from '../../shared/models';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit {
  users: User[] = [];
  targetId: number | null = null;
  text = '';
  msgsByChat: Record<string, DmMsg[]> = {};

  constructor(
    private socket: SocketService,
    public session: SessionStore,
    private api: ApiService
  ) {}

  ngOnInit() {
    const uid = this.session.userId();
    if (uid) {
      this.socket.joinAs(uid);
    }

    this.api.users().subscribe(u => {
      this.users = uid ? u.filter(x => x.id !== uid) : u;
    });

    this.socket.onDm((m: DmMsg) => {
      if (!this.msgsByChat[m.chatId]) this.msgsByChat[m.chatId] = [];
      this.msgsByChat[m.chatId].push(m);
    });
  }

  chatId(a: number | string, b: number | string) {
    return [String(a), String(b)].sort().join(':');
  }

  currentChatId() {
    const me = this.session.userId();
    return me && this.targetId ? this.chatId(me, this.targetId) : '';
  }

  trackMsg = (_: number, m: DmMsg) => m.ts + ':' + m.from + ':' + m.text;

  onTargetChange() {
    const me = this.session.userId();
    if (!me || !this.targetId) return;
    const chatId = this.chatId(me, this.targetId);
    this.api.dmHistory(me, this.targetId).subscribe(msgs => {
      this.msgsByChat[chatId] = msgs;
    });
  }

  send() {
    const me = this.session.userId();
    if (!me || !this.targetId || !this.text.trim()) return;
    this.socket.sendDm(this.targetId, this.text.trim(), me);
    this.text = '';
  }
}
