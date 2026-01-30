import { Component, inject } from '@angular/core';
import { Nests } from '../../../../core/services/nests';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ImageConverter } from '../../../../core/services/utils/image-converter';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-create-nest-dialog',
  imports: [FormsModule, IonIcon],
  templateUrl: './create-nest-dialog.html',
  styleUrl: './create-nest-dialog.scss'
})
export class CreateNestDialog {

  nestName: string = '';
  nestImage: File | null = null;
  previewImageData: string | null = null;

  private nestsService = inject(Nests);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<CreateNestDialog>);
  private imageConverter = inject(ImageConverter);


  async onAddNest(): Promise<void> {
    const userId = this.authService.getUserId();

    let nestImageData: string | null = null;

    if (this.nestImage) {
      nestImageData = await this.imageConverter.fileToBase64(this.nestImage);
    }


    this.nestsService.addNest(this.nestName, userId, nestImageData).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error: ", err)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.nestImage = input.files[0];
      this.previewImageData = URL.createObjectURL(this.nestImage);
    } else {
      this.nestImage = null;
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
