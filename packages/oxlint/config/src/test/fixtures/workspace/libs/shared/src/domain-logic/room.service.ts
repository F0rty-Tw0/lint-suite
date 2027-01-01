import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class RoomService {
  readonly count = signal(0);
}
