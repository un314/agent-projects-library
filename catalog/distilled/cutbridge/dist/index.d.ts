/**
 * Exact rational-frame timecode & arithmetic engine for NLE timelines.
 *
 * Uses BigInt numerator/denominator arithmetic internally so 23.976 (24000/1001),
 * 29.97 (30000/1001), 59.94 (60000/1001), 24, 25, 30, 50, and 60 fps calculations
 * never accumulate IEEE 754 floating-point drift across multi-hour timelines.
 */
interface RationalTime {
    /** Integer tick count in units of `1 / rate` seconds. */
    value: number;
    /** Positive integer ticks per second (e.g. 30, 24000, 30000, 1_000_000). */
    rate: number;
}
interface FrameRate {
    /** Numerator of frames per second (e.g. 24000, 30000, 30, 60). */
    num: number;
    /** Denominator of frames per second (e.g. 1001 or 1). */
    den: number;
    /** True for SMPTE Drop-Frame timecode (valid for 29.97 and 59.94 fps). */
    dropFrame?: boolean;
}
declare const FPS_PRESETS: Record<string, FrameRate>;
declare function gcdBig(a: bigint, b: bigint): bigint;
/** Normalize a rational time into reduced lowest terms with positive `rate`. */
declare function simplifyRational(rt: RationalTime): RationalTime;
declare function rational(value: number, rate: number): RationalTime;
declare function zeroTime(rate?: number): RationalTime;
/** Convert decimal fps (e.g. 23.976, 29.97, 30, 59.94, 60) into exact rational FrameRate. */
declare function frameRateFromNumber(fps: number, dropFrame?: boolean): FrameRate;
declare function frameRateToNumber(fps: FrameRate): number;
declare function isNtscFrameRate(fps: FrameRate): boolean;
/** Duration of a single frame as a RationalTime (`den / num` seconds). */
declare function frameDuration(fps: FrameRate): RationalTime;
/** Convert integer frame count at `fps` into exact RationalTime. */
declare function fromFrames(frames: number, fps: FrameRate): RationalTime;
/** Convert RationalTime to nearest integer frame count at `fps` using exact BigInt rounding. */
declare function toFrames(rt: RationalTime, fps: FrameRate): number;
/** Snap a RationalTime to the nearest exact frame boundary at `fps`. */
declare function snapToFrame(rt: RationalTime, fps: FrameRate): RationalTime;
/** Convert microseconds (CapCut / Jianying timebase = 1_000_000) to RationalTime. */
declare function fromMicroseconds(us: number): RationalTime;
/** Convert RationalTime to integer microseconds (CapCut / Jianying timebase). */
declare function toMicroseconds(rt: RationalTime): number;
/** Convert floating-point seconds to RationalTime (millisecond or frame-snapped). */
declare function fromSeconds(seconds: number, fps?: FrameRate): RationalTime;
declare function toSeconds(rt: RationalTime): number;
declare function toMilliseconds(rt: RationalTime): number;
declare function addRational(a: RationalTime, b: RationalTime): RationalTime;
declare function subRational(a: RationalTime, b: RationalTime): RationalTime;
declare function mulRationalByRatio(rt: RationalTime, numFactor: number, denFactor: number): RationalTime;
/** Scale a RationalTime by a positive float speed/factor accurately (milliprecision). */
declare function scaleRational(rt: RationalTime, factor: number): RationalTime;
/** Compare two RationalTimes: returns -1, 0, or 1. */
declare function compareRational(a: RationalTime, b: RationalTime): -1 | 0 | 1;
declare function maxRational(a: RationalTime, b: RationalTime): RationalTime;
declare function minRational(a: RationalTime, b: RationalTime): RationalTime;
/** Parse FCPXML rational time strings such as `"1001/30000s"`, `"12s"`, `"0s"`, or `"1.5s"`. */
declare function parseFcpxmlTime(raw: string | undefined | null): RationalTime;
/** Format RationalTime into an FCPXML rational time string (e.g. `"0s"`, `"3s"`, `"9009/30000s"`). */
declare function formatFcpxmlTime(rt: RationalTime, snapFps?: FrameRate): string;
/** Parse an FCPXML frameDuration attribute (e.g. `"1001/30000s"`) into a FrameRate. */
declare function frameRateFromFcpxmlDuration(frameDurStr: string): FrameRate;
/** Format FrameRate as FCPXML `frameDuration` attribute (e.g. `"1001/30000s"` or `"1/30s"`). */
declare function formatFcpxmlFrameDuration(fps: FrameRate): string;
/**
 * Format a RationalTime as SMPTE timecode (`HH:MM:SS:FF` for NDF, `HH:MM:SS;FF` for DF).
 * Implements the exact SMPTE 12M drop-frame formula for 29.97 and 59.94 fps.
 */
declare function formatTimecode(rt: RationalTime, fps: FrameRate): string;
/**
 * Parse SMPTE timecode (`HH:MM:SS:FF` or `HH:MM:SS;FF`) into exact RationalTime at `fps`.
 * Exact inverse of `formatTimecode` for both NDF and Drop-Frame 29.97 / 59.94 fps.
 */
declare function parseTimecode(tc: string, fps: FrameRate): RationalTime;
/** Format RationalTime as SRT timestamp (`HH:MM:SS,mmm`) or WebVTT timestamp (`HH:MM:SS.mmm`). */
declare function formatSubtitleTime(rt: RationalTime, separator?: "," | "."): string;
/** Parse SRT/WebVTT timestamp (`HH:MM:SS,mmm` or `MM:SS.mmm`) into RationalTime. */
declare function parseSubtitleTime(raw: string): RationalTime;
/** Format RationalTime as ASS timestamp (`H:MM:SS.cc`, centisecond precision). */
declare function formatAssTime(rt: RationalTime): string;
/** Parse ASS timestamp (`H:MM:SS.cc`) into exact RationalTime (1/100s ticks). */
declare function parseAssTime(raw: string): RationalTime;
/** Parse a user-provided FPS string (e.g. "29.97", "24", "24000/1001", "1001/24000s", "29.97ndf") into FrameRate. */
declare function parseFrameRateString(input: string): FrameRate;
/** Convert linear amplitude gain (e.g. 0.25, 1.0, 2.0) to decibels. */
declare function gainToDb(gain: number): number;
/** Convert decibels (e.g. -12, 0, +6) to linear amplitude gain. */
declare function dbToGain(db: number): number;

/**
 * Canonical Lossless Timeline Intermediate Representation (TimelineIR v1.0).
 *
 * Every NLE format adapter (CapCut/Jianying, FCPXML v1.10, Premiere xmeml v4,
 * OpenTimelineIO, CMX 3600 EDL, shot-manifest.json v1.0, SRT/VTT) compiles to
 * and from this single lossless graph with exact RationalTime arithmetic.
 */

type TimelineFormat = "capcut" | "fcpxml" | "xmeml" | "otio" | "edl" | "manifest" | "srt" | "vtt" | "ass";
declare const ALL_FORMATS: TimelineFormat[];
type TrackKind = "video" | "audio" | "voiceover" | "bgm" | "subtitle" | "overlay";
type MarkerColor = "blue" | "cyan" | "green" | "yellow" | "orange" | "red" | "pink" | "purple";
interface MediaAsset {
    id: string;
    name: string;
    path: string;
    mediaType: "video" | "audio" | "image";
    duration: RationalTime;
    width?: number;
    height?: number;
    /** Optional native source frame rate for mixed-fps lint checks. */
    fps?: FrameRate;
    /** Deterministic Reel Name for DaVinci Resolve / Premiere / EDL conform. */
    reelName?: string;
    hasVideo?: boolean;
    hasAudio?: boolean;
    missing?: boolean;
}
interface ClipTransform {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
    flipH?: boolean;
    flipV?: boolean;
}
/** Normalized crop insets in [0, 1] from each edge (0 = uncropped). */
interface ClipCrop {
    left: number;
    right: number;
    top: number;
    bottom: number;
}
type KeyframeInterpolation = "linear" | "ease" | "hold" | "bezier";
type KeyframeChannel = "positionX" | "positionY" | "scaleX" | "scaleY" | "rotation" | "opacity" | "volumeDb";
interface ClipKeyframe {
    /** Time offset relative to clip timeline start. */
    offset: RationalTime;
    value: number;
    interpolation?: KeyframeInterpolation;
}
type ClipKeyframes = Partial<Record<KeyframeChannel, ClipKeyframe[]>>;
/** Audio fade-in / fade-out durations on a clip. */
interface AudioFade {
    fadeIn?: RationalTime;
    fadeOut?: RationalTime;
}
interface ClipTransition {
    type: string;
    duration: RationalTime;
}
interface SpeedPoint {
    timelineOffset: RationalTime;
    sourceOffset: RationalTime;
}
interface TextStyle {
    fontSize?: number;
    color?: string;
    backgroundColor?: string;
    positionY?: number;
    bold?: boolean;
    speaker?: string;
    language?: string;
}
interface ProprietaryEffect {
    id: string;
    name: string;
    category: "filter" | "sticker" | "effect" | "animation" | "transition" | "keyframe" | "audio_effect" | "color" | "text_template";
    sourceFormat: TimelineFormat;
    params?: Record<string, unknown>;
}
interface TimelineMarker {
    id: string;
    name: string;
    note: string;
    time: RationalTime;
    duration?: RationalTime;
    color: MarkerColor;
    origin?: "user" | "cutbridge-downgrade" | "relink";
}
interface TimelineClip {
    id: string;
    name: string;
    assetId?: string;
    sourcePath?: string;
    /** Deterministic Reel Name for DaVinci Resolve / Premiere / EDL conform. */
    reelName?: string;
    sourceIn: RationalTime;
    sourceOut: RationalTime;
    timelineIn: RationalTime;
    timelineOut: RationalTime;
    /** Playback speed multiplier (1.0 = normal, 2.0 = 2x fast, 0.5 = slow-mo). */
    speed: number;
    speedPoints?: SpeedPoint[];
    /** Audio volume offset in decibels (0 dB = unity gain). */
    volumeDb: number;
    /** Visual opacity in [0, 1]. */
    opacity: number;
    enabled: boolean;
    transform?: ClipTransform;
    crop?: ClipCrop;
    keyframes?: ClipKeyframes;
    audioFade?: AudioFade;
    transitionIn?: ClipTransition;
    transitionOut?: ClipTransition;
    /** Caption/title text content for subtitle/title clips. */
    text?: string;
    textStyle?: TextStyle;
    /** Proprietary NLE effects captured for Fidelity Doctor audit & downgrade markers. */
    effects?: ProprietaryEffect[];
    markers?: TimelineMarker[];
    metadata?: Record<string, unknown>;
}
interface TimelineTrack {
    id: string;
    name: string;
    kind: TrackKind;
    /** 0 = main spine track within its domain, 1+ = higher overlay/secondary lanes. */
    index: number;
    muted?: boolean;
    locked?: boolean;
    volumeDb?: number;
    clips: TimelineClip[];
    metadata?: Record<string, unknown>;
}
interface TimelineIR {
    schemaVersion: "1.0";
    id: string;
    name: string;
    sourceFormat: TimelineFormat;
    fps: FrameRate;
    width: number;
    height: number;
    startTimecode?: string;
    audioSampleRate?: number;
    assets: MediaAsset[];
    tracks: TimelineTrack[];
    markers: TimelineMarker[];
    metadata?: Record<string, unknown>;
}
/** Calculate total timeline duration as exact RationalTime. */
declare function computeTimelineDuration(ir: TimelineIR): RationalTime;
/** Compute timeline duration of a single clip (`timelineOut - timelineIn`). */
declare function clipTimelineDuration(clip: TimelineClip): RationalTime;
/** Compute source duration of a single clip (`sourceOut - sourceIn`). */
declare function clipSourceDuration(clip: TimelineClip): RationalTime;
/** Compute reduced aspect ratio string such as `"16:9"`, `"9:16"`, `"1:1"`. */
declare function computeAspectRatio(width: number, height: number): string;
/** Parse `"16:9"` / `"9:16"` / `"1:1"` into default canvas dimensions. */
declare function dimensionsFromAspectRatio(aspectRatio: string): {
    width: number;
    height: number;
};
/** Deep-clone a TimelineIR safely for pure transformations. */
declare function cloneTimelineIR(ir: TimelineIR): TimelineIR;
/** Sort clips chronologically inside every track and sort timeline markers. */
declare function normalizeTimelineIR(ir: TimelineIR): TimelineIR;
/** Determine whether a clip transform differs from identity. */
declare function isNonIdentityTransform(t?: ClipTransform): boolean;
/** Determine whether a clip crop has any non-zero inset. */
declare function isNonIdentityCrop(c?: ClipCrop): boolean;
/** Determine whether a clip defines any animation keyframes. */
declare function hasClipKeyframes(kf?: ClipKeyframes): boolean;
/** Count total keyframes across all channels on a clip. */
declare function countClipKeyframes(kf?: ClipKeyframes): number;
/** Determine whether a clip defines non-zero audio fade-in or fade-out. */
declare function hasAudioFade(fade?: AudioFade): boolean;
/**
 * Deterministically synthesize a DaVinci Resolve / Premiere compatible Reel Name
 * from a media path or clip name so Resolve never fails with "Clip Not Found".
 */
declare function synthesizeReelName(pathOrName: string, fallbackIndex?: number): string;
/**
 * Deterministically synthesize a strict CMX 3600 8-character uppercase alphanumeric Reel Name.
 */
declare function synthesizeEdlReelName(pathOrName: string, fallbackIndex?: number): string;
/** Populate deterministic Reel Names on all assets and non-subtitle clips missing one. */
declare function ensureTimelineReelNames(ir: TimelineIR): TimelineIR;
/** Resolve all unique clips across all tracks, paired with their track metadata. */
declare function flattenTrackClips(ir: TimelineIR): Array<{
    track: TimelineTrack;
    clip: TimelineClip;
}>;
/** Extract all subtitle clips sorted chronologically across subtitle tracks. */
declare function getSubtitleClips(ir: TimelineIR): TimelineClip[];
/** Helper to compute max end time across a clip list. */
declare function maxClipEnd(clips: TimelineClip[], rate?: number): RationalTime;

/**
 * Pure TypeScript zero-dependency XML parser and serializer for NLE XML formats
 * (FCPXML v1.10, Premiere Pro / FCP7 xmeml v4).
 *
 * Handles XML declarations, DOCTYPE, comments, CDATA sections, numeric/named
 * entity decoding/escaping, self-closing tags, attributes with single or double
 * quotes, and deterministic pretty-printed serialization.
 */
interface XmlElement {
    tag: string;
    attrs: Record<string, string>;
    children: XmlElement[];
    text: string;
}
declare function decodeXmlEntities(input: string): string;
declare function escapeXmlAttr(value: string): string;
declare function escapeXmlText(value: string): string;
/** Parse an XML document string into a root `XmlElement` tree. */
declare function parseXml(source: string): XmlElement;
declare function el(tag: string, attrs?: Record<string, string | number | boolean | undefined>, childrenOrText?: XmlElement[] | string): XmlElement;
declare function findChild(parent: XmlElement | undefined, tag: string): XmlElement | undefined;
declare function findChildren(parent: XmlElement | undefined, tag: string): XmlElement[];
declare function childText(parent: XmlElement | undefined, tag: string): string | undefined;
/** Serialize an `XmlElement` tree into a cleanly indented XML string. */
declare function serializeXml(root: XmlElement, opts?: {
    declaration?: boolean;
    doctype?: string;
    indent?: string;
}): string;

type FidelityLevel = "green" | "yellow" | "red";
interface FidelityItem {
    level: FidelityLevel;
    category: "cuts" | "tracks" | "speed" | "audio" | "subtitles" | "transforms" | "effects" | "media" | "markers";
    feature: string;
    count: number;
    message: string;
    action?: string;
    clipIds?: string[];
    timecode?: string;
}
interface FidelityReport {
    sourceFormat: TimelineFormat;
    targetFormat: TimelineFormat;
    score: number;
    grade: FidelityLevel;
    summary: {
        green: number;
        yellow: number;
        red: number;
        downgradedMarkersCount: number;
    };
    items: FidelityItem[];
    generatedMarkers: TimelineMarker[];
}
interface AuditOptions {
    /** Check whether referenced local media files exist on disk (default: false for pure memory runs). */
    checkMediaExists?: boolean;
}
/** Audit a timeline for conversion into `targetFormat` and compute auto-downgrade markers. */
declare function auditConversionFidelity(ir: TimelineIR, targetFormat: TimelineFormat, opts?: AuditOptions): FidelityReport;
/** Return a cloned TimelineIR with auto-downgrade markers injected (deduplicated by name + time). */
declare function applyDowngradeMarkers(ir: TimelineIR, report: FidelityReport): TimelineIR;

type LintSeverity = "error" | "warning" | "info";
type LintRuleId = "flash-gap" | "clip-overlap" | "source-out-of-bounds" | "mixed-framerate" | "muted-master-track" | "offline-media" | "subtitle-high-cps" | "subtitle-flash-caption";
interface LintIssue {
    ruleId: LintRuleId;
    severity: LintSeverity;
    message: string;
    trackId?: string;
    trackName?: string;
    clipId?: string;
    clipName?: string;
    timeSec?: number;
    endSec?: number;
    timecode?: string;
    suggestion?: string;
    details?: Record<string, unknown>;
}
interface LintReport {
    timelineName: string;
    sourceFormat: TimelineFormat;
    fps: number;
    passed: boolean;
    errorCount: number;
    warningCount: number;
    infoCount: number;
    issueCount: number;
    issues: LintIssue[];
}
interface LintOptions {
    /** Verify local referenced media files exist on disk (default: false for pure-memory linting). */
    checkMediaExists?: boolean;
    /** Maximum characters per second before flagging subtitle readability (default: 25). */
    maxSubtitleCps?: number;
    /** Minimum subtitle duration in seconds before flagging flash captions (default: 0.6). */
    minSubtitleDurationSec?: number;
    /** Maximum gap length in frames considered an accidental flash black frame (default: 3). */
    maxFlashGapFrames?: number;
}
/** Run all deterministic pre-delivery NLE lint rules on a `TimelineIR`. */
declare function lintTimeline(ir: TimelineIR, opts?: LintOptions): LintReport;
/** Render a crisp terminal report for `cutbridge lint`. */
declare function formatLintTerminal(report: LintReport, useColor?: boolean): string;

/**
 * Exact Frame-Rate Conform Engine (`cutbridge conform <in> --fps <rate> -o <out>`).
 *
 * Re-times every clip start/duration/in/out, keyframe timestamp, speed point,
 * transition duration, audio fade, clip/timeline marker, subtitle cue, asset
 * duration/fps, and sequence start timecode across arbitrary frame rates
 * (23.976, 24, 25, 29.97, 30, 50, 59.94, 60, or rational FCPXML durations like
 * `1001/24000s`, `1001/30000s`, `1001/60000s`) using BigInt rational arithmetic
 * and absolute-boundary frame-grid quantization so A/V sync drift is strictly 0.
 */

interface ConformOptions {
    /** Target frame rate (e.g. "24", "25", "29.97", "30", "50", "60", "23.976", "59.94", "1001/24000s", or FrameRate). */
    targetFps: string | FrameRate;
    /** Optional explicit SMPTE drop-frame override (valid for 29.97 / 59.94 fps). */
    dropFrame?: boolean;
}
interface ConformDriftDiagnostics {
    /** Total timeline duration before conform (seconds). */
    durationBeforeSec: number;
    /** Total timeline duration after conform (seconds). */
    durationAfterSec: number;
    /** Signed total duration difference (`after - before`) in milliseconds. */
    totalDurationDriftMs: number;
    /** Maximum single edit-point quantization shift across all tracks (ms, strictly <= half target frame). */
    maxBoundaryShiftMs: number;
    /** Theoretical half-frame quantization bound at targetFps (ms). */
    halfFrameBoundMs: number;
    /** Maximum A/V desynchronization across originally aligned video/audio/subtitle/marker timestamps (ms). */
    maxAvDriftMs: number;
    /** Total clips conformed across all tracks. */
    clipsConformed: number;
    /** Total keyframes re-timed across all clips. */
    keyframesConformed: number;
    /** Total transitions re-timed across all clips. */
    transitionsConformed: number;
    /** Total markers (timeline + clip-level) re-timed. */
    markersConformed: number;
    /** Total subtitle cues re-timed. */
    subtitlesConformed: number;
    /** Count of edit boundaries falling off the target frame grid after conform (always 0). */
    offGridAfter: number;
}
interface ConformResult {
    ir: TimelineIR;
    sourceFps: FrameRate;
    targetFps: FrameRate;
    sourceFrameDuration: string;
    targetFrameDuration: string;
    diagnostics: ConformDriftDiagnostics;
}
/**
 * Conform a `TimelineIR` to a target frame rate with exact rational frame-grid
 * quantization across clips, keyframes, transitions, markers, subtitles, and assets.
 */
declare function conformTimeline(sourceIr: TimelineIR, opts: ConformOptions): ConformResult;
/** Format a crisp terminal summary for `cutbridge conform`. */
declare function formatConformTerminal(res: ConformResult, targetFormat: string, writtenFiles: string[]): string;

/**
 * Timeline Ripple Edit Engine (`cutbridge ripple <in> --at <sec> --delta <+sec|-sec> -o <out>`).
 *
 * Performs frame-accurate ripple insert (`delta > 0`) and ripple delete (`delta < 0`)
 * across video, overlay, audio, voiceover, BGM, subtitle, and marker tracks:
 * - Positive delta (`+sec`): inserts a gap at `--at`, keeping earlier clips untouched,
 *   shifting downstream clips/markers/subtitles cleanly by `+delta`, and splitting
 *   (or optionally extending) clips spanning `--at`.
 * - Negative delta (`-sec`): ripple-deletes the exact interval `[at, at + |delta|]`,
 *   dropping fully-covered clips/markers, trimming partially-overlapping clips,
 *   splitting fully-spanning clips cleanly into contiguous pieces, shifting downstream
 *   clips/markers/subtitles left by `-|delta|`, and guaranteeing all timestamps >= 0
 *   and all surviving clip durations > 0.
 */

type RippleSpanningMode = "split" | "extend";
interface RippleOptions {
    /** Ripple edit timestamp in seconds (must be >= 0). */
    atSec: number;
    /** Signed ripple delta in seconds (> 0 inserts gap; < 0 ripple-deletes [atSec, atSec + |deltaSec|]). */
    deltaSec: number;
    /** How to treat clips strictly spanning `atSec` on gap insert (`deltaSec > 0`). Default: `"split"`. */
    spanningMode?: RippleSpanningMode;
    /** Optional subset of track kinds to ripple (defaults to all tracks). */
    tracks?: TrackKind[];
}
interface RippleStats {
    atSec: number;
    deltaSec: number;
    operation: "insert-gap" | "ripple-delete" | "noop";
    durationBeforeSec: number;
    durationAfterSec: number;
    durationDeltaSec: number;
    tracksAffected: number;
    clipsUntouched: number;
    clipsShifted: number;
    clipsSplit: number;
    clipsTrimmed: number;
    clipsDeleted: number;
    subtitlesAffected: number;
    markersShifted: number;
    markersDeleted: number;
}
interface RippleResult {
    ir: TimelineIR;
    stats: RippleStats;
}
/**
 * Perform a frame-accurate ripple insert (`deltaSec > 0`) or ripple delete (`deltaSec < 0`)
 * across video, overlay, audio, voiceover, BGM, subtitle, and marker tracks.
 */
declare function rippleTimeline(sourceIr: TimelineIR, opts: RippleOptions): RippleResult;
/** Format a crisp terminal summary for `cutbridge ripple`. */
declare function formatRippleTerminal(res: RippleResult, targetFormat: string, writtenFiles: string[]): string;

type ReframeMode = "fill" | "letterbox";
interface TransformOptions {
    /** Target frame rate (e.g. "30", "29.97", "24", "23.976", or FrameRate object). */
    targetFps?: string | FrameRate;
    /** Target aspect ratio (e.g. "9:16", "16:9", "1:1", "4:5", or "1080x1920"). */
    aspectRatio?: string;
    /** How to adapt video/overlay scale when aspect ratio changes (default: "fill"). */
    reframeMode?: ReframeMode;
    /** Close gaps on primary video track (and ripple-shift downstream tracks/markers). */
    rippleGaps?: boolean;
    /** Keep only specified track kinds (supports "audio" matching audio/voiceover/bgm). */
    onlyTracks?: string[];
    /** Exclude specified track kinds. */
    excludeTracks?: string[];
}
interface TransformResult {
    ir: TimelineIR;
    changes: string[];
    stats: {
        fpsBefore: number;
        fpsAfter: number;
        resolutionBefore: string;
        resolutionAfter: string;
        gapsRemovedCount: number;
        gapsRemovedSec: number;
        tracksBefore: number;
        tracksAfter: number;
    };
}
/**
 * Apply deterministic programmatic timeline transformations:
 * FPS conform, aspect ratio reframe (fill/letterbox), ripple gap deletion, and track isolation/stripping.
 */
declare function transformTimeline(sourceIr: TimelineIR, opts: TransformOptions): TransformResult;
interface ConcatOptions {
    /** Output timeline name (defaults to joined names). */
    name?: string;
    /** Optional target frame rate; defaults to first timeline's fps. */
    targetFps?: string | FrameRate;
    /** Optional padding gap in seconds inserted between concatenated timelines (default: 0). */
    gapSec?: number;
    /** Insert chapter markers at each concatenated segment boundary (default: true). */
    addChapterMarkers?: boolean;
}
interface ConcatResult {
    ir: TimelineIR;
    segmentOffsets: Array<{
        name: string;
        startSec: number;
        endSec: number;
        timecode: string;
    }>;
}
/** Merge two or more timelines end-to-end with exact rational timecode recalculation. */
declare function concatTimelines(timelines: TimelineIR[], opts?: ConcatOptions): ConcatResult;
interface BatchItemReport {
    inputPath: string;
    relativeInput: string;
    status: "ok" | "failed";
    sourceFormat?: string;
    targetFormat: string;
    writtenFiles?: string[];
    fidelityScore?: number;
    lintErrors?: number;
    lintWarnings?: number;
    error?: string;
}
interface BatchConvertReport {
    inputDir: string;
    outputDir: string;
    targetFormat: string;
    total: number;
    succeeded: number;
    failed: number;
    durationMs: number;
    items: BatchItemReport[];
}
/** Discover timeline files & CapCut draft folders inside `rootDir`. */
declare function discoverBatchInputs(rootDir: string, recursive?: boolean): string[];
interface BatchConvertOptions {
    to: string;
    outDir: string;
    recursive?: boolean;
    relinkDir?: string;
    tcOffset?: string;
    transform?: TransformOptions;
    runLint?: boolean;
}
/** Batch-convert a directory of timelines / CapCut drafts with summary report. */
declare function batchConvertDirectory(inputDir: string, opts: BatchConvertOptions): Promise<BatchConvertReport>;

interface RelinkResult {
    ir: TimelineIR;
    relinkedCount: number;
    unresolvedPaths: string[];
    mappings: Array<{
        from: string;
        to: string;
    }>;
}
/** Scan `mediaDir` recursively and relink broken or cross-OS media paths by filename / stem. */
declare function relinkTimelineMedia(ir: TimelineIR, mediaDir: string): RelinkResult;
/**
 * Shift source or timeline timecodes by an offset string (e.g. `"+01:00:00:00"`,
 * `"-00:00:02:00"`, `"+3.5s"`, `"-1.25s"`).
 */
declare function applyTimecodeOffset(ir: TimelineIR, offsetSpec: string, target?: "source" | "timeline"): TimelineIR;

type DiffChangeKind = "added" | "removed" | "modified" | "unchanged";
interface FieldDelta {
    field: "timeline_in" | "timeline_out" | "source_in" | "source_out" | "duration" | "speed" | "track" | "volume_db" | "opacity" | "enabled" | "crop" | "keyframes" | "audio_fade" | "text";
    before: string | number | boolean;
    after: string | number | boolean;
    deltaMs?: number;
    summary: string;
}
interface ClipDiffEntry {
    kind: DiffChangeKind;
    domain: "video" | "audio" | "subtitle";
    clipName: string;
    trackBefore?: string;
    trackAfter?: string;
    trackKindBefore?: TrackKind;
    trackKindAfter?: TrackKind;
    timelineInBeforeSec?: number;
    timelineOutBeforeSec?: number;
    timelineInAfterSec?: number;
    timelineOutAfterSec?: number;
    timecodeBefore?: string;
    timecodeAfter?: string;
    textBefore?: string;
    textAfter?: string;
    deltas: FieldDelta[];
}
interface MarkerDiffEntry {
    kind: "added" | "removed";
    name: string;
    note: string;
    timeSec: number;
    timecode: string;
    color: string;
}
interface TimelineDiffResult {
    oldSummary: {
        name: string;
        format: string;
        fps: number;
        resolution: string;
        durationSec: number;
        clipCount: number;
        trackCount: number;
    };
    newSummary: {
        name: string;
        format: string;
        fps: number;
        resolution: string;
        durationSec: number;
        clipCount: number;
        trackCount: number;
    };
    durationDeltaSec: number;
    stats: {
        added: number;
        removed: number;
        modified: number;
        unchanged: number;
        subtitleChanges: number;
        markerChanges: number;
    };
    changes: ClipDiffEntry[];
    markerChanges: MarkerDiffEntry[];
    /** Embedded normalized snapshots for visual HTML multi-track rendering. */
    tracksBefore: Array<{
        name: string;
        kind: TrackKind;
        clips: Array<{
            id: string;
            name: string;
            startSec: number;
            endSec: number;
            speed: number;
            text?: string;
            status: DiffChangeKind;
        }>;
    }>;
    tracksAfter: Array<{
        name: string;
        kind: TrackKind;
        clips: Array<{
            id: string;
            name: string;
            startSec: number;
            endSec: number;
            speed: number;
            text?: string;
            status: DiffChangeKind;
        }>;
    }>;
}
/** Compute a semantic, cross-format diff between `oldIr` and `newIr`. */
declare function diffTimelines(oldIr: TimelineIR, newIr: TimelineIR): TimelineDiffResult;
/** Render a crisp ANSI-colored git-style terminal diff report. */
declare function formatDiffTerminal(diff: TimelineDiffResult, useColor?: boolean): string;
/**
 * Generate a self-contained, zero-CDN interactive visual HTML Timeline Diff view.
 * Styled in the 2026 Cinema Grading Suite aesthetic (Graphite #09090B + Light Alabaster #F7F6F2 toggle).
 */
declare function renderDiffHtml(diff: TimelineDiffResult): string;

interface ScannedDraft {
    name: string;
    app: "CapCut" | "Jianying" | "Custom";
    folderPath: string;
    contentPath: string;
    status: "ready" | "encrypted_with_fallback" | "encrypted";
    fallbackPath?: string;
    durationSec?: number;
    fps?: number;
    trackCount?: number;
    modifiedAt: string;
}
declare function getDefaultCapCutDraftRoots(): Array<{
    app: "CapCut" | "Jianying";
    path: string;
}>;
/** Scan local CapCut / Jianying draft directories (or an explicit root directory). */
declare function scanLocalDrafts(customRoot?: string): {
    searchedRoots: string[];
    drafts: ScannedDraft[];
};

declare class EncryptedCapCutDraftError extends Error {
    readonly code = "CAPCUT_DRAFT_ENCRYPTED";
    readonly guidance: string[];
    constructor(filePath?: string);
}
interface CapCutDraftBundle {
    draftContent: Record<string, unknown>;
    draftMetaInfo: Record<string, unknown>;
}
/** Detect whether raw `draft_content.json` bytes/text look encrypted rather than plaintext JSON. */
declare function isEncryptedCapCutContent(raw: string | Buffer): boolean;
/** Parse a CapCut / Jianying `draft_content.json` string or object into canonical `TimelineIR`. */
declare function parseCapCutDraft(rawContent: string | Record<string, unknown>, opts?: {
    metaInfo?: string | Record<string, unknown>;
    name?: string;
    fallbackName?: string;
    filePath?: string;
}): TimelineIR;
/**
 * Serialize canonical `TimelineIR` into a complete, importable CapCut / Jianying 5.9-compatible
 * plaintext draft bundle (`draft_content.json` + `draft_meta_info.json`).
 */
declare function serializeCapCutDraft(ir: TimelineIR, opts?: {
    idGen?: () => string;
}): CapCutDraftBundle;

type FormatAlias = TimelineFormat | "jianying" | "premiere" | "resolve" | "fcp" | "fcp7" | "shot-manifest";
/** Resolve user-friendly format aliases into canonical `TimelineFormat`. */
declare function normalizeFormat(input: string): TimelineFormat;
/** Infer a target `TimelineFormat` from an output file path extension (returns undefined if ambiguous). */
declare function inferFormatFromOutputPath(outPath?: string): TimelineFormat | undefined;
/** Detect timeline format from raw content and optional file path. */
declare function detectFormat(content: string, filePath?: string): TimelineFormat;
/** Parse raw timeline text into canonical `TimelineIR`. */
declare function parseTimelineString(content: string, opts?: {
    format?: FormatAlias;
    filePath?: string;
    metaInfo?: string;
    name?: string;
    fallbackName?: string;
    fps?: FrameRate;
}): TimelineIR;
/** Read and parse a timeline file OR CapCut/Jianying draft directory from disk. */
declare function readTimelineFile(inputPath: string, opts?: {
    format?: FormatAlias;
    fps?: FrameRate;
    name?: string;
}): {
    ir: TimelineIR;
    resolvedFilePath: string;
};
interface SerializedOutput {
    format: TimelineFormat;
    /** Primary serialized file content (for CapCut, this is `draft_content.json`). */
    content: string;
    /** Optional CapCut bundle containing both `draft_content.json` and `draft_meta_info.json`. */
    capcutBundle?: CapCutDraftBundle;
    /** Suggested default file extension. */
    defaultExtension: string;
}
/** Serialize canonical `TimelineIR` to any supported target format. */
declare function serializeTimeline(ir: TimelineIR, targetFormat: FormatAlias, opts?: {
    sourceTool?: string;
}): SerializedOutput;
interface ConvertOptions {
    to: FormatAlias;
    injectDowngradeMarkers?: boolean;
    relinkDir?: string;
    tcOffset?: string;
    tcOffsetTarget?: "source" | "timeline";
    checkMediaExists?: boolean;
    sourceTool?: string;
}
interface ConvertResult {
    ir: TimelineIR;
    report: FidelityReport;
    output: SerializedOutput;
    relink?: RelinkResult;
}
/** End-to-end pure conversion: optional relink → optional TC offset → Fidelity audit → downgrade markers → serialize. */
declare function convertTimeline(sourceIr: TimelineIR, opts: ConvertOptions): ConvertResult;
/** Write serialized timeline output to disk (creates a full CapCut draft folder when target is `capcut` without `.json` suffix). */
declare function writeSerializedOutput(output: SerializedOutput, outPath: string): Promise<string[]>;

/** Parse FCPXML (v1.8–v1.11) into canonical `TimelineIR`. */
declare function parseFcpxml(xmlSource: string, opts?: {
    name?: string;
}): TimelineIR;
/** Serialize canonical `TimelineIR` into DaVinci Resolve & Final Cut Pro FCPXML v1.10. */
declare function serializeFcpxml(ir: TimelineIR): string;

/** Parse Adobe Premiere Pro / FCP7 `<xmeml>` XML into canonical `TimelineIR`. */
declare function parseXmeml(xmlSource: string, opts?: {
    name?: string;
}): TimelineIR;
/** Serialize canonical `TimelineIR` into Adobe Premiere Pro / FCP7 `<xmeml version="4">`. */
declare function serializeXmeml(ir: TimelineIR): string;

/** Parse OpenTimelineIO (`.otio` JSON) into canonical `TimelineIR`. */
declare function parseOtio(rawInput: string | Record<string, unknown>, opts?: {
    name?: string;
}): TimelineIR;
/** Serialize canonical `TimelineIR` into standard OpenTimelineIO `.otio` JSON. */
declare function serializeOtio(ir: TimelineIR): string;

/** Parse CMX 3600 `.edl` text into canonical `TimelineIR`. */
declare function parseEdl(edlText: string, opts?: {
    fps?: FrameRate;
    name?: string;
}): TimelineIR;
/** Serialize canonical `TimelineIR` into CMX 3600 `.edl` text. */
declare function serializeEdl(ir: TimelineIR): string;

type ShotManifestTrackKind = "video" | "audio" | "subtitle" | "overlay";
interface ShotManifestTrack {
    id: string;
    kind: ShotManifestTrackKind;
    name?: string;
    label?: string;
    role?: string;
    uri?: string;
    volume?: number;
    muted?: boolean;
    language?: string;
    metadata?: Record<string, unknown>;
}
interface ShotManifestSubtitle {
    start_s: number;
    end_s: number;
    text: string;
    speaker?: string;
    language?: string;
}
interface ShotManifestShot {
    id: string;
    title: string;
    source_uri: string;
    source_in_s: number;
    source_out_s: number;
    timeline_in_s: number;
    timeline_out_s: number;
    speed: number;
    transition_in: string | null;
    transition_out: string | null;
    prompt: string | null;
    hook: string | null;
    score: number | null;
    subtitles: ShotManifestSubtitle[];
}
interface UnifiedShotManifest {
    schema_version: "1.0";
    source_tool: string;
    generated_at?: string;
    created_at?: string;
    project_id?: string;
    title?: string;
    fps: number;
    aspect_ratio: string;
    tracks: ShotManifestTrack[];
    shots: ShotManifestShot[];
    metadata?: Record<string, unknown>;
}
/** Parse a `shot-manifest.json` v1.0 string or object into canonical `TimelineIR`. */
declare function parseShotManifest(rawInput: string | Record<string, unknown>, opts?: {
    name?: string;
}): TimelineIR;
/**
 * Serialize canonical `TimelineIR` into `shot-manifest.json` v1.0.
 *
 * Uses `source_tool: "hotclip"` (or incoming `clipforge`/`hotclip`/`dramake`) when
 * `compat` is `"clipforge"` or omitted for maximum cross-repo compatibility across
 * `xixihhhh/hotclip`, `xixihhhh/clipforge`, and `xixihhhh/ai-short-drama-skill`.
 */
declare function serializeShotManifest(ir: TimelineIR, opts?: {
    sourceTool?: string;
}): string;

/**
 * SRT, WebVTT, and Advanced SubStation Alpha (ASS) bidirectional subtitle adapter.
 *
 * - Parses `.srt`, `.vtt`, and `.ass` (with basic styles: Fontsize, PrimaryColour, Bold, Speaker)
 *   into a canonical `TimelineIR` subtitle track.
 * - Extracts subtitles from ANY `TimelineIR` (CapCut, FCPXML, Premiere, OTIO, manifest)
 *   into crisp `.srt`, `.vtt`, or `.ass`.
 * - Injects / replaces subtitle tracks onto any existing `TimelineIR` (`cutbridge inject-subs`).
 */

type SubtitleFormat = "srt" | "vtt" | "ass";
interface SubtitleCue {
    index: number;
    startSec: number;
    endSec: number;
    text: string;
    speaker?: string;
}
/** Detect subtitle format (`srt` | `vtt` | `ass`) from content and optional file path. */
declare function detectSubtitleFormat(content: string, filePath?: string): SubtitleFormat;
/** Parse SRT text into subtitle clips. */
declare function parseSrtClips(content: string): TimelineClip[];
/** Parse WebVTT text into subtitle clips (strips WEBVTT header, NOTE blocks, and `<v Speaker>` tags). */
declare function parseVttClips(content: string): TimelineClip[];
/** Parse Advanced SubStation Alpha (`.ass`) text into subtitle clips with basic style preservation. */
declare function parseAssClips(content: string): TimelineClip[];
declare function parseSubtitles(content: string, format: SubtitleFormat, opts?: {
    name?: string;
    fps?: FrameRate;
}): TimelineIR;
/** Serialize subtitle clips from any TimelineIR into `.srt` format. */
declare function serializeSrt(ir: TimelineIR): string;
/** Serialize subtitle clips from any TimelineIR into `.vtt` format. */
declare function serializeVtt(ir: TimelineIR): string;
/** Serialize subtitle clips from any TimelineIR into Advanced SubStation Alpha (`.ass`) with styles. */
declare function serializeAss(ir: TimelineIR): string;
/** Inject or replace the subtitle track inside an existing TimelineIR (supports SRT, VTT, and ASS). */
declare function injectSubtitles(ir: TimelineIR, subtitleContent: string, format?: SubtitleFormat, mode?: "replace" | "append"): TimelineIR;

/**
 * DaVinci Resolve Marker CSV Export & Import (`cutbridge markers`).
 *
 * Implements RFC-4180 CSV serialization/parsing compatible with DaVinci Resolve's
 * Edit Index / Timeline Markers CSV (`#,Record In,Record Out,Color,Name,Notes`)
 * as well as simplified `Timecode,Duration,Color,Name,Notes` marker spreadsheets.
 */

/** Export timeline markers into DaVinci Resolve compatible Marker CSV. */
declare function serializeMarkersCsv(ir: TimelineIR): string;
/** Parse DaVinci Resolve Marker CSV into `TimelineMarker[]`. */
declare function parseMarkersCsv(csvContent: string, fps: FrameRate): TimelineMarker[];
/** Import DaVinci Resolve Marker CSV into a cloned `TimelineIR`. */
declare function importMarkersCsv(ir: TimelineIR, csvContent: string, mode?: "merge" | "replace"): TimelineIR;

declare const MCP_PROTOCOL_VERSION = "2024-11-05";
declare const MCP_SERVER_VERSION = "0.3.0";
interface JsonRpcRequest {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
}
interface JsonRpcResponse {
    jsonrpc: "2.0";
    id: string | number | null;
    result?: unknown;
    error?: {
        code: number;
        message: string;
    };
}
interface McpToolDefinition {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
}
declare const CUTBRIDGE_MCP_TOOLS: McpToolDefinition[];
declare function executeCutBridgeTool(name: string, args: Record<string, unknown>): Promise<string>;
/** Pure MCP JSON-RPC 2.0 request dispatcher (returns null for notifications). */
declare function handleMcpMessage(msg: JsonRpcRequest, executor?: (name: string, args: Record<string, unknown>) => Promise<string>): Promise<JsonRpcResponse | null>;

interface UiServerOptions {
    port?: number;
    host?: string;
    preloadPath?: string;
}
interface RunningUiServer {
    url: string;
    port: number;
    close: () => Promise<void>;
}
/** Start the local CutBridge Cinema Grading Suite Timeline Studio HTTP server. */
declare function startUiServer(opts?: UiServerOptions): Promise<RunningUiServer>;

export { ALL_FORMATS, type AudioFade, type AuditOptions, type BatchConvertOptions, type BatchConvertReport, type BatchItemReport, CUTBRIDGE_MCP_TOOLS, type CapCutDraftBundle, type ClipCrop, type ClipDiffEntry, type ClipKeyframe, type ClipKeyframes, type ClipTransform, type ClipTransition, type ConcatOptions, type ConcatResult, type ConformDriftDiagnostics, type ConformOptions, type ConformResult, type ConvertOptions, type ConvertResult, type DiffChangeKind, EncryptedCapCutDraftError, FPS_PRESETS, type FidelityItem, type FidelityLevel, type FidelityReport, type FieldDelta, type FormatAlias, type FrameRate, type JsonRpcRequest, type JsonRpcResponse, type KeyframeChannel, type KeyframeInterpolation, type LintIssue, type LintOptions, type LintReport, type LintRuleId, type LintSeverity, MCP_PROTOCOL_VERSION, MCP_SERVER_VERSION, type MarkerColor, type MarkerDiffEntry, type McpToolDefinition, type MediaAsset, type ProprietaryEffect, type RationalTime, type ReframeMode, type RelinkResult, type RippleOptions, type RippleResult, type RippleSpanningMode, type RippleStats, type RunningUiServer, type ScannedDraft, type SerializedOutput, type ShotManifestShot, type ShotManifestSubtitle, type ShotManifestTrack, type ShotManifestTrackKind, type SpeedPoint, type SubtitleCue, type SubtitleFormat, type TextStyle, type TimelineClip, type TimelineDiffResult, type TimelineFormat, type TimelineIR, type TimelineMarker, type TimelineTrack, type TrackKind, type TransformOptions, type TransformResult, type UiServerOptions, type UnifiedShotManifest, type XmlElement, addRational, applyDowngradeMarkers, applyTimecodeOffset, auditConversionFidelity, batchConvertDirectory, childText, clipSourceDuration, clipTimelineDuration, cloneTimelineIR, compareRational, computeAspectRatio, computeTimelineDuration, concatTimelines, conformTimeline, convertTimeline, countClipKeyframes, dbToGain, decodeXmlEntities, detectFormat, detectSubtitleFormat, diffTimelines, dimensionsFromAspectRatio, discoverBatchInputs, el, ensureTimelineReelNames, escapeXmlAttr, escapeXmlText, executeCutBridgeTool, findChild, findChildren, flattenTrackClips, formatAssTime, formatConformTerminal, formatDiffTerminal, formatFcpxmlFrameDuration, formatFcpxmlTime, formatLintTerminal, formatRippleTerminal, formatSubtitleTime, formatTimecode, frameDuration, frameRateFromFcpxmlDuration, frameRateFromNumber, frameRateToNumber, fromFrames, fromMicroseconds, fromSeconds, gainToDb, gcdBig, getDefaultCapCutDraftRoots, getSubtitleClips, handleMcpMessage, hasAudioFade, hasClipKeyframes, importMarkersCsv, inferFormatFromOutputPath, injectSubtitles, isEncryptedCapCutContent, isNonIdentityCrop, isNonIdentityTransform, isNtscFrameRate, lintTimeline, maxClipEnd, maxRational, minRational, mulRationalByRatio, normalizeFormat, normalizeTimelineIR, parseAssClips, parseAssTime, parseCapCutDraft, parseEdl, parseFcpxml, parseFcpxmlTime, parseFrameRateString, parseMarkersCsv, parseOtio, parseShotManifest, parseSrtClips, parseSubtitleTime, parseSubtitles, parseTimecode, parseTimelineString, parseVttClips, parseXmeml, parseXml, rational, readTimelineFile, relinkTimelineMedia, renderDiffHtml, rippleTimeline, scaleRational, scanLocalDrafts, serializeAss, serializeCapCutDraft, serializeEdl, serializeFcpxml, serializeMarkersCsv, serializeOtio, serializeShotManifest, serializeSrt, serializeTimeline, serializeVtt, serializeXmeml, serializeXml, simplifyRational, snapToFrame, startUiServer, subRational, synthesizeEdlReelName, synthesizeReelName, toFrames, toMicroseconds, toMilliseconds, toSeconds, transformTimeline, writeSerializedOutput, zeroTime };
