/** A component with this metadata, such as `templateUrl: './card.html'`. */
export const componentOf = (name: string, metadata: string): string => {
  return `import { Component } from '@angular/core';\n\n@Component({ ${metadata} })\nexport class ${name} {}\n`;
};

/** The component of the file `<file>.component.ts`, with a template file and a style file of the same name. */
export const fileComponent = (file: string): string => {
  return componentOf('Verse', `templateUrl: './${file}.component.html', styleUrl: './${file}.component.scss'`);
};

export const inlineComponent = (name: string): string => componentOf(name, "template: '<p></p>', styles: 'p { margin: 0 }'");
