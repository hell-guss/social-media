import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/api.service';
import { SessionStore } from '../../shared/signals.store';

@Component({
  selector:'app-add-post',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl:'./add-post.component.html'
})
export class AddPostComponent {
  text = ''; saved = false;
  constructor(private api: ApiService, private session: SessionStore) {}
  submit(){ const uid = this.session.userId(); if (!uid) { alert('Сначала зарегистрируйтесь'); return; }
    this.api.addNews(uid, this.text).subscribe(()=>{ this.text=''; this.saved = true; });
  }
}
