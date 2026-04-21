import { Component, inject } from '@angular/core';
import { Nests } from '../../../../core/services/nests';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';
import { FilerService } from '../../../../core/services/filer/filer-service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-create-nest-dialog',
  imports: [FormsModule, IonIcon],
  templateUrl: './create-nest-dialog.html',
  styleUrl: './create-nest-dialog.scss'
})
export class CreateNestDialog {

  nestName: string = '';
  nestImage: File | null = null;
  previewlogoPath: string | null = null;

  private nestsService = inject(Nests);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<CreateNestDialog>);
  private filerService = inject(FilerService);

  async onAddNest(): Promise<void> {
    const userId = this.authService.getUserId();

    let nestlogoPath: string | null = null;

    if (this.nestImage) {
      const filePath = this.filerService.getNestPictureUrl(this.nestImage);

      await lastValueFrom(this.filerService.uploadFile(this.nestImage, filePath));

      nestlogoPath = filePath;
    }

    this.nestsService.addNest(this.nestName, userId, nestlogoPath).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error: ", err)
    });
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
