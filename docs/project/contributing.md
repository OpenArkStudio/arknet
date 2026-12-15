# Contributing

Develop arknet as an independent header-only project. Keep protocol behavior,
IO ownership and public contracts reviewable through focused changes and
reproducible checks.

## Directory Map

<FileTree>

- include/ — Public header tree
  - arknet/ — Header-only library
    - base/ — IO scheduling, lifecycle and event queues
      - detail/ — Reusable internal helpers and buffers
        - ...
      - impl/ — Connection, send and shutdown components
        - ...
    - tcp/ — TCP and TLS stream endpoints
      - ...
    - udp/ — UDP clients, servers, sessions and cast
      - ...
    - http/ — HTTP/HTTPS, routing and WebSocket implementation
      - ...
    - websocket/ — Public WebSocket headers
      - ...
    - mysql/ — Native MySQL protocol and connection pools
      - ...
    - redis/ — Native Redis protocol and connection pools
      - ...
    - rudp/ — Reliable UDP endpoints
      - ...
    - arq/ — ARQ reliability core
      - ...
    - fec/ — Forward error correction helpers
      - ...
    - external/ — Asio and Beast provider integration
      - ...
    - util/ — Shared utility headers
      - ...
    - thirdparty/ — Bundled FEC implementation and license
      - ...
- tests/ — doctest, integration, stress and test certificates
  - ...
- benchmarks/ — Callback/coroutine benchmarks and report tools
  - ...
- examples/ — Small applications demonstrating public APIs
  - ...
- docs/ — English/Chinese Markdown, Nimbus site and reports
  - ...
- cmake/ — Dependency discovery and installed-package configuration
  - ...
- scripts/ — Formatting, benchmark matrices and report helpers
  - ...
- ports/ — vcpkg dependency overlays
  - ...

</FileTree>

## Code Style

`.clang-format` defines the C++ style: four-space indentation, Allman braces
and a 120-column limit. Group includes as system libraries, third-party libraries
and project headers, with a blank line between groups and names sorted within each
group. Public project headers precede local headers; `windows.h` precedes system
headers that depend on it. Keep conditional compilation and configuration macros
in their required order. `.editorconfig` defines UTF-8, LF line endings and editor
indentation. Use clang-format 18 to match CI.

```sh
# Check formatting; --fix applies it.
CLANG_FORMAT=clang-format-18 bash scripts/format.sh --check
CLANG_FORMAT=clang-format-18 bash scripts/format.sh --fix
```

On macOS, install LLVM 18 with `brew install llvm@18` and set
`CLANG_FORMAT="$(brew --prefix llvm@18)/bin/clang-format"`. On Ubuntu 24.04,
install `clang-format-18`. On Windows, use LLVM 18 and run the script in Git Bash.
If `clang-format` already resolves to version 18, omit `CLANG_FORMAT`.

The script checks project headers, tests, examples and benchmark C++ sources.
It excludes bundled Boost headers, doctest and historical measurement snapshots.
CI runs the same check. Formatting tools are development dependencies only.

## Build and Run Tests

When releasing a draft PR targeting `main`, wait for the new `ready_for_review`
CI run at the current head. Verify that run's source checks before requesting
merge-queue admission; earlier checks do not replace it. See [CI coverage](testing.md#ci-coverage).

See [Install and Configure](../get-started/installation.md) for dependency setup. From the repository
root, build a development configuration and run the repository check target:

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug -DARKNET_ENABLE_SSL=ON \
  -DARKNET_USE_BOOST_ASIO=OFF -DARKNET_ASIO_INCLUDE_DIR=/path/to/asio/include
cmake --build build --parallel 3
cmake --build build --target arknet_check
```

Functional tests use vendored doctest and are development-only dependencies.
`arknet_check` runs functional programs, stress checks and installed-package
consumption directly. When benchmarks are enabled, it also runs their smoke
cases. Per-program logs are under `build/tests/logs/`. This target does not
use CTest.

Run an individual executable for focused development:

```sh
build/tests/arknet_tcp_test --list-test-cases
build/tests/arknet_tcp_test --test-case="*framing*"
build/tests/arknet_tls_test --reporters=junit --out=build/tls.xml
```

For Visual Studio and other multi-configuration generators, add
`--config Debug` to the CMake build commands and use the generated
configuration subdirectory and `.exe` executable names.

Add tests that reproduce a behavior or failure, including completion counts and
shutdown where applicable. Use explicit synchronization and bounded waits for
asynchronous assertions. Shared component or provider changes need coverage
across both providers, TLS on/off and owned/external IO where affected. Run
sanitizers for lifetime and concurrency changes; run benchmark programs in
separate Release builds. The current checked configurations and remaining
coverage are recorded in [Testing](testing.md).

For a `CI - required` metadata-finalization timeout, retain the failed run and
compare its bounded `Prerequisite snapshot:` diagnostics as described in
[CI coverage](testing.md#ci-coverage). Record the run/attempt and pending job/step
identities. A later successful metadata read does not replace that run's failed
acceptance; the state digest is diagnostic evidence, not a freshness guarantee.

## Benchmark and Report Changes

Benchmark sources belong in `benchmarks/` and remain runnable by library users.
Keep them independent of doctest. Compare identical hardware, dependencies,
compiler settings and workloads; do not run benchmarks alongside builds or
other tests.

The standard procedure, command options and measurement definitions are in
[Methodology](../performance/methodology.md). [IO Models](../concepts/io-models.md) explains shared-context and
sharded-context comparisons, including native Asio coroutine workloads.
The optional report generator's packages are listed in
`benchmarks/requirements-report.txt`.

Retain raw JSON, exact commands, host metadata, source revision and binary
hashes with a report. Separate short smoke checks from performance evidence.
Do not infer production capacity from loopback throughput or compare callback
message RTT with coroutine batch RTT as if they were the same metric.

## Documentation and Commit History

Every documentation page has an English and a Chinese version. The language
icon in the header opens the same page in the other language.
Update both versions together. Keep examples, commands,
defaults, limitations and status equivalent. Place detailed material under
`docs/` and keep the root README concise. New pages also need navigation entries
and working relative links on the static site and on GitHub.

Organize documentation into Overview, Get started, Concepts, Features, Guides,
Examples, Reference, Performance and Project. Concepts explain behavior and
constraints; guides complete one task with steps and a verifiable result;
reference pages specify exact interfaces and defaults; performance pages retain
measurement conditions, charts and raw data. Each protocol has overview, server,
client, configuration and performance pages. Link to shared mechanisms rather
than maintaining duplicate explanations.

Edit the Markdown sources under `docs/`. The build in `docs/site/` generates
localized pages, syntax highlighting, search, SVG assets, clean per-page Markdown,
`llms.txt` and `llms-full.txt`. Generated content is ignored by Git.
Node.js 22.23.4+ is required only to build or preview documentation:

```sh
cd docs/site
npm ci
npm run dev -- --host 127.0.0.1 --port 8767
npm run check
```

The documentation preview opens at `http://127.0.0.1:8767/docs/`.
The theme icon cycles through System, Light and Dark. The project homepage
and documentation share the same preference.
`npm run check` checks the content conversion, Astro types, build output,
internal page links, anchors, SVG paths and AI reading endpoints.
Legacy Docsify hash links still redirect.
Keep `@cloudflare/nimbus-docs` pinned and review starter updates before upgrading.

Use fenced `mermaid` blocks for editable diagrams. Diagram pages load the bundled
renderer without a CDN, follow the color theme and keep wide diagrams scrollable.
Readers can expand the original source; Markdown exports retain the Mermaid block.
If JavaScript is unavailable or rendering fails, the code remains readable.
The site build also emits [licenses for its bundled dependencies](/third-party-licenses.txt).

Use Nimbus's `<Steps>` with `<Step title="…">` for sequential tasks, and
`<Aside type="note|tip|caution|danger" title="…">` for notes, suggestions,
warnings and errors. Keep a blank line between a component tag and its Markdown
body. Give callouts localized titles; use them for consequential information.
The build compiles these pages as MDX. AI exports turn steps into ordered lists
and callouts into labeled blockquotes, preserving code and links.

Published reports show the final measurements, conditions and limitations.
Keep superseded measurements and investigation logs in the raw-data archives.

Use English commit messages. Before submission, squash work-in-progress commits
into coherent, reviewed changes. Describe the final behavior and validation in
the commit or pull request; do not retain intermediate debugging history.

## Third-Party Notices

The project uses BSL-1.0. New independently written arknet core code uses
OpenArkStudio's notice. Preserve applicable notices in bundled third-party
files, including fecpp and doctest. Record newly bundled dependencies in both
[third-party notice pages](third-party-notices.md), including their license files where required.

Changing names, formatting or a language standard does not remove a copied
implementation's license obligations. Keep third-party modifications isolated
and explain their purpose. Development and documentation dependencies must not
become runtime requirements for applications using arknet.
