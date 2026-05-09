import { OverlayModule } from '@angular/cdk/overlay';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { NestUserViewModel } from '../../../../../core/services/nests';
import { FileUrlPipe } from "../../../../../shared/pipes/file-url-pipe";

@Component({
  selector: 'app-member-item-component',
  imports: [IonIcon, OverlayModule, FileUrlPipe],
  templateUrl: './member-item-component.html',
  styleUrl: './member-item-component.scss',
})

export class MemberItemComponent {
  @Input({ required: true }) member!: NestUserViewModel
  @Output() deleteMember = new EventEmitter<number>();

  optsOverlayOpen = false;

  toggleOptsOverlay() {
    this.optsOverlayOpen = !this.optsOverlayOpen;
  }

  closeOptsOverlay() {
    this.optsOverlayOpen = false;
  }

  onDeleteMemberClick() {
    this.deleteMember.emit(this.member.userId);
    this.optsOverlayOpen = false;
  }
}
