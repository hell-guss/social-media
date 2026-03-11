import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app';

import { RegisterComponent } from './components/register/register.component';
import { FeedComponent } from './components/feed/feed.component';
import { AddPostComponent } from './components/add-post/add-post.component';
import { FriendsComponent } from './components/friends/friends.component';
import { ChatComponent } from './components/chat/chat.component';
import { UsersComponent } from './components/users/users.component';
import { AuthComponent } from './components/auth/auth.component';
import { ProfileComponent } from './components/profile/profile.component';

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

@NgModule({
  declarations: [],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    RouterModule.forRoot(routes),

    AppComponent,
    RegisterComponent,
    FeedComponent,
    AddPostComponent,
    FriendsComponent,
    ChatComponent,
    UsersComponent,
    AuthComponent,
    ProfileComponent,
  ],
})
export class AppModule {}
