import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection, CodeBlock } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function FusedRmsnorm() {
  return <>
    <p className="article-lead">Fusing residual addition with RMSNorm saves a CUDA launch. On the L4, that made narrow rows faster. At width 4096 the fused implementation lost at every batch size I tested.</p>
    <CommitSource source={kernelSources.eleven} />

    <ArticleSection id="rounding" title="Keep the rounded residual in the math">
      <p>The call returns two outputs. It writes the residual sum <code>z</code> in the storage dtype, then uses that rounded value to compute the mean square and the weighted normalized output. A fused kernel can write the right residual bits and still produce the wrong normalization if it squares the FP32 sum before casting.</p>
      <p>Checking the original three-channel test by hand exposed a gap. Its output could round to the same FP16 value when only the denominator used the unrounded sum. A second row with unit weights distinguishes the two paths.</p>
      <CodeBlock filename="FP16 rounding witness">{`input       [1, 2, 3]
residual    [0, 2⁻¹⁰, 2⁻¹⁰]
stored z    [1, 2, 3]

first output using rounded z in the denominator     0.462890625
first output using unrounded sums in the denominator 0.462646484375`}</CodeBlock>
      <p>Both last-channel additions land at midpoints that round to even. The general output tolerance admits both first-channel answers, so the smoke case checks the expected bits exactly.</p>
    </ArticleSection>

    <ArticleSection id="fused-row" title="Move the add into the row block">
      <p>The control uses a flat grid for the residual add and a second launch with 128 threads per row for normalization. In the fused path, that row block also adds and stores the residual. Each thread widens its rounded value to FP32 and accumulates its square. After the shared reduction, the block reloads <code>z</code> for the weighted output.</p>
      <p>Both paths use the same reduction tree, buffers, precision and stream. Fusion removes one launch and one logical read per activation. It also concentrates a wide row’s add work in a single block. The experiment measures elapsed time and leaves physical memory traffic unmeasured.</p>
    </ArticleSection>

    <ArticleSection id="l4-comparison" title="Measure stream time and call latency separately">
      <p>The same executable tested FP16 rows at batch sizes 1, 32 and 128 and widths 128, 1024 and 4096. After warmup, it alternated which variant ran first across 12 pairs per shape, for 216 observations. CUDA events enclosed groups of 64 operations on the prevalidated path. A separate host clock timed single public calls through stream completion, including argument checks and submission.</p>
      <div className="article-table-scroll">
        <table>
          <caption>Selected one-row results on one NVIDIA L4. Times are medians in microseconds.</caption>
          <thead><tr><th scope="col">Width</th><th scope="col">Control stream</th><th scope="col">Fused stream</th><th scope="col">Control host</th><th scope="col">Fused host</th></tr></thead>
          <tbody>
            <tr><th scope="row">128</th><td>7.26</td><td>3.55</td><td>14.82</td><td>10.24</td></tr>
            <tr><th scope="row">1024</th><td>7.35</td><td>4.38</td><td>15.65</td><td>12.50</td></tr>
            <tr><th scope="row">4096</th><td>8.99</td><td>11.79</td><td>19.66</td><td>20.20</td></tr>
          </tbody>
        </table>
      </div>
      <p>At width 4096 each fused thread handles 32 columns, and a one-row batch has only one block. The control can distribute its add across the grid. The compiler reported zero spills for both FP16 normalization kernels, which makes work distribution a hypothesis worth testing. I kept both paths callable. A 256-thread fused block and another paired run could test that hypothesis before choosing a dispatch rule.</p>
      <ArticleNote>Both paths passed 34 smoke and 218 full numerical cases on the L4 with bitwise residual agreement. The fused smoke suite also passed memcheck, racecheck and synccheck. The timings describe warm buffers on one L4.</ArticleNote>
    </ArticleSection>

    <ChunkSources source={kernelSources.eleven} />
  </>;
}

const chunkEleven: BlogUpdate = {
  slug: "chunk-11-fused-rmsnorm",
  title: "Part 11: Fusing residual addition and RMSNorm",
  summary: "Preserve FP16 rounding, then compare both CUDA paths on one L4. Fusion helps narrow rows and loses at width 4096.",
  date: kernelSources.eleven.date,
  category: "Native CUDA",
  readingMinutes: 4,
  tags: ["CUDA", "RMSNorm", "NVIDIA L4"],
  sections: [
    { id: "rounding", title: "The FP16 rounding witness" },
    { id: "fused-row", title: "The fused row block" },
    { id: "l4-comparison", title: "What the L4 measured" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: FusedRmsnorm,
};

export default chunkEleven;
