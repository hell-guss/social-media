import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './feed.component.html'
})
export class FeedComponent implements OnInit {
  items: any[] = [];
  loading = true;

  readonly placeholder = '/static/img/placeholder-avatar.jpg';

  constructor(private api: ApiService, public session: SessionStore) {}

  ngOnInit(): void {
    const me = this.session.userId();
    if (me) {
      this.api.feed(me).subscribe(list => {
        this.items = list;
        this.loading = false;
      });
    } else {
      this.api.news({ visibleOnly: 1 }).subscribe(list => {
        this.items = list;
        this.loading = false;
      });
    }
  }

  avatarFor(n: any): string {
    const author = n?.author;
    if (author?.avatar) {
      return author.avatar;
    }
    const id = author?.id || n?.authorId;
    if (id) {
      return `/static/avatars/${id}.jpg`;
    }
    return this.placeholder;
  }

  onAvatarError(ev: Event) {
    const img = ev.target as HTMLImageElement;
    img.src = this.placeholder;
  }
}
