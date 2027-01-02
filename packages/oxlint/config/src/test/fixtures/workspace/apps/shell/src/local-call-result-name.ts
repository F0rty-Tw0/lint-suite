import { DestroyRef, inject, signal } from '@angular/core';

const city = signal({ name: 'Oslo' });

export const firstWord = (text: string): string | undefined => text.split(' ')[0];

export const onLeave = (run: () => void): (() => void) => inject(DestroyRef).onDestroy(run);

export const cityName = (): string => city().name;
