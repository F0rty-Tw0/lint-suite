// The '*' entry keeps untagged projects free to import.
export const PROJECT_CONSTRAINTS = [
  { sourceTag: 'type:lib', onlyDependOnLibsWithTags: ['type:lib'] },
  { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:lib'] },
  { sourceTag: 'layer:frontend', onlyDependOnLibsWithTags: ['layer:frontend', 'layer:shared'] },
  { sourceTag: 'layer:backend', onlyDependOnLibsWithTags: ['layer:backend', 'layer:shared'] },
  { sourceTag: 'layer:shared', onlyDependOnLibsWithTags: ['layer:shared'] },
  { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }
];
