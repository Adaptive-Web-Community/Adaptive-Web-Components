# @adaptive-web/components-foundation

## 1.0.0-beta.2

### Minor Changes

-   [#389](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/389) [`8835ce0`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/8835ce009f09c0a28da0dceba15094808f16fd98) Thanks [@bheston](https://github.com/bheston)! - A contract property's `default` is written on the generated interface and emitted as `Defaults` for a binding to apply.

### Patch Changes

-   Updated dependencies [[`8835ce0`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/8835ce009f09c0a28da0dceba15094808f16fd98), [`799f8df`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/799f8df0793b6fd9769dafa4fc9820c40a4ee1b0), [`767a3eb`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/767a3eb58b6a5f00c0e3aa2df0558daf8d71fb43), [`799f8df`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/799f8df0793b6fd9769dafa4fc9820c40a4ee1b0)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.6

## 1.0.0-beta.1

### Minor Changes

-   [#374](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/374) [`66be79b`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/66be79bb3f8aa03111a9030760f1d241305ca6e2) Thanks [@bheston](https://github.com/bheston)! - Group each component under `src/components` and the contracts they share under `src/base`. Export the condition selectors of `labelled` and `content-labelled`.

### Patch Changes

-   [#376](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/376) [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea) Thanks [@bheston](https://github.com/bheston)! - A part can say when it is present: a boolean, an equality, or a null check on a contract property.

-   [#376](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/376) [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea) Thanks [@bheston](https://github.com/bheston)! - Name a property, a part, and a slot for its role.

-   [#376](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/376) [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea) Thanks [@bheston](https://github.com/bheston)! - A structure can place a slot, and a part that is an instance of a component can't say that it is interactive or indicates focus.

-   Updated dependencies [[`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`ebeab71`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ebeab71fd597862f3e6e8bb15156d0200da83f32), [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`19994ae`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/19994aefa036bfabab42dd72b667587fd2807dea), [`b4b1e1f`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/b4b1e1f04ca3b614ce4a1019ffec173b09510cf1), [`4147a31`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4147a31d5b383acb85bdae4b45caa676bbaa8e2f)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.3

## 1.0.0-beta.0

### Major Changes

-   [#355](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/355) [`366d3dd`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/366d3ddfaf302c6e5e9307d9202c0fbaa158aaba) Thanks [@bheston](https://github.com/bheston)! - Migrate component contracts to the documentation-driven structure (`*.documentation.ts`, generated contracts, web bindings); FAST templates use `documentationToComponentAnatomy`. See [ADR 22](./docs/decisions/0022-component-documentation-layers.md) and the [components-fast migration guide](./packages/components-fast/MIGRATION.md).

-   [#346](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/pull/346) [`48a3cd9`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/48a3cd96bd9dfb5dbded82dde3066664b8fbc041) Thanks [@bheston](https://github.com/bheston)! - The first release of the components foundation: the contract and the behavior of each Adaptive web component, without a framework or styles. See the [README](./README.md).

### Patch Changes

-   Updated dependencies [[`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f), [`f2894b9`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/f2894b93e8ff9c6d6a57d671f11785283b93b8e1), [`58f76be`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/58f76bef7142da6c4e7634c730bad7a8371eedcd), [`ab2d59f`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/ab2d59feba31f9df696474ebab259d327b67c789), [`859b12b`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/859b12b8f804bf39034efd979167edd131bc70a8), [`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f), [`fe6cc2e`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/fe6cc2e0887e5584c934404e4f37252225d67022), [`c8ed3cf`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/c8ed3cf07b7fb256d7538de91b3d114a5f49b751), [`4805b5a`](https://github.com/Adaptive-Web-Community/Adaptive-Web-Components/commit/4805b5a526f0f4afb7fa80bf68901a40b2329f0f)]:
    -   @adaptive-web/adaptive-ui@1.0.0-beta.2
