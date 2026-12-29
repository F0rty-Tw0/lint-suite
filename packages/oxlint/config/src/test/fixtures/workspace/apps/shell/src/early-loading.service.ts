import type { Observable } from 'rxjs';

export class EarlyLoading {
  public load$(): Observable<Plan[]> {
    this.state.loading(true);

    return this.api.getPlans$();
  }
}
