import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Nests } from '../../../../core/services/nests';
import { FriendshipsService } from '../../../../core/services/friendships';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';

@Component({
  selector: 'app-search-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './search-dialog.html',
  styleUrl: './search-dialog.scss',
})
export class SearchDialog implements OnInit {

  private fb = inject(FormBuilder);
  private nestsService = inject(Nests);
  private friendshipsService = inject(FriendshipsService);

  //protected nestsResource = this.nestsService.nestsResource;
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

  // filteredNests = computed(() => {
  //   const search = this.searchValue().toLowerCase();

  //   return this.nestsResource.value()?.filter(
  //     nest => nest.name.toLowerCase().includes(search)
  //   ) ?? [];
  // });

  ngOnInit(): void {
    this.friendshipsResource.reload();
    //this.nestsResource.reload();
  }

}
