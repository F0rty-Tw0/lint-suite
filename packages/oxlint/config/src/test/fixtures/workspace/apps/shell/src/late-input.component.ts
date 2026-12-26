import { Component, inject, input } from '@angular/core';

@Component({ selector: 'app-late-input', template: '' })
export class LateInput {
  private readonly api = inject(Api);
  public readonly id = input(0);
}
