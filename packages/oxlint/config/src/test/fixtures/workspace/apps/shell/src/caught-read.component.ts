import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

@Component({ selector: 'app-caught-read', template: '' })
export class CaughtRead {
  private readonly api = inject(Api);
  protected readonly plans = toSignal(this.api.getPlans$().pipe(catchError(() => of(null))));
}
