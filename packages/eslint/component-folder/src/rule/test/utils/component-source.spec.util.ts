/** A component with this metadata, such as `templateUrl: './card.html'`. */
export const componentOf = (name: string, metadata: string): string => {
  return `import { Component } from '@angular/core';\n\n@Component({ ${metadata} })\nexport class ${name} {}\n`;
};

/** A component with a template file and a style file. */
export const fileComponent = (name: string): string => {
  return componentOf(name, `templateUrl: './${name}.html', styleUrl: './${name}.scss'`);
};

export const inlineComponent = (name: string): string => componentOf(name, "template: '<p></p>', styles: 'p { margin: 0 }'");
