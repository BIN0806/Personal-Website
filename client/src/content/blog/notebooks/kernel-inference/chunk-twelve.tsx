import type { BlogUpdate } from "@/lib/blog";
import { ArticleNote, ArticleSection, CodeBlock } from "@/components/blog/article-blocks";
import { ChunkSources, CommitSource, kernelSources } from "./sources";

function GpuKvStorage() {
  return <>
    <p className="article-lead">The CPU allocator already knew who owned each page. Now those page IDs address keys and values in GPU memory. An append publishes a new request length only after the data has finished writing.</p>
    <CommitSource source={kernelSources.twelve} />

    <ArticleSection id="layout" title="Trace a token through the page table">
      <p>One layer’s FP32 keys and values occupy separate arenas with the same shape, <code>[page, token within page, KV head, channel]</code>. Channels are contiguous. The CPU validates the allocation sizes and builds an int32 page table from the request’s live, generation-checked leases.</p>
      <p>With four tokens per page and table <code>[7, 2]</code>, token 5 has logical page 1 and slot 1, so it goes to physical page 2. For three heads and seven channels, head 2 and channel 6 are at float offset <code>2 × 84 + 1 × 21 + 2 × 7 + 6 = 209</code>. The CPU uses dimension strides and the CUDA kernel flattens the coordinates independently.</p>
    </ArticleSection>

    <ArticleSection id="publication" title="Wait for the write before publishing length">
      <p>The cache owns the arenas, bounded transfer buffers, a page-table buffer and a private stream. The CPU allocator still owns page assignment and sharing. Append takes packed host K/V and waits for the stream before making the new tokens visible.</p>
      <CodeBlock filename="Serialized append">{`validate inputs and reserve pages
snapshot the table and check destination writability
upload the table and payloads, then scatter into the arenas
wait for the private stream
commit the new length and seal complete pages`}</CodeBlock>
      <p>If the pool is exhausted, the request retains its previous state. If a host allocation fails after reservation, the committed length stays fixed and a retry can reuse the reservation. A CUDA failure may leave partial writes, so the cache attempts to drain and becomes unusable. Keeping the host payload and table alive through the wait also protects their lifetime on the exception path.</p>
      <p>After a successful return, a request can release pages or share a completed prefix. Requests can grow independent tails after a shared full page. The guarantee depends on one controlling CPU thread and blocking completion on the private stream.</p>
    </ArticleSection>

    <ArticleSection id="physical-oracle" title="A round trip can hide an address bug">
      <p>Scatter and gather can agree if both use the same wrong stride. To catch that failure, I compare gathered values against a logical host record and compare both full GPU arenas against independent CPU updates. Fresh slots start with the bit pattern <code>0xffffffff</code>. Reused slots keep their previous bytes until an append overwrites them. The snapshot checks untouched bytes as well as the new payload.</p>
      <p>The native checker uses real allocator leases to choose noncontiguous pages and grows a request from 3 to 4 to 5 tokens. That fills and seals one page before crossing into the next. Other steps share the full prefix, grow separate tails, force pool exhaustion and recycle an ID with a new generation. The suite defines two smoke scenarios and six full scenarios, with exact bit comparisons for these FP32 copies.</p>
    </ArticleSection>

    <ArticleSection id="validation" title="Compile and check the host side">
      <p>Linking the cache to the allocator brought the allocator’s build flags into the CUDA targets. I scoped the C++ warning and instrumentation options to C++ compilation and selected the C++ host linker for the new checker. The CUDA device checks have their own Compute Sanitizer stages.</p>
      <p>All seven Linux CI jobs passed on the implementation revision. Debug ran 89 checks and the combined ASan/UBSan mode ran 90 including its detector probe. The CUDA job compiled for <code>sm_86</code> and <code>sm_89</code> and ran the linked host checks.</p>
      <ArticleNote>The recorded run covers the CPU layout and runner checks plus CUDA compilation and linking. Device scatter, gather and Compute Sanitizer results remain pending in this installment.</ArticleNote>
    </ArticleSection>

    <ChunkSources source={kernelSources.twelve} />
  </>;
}

const chunkTwelve: BlogUpdate = {
  slug: "chunk-12-gpu-kv-cache",
  title: "Part 12: Giving page IDs GPU storage",
  summary: "Connect real allocator pages to FP32 K/V buffers, publish appends after stream completion, and check physical bytes independently of gather.",
  date: kernelSources.twelve.date,
  category: "KV cache & attention",
  readingMinutes: 4,
  tags: ["KV cache", "CUDA", "Memory ownership"],
  sections: [
    { id: "layout", title: "Trace a token’s physical address" },
    { id: "publication", title: "Append and publish" },
    { id: "physical-oracle", title: "Check the entire physical arena" },
    { id: "validation", title: "Compiler and host evidence" },
    { id: "sources", title: "Commit and supporting records" },
  ],
  Content: GpuKvStorage,
};

export default chunkTwelve;
