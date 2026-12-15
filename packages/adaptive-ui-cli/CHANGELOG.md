# @adaptive-web/adaptive-ui-cli

## 1.0.0-beta.4

### Major Changes

-   [#384](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/384) [`9952252`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/9952252d0b466e65d03d41d9723fd581664fd556) Thanks [@bheston](https://github.com/bheston)! - `aui generate-contract-typescript <srcDir>` and `aui generate-markdown <srcDir>` write the files generated from the documentation modules, remove those whose documentation is gone, and with `--check` write nothing and fail when one is out of date. The documentation modules are loaded with tsx, which the CLI depends on, so they can import one another without an extension. `generateContractTypeScript` and `generateMarkdown` are the package's exports, for a script of your own.

-   [#387](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/387) [`5d14806`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/5d1480682c713d21fbc7eb94a22e0f359600c19a) Thanks [@bheston](https://github.com/bheston)! - `aui compile-style` and `compile-styles` load TypeScript, and write each stylesheet beside its source file or into `--out-dir`. See the [migration guide](../adaptive-ui/MIGRATION.md).

### Patch Changes

-   Updated dependencies [[`9952252`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/9952252d0b466e65d03d41d9723fd581664fd556), [`fac17b4`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/fac17b4db0201bd1d28ac958b0cc8d09c946547d)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.5

## 1.0.0-beta.3

### Patch Changes

-   Updated dependencies [[`ffae566`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ffae566bdc7f3c27dd2a022a1333ef2c834da0fd), [`ffae566`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ffae566bdc7f3c27dd2a022a1333ef2c834da0fd)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.4

## 1.0.0-beta.2

### Major Changes

-   [#377](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/377) [`ebeab71`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ebeab71fd597862f3e6e8bb15156d0200da83f32) Thanks [@bheston](https://github.com/bheston)! - A JSON anatomy names a token where it had a value on a fill (`{ "token": ... }`, now reported and skipped), and `--on-fills` writes the values on a fill that the compiled styles refer to. See the [migration guide](../adaptive-ui/MIGRATION.md).

### Patch Changes

-   [#369](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/369) [`e09a6f2`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/e09a6f259b63f2b82eb82d2f81d3e2398d2c8e0b) Thanks [@bheston](https://github.com/bheston)! - Update `commander`, `deepmerge-ts`, `glob`, and `matcher` to their current majors. The generated styles are unchanged.

-   [#371](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/371) [`288ca1e`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/288ca1ed325f27ae7b45ed876f14b94bb1a1b71b) Thanks [@bheston](https://github.com/bheston)! - Remove the `engines` field. The repository tooling requires Node 24, and the CLI is no longer declared to require a specific Node version.

-   Updated dependencies [[`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`ebeab71`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ebeab71fd597862f3e6e8bb15156d0200da83f32), [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`b4b1e1f`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/b4b1e1f04ca3b614ce4a1019ffec173b09510cf1), [`4147a31`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4147a31d5b383acb85bdae4b45caa676bbaa8e2f)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.3

## 1.0.0-beta.1

### Major Changes

-   [#351](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/351) [`fe6cc2e`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/fe6cc2e0887e5584c934404e4f37252225d67022) Thanks [@bheston](https://github.com/bheston)! - First release of the `aui` CLI (`compile-style`, `compile-styles`, `compile-json-anatomy`), extracted from `@adaptive-web/adaptive-ui`.

### Patch Changes

-   Updated dependencies [[`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f), [`f2894b9`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/f2894b93e8ff9c6d6a57d671f11785283b93b8e1), [`58f76be`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/58f76bef7142da6c4e7634c730bad7a8371eedcd), [`ab2d59f`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ab2d59feba31f9df696474ebab259d327b67c789), [`859b12b`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/859b12b8f804bf39034efd979167edd131bc70a8), [`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f), [`fe6cc2e`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/fe6cc2e0887e5584c934404e4f37252225d67022), [`c8ed3cf`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/c8ed3cf07b7fb256d7538de91b3d114a5f49b751), [`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.2
