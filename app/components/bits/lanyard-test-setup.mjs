import { register } from 'node:module';

// Node otherwise resolves MeshLine's CJS entry, mixing Three constructors.
// The browser bundler resolves its ESM entry; use the same entry in tests.
const source = `
export function resolve(specifier, context, nextResolve) {
  return nextResolve(
    specifier === 'meshline' ? 'meshline/dist/index.js' : specifier,
    context
  );
}
`;
register(`data:text/javascript,${encodeURIComponent(source)}`, import.meta.url);
