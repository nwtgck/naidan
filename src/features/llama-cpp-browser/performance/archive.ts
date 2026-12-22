import { observedModelExecution } from './model-execution';
import { qwen4DecodeModeSchema } from './qwen4-decode-mode';
import { createAbortableByteStream } from '@/utils/abortable-byte-stream';
import { isGpuProfileTrial, summarizeGpuProfiles } from './gpu-profile-summary';
import { createMemoryZipCentralDirectoryStore, createReadableZipOutput } from '@/utils/zip-stream/memory';
import { StreamingZipWriter, createWebZipCompressionCodec } from '@/utils/zip-stream';
import { performanceProtocol, scopedArchiveSnapshotSchema, snapshotSchema, type PerformanceSnapshot } from './types';
import type { ScopedArchiveManifest } from './scoped-export';
import { summarizePerformance, performanceFindings, summarizeQwen4Comparison, trialRates } from './summary';
import { combinedProtocol, visionProtocol } from './vision-plan';
import { swaCacheProtocol } from './swa-cache';
import { gpuProfileMemoryCheckpoints, performanceContextUsage, wasmCapacityMaxObserved } from './observations';
import { observeLongContext } from './long-context';

function archiveReadme({ protocol, q2Placement, longContext, hasPromptLookup }: {
  protocol: PerformanceSnapshot['plan']['protocol'],
  q2Placement: PerformanceSnapshot['plan']['settings']['q2Placement'],
  longContext: PerformanceSnapshot['plan']['settings']['longContext'],
  hasPromptLookup: boolean,
}): string {
  const combined = protocol === combinedProtocol;
  const swaCache = protocol === swaCacheProtocol;
  const textSchedule = protocol !== visionProtocol && q2Placement === undefined && !swaCache;
  const toolRoundTrip = textSchedule && (protocol === performanceProtocol || combined);
  return `# Naidan llama.cpp browser performance / ${protocol}

## Start here
- manifest.json: collection status, capture and export times, and model-level errors; completed
  means collection ended, not that every model or attempt succeeded.
- Scoped archives add scope with the original model ID and zero-based model index,
  measurement lanes, and complete or partial scope status. The manifest ID,
  run status, settings, and step/attempt IDs retain their original meaning.
  Index 0 in scoped data refers to the sole model in the scoped plan. Execution
  clock and dropped-record counters describe the original run. Visibility events
  are limited to the recorded intervals and timed trials in the selected scope.
- A running archive shows the state captured during collection. Trials with
  status running can have partial output and no final measurements. Planned
  steps without an attempt in trials.jsonl had not been recorded at capture.
- vision-fixture.json, when present: fixed authored image identity and generator conditions; no image bytes.
- environment.json: browser/build environment and available runtime asset provenance.
- execution.json: runner wall time and orchestration intervals; null means unavailable.
- plan.json: exact models, order, settings, per-call output limits, and fixtures.
- findings.json: same-workload before/after comparisons; observations, not causes.
- summary.json: uninstrumented measurements partitioned by effective conditions.
- trials.jsonl: all attempts, timings, exclusions, diagnostics, and partial failures.
- Successful attempts can record contextUsage (input occupancy, limits, and reuse)
  and residentMemory (the model's tracked WebGPU buffers and the Worker's Wasm
  capacity after timing ended). The KV cache is part of stateBytes. Partial
  WebGPU coverage, unsupported data, and a CPU-only runtime have distinct statuses.
  wasmCapacityMaxObservedBytes summarizes the available Wasm observations.
- memory/: canonical bounded raw memory observations, including partial failures;
  trials.jsonl links each available file and summarizes its retained/dropped counts.
- backend-placement.json: operation metadata from separate diagnostic calls.
- gpu-profile.jsonl: one record per GPU-profiling attempt, including missing and
  partial results; the canonical shader/phase/grid timestamp observations.
- gpu-profile-summary.json: per-request/per-phase shader rankings, not a model
  speed benchmark or a cross-request average.
- computePassTimeline in both GPU profile entries uses the GPU clock. It reports
  the span between the first and last captured pass per phase. Coverage is
  available when completed intervals arrive in order of their start times.
  Phase spans can overlap. Gaps can contain copies, other GPU work, timestamp
  quantization, or host-side delays.
- decodeTimeline in both GPU profile entries lists the first 128 direct
  single-token decode calls and the total number of such calls. It reports
  captured compute spans and the interval between consecutive successful
  calls when both have all observed passes measured on one device and the
  encoder observer detected no timestamped passes between them. The records
  cover ordinary decode calls, including single-token fallback after
  verification. GPU clock intervals can include copies, other GPU work,
  host-side delays, and profiler readback.
- q8-kernel-diagnostic.json, when present: a separate, bounded synthetic kernel
  comparison after the model trials. Never include it in model throughput.
- outputs/: actual input, output, and reasoning for each attempt.
- summary.csv: one row per attempt, including failures and exclusions; unlike
  summary.json, this is not an aggregate or a list of only valid speed samples.
  The workload and image_residency columns identify text and image requests.
  The worker_mode column records the Worker selected for each attempted request.

plan.settings.workerMode is the selected model measurement transport.
workerMode in trials.jsonl, summary.json, and q8-kernel-diagnostic.json records
the executing Worker kind when available. Without this field, the Worker kind
was unrecorded.

## Join records and check coverage
modelIndex is the zero-based index into plan.models. Join trial.stepId to
plan.steps[].id for scenario, order, repetition, sequence, parent and output limit.
Use trials.jsonl IDs for canonical joins: summary.csv prefixes cells beginning
with =, +, -, @, tab or carriage return with an apostrophe for spreadsheet safety.
For attempt IDs, only a leading apostrophe followed by a hyphen is this escape;
remove that apostrophe only when the resulting ID matches trials.jsonl.
Join attemptId/beforeAttempt/afterAttempt to trials.jsonl record id; its exact
input and output are in outputs/<id>.json. Raw memory histories live only in
memoryDiagnosticsFile; trials.jsonl contains a reference and retained/dropped
counts, not a second copy of the raw records.
Compare planned steps with recorded attempts before concluding that all work ran.
A missing attempt is unobserved/not run, never a zero-duration successful call.
Inspect status, exclusion, modelErrors and dropped counts before using summaries.
For before/after findings, observed model reloads or context retries suppress the
ratio. Missing positive model-reuse evidence or preparation evidence reaching its
64-event cap is listed under uncertainties; any remaining ratio is conditional
on those unknowns. These checks do not certify unchanged model bytes.
Requested plan/trial options and observed native settings are distinct; use the
terminal performance summary for effective conditions when available. An absent
terminal summary leaves final effective conditions unknown.
This ZIP is a self-describing investigation handoff, not a stable API. Layout and
fields may change on every commit; use this README and this run's actual plan.

Optional earlyGenerationTiming reuses existing Worker clocks for the first 16
sampler-stage intervals, first 16 combined serial/overlap decode-stage intervals,
and first 16 sample timestamps, including stop/EOG samples. The two interval
series have separate ordinals; sampleCountAtStart is a count, never a token ID.
These are stage residence times: generation-overlap includes delivery and decode
as joint wall time, not decode-only or GPU time. Neither closure boundary proves a
completed native call: failed/aborted cleanup can also cause stage-transition. Truncated
flags mark the capture limits. Nonzero clockAnomalies invalidates timing precision;
exceptional, non-finite or backward clock reads retain the last valid timestamp.

qwen4DecodeWindow.firstNativeDecodeMs measures the first native lookahead call
through ticket retrieval. Standard and GPU Profile diagnostics can both record
it when native lookahead is attempted.
It includes host work and native waits. Compare it with earlyGenerationTiming
and deliveryDecode to locate a stall near the first lookahead.
qwen4DecodeWindow.firstAttempt links that duration to the preceding sample
ordinal and reports requested and evaluated lookahead, the native status and
whether the call published a ticket. A call that traps can omit its status.

GPU Profile text trials may include promptLookupReplay in
summary.performance. It replays two candidate widths using up to the first 512
already decoded tokens. The recent policy requires corroboration after a
rejection. The corroborated policy requires it on every round. The replay
contains proposed, accepted and round counts, with a native batch width of
proposed + 1 per bucket. Subtract pendingCandidates from the proposed total
before computing acceptance among observed candidates. The end of generation
or the replay cap can leave candidates pending.
Replay predicts proposal coverage. Separate verification attempts measure the
native cost and outcome. Replay runs after Worker inference timing ends and can
increase the elapsed time of the surrounding GPU Profile trial.

Optional firstLogits counts finite scores, NaNs and both signs of infinity in
the vocabulary row before the first native sample. It also records the finite
minimum, maximum and runner-up, including ties for the maximum. It is collected
for GPU profiling and standard runs with detailed placement diagnostics. The
export omits the full score row and token IDs. Reading the row can synchronize
native work, so use uninstrumented runs for timing comparisons.

For an image workload, visionAdmission precedes the image RPC and records native
vision support or a reason for skipping. Admission skips image requests for a
missing projector or unsupported native vision. Initialization/encoding failures
remain failures. Cold host elapsed and first-content clocks include admission.
The generation Worker's first-sample clock starts later. Admission and generation
vision rows have separate origins.
media-encode/decode nativeElapsedMs are integer native-helper wall times, not GPU
kernel time; image-evaluate includes vision and LM work. Pure LM prefill and
physical memory peak are unavailable. vision.storage separates the saved/default
preference, selected mode and the native context's requested policy. Its getter
is not proof of GPU BF16 residency. New compatible runtimes default to
retain-checked; older runtimes without the API use legacy-expand only for an
unset or explicit legacy preference, with the reason recorded. Mode comparison
is not performed in this workload. wasmCapacityMaxObservedBytes is observed
linear-memory capacity. captureStatus=unavailable means its empty counters do not
prove zero work. A requested resident run is excluded when preflight reload or
missing reuse evidence prevents confirming it. expectedRgbSha256 describes the
fixture's source pixels; browser-decoded RGB bytes were not hashed. No PNG, RGB,
base64 or user-selected images are included in this ZIP.

Raw memory histories appear only in the referenced memory/<attemptId>.json file,
not a second copy in trials.jsonl. If memoryDiagnosticsFile is absent, that attempt
has no captured raw memory history; inspect summary.performance.memoryObservation
separately for any terminal heap/checkpoint measurements. Missing evidence is not
zero memory use. Coverage
counts describe retained and discarded records, not uninterrupted sampling.
When the GPU Profile core was created inside a diagnostic operation, its memory
checkpoints can also contain gpuRequests.allocations. This reports GPUBuffer
capacity created through the observed device minus successful explicit destroys.
The stage rows give starting, last observed and peak API capacity, with the
buffer label families present at that peak. The failure rows record observed
device/scope failures and capacity still lacking an observed destroy. A lone
buffer in an out-of-memory scope is a candidate, since other operations in that
scope may also fail. Synchronous create exceptions cannot supply buffer size
or usage without reading the descriptor again. Unknown label families,
unavailable destroy hooks and dropped error scopes are visible in coverage.
Finalizers, Emscripten handle releases, direct prototype destroy calls and
driver retention are outside the observer. On device termination the reported
outstanding value still describes objects without an observed explicit destroy.
This capacity measures WebGPU API object sizes. Physical RAM, current GPU
residency and allocator peaks need separate evidence. The production-schedule
probe records actual path selection alongside this memory evidence.
residentRowUploads counts calls writing to the combined resident PLE/embedding
buffers. writtenBytesAtResolvedWait is cumulative write traffic preceding
existing resolved queue waits. It can include repeated writes and carries no
independent confirmation of validation success or unique GPU bytes.
In an instrumented GPU Profile, nativeOwnership separately reports sizes of
GPUBuffer objects still referenced by the Emdawn handle table. Additional
native references to the same handle and aliases to the same buffer do not
duplicate its capacity. Owners disappear on final handle release even without
explicit destroy. Allocations lacking native handle observations and driver or
application-only references are outside this view. Coverage reports losses,
including unmatched releases and buffers beyond the owner tracking limit.
GPU Profile builds that execute the resident upload may also report
residentUploadNative. The attempt rows record the requested shard capacity,
actual host staging vector capacity, model reads, writes, existing drain time
and bytes in validated and drained upload windows. The failure stage includes
tracked native owners when available. Upload cleanup refers to the upload
scope, and committed means the new row directory was installed. Absence leaves
the resident-upload stages unobserved.
GPU profiling also reports memory checkpoints in gpu-profile.jsonl. Requested
buffer bytes are the increase in cumulative GPUBuffer creation requests between
the preceding and current retained checkpoints on the same runtime. A gap can
span discarded samples. The values describe request traffic; residentMemory
reports tracked allocations at the end of a successful trial.
Archive output is streamed where supported; the buffered fallback can still use
substantial memory. There is no fixed archive-output byte ceiling. Validation,
JSON strings, ZIP output chunks and final Blob can coexist while exporting.

## Model execution implementation
summary.modelExecution and summary.performance.modelExecution are observations of
actual execution: nativeArchitecture or registeredModelGraph. Missing evidence
means unknown, including old archives. A graph observation includes its source
SHA-256, format, architecture and native extension schema identity. For an
observed Qwen4 native model, the requested and selected optimization columns
describe model-level admission. Per-graph fallback can still occur. Registration
labels are display names, not compatibility proofs. summary.json partitions by
implementation and graph identity; before/after comparisons reject different
identities. Matching unknown identities remain explicitly unconfirmed.
Registered graph timing separates build, allocation, input upload, computation
and logits readback. These are host wall intervals, not GPU kernel timings.
Definition source and execution approvals are not exported in diagnostic archives.

The measurement plan records the requested model memory preference. When the
runtime supplies a placement report, summary.performance.modelMemoryPlacement
records the preference accepted by the model, PLE placement and the reason.
pleBytes counts the additional static GPU payload for those rows.
residentEmbeddingBytes, when present, counts the additional static GPU payload
for the full token embedding table. A positive value confirms that the table is
resident. Zero means no resident table, and omission means the runtime did not
report this value. These byte counts cover the named allocations only.
summary.performance.qwen4Rows.initial describes the context at request entry.
While deferred, an unsupported placement reason can indicate that the upload
has yet to be attempted. If the worker prepares rows before sampling,
qwen4Rows.preparation records the outcome, placementBefore the earlier model
placement, and modelMemoryPlacement the latest snapshot. The qwen4-rows stage
times preparation. A ready context does not guarantee GPU residency or imply
that a lookahead prediction was actually evaluated. Full prompt reuse with
deferred rows keeps one-token decoding to preserve existing logits.

plan.settings.qwen4Selection records the original choices and the global
preference at launch. Choices resolving to the same value share a run. A
single effective preference is recorded in plan.options.architectureOptimizations.
For qwen4Comparison each Qwen4 model runs both settings in the recorded order
for each selected profile and memory policy. Other models run once per scope.
Older comparison plans without qwen4Selection ran both arms for every model.
With qwen4NameMatching 2, scheduling recognizes Qwen4 and qwen4exp between
non-alphanumeric separators, including underscores. Earlier plans used
word boundaries around Qwen4. Runtime evidence confirms model selection.
summary.csv records qwen4_optimization_planned from the trial options even
when model loading fails. The requested and selected columns require runtime
evidence. execution.json labels the model and visibility intervals for each arm.
findings.json records qwen4OptimizationPlanned alongside beforeQwen4Optimization
and afterQwen4Optimization when each trial reported the model selection.
In backend-placement.json, qwen4OptimizationPlanned and memoryPolicyVariant
identify the planned settings. modelExecution reports the observed model path.
The two-token placement observation uses a separate context without Qwen4
paired or window decoding, even when model optimization is enabled. It is
excluded from speed comparisons. Check qwen4DecodePair and qwen4DecodeWindow
in the ordinary trials for actual lookahead activity.
Text steps with a sampling entry
in plan.json use default chat temperature and top-p with the same seed in both
arms. Tool and image steps use greedy sampling. qwen4-comparison.json pairs the
same ordinary-runtime workload by attempt ID and includes the optimized
decode-window counters when measured. optimizedDecodePolicy records an
automatic single-token selection. Its ratios require confirmed model
admission and matching inputs, sampling, generated output and effective work.
GPU-profiling durations remain in the independent profiling records.

When plan.settings.chatSamplingProbe is true, every selected runtime lane runs
one additional short request and tool round trip with the default chat sampling
settings and a fixed seed. These attempts retain their own configuration,
status and counters. In summary.csv the chat_sampling_probe column identifies
them. Compare these trials with the greedy attempts in the same lane and check
the amount of evaluated work before attributing time savings to sampling.
When plan.settings.standardLongChatProbe is true, the standard Qwen4 lane also
runs the 16K chat request. It matches the prompt, sampler and output limit of
the long attempt in the production-schedule GPU Profile probe.

## Measurement modes and GPU timestamp boundaries
plan.settings.mode is gpu-profile, standard, or both. Missing means the older
standard-only protocol. Both runs each model's complete standard block first,
retires its Worker, then runs the profiling block in a new Worker. Continuations
never cross these boundaries. Each lane has its own initial load/warm-up.
See plan.steps for the exact workload and per-lane counts.
The ordinary lane in both always uses webgpu-wasm64-jspi, matching the diagnostic
profile's memory width and suspension strategy. Standalone cannot select the GPU
profiling runtime. Hosted includes development serving as well as production.

${q2Placement === undefined ? '' : `Q2 A/B is selected by q2Placement=ab. Both lanes use webgpu-wasm64-jspi.
Each model runs q2-baseline and then q2-gpu in separate Worker scopes with the
same initial, short and long prompts and limits. The baseline places the eligible
Q2_0 expert weights on CPU, and q2-gpu places the same weights on WebGPU.
Each lane ends with a separate
two-token placement observation. Find the arm in the lane column of summary.csv
and in backend-placement.json. summary.json and findings.json record q2Placement
for that arm. The initial call starts a fresh Worker. Browser and driver caches
can still be warm. Check per-arm errors and placement evidence before comparing
rates.

`}${swaCache ? `SWA A/B is selected by swaCache=ab. Each model runs swa-full and then
swa-compact in separate WebGPU wasm64 JSPI Workers. Browser and driver caches can
remain warm. The fixed schedule starts with a short input. Each repeat runs the
short input, a 32-week long input, a continuation of its actual response, and the
same fresh short input again. Continue only within the same arm. Compare the
complete message inputs in outputs/<id>.json, including the actual assistant
content and reasoning inherited from the parent. Different parent responses
produce different continuation workloads even when their token counts agree.
Compare prompt, reuse, and generated counts and the parent finish reason as well.
Prompts may tokenize to different lengths on different models.
Look for swaCacheMode in summary.json and the memory diagnostics' nativeSettings.
kv_base_cells and kv_swa_cells record native allocation attempts. Match each to
its context-ready event by contextAttempt. Check both arm errors and the effective
context size, SWA window, microbatch, and Flash Attention setting before drawing
comparisons. GPU buffer requests do not measure peak physical GPU memory.

` : ''}${hasPromptLookup ? `Qwen4 prompt lookup uses matched fresh text steps in plan.json.
The ordinary baseline runs first. The verify and verify-wide steps use up to
three and seven candidates respectively, plus one seed row. Each verification
width allocates its rollback context and serializes delivery with decode.
Compare outputs and finish reasons
in outputs/<id>.json, and check context capacity, runtime segment and exclusions.
Verification attempts in trials.jsonl report summary.performance.promptLookup.
If the native context cannot verify, prompt-lookup-unavailable excludes the
attempt from aggregate speeds and the archive keeps its individual results.
Require enabled=true and batches>0 for evidence of batched verification. Check
timing.verificationByRows for the widths actually used and timing.rollback for
the cost of discarding a suffix and how many batches were successfully
evaluated from a corrected token after rollback. The proposed, accepted and discarded
counters count draft tokens only. The repeated input favors matching history.
It estimates performance for that workload.
In 16K comparisons, the long steps use the library records as background for
the copying workload. Check the effective input size and the short-batch
QSA shader labels in the GPU profile to establish which path ran.

` : ''}GPU-profile attempts, including their ordinary-looking generation rates, are
instrumented and excluded from summary.json and findings.json. summary.csv keeps
those rates only in explicitly instrumented columns. GPU pass sums are NOT
request wall time: do not subtract them to derive CPU time or utilization.
The upstream GGML_WEBGPU_GPU_PROFILE build changes pass boundaries and reads
queries back. Naidan observes those existing public timestampWrites, pipeline
labels, resolveQuerySet, copyBufferToBuffer and getMappedRange calls. It does not
add GPU queries, dispatches, copies, maps or waits. This timestamp observer uses
public WebGPU calls and does not patch upstream code. It is loaded only for the diagnostic
runtime and only isolated measurement requests can activate it.

The optional Q8 diagnostic runs once after all model scopes have released, in a
dedicated Worker under the same exclusive measurement lane. It uses small,
self-authored Q8 weights and F32 inputs; it does not load another model or capture
chat activations. A missing extension produces unavailable, never a substitute
kernel result. Failed/cancelled attempts retain their last progress and cause;
they do not certify that every sample finished. Aborting terminates the Worker,
not individual pointers of a suspended native call. This does not assert instant
GPU-process completion or physical memory reclamation.

The comparison prepares every variant, warms each one, then alternates forward
and reverse order across four rounds. Each sample sums the existing timestamps
of 32 individual native dispatches. Setup, preparation, warmup, native-call wall
time, verification readback and GPU pass time are separate; do not subtract them
to infer CPU time. timingStatus=quantized means zero-duration passes were seen,
not an infinitely fast kernel. Partial/unavailable timings are not qualified GPU
samples. Record the actual launch decision, processed shader SHA and extension
schema identity. Requested variants may be unsupported. Exact checks here use a
bounded dyadic fixture and do not prove equivalence on every real activation.
Repeated small weights can remain warm in cache. These results are neither
ordinary chat tok/s nor a native-versus-browser full-model speed comparison.
hiddenObserved excludes an otherwise useful sample set from reliable timing.

Each sample is owned by the request and phase active when its pass was encoded,
not the phase active when readback completes. phases are prefill, decode,
checkpoint and other. Shader labels distinguish the implementation/quantization
when upstream includes them in the name; the collector does not guess tensor
quantization, layer, expert, dimensions or FLOPS from a label. workgroups is the
actual dispatch grid, NOT a tensor shape. passes counts timed compute passes;
dispatches counts native dispatch calls inside them. A split pass has no single
grid. minimum/maximum/meanPassMs describe passes, not individual split dispatches.
The derived amortizedDispatchMs is total time divided by dispatch count, not an
individual dispatch latency distribution. Multiple-pipeline passes are marked
ambiguous and are never credited in full to each shader separately.

Timestamp values are nanoseconds converted to milliseconds; precision is
browser-defined. Complete status means all observed timestamp-bearing passes
were read, not that every GPU operation was timed: untimestamped setup/copy/memset
work is outside this table. Zero durations can reflect quantization, not absent work.
Missing/unavailable observations are never zero-cost kernels. Check status,
pendingPasses, invalidPasses, droppedPasses, ungroupedPasses, ambiguousPasses and
instrumentationErrors. Collection is bounded to 1024 groups and 4096 pending
passes per request. Retained-row phase shares exclude lost observations and must
not be interpreted as shares of total GPU work or of the whole request.
Rankings stay separate for initial, short-before, continuation, long, short-after
and placement; the latter additionally synchronizes native evaluation callbacks.
Late readbacks cannot modify a closed request or contaminate its successor.
No hardware performance counters, physical GPU residency, swap, bandwidth
utilization or per-instruction timings are collected.

Supported cores can include an optional observation.distributions field in
gpu-profile.jsonl. Q4_K histogram bins represent experts assigned 0, 1, 2, 3, 4,
5-8, 9-16, 17-32, 33-64 or 65+ routed slots. QSA records count visible KV rows
and empty, mixed or full mask tiles. Coverage rows describe native sampling
for the reported shapes, and droppedRows counts records beyond the archive
limit of 64 per sample or coverage kind. The phase is the measurement phase
when the observation was received. Rows contain aggregate counts.

Supported cores can include observation.nativePhases in gpu-profile.jsonl.
Sampler rows group calls by native route and sum host wall times in microseconds.
Grammar times are part of the surrounding sampler work. Logits rows group
requests by measurement phase and host or device source. requestUs includes the
existing output retrieval and any blocking waits it performs. Interpret it as
host wall time. Optional grammarRanks rows group full sampler calls by the raw
vocabulary rank needed to find 40 grammar-eligible candidates. A rank over 256
would require a shortlist larger than 256. Each bucket includes its call count,
the sum of eligible candidate counts, the maximum observed rank and the time
spent inspecting the row. Inspection time is included in sampler applyUs.
Ties, pending lazy grammars, and rows without a usable rank have separate
buckets. These observations contain candidate counts only and require a GPU
profiling core. Up to 4096 native phase records contribute to the aggregates.
Invalid and dropped records are counted separately. Older profiles may omit
nativePhases or grammarRanks.

Qwen4 production-schedule trials can include observation.qwen4WindowPhases in
gpu-profile.jsonl. The context, registry and provider rows report nested host
wall times in microseconds. Join rows using the decimal ticket string within
one trial. A context row with ticket "0" ended without reserving a ticket.
The context's requested count is the initial limit. The registry and provider
report the count that was actually reserved. A duration of -1 means that
interval was skipped. A zero duration is a measured interval. The first 384
valid records are retained in source order. Invalid records and lines received
after reaching that limit are counted separately.

Optional prefillAttribution groups existing prefill timestamps by prompt
position, actual native ubatch and operation. It preserves a bounded sample of
kernel shapes and QSA selector outcomes and reports coverage across the request.
Conditional dispatch labels describe the work the encoder scheduled. The
selector counts identify the measured route separately.

Optional hcOccupancy compares repeated R4 and R8 HC projections. Compare
representative weights separately from the full-weight census. The report
identifies insufficient timing resolution and incomplete weight coverage.
Normal pass timings exclude those comparison passes.

Qwen4 production-schedule probes use the existing GPU Profile runtime with its
production command scheduling selected before model load. The profile records
the time of whole compute passes, which can contain several different kernels.
Extra timestamp resolves, copies, and maps belong to the profiler. The worker
freezes inference time before its final drain. Trial elapsed time includes
that drain. Check requestedSchedule and
observedSchedule to distinguish a requested test from a verified runtime mode.
These runs use the GPU Profile lane and do not enter ordinary throughput summaries.
When both measurement lanes are selected, plans with gpuProfileFirst run each
model's GPU Profile workloads before its standard workloads. The plan records
the intended order and the trial records show the order actually reached.

In the Qwen4 short-text decode comparison, qwen4DecodeComparison in
gpu-profile.jsonl records the arm and its one-based planned order. The arms
use the same prompt, output limit, sampler, and seed. They run window-and-pair,
pair-only, and t1-only in that order with Qwen4 optimization requested. Check
modelExecution to confirm what the runtime selected. Each
request uses a new context and preserves the loaded weights when possible.
modelWeights reports whether this was observed. The arms share the Worker and
its pipeline cache while they remain in the same runtimeSegment. Later arms
can benefit from earlier pipeline work. firstDecodeCalls records up to four
early Worker-to-native decode calls, including any pair continuations. The
entry identifies the call selected by the Worker. Its nativeStatus is the
returned status when known. An attempted path may fall back, so use the
decode-window and decode-pair observations in trials.jsonl to confirm which
candidates were produced and accepted.
In the GPU Profile production schedule, qwen4DecodeWindow.rounds records
requested and evaluated lookahead, accepted tokens, status, elapsed time and
queue submissions or waits observed during each retained round. A committed
round counts the base decode plus accepted lookahead. An unfinished round has
no committed-token count. The round time includes host work and any waits.
scheduleWork counts submitted command buffers, their encoded passes and buffer
copies, and observed map requests. It excludes the profiler's own queries and
maps. Missing buffer hooks or unknown copy sizes reduce the available coverage.

${longContext === undefined ? '' : `## Long-context trial
This plan replaces the usual long input with the versioned prompt named in
plan.json. Its output limit is at most 64. If enabled, placement uses the usual
12-week input.
The longContext record in trials.jsonl distinguishes effective capacity,
tokenized input, occupied input slots and the maximum padded KV row count
sampled from single-token ranked QSA decode graphs. Padded rows include inactive
slots. Decode-phase GPU timings cover the first and later decode calls. A call
can process several tokens in a prompt lookup verification attempt.
Confirmation requires at least 16,384 input tokens and occupied slots, a fresh
prefill and at least 16 successfully decoded tokens. A model can complete normally
with an unconfirmed long-context result. Ranked QSA is additional evidence when
the runtime and model report it. See gpu-profile.jsonl for shader labels and raw
distribution coverage.

If plan.settings.prefillMicrobatchProbe is true, the first long trial explicitly
requests a native microbatch width of 128. A fixed shorter input screens widths
128, 64 and 256. At most one different width proceeds to the same full input.
The screen requires the requested width to take effect, matching workloads,
and at least a five percent reduction in worker prefill-decode time. Results in
summary.csv identify the stage and report requested and effective widths.
prefillBatches records the logical calls into llama.cpp. GPU Profile attribution
reports native subdivisions when the core provides them. A requested width
that could not be tested appears as a failed or skipped trial.

`}
${textSchedule ? `## Text measurement schedule
The baseline is one block: initial short (up to 8 output tokens), short before
(up to 64), its real continuation (up to 16), long input (up to ${longContext === undefined ? 8 : 64}), and the
same fresh short input after (up to 64). The initial call doubles as warm-up;
there is no additional full-length warm-up or regenerated continuation parent.
The placement diagnostic runs by default and generates up to 2 tokens. The
baseline therefore has 6 planned calls per model in each lane.
Use plan.steps to check the exact schedule, including custom output limits,
disabled diagnostics and extra blocks.
The short before/after results stay separate. The first long input can include
first-use graph/pipeline work; it is NOT a warmed-prefill claim. Increase blocks
only when a specific comparison needs confirmation, not to hide chronological drift.
The input is English. Results are not interchangeable with standard-text-v1
(Japanese) or standard-text-en-v2 (a different schedule and output budget).

` : ''}${toolRoundTrip ? `
## Tool result continuation
One additional pair per selected model runs after the baseline in each lane that
schedules the pair. Current paired runs include both lanes. Earlier paired plans
scheduled tool requests in the standard lane. See plan.json for the actual
steps in this archive.
The first request gives the model a synthetic tool and asks it to generate a call
with a long argument. Its output ceiling is 512 tokens. The next request uses the
same runtime and tool definition, with the real generated call and a fixed short
tool result. The result request generates up to 32 tokens. The diagnostic does not
execute the generated call.
Use outputs/<id>.json for the actual tool definition, argument string, and tool
result. For the tool-continuation row in trials.jsonl, compare
summary.performance.cacheReuse with the prefill stages and checkpoint breakdown.
firstReceivedMs and firstReasoningMs are relative to the continuation request;
summary.performance.earlyGenerationTiming gives the native sampling timestamps.
Skip reasons distinguish a rejected template from an unusable generated call.
` : ''}${combined ? `
## Combined text and image measurement
Each lane runs the text requests before its first image request and then measures
projector reuse. The model remains loaded across these requests when the scope
succeeds. Image cold describes the projector. A combined image request can reuse
model weights loaded by the text requests. Check image_residency and runtimeSegment
alongside session preparation evidence before comparing with an image-only run.
Missing projectors and unsupported native vision skip the image requests and
retain the text results. If the tool template rejects the tool workload, its
failed scope is retired before measuring images in a new runtime segment.
With the default settings the plan has 10 calls per model in a single lane
and 18 in paired mode, including the fixed image and tool requests.
` : ''}
## Operation diagnostic: capabilities and limitations
The diagnostic uses the public native evaluation callback. Prefill observations
are metadata-only. When decodeCompletionTiming is present, the same public
callback requests completion for every decode node, including views and nodes
whose metadata was dropped. The scheduler synchronizes each node before the
completion callback; this deliberately changes batching and inhibits fusion.
Tensor values are NEVER read. This extra instrumentation is enabled only in the
separate diagnostic call, never ordinary chat or the speed-summary trials. It
does not itself require a different Wasm variant or a timestamp feature. It is
orthogonal to the selected standard/GPU-profiling lane.
Operation type, weight/source shapes and quantization, destination-buffer storage,
and WebGPU operation-support queries are collected. This is NOT an exact
execution-backend trace: a host buffer does not by itself prove CPU fallback,
an unsupported op is not proof of its runtime share, and optimized/fused graph
nodes may not correspond to separate dispatches. Views are identified separately.
Node counts are not time. completionTiming groups observed decode completion wall
times by operation, weight types/shapes and destination storage. samples, totalMs,
minMs and maxMs exclude the callback's metadata reads, but include dispatch,
synchronization, driver scheduling and potentially memory-residency waits. They
are not GPU kernel time, bandwidth, swap measurements, or CPU/GPU utilization.
maxNodeName and maxNodeIndex identify the slowest observed node in each group;
maxNodeIndex is the one-based completion-request ordinal within this diagnostic.
Timings across backends are not directly comparable; split-input copies can
precede the first ask and are not fully attributed. Per-node fences can also
change residency and eliminate or amplify a slowdown seen in ordinary inference.
Never sum these values into normal trial timings or claim a speedup from them.
The decodeCompletionTiming totals disclose requested/completed/timed nodes,
unattributedNodes (metadata missing), unfinishedNodes (no matching completion),
skippedNodes (budget exhausted or callback protocol failed) and errors. totalMs
includes valid but unattributed durations; per-entry sums may therefore differ.
Timing is capped at 25,000 nodes per diagnostic decode phase. Metadata shape caps
never silently merge a preceding node's time into a later recorded operation.
Missing decodeCompletionTiming in older archives means not collected, not zero.
GPU (Graphics Processing Unit) timestamp durations, exact CPU (Central Processing
Unit)/GPU utilization, physical memory residency and swap are NOT collected.
Missing fields are not replaced with zero.
The capability field identifies which metadata reader was actually available.
Legacy JSPI (JavaScript Promise Integration) artifacts return Promises even for
non-suspending getters. Without the versioned synchronous callback bindings,
only safe tensor layout fields are read: buffer placement and WebGPU support
are explicitly unavailable, not CPU fallback. Rebuild bicore with the separate
callback-metadata binding patch to obtain those additional leaf observations.
Collection is bounded; inspect droppedNodes, errors and decodeCompletionTiming
coverage before drawing conclusions.
placement-layout-only, placement-missing and placement-incomplete warnings are
not erased by a successful inference. A completed run is not proof of full GPU
profiling. Failure summaries retain a classified failureKind and stage, not raw
native messages or exception stacks.
No callback or node inspection is installed for normal unmeasured chat. A context
created for diagnostics is freed before returning to an ordinary context; loaded
weights can be retained. The final model cleanup releases the diagnostic context.

## Passive native graph counters
nativeGraphCounters, when present in performance, reads the existing
llama_perf_context counters before and after each measured request in the same
resident context. This does not enable native performance clocks, reset counters,
change graph batching or add GPU work. Ordinary chat does not create this reader.
The upstream field names are preserved: n_reused counts successful graph reuse;
n_reallocs_same and n_reallocs_diff count reallocations of unchanged/changed graph
size only when backend assignments did not change. They are NOT all graph builds,
all allocations, live GPU bytes, page faults, or an attribution of elapsed time.
Use after minus before within one request only; never compare raw totals between
contexts. Counters can have different reset lifetimes upstream; negative deltas
are not performance measurements. Missing boundaries/errors mean an incomplete
observation, not zero. Before/after reads allocate and free one small record only
at measurement boundaries. These reads use the existing public API and add no
per-token observer or extra Wasm variant.

## Interpreting timings
Each model uses a new physical Worker. The previous Worker is terminated before
starting the next model; fresh/continuation trials within one model intentionally
reuse that model's Worker. Initial setup retires any preceding chat/probe Worker.
This resets Worker-owned state, not OS/browser caches or a physical RAM guarantee. Fresh requests reset the sequence; reusedTokens must be zero.
Continuation uses the actual parent output, even if it reached the output cap.
An incomplete-parent warning describes this condition; it does not erase the data.
Reasoning-only parents are not fabricated into complete visible answers.
trial.elapsedMs is main-thread elapsed time around the generate request, including
its settlement. trial.summary.elapsedMs is the worker's measured request duration.
performance.stages contains exclusive wall-time buckets accumulated across visits;
the stage list is not a chronological trace. These buckets partition the worker
measurement, so do not add them to summary.elapsedMs or trial.elapsedMs. Nested
preparation, checkpoint and decode/delivery observations describe work inside those
intervals, not additional elapsed time. Differences across clocks are not a
measurement of messaging overhead, CPU work, or GPU time.
Trial firstReceivedMs/firstTextMs/firstReasoningMs/lastProgressMs are relative to
the main-thread trial start. Worker firstSampleMs/firstDeliveryMs and sample-window
firstMs/lastMs are relative to the worker measurement start; they have no shared
zero with trial.startedMs (runner-relative) or memory sample timestamp.
Main-thread receipt is not display completion. Native stage durations are elapsed
wall time, not GPU kernel time. Overlapped decode/delivery must not be decomposed
into independent CPU and GPU time by subtraction.
deliveryDecode.decodeWaitMs and deliveryWaitMs measure elapsed native-decode and
main-thread callback delivery waits in overlap mode; jointWaitMs measures their
joint settling interval. These clocks are enabled for investigation requests even
with debug logging off. They overlap each other and generation-overlap; never add
them to stage totals or infer CPU arithmetic/GPU kernel time by subtraction.
Serial mode does not time these child waits, so their duration fields are absent
(pairedSteps is zero); its stage wall times remain the evidence. A measured zero
can occur in overlap mode, but still does not represent GPU kernel time.
Generation rate = (non-EOG samples - 1) / seconds between first and last sample.
EOG means End Of Generation. Sample counts are not chunk counts or decode counts.
Use summary.json/findings.json/summary.csv generation rates for that definition.
The raw performance.postFirstSample rate instead uses all sampled tokens after
the first, including an EOG sample when present, and the first-to-last interval.
It is a different diagnostic rate and must not replace the non-EOG generation rate.
Input rate uses actually decoded tokens and excludes reused tokens.
sampleWindows groups up to 16 already-timestamped samples per window, adding no
per-token clock reads. Each window's rate uses its own first/last sample interval;
partial windows and gaps between windows must not be silently averaged together.
In trials.jsonl, summary.performance.prefillBatches records the first and last 64
returned native text decode calls in prompt order, with omittedBatches counting
any skipped middle records. tokenOffset is zero-based in the full prompt and
includes reused positions. checkpointSplit marks a batch shortened to save a
checkpoint. final marks the end of the prompt, and logits shows whether an output
was actually requested. status is the returned llama_decode status, where 0 is
success. A thrown call has no result to record. An empty trace means the text loop
was reached without a returned decode. Media and registered graph calls have no
trace. startMs uses the same worker start as firstSampleMs. elapsedMs measures wall
time awaiting llama_decode, inside the prefill-decode stage, and excludes batch
preparation and checkpoint capture. It is not GPU kernel time.
In trials.jsonl, summary.performance.retainedModelReads reports reads of the
model shard retained for inference. Each phase shows requests to the mounted
read cache, bytes delivered from it, attempts to read the source, and bytes
returned by the source. The first snapshot is taken after model loading and
prompt preparation, just before evaluating new prompt tokens. The generation
phase, when present, spans the end of prompt evaluation through request cleanup,
including sampler preparation. A zero source count can reflect reads served by
the native or mounted cache. sourceReadMs is present only when the retained
cache already times source reads. Source bytes count browser API reads,
including read-ahead.
In trials.jsonl, summary.performance.qwen4DecodePolicy = single-token means
this turn retained the optimized model and selected one-token decoding without
lookahead. decodedTokens counts completed decodes. Older exports and other
paths omit this field. Absence alone does not establish a decode path.
In trials.jsonl, summary.performance.qwen4DecodePair counts calls to paired
decode, successful finish-and-continue requests for a successor, and how many
of those attempts issued a nonzero ticket. An accepted ticket supplied the
next decode. Rejection leaves the worker to evaluate the sampled token normally.
Tickets discarded on stop or cancellation did not supply the next decode.
Attempts without a ticket include any native fallback. Unresolved tickets on
failed trials are counted without a recorded resolution.
memoryObservation describes WebAssembly linear-heap capacity and retained native
checkpoint bytes. Neither is GPU allocation, resident physical memory, or pressure.
Each referenced memory file includes the original Wasm instance/profile/checkpoint and
source timestamp for each received sample. capacityBytes is linear-heap capacity,
not live heap usage or resident RAM. gpuRequests are cumulative buffer-creation
and queue-write API requests for that runtime instance, not live GPU allocation,
physical VRAM, transfer completion or execution time. Never sum these snapshots.
gpuRequests.metadata is metadata exposed by the actual selected adapter/device,
not a second diagnostic GPU probe. Legacy adapterInfo string fields omit missing,
empty, invalid or unreadable values.
During debug or investigation requests, metadata.capabilitySnapshot distinguishes
an exposed adapter vendor (including an empty string) from a missing/invalid or
throwing API. Vendor value is capped at 256 code units; length and truncated retain
that boundary. wgslLanguageFeatures records the actual GPU object's
packed_4x8_integer_dot_product membership, separately from adapter/device features.
Unavailable membership is unknown, never false. The snapshot is read once per
selected device during its first enabled observation. capture distinguishes a
device created inside that scope from a retained device first observed later;
it is not a native-backend eligibility result or a new adapter/device request.
It is omitted outside diagnostic scopes, even after an earlier observed request.
Older archives, disabled observation, or an unobserved device can have no snapshot.
gpuRequests.queue differs from lifetime buffer/write totals: submit and completion
wait counters belong to this measured request only. They observe existing submit()
and onSubmittedWorkDone() calls; no extra submit, fence, wait or timestamp query is
issued. At most 256 unresolved completion observers are attached per runtime,
including waits started in closed requests. completionWaitCount includes all
existing returned promises; completionWaitUnobserved counts waits omitted when the
observer budget is full or an observer cannot attach. completionWaitPending counts
only attached, still-unsettled observations. completionWaitResolved and
completionWaitRejected count attached observers that settled before the request
closed. Skipped observations are not completed
waits. Slots return only on actual settlement or when the runtime is destroyed.
completionWaitDurationMs sums settled promise wall times that can overlap;
longestCompletionWaitDurationMs is the longest such observed wait. Neither is GPU
kernel time or GPU busy time, nor additive to decode/stage wall time. Pending waits
at the last sample are incomplete observations, not proof of a hung device. Late
settlement after a request closes cannot mutate that request or the next one.
Completion promises can span checkpoints; differences between checkpoint snapshots
do not isolate pure per-phase GPU work or permit deriving CPU time by subtraction.
Native model/KV/recurrent-state/compute values are upstream allocation-log attempts rounded to
hundredths of MiB. A present 0.00 MiB can be a small nonzero allocation rounded
by the native formatted log, not proof that nothing was allocated. These are not
exact byte counts; multiplying rounded MiB by 2^20 does not recover exact bytes.
Retries and repeated allocations remain separate; adding them
would not measure live residency. Missing records/counters mean unavailable, not zero.
nativeSettings preserves native context/batch/sequence sizes (token/count units)
and graph node/split counts in observed order, including retry attempts. Graph
batchTokens and nativeSingleTokenValue retain the upstream comparison where present.
For SWA contexts, kv_base_cells and kv_swa_cells are allocation row counts, not
token occupancy. An SWA A/B request records its effective cache mode separately
from the requested lane. Its slidingWindowTokens is zero for full retention.
nativeSettings can contain loadedModelDescriptor from bounded getters on the loaded
LM, collected once per resident model only when measurement is requested and
re-emitted for each measured request. source=loaded-model-native-api identifies the native API, not a
filename inference. Missing fields mean unavailable or invalid, never zero.
parameterCount and tensorBytes are unsigned 64-bit decimal strings so JSON does
not lose precision. tensorBytes describes model tensors, not file bytes or live
RAM/VRAM. fileType is the loaded native llama_model_ftype numeric classification, including any
LLAMA_FTYPE_GUESSED flag; mixed tensor quantization is possible. Head and layer counts are native summaries, not
proof that every layer uses attention or that Flash Attention executed.
No full metadata enumeration, model name, tokenizer data, or template is collected.
The same nativeSettings history can also contain nativeFlashAttention requested
(auto/enabled/disabled) or resolved (enabled/disabled) records, and contextEvent
start/retry/ready boundaries. Requested mode is the native constructor parameter
after any native parameter rewrites, not necessarily the original caller setting.
contextAttempt is a request-local ordinal: start and
retry begin an attempt; ready closes it. Missing contextAttempt means unassociated.
Only a matching ready boundary can show that initialization completed for a
resolved attempt. Requested mode alone is never resolved selection; explicit
modes may not emit an AUTO-resolution line. Failed attempts remain in the history,
and a later attempt with no resolution stays unknown rather than inheriting it.
Missing boundaries/request/resolution after truncation also remain unknown.
Measured settings use the same ordered Worker endpoint as the request's terminal
response, rather than separate callback ports. Success, failure, and cooperative
Stop retain notifications sent before that response without waiting for diagnostic
acknowledgements. A forcibly terminated or failed Worker can still lose undelivered
observations; absent evidence remains unavailable, never proof of a setting.
These records report the native Flash Attention choice, not an execution backend,
GPU kernel selection, performance improvement, or proof that a model ran on GPU.
These records are observations, not an assurance that an attempted configuration
became the final effective one; compare the terminal summary and preparation events.
Each history retains its first 16 and latest 112 records, with dropped counts.
Collection follows each measured request, including graceful failures and cleanup.
On forced Worker termination, received partial observations survive even without a
terminal summary. Unreceived messages and final model/runtime release outside the
request are not reconstructed. Native observedMs is main-thread receipt time relative
to request start; sample timestamp is producer Date.now() in Unix epoch
milliseconds, not the same clock. Bytes are integer bytes; MiB means 2^20 bytes.
Memory instanceId identifies a Wasm runtime instance, not a process ID or a
physical GPU allocation. Decode memory checkpoints are rate-limited to at most
one per second, plus lifecycle checkpoints; these are not continuous peak-memory
samples. A zero droppedSamples count does not establish that all peaks or all
Worker messages were captured.
checkpoint.phases separates boundary tokenization, state sizing/allocation, readback,
restore upload, trim and validation. These child wall times overlap the existing
cache-checkpoint stage; never add them to the stage sum or label them GPU kernel
time. captureAttempts/restoreAttempts count attempts, not successful copies;
retainedRestoredCaptures counts identical restored snapshots not copied again.
Checkpoint elapsed time can include device-to-host transfer and synchronization;
it must not be labelled CPU arithmetic time.
cacheReuse records the cache decision before prefill and any new checkpoint
capture: decoded cache length, common prefix, actual reused prefix, planned
evaluation count, native removal capability, decision reason and the checkpoint
still available after restoration/discard decisions. Native positions describe
the state before those decisions. Compare evaluatedTokens with prefillDecodedTokens
to distinguish planned work from completed work on interrupted/failed attempts.
Older summaries can omit cacheReuse; absence does not establish a cache hit or miss.

## Interrupt the current trial and continue
The user can interrupt only the active attempt, without stopping the whole run.
An accepted request immediately records interruption.reason=user-skip and
requestedMs (relative to that trial). The runner waits for the existing generation
call to settle, retaining ALL received events, output, progress, summary and memory
observations until then. settledMs is the same trial-relative clock. Late callbacks
after settlement are ignored; unavailable/unfinished GPU observations remain missing
or partial, never fabricated zero. No additional GPU synchronization is introduced.
The unchanged Worker client still owns cooperative cancellation and its bounded
forced-termination fallback. Unsaved Worker-local data cannot be recovered after
termination; this UI does not claim which native termination path occurred.

status=interrupted is distinct from skipped (never started) and cancelled (whole
run stopped). A whole-run Stop wins if received before the attempt settles; an
already accepted interruption record is still retained. Timeout that already fired
cannot be converted into a user interruption. Interrupted requests remain in raw
outputs, memory, GPU profiles and CSV but not successful normal speed aggregates.

The runner NEVER reuses a failed performance scope. After an intentional abort it
awaits full scope/Worker retirement, then acquires a new scope for the next independent
step in the SAME model/lane. Model identity is revalidated. Dependent continuations
are skipped with skipReason=dependency-interrupted (including transitive dependents),
not generated from truncated output. A successful parent from a different runtime
segment cannot supply cached continuation state (dependency-runtime-reset).
No extra warm-up call or hidden retry of the interrupted attempt is performed.
A paired run keeps the other lane's plan unchanged. Real non-abort failures retain
the existing lane-failure behavior rather than becoming automatic retries.

interruption.recovery is pending while settling/releasing/reacquiring, new-scope
once the next scope is acquired, not-needed when no independent step remains in that
lane, stopped if the whole run stops first, or failed if cleanup/reacquisition fails.
It is NOT a report of native cancellation safety. runtimeSegment starts at zero per
model/lane and increments on reacquisition. The first request after restarting carries
runtime-restarted. It includes model reload cost in its ordinary timings. Successful
aggregates partition by segment and findings reject a before/after pair crossing a
segment. Older records without a segment are treated as segment zero. Acquisition,
visibility, inventory and release intervals identify their segment; interrupted is
also an orchestration outcome. The recorder retains at most 8192 intervals and reports additional records in
execution.droppedIntervals. A missing counter means coverage is unknown. Planned
trial count is not capped; interruption recovery can add intervals for each trial
requiring a separate scope. Completion order and actual request counts remain visible.

## Provenance and failure handling
Inputs and results live in memory; no chat history is read or written. Export
occurs only when the user presses Save ZIP, never automatically after completion.
execution.json records runner duration separately from export time, including
visibility waits, inventory checks, model acquisition/release and bounded visibility
changes. These intervals are orchestration wall time, not CPU/GPU kernel time.
Trial startedMs is relative to runner start. Manual delay before Save ZIP is not
inference time; elapsed time between trials must not be attributed to the GPU.
ZIP creation only starts after a save request. An attempt with the
archive-export-overlap exclusion shared time with snapshot capture, ZIP
generation, or streaming output. It remains available as evidence and is
excluded from standard summaries. Both GPU profile entries retain this exclusion
alongside the observed timings and rankings.
A synthetic Q8 diagnostic with the same overlap records archiveExportOverlap.
Hidden-page attempts remain recorded but are excluded; the next call waits for
visibility. Cancellation and failed attempts retain available partial output.
Model IDs, names, sizes, and import timestamps are identifiers, not content hashes.
Architecture/quantization are not inferred from filenames; no extra full-model
reread or hashing is performed. Missing model metadata is unavailable.
runtimeBuild records the supplied bicore source revision and original asset
SHA-256 digests (Secure Hash Algorithm, 256 bits), not a rehash of transformed
JavaScript or the actual loaded bytes. appSource records the Naidan sourceCommit
(full Git revision when available) and workingTree (clean, dirty, or unknown)
when Vite loads its config. Dirty includes tracked and non-ignored untracked
changes; unknown means the check was unavailable, not a clean checkout. Missing
sourceCommit means the revision was unavailable, such as a source ZIP without Git.
This is source-checkout evidence, not a hash of built or executing app bytes.
Development hot updates and changes after config loading are not captured; restart
Vite after source changes for a fresh observation. Save ZIP preserves the run's
captured identity rather than inspecting the checkout at export time. appVersion
alone cannot identify a development patch. Record other environment conditions
in plan.notes.
runtimeAssetBaseURL is the asset location, not a model download URL.
preparationEvents contains up to 64 existing low-frequency observations; their
observedMs is relative to request acceptance, not the event's own elapsedMs.
modelReads contains the last model load's byte/read counters. If the model was
loaded more than once, modelReadAttempts lists the counters in load order.
These observations use existing counters without extra per-read clock calls.
lastProgress survives forced termination when its notification was received.
The archive does not include model weights, account credentials, or saved chats.
`;
}

function csvCell({ value }: { value: string | number | undefined }): string {
  let text = value === undefined ? '' : String(value);
  // Metadata can be arbitrary text. Do not turn it into a spreadsheet formula.
  if (/^[=+@\-\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replaceAll('"', '""')}"`;
}

// This ZIP is an ephemeral, self-describing investigation artifact for humans/GPT,
// not a stable API or persisted application state. Its shape may change each
// commit: keep the README/field semantics current instead of adding migrations
// or old-format readers that obscure the evidence from the measured build.
export function createPerformanceArchiveStream({ snapshot: input, capturedAt, signal, scope }: {
  snapshot: PerformanceSnapshot, capturedAt: Date | undefined, signal: AbortSignal, scope?: ScopedArchiveManifest,
}): ReadableStream<Uint8Array> {
  signal.throwIfAborted();
  // Capture the input before yielding to the streaming writer. The runner may
  // keep appending trials and updating existing records during export.
  const snapshot = (scope === undefined ? snapshotSchema : scopedArchiveSnapshotSchema).parse(input);
  const stepsById = new Map(snapshot.plan.steps.map(step => [step.id, step]));
  const trialsByStep = new Map(snapshot.trials.toReversed().map(trial => [trial.stepId, trial]));
  const output = createReadableZipOutput({ highWaterMarkBytes: 256 * 1024 });
  const directory = createMemoryZipCentralDirectoryStore();
  const writer = new StreamingZipWriter({ output: output.sink, centralDirectoryStore: directory, compressionCodec: createWebZipCompressionCodec() });
  const modifiedAt = new Date();
  const add = async ({ name, text }: { name: string, text: string }) => writer.addFile({ name, modifiedAt, compression: 'deflate', stream: new Blob([text]).stream() });
  const addChunks = async ({ name, chunks }: { name: string, chunks: Iterable<string> }) => {
    const iterator = chunks[Symbol.iterator]();
    const encoder = new TextEncoder();
    await writer.addFile({
      name,
      modifiedAt,
      compression: 'deflate',
      stream: new ReadableStream<Uint8Array>({
        pull(controller) {
          signal.throwIfAborted();
          const next = iterator.next();
          if (next.done) {
            controller.close();
          } else {
            controller.enqueue(encoder.encode(next.value));
          }
        },
        cancel() {
          iterator.return?.();
        },
      }, { highWaterMark: 0 }),
    });
  };
  function* lines<T>({ values, format }: { values: Iterable<T>, format: ({ value }: { value: T }) => string }): Generator<string> {
    let written = false;
    for (const value of values) {
      yield format({ value }) + '\n';
      written = true;
    }
    if (!written) {
      yield '\n';
    }
  }
  function* jsonArray({ values }: { values: Iterable<unknown> }): Generator<string> {
    yield '[';
    let separator = '\n';
    for (const value of values) {
      yield separator + JSON.stringify(value);
      separator = ',\n';
    }
    yield ']\n';
  }
  const addLines = async <T>({ name, values, format }: { name: string, values: Iterable<T>, format: ({ value }: { value: T }) => string }) =>
    addChunks({ name, chunks: lines({ values, format }) });
  const json = ({ value }: { value: unknown }) => JSON.stringify(value, undefined, 2) + '\n';
  const completed = (async () => {
    try {
      await add({
        name: 'README.md',
        text: archiveReadme({
          protocol: snapshot.plan.protocol,
          q2Placement: snapshot.plan.settings.q2Placement,
          longContext: snapshot.plan.settings.longContext,
          hasPromptLookup: snapshot.plan.steps.some(step => step.promptLookup !== undefined),
        }),
      });
      await add({
        name: 'manifest.json',
        text: json({
          value: {
            version: 1,
            id: snapshot.plan.id,
            ...(scope === undefined ? {} : { scope }),
            mode: snapshot.plan.settings.mode ?? 'standard',
            ...(snapshot.plan.settings.q2Placement === undefined ? {} : { q2Placement: snapshot.plan.settings.q2Placement }),
            ...(snapshot.plan.settings.swaCache === undefined ? {} : { swaCache: snapshot.plan.settings.swaCache }),
            status: snapshot.status,
            modelErrors: snapshot.modelErrors,
            capturedAt: (capturedAt ?? modifiedAt).toISOString(),
            exportedAt: modifiedAt.toISOString(),
          },
        }),
      });
      await add({ name: 'execution.json', text: json({ value: snapshot.execution ?? null }) });
      await add({ name: 'plan.json', text: json({ value: snapshot.plan }) });
      await add({ name: 'environment.json', text: json({ value: snapshot.environment }) });
      if (snapshot.q8KernelDiagnostic !== undefined) {
        await add({ name: 'q8-kernel-diagnostic.json', text: json({ value: snapshot.q8KernelDiagnostic }) });
      }
      await add({ name: 'summary.json', text: json({ value: summarizePerformance({ snapshot }) }) });
      await add({ name: 'findings.json', text: json({ value: performanceFindings({ snapshot }) }) });
      const qwen4Comparison = summarizeQwen4Comparison({ snapshot });
      if (qwen4Comparison !== undefined) {
        await add({ name: 'qwen4-comparison.json', text: json({ value: qwen4Comparison }) });
      }
      await addChunks({ name: 'gpu-profile-summary.json', chunks: jsonArray({ values: summarizeGpuProfiles({ snapshot, stepsById }) }) });
      await addLines({
        name: 'gpu-profile.jsonl',
        values: snapshot.trials.filter(trial => isGpuProfileTrial({ trial, snapshot, stepsById })),
        format: ({ value: trial }) => {
          const step = stepsById.get(trial.stepId);
          const memoryCheckpoints = gpuProfileMemoryCheckpoints({ trial });
          const performance = trial.summary?.performance;
          const reuse = performance?.preparationEvents?.some(event => event.event === 'model-reused');
          const loaded = performance?.preparationEvents?.some(event => event.event === 'load-complete');
          return JSON.stringify({
            attemptId: trial.id,
            stepId: trial.stepId,
            modelIndex: trial.modelIndex,
            lane: trial.lane ?? step?.lane,
            scenario: step?.scenario,
            position: step?.position,
            status: trial.status,
            interruption: trial.interruption,
            runtimeSegment: trial.runtimeSegment,
            requestedProfile: trial.options.profile,
            observedProfile: trial.summary?.profile,
            modelExecution: observedModelExecution({ summary: trial.summary }),
            observationStatus: trial.summary?.performance?.gpuProfile?.status ?? 'missing',
            requestedSchedule: step?.gpuProfileProduction ? 'production' : undefined,
            observedSchedule: trial.summary?.performance?.gpuProfile?.schedule,
            qwen4DecodeComparison: step?.qwen4DecodeMode === undefined ? undefined : {
              mode: step.qwen4DecodeMode,
              order: qwen4DecodeModeSchema.options.indexOf(step.qwen4DecodeMode) + 1,
              modelWeights: loaded ? 'loaded' : reuse ? 'reused' : undefined,
              ...performance?.qwen4DecodeProbe,
            },
            observation: trial.summary?.performance?.gpuProfile,
            memoryCheckpoints: memoryCheckpoints.length === 0 ? undefined : memoryCheckpoints,
            warnings: trial.warnings,
            exclusion: trial.exclusion,
            error: trial.error,
          });
        },
      });
      const placements = snapshot.trials.filter(trial => stepsById.get(trial.stepId)?.scenario === 'placement').map(trial => ({
        attemptId: trial.id,
        modelIndex: trial.modelIndex,
        lane: trial.lane,
        profile: trial.options.profile,
        memoryPolicyVariant: stepsById.get(trial.stepId)?.memoryPolicyVariant,
        memoryPolicy: trial.options.memoryPolicy,
        qwen4OptimizationPlanned: trial.options.architectureOptimizations?.qwen4,
        modelExecution: observedModelExecution({ summary: trial.summary }),
        status: trial.status,
        interruption: trial.interruption,
        runtimeSegment: trial.runtimeSegment,
        warnings: trial.warnings,
        diagnostic: trial.summary?.performance?.backendCensus,
        failureKind: trial.summary?.failureKind,
        stage: trial.summary?.stage,
        error: trial.error,
      }));
      await add({ name: 'backend-placement.json', text: json({ value: placements }) });
      await addLines({
        name: 'trials.jsonl',
        values: snapshot.trials,
        format: ({ value: trial }) => {
          const { input: _input, tools: _tools, output, partialText: _text, partialReasoning: _reasoning, memoryDiagnostics, ...record } = trial;
          const coverage = (() => {
            if (!memoryDiagnostics) {
              return undefined;
            }
            const { samples, droppedSamples, nativeAllocations, droppedNativeAllocations, nativeSettings, droppedNativeSettings, wasmCapacityMaxObservedBytes: _wasmMax, ...unhandled } = memoryDiagnostics;
            unhandled satisfies Record<PropertyKey, never>;
            return { samples: samples.length, droppedSamples, nativeAllocations: nativeAllocations.length, droppedNativeAllocations, nativeSettings: nativeSettings.length, droppedNativeSettings };
          })();
          const gpuProfile = record.summary?.performance?.gpuProfile;
          const { rows: _gpuRows, distributions: _gpuDistributions, nativePhases: _gpuNativePhases,
            qwen4WindowPhases: _gpuQwen4WindowPhases, prefillAttribution: _gpuPrefillAttribution, hcOccupancy: _gpuHcOccupancy,
            computePassTimeline: _gpuTimeline, decodeTimeline: _gpuDecodeTimeline, ...gpuCoverage } = gpuProfile ?? {};
          const summary = record.summary?.performance && gpuProfile ? { ...record.summary, performance: { ...record.summary.performance, gpuProfile: undefined } } : record.summary;
          return JSON.stringify({
            ...record,
            summary,
            contextUsage: performanceContextUsage({ contextUsage: output?.contextUsage }),
            longContext: observeLongContext({ step: stepsById.get(trial.stepId), trial }),
            wasmCapacityMaxObservedBytes: wasmCapacityMaxObserved({ trial }),
            gpuProfileFile: isGpuProfileTrial({ trial, snapshot, stepsById }) ? 'gpu-profile.jsonl' : undefined,
            gpuProfileCoverage: gpuProfile ? gpuCoverage : undefined,
            memoryDiagnosticsFile: memoryDiagnostics ? `memory/${record.id}.json` : undefined,
            memoryDiagnosticsCoverage: coverage,
          });
        },
      });
      const rows: (string | number | undefined)[][] = [[
        'attempt', 'model', 'mode', 'lane', 'requested_profile', 'observed_profile', 'scenario', 'position', 'output_limit', 'role',
        'status', 'warnings', 'exclusion', 'elapsed_ms', 'first_received_ms', 'first_text_ms', 'first_reasoning_ms', 'prefill_tokens_s', 'generation_tokens_s',
        'prompt_tokens', 'reused_tokens', 'context_tokens', 'batch_tokens', 'finish_reason', 'parent_finish_reason', 'last_phase', 'last_progress_ms',
        'error', 'gpu_profile_status', 'gpu_pass_total_ms', 'instrumented_prefill_tokens_s', 'instrumented_generation_tokens_s',
        'runtime_segment', 'interrupt_requested_ms', 'interrupt_settled_ms', 'interrupt_recovery', 'skip_reason', 'model_execution',
        'model_graph_sha256', 'model_graph_format', 'model_graph_native_schema_sha256', 'workload', 'image_residency', 'worker_mode',
        'input_context_slots', 'remaining_context_slots', 'effective_maximum_output_tokens', 'media_input_tokens', 'output_tokens', 'reused_input_percent',
        'wasm_end_bytes', 'wasm_max_observed_bytes',
        'webgpu_memory_status', 'webgpu_buffer_bytes', 'webgpu_weights_bytes', 'webgpu_state_bytes', 'webgpu_kv_cache_bytes', 'webgpu_compute_bytes', 'webgpu_projector_bytes',
        'qwen4_optimization_requested', 'qwen4_optimization_selected', 'memory_policy_variant', 'memory_policy_requested', 'chat_sampling_probe',
        'prefill_microbatch_stage', 'prefill_microbatch_requested', 'prefill_microbatch_effective', 'gpu_schedule_requested', 'gpu_schedule_observed', 'qwen4_optimization_planned',
      ]];
      if (snapshot.plan.visionFixture && (scope === undefined || snapshot.plan.steps.some(step => step.vision))) {
        await add({ name: 'vision-fixture.json', text: json({ value: { ...snapshot.plan.visionFixture, imageBytesIncluded: false, decodedRgbIdentity: 'not-observed', storagePolicy: 'see-trial-vision-storage', storageComparison: 'unavailable', pureLmPrefill: 'unavailable', physicalMemoryPeak: 'unavailable' } }) });
      }
      for (const trial of snapshot.trials) {
        if (trial.memoryDiagnostics) {
          await add({ name: `memory/${trial.id}.json`, text: json({ value: { attemptId: trial.id, modelIndex: trial.modelIndex, status: trial.status, interruption: trial.interruption, runtimeSegment: trial.runtimeSegment, ...trial.memoryDiagnostics } }) });
        }
        const step = stepsById.get(trial.stepId);
        const metrics = trial.summary?.performance, rates = trialRates({ trial });
        const usage = performanceContextUsage({ contextUsage: trial.output?.contextUsage });
        const webGpu = trial.residentMemory?.webGpu;
        const capacity = webGpu?.status === 'measured' || webGpu?.status === 'partial' ? webGpu : undefined;
        const execution = observedModelExecution({ summary: trial.summary });
        const { graph, qwen4Optimization } = (() => {
          switch (execution?.kind) {
          case undefined: return {};
          case 'nativeArchitecture': return { qwen4Optimization: execution.qwen4Optimization };
          case 'registeredModelGraph': return { graph: execution };
          default: {
            const exhaustive: never = execution;
            throw new Error(String(exhaustive));
          }
          }
        })();
        const instrumented = trial.exclusion.includes('instrumented') || isGpuProfileTrial({ trial, snapshot, stepsById });
        let gpuTotalMs: number | undefined;
        const gpuStatus = metrics?.gpuProfile?.status;
        switch (gpuStatus) {
        case undefined: case 'unavailable': break;
        case 'complete': case 'partial': gpuTotalMs = metrics?.gpuProfile?.totalGpuMs;
          break;
        default: {
          const exhaustive: never = gpuStatus;
          throw new Error(String(exhaustive));
        }
        }
        rows.push([trial.id, snapshot.plan.models[trial.modelIndex]?.modelId, snapshot.plan.settings.mode ?? 'standard', trial.lane ?? step?.lane ?? 'standard', trial.options.profile, trial.summary?.profile, step?.scenario, step?.position, step?.maxTokens, step?.role, trial.status,
          trial.warnings.join(';'), trial.exclusion.join(';'), trial.elapsedMs, trial.firstReceivedMs, trial.firstTextMs, trial.firstReasoningMs,
          instrumented ? undefined : rates.prefillTokensPerSecond, instrumented ? undefined : rates.generationTokensPerSecond, metrics?.promptTokens, metrics?.reusedTokens,
          metrics?.contextTokens, metrics?.prefillBatchTokens, trial.output?.finishReason,
          step?.dependsOn === undefined ? undefined : trialsByStep.get(step.dependsOn)?.output?.finishReason, trial.lastProgress?.phase, trial.lastProgressMs, trial.error, metrics?.gpuProfile?.status, gpuTotalMs,
          instrumented ? rates.prefillTokensPerSecond : undefined, instrumented ? rates.generationTokensPerSecond : undefined, trial.runtimeSegment, trial.interruption?.requestedMs, trial.interruption?.settledMs, trial.interruption?.recovery, trial.skipReason, execution?.kind ?? 'unobserved', graph?.definitionSha256, graph?.format, graph?.nativeExtensionSha256,
          step ? (step.vision ? 'image' : 'text') : undefined, step?.vision?.residency, trial.workerMode,
          usage?.inputContextSlots, usage === undefined ? undefined : usage.contextCapacityTokens - usage.inputContextSlots,
          usage?.maximumOutputTokens, usage?.mediaInputTokens, usage?.outputTokens, usage === undefined ? undefined : usage.reusedInputTokens * 100 / usage.inputTokens,
          trial.residentMemory?.wasmCapacityBytes, wasmCapacityMaxObserved({ trial }), webGpu?.status,
          capacity?.trackedBytes, capacity?.weightsBytes, capacity?.stateBytes, capacity?.kvCacheBytes, capacity?.computeBytes, capacity?.projectorBytes,
          qwen4Optimization?.requested, qwen4Optimization?.selected, step?.memoryPolicyVariant, trial.options.memoryPolicy, step?.chatSamplingProbe === true ? 'true' : undefined,
          step?.prefillMicrobatch?.stage, step?.prefillMicrobatch?.width, metrics?.prefillMicrobatch?.effective,
          step?.gpuProfileProduction ? 'production' : undefined, metrics?.gpuProfile?.schedule, trial.options.architectureOptimizations?.qwen4]);
        const output = trial.output === undefined ? undefined : { ...trial.output, contextUsage: usage };
        await add({ name: `outputs/${trial.id}.json`, text: json({ value: { attemptId: trial.id, status: trial.status, interruption: trial.interruption, runtimeSegment: trial.runtimeSegment, input: trial.input, tools: trial.tools, vision: trial.vision, output, partialText: trial.partialText, partialReasoning: trial.partialReasoning } }) });
      }
      await addLines({ name: 'summary.csv', values: rows, format: ({ value: row }) => row.map(value => csvCell({ value })).join(',') + '\r' });
      await writer.finalize();
      await output.close();
    } catch (error) {
      await output.abort({ reason: error }).catch(() => {});
      throw error;
    } finally {
      await directory.dispose();
    }
  })();
  void completed.catch(() => {});
  return createAbortableByteStream({ stream: output.stream, signal, onCancel: undefined });
}

/** Buffered convenience for callers that explicitly need a Blob. The page uses
 * the stream API, so model count is not limited by an archive byte ceiling. */
export async function performanceArchive({ snapshot }: { snapshot: PerformanceSnapshot }): Promise<Blob> {
  const reader = createPerformanceArchiveStream({ snapshot, capturedAt: undefined, signal: new AbortController().signal }).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) {
        break;
      }
      parts.push(Uint8Array.from(part.value));
    }
    return new Blob(parts, { type: 'application/zip' });
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export const TEST_ONLY = {
};
