import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';
import { SocketService } from '../../shared/socket.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  me: any = null;
  birthDate = '';
  isOwner = false;

  readonly PLACEHOLDER = '/static/img/placeholder-avatar.jpg';

  profileAvatarSrc = this.PLACEHOLDER;
  avatarUrl = '';
  previewAvatarSrc = this.PLACEHOLDER;

  myPosts: any[] = [];
  friends: any[] = [];
  allUsers: any[] = [];

  // порядок сортировки постов: 'new' — сначала новые, 'old' — сначала старые
  sortOrder: 'new' | 'old' = 'new';

  showEdit = false;
  msg = '';

  addFriendMode = false;
  friendInput = '';
  addFriendError = '';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    public session: SessionStore,
    private socket: SocketService
  ) {}

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    const myIdFromSession = this.session.userId();
    const targetId = routeId || myIdFromSession;

    this.isOwner = !routeId || routeId === String(myIdFromSession || '');

    if (!targetId) return;

    this.loadUser(targetId);
    this.loadPosts(targetId);
    this.loadFriends(targetId);

    this.api.users().subscribe(list => (this.allUsers = list || []));

    this.socket.on('news:changed', () => this.loadPosts(targetId));
  }

  loadUser(id: string | number) {
    this.api.user(id).subscribe((u: any) => {
      this.me = u;
      this.birthDate = u.birthDate || '';

      const fallback = `/static/avatars/${u.id}.jpg`;
      const src = u.avatar || fallback;

      this.profileAvatarSrc = src;
      this.avatarUrl = u.avatar || '';
      this.previewAvatarSrc = src;
    });
  }

  loadPosts(id: string | number) {
    this.api.userNews(id).subscribe(list => {
      this.myPosts = list || [];
      this.applySort();
    });
  }

  // применяем выбранный порядок сортировки к массиву myPosts
  applySort() {
    if (!this.myPosts || !this.myPosts.length) return;

    this.myPosts = [...this.myPosts].sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;

      //new — сначала новые (большее время, потом меньшее)
      if (this.sortOrder === 'new') {
        return bTime - aTime;
      } else {
        //old — сначала старые
        return aTime - bTime;
      }
    });
  }

  loadFriends(id: string | number) {
    this.api.userFriends(id).subscribe(list => {
      this.friends = (list || []).map(f => ({
        ...f,
        _avatarSrc: f.avatar || `/static/avatars/${f.id}.jpg`
      }));
    });
  }

  saveProfile() {
    if (!this.isOwner || !this.me) return;
    const id = this.me.id || this.session.userId();
    if (!id) return;

    const patch: any = {
      fullName: this.me.fullName,
      birthDate: this.birthDate,
      avatar: this.avatarUrl ?? this.me.avatar ?? ''
    };

    this.api.updateUser(id, patch).subscribe(() => {
      const fallback = `/static/avatars/${id}.jpg`;
      const finalSrc = patch.avatar || fallback;

      this.profileAvatarSrc = finalSrc;
      this.previewAvatarSrc = finalSrc;
      this.me.avatar = patch.avatar || '';

      this.msg = 'Сохранено';
      setTimeout(() => (this.msg = ''), 1500);
      this.showEdit = false;
    });
  }

  onAddFriend() {
    this.addFriendError = '';
    const meId = this.me?.id || this.session.userId();
    if (!meId) {
      this.addFriendError = 'userId отсутствует (не авторизованы)';
      return;
    }

    const raw = (this.friendInput || '').trim();
    if (!raw) {
      this.addFriendError = 'укажите id или email друга';
      return;
    }

    let friendId = raw;
    if (!raw.startsWith('u') && isNaN(Number(raw))) {
      const found = this.allUsers.find(u => u.email === raw);
      if (!found) {
        this.addFriendError = 'пользователь с таким email не найден';
        return;
      }
      friendId = found.id;
    }

    this.api.addFriend(meId, friendId).subscribe({
      next: () => {
        this.loadFriends(meId);
        this.friendInput = '';
        this.addFriendMode = false;
      },
      error: err => {
        this.addFriendError = err?.error?.error || 'ошибка добавления';
      }
    });
  }

  onAvatarUrlInput(val: string) {
    this.avatarUrl = val;
    this.previewAvatarSrc = val || this.profileAvatarSrc || this.PLACEHOLDER;
  }

  clearAvatar() {
    const id = this.me?.id || this.session.userId();
    if (!id) return;

    this.api.updateUser(id, { avatar: '' }).subscribe(() => {
      this.profileAvatarSrc = this.PLACEHOLDER;
      this.previewAvatarSrc = this.PLACEHOLDER;
      if (this.me) this.me.avatar = '';
      this.msg = 'Аватар удалён';
      setTimeout(() => (this.msg = ''), 1500);
    });
  }

  onProfileAvatarError() {
    this.profileAvatarSrc = this.PLACEHOLDER;
  }

  onFriendAvatarError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.PLACEHOLDER;
  }

  onPreviewAvatarError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.PLACEHOLDER;
  }
}
