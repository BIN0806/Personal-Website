import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function FirstL4Session() {
  return <>
    <p className="article-lead">On November 23 the unfused CUDA baseline passed its first device checks on an NVIDIA L4. The run exercised both numerical matrices and completed the three Compute Sanitizer smoke runs.</p>
    <CommitSource source={kernelSources.ten} />
    <ArticleNote>The session used one L4, CUDA 12.8.93, and <code>sm_89</code>. It tested the standalone residual-add and RMSNorm control. Fusion and performance comparisons are subsequent work.</ArticleNote>

    <ArticleSection id="setup" title="Put the host-verified revision on one L4">
      <p>The Modal adapter pins an amd64 CUDA development image by digest and fetches the host-verified source <code>48ed530</code> during CPU image setup. The GPU function uses that checkout and the Part 9 runner with target 89 and a 600-second checker deadline. The local entrypoint saves the returned report before checking its exit status, hardware result, and source revision.</p>
      <p>Before the remote run, I exercised the adapter locally without nvcc. The configure step failed as expected, and the entrypoint retained the report before propagating the failure. An existing output directory also blocked reuse, preserving earlier evidence.</p>
      <p>The first remote invocation waited about 146 seconds for L4 capacity. Once scheduled, the call took 13.84 seconds including the native build and checks. Those timings describe the session, including compilation and diagnostics. The app subsequently reported <code>stopped</code> with zero active containers.</p>
    </ArticleSection>

    <ArticleSection id="device-results" title="Record the numerical and sanitizer results">
      <div className="article-table-scroll">
        <table>
          <caption>Executed checks on the NVIDIA L4 at source 48ed530.</caption>
          <thead><tr><th scope="col">Gate</th><th scope="col">Evidence</th></tr></thead>
          <tbody>
            <tr><td>Smoke matrix</td><td>34 cases passed, with bitwise residual agreement.</td></tr>
            <tr><td>Memcheck and synccheck</td><td>34 smoke cases under each tool, with zero errors.</td></tr>
            <tr><td>Racecheck</td><td>34 smoke cases, with zero hazards, errors, or warnings.</td></tr>
            <tr><td>Full matrix</td><td>218 cases passed, with bitwise residual agreement in all 109 FP16 and 109 FP32 cases.</td></tr>
          </tbody>
        </table>
      </div>
      <p>In the full matrix, maximum absolute error in normalized output was 0.00390625 for FP16 and 9.536743 × 10<sup>−7</sup> for FP32. The FP16 maximum exceeded the absolute tolerance term alone. The acceptance rule compares each element against <code>atol + rtol × |reference|</code>, and every element passed the existing rule.</p>
      <p>I checked the report against the expected case sets and matched the recorded source hashes to the pinned revision. The public result includes those hashes, the built binary's digest, and the full report's digest so each claim can be traced back to this run.</p>
    </ArticleSection>

    <ArticleSection id="next" title="Use the result as the control for fusion">
      <p>This session establishes a numerical baseline for the tested shapes, dtypes, and stream setup on one device. The three sanitizer results cover the smoke subset. Cross-stream lifetime, multi-device behavior, and profiling counter access still need their own checks.</p>
      <p>A fused candidate now has a concrete acceptance target. It must preserve the rounded residual and return both outputs, pass the same numerical and sanitizer checks, and be timed against the standalone baseline under equivalent conditions.</p>
    </ArticleSection>

    <ChunkSources source={kernelSources.ten} />
  </>;
}

const chunkTen: BlogUpdate = {
  slug: "chunk-10-first-l4-validation",
  title: "Part 10: The first native CUDA pass on an L4",
  summary: "Run the pinned unfused RMSNorm baseline on Modal. All 34 smoke and 218 full cases pass with exact residual bits, and the smoke matrix clears three Compute Sanitizer tools.",
  date: kernelSources.ten.date,
  category: "Native CUDA",
  readingMinutes: 4,
  tags: ["NVIDIA L4", "CUDA", "Compute Sanitizer"],
  sections: [
    { id: "setup", title: "The pinned L4 session" },
    { id: "device-results", title: "Numerical and sanitizer evidence" },
    { id: "next", title: "A baseline for fusion" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: FirstL4Session,
};

export default chunkTen;
