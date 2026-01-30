import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";
import { ISettings, Settings } from '../../../core/services/settings';
import { Subscription } from 'rxjs';
import { UserService } from '../../../core/services/user';
import { ImageConverter } from '../../../core/services/utils/image-converter';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { Auth } from '../../../core/services/auth';
import { Router } from '@angular/router';


export interface ModifyUserPayload {
  displayedName?: string;
  email?: string;
  bio?: string;
  gender?: number;
  dateOfBirth?: string;
  imageData?: string;
}

@Component({
  selector: 'app-settings-modal',
  imports: [ReactiveFormsModule, IonIcon, Base64ImagePipe],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})
export class SettingsModal implements OnInit {

  private userService = inject(UserService);
  private auth = inject(Auth);
  private router = inject(Router);
  private dialogRef = inject(MatDialogRef<SettingsModal>);
  private imageConverter = inject(ImageConverter);
  private fb = inject(FormBuilder);

  protected currentUserResource = this.userService.currentUserResource;

  form = this.fb.group({
    displayedName: ['', Validators.required],
    email: ['', Validators.required],
    bio: [''],
    gender: [null as number | null, Validators.required],
    dateOfBirth: ['', Validators.required]
  })

  userImage: File | null = null;
  previewImageUrl? : string;
  previewImageData? : string;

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

    this.previewImageData = user.imageData;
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
      payload.imageData = await this.imageConverter.fileToBase64(this.userImage);
    } else {
      payload.imageData = user.imageData;
    }

    const {id, ...changes} = payload;

    if (Object.keys(changes).length === 0) {
      this.dialogRef.close();
      return;
    }

    this.userService.modifyUser(payload).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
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
