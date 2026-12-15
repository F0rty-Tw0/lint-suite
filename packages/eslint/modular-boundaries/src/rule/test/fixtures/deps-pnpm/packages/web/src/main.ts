import { transform } from '@babel/core';
import { lib } from '@alias/lib';
import chalk from 'chalk';
import dayjs from 'dayjs';
import { build } from 'esbuild';
import { of } from 'rxjs';
import { z } from 'zod';

export const main = [transform, lib, chalk, dayjs, build, of, z];
