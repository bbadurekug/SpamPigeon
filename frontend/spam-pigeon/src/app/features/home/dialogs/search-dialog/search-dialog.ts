import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Nest, Nests } from '../../../../core/services/nests';
import { FriendshipsService, FriendshipViewModel } from '../../../../core/services/friendships';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { HomeScreen } from '../../../../core/services/home-screen';
import { MatDialogRef } from '@angular/material/dialog';
import { PrivateChat, PrivateChatService } from '../../../../core/services/private-chat-service';
import { UserViewModel } from '../../../../core/services/user-view-model-service';
import { IonIcon } from '@ionic/angular/standalone';


type SearchResult =
  | { type: 'friend'; data: FriendshipViewModel }
  | { type: 'nest'; data: Nest }
  | { type: 'chat'; data: PrivateChat; user: UserViewModel};

@Component({
  selector: 'app-search-dialog',
  imports: [ReactiveFormsModule, Base64ImagePipe, IonIcon],
  templateUrl: './search-dialog.html',
  styleUrl: './search-dialog.scss',
})
export class SearchDialog implements OnInit {

  private dialogRef = inject(MatDialogRef<SearchDialog>)
  private fb = inject(FormBuilder);
  private nestsService = inject(Nests);
  private friendshipsService = inject(FriendshipsService);
  private privateChatsService = inject(PrivateChatService)
  private homeScreen = inject(HomeScreen);

  protected nestsResource = this.nestsService.nestsResource;
  protected friendshipsResource = this.friendshipsService.friendshipsResource;
  protected privateChatsResource = this.privateChatsService.privateChatsResource;

  searchForm = this.fb.nonNullable.group({
    searchValue: '',
  });

  searchValue = toSignal(
    this.searchForm.controls.searchValue.valueChanges.pipe(
      startWith('')
    ),
    { initialValue: '' }
  );

  protected searchResults = computed<SearchResult[]>(() => {
    const search = this.searchValue().toLowerCase();

    const friends = this.friendshipsResource.value() ?? [];
    const nests = this.nestsResource.value() ?? [];
    const chats = this.privateChatsResource.value() ?? [];

    const friendsResults: SearchResult[] = friends
      .filter(f => f.user.displayedName.toLowerCase().includes(search))
      .map(f => ({ type: 'friend', data: f }));

    const nestsResults: SearchResult[] = nests
      .filter(n => n.name.toLowerCase().includes(search))
      .map(n => ({ type: 'nest', data: n }));

    const friendIds = new Set(friends.map(f => f.friendId));

    const chatResults: SearchResult[] = chats
      .filter(c => !friendIds.has(c.user.id))
      .filter(c => c.user.displayedName.toLowerCase().includes(search))
      .map(c => ({ type: 'chat', data: c , user: c.user}));



  return [...friendsResults, ...nestsResults, ...chatResults];
});

  ngOnInit(): void {
    this.friendshipsResource.reload();
    this.nestsResource.reload();
  }

  navigateToNest(id: number) : void {
    this.homeScreen.navigateToNest(id);
    this.dialogRef.close();
  }

  navigateToPrivateChat(friendId: number) {
    this.privateChatsService.openOrCreateChatWith(friendId);
    this.dialogRef.close();
  }

  handleClick(item: SearchResult) {
  if (item.type === 'friend') {
    this.navigateToPrivateChat(item.data.friendId);
  } else if (item.type === 'nest') {
    this.navigateToNest(item.data.id);
  } else {
    this.navigateToPrivateChat(item.user.id);
  }
}

  getImage(item: SearchResult) {
    if (item.type === 'nest') return item.data.imageData;
    if (item.type == 'chat') return item.user.imageData;
    if (item.type == 'friend') return item.data.user.imageData;
    return
  }

  getName(item: SearchResult) {
    if (item.type === 'nest') return item.data.name;
    if (item.type === 'chat') return item.user.displayedName;
    if (item.type === 'friend') return item.data.user.displayedName;
    return
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
