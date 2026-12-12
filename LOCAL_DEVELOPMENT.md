# Paired local development

Both fork packages are currently unpublished. Normal registry installation and
the CLI's immutable runtime dependency graph cannot resolve them yet. The
upstream package lock was removed rather than misrepresenting upstream artifacts
as fork artifacts. Keep canonical manifests on semver dependencies; do not commit
absolute `file:` references, generated bundles, or fabricated registry integrity.

For source validation with an already built Bokstav CLI, run:

```sh
bun scripts/bootstrap-local.ts ../bokstav-code
bun run check
bun test
bun run build
```

Pass the actual CLI checkout path (relative or absolute). The bootstrap installs
SDK development dependencies in a temporary fixture, links the **actual** CLI
checkout as the peer, and links the fixture's dependencies into this SDK. It does
not install or modify the CLI, replace its declarations, or modify either
canonical manifest. Build the CLI first, and ensure its own dependencies exist.
The fixture path is printed; remove the SDK `node_modules` symlink and that
fixture when finished. Existing `node_modules` is never overwritten.

This verifies source interoperability, not a clean registry consumer install or
the CLI's frozen runtime graph. After publication is separately authorized, pack
and test both packages in a consumer fixture, regenerate the SDK package lock
using the released fork CLI, and regenerate the CLI runtime graph using real
registry URLs and integrity. Set `BOKSTAV_REGISTRY_READY=true` only then. Release
jobs remain disabled pending review; upstream bot automation and live-provider
CI require separate explicit repository-variable opt-ins.
