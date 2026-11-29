# Code readability

- Write code that is understandable to humans: a teammate should be able to follow its intent and behavior by reading it. Optimize for clarity and maintainability, not cleverness or terseness.
- Use descriptive names and straightforward control flow. Keep functions focused, and avoid dense expressions, unnecessary abstractions, and hidden side effects.
- If a React component grows too large or difficult to follow, split it into smaller components in separate files.
- Avoid creating `index.ts` barrel files; import modules directly from their file paths.
- Add brief comments when they explain why a non-obvious decision or constraint exists; do not comment on code that is already self-explanatory.
