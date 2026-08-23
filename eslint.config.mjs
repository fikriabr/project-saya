// eslint-config-next 16 ships native flat configs, so they are spread directly.
// Going through `FlatCompat` (the eslintrc bridge) crashes with a circular
// structure error, because these configs contain plugin objects that reference
// themselves and cannot be serialised back into eslintrc form.
import coreWebVitals from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  // `eslint-config-next/typescript` already ignores .next, out, build and
  // next-env.d.ts. This only adds the scratch files used by local tooling.
  { ignores: ['_*'] },
  ...coreWebVitals,
  ...typescript,
]

export default eslintConfig
