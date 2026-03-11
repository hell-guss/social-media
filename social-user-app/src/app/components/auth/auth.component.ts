import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';
import { Router } from '@angular/router';

@Component({
  selector:'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl:'./auth.component.html'
})
export class AuthComponent {
  mode:'login'|'register' = 'login';
  fullName=''; email=''; password=''; err='';

  constructor(private api: ApiService, private session: SessionStore, private router: Router) {}

  toggle(m:'login'|'register'){ this.err=''; this.mode = m; }

  submit(){
    this.err='';
    if (this.mode==='login') {
      this.api.login(this.email, this.password).subscribe({
        next: u => { this.session.setUser({ id:u.id, role:u.role, fullName:u.fullName, email:u.email }); this.router.navigateByUrl('/profile'); },
        error: e => this.err = e?.error?.error || 'Неверный email или пароль'
      });
    } else {
      this.api.register(this.fullName, this.email, this.password).subscribe({
        next: u => { this.session.setUser({ id:u.id, role:u.role, fullName:u.fullName, email:u.email }); this.router.navigateByUrl('/profile'); },
        error: e => this.err = e?.error?.error || 'Ошибка регистрации'
      });
    }
  }
}
