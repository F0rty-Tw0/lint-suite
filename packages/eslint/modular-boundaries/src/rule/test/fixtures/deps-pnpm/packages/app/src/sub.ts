import { readFileSync } from 'node:fs';

import { scoped } from '@scope/pkg/sub';
import { lib } from '@deps/lib';
import { app } from '@deps/app';
import { map } from 'lodash/fp';

import { internal } from '#internal';

import { local } from './local';

export const sub = map(scoped, [lib, app, internal, local, readFileSync]);
