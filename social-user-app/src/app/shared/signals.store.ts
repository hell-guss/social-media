import { signal, computed, Injectable } from '@angular/core';

type Role = 'user' | 'admin';
type SafeUser = { id: number; role: Role; fullName?: string; email?: string };

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private _user = signal<SafeUser | null>(null);

  private _adminUrl = signal<string>(
    localStorage.getItem('ADMIN_URL') || 'http://localhost:3443'
  );

  constructor() {
    const raw = localStorage.getItem('SESSION_USER');
    if (raw) {
      try {
        this._user.set(JSON.parse(raw));
      } catch {
        // ignore
      }
    }
  }

  userId = computed(() => this._user()?.id ?? null);


  role = computed(() => (this._user()?.role as Role) ?? ('user' as Role));

  isAuth = computed(() => !!this._user());
  adminUrl = computed(() => this._adminUrl());

  setUser(u: { id: number; role?: Role; fullName?: string; email?: string }) {
    const safe: SafeUser = {
      id: u.id,
      role: u.role || 'user',
      fullName: u.fullName,
      email: u.email,
    };
    this._user.set(safe);
    localStorage.setItem('SESSION_USER', JSON.stringify(safe));
  }

  signOut() {
    this._user.set(null);
    localStorage.removeItem('SESSION_USER');
  }


  setAdminUrl(url: string) {
    this._adminUrl.set(url);
    localStorage.setItem('ADMIN_URL', url);
  }
}
