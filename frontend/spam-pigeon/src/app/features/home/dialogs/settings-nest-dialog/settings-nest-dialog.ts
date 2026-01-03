import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Nests } from '../../../../core/services/nests';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { ImageConverter } from '../../../../core/services/utils/image-converter';

@Component({
  selector: 'app-settings-nest-dialog',
  imports: [MatTabsModule, FormsModule],
  templateUrl: './settings-nest-dialog.html',
  styleUrl: './settings-nest-dialog.scss'
})
export class SettingsNestDialog {

  private nestsService = inject(Nests);
  private dialogRef = inject(MatDialogRef<SettingsNestDialog>);
  private nestsEventService = inject(NestsEventsService);
  private imageConverter = inject(ImageConverter);

  protected nestResource = this.nestsService.nestResource;

  nestName: string | undefined = this.nestResource.value()?.Name;
  nestImage: File | null = null;
  previewImageData: string | undefined = this.nestResource.value()?.ImageData;

  async onModifyNest() : Promise<void> {
    const nestId = this.nestResource.value()?.Id;
    const ownerId = this.nestResource.value()?.OwnerId;
    let nestImageData = this.nestResource.value()?.ImageData;
    
    if (!nestId || !ownerId || !this.nestName || !nestImageData)  {
      return
    }

    if (this.nestImage) {
      nestImageData = await this.imageConverter.fileToBase64(this.nestImage);
    }

    this.nestsService.modifyNest(nestId, ownerId, this.nestName, nestImageData).subscribe({
      next: () => this.dialogRef.close(),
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
}
