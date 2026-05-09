import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Nests } from '../../../../core/services/nests';
import { MemberItemComponent } from "./member-item-component/member-item-component";
import { NestMembersService } from '../../../../core/services/nest-members-service';
import { FilerService } from '../../../../core/services/filer/filer-service';
import { lastValueFrom } from 'rxjs';
import { FileUrlPipe } from "../../../../shared/pipes/file-url-pipe";
import { HomeScreen } from '../../../../core/services/home-screen';

export interface ModifyNestPayload {
  id: number;
  name?: string;
  ownerId?: number;
  logoPath?: string;
}

@Component({
  selector: 'app-settings-nest-dialog',
  imports: [MatTabsModule, ReactiveFormsModule, MemberItemComponent, FileUrlPipe],
  templateUrl: './settings-nest-dialog.html',
  styleUrl: './settings-nest-dialog.scss'
})

export class SettingsNestDialog implements OnInit{

  private nestsService = inject(Nests);
  private membersService = inject(NestMembersService);
  private dialogRef = inject(MatDialogRef<SettingsNestDialog>);
  private fb = inject(FormBuilder);
  private filerService = inject(FilerService);
  private homeScreen = inject(HomeScreen);

  protected nestResource = this.nestsService.nestResource;

  form = this.fb.group({
    name: ['', Validators.required],
    ownerId: [null as number | null]
  });

  nestImage: File | null = null;
  previewImageUrl?: string;
  previewlogoPath?: string;

  ngOnInit(): void {
    this.nestResource.reload();
    const nest = this.nestResource.value();
    if (!nest) return;

    this.form.patchValue({
      name: nest.name,
      ownerId: nest.ownerId
    });

    this.previewlogoPath = nest.logoPath;
  }

  async onModifyNest() : Promise<void> {
    const nest = this.nestResource.value();
    if (!nest) return;

    const payload: ModifyNestPayload = { id: nest.id };
    const { name, ownerId } = this.form.value;

    if ( name !== null && name !== nest.name) {
      payload.name = name;
    } else {
      payload.name = nest.name;
    }

    if (ownerId !== null && ownerId !== nest.ownerId) {
      payload.ownerId = ownerId
    }

    if (this.nestImage) {
      const filePath = await lastValueFrom(
        this.filerService.uploadFile(this.nestImage, 'nest-pictures', nest.id)
      );

      payload.logoPath = filePath;

      if (nest.logoPath) {
          this.filerService.deleteFile(nest.logoPath).subscribe();
      }
    } else {
      payload.logoPath = nest.logoPath;
    }


    const {id, ...changes} = payload;
    if (Object.keys(changes).length === 0) {
      this.dialogRef.close();
      return;
    }

    this.nestsService.modifyNest(payload).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
    });
  }

  onDeleteMember(userId: number) {
    const nestId = this.nestResource.value()?.id;
    if (nestId) {
      this.membersService.deleteMember(nestId, userId).subscribe();
    }
  }

  onNestDelete() {
    const nestId = this.nestResource.value()?.id;
    if (nestId) {
      this.nestsService.deleteNest(nestId).subscribe();
    }

    this.homeScreen.navigateToOverview();

    this.dialogRef.close();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.nestImage = input.files[0];
      this.previewImageUrl = URL.createObjectURL(this.nestImage);
    } else {
      this.nestImage = null;
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

}
