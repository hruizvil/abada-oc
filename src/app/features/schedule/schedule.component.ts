import { Component, inject, signal, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { Closure, upcomingClosure } from '../../core/schedule/class-calendar';
import { ClosureNoteComponent } from '../../shared/ui/closure-note.component';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, RouterModule, ClosureNoteComponent],
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.scss']
})
export class ScheduleComponent implements OnInit {
  private dataService = inject(DataService);
  scheduleData = signal<any>(null);
  // Browser-only: a prerendered page would freeze the build date's notice.
  readonly closure = signal<Closure | undefined>(
    isPlatformBrowser(inject(PLATFORM_ID)) ? upcomingClosure(new Date()) : undefined);

  ngOnInit() {
    this.dataService.getSchedule().subscribe(data => {
      this.scheduleData.set(data);
    });
  }
}
