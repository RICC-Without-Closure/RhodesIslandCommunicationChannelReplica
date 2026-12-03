# @ricc-replica/channel-assets

Canonical asset corpus for the channel replica. The package is framework-independent and contains no playback, rendering, component, feed, or orchestration behavior.

The root entry exports `channelAssets`, a manifest of canonical file names used by controlled packages. Binary files are public under `./assets/*`. Hosts resolve those files to URLs and inject the resulting URL maps into UI, audio, and background packages.

Asset groups:

- `assets/ui/`: channel interface images used by multiple presentation implementations.
- `assets/audio/`: channel-level audio resources.
- `assets/background/threejs/`: scene resources consumed by the Three.js background pipeline.

Hosts may replace individual URLs, but controlled packages keep the canonical file-name keys exported by the manifest.

Third-party asset rights are documented in the repository `NOTICE`.
