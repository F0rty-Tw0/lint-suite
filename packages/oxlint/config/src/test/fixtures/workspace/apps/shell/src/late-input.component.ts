import { Component, input, signal } from '@angular/core';

@Component({ selector: 'app-late-input', template: '' })
export class LateInput {
  private readonly total = signal(0);
  public readonly id = input(0);
}
