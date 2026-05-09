import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";
import { UserService } from '../../../core/services/user';
import { Auth } from '../../../core/services/auth';
import { Router } from '@angular/router';
import { FilerService } from '../../../core/services/filer/filer-service';
import { lastValueFrom } from 'rxjs';
import { enviroment } from '../../../../enviroments/enviroment';
import { FileUrlPipe } from "../../../shared/pipes/file-url-pipe";


export interface ModifyUserPayload {
  displayedName?: string;
  email?: string;
  bio?: string;
  gender?: number;
  dateOfBirth?: string;
  logoPath?: string;
}

@Component({
  selector: 'app-settings-modal',
  imports: [ReactiveFormsModule, IonIcon, FileUrlPipe],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})

export class SettingsModal {

  //TODO dodac two way binding na opcjach

  //TODO dodac mozliwosc wyswietlania opcij dynamicznie
  //jezeli boolean to checkbox, int to number, string to text itd.

  private userService = inject(UserService);
  private auth = inject(Auth);
  private router = inject(Router);
  private dialogRef = inject(MatDialogRef<SettingsModal>);
  private fb = inject(FormBuilder);
  private filerService = inject(FilerService);

  protected currentUserResource = this.userService.currentUserResource;
  protected filerApiUrl = enviroment.filerApiUrl;

  form = this.fb.group({
    displayedName: ['', Validators.required],
    email: ['', Validators.required],
    bio: [''],
    gender: [null as number | null, Validators.required],
    dateOfBirth: ['', Validators.required]
  })

  userImage: File | null = null;
  previewImageUrl? : string;
  previewlogoPath? : string;

  ngOnInit(): void {
    this.currentUserResource.reload();
    const user = this.currentUserResource.value();

    if (!user) return;

    this.form.patchValue({
      displayedName: user.displayedName,
      email: user.email,
      bio: user.bio,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.substring(0, 10) : ''
    });

    this.previewlogoPath = user.logoPath;
  }

  async onModifyUser() : Promise<void> {
    const user = this.currentUserResource.value();
    if (!user) return;

    const payload: Partial<ModifyUserPayload> & { id: number } = {id: user.id};
    const formValue = this.form.getRawValue();

    const fields: Array<keyof ModifyUserPayload> = [
      'displayedName',
      'email',
      'bio',
      'gender',
      'dateOfBirth'
    ];

    for (const field of fields) {
      const newValue = formValue[field as keyof typeof formValue];

      if (newValue !== undefined) {

        if (field === 'dateOfBirth' && newValue) {
          payload.dateOfBirth = new Date(newValue + 'T00:00:00Z').toISOString();
          continue;
        }

        payload[field] = newValue as any;
      }
    }

    if (this.userImage) {
      const filePath = await lastValueFrom(
        this.filerService.uploadFile(this.userImage, 'user-profile-pictures', user.id)
      );

      payload.logoPath = filePath;

      if (user.logoPath) {
        this.filerService.deleteFile(user.logoPath).subscribe();
      }
    } else {
      payload.logoPath = user.logoPath;
    }

    const {id, ...changes} = payload;

    if (Object.keys(changes).length === 0) {
      this.dialogRef.close();
      return;
    }

    this.userService.modifyUser(payload).subscribe({
      next: () => {
        this.dialogRef.close()

        setTimeout(() => {
          if (this.previewImageUrl) {
            URL.revokeObjectURL(this.previewImageUrl);
            this.previewImageUrl = '';
          }
        });
      },
      error: err => console.error("Error: ", err.error)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.userImage = input.files[0]
      this.previewImageUrl = URL.createObjectURL(this.userImage);
    } else {
      this.userImage = null
    }
  }

  onLogout() {
    this.auth.logout().subscribe({
      next: () => {
        this.finishLogout();
        window.location.reload();
      },
      error: () => {
        this.finishLogout();
        window.location.reload();
      }
    });
  }

  finishLogout() {
    this.dialogRef.close();
    this.router.navigate(["/login"], { replaceUrl: true });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
