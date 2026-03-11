import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';
import { Router } from '@angular/router';

@Component({
  selector:'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl:'./login.component.html'
})
export class LoginComponent {
  email=''; password=''; err='';
  constructor(private api: ApiService, private session: SessionStore, private router: Router) {}
  submit(){
    this.err='';
    this.api.login(this.email, this.password).subscribe({
      next: (u)=>{ this.session.setUser({ id: u.id, role: u.role, fullName: u.fullName, email: u.email }); this.router.navigateByUrl('/'); },
      error: (e)=>{ this.err = e?.error?.error || 'Неверный email или пароль'; }
    });
  }
}
