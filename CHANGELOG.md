## [2.3.2](https://github.com/GMOD/g2p_mapper/compare/v2.3.1...v2.3.2) (2026-12-21)

### Bug Fixes

- ProteinRangeToGenome no longer returns a dropped partial codon for a negative start ([dbf0dcd](https://github.com/GMOD/g2p_mapper/commit/dbf0dcdecc850dfb381fe1456190093971426572))
- Type the returned strand as 1 | -1, as docs/api.md says ([8ad128a](https://github.com/GMOD/g2p_mapper/commit/8ad128aa6cebdf41aea08c52a74fe8f21767251d))

### Chores

- Drop persisted checkout credentials and the publish job's cache ([2cfaa34](https://github.com/GMOD/g2p_mapper/commit/2cfaa343a8f49fa13219b80422e765b1abcb522c))

### Documentation

- Draw each CDS base with its protein position ([4df5c92](https://github.com/GMOD/g2p_mapper/commit/4df5c926b083651b994d7dd7b538ab3096d18ff5))
- Give the codon figure dark colours; drop the graphviz flowchart ([89ccc38](https://github.com/GMOD/g2p_mapper/commit/89ccc3891e20cf090e9d4460b4f639327cebecb1))
- Plain black-and-white codon figure; name p2s_mapper in the intro and See also ([b202c71](https://github.com/GMOD/g2p_mapper/commit/b202c716b8d2f36008b0f8f09ac3cc8f6104ed42))
- Link domains2genome, interproscan2genome's new name ([6133087](https://github.com/GMOD/g2p_mapper/commit/6133087ba7c0290e97edea06b01f7fe42a6bbb9f))
- Domains2genome lives under GMOD now ([7a27734](https://github.com/GMOD/g2p_mapper/commit/7a27734c733cd42aa355964e3cd59f341f44b8c2))

### Other Changes

- Reflow README.md for prettier ([eff9c13](https://github.com/GMOD/g2p_mapper/commit/eff9c13145c781e26ea2598106986ad9df2f51b2))
- Bump deps, drop unused dev deps and stale ignores ([6b95f51](https://github.com/GMOD/g2p_mapper/commit/6b95f516b697fc3fe7ff701df3b00610d13e9608))

## [2.3.1](https://github.com/GMOD/g2p_mapper/compare/v2.3.0...v2.3.1) (2026-10-22)

### Other Changes

- Restore 2.2's numbering of a partial first codon; partialCodon: 'dropped' numbers from the first complete codon ([4cc794f](https://github.com/GMOD/g2p_mapper/commit/4cc794f125ffb7a8bc6872f12c5a2b9b8cea04e7))

## [2.3.0](https://github.com/GMOD/g2p_mapper/compare/v2.2.1...v2.3.0) (2026-10-22)

### Other Changes

- Rewrite AI-writing tropes in README and docs ([630936f](https://github.com/GMOD/g2p_mapper/commit/630936f7eb5ec749f44dbc2209b635890cb67ba8))
- Restore claims changed by the tropes rewrite ([7fb8f0e](https://github.com/GMOD/g2p_mapper/commit/7fb8f0e9a5bea84daeaad155931784f9c077de7d))
- Fold short verdict sentences into their neighbours ([0267321](https://github.com/GMOD/g2p_mapper/commit/0267321bedc562862ba5217ffbe1fa71aaae9c18))
- Restore wording the tropes rewrite changed without a trope ([6672e7a](https://github.com/GMOD/g2p_mapper/commit/6672e7ae7156f7716f03cffe278c3260c54d78cd))
- Trim repeated content from README and API docs ([a58377d](https://github.com/GMOD/g2p_mapper/commit/a58377d7e6181ae13eb757caef884ea32abf5309))
- Map the phase bases before the first full codon to no residue; add proteinRangeToGenome ([b7e9152](https://github.com/GMOD/g2p_mapper/commit/b7e9152ef622ffd8b2379797c31db049e9f67af0))

## [2.2.1](https://github.com/GMOD/g2p_mapper/compare/v2.2.0...v2.2.1) (2026-10-11)

### Tests

- Fail when docs/api.md misses a public member or export ([14e4736](https://github.com/GMOD/g2p_mapper/commit/14e47366c60b2f88a5f6821afae8255dae1eec1c))

## [2.2.0](https://github.com/GMOD/g2p_mapper/compare/v2.1.7...v2.2.0) (2026-10-08)

### Chores

- Render only the commit subject, and link the commit ([8890ace](https://github.com/GMOD/g2p_mapper/commit/8890ace1d5695909250383a498b446fb424bfbbe))
- Create a GitHub release for each published tag ([e9cb38b](https://github.com/GMOD/g2p_mapper/commit/e9cb38b2f085059ce2dd50de7acfbf3ec32bc3db))
- Enforce type strippability in tsconfig, align eslint rules ([555ef8c](https://github.com/GMOD/g2p_mapper/commit/555ef8cc52119ca2bd56cd25413fcc538d7d6e88))
- Keep agent worktrees out of the toolchain's way ([299630c](https://github.com/GMOD/g2p_mapper/commit/299630ca5db54a000c3189e1494c6ea22a91c0bf))

### Documentation

- Fix anti-AI writing tropes in the footnote ([9a507d5](https://github.com/GMOD/g2p_mapper/commit/9a507d5ab095cd281232c9b62f929ec4edc15e4f))
- Restructure README into bullets, add docs/ with mapping flowchart ([28404ac](https://github.com/GMOD/g2p_mapper/commit/28404ac473f73ad84c4e48df90b097ca719a69bd))
- Show a concrete input feature in the README usage ([4aba448](https://github.com/GMOD/g2p_mapper/commit/4aba4484311c862a4f05e80ac070640f2ff8ae95))
- Show @gmod/gff-nostream feeding the mapper ([1ce6143](https://github.com/GMOD/g2p_mapper/commit/1ce6143bdf9a98075f55cb01a59347241fe72882))
- Add a reverse-strand example, test the README examples, widen keywords ([c8ed1cb](https://github.com/GMOD/g2p_mapper/commit/c8ed1cb46c7de98a5a0287a1b83c2e006fbf5af3))

### Features

- Accept a null feature type, as @gmod/gff-nostream emits ([114266e](https://github.com/GMOD/g2p_mapper/commit/114266e7ff54396996e6fe16bfe3efe1c5f37634))

## [2.1.7](https://github.com/GMOD/g2p_mapper/compare/v2.1.6...v2.1.7) (2026-08-10)

### Chores

- Add git-cliff for changelog generation
- Type-check the tests and enforce prettier, as @gmod/bam does
- Let npm publish stop auto-correcting repository.url
- Exempt our own packages from the release quarantine
- Bump pnpm/action-setup to v6.0.10
- Gate preversion on format:check, as CI does
- Converge package.json on the shape its siblings use

### Documentation

- Mark breaking changes in the generated changelog

### Other Changes

- Revert "chore: converge package.json" — the CHANGELOG prettier step ([4c25e4b](https://github.com/GMOD/g2p_mapper/commit/4c25e4b308f22fbaba8b90f1f57f4b2e48cfd58f))

