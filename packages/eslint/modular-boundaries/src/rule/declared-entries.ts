import type {
  DeclaredEntry,
  DependencySection,
  MemberNode,
  ObjectNode
} from './common/dependency-checks.type.ts';

const SECTIONS: DependencySection[] = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies'
];

const keyOf = (member: MemberNode): string => {
  const { name } = member;

  if (name.type === 'String') return name.value;

  return name.name;
};

const specOf = (member: MemberNode): string | undefined => {
  const { value } = member;

  if (value.type !== 'String') return undefined;

  return value.value;
};

const sectionEntries = (
  root: ObjectNode,
  section: DependencySection
): DeclaredEntry[] => {
  const member = root.members.find((candidate) => keyOf(candidate) === section);
  const value = member?.value;

  if (value?.type !== 'Object') return [];

  const toEntry = (entry: MemberNode): DeclaredEntry => {
    const declared: DeclaredEntry = {
      name: keyOf(entry),
      spec: specOf(entry),
      section,
      member: entry
    };

    return declared;
  };

  return value.members.map(toEntry);
};

/** Dependency entries of a package.json root object, section by section in install order. */
export const declaredEntries = (root: ObjectNode): DeclaredEntry[] => {
  const toEntries = (section: DependencySection): DeclaredEntry[] => {
    return sectionEntries(root, section);
  };

  return SECTIONS.flatMap(toEntries);
};
