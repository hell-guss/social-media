// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app/app';
import { FeedComponent } from './app/components/feed/feed.component';
import { AddPostComponent } from './app/components/add-post/add-post.component';
import { FriendsComponent } from './app/components/friends/friends.component';
import { ChatComponent } from './app/components/chat/chat.component';
import { UsersComponent } from './app/components/users/users.component';
import { AuthComponent } from './app/components/auth/auth.component';
import { ProfileComponent } from './app/components/profile/profile.component';
import { RegisterComponent } from './app/components/register/register.component';

const routes: Routes = [
  { path: '', component: FeedComponent },
  { path: 'add', component: AddPostComponent },
  { path: 'friends', component: FriendsComponent },
  { path: 'chat', component: ChatComponent },
  { path: 'users', component: UsersComponent },
  { path: 'users/:id', component: ProfileComponent },
  { path: 'auth', component: AuthComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'register', component: RegisterComponent },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    importProvidersFrom(HttpClientModule)
  ]
}).catch(err => console.error(err));
