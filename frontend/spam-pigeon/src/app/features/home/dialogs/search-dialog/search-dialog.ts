import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Nests } from '../../../../core/services/nests';
import { FriendshipsService } from '../../../../core/services/friendships';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { HomeScreen } from '../../../../core/services/home-screen';
import { MatDialogRef } from '@angular/material/dialog';
import { PrivateChatService } from '../../../../core/services/private-chat-service';

@Component({
  selector: 'app-search-dialog',
  imports: [ReactiveFormsModule, Base64ImagePipe],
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

  searchForm = this.fb.nonNullable.group({
    searchValue: '',
  });

  searchValue = toSignal(
    this.searchForm.controls.searchValue.valueChanges.pipe(
      startWith('')
    ),
    { initialValue: '' }
  );

  filteredFrendships = computed(() => {
    const search = this.searchValue().toLowerCase();

    return this.friendshipsResource.value()?.filter(
      friendship => friendship.user.displayedName.toLowerCase().includes(search)
    ) ?? [];
  });

  filteredNests = computed(() => {
    const search = this.searchValue().toLowerCase();

    return this.nestsResource.value()?.filter(
      nest => nest.name.toLowerCase().includes(search)
    ) ?? [];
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

}
