import { OverlayModule } from '@angular/cdk/overlay';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { NestUser } from '../../../../../core/services/nests';
import { User, UserService } from '../../../../../core/services/user';

@Component({
  selector: 'app-member-item-component',
  imports: [IonIcon, OverlayModule],
  templateUrl: './member-item-component.html',
  styleUrl: './member-item-component.scss',
})

export class MemberItemComponent implements OnInit{
  @Input({ required: true }) member!: NestUser
  @Output() deleteMember = new EventEmitter<number>();

  private userService = inject(UserService)
  memberView?: User;

  // TODO: do zmiany po zmianie API
  ngOnInit(): void {
    console.log(this.member.UserId);
    this.userService.getUserData(this.member.UserId)
      .subscribe(user => this.memberView = user);
  }

  optsOverlayOpen = false;

  toggleOptsOverlay() {
    this.optsOverlayOpen = !this.optsOverlayOpen;
  }

  closeOptsOverlay() {
    this.optsOverlayOpen = false;
  }

  onDeleteMemberClick() {
    this.deleteMember.emit(this.member.UserId);
    this.optsOverlayOpen = false;
  }
}
