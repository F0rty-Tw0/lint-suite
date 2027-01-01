const IMPORTS = `import { Injectable, Service, computed, linkedSignal, resource, signal } from '@angular/core';
import type { Resource, ResourceRef, Signal, WritableResource, WritableSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { httpResource } from '@angular/common/http';
import type { HttpResourceRef } from '@angular/common/http';`;

/** A service with these members, and with the Angular names that they use imported. */
export const serviceWith = (members: string): string => {
  return `${IMPORTS}\n\n@Service()\nexport class RoomService {\n  ${members}\n}\n`;
};
