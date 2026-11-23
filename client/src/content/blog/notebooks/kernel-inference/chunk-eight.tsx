import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection, CodeBlock } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function UnfusedCudaControl() {
  return <>
    <p className="article-lead">The CPU reference fixed the rounding contract. The next step was to make that rounding visible in CUDA so I would have a baseline to compare against when I fused the kernels.</p>
    <CommitSource source={kernelSources.eight} />
    <ArticleNote>This installment establishes the standalone CUDA baseline for FP16 and FP32. Linux CI compiled, linked, and executed the host checks. Device execution follows in Part 10.</ArticleNote>

    <ArticleSection id="two-launches" title="Make the rounded residual visible">
      <p>The first kernel adds the input and residual in FP32. Its grid-stride loop uses 64-bit element offsets and stores the result in the requested storage type as <code>z</code>. That store is where FP16 rounding happens.</p>
      <CodeBlock filename="The two-launch baseline">{`x and residual → FP32 add → store rounded z
z → FP32 sum of squares → normalize and weight → store y`}</CodeBlock>
      <p>The second launch assigns one 128-thread block to each row. Threads sum their strided columns in FP32, then reduce shared partial sums with a binary tree. A thread with no column contributes zero and still reaches every barrier. That covers short rows and odd widths without making the synchronization depend on each lane's work.</p>
      <p>After dividing by the actual row width and adding epsilon, the kernel rereads <code>z</code>, applies the inverse RMS and weight, and stores <code>y</code>. The two launches make the intermediate storage and reduction easy to inspect. They also define a concrete comparison for later experiments with fusion and warp reductions.</p>
    </ArticleSection>

    <ArticleSection id="boundary" title="Define what the native wrapper checks">
      <p>The CPU descriptor checks shape, dtype, byte capacities, alignment, address arithmetic, and the accessed ranges of all five buffers. It allows an empty batch to return after shape and dtype validation, before a CUDA call. The CUDA wrapper checks the current device, stream device, and pointer allocation types and devices.</p>
      <p>The caller supplies accurate capacities and finite inputs within the bounds from Part 7. Buffers remain caller-owned through stream completion. If the add launches and the normalization launch fails, the add can still be pending. Both success and partial failure require the caller to account for outstanding work before reusing storage.</p>
    </ArticleSection>

    <ArticleSection id="loader" title="The first Linux run stopped before main">
      <p>The first CI run compiled and linked the checker for <code>sm_86</code> and <code>sm_89</code>. It then exited with code 127 before reaching the host checks. The loader could not resolve <code>libcudart.so.12</code> from the private toolkit prefix. <a href="https://github.com/BIN0806/GPU-Inference/actions/runs/40427429877">First Linux run</a></p>
      <p>I selected the shared runtime consistently and set a build RUNPATH using the imported <code>CUDA::cudart</code> target. The next run's <code>readelf</code> and <code>ldd</code> diagnostics showed the intended path, and the same host checks passed. The repair was in CMake and the workflow. <a href="https://github.com/BIN0806/GPU-Inference/commit/d0d21f271817fa1052332defa3b4211f7bf61992">Runtime-loader fix</a></p>
    </ArticleSection>

    <ArticleSection id="validation" title="What the compiler and host checks established">
      <p>Local Debug and Release passed 81 checks each, and UBSan passed 82. All seven jobs in the repaired Linux run passed, including the five CMake modes, the 10-test and 218-case Python CPU reference, and native compilation and linked host checks. Those last checks exercised empty and invalid API paths and the C++ FP64 oracle's numerical witnesses. <a href="https://github.com/BIN0806/GPU-Inference/actions/runs/40427805616">Completed Linux run</a></p>
      <p>For both architectures, the compiler reported 512 bytes of shared memory for normalization and zero spills across all eight compiled variants. These are static resource counts. Kernel latency, achieved occupancy, and bandwidth still needed device measurements. Part 9 builds the runner for the first hardware correctness session.</p>
    </ArticleSection>

    <ChunkSources source={kernelSources.eight} />
  </>;
}

const chunkEight: BlogUpdate = {
  slug: "chunk-8-unfused-cuda",
  title: "Part 8: Building the unfused CUDA baseline",
  summary: "Store the rounded residual in a separate CUDA launch, then normalize it. The first Linux run linked successfully but stopped at runtime loading, which led to a verified CMake fix.",
  date: kernelSources.eight.date,
  category: "Native CUDA",
  readingMinutes: 4,
  tags: ["CUDA", "RMSNorm", "CMake"],
  sections: [
    { id: "two-launches", title: "The two-launch baseline" },
    { id: "boundary", title: "Buffer and stream contract" },
    { id: "loader", title: "The runtime-loader failure" },
    { id: "validation", title: "Compiler and host evidence" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: UnfusedCudaControl,
};

export default chunkEight;
