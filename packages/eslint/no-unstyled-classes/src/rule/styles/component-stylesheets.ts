import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import type { ComponentDescriptor } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { componentMetadata } from '@lint-suite/rule-internals/component-metadata.ts';

import type { StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { templateComponents } from './template-components.ts';

const SIBLING_EXTENSIONS = ['.scss', '.css'];
const HTML_EXTENSION = /\.html$/iu;

const matchesTemplate = (metadata: ComponentDescriptor, directory: string, templateFilename: string): boolean => {
  const { templateUrl } = metadata;

  if (templateUrl === null) return false;

  const declared = resolve(directory, templateUrl);
  const linted = resolve(templateFilename);

  return declared === linted;
};

const templateMetadata = (componentPath: string, templateFilename: string): ComponentDescriptor | null => {
  const components = componentMetadata(componentPath);
  const directory = dirname(componentPath);
  const matches = (metadata: ComponentDescriptor): boolean => {
    return matchesTemplate(metadata, directory, templateFilename);
  };
  const matched = components.find(matches);

  if (matched !== undefined) return matched;

  const isOnly = components.length === 1;

  if (!isOnly) return null;

  const [only] = components;

  return only ?? null;
};

export const stylesheetFiles = (paths: string[], directory: string): StylesheetSource[] => {
  const sources: StylesheetSource[] = [];

  for (const path of paths) {
    const resolved = resolve(directory, path);
    const isPresent = existsSync(resolved);

    if (!isPresent) continue;

    const source: StylesheetSource = { kind: 'file', path: resolved };

    sources.push(source);
  }

  return sources;
};

const inlineSources = (styles: string[], componentPath: string): StylesheetSource[] => {
  const sourceOf = (style: string): StylesheetSource => {
    const source: StylesheetSource = {
      kind: 'inline',
      source: style,
      path: componentPath
    };

    return source;
  };

  return styles.map(sourceOf);
};

const descriptorSources = (metadata: ComponentDescriptor, componentPath: string): StylesheetSource[] => {
  const directory = dirname(componentPath);
  const files = stylesheetFiles(metadata.styleUrls, directory);
  const inline = inlineSources(metadata.styles, componentPath);

  return [...files, ...inline];
};

const metadataSources = (componentPath: string, templateFilename: string): StylesheetSource[] => {
  const metadata = templateMetadata(componentPath, templateFilename);

  if (metadata === null) return [];

  return descriptorSources(metadata, componentPath);
};

const siblingSources = (templateFilename: string): StylesheetSource[] => {
  const base = templateFilename.replace(HTML_EXTENSION, '');
  const candidateOf = (extension: string): string => `${base}${extension}`;
  const candidates = SIBLING_EXTENSIONS.map(candidateOf);

  return stylesheetFiles(candidates, dirname(templateFilename));
};

export const componentStylesheets = (templateFilename: string): StylesheetSource[] => {
  const componentPath = templateFilename.replace(HTML_EXTENSION, '.ts');
  const sources = metadataSources(componentPath, templateFilename);

  if (sources.length > 0) return sources;

  return siblingSources(templateFilename);
};

/** The styles of every component that names the template, also of one whose file has another name. */
export const namingComponentStylesheets = (templatePath: string): StylesheetSource[] => {
  const components = templateComponents(templatePath);

  return components.flatMap(({ path, descriptor }) => descriptorSources(descriptor, path));
};
