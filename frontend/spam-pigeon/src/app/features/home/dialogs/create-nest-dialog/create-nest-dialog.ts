import { Component, inject } from '@angular/core';
import { Nests } from '../../../../core/services/nests';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';
import { FilerService } from '../../../../core/services/filer/filer-service';
import { lastValueFrom } from 'rxjs';
import { ModifyNestPayload } from '../settings-nest-dialog/settings-nest-dialog';

@Component({
  selector: 'app-create-nest-dialog',
  imports: [FormsModule, IonIcon],
  templateUrl: './create-nest-dialog.html',
  styleUrl: './create-nest-dialog.scss'
})
export class CreateNestDialog {

  nestImage: File | null = null;
  previewlogoPath: string | null = null;

  private nestsService = inject(Nests);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<CreateNestDialog>);
  private filerService = inject(FilerService);

  protected nestName: string  = this.nestsService.nestResource.value()?.name ?? '';

  async onAddNest(): Promise<void> {
    const userId = this.authService.getUserId();

    const res = await lastValueFrom(
      this.nestsService.addNest(this.nestName, userId, null)
    );
    const nestId = res.nestId;

    if (this.nestImage && nestId) {
      const filePath = await lastValueFrom(
        this.filerService.uploadFile(this.nestImage, 'nest-pictures', nestId)
      );

      const payload: ModifyNestPayload = { id: nestId, name: this.nestName, logoPath: filePath };

      await lastValueFrom(
        this.nestsService.modifyNest(payload)
      );
    }

    this.dialogRef.close('added');
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.nestImage = input.files[0];
      this.previewlogoPath = URL.createObjectURL(this.nestImage);
    } else {
      this.nestImage = null;
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
