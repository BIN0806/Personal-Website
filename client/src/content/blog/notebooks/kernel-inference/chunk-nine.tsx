import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection, CodeBlock } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function NativeValidation() {
  return <>
    <p className="article-lead">A CUDA binary could now build and run its host checks in CI. The next challenge was making one hardware session produce enough evidence to tell what ran, what passed, and where a failure stopped the session.</p>
    <CommitSource source={kernelSources.nine} />
    <ArticleNote>Chunk 9 delivers the native validation runner. Real Linux CI exercised a fresh CUDA build and linked host checks. At this revision, the hardware flag remained false.</ArticleNote>

    <ArticleSection id="gates" title="Build fresh and put the checks in order">
      <p>The runner starts in a new output directory, configures Release for a selected architecture, and builds the standalone checker. The explicit <code>--host-only</code> and <code>--run-gpu</code> modes give CI and a GPU session separate completion conditions. PyTorch and Triton readiness stay in the separate preflight tool.</p>
      <ol>
        <li>Record the source revision, tool versions, and source hashes, then build the checker and run its linked host checks.</li>
        <li>In GPU mode, inventory the device and run the complete 34-case smoke matrix.</li>
        <li>Run the smoke matrix separately under memcheck, racecheck, and synccheck. Each run must complete the matrix and emit a recognized clean summary.</li>
        <li>Run the 218-case full matrix and verify that the recorded source files and binary still match their hashes.</li>
      </ol>
      <p>Every required gate stops the pipeline if it fails. The checker enforces numerical tolerances. The runner checks that the expected case identities are present exactly once, metrics are finite, the residual equality assertions passed, and terminal counts match. A report that ends halfway through a matrix cannot pass.</p>
    </ArticleSection>

    <ArticleSection id="cancellation" title="Closing a cancellation gap found in review">
      <p>The shared subprocess helper already killed a command's process group on timeout. Code review found that Ctrl-C and the CLI's default SIGTERM path could bypass that cleanup. Compiler or profiler descendants in the isolated process group could keep running after the parent stopped.</p>
      <p>I routed interrupts through the same group cleanup path. It kills the group, reaps the direct child, and retains partial output before the CLI stops. Real subprocess regressions cover timeout, SIGINT, and SIGTERM, including a child holding inherited output pipes.</p>
      <p>The runner caps each command by the remaining session budget and atomically writes <code>validation.json</code> after each step. It keeps the sanitizer logs separate from the checker's JSON output. The command deadline applies to work inside the session. Provider shutdown and billing are tracked separately.</p>
    </ArticleSection>

    <ArticleSection id="validation" title="Exercise the failure path on Mac and the build path on Linux">
      <p>On the Mac, a real host-only attempt failed at configure because nvcc was missing. Its report retained the error and <code>hardware_checks_passed=false</code>. The build and device checks never started. A fresh Debug build passed 82 checks, and the 12 runner tests and seven preflight tests passed, including the cleanup regressions.</p>
      <CodeBlock filename="Run the host path with a CUDA development toolkit">{`python3 scripts/check_rmsnorm_cuda.py --host-only --cuda-arch 86 \\
  --output artifacts/native-host-001 --max-seconds 300`}</CodeBlock>
      <p>The completed Linux run passed all seven jobs. Debug and Release passed 82 checks each, the three host sanitizer modes passed 83 each, and the Python reference passed 10 unit tests and 218 cases. The fresh <code>sm_86</code> path reported <code>host_verified</code> with matching source and binary hashes. The <code>sm_89</code> compile and linked host checks passed as well. <a href="https://github.com/BIN0806/GPU-Inference/actions/runs/40469386543">Completed Linux run</a></p>
      <p>The next step was to take that pinned build to a real device and exercise the full native gate. Part 10 records the first session.</p>
    </ArticleSection>

    <ChunkSources source={kernelSources.nine} />
  </>;
}

const chunkNine: BlogUpdate = {
  slug: "chunk-9-native-validation",
  title: "Part 9: Making native CUDA validation reproducible",
  summary: "Build the checker from a fresh directory, verify complete case reports, and preserve diagnostics through failure or interruption. Linux CI reaches host_verified and records the exact build.",
  date: kernelSources.nine.date,
  category: "Validation & tooling",
  readingMinutes: 4,
  tags: ["CUDA", "Linux CI", "Validation"],
  sections: [
    { id: "gates", title: "Fresh build and ordered checks" },
    { id: "cancellation", title: "The cancellation gap" },
    { id: "validation", title: "Mac and Linux verification" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: NativeValidation,
};

export default chunkNine;
