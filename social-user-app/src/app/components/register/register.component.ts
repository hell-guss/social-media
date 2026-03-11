import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';

@Component({
  selector:'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl:'./register.component.html'
})
export class RegisterComponent {
  fullName = ''; email=''; password=''; saved=false; err='';
  constructor(private api: ApiService, private session: SessionStore) {}
  submit() {
    this.err='';
    this.api.register(this.fullName, this.email, this.password).subscribe({
      next: (u)=>{ this.session.setUser({ id: u.id, role: u.role, fullName: u.fullName, email: u.email }); this.saved = true; },
      error: (e)=>{ this.err = e?.error?.error || 'Ошибка регистрации'; }
    });
  }
}
