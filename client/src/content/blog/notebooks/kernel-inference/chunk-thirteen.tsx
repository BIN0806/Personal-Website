import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection, CodeBlock } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function PagedDecodeReference() {
  return <>
    <p className="article-lead">The first attention reference answers one decode query using a request’s committed keys and values. The paged path reads those values through the real allocator table, and a separate CPU implementation checks the math.</p>
    <CommitSource source={kernelSources.thirteen} />

    <ArticleSection id="oracle" title="Check attention with a result I can compute by hand">
      <p>With a zero query and values <code>[2, 4]</code>, <code>[6, 8]</code> and <code>[10, 12]</code>, every score is zero. Softmax assigns each token one third, so the output is <code>[6, 8]</code> and the log-sum-exp is <code>log(3)</code>. A single decode query sees all committed tokens, including the newest one.</p>
      <CodeBlock filename="Per-head decode equation">{`score[t] = dot(Q, K[t]) / sqrt(head_dim)
m        = max(score)
w[t]     = exp(score[t] - m)
output   = sum(w[t] * V[t]) / sum(w)
LSE      = m + log(sum(w))`}</CodeBlock>
      <p>The CPU oracle uses FP64 arithmetic on the same FP32 inputs and operates on logical arrays without page IDs. One test produces a score of 1024, large enough to overflow a direct exponential. Subtracting the maximum makes the largest exponential one. Comparing LSE as well as output also catches errors that identical value vectors can hide.</p>
    </ArticleSection>

    <ArticleSection id="mapping" title="Keep the arithmetic fixed and change the addresses">
      <p>The two FP32 CUDA paths run the same three stages for scores, stable softmax and weighted values. The contiguous path reads packed K/V. The paged path takes token <code>t</code> through <code>table[t / page_size]</code> and reads slot <code>t % page_size</code> directly from the arenas. It never builds a contiguous copy.</p>
      <p>Reviewing the softmax exposed a shared-memory hazard. Every lane has to finish reading the maximum before lane zero can reuse its shared slot for the sum. I added a barrier at that boundary, with idle lanes participating alongside active lanes.</p>
      <p>The attention wrapper borrows the cache’s stream and transfer scratch and completes before returning. Its query, score, probability and output buffers are its own. The cache outlives the wrapper, and both are controlled from one CPU thread. When a CUDA operation fails, both share the cache’s failed state.</p>
    </ArticleSection>

    <ArticleSection id="coverage" title="Exercise page boundaries and request reuse">
      <p>The reference covers one FP32 query for one sequence, with equal query/KV head counts, up to 4096 tokens, 32 heads and 256 channels per head. The native matrix defines 18 smoke and 162 full cases with shuffled page IDs, odd widths, equal scores and sharply peaked scores. Both paths are compared against the CPU output and LSE, and a complete snapshot checks that attention leaves the cache untouched.</p>
      <p>A lifecycle case shares a full prefix, alternates requests of lengths 5 and 9, then reuses a released private tail with a new allocator generation. The runner requires storage checks to finish before starting attention checks so the decoder’s test depends on a checked storage path.</p>
    </ArticleSection>

    <ArticleSection id="compiler-fix" title="Fix the CUDA test driver before spending device time">
      <p>The first Linux CUDA job compiled the three kernels, then failed in the test driver. The range declaration mixed an explicit <code>std::pair</code> with untyped braced values, so the compiler could not infer the range type. I declared the six shapes as an explicitly typed <code>constexpr</code> pair array. The same kernels and shape matrix then compiled. <a href="https://github.com/BIN0806/GPU-Inference/commit/a1d4f56d917ba4563b2dd9e52b06b1ad9638d6ec">Compiler fix</a> · <a href="https://github.com/BIN0806/GPU-Inference/actions/runs/46241049930/job/141277688330">First CI job</a></p>
      <p>The corrected revision passed all seven Linux jobs. Debug ran 95 checks and combined ASan/UBSan ran 96. The CUDA job built <code>sm_86</code> and <code>sm_89</code> and ran linked host checks for storage and attention. <a href="https://github.com/BIN0806/GPU-Inference/actions/runs/46241196675">Corrected CI run</a></p>
      <ArticleNote>The combined storage and attention device session is still pending in the published evidence. An eventual timing comparison also needs equivalent resident inputs because the current contiguous wrapper uploads K/V on each call while the paged wrapper reads resident K/V.</ArticleNote>
    </ArticleSection>

    <ChunkSources source={kernelSources.thirteen} />
  </>;
}

const chunkThirteen: BlogUpdate = {
  slug: "chunk-13-paged-decode-reference",
  title: "Part 13: Checking paged attention before fusion",
  summary: "Build contiguous and paged decode references, compare to an independent FP64 oracle, and fix the native test matrix’s CUDA compile failure.",
  date: kernelSources.thirteen.date,
  category: "KV cache & attention",
  readingMinutes: 5,
  tags: ["Paged attention", "CUDA", "Numerical validation"],
  sections: [
    { id: "oracle", title: "The FP64 reference and stable softmax" },
    { id: "mapping", title: "Direct reads through the page table" },
    { id: "coverage", title: "Numerical and lifecycle coverage" },
    { id: "compiler-fix", title: "The CUDA compiler failure and fix" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: PagedDecodeReference,
};

export default chunkThirteen;
