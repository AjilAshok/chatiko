import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserStatus, StatusItem } from '../../../../core/models/status.model';

@Component({
  selector: 'app-status-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-viewer.component.html',
  styleUrl: './status-viewer.component.scss'
})
export class StatusViewerComponent implements OnInit, OnDestroy {
  @Input() status!: UserStatus;
  @Output() close = new EventEmitter<void>();

  currentIndex = 0;
  progress = 0;
  timer: any;
  currentItem!: StatusItem;

  ngOnInit() {
    this.showItem(0);
  }

  showItem(index: number) {
    if (index >= this.status.items.length) {
      this.close.emit();
      return;
    }

    this.currentIndex = index;
    this.currentItem = this.status.items[index];
    this.progress = 0;

    clearInterval(this.timer);
    const duration = this.currentItem.duration * 1000;
    const interval = 50;
    const step = 100 / (duration / interval);

    this.timer = setInterval(() => {
      this.progress += step;
      if (this.progress >= 100) {
        this.next();
      }
    }, interval);
  }

  next() {
    this.showItem(this.currentIndex + 1);
  }

  prev() {
    if (this.currentIndex > 0) {
      this.showItem(this.currentIndex - 1);
    }
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
