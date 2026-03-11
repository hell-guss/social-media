import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { News, User } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  register(fullName: string, email: string, password: string) {
    return this.http.post<User>('/api/auth/register', { fullName, email, password });
  }

  login(email: string, password: string) {
    return this.http.post<User>('/api/auth/login', { email, password });
  }

  users(status?: 'active' | 'blocked') {
    return this.http.get<User[]>(`/api/users${status ? `?status=${status}` : ''}`);
  }

  user(id: number | string) {
    return this.http.get<User>(`/api/users/${id}`);
  }

  updateUser(id: number | string, patch: any) {
    return this.http.patch<User>(`/api/users/${id}`, patch);
  }

  friends(userId: number | string) {
    return this.http.get<User[]>(`/api/users/${userId}/friends`);
  }

  news(params: {
    visibleOnly?: 1 | 0 | true | false;
    userId?: number | string;
    feedFor?: number | string;
  } = { visibleOnly: 1 }) {
    const q = new URLSearchParams();
    if (params.visibleOnly !== undefined) q.set('visibleOnly', String(params.visibleOnly));
    if (params.userId !== undefined) q.set('userId', String(params.userId));
    if (params.feedFor !== undefined) q.set('feedFor', String(params.feedFor));
    return this.http.get<News[]>(`/api/news?${q.toString()}`);
  }

  addNews(authorId: number | string, text: string, images: string[] = []) {
    return this.http.post<News>('/api/news', { authorId, text, images });
  }

  toggleNews(id: number | string, active?: boolean) {
    return this.http.patch<News>(`/api/news/${id}/toggle`, { active });
  }

  dmHistory(me: number | string, other: number | string) {
    return this.http.get<any[]>(`/api/dm/${me}/${other}`);
  }

  feed(forUserId: string | number) {
    return this.news({ feedFor: forUserId, visibleOnly: 1 });
  }

  userNews(userId: string | number) {
    return this.news({ userId, visibleOnly: 1 });
  }

  userFriends(id: number | string) {
    return this.http.get<any[]>(`/api/users/${id}/friends`);
  }

  addFriend(userId: number | string, friendIdOrEmail: number | string) {
    return this.http.post(`/api/users/${userId}/friends`, {
      friendId: friendIdOrEmail
    });
  }
}
