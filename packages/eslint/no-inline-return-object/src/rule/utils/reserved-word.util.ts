/** Words that cannot name a constant and that a type name can turn into, such as `Class`. */
const RESERVED_A_TO_I =
  /^(?:arguments|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|eval|export|extends|false|finally|for|function|if|implements|import)$/u;
const RESERVED_I_TO_Z =
  /^(?:in|instanceof|interface|let|new|null|package|private|protected|public|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|with|yield)$/u;

export const isReservedWord = (name: string): boolean => RESERVED_A_TO_I.test(name) || RESERVED_I_TO_Z.test(name);
