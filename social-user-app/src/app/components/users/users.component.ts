// src/app/components/users/users.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../shared/api.service';
import { User } from '../../shared/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  list: User[] = [];
  loading = true;
  readonly placeholder = '/static/img/placeholder-avatar.jpg';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.users().subscribe(users => {
      this.list = users;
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
