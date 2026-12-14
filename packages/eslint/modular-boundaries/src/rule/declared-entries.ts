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

/** The root member keyed `section`, whatever its value. */
export const sectionMember = (
  root: ObjectNode,
  section: DependencySection
): MemberNode | undefined => {
  return root.members.find((candidate) => keyOf(candidate) === section);
};

/** The object value of the root's `section`; `undefined` when absent or not an object. */
export const sectionObject = (
  root: ObjectNode,
  section: DependencySection
): ObjectNode | undefined => {
  const value = sectionMember(root, section)?.value;

  if (value?.type !== 'Object') return undefined;

  return value;
};

const sectionEntries = (
  root: ObjectNode,
  section: DependencySection
): DeclaredEntry[] => {
  const value = sectionObject(root, section);

  if (value === undefined) return [];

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
