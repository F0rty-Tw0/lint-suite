export const ENUM_RESTRICTION = {
  selector: 'TSEnumDeclaration[declare!=true]',
  message:
    'enum is not erasable syntax; use a union of literals or an as-const object.'
};

export const NAMESPACE_RESTRICTION = {
  selector: 'TSModuleDeclaration[kind="namespace"][declare!=true]',
  message: 'namespace is not erasable syntax; use a module.'
};
