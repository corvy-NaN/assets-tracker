declare module '*.css' {
  const content: Record<string, string>
  export default content
}

// Disappear minor vscode TypeScript error when importing files.css