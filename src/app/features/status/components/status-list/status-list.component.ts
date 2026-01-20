import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusService } from '../../../../core/services/status.service';
import { UserStatus } from '../../../../core/models/status.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-status-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-list.component.html',
  styleUrl: './status-list.component.scss'
})
export class StatusListComponent implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() viewStatus = new EventEmitter<UserStatus>();
  statuses$!: Observable<UserStatus[]>;

  constructor(private statusService: StatusService) { }

  ngOnInit() {
    this.statuses$ = this.statusService.getStatuses();
  }

  onViewStatus(status: UserStatus) {
    this.viewStatus.emit(status);
  }

  addStatus() {
    // Simple mock implementation for now
    const text = prompt('Enter status text:');
    if (text) {
      this.statusService.uploadStatus('text', text, '', '#' + Math.floor(Math.random() * 16777215).toString(16));
    }
  }
}
