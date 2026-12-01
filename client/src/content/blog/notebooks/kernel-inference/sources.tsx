import { ArticleSection } from "@/components/blog/article-blocks";

const repository = "https://github.com/BIN0806/GPU-Inference";

interface ChunkSource {
  sha: string;
  date: string;
  followUp?: string;
  reconstructed?: boolean;
  // A third tuple item pins a later evidence record to its own commit.
  files: readonly (readonly [label: string, path: string, ref?: string])[];
}

// Pin implementation and evidence separately; never cite mutable main.
// Dates use America/Los_Angeles. The first three IDs follow the history cleanup.
export const kernelSources = {
  one: {
    sha: "3d4f690061a7e36c992313bd6b14bd35218c24bc",
    date: "2026-10-23",
    reconstructed: true,
    files: [
      ["Engineering log and recorded checks", "docs/ENGINEERING_LOG.md"],
      ["Page-pool design", "docs/decisions/0002-first-page-pool-contract.md"],
      ["PagePool implementation", "src/allocator/page_pool.cpp"],
      ["Pool tests", "tests/page_pool_test.cpp"],
    ],
  },
  two: {
    sha: "b3ffc58d08619de16d12114dc4fd612891522b1d",
    date: "2026-10-23",
    reconstructed: true,
    files: [
      ["Engineering log and recorded checks", "docs/ENGINEERING_LOG.md"],
      ["Sealed-page and lease design", "docs/decisions/0003-sealed-pages-and-leases.md"],
      ["Sharing implementation", "src/allocator/page_pool.cpp"],
      ["PageLease implementation", "src/allocator/page_lease.cpp"],
      ["Ownership tests", "tests/page_lease_test.cpp"],
      ["Sharing tests and model", "tests/page_sharing_test.cpp"],
    ],
  },
  three: {
    sha: "8b3bd7531f744784a02399be0a91c8ff9edf185b",
    date: "2026-10-23",
    reconstructed: true,
    files: [
      ["Engineering log, recorded checks, and compiler finding", "docs/ENGINEERING_LOG.md"],
      ["Request transaction design", "docs/decisions/0004-request-transactions.md"],
      ["RequestState implementation", "src/allocator/request_state.cpp"],
      ["Failure-injection tests", "tests/request_state_test.cpp"],
      ["Multi-request model", "tests/request_model_test.cpp"],
    ],
  },
  four: {
    sha: "94ee2973597c015629bf8618c49c941862d4d2ef",
    date: "2026-10-24",
    files: [
      ["CPU experiment report and recorded validation", "docs/experiments/0002-cpu-allocator-screening.md"],
      ["Per-run results", "docs/experiments/data/0002-runs.csv"],
      ["Measurement provenance", "docs/experiments/data/0002-provenance.json"],
      ["Benchmark and accounting contract", "docs/BENCHMARKS.md"],
      ["Physical-memory accounting", "src/allocator/memory_accounting.cpp"],
      ["Replay and output tests", "tests/benchmark_output_test.py"],
    ],
  },
  five: {
    sha: "a5041ece6e01c559161c354474239bad22ab4928",
    date: "2026-10-25",
    followUp: "7e820180a242b39a2a2082f6a28a395d207fef7d",
    files: [
      ["Completed local and Linux validation", "docs/VALIDATION.md", "7e820180a242b39a2a2082f6a28a395d207fef7d"],
      ["Sanitizer design decision", "docs/decisions/0006-sanitizer-validation.md"],
      ["Compilation flag audit", "scripts/check_sanitizer_flags.py"],
      ["Runtime detector checks", "tests/sanitizer_runtime_test.py"],
      ["Five-mode Linux workflow", ".github/workflows/cpu-ci.yml"],
    ],
  },
  six: {
    sha: "d0ad3a8b459fa52ce1cfa16964a7b783b485eafb",
    date: "2026-10-25",
    followUp: "05611b773b065973115096b9d8d50542fb043b8d",
    files: [
      ["Paired experiment and final plot review", "docs/experiments/0003-request-table-growth.md", "05611b773b065973115096b9d8d50542fb043b8d"],
      ["All 54 paired observations", "docs/experiments/data/0003/pairs.csv"],
      ["Completed Linux checks", "docs/VALIDATION.md", "05611b773b065973115096b9d8d50542fb043b8d"],
      ["Suffix-rollback implementation", "src/allocator/request_state.cpp"],
      ["Growth and failure regressions", "tests/request_state_test.cpp"],
      ["Comparison runner", "scripts/compare_allocator_variants.py"],
    ],
  },
  seven: {
    sha: "e76e02b602eacfca184e1a9dff0fb7c9a25d8061",
    date: "2026-10-25",
    followUp: "b2a970f681da619b69b512c7e4dd1b7e0e05998d",
    files: [
      ["Numerical contract and cross-host results", "docs/RMSNORM.md", "b2a970f681da619b69b512c7e4dd1b7e0e05998d"],
      ["Local per-case CPU results", "docs/validation/0007-rmsnorm-cpu.json"],
      ["Linux metrics and job links", "docs/validation/0007-linux-ci.json", "b2a970f681da619b69b512c7e4dd1b7e0e05998d"],
      ["Independent scalar oracle", "python/kvlab/oracle.py"],
      ["Eager PyTorch reference", "python/kvlab/reference.py"],
      ["Preflight contract and execution limits", "docs/GPU_PREFLIGHT.md"],
      ["Engineering log and setup findings", "docs/ENGINEERING_LOG.md", "b2a970f681da619b69b512c7e4dd1b7e0e05998d"],
    ],
  },
  eight: {
    sha: "c672e007ffdf227bade8bff998aca86545fd4b79",
    date: "2026-10-26",
    followUp: "d8b4aa68ef6ad1f31cfe36d187cf5f0200a66410",
    files: [
      ["CUDA control and recorded Linux evidence", "docs/CUDA_RMSNORM.md", "d8b4aa68ef6ad1f31cfe36d187cf5f0200a66410"],
      ["Linux validation summary", "docs/validation/0008-linux-ci.json", "d8b4aa68ef6ad1f31cfe36d187cf5f0200a66410"],
      ["Native launch implementation", "src/kernels/residual_rmsnorm.cu"],
      ["CPU descriptor checks", "include/kvlab/rmsnorm_contract.hpp"],
      ["Native checker and FP64 oracle", "tests/cuda/rmsnorm_cuda_check.cu"],
    ],
  },
  nine: {
    sha: "a72a702262f47b134766ea4207426164d87d67a1",
    date: "2026-10-27",
    followUp: "48ed5301e1a9344f6326b6169e936c24add184a0",
    files: [
      ["Session guide and completed Linux checks", "docs/CUDA_VALIDATION.md", "48ed5301e1a9344f6326b6169e936c24add184a0"],
      ["Linux validation summary", "docs/validation/0009-linux-ci.json", "48ed5301e1a9344f6326b6169e936c24add184a0"],
      ["Session runner", "scripts/check_rmsnorm_cuda.py"],
      ["Shared subprocess handling", "scripts/gpu_preflight.py"],
      ["Runner tests", "tests/python/test_cuda_validation.py"],
    ],
  },
  ten: {
    sha: "f4623d1cd31100dc7183d9cfc3f826ba3d28633c",
    date: "2026-11-23",
    followUp: "7dbcfa29dcd8ebf70ac8488df6f964bd1a9c18d5",
    files: [
      ["Modal adapter", "infra/modal/native_check.py"],
      ["Modal session guide and run notes", "docs/MODAL.md", "7dbcfa29dcd8ebf70ac8488df6f964bd1a9c18d5"],
      ["L4 evidence and digests", "docs/validation/0010-modal-l4.json", "7dbcfa29dcd8ebf70ac8488df6f964bd1a9c18d5"],
      ["Recorded checks", "docs/VALIDATION.md", "7dbcfa29dcd8ebf70ac8488df6f964bd1a9c18d5"],
    ],
  },
  eleven: {
    sha: "10150b107d84fe1c2adc70eb57c0b1d544bc0922",
    date: "2026-11-26",
    followUp: "33642edb9a2fc6433e3cdec4bbbf80ce744fcb79",
    files: [
      ["Fused row design and precise rounding witness", "docs/decisions/0011-fused-row.md"],
      ["Fused and control kernels", "src/kernels/residual_rmsnorm.cu"],
      ["Nine-shape L4 report and reproduction", "docs/experiments/0004-l4-fused-rmsnorm.md", "33642edb9a2fc6433e3cdec4bbbf80ce744fcb79"],
      ["All 216 paired timing observations", "docs/experiments/data/0004/timings.jsonl", "33642edb9a2fc6433e3cdec4bbbf80ce744fcb79"],
      ["L4 correctness and sanitizer evidence", "docs/validation/0011-modal-l4.json", "33642edb9a2fc6433e3cdec4bbbf80ce744fcb79"],
    ],
  },
  twelve: {
    sha: "fc12040b258214ec16061a7abacb15e19501d959",
    date: "2026-11-28",
    followUp: "0ce5feb464a81235d4dc0b3becae62d30147240f",
    files: [
      ["Storage contract, validation and reproduction", "docs/KV_CACHE.md", "0ce5feb464a81235d4dc0b3becae62d30147240f"],
      ["Serialized cache design", "docs/decisions/0012-serialized-kv-storage.md"],
      ["GPU storage and publication implementation", "src/runtime/gpu_kv_cache.cu"],
      ["Physical arena and lifecycle checks", "tests/cuda/kv_cache_cuda_check.cu"],
      ["Linux compiler and host evidence", "docs/validation/0012-linux-ci.json", "0ce5feb464a81235d4dc0b3becae62d30147240f"],
    ],
  },
  thirteen: {
    sha: "da4290b947c6fced58afcbadd2166b7840f7f365",
    date: "2026-11-29",
    followUp: "82aa7d5e8eb3a488c0bcd45c54da757270ef1a0e",
    files: [
      ["Attention contract, validation and reproduction", "docs/ATTENTION.md", "82aa7d5e8eb3a488c0bcd45c54da757270ef1a0e"],
      ["Independent FP64 oracle", "src/reference/attention_reference.cpp"],
      ["Contiguous and paged CUDA stages", "src/kernels/attention_reference.cu"],
      ["Corrected native checker and shape matrix", "tests/cuda/attention_cuda_check.cu", "a1d4f56d917ba4563b2dd9e52b06b1ad9638d6ec"],
      ["Engineering log and CUDA compiler diagnosis", "docs/ENGINEERING_LOG.md", "82aa7d5e8eb3a488c0bcd45c54da757270ef1a0e"],
      ["Corrected Linux compiler and host evidence", "docs/validation/0013-linux-ci.json", "82aa7d5e8eb3a488c0bcd45c54da757270ef1a0e"],
    ],
  },
} as const satisfies Record<string, ChunkSource>;

export function kernelFileUrl(source: ChunkSource, path: string, ref = source.sha) {
  return `${repository}/blob/${ref}/${path}`;
}

export function CommitSource({ source }: { source: ChunkSource }) {
  return <p>Source revision: <a href={`${repository}/commit/${source.sha}`}><code>{source.sha.slice(0, 7)}</code> on GitHub</a>.{source.followUp ? <> Completed evidence and final review: <a href={`${repository}/commit/${source.followUp}`}><code>{source.followUp.slice(0, 7)}</code></a>.</> : <> This installment describes that commit's implementation and recorded checks.</>}</p>;
}

export function ChunkSources({ source }: { source: ChunkSource }) {
  return <ArticleSection id="sources" title="Commit and supporting records">
    <p>This post follows the implementation and engineering records in <a href={`${repository}/commit/${source.sha}`}>commit <code>{source.sha.slice(0, 7)}</code></a>{source.followUp ? <> and the <a href={`${repository}/commit/${source.followUp}`}>evidence follow-up <code>{source.followUp.slice(0, 7)}</code></a></> : null}. Each file below is pinned to the revision that supports it.</p>
    <ul>
      {source.files.map(([label, path, ref]) => <li key={path}><a href={kernelFileUrl(source, path, ref)}>{label}</a></li>)}
    </ul>
    {source.reconstructed && <p>The first three implementation revisions reconstruct saved, validated snapshots. The <a href={kernelFileUrl(kernelSources.seven, "docs/COMMIT_HISTORY.md", kernelSources.seven.followUp)}>history notes</a> explain their provenance and unchanged implementation after history cleanup.</p>}
  </ArticleSection>;
}
