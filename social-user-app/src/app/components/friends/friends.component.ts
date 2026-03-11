import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';
import { User } from '../../shared/models';

@Component({
  selector: 'app-friends',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './friends.component.html'
})
export class FriendsComponent implements OnInit {
  list: User[] = [];
  loading = true;
  readonly placeholder = '/static/img/placeholder-avatar.jpg';

  constructor(private api: ApiService, private session: SessionStore) {}

  ngOnInit() {
    const id = this.session.userId();
    if (!id) {
      this.loading = false;
      return;
    }
    this.api.friends(id).subscribe((v) => {
      this.list = v;
      this.loading = false;
    });
  }

  trackId = (_: number, u: User) => u.id;

  avatarFor(u: any): string {
    if (u?.avatar) return u.avatar;
    if (u?.photo) return u.photo;
    return `/static/img/users/${u.id}/avatar.jpg`;
  }

  onAvatarError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.placeholder;
  }
}
