import * as ts from 'typescript';

import { createTypeChecker, parameterNamesFromFunction } from './compaction.ts';
import { createBoundaryStringDiagnosticError } from './diagnostics.ts';
import { isBoundaryStringMessageKey } from './module-id.ts';

export const INDEPENDENT_MESSAGE_LIMIT = 200;
export const INDEPENDENT_MESSAGE_SUFFIX = '.independent-functions.ts';

export type IndependentMessage = {
  key: string;
  sourceFile: ts.SourceFile;
  declaration: ts.ArrowFunction | ts.FunctionDeclaration;
  start: number;
  end: number;
  parameterNames: readonly string[];
};

export function isSettledMessageGroup({ name }: { name: string }): boolean {
  return /^\d{4}$/u.test(name) && name !== '0000' && name !== '9999';
}

export function isPendingMessageGroup({ name }: { name: string }): boolean {
  return /^9999-[a-z0-9]+$/u.test(name);
}

function invalidDeclaration({ sourceFile, node, message }: {
  sourceFile: ts.SourceFile;
  node: ts.Node;
  message: string;
}): never {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  throw createBoundaryStringDiagnosticError({
    code: 'message-source-invalid',
    message: `[naidan-boundary-strings] ${sourceFile.fileName}:${line + 1}:${character + 1}: ${message}`,
  });
}

function exportedFunction({ sourceFile, statement }: { sourceFile: ts.SourceFile; statement: ts.Statement }): {
  name: ts.Identifier;
  declaration: IndependentMessage['declaration'];
} {
  const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
  if (modifiers?.length === 1 && modifiers[0]?.kind === ts.SyntaxKind.ExportKeyword) {
    if (ts.isFunctionDeclaration(statement) && statement.name !== undefined && statement.body !== undefined && statement.asteriskToken === undefined) {
      return { name: statement.name, declaration: statement };
    }
    if (ts.isVariableStatement(statement) && (statement.declarationList.flags & ts.NodeFlags.Const) !== 0) {
      const [entry, extra] = statement.declarationList.declarations;
      if (entry !== undefined && extra === undefined && ts.isIdentifier(entry.name)
        && entry.type === undefined && entry.initializer !== undefined && ts.isArrowFunction(entry.initializer)
        && entry.initializer.modifiers === undefined) {
        return { name: entry.name, declaration: entry.initializer };
      }
    }
  }
  return invalidDeclaration({ sourceFile, node: statement, message: 'Expected an exported synchronous function or const arrow function.' });
}

function validateReferences({ checker, exportsBySymbol, message }: {
  checker: ts.TypeChecker;
  exportsBySymbol: ReadonlyMap<ts.Symbol, string>;
  message: IndependentMessage;
}): void {
  const { declaration, key, parameterNames, sourceFile } = message;

  function visit({ node, inType }: { node: ts.Node; inType: boolean }): void {
    if (ts.isImportTypeNode(node)
      || (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword)
      || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)) {
      invalidDeclaration({ sourceFile, node, message: `Independent message "${key}" cannot use import.` });
    }

    const isType = inType || ts.isTypeNode(node);
    if (ts.isIdentifier(node)) {
      const symbol = ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node
        ? checker.getShorthandAssignmentValueSymbol(node.parent)
        : checker.getSymbolAtLocation(node);
      const referencedKey = symbol === undefined ? undefined : exportsBySymbol.get(symbol);
      if (referencedKey !== undefined && (referencedKey !== key || (!isType && parameterNames.length > 0))) {
        invalidDeclaration({ sourceFile, node, message: `Independent message "${key}" cannot reference exported message "${referencedKey}".` });
      }
      const propertyName = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node;
      if (!isType && symbol === undefined && !propertyName && ['eval', 'require', 'module', 'exports', '__dirname', '__filename'].includes(node.text)) {
        invalidDeclaration({ sourceFile, node, message: `Independent message "${key}" cannot use ${node.text}.` });
      }
    }
    ts.forEachChild(node, child => visit({ node: child, inType: isType }));
  }

  for (const typeParameter of declaration.typeParameters ?? []) {
    visit({ node: typeParameter, inType: true });
  }
  for (const parameter of declaration.parameters) {
    visit({ node: parameter, inType: false });
  }
  if (declaration.type !== undefined) {
    visit({ node: declaration.type, inType: true });
  }
  if (declaration.body !== undefined) {
    visit({ node: declaration.body, inType: false });
  }
}

export function readIndependentMessages({ filePath, source }: { filePath: string; source: string }): ReadonlyMap<string, IndependentMessage> {
  const compilerPath = filePath.replaceAll('\\', '/');
  const sourceFile = ts.createSourceFile(compilerPath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS) as ts.SourceFile & {
    readonly parseDiagnostics: readonly ts.Diagnostic[];
  };
  const parseError = sourceFile.parseDiagnostics[0];
  const leadingComments = ts.getLeadingCommentRanges(source, 0) ?? [];
  const hasTypeScriptDirective = leadingComments.some(({ pos, end }) => /@ts-(?:no)?check\b/u.test(source.slice(pos, end)));
  if (parseError !== undefined || hasTypeScriptDirective || sourceFile.referencedFiles.length > 0
    || sourceFile.typeReferenceDirectives.length > 0 || sourceFile.libReferenceDirectives.length > 0 || sourceFile.hasNoDefaultLib) {
    const detail = parseError === undefined ? 'File-wide TypeScript directives require an individual message file.'
      : ts.flattenDiagnosticMessageText(parseError.messageText, '\n');
    throw createBoundaryStringDiagnosticError({ code: 'message-source-invalid', message: `[naidan-boundary-strings] ${filePath}: ${detail}` });
  }
  if (sourceFile.statements.length === 0 || sourceFile.statements.length > INDEPENDENT_MESSAGE_LIMIT) {
    throw createBoundaryStringDiagnosticError({
      code: 'message-source-invalid',
      message: `[naidan-boundary-strings] ${filePath}: Expected 1 to ${INDEPENDENT_MESSAGE_LIMIT} independent messages.`,
    });
  }

  const checker = createTypeChecker({ moduleId: compilerPath, sourceCode: source, sourceFile });
  const messages = new Map<string, IndependentMessage>();
  const exportsBySymbol = new Map<ts.Symbol, string>();
  let previousEnd = 0;
  for (const statement of sourceFile.statements) {
    const { name, declaration } = exportedFunction({ sourceFile, statement });
    const key = name.text;
    if (!isBoundaryStringMessageKey({ key }) || messages.has(key)) {
      invalidDeclaration({ sourceFile, node: name, message: `Invalid or duplicate message key "${key}".` });
    }
    const parameter = declaration.parameters[0];
    if (parameter !== undefined && (!ts.isObjectBindingPattern(parameter.name) || parameter.name.elements.length === 0
      || parameter.initializer !== undefined || parameter.questionToken !== undefined || parameter.dotDotDotToken !== undefined)) {
      invalidDeclaration({ sourceFile, node: parameter, message: `Message "${key}" requires one non-empty destructured argument or no arguments.` });
    }
    const trailing = ts.getTrailingCommentRanges(source, statement.end)?.at(-1);
    const start = Math.max(previousEnd, statement.getFullStart());
    const end = trailing?.end ?? statement.end;
    previousEnd = end;
    let parameterNames: readonly string[];
    try {
      parameterNames = parameterNamesFromFunction({ key, messageFunction: declaration });
    } catch (error) {
      invalidDeclaration({ sourceFile, node: declaration, message: error instanceof Error ? error.message : String(error) });
    }
    messages.set(key, { key, sourceFile, declaration, start, end, parameterNames });
    const symbol = checker.getSymbolAtLocation(name);
    if (symbol !== undefined) {
      exportsBySymbol.set(symbol, key);
    }
  }
  if (source.slice(previousEnd).trim() !== '') {
    invalidDeclaration({ sourceFile, node: sourceFile.endOfFileToken, message: 'Attach comments to a message declaration so repacking can move them with the message.' });
  }
  for (const message of messages.values()) {
    validateReferences({ checker, exportsBySymbol, message });
  }
  return messages;
}
