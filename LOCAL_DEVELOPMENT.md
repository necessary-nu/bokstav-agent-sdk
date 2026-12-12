# Paired local development

Both fork packages can be developed and packaged without publication. The CLI
vendors a built SDK tarball, verifies its SHA-512 integrity, and bundles the SDK
for consumer installation. The SDK's CLI peer remains a semver dependency,
satisfied by the actual local CLI during development.

The upstream package lock was removed rather than misrepresenting upstream
artifacts as fork artifacts. Do not commit absolute `file:` references,
generated bundles, or fabricated registry integrity to this SDK repository.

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

This verifies source interoperability, not a packaged consumer installation.
After building and testing the SDK, use `npm pack --ignore-scripts` to produce
the artifact for the CLI's `vendor/bokstav-agent-sdk/` directory. Record its
source commit and integrity, regenerate the CLI dependency graph, and test the
packed CLI and standalone executable outside either checkout.

Registry publication is a separate release choice, not a local-build
prerequisite. Set `BOKSTAV_REGISTRY_READY=true` only after published packages
can support the registry CI path. Release jobs remain disabled pending review;
upstream bot automation and live-provider CI require separate explicit
repository-variable opt-ins.
