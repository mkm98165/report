import React, { useMemo, useState } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip as RechartsTooltip,
    BarChart,
    Bar,
    Cell,
    ComposedChart,
    Line,
    PieChart,
    Pie,
    ScatterChart,
    Scatter,
    Treemap,
    Legend,
} from "recharts";
import {
    TrendingUp,
    Activity,
    X,
    Map as MapIcon,
    Zap,
    AlertTriangle,
    CheckCircle2,
    BarChart2,
    Filter,
    Shuffle,
    Layers,
    ChevronRight,
    ArrowLeft,
    Info,
    ClipboardList,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
    format,
    parseISO,
    addDays,
    differenceInCalendarDays,
    isAfter,
    isBefore,
} from "date-fns";

// -----------------------------
// UTILS
// -----------------------------
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// seeded RNG (deterministic)
function mulberry32(seed: number) {
    return function () {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hashStringToInt(str: string) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function round(n: number, d = 0) {
    const p = Math.pow(10, d);
    return Math.round(n * p) / p;
}

type DropdownValue = "OK" | "NOT_OK" | "NA" | "OTHER";
type Shift = "A" | "B" | "C";
type DefectType = "UC" | "PO" | "OV" | "CTR";

type DemoSeedConfig = {
    dateFrom: string; // YYYY-MM-DD
    dateTo: string;
    workAreaId: string;
    workLineId: string;
    shuffleNonce: number;
};

type QuestionDef = {
    questionKey: string;
    label: string;
    type: "DROPDOWN" | "NUMERIC" | "TEXT";
    numeric?: {
        unit: string;
        min: number;
        max: number;
        typicalMin?: number;
        typicalMax?: number;
        decimals?: number;
    };
    isCritical?: boolean;
    analyticsTags?: string[];
};

type SectionDef = {
    sectionKey: string;
    sectionName: string;
    order: number;
    questions: QuestionDef[];
};

type AnswerRecord = {
    questionKey: string;
    type: "DROPDOWN" | "NUMERIC" | "TEXT";
    dropdownValue?: DropdownValue;
    numericValue?: number;
    unit?: string;
    textValue?: string;
    remark?: string;
    defectType?: DefectType;
};

type ChecksheetRecord = {
    checksheetId: string;
    jobId: string;
    date: string;
    createdAt: string;
    shift: Shift;
    workAreaId: string;
    workLineId: string;
    fixtureNo: number;
    strNo: string;
    welder: { id: string; name: string };
    deo: { id: string; name: string };
    auditor: { id: string; name: string };
    weldQty: number;
    summary: {
        ok: number;
        notOk: number;
        na: number;
        other: number;
        okRate: number;
        defectTypes: Partial<Record<DefectType, number>>;
        topFailSectionKey?: string;
        topFailQuestionKey?: string;
        params: {
            currentA: number;
            voltageV: number;
            gasFlowLpm: number;
            filletGapMm: number;
            buttGapMm: number;
            stitchLenMm: number;
            backingDistMm: number;
        };
    };
    sections: {
        sectionKey: string;
        counts: { ok: number; notOk: number; na: number; other: number };
        answers: AnswerRecord[];
    }[];
};

type OccurrenceRecord = {
    occurrenceId: string;
    checksheetId: string;
    jobId: string;
    date: string;
    shift: Shift;
    workAreaId: string;
    workLineId: string;
    welderId: string;
    welderName: string;
    sectionKey: string;
    sectionName: string;
    questionKey: string;
    questionLabel: string;
    dropdownValue?: DropdownValue;
    numericValue?: number;
    unit?: string;
    defectType?: DefectType;
    remark?: string;
    params: {
        currentA: number;
        voltageV: number;
        gasFlowLpm: number;
    };
};

type DemoData = {
    meta: {
        seed: string;
        generatedAt: string;
        dateFrom: string;
        dateTo: string;
        days: number;
        jobsPerDay: { min: number; max: number };
        workArea: { id: string; name: string };
        workLine: { id: string; name: string; workAreaId: string };
        welders: { id: string; name: string }[];
        sections: SectionDef[];
    };
    checksheets: ChecksheetRecord[];
    occurrences: OccurrenceRecord[];
    aggregates: {
        kpis: {
            totalChecksheets: number;
            okRate: number;
            notOkCount: number;
            naCount: number;
            otherCount: number;
            totalWeldQty: number;
            repeatedNotOkCount: number;
            topFailingSection: { sectionKey: string; sectionName: string; notOk: number } | null;
            avgCurrentA: number;
            avgVoltageV: number;
            avgGasFlowLpm: number;
        };
        trendDaily: {
            date: string;
            totalChecksheets: number;
            notOkCount: number;
            okRate: number;
            weldQty: number;
            anomaly?: boolean;
        }[];
        responseMix: { name: "OK" | "NOT_OK" | "NA" | "OTHER"; value: number }[];
        welders: {
            welderId: string;
            welderName: string;
            totalChecksheets: number;
            totalWeldQty: number;
            notOkCount: number;
            okRate: number;
            repeatedNotOkCount: number;
        }[];
        sections: {
            sectionKey: string;
            sectionName: string;
            ok: number;
            notOk: number;
            na: number;
            other: number;
            okRate: number;
        }[];
        questions: {
            questionKey: string;
            questionLabel: string;
            sectionKey: string;
            sectionName: string;
            notOkCount: number;
            okCount: number;
        }[];
        defectTypes: { defectType: DefectType; count: number }[];
        heatmap: { welderName: string; welderId: string; data: { section: string; sectionKey: string; value: number }[] }[];
        histograms: {
            currentA: { range: string; count: number; min: number; max: number }[];
            voltageV: { range: string; count: number; min: number; max: number }[];
        };
        scatterVoltageVsNotOk: { voltageV: number; notOk: number; welderName: string; checksheetId: string }[];
        hierarchyTreemap: any[];
        shifts: { shift: Shift; total: number; notOk: number; okRate: number }[];
        workerPie: { name: string; value: number; welderId: string }[];
        correlation: { x: string; y: string; value: number }[]; // bonus heatmap source
        repeatOffenders: { welderId: string; welderName: string; questionKey: string; questionLabel: string; repeats: number }[];
    };
};

// -----------------------------
// THEME (Better Glass + Density)
// -----------------------------
const THEME = {
    card:
        "bg-white/90 backdrop-blur-xl border border-slate-200 shadow-xl rounded-2xl hover:shadow-2xl transition-all duration-300",
    cardInner:
        "bg-slate-50 border border-slate-200 rounded-xl",
    textMain: "text-slate-900",
    textMuted: "text-slate-600",
    primary: "#4FC545",
    success: "#3a9e32",
    blue: "#286EF1",
    danger: "#ef4444",
    amber: "#f59e0b",
    violet: "#8b5cf6",
    grayGrid: "#cbd5e1", // Slate 300
    // Brand Palette: Green, Blue, Amber, Rose
    pieColors: ["#4FC545", "#286EF1", "#f59e0b", "#f43f5e"],
};

// Background mesh (no sidebar changes — only page interior)
const PageShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <div className="relative w-full">
            {/* subtle mesh */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />
                <div className="absolute top-32 -right-28 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />
                <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-violet-300/20 blur-3xl" />
            </div>
            <div className="relative">{children}</div>
        </div>
    );
};

// -----------------------------
// 14 SECTIONS + QUESTIONS (Stable mapping)
// -----------------------------
const SECTION_DEFS: SectionDef[] = [
    {
        sectionKey: "S01_PEOPLE",
        sectionName: "People & Job Info",
        order: 1,
        questions: [
            { questionKey: "S01_Q01_WELDER", label: "Welder Name", type: "TEXT", analyticsTags: ["WELDER"] },
            { questionKey: "S01_Q02_FIXTURE_NO", label: "Fixture No", type: "NUMERIC", numeric: { unit: "", min: 1, max: 10, decimals: 0 } },
            { questionKey: "S01_Q03_STR_NO", label: "STR No", type: "TEXT" },
            { questionKey: "S01_Q04_SHIFT", label: "Shift", type: "TEXT" },
            { questionKey: "S01_Q05_REMARKS", label: "Remarks", type: "TEXT" },
        ],
    },
    {
        sectionKey: "S02_WELDING_PARAMS",
        sectionName: "Welding Machine Params",
        order: 2,
        questions: [
            { questionKey: "S02_Q01_CURRENT_A", label: "Current (A)", type: "NUMERIC", numeric: { unit: "A", min: 295, max: 330, typicalMin: 300, typicalMax: 323, decimals: 0 }, analyticsTags: ["PARAM:CURRENT"] },
            { questionKey: "S02_Q02_VOLTAGE_V", label: "Voltage (V)", type: "NUMERIC", numeric: { unit: "V", min: 28, max: 37, typicalMin: 29, typicalMax: 36.9, decimals: 1 }, analyticsTags: ["PARAM:VOLTAGE"] },
            { questionKey: "S02_Q03_GASFLOW_LPM", label: "Gas Flow (LPM)", type: "NUMERIC", numeric: { unit: "LPM", min: 28, max: 30, typicalMin: 28, typicalMax: 30, decimals: 0 }, analyticsTags: ["PARAM:GASFLOW"] },
            { questionKey: "S02_Q04_MACHINE_OK", label: "Machine Setup OK", type: "DROPDOWN", isCritical: true },
        ],
    },
    {
        sectionKey: "S03_ROOT_GAP",
        sectionName: "Root Gap / Weld Prep",
        order: 3,
        questions: [
            { questionKey: "S03_Q01_FILLET_GAP_MM", label: "Fillet Gap (mm)", type: "NUMERIC", numeric: { unit: "mm", min: 0.8, max: 1.2, typicalMin: 0.9, typicalMax: 1.1, decimals: 1 }, analyticsTags: ["PARAM:FILLET_GAP"] },
            { questionKey: "S03_Q02_BUTT_GAP_MM", label: "Butt Weld Gap (mm)", type: "NUMERIC", numeric: { unit: "mm", min: 5, max: 7, typicalMin: 5.2, typicalMax: 6.8, decimals: 1 }, analyticsTags: ["PARAM:BUTT_GAP"] },
            { questionKey: "S03_Q03_PREP_CLEAN_OK", label: "Prep Cleaning OK", type: "DROPDOWN" },
            { questionKey: "S03_Q04_EDGE_PREP_OK", label: "Edge Prep OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S04_FITUP",
        sectionName: "Fit-up / Alignment",
        order: 4,
        questions: [
            { questionKey: "S04_Q01_FITUP_OK", label: "Fit-up OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S04_Q02_MISALIGNMENT_OK", label: "Misalignment OK", type: "DROPDOWN" },
            { questionKey: "S04_Q03_GAP_UNIFORM_OK", label: "Gap Uniform OK", type: "DROPDOWN" },
            { questionKey: "S04_Q04_TACK_WELD_OK", label: "Tack Weld OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S05_STITCH_BACKING",
        sectionName: "Stitch & Backing Strip",
        order: 5,
        questions: [
            { questionKey: "S05_Q01_STITCH_LEN_MM", label: "Stitch Length (mm)", type: "NUMERIC", numeric: { unit: "mm", min: 30, max: 50, typicalMin: 35, typicalMax: 48, decimals: 0 }, analyticsTags: ["PARAM:STITCH"] },
            { questionKey: "S05_Q02_BACKING_DIST_MM", label: "Backing Strip Distance (mm)", type: "NUMERIC", numeric: { unit: "mm", min: 18, max: 20, typicalMin: 18, typicalMax: 20, decimals: 0 }, analyticsTags: ["PARAM:BACKING_DIST"] },
            { questionKey: "S05_Q03_BACKING_OK", label: "Backing OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S05_Q04_ROOT_FACE_OK", label: "Root Face OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S06_CTQ_ROBOT",
        sectionName: "Robot Welding CTQ",
        order: 6,
        questions: [
            { questionKey: "S06_Q01_UC", label: "UC", type: "DROPDOWN", isCritical: true, analyticsTags: ["DEFECT:UC"] },
            { questionKey: "S06_Q02_PO", label: "PO", type: "DROPDOWN", isCritical: true, analyticsTags: ["DEFECT:PO"] },
            { questionKey: "S06_Q03_OV", label: "OV", type: "DROPDOWN", isCritical: true, analyticsTags: ["DEFECT:OV"] },
            { questionKey: "S06_Q04_CTR", label: "CTR", type: "DROPDOWN", isCritical: true, analyticsTags: ["DEFECT:CTR"] },
            { questionKey: "S06_Q05_CTQ_OVERALL_OK", label: "CTQ Overall OK", type: "DROPDOWN", isCritical: true },
        ],
    },
    {
        sectionKey: "S07_VISUAL",
        sectionName: "Visual Inspection",
        order: 7,
        questions: [
            { questionKey: "S07_Q01_PROFILE_OK", label: "Bead/Profile OK", type: "DROPDOWN" },
            { questionKey: "S07_Q02_SPATTER_OK", label: "Spatter OK", type: "DROPDOWN" },
            { questionKey: "S07_Q03_POROSITY_OK", label: "Porosity OK", type: "DROPDOWN" },
            { questionKey: "S07_Q04_UNDERCUT_OK", label: "Undercut OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S07_Q05_SLAG_OK", label: "Slag/Impurity OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S08_REAR_CAST",
        sectionName: "Rear Casting Inspection",
        order: 8,
        questions: [
            { questionKey: "S08_Q01_CRACK_OK", label: "Crack OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S08_Q02_DIM_OK", label: "Dimension OK", type: "DROPDOWN" },
            { questionKey: "S08_Q03_SURFACE_OK", label: "Surface OK", type: "DROPDOWN" },
            { questionKey: "S08_Q04_REAR_CASTING_OK", label: "Rear Casting Overall OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S09_FRONT_CAST",
        sectionName: "Front Casting Inspection",
        order: 9,
        questions: [
            { questionKey: "S09_Q01_CRACK_OK", label: "Crack OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S09_Q02_DIM_OK", label: "Dimension OK", type: "DROPDOWN" },
            { questionKey: "S09_Q03_SURFACE_OK", label: "Surface OK", type: "DROPDOWN" },
            { questionKey: "S09_Q04_FRONT_CASTING_OK", label: "Front Casting Overall OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S10_ASSEMBLY",
        sectionName: "Arm Assembly / Inside Weld",
        order: 10,
        questions: [
            { questionKey: "S10_Q01_INSIDE_WELD_OK", label: "Inside Weld OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S10_Q02_GREASE_HOLE_OK", label: "Grease Hole Location OK", type: "DROPDOWN" },
            { questionKey: "S10_Q03_REINFORCEMENT_OK", label: "Reinforcement OK", type: "DROPDOWN" },
            { questionKey: "S10_Q04_TAP_BLOCK_OK", label: "Tap Block OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S11_GOUGING",
        sectionName: "Gouging & Grinding",
        order: 11,
        questions: [
            { questionKey: "S11_Q01_GOUGING_OK", label: "Gouging OK", type: "DROPDOWN" },
            { questionKey: "S11_Q02_GRINDING_OK", label: "Grinding OK", type: "DROPDOWN" },
            { questionKey: "S11_Q03_VISUAL_AFTER_GRIND_OK", label: "Visual After Grinding OK", type: "DROPDOWN" },
            { questionKey: "S11_Q04_REWORK_REQUIRED", label: "Rework Required", type: "DROPDOWN", isCritical: true },
        ],
    },
    {
        sectionKey: "S12_MANUAL",
        sectionName: "Manual Welding Balance",
        order: 12,
        questions: [
            { questionKey: "S12_Q01_MANUAL_WELD_OK", label: "Manual Weld OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S12_Q02_BEAD_PROFILE_OK", label: "Bead Profile OK", type: "DROPDOWN" },
            { questionKey: "S12_Q03_HEAT_MARK_OK", label: "Heat Mark OK", type: "DROPDOWN" },
        ],
    },
    {
        sectionKey: "S13_NDT",
        sectionName: "NDT (MPT/UT)",
        order: 13,
        questions: [
            { questionKey: "S13_Q01_MPT_OK", label: "MPT OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S13_Q02_UT_OK", label: "UT OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S13_Q03_NDT_REMARKS", label: "NDT Remarks", type: "TEXT" },
        ],
    },
    {
        sectionKey: "S14_SIGNOFF",
        sectionName: "Final Sign-off",
        order: 14,
        questions: [
            { questionKey: "S14_Q01_FINAL_OK", label: "Final OK", type: "DROPDOWN", isCritical: true },
            { questionKey: "S14_Q02_DEO_SIGN", label: "DEO Sign", type: "TEXT" },
            { questionKey: "S14_Q03_AUDITOR_SIGN", label: "Auditor Sign", type: "TEXT" },
            { questionKey: "S14_Q04_FINAL_REMARKS", label: "Final Remarks", type: "TEXT" },
        ],
    },
];

// -----------------------------
// Demo Data Generator (14 days, 3–4 jobs/day)
// ONLY checksheet-derived metrics + realistic ranges.
// -----------------------------
function generateDemoData(cfg: DemoSeedConfig): DemoData {
    const seedStr = `${cfg.dateFrom}|${cfg.dateTo}|${cfg.workAreaId}|${cfg.workLineId}|${cfg.shuffleNonce}`;
    const rng = mulberry32(hashStringToInt(seedStr));

    const welders = [
        "Anvar",
        "Vina",
        "Vishal",
        "Rinu",
        "Raju",
        "Rakesh",
        "Gaurav",
        "Sachin",
        "Deepak",
        "Pravin",
        "Suresh",
        "Amit",
        "Rajesh",
        "Nilesh",
        "Shubham",
        "Ganesh",
        "Kashinath",
        "Sanjay",
    ].map((name, idx) => ({ id: `W${idx + 1}`, name }));

    const deoUsers = ["DEO Omkar", "DEO Umesh", "DEO Kiran", "DEO Priya"].map((n, i) => ({ id: `DEO${i + 1}`, name: n }));
    const auditors = ["Auditor V4", "Auditor QA-1", "Auditor QA-2"].map((n, i) => ({ id: `AUD${i + 1}`, name: n }));

    // choose repeat offenders (2 welders)
    const repeatOffWelderA = welders[Math.floor(rng() * 6)];
    const repeatOffWelderB = welders[6 + Math.floor(rng() * 6)];
    const repeatQuestions = [
        "S07_Q04_UNDERCUT_OK",
        "S13_Q01_MPT_OK",
        "S06_Q01_UC",
        "S11_Q04_REWORK_REQUIRED",
    ];
    const repeatQ1 = repeatQuestions[Math.floor(rng() * repeatQuestions.length)];
    const repeatQ2 = repeatQuestions[Math.floor(rng() * repeatQuestions.length)];

    const workArea = { id: cfg.workAreaId, name: "ARM FAB" };
    const workLine = { id: cfg.workLineId, name: cfg.workLineId === "WL_ARM_L2" ? "ARM-L2" : "ARM-L1", workAreaId: cfg.workAreaId };

    const dateFrom = parseISO(cfg.dateFrom);
    const dateTo = parseISO(cfg.dateTo);
    const days = clamp(differenceInCalendarDays(dateTo, dateFrom) + 1, 1, 60);

    // spike days for anomalies (1–2 days)
    const spikeDayOffsets = new Set<number>();
    spikeDayOffsets.add(Math.floor(rng() * days));
    if (days > 7) spikeDayOffsets.add(Math.floor(rng() * days));

    const checksheets: ChecksheetRecord[] = [];
    const occurrences: OccurrenceRecord[] = [];

    // helpers
    const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];
    const chance = (p: number) => rng() < p;

    function genNumeric(def: QuestionDef["numeric"]) {
        if (!def) return { v: 0, unit: "" };
        const useTypical = def.typicalMin != null && def.typicalMax != null;
        const lo = useTypical ? def.typicalMin! : def.min;
        const hi = useTypical ? def.typicalMax! : def.max;
        // cluster around typical, rare outliers near min/max
        let v = lo + (hi - lo) * rng();
        if (chance(0.05)) v = def.min + (def.max - def.min) * rng(); // rare outlier
        v = clamp(v, def.min, def.max);
        v = round(v, def.decimals ?? 0);
        return { v, unit: def.unit };
    }

    function genDropdown(sectionKey: string, questionKey: string, baseNotOk: number, isSpike: boolean, isCritical: boolean) {
        // baseline: mostly OK
        // make CTQ/Visual/NDT slightly more NOT_OK
        let notOkP = baseNotOk;

        if (sectionKey === "S06_CTQ_ROBOT" || sectionKey === "S07_VISUAL" || sectionKey === "S13_NDT") notOkP += 0.03;
        if (isCritical) notOkP += 0.02;
        if (isSpike) notOkP += 0.07;

        // repeat offender welders fail repeat questions more often
        if (questionKey === repeatQ1 || questionKey === repeatQ2) {
            notOkP += 0.08;
        }

        const naP = 0.03;
        const otherP = 0.01;

        const r = rng();
        if (r < notOkP) return "NOT_OK" as DropdownValue;
        if (r < notOkP + naP) return "NA" as DropdownValue;
        if (r < notOkP + naP + otherP) return "OTHER" as DropdownValue;
        return "OK" as DropdownValue;
    }

    function maybeDefectType(questionKey: string): DefectType | undefined {
        // if question itself is UC/PO/OV/CTR tag, map directly
        if (questionKey.includes("_UC")) return "UC";
        if (questionKey.includes("_PO")) return "PO";
        if (questionKey.includes("_OV")) return "OV";
        if (questionKey.includes("_CTR")) return "CTR";
        // otherwise only sometimes map
        const r = rng();
        if (r < 0.35) return "UC";
        if (r < 0.65) return "PO";
        if (r < 0.85) return "OV";
        return "CTR";
    }

    // generate each day
    for (let d = 0; d < days; d++) {
        const date = format(addDays(dateFrom, d), "yyyy-MM-dd");
        const isSpike = spikeDayOffsets.has(d);

        const jobsToday = 3 + (chance(0.45) ? 1 : 0); // 3–4
        for (let j = 0; j < jobsToday; j++) {
            const jobId = `ARM-${date.replaceAll("-", "")}-${String(j + 1).padStart(3, "0")}`;
            const csId = `CS-${date.replaceAll("-", "")}-${String(j + 1).padStart(3, "0")}`;
            const shift: Shift = pick(["A", "B", "C"]);
            const fixtureNo = 1 + Math.floor(rng() * 5);
            const strNo = `ARM-MPT-${1000 + Math.floor(rng() * 900)}`;

            // assign welder with realistic distribution
            let welder = pick(welders.slice(0, 10)); // frequent welders more used
            if (chance(0.12)) welder = pick(welders); // sometimes any welder
            const deo = pick(deoUsers);
            const auditor = pick(auditors);

            // job-level numeric params
            const currentA = genNumeric(SECTION_DEFS[1].questions[0].numeric).v; // 295-330
            const voltageV = genNumeric(SECTION_DEFS[1].questions[1].numeric).v; // 28-37
            const gasFlow = genNumeric(SECTION_DEFS[1].questions[2].numeric).v; // 28-30
            const filletGap = genNumeric(SECTION_DEFS[2].questions[0].numeric).v; // 0.8-1.2
            const buttGap = genNumeric(SECTION_DEFS[2].questions[1].numeric).v; // 5-7
            const stitchLen = genNumeric(SECTION_DEFS[4].questions[0].numeric).v; // 30-50
            const backingDist = genNumeric(SECTION_DEFS[4].questions[1].numeric).v; // 18-20

            // weld qty
            let weldQty = 18 + Math.floor(rng() * 25); // 18–42
            if (isSpike && chance(0.3)) weldQty = 16 + Math.floor(rng() * 18);

            const sectionRecords: ChecksheetRecord["sections"] = [];

            let ok = 0,
                notOk = 0,
                na = 0,
                other = 0;

            const defectTypesCount: Partial<Record<DefectType, number>> = {};

            // base notOk probability
            let baseNotOk = 0.07;
            // slight correlation: high voltage increases failures a bit
            if (voltageV > 36) baseNotOk += 0.03;

            // repeat offender boost
            const isRepeatWelder = welder.id === repeatOffWelderA.id || welder.id === repeatOffWelderB.id;
            if (isRepeatWelder) baseNotOk += 0.02;

            for (const sec of SECTION_DEFS) {
                const answers: AnswerRecord[] = [];
                let secOk = 0,
                    secNotOk = 0,
                    secNa = 0,
                    secOther = 0;

                for (const q of sec.questions) {
                    if (q.type === "NUMERIC" && q.numeric) {
                        // use job-level params where relevant; otherwise generate in range
                        let numericValue = genNumeric(q.numeric).v;
                        let unit = q.numeric.unit;

                        // plug in actual job-level values for known params (consistency)
                        if (q.questionKey === "S02_Q01_CURRENT_A") numericValue = currentA;
                        if (q.questionKey === "S02_Q02_VOLTAGE_V") numericValue = voltageV;
                        if (q.questionKey === "S02_Q03_GASFLOW_LPM") numericValue = gasFlow;
                        if (q.questionKey === "S03_Q01_FILLET_GAP_MM") numericValue = filletGap;
                        if (q.questionKey === "S03_Q02_BUTT_GAP_MM") numericValue = buttGap;
                        if (q.questionKey === "S05_Q01_STITCH_LEN_MM") numericValue = stitchLen;
                        if (q.questionKey === "S05_Q02_BACKING_DIST_MM") numericValue = backingDist;

                        answers.push({ questionKey: q.questionKey, type: "NUMERIC", numericValue, unit });
                        continue;
                    }

                    if (q.type === "TEXT") {
                        let textValue = "";
                        if (q.questionKey === "S01_Q01_WELDER") textValue = welder.name;
                        else if (q.questionKey === "S01_Q03_STR_NO") textValue = strNo;
                        else if (q.questionKey === "S01_Q04_SHIFT") textValue = shift;
                        else if (q.questionKey === "S13_Q03_NDT_REMARKS") textValue = chance(0.15) ? "Minor indication observed, recheck done." : "";
                        else if (q.questionKey === "S14_Q02_DEO_SIGN") textValue = deo.name;
                        else if (q.questionKey === "S14_Q03_AUDITOR_SIGN") textValue = auditor.name;
                        else if (q.questionKey === "S14_Q04_FINAL_REMARKS") textValue = chance(0.2) ? "OK after touch-up and recheck." : "";
                        else if (q.questionKey === "S01_Q05_REMARKS") textValue = chance(0.12) ? "Minor spatter cleaned." : "";
                        answers.push({ questionKey: q.questionKey, type: "TEXT", textValue });
                        continue;
                    }

                    // dropdown
                    const dv = genDropdown(sec.sectionKey, q.questionKey, baseNotOk, isSpike, !!q.isCritical);

                    // extra repeat offender targeting
                    let finalDv = dv;
                    if (isRepeatWelder && (q.questionKey === repeatQ1 || q.questionKey === repeatQ2) && chance(0.35)) {
                        finalDv = "NOT_OK";
                    }

                    // counts
                    if (finalDv === "OK") secOk++;
                    if (finalDv === "NOT_OK") secNotOk++;
                    if (finalDv === "NA") secNa++;
                    if (finalDv === "OTHER") secOther++;

                    ok += finalDv === "OK" ? 1 : 0;
                    notOk += finalDv === "NOT_OK" ? 1 : 0;
                    na += finalDv === "NA" ? 1 : 0;
                    other += finalDv === "OTHER" ? 1 : 0;

                    // defects + occurrences only for NOT_OK/OTHER
                    let defectType: DefectType | undefined;
                    if (finalDv === "NOT_OK") {
                        defectType = maybeDefectType(q.questionKey);
                        defectTypesCount[defectType] = (defectTypesCount[defectType] || 0) + 1;
                    }

                    const remark =
                        finalDv === "NOT_OK"
                            ? pick(["Need touch-up", "Recheck required", "Parameter variation", "Grinding needed", "MPT indication"])
                            : finalDv === "OTHER"
                                ? "Observation noted"
                                : "";

                    answers.push({ questionKey: q.questionKey, type: "DROPDOWN", dropdownValue: finalDv, defectType, remark });

                    if (finalDv === "NOT_OK" || finalDv === "OTHER") {
                        occurrences.push({
                            occurrenceId: `OC-${csId}-${q.questionKey}`,
                            checksheetId: csId,
                            jobId,
                            date,
                            shift,
                            workAreaId: workArea.id,
                            workLineId: workLine.id,
                            welderId: welder.id,
                            welderName: welder.name,
                            sectionKey: sec.sectionKey,
                            sectionName: sec.sectionName,
                            questionKey: q.questionKey,
                            questionLabel: q.label,
                            dropdownValue: finalDv,
                            defectType,
                            remark,
                            params: { currentA, voltageV, gasFlowLpm: gasFlow },
                        });
                    }
                }

                sectionRecords.push({
                    sectionKey: sec.sectionKey,
                    counts: { ok: secOk, notOk: secNotOk, na: secNa, other: secOther },
                    answers,
                });
            }

            // find top failing section/question
            let topFailSectionKey: string | undefined;
            let maxNotOkInSection = -1;

            let topFailQuestionKey: string | undefined;
            const questionNotOkCount: Record<string, number> = {};

            for (const sec of sectionRecords) {
                if (sec.counts.notOk > maxNotOkInSection) {
                    maxNotOkInSection = sec.counts.notOk;
                    topFailSectionKey = sec.sectionKey;
                }
                for (const ans of sec.answers) {
                    if (ans.type === "DROPDOWN" && ans.dropdownValue === "NOT_OK") {
                        questionNotOkCount[ans.questionKey] = (questionNotOkCount[ans.questionKey] || 0) + 1;
                    }
                }
            }
            let maxQ = -1;
            for (const [qk, c] of Object.entries(questionNotOkCount)) {
                if (c > maxQ) {
                    maxQ = c;
                    topFailQuestionKey = qk;
                }
            }

            const okRateDen = ok + notOk;
            const okRate = okRateDen > 0 ? ok / okRateDen : 1;

            checksheets.push({
                checksheetId: csId,
                jobId,
                date,
                createdAt: new Date().toISOString(),
                shift,
                workAreaId: workArea.id,
                workLineId: workLine.id,
                fixtureNo,
                strNo,
                welder,
                deo,
                auditor,
                weldQty,
                summary: {
                    ok,
                    notOk,
                    na,
                    other,
                    okRate,
                    defectTypes: defectTypesCount,
                    topFailSectionKey,
                    topFailQuestionKey,
                    params: {
                        currentA,
                        voltageV,
                        gasFlowLpm: gasFlow,
                        filletGapMm: filletGap,
                        buttGapMm: buttGap,
                        stitchLenMm: stitchLen,
                        backingDistMm: backingDist,
                    },
                },
                sections: sectionRecords,
            });
        }
    }

    // -----------------------------
    // Aggregations
    // -----------------------------
    const sectionMap = new Map(SECTION_DEFS.map((s) => [s.sectionKey, s.sectionName]));
    const questionLabelMap = new Map<string, { label: string; sectionKey: string; sectionName: string }>();
    for (const s of SECTION_DEFS) {
        for (const q of s.questions) questionLabelMap.set(q.questionKey, { label: q.label, sectionKey: s.sectionKey, sectionName: s.sectionName });
    }

    const totalChecksheets = checksheets.length;

    let totalOk = 0,
        totalNotOk = 0,
        totalNa = 0,
        totalOther = 0,
        totalWeldQty = 0;

    let sumCurrent = 0,
        sumVoltage = 0,
        sumGas = 0;

    for (const cs of checksheets) {
        totalOk += cs.summary.ok;
        totalNotOk += cs.summary.notOk;
        totalNa += cs.summary.na;
        totalOther += cs.summary.other;
        totalWeldQty += cs.weldQty;
        sumCurrent += cs.summary.params.currentA;
        sumVoltage += cs.summary.params.voltageV;
        sumGas += cs.summary.params.gasFlowLpm;
    }

    const okRate = totalOk + totalNotOk > 0 ? totalOk / (totalOk + totalNotOk) : 1;

    // repeated NOT_OK = same welder fails same question multiple times
    const welderQNotOk: Record<string, number> = {};
    for (const oc of occurrences) {
        if (oc.dropdownValue === "NOT_OK") {
            const k = `${oc.welderId}|${oc.questionKey}`;
            welderQNotOk[k] = (welderQNotOk[k] || 0) + 1;
        }
    }
    const repeatOffenders: { welderId: string; welderName: string; questionKey: string; questionLabel: string; repeats: number }[] = [];
    let repeatedNotOkCount = 0;
    for (const [k, c] of Object.entries(welderQNotOk)) {
        if (c >= 3) {
            repeatedNotOkCount += c;
            const [welderId, questionKey] = k.split("|");
            const welderName = welders.find((w) => w.id === welderId)?.name || welderId;
            const qInfo = questionLabelMap.get(questionKey);
            repeatOffenders.push({
                welderId,
                welderName,
                questionKey,
                questionLabel: qInfo?.label || questionKey,
                repeats: c,
            });
        }
    }
    repeatOffenders.sort((a, b) => b.repeats - a.repeats);

    // sections agg
    const secAgg: Record<string, { ok: number; notOk: number; na: number; other: number }> = {};
    for (const s of SECTION_DEFS) secAgg[s.sectionKey] = { ok: 0, notOk: 0, na: 0, other: 0 };

    for (const cs of checksheets) {
        for (const sec of cs.sections) {
            const a = secAgg[sec.sectionKey];
            a.ok += sec.counts.ok;
            a.notOk += sec.counts.notOk;
            a.na += sec.counts.na;
            a.other += sec.counts.other;
        }
    }
    const sections = Object.entries(secAgg).map(([sectionKey, v]) => {
        const den = v.ok + v.notOk;
        return {
            sectionKey,
            sectionName: sectionMap.get(sectionKey) || sectionKey,
            ok: v.ok,
            notOk: v.notOk,
            na: v.na,
            other: v.other,
            okRate: den > 0 ? v.ok / den : 1,
        };
    });
    sections.sort((a, b) => a.sectionName.localeCompare(b.sectionName));

    const topFailingSection = [...sections].sort((a, b) => b.notOk - a.notOk)[0] || null;

    // questions agg (for Pareto)
    const qAgg: Record<string, { notOk: number; ok: number; sectionKey: string; sectionName: string; label: string }> = {};
    for (const s of SECTION_DEFS) {
        for (const q of s.questions) {
            if (q.type !== "DROPDOWN") continue;
            qAgg[q.questionKey] = { notOk: 0, ok: 0, sectionKey: s.sectionKey, sectionName: s.sectionName, label: q.label };
        }
    }
    for (const oc of occurrences) {
        const q = qAgg[oc.questionKey];
        if (!q) continue;
        if (oc.dropdownValue === "NOT_OK") q.notOk++;
    }
    // ok counts from checksheets (approx)
    for (const cs of checksheets) {
        for (const sec of cs.sections) {
            for (const ans of sec.answers) {
                if (ans.type === "DROPDOWN" && ans.dropdownValue === "OK") {
                    const q = qAgg[ans.questionKey];
                    if (q) q.ok++;
                }
            }
        }
    }
    const questions = Object.entries(qAgg)
        .map(([questionKey, v]) => ({
            questionKey,
            questionLabel: v.label,
            sectionKey: v.sectionKey,
            sectionName: v.sectionName,
            notOkCount: v.notOk,
            okCount: v.ok,
        }))
        .sort((a, b) => b.notOkCount - a.notOkCount);

    // defect types
    const defectTypes: Record<DefectType, number> = { UC: 0, PO: 0, OV: 0, CTR: 0 };
    for (const oc of occurrences) {
        if (oc.dropdownValue === "NOT_OK" && oc.defectType) defectTypes[oc.defectType] += 1;
    }
    const defectTypesArr = (Object.keys(defectTypes) as DefectType[]).map((k) => ({ defectType: k, count: defectTypes[k] }));

    // welder agg
    const welderAgg: Record<
        string,
        { welderName: string; totalChecksheets: number; totalWeldQty: number; notOk: number; ok: number; repeated: number }
    > = {};
    for (const w of welders) welderAgg[w.id] = { welderName: w.name, totalChecksheets: 0, totalWeldQty: 0, notOk: 0, ok: 0, repeated: 0 };
    for (const cs of checksheets) {
        const wa = welderAgg[cs.welder.id];
        wa.totalChecksheets++;
        wa.totalWeldQty += cs.weldQty;
        wa.notOk += cs.summary.notOk;
        wa.ok += cs.summary.ok;
    }
    // repeated count per welder
    for (const r of repeatOffenders) {
        welderAgg[r.welderId].repeated += r.repeats;
    }
    const weldersAgg = Object.entries(welderAgg)
        .map(([welderId, v]) => ({
            welderId,
            welderName: v.welderName,
            totalChecksheets: v.totalChecksheets,
            totalWeldQty: v.totalWeldQty,
            notOkCount: v.notOk,
            okRate: v.ok + v.notOk > 0 ? v.ok / (v.ok + v.notOk) : 1,
            repeatedNotOkCount: v.repeated,
        }))
        .sort((a, b) => b.totalWeldQty - a.totalWeldQty);

    // daily trend
    const dailyMap: Record<string, { total: number; notOk: number; ok: number; weldQty: number }> = {};
    for (let i = 0; i < days; i++) {
        const date = format(addDays(dateFrom, i), "yyyy-MM-dd");
        dailyMap[date] = { total: 0, notOk: 0, ok: 0, weldQty: 0 };
    }
    for (const cs of checksheets) {
        const d = dailyMap[cs.date];
        if (!d) continue;
        d.total += 1;
        d.notOk += cs.summary.notOk;
        d.ok += cs.summary.ok;
        d.weldQty += cs.weldQty;
    }
    const trendDaily = Object.entries(dailyMap).map(([date, v]) => ({
        date: format(parseISO(date), "MMM dd"),
        totalChecksheets: v.total,
        notOkCount: v.notOk,
        okRate: v.ok + v.notOk > 0 ? round(v.ok / (v.ok + v.notOk), 3) : 1,
        weldQty: v.weldQty,
        anomaly: spikeDayOffsets.has(differenceInCalendarDays(parseISO(date), dateFrom)),
    }));

    // response mix
    const responseMix = [
        { name: "OK" as const, value: totalOk },
        { name: "NOT_OK" as const, value: totalNotOk },
        { name: "NA" as const, value: totalNa },
        { name: "OTHER" as const, value: totalOther },
    ];

    // heatmap welder x section: value = NOT_OK count in that cell
    const welderSectionNotOk: Record<string, Record<string, number>> = {};
    for (const w of welders) welderSectionNotOk[w.id] = {};
    for (const cs of checksheets) {
        for (const sec of cs.sections) {
            welderSectionNotOk[cs.welder.id][sec.sectionKey] = (welderSectionNotOk[cs.welder.id][sec.sectionKey] || 0) + sec.counts.notOk;
        }
    }
    const heatmap = welders.slice(0, 10).map((w) => ({
        welderName: w.name,
        welderId: w.id,
        data: SECTION_DEFS.map((s) => ({
            section: s.sectionName,
            sectionKey: s.sectionKey,
            value: welderSectionNotOk[w.id][s.sectionKey] || 0,
        })),
    }));

    // histograms (current/voltage)
    function binHistogram(values: number[], min: number, max: number, bins: number, labelUnit = "") {
        const w = (max - min) / bins;
        const arr = Array.from({ length: bins }).map((_, i) => {
            const a = min + i * w;
            const b = a + w;
            return { range: `${Math.round(a)}-${Math.round(b)}`, count: 0, min: a, max: b };
        });
        for (const v of values) {
            const idx = clamp(Math.floor((v - min) / w), 0, bins - 1);
            arr[idx].count++;
        }
        return arr;
    }

    const currents = checksheets.map((c) => c.summary.params.currentA);
    const voltages = checksheets.map((c) => c.summary.params.voltageV);

    const histCurrent = binHistogram(currents, 295, 330, 7);
    const histVoltage = binHistogram(voltages, 28, 37, 9);

    // scatter voltage vs NOT_OK per checksheet
    const scatterVoltageVsNotOk = checksheets.map((cs) => ({
        voltageV: cs.summary.params.voltageV,
        notOk: cs.summary.notOk,
        welderName: cs.welder.name,
        checksheetId: cs.checksheetId,
    }));

    // hierarchy treemap: Section -> Question by NOT_OK contribution
    const hierarchyTreemap = [
        {
            name: "ARM FAB",
            children: SECTION_DEFS.map((sec) => {
                const children = sec.questions
                    .filter((q) => q.type === "DROPDOWN")
                    .map((q) => {
                        const count = qAgg[q.questionKey]?.notOk ?? 0;
                        return { name: q.label, questionKey: q.questionKey, sectionKey: sec.sectionKey, size: Math.max(1, count) };
                    })
                    .sort((a, b) => b.size - a.size)
                    .slice(0, 6);
                const secNotOk = secAgg[sec.sectionKey]?.notOk ?? 0;
                return { name: sec.sectionName, sectionKey: sec.sectionKey, size: Math.max(1, secNotOk), children };
            }),
        },
    ];

    // shifts
    const shiftMap: Record<Shift, { total: number; ok: number; notOk: number }> = { A: { total: 0, ok: 0, notOk: 0 }, B: { total: 0, ok: 0, notOk: 0 }, C: { total: 0, ok: 0, notOk: 0 } };
    for (const cs of checksheets) {
        shiftMap[cs.shift].total++;
        shiftMap[cs.shift].ok += cs.summary.ok;
        shiftMap[cs.shift].notOk += cs.summary.notOk;
    }
    const shifts = (Object.keys(shiftMap) as Shift[]).map((s) => ({
        shift: s,
        total: shiftMap[s].total,
        notOk: shiftMap[s].notOk,
        okRate: shiftMap[s].ok + shiftMap[s].notOk > 0 ? shiftMap[s].ok / (shiftMap[s].ok + shiftMap[s].notOk) : 1,
    }));

    // worker pie (share by weld qty)
    const workerPie = weldersAgg.slice(0, 8).map((w) => ({ name: w.welderName, value: w.totalWeldQty, welderId: w.welderId }));

    // correlation demo matrix: (param vs section notOk rate) – synthetic but consistent and bounded
    const correlation: { x: string; y: string; value: number }[] = [];
    const params = ["Voltage", "Current", "GasFlow", "ButtGap", "FilletGap"];
    const sectionNames = SECTION_DEFS.slice(4, 11).map((s) => s.sectionName); // mid sections
    for (const p of params) {
        for (const s of sectionNames) {
            // stable-ish pseudo score from hash
            const v = (hashStringToInt(`${seedStr}|${p}|${s}`) % 100) / 100;
            // keep subtle correlation range
            correlation.push({ x: p, y: s, value: round(0.15 + 0.7 * v, 2) }); // 0.15..0.85
        }
    }

    return {
        meta: {
            seed: seedStr,
            generatedAt: new Date().toISOString(),
            dateFrom: cfg.dateFrom,
            dateTo: cfg.dateTo,
            days,
            jobsPerDay: { min: 3, max: 4 },
            workArea,
            workLine,
            welders,
            sections: SECTION_DEFS,
        },
        checksheets,
        occurrences,
        aggregates: {
            kpis: {
                totalChecksheets,
                okRate,
                notOkCount: totalNotOk,
                naCount: totalNa,
                otherCount: totalOther,
                totalWeldQty,
                repeatedNotOkCount,
                topFailingSection: topFailingSection
                    ? { sectionKey: topFailingSection.sectionKey, sectionName: topFailingSection.sectionName, notOk: topFailingSection.notOk }
                    : null,
                avgCurrentA: round(sumCurrent / totalChecksheets, 0),
                avgVoltageV: round(sumVoltage / totalChecksheets, 1),
                avgGasFlowLpm: round(sumGas / totalChecksheets, 0),
            },
            trendDaily,
            responseMix,
            welders: weldersAgg,
            sections,
            questions,
            defectTypes: defectTypesArr,
            heatmap,
            histograms: { currentA: histCurrent, voltageV: histVoltage },
            scatterVoltageVsNotOk,
            hierarchyTreemap,
            shifts,
            workerPie,
            correlation,
            repeatOffenders,
        },
    };
}

// -----------------------------
// UI atoms
// -----------------------------
const Badge = ({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "red" | "blue" | "amber" | "violet" }) => {
    const tones: Record<string, string> = {
        slate: "bg-slate-200 text-slate-900",
        green: "bg-emerald-200 text-emerald-900",
        red: "bg-red-200 text-red-900",
        blue: "bg-blue-200 text-blue-900",
        amber: "bg-amber-200 text-amber-900",
        violet: "bg-violet-200 text-violet-900",
    };
    return <span className={cn("px-2 py-1 rounded-lg text-xs font-semibold", tones[tone])}>{children}</span>;
};

const Card = ({ title, subtitle, right, children, className = "" }: any) => (
    <div className={cn("p-5", THEME.card, className)}>
        <div className="flex items-start justify-between gap-3 mb-4">
            <div>
                <div className={cn("font-bold text-[15px] flex items-center gap-2", THEME.textMain)}>
                    {title}
                    {subtitle ? <span className={cn("font-medium text-xs", THEME.textMuted)}>{subtitle}</span> : null}
                </div>
            </div>
            {right}
        </div>
        {children}
    </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-xl">
                <p className={cn("font-bold mb-2 text-sm text-slate-900")}>{label}</p>
                {payload.map((entry: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className={cn("capitalize text-slate-600")}>{entry.name}:</span>
                        <span className={cn("font-mono font-semibold text-slate-900")}>{entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

// KPI tile
const KPITile = ({ title, value, hint, icon: Icon, tone, onClick }: any) => {
    const toneMap: Record<string, { bg: string; icon: string }> = {
        green: { bg: "bg-emerald-500/10", icon: "text-emerald-600 dark:text-emerald-300" },
        red: { bg: "bg-red-500/10", icon: "text-red-600 dark:text-red-300" },
        blue: { bg: "bg-blue-500/10", icon: "text-blue-600 dark:text-blue-300" },
        amber: { bg: "bg-amber-500/10", icon: "text-amber-600 dark:text-amber-300" },
        violet: { bg: "bg-violet-500/10", icon: "text-violet-600 dark:text-violet-300" },
        slate: { bg: "bg-slate-500/10", icon: "text-slate-700 dark:text-slate-200" },
    };

    return (
        <div onClick={onClick} className={cn("cursor-pointer group p-5 relative overflow-hidden", THEME.card)}>
            <div className="flex justify-between items-start">
                <div>
                    <div className={cn("text-xs font-semibold uppercase tracking-wider", THEME.textMuted)}>{title}</div>
                    <div className={cn("text-3xl font-extrabold mt-2", THEME.textMain)}>{value}</div>
                    {hint ? <div className={cn("text-xs mt-2", THEME.textMuted)}>{hint}</div> : null}
                </div>
                <div className={cn("p-3 rounded-xl", toneMap[tone].bg)}>
                    <Icon size={20} className={toneMap[tone].icon} />
                </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/40 dark:from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};

// Heatmap grid (welder x section)
const HeatmapGrid = ({ rows, onCellClick }: { rows: DemoData["aggregates"]["heatmap"]; onCellClick: (welderId: string, sectionKey: string) => void }) => {
    if (!rows?.length) return null;
    const cols = rows[0].data;

    return (
        <div className="w-full h-full overflow-x-auto">
            <div className="min-w-[880px]">
                <div className="flex">
                    <div className="w-32 shrink-0" />
                    {cols.map((c, i) => (
                        <div key={i} className={cn("flex-1 text-center text-xs font-semibold pb-2", THEME.textMuted)}>
                            {c.section.split(" ").slice(0, 2).join(" ")}
                        </div>
                    ))}
                </div>

                {rows.map((r, i) => (
                    <div key={i} className="flex items-center mb-2">
                        <div className={cn("w-32 shrink-0 text-sm font-semibold pr-2 text-right", THEME.textMain)}>{r.welderName}</div>
                        {r.data.map((cell, j) => {
                            const v = cell.value;
                            const cls =
                                v === 0 ? "bg-emerald-50 hover:bg-emerald-100" : v < 3 ? "bg-amber-100 hover:bg-amber-200" : "bg-red-100 hover:bg-red-200";
                            const t = v === 0 ? "0" : String(v);
                            return (
                                <div
                                    key={j}
                                    onClick={() => onCellClick(r.welderId, cell.sectionKey)}
                                    className={cn(
                                        "flex-1 h-10 mx-1 rounded-xl cursor-pointer transition-all hover:scale-[1.02] hover:shadow-sm relative",
                                        cls
                                    )}
                                    title={`${r.welderName} • ${cell.section} • NOT_OK: ${v}`}
                                >
                                    <div className={cn("w-full h-full flex items-center justify-center font-bold text-xs", v === 0 ? "text-emerald-700" : v < 3 ? "text-amber-700" : "text-red-700")}>
                                        {t}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

// -----------------------------
// Drilldown Drawer (2 levels)
// -----------------------------
type DrillClickContext =
    | { clickType: "KPI"; kpiKey: string; label: string }
    | { clickType: "WELDER"; welderId: string; label: string }
    | { clickType: "SECTION"; sectionKey: string; label: string }
    | { clickType: "QUESTION"; questionKey: string; label: string }
    | { clickType: "DAY"; dateLabel: string; isoDate: string; label: string }
    | { clickType: "DEFECT_TYPE"; defectType: DefectType; label: string }
    | { clickType: "PARAM_BIN"; paramKey: "currentA" | "voltageV"; range: [number, number]; label: string }
    | { clickType: "PARAM_POINT"; checksheetId: string; label: string }
    | { clickType: "HEAT_CELL"; welderId: string; sectionKey: string; label: string }
    | { clickType: "SHIFT"; shift: Shift; label: string };

type DrillState =
    | null
    | {
        level: 1 | 2;
        breadcrumb: string[];
        ctx: DrillClickContext;
        // L2 specifics
        l2?: { view: "OCCURRENCES" | "SNAPSHOT" | "JOB_LIST"; filters: Partial<{ welderId: string; sectionKey: string; questionKey: string; defectType: DefectType; isoDate: string }>; checksheetId?: string };
    };

function Drawer({
    open,
    onClose,
    title,
    breadcrumb,
    children,
    onBack,
    canBack,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    breadcrumb: string[];
    children: React.ReactNode;
    onBack?: () => void;
    canBack?: boolean;
}) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-[200]">
            <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-sm" onClick={onClose} />
            <div className="absolute right-0 top-0 h-full w-full max-w-[720px] bg-white/95 backdrop-blur-2xl border-l border-slate-200 shadow-2xl">
                <div className="p-5 border-b border-slate-200 flex items-start justify-between">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            {canBack ? (
                                <button onClick={onBack} className="p-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/10">
                                    <ArrowLeft size={18} />
                                </button>
                            ) : null}
                            <div>
                                <div className={cn("text-sm font-semibold", THEME.textMuted)}>
                                    {breadcrumb.map((b, i) => (
                                        <span key={i} className="inline-flex items-center">
                                            {b}
                                            {i < breadcrumb.length - 1 ? <ChevronRight className="mx-1 opacity-60" size={14} /> : null}
                                        </span>
                                    ))}
                                </div>
                                <div className={cn("text-xl font-extrabold mt-1", THEME.textMain)}>{title}</div>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/10">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5 overflow-auto h-[calc(100%-76px)]">{children}</div>
            </div>
        </div>
    );
}

// -----------------------------
// Snapshot Viewer (L2)
// -----------------------------
function SnapshotViewer({ cs, sectionsDef }: { cs: ChecksheetRecord; sectionsDef: SectionDef[] }) {
    const secMap = new Map(sectionsDef.map((s) => [s.sectionKey, s.sectionName]));
    return (
        <div className="space-y-4">
            <div className={cn("p-4", THEME.cardInner)}>
                <div className="flex flex-wrap items-center gap-2 justify-between">
                    <div>
                        <div className={cn("text-sm font-bold", THEME.textMain)}>{cs.jobId}</div>
                        <div className={cn("text-xs", THEME.textMuted)}>
                            {cs.date} • Shift {cs.shift} • {cs.workLineId} • Fixture {cs.fixtureNo} • STR {cs.strNo}
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Badge tone="green">Welder: {cs.welder.name}</Badge>
                        <Badge tone="blue">DEO: {cs.deo.name}</Badge>
                        <Badge tone="violet">Auditor: {cs.auditor.name}</Badge>
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className={cn("p-3", THEME.cardInner)}>
                        <div className={cn("text-xs", THEME.textMuted)}>Current</div>
                        <div className={cn("text-lg font-extrabold", THEME.textMain)}>{cs.summary.params.currentA} A</div>
                    </div>
                    <div className={cn("p-3", THEME.cardInner)}>
                        <div className={cn("text-xs", THEME.textMuted)}>Voltage</div>
                        <div className={cn("text-lg font-extrabold", THEME.textMain)}>{cs.summary.params.voltageV} V</div>
                    </div>
                    <div className={cn("p-3", THEME.cardInner)}>
                        <div className={cn("text-xs", THEME.textMuted)}>Gas Flow</div>
                        <div className={cn("text-lg font-extrabold", THEME.textMain)}>{cs.summary.params.gasFlowLpm} LPM</div>
                    </div>
                    <div className={cn("p-3", THEME.cardInner)}>
                        <div className={cn("text-xs", THEME.textMuted)}>Weld Qty</div>
                        <div className={cn("text-lg font-extrabold", THEME.textMain)}>{cs.weldQty}</div>
                    </div>
                </div>
            </div>

            <div className={cn("p-4", THEME.cardInner)}>
                <div className={cn("font-bold mb-3", THEME.textMain)}>Sections (14)</div>
                <div className="space-y-3">
                    {cs.sections.map((sec) => {
                        const name = secMap.get(sec.sectionKey) || sec.sectionKey;
                        return (
                            <details key={sec.sectionKey} className={cn("p-3 rounded-xl border border-slate-200 bg-slate-50")}>
                                <summary className="cursor-pointer flex items-center justify-between">
                                    <div className={cn("font-semibold", THEME.textMain)}>{name}</div>
                                    <div className="flex gap-2">
                                        <Badge tone="green">OK {sec.counts.ok}</Badge>
                                        <Badge tone="red">NOT_OK {sec.counts.notOk}</Badge>
                                        <Badge tone="blue">NA {sec.counts.na}</Badge>
                                        <Badge tone="amber">OTHER {sec.counts.other}</Badge>
                                    </div>
                                </summary>

                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {sec.answers.map((a) => {
                                        let val = "";
                                        let tone: any = "slate";
                                        if (a.type === "DROPDOWN") {
                                            val = a.dropdownValue || "";
                                            tone = a.dropdownValue === "OK" ? "green" : a.dropdownValue === "NOT_OK" ? "red" : a.dropdownValue === "NA" ? "blue" : "amber";
                                        } else if (a.type === "NUMERIC") {
                                            val = `${a.numericValue ?? ""} ${a.unit ?? ""}`;
                                            tone = "violet";
                                        } else {
                                            val = a.textValue || "-";
                                            tone = "slate";
                                        }
                                        return (
                                            <div key={a.questionKey} className={cn("p-2 rounded-lg border border-slate-200 bg-white")}>
                                                <div className={cn("text-xs font-semibold", THEME.textMuted)}>{a.questionKey}</div>
                                                <div className="mt-1 flex items-center justify-between gap-2">
                                                    <div className={cn("text-sm font-semibold", THEME.textMain)}>{val}</div>
                                                    <Badge tone={tone}>{a.type === "DROPDOWN" ? (a.dropdownValue === "NOT_OK" ? `NOT_OK${a.defectType ? ` • ${a.defectType}` : ""}` : a.dropdownValue) : a.type}</Badge>
                                                </div>
                                                {a.remark ? <div className={cn("text-xs mt-1", THEME.textMuted)}>Remark: {a.remark}</div> : null}
                                            </div>
                                        );
                                    })}
                                </div>
                            </details>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

// -----------------------------
// MAIN COMPONENT
// -----------------------------
export default function DashboardContent() {
    // Demo filters (simple UI, deterministic)
    const [preset, setPreset] = useState<"14d" | "7d">("14d");
    const [dateFrom, setDateFrom] = useState(() => format(addDays(new Date(), -13), "yyyy-MM-dd"));
    const [dateTo, setDateTo] = useState(() => format(new Date(), "yyyy-MM-dd"));
    const [workLineId, setWorkLineId] = useState<"WL_ARM_L1" | "WL_ARM_L2">("WL_ARM_L1");
    const [shuffleNonce, setShuffleNonce] = useState(1);

    // drilldown state
    const [drill, setDrill] = useState<DrillState>(null);

    // apply preset
    const applyPreset = (p: "14d" | "7d") => {
        setPreset(p);
        const days = p === "14d" ? 14 : 7;
        setDateFrom(format(addDays(new Date(), -(days - 1)), "yyyy-MM-dd"));
        setDateTo(format(new Date(), "yyyy-MM-dd"));
    };

    const data = useMemo(() => {
        return generateDemoData({
            dateFrom,
            dateTo,
            workAreaId: "WA_ARM",
            workLineId,
            shuffleNonce,
        });
    }, [dateFrom, dateTo, workLineId, shuffleNonce]);

    // helpers for L2 open
    const openL2Occurrences = (breadcrumb: string[], ctx: DrillClickContext, filters: DrillState["l2"]["filters"]) => {
        setDrill({
            level: 2,
            breadcrumb,
            ctx,
            l2: { view: "OCCURRENCES", filters },
        });
    };

    const openL2Snapshot = (breadcrumb: string[], ctx: DrillClickContext, checksheetId: string) => {
        setDrill({
            level: 2,
            breadcrumb,
            ctx,
            l2: { view: "SNAPSHOT", filters: {}, checksheetId },
        });
    };

    // CLICK ROUTER: main page chart click -> Level 1 drawer
    const openL1 = (ctx: DrillClickContext, breadcrumb: string[]) => {
        setDrill({ level: 1, breadcrumb, ctx });
    };

    // L1 content render
    const renderL1 = () => {
        if (!drill || drill.level !== 1) return null;

        const ctx = drill.ctx;
        const agg = data.aggregates;

        // common small helpers
        const sectionByKey = (k: string) => agg.sections.find((s) => s.sectionKey === k);
        const welderById = (id: string) => agg.welders.find((w) => w.welderId === id);
        const topQuestionsForSection = (sectionKey: string) => agg.questions.filter((q) => q.sectionKey === sectionKey).slice(0, 8);
        const topQuestionsForWelder = (welderId: string) => {
            // compute from occurrences filtered
            const occ = data.occurrences.filter((o) => o.welderId === welderId && o.dropdownValue === "NOT_OK");
            const map: Record<string, number> = {};
            for (const o of occ) map[o.questionKey] = (map[o.questionKey] || 0) + 1;
            const rows = Object.entries(map)
                .map(([qk, c]) => ({ qk, c, label: oLabel(qk) }))
                .sort((a, b) => b.c - a.c)
                .slice(0, 8);
            return rows;
        };
        const oLabel = (qk: string) => {
            const def = SECTION_DEFS.flatMap((s) => s.questions).find((q) => q.questionKey === qk);
            return def?.label || qk;
        };

        // L1 views per clickType
        if (ctx.clickType === "KPI") {
            const k = ctx.kpiKey;
            const title = `KPI • ${ctx.label}`;
            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-bold", THEME.textMain)}>{title}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Click a day point to open job list → then snapshot.
                        </div>
                    </div>

                    <Card
                        title="14-day Trend"
                        subtitle="(click a day to drill)"
                        right={<Badge tone="slate">Anomalies flagged</Badge>}
                    >
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={agg.trendDaily}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p) return;
                                        // derive isoDate by matching label
                                        const iso = data.meta.dateFrom
                                            ? (() => {
                                                // find by label
                                                const match = data.aggregates.trendDaily.find((d) => d.date === p.date);
                                                if (!match) return "";
                                                // reconstruct iso using dateFrom offset
                                                // simpler: search checksheets with matching date label
                                                const cs = data.checksheets.find((c) => format(parseISO(c.date), "MMM dd") === p.date);
                                                return cs?.date || "";
                                            })()
                                            : "";
                                        if (!iso) return;

                                        openL2Occurrences(
                                            ["CheckDash", `KPI: ${ctx.label}`, `Day: ${p.date}`],
                                            { clickType: "DAY", dateLabel: p.date, isoDate: iso, label: `Day ${p.date}` },
                                            { isoDate: iso }
                                        );
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="notOkCount" name="NOT_OK" stroke={THEME.danger} strokeWidth={3} fill={THEME.danger} fillOpacity={0.12} />
                                    <Area type="monotone" dataKey="totalChecksheets" name="Checksheets" stroke={THEME.primary} strokeWidth={2} fill={THEME.primary} fillOpacity={0.08} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "WELDER") {
            const w = welderById(ctx.welderId);
            if (!w) return null;

            const secHot = data.occurrences
                .filter((o) => o.welderId === w.welderId && o.dropdownValue === "NOT_OK")
                .reduce((acc: Record<string, number>, o) => {
                    acc[o.sectionKey] = (acc[o.sectionKey] || 0) + 1;
                    return acc;
                }, {});

            const secRows = Object.entries(secHot)
                .map(([k, c]) => ({ sectionKey: k, sectionName: SECTION_DEFS.find((s) => s.sectionKey === k)?.sectionName || k, notOk: c }))
                .sort((a, b) => b.notOk - a.notOk)
                .slice(0, 8);

            const topQ = topQuestionsForWelder(ctx.welderId);

            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>{w.welderName}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Workload + quality + section hotspots. Click a section row to go Level 2.
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="green">OK Rate: {Math.round(w.okRate * 100)}%</Badge>
                            <Badge tone="red">NOT_OK: {w.notOkCount}</Badge>
                            <Badge tone="blue">Checksheets: {w.totalChecksheets}</Badge>
                            <Badge tone="violet">Weld Qty: {w.totalWeldQty}</Badge>
                            <Badge tone="amber">Repeated NOT_OK: {w.repeatedNotOkCount}</Badge>
                        </div>
                    </div>

                    <Card title="Section Hotspots (NOT_OK)" subtitle="click a section → occurrences">
                        <div className="space-y-2">
                            {secRows.length === 0 ? (
                                <div className={cn("text-sm", THEME.textMuted)}>No NOT_OK occurrences for this welder.</div>
                            ) : (
                                secRows.map((r) => (
                                    <button
                                        key={r.sectionKey}
                                        onClick={() =>
                                            openL2Occurrences(
                                                ["CheckDash", `Welder: ${w.welderName}`, `Section: ${r.sectionName}`],
                                                { clickType: "HEAT_CELL", welderId: w.welderId, sectionKey: r.sectionKey, label: `${w.welderName} • ${r.sectionName}` },
                                                { welderId: w.welderId, sectionKey: r.sectionKey }
                                            )
                                        }
                                        className={cn("w-full flex items-center justify-between p-3 rounded-xl", THEME.cardInner, "hover:scale-[1.01] transition")}
                                    >
                                        <div className={cn("font-semibold", THEME.textMain)}>{r.sectionName}</div>
                                        <Badge tone="red">{r.notOk} NOT_OK</Badge>
                                    </button>
                                ))
                            )}
                        </div>
                    </Card>

                    <Card title="Top failing questions" subtitle="click question → occurrences">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {topQ.map((x) => (
                                <button
                                    key={x.qk}
                                    onClick={() =>
                                        openL2Occurrences(
                                            ["CheckDash", `Welder: ${w.welderName}`, `Question: ${x.label}`],
                                            { clickType: "QUESTION", questionKey: x.qk, label: x.label },
                                            { welderId: w.welderId, questionKey: x.qk }
                                        )
                                    }
                                    className={cn("p-3 rounded-xl text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div className={cn("text-sm font-semibold", THEME.textMain)}>{x.label}</div>
                                    <div className={cn("text-xs mt-1", THEME.textMuted)}>{x.c} occurrences</div>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "SECTION") {
            const s = sectionByKey(ctx.sectionKey);
            if (!s) return null;
            const topQ = topQuestionsForSection(ctx.sectionKey);
            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>{s.sectionName}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Section compliance + top questions. Click question for Level 2.
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="green">OK {s.ok}</Badge>
                            <Badge tone="red">NOT_OK {s.notOk}</Badge>
                            <Badge tone="blue">NA {s.na}</Badge>
                            <Badge tone="amber">OTHER {s.other}</Badge>
                            <Badge tone="slate">OK Rate {Math.round(s.okRate * 100)}%</Badge>
                        </div>
                    </div>

                    <Card title="Response Mix (Section)" subtitle="OK / NOT_OK / NA / OTHER">
                        <div className="h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: "OK", value: s.ok },
                                            { name: "NOT_OK", value: s.notOk },
                                            { name: "NA", value: s.na },
                                            { name: "OTHER", value: s.other },
                                        ]}
                                        dataKey="value"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={2}
                                        onClick={(e: any) => {
                                            if (!e?.name) return;
                                            // L2 occurrences by section + slice
                                            if (e.name === "NOT_OK") {
                                                openL2Occurrences(
                                                    ["CheckDash", `Section: ${s.sectionName}`, `State: NOT_OK`],
                                                    { clickType: "SECTION", sectionKey: s.sectionKey, label: s.sectionName },
                                                    { sectionKey: s.sectionKey }
                                                );
                                            }
                                        }}
                                    >
                                        {THEME.pieColors.map((c, i) => (
                                            <Cell key={i} fill={c} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className={cn("text-xs mt-2", THEME.textMuted)}>Click NOT_OK slice to open occurrences.</div>
                    </Card>

                    <Card title="Top failing questions (Pareto start)" subtitle="click question → occurrences">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {topQ.map((q) => (
                                <button
                                    key={q.questionKey}
                                    onClick={() =>
                                        openL2Occurrences(
                                            ["CheckDash", `Section: ${s.sectionName}`, `Question: ${q.questionLabel}`],
                                            { clickType: "QUESTION", questionKey: q.questionKey, label: q.questionLabel },
                                            { sectionKey: s.sectionKey, questionKey: q.questionKey }
                                        )
                                    }
                                    className={cn("p-3 rounded-xl text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div className={cn("text-sm font-semibold", THEME.textMain)}>{q.questionLabel}</div>
                                    <div className={cn("text-xs mt-1", THEME.textMuted)}>NOT_OK: {q.notOkCount}</div>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "QUESTION") {
            const q = agg.questions.find((x) => x.questionKey === ctx.questionKey);
            if (!q) return null;
            const contribWelders = data.occurrences
                .filter((o) => o.questionKey === q.questionKey && o.dropdownValue === "NOT_OK")
                .reduce((acc: Record<string, number>, o) => {
                    acc[o.welderName] = (acc[o.welderName] || 0) + 1;
                    return acc;
                }, {});
            const rows = Object.entries(contribWelders)
                .map(([name, c]) => ({ name, count: c }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10);

            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>{q.questionLabel}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Question analysis. Click “View occurrences” to open Level 2.
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="red">NOT_OK: {q.notOkCount}</Badge>
                            <Badge tone="green">OK: {q.okCount}</Badge>
                            <Badge tone="slate">Section: {q.sectionName}</Badge>
                        </div>
                    </div>

                    <Card title="Top contributing welders" subtitle="who creates most NOT_OK here">
                        <div className="space-y-2">
                            {rows.map((r) => (
                                <div key={r.name} className={cn("p-3 rounded-xl flex items-center justify-between", THEME.cardInner)}>
                                    <div className={cn("font-semibold", THEME.textMain)}>{r.name}</div>
                                    <Badge tone="red">{r.count}</Badge>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 flex justify-end">
                            <button
                                onClick={() =>
                                    openL2Occurrences(
                                        ["CheckDash", `Question: ${q.questionLabel}`, `Occurrences`],
                                        { clickType: "QUESTION", questionKey: q.questionKey, label: q.questionLabel },
                                        { questionKey: q.questionKey }
                                    )
                                }
                                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700"
                            >
                                View occurrences
                            </button>
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "DEFECT_TYPE") {
            const dt = ctx.defectType;
            const occ = data.occurrences.filter((o) => o.defectType === dt && o.dropdownValue === "NOT_OK");
            const sectionCounts: Record<string, number> = {};
            for (const o of occ) sectionCounts[o.sectionName] = (sectionCounts[o.sectionName] || 0) + 1;
            const top = Object.entries(sectionCounts)
                .map(([name, c]) => ({ name, count: c }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8);

            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>{dt} Defect View</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Sections most impacted by {dt}. Click a row to see occurrences.
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="red">Total {dt}: {occ.length}</Badge>
                        </div>
                    </div>

                    <Card title="Most impacted sections" subtitle="click section → occurrences">
                        <div className="space-y-2">
                            {top.map((r) => (
                                <button
                                    key={r.name}
                                    onClick={() =>
                                        openL2Occurrences(
                                            ["CheckDash", `Defect: ${dt}`, `Section: ${r.name}`],
                                            { clickType: "DEFECT_TYPE", defectType: dt, label: `Defect ${dt}` },
                                            { defectType: dt }
                                        )
                                    }
                                    className={cn("w-full p-3 rounded-xl flex items-center justify-between text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div className={cn("font-semibold", THEME.textMain)}>{r.name}</div>
                                    <Badge tone="red">{r.count}</Badge>
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Card title="Open occurrences" subtitle="(all sections)">
                        <button
                            onClick={() =>
                                openL2Occurrences(
                                    ["CheckDash", `Defect: ${dt}`, `Occurrences`],
                                    { clickType: "DEFECT_TYPE", defectType: dt, label: `Defect ${dt}` },
                                    { defectType: dt }
                                )
                            }
                            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700"
                        >
                            View all occurrences
                        </button>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "PARAM_BIN") {
            const { paramKey, range } = ctx;
            const [min, max] = range;
            const csInRange = data.checksheets.filter((c) => {
                const v = paramKey === "currentA" ? c.summary.params.currentA : c.summary.params.voltageV;
                return v >= min && v < max;
            });
            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>{ctx.label}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Click a job row to open snapshot (Level 2).
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="blue">Checksheets: {csInRange.length}</Badge>
                            <Badge tone="red">Avg NOT_OK: {round(csInRange.reduce((s, c) => s + c.summary.notOk, 0) / Math.max(1, csInRange.length), 1)}</Badge>
                        </div>
                    </div>

                    <Card title="Job list (range)" subtitle="click a row → snapshot">
                        <div className="space-y-2">
                            {csInRange.slice(0, 12).map((c) => (
                                <button
                                    key={c.checksheetId}
                                    onClick={() => openL2Snapshot(["CheckDash", ctx.label, `Job: ${c.jobId}`], { clickType: "PARAM_POINT", checksheetId: c.checksheetId, label: c.jobId }, c.checksheetId)}
                                    className={cn("w-full p-3 rounded-xl flex items-center justify-between text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div>
                                        <div className={cn("font-semibold", THEME.textMain)}>{c.jobId}</div>
                                        <div className={cn("text-xs", THEME.textMuted)}>
                                            {c.date} • Welder {c.welder.name} • NOT_OK {c.summary.notOk}
                                        </div>
                                    </div>
                                    <Badge tone="violet">{paramKey === "currentA" ? `${c.summary.params.currentA}A` : `${c.summary.params.voltageV}V`}</Badge>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "HEAT_CELL") {
            const { welderId, sectionKey } = ctx;
            const w = welderById(welderId);
            const s = sectionByKey(sectionKey);
            if (!w || !s) return null;

            const topQ = agg.questions.filter((q) => q.sectionKey === sectionKey).slice(0, 10);
            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>
                            {w.welderName} • {s.sectionName}
                        </div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>
                            Heatmap drilldown. Click a question → occurrences (Level 2).
                        </div>
                    </div>

                    <Card title="Top failing questions in this section" subtitle="click question → occurrences">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {topQ.map((q) => (
                                <button
                                    key={q.questionKey}
                                    onClick={() =>
                                        openL2Occurrences(
                                            ["CheckDash", `Welder: ${w.welderName}`, `Section: ${s.sectionName}`, `Question: ${q.questionLabel}`],
                                            { clickType: "QUESTION", questionKey: q.questionKey, label: q.questionLabel },
                                            { welderId: w.welderId, sectionKey: s.sectionKey, questionKey: q.questionKey }
                                        )
                                    }
                                    className={cn("p-3 rounded-xl text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div className={cn("text-sm font-semibold", THEME.textMain)}>{q.questionLabel}</div>
                                    <div className={cn("text-xs mt-1", THEME.textMuted)}>NOT_OK: {q.notOkCount}</div>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            );
        }

        if (ctx.clickType === "SHIFT") {
            const sh = ctx.shift;
            const cs = data.checksheets.filter((c) => c.shift === sh);
            return (
                <div className="space-y-4">
                    <div className={cn("p-4", THEME.cardInner)}>
                        <div className={cn("font-extrabold text-lg", THEME.textMain)}>Shift {sh}</div>
                        <div className={cn("text-sm mt-1", THEME.textMuted)}>Click a job row to open snapshot.</div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="blue">Checksheets: {cs.length}</Badge>
                            <Badge tone="red">Total NOT_OK: {cs.reduce((s, c) => s + c.summary.notOk, 0)}</Badge>
                        </div>
                    </div>

                    <Card title="Recent jobs (Shift)" subtitle="click → snapshot">
                        <div className="space-y-2">
                            {cs.slice(0, 14).map((c) => (
                                <button
                                    key={c.checksheetId}
                                    onClick={() => openL2Snapshot(["CheckDash", `Shift ${sh}`, `Job: ${c.jobId}`], { clickType: "PARAM_POINT", checksheetId: c.checksheetId, label: c.jobId }, c.checksheetId)}
                                    className={cn("w-full p-3 rounded-xl flex items-center justify-between text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div>
                                        <div className={cn("font-semibold", THEME.textMain)}>{c.jobId}</div>
                                        <div className={cn("text-xs", THEME.textMuted)}>
                                            {c.date} • Welder {c.welder.name} • NOT_OK {c.summary.notOk}
                                        </div>
                                    </div>
                                    <Badge tone="violet">{c.summary.params.voltageV}V</Badge>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            );
        }

        // fallback
        return (
            <div className={cn("p-4", THEME.cardInner)}>
                <div className={cn("font-bold", THEME.textMain)}>No drilldown renderer for this click type yet.</div>
                <pre className="mt-3 text-xs">{JSON.stringify(ctx, null, 2)}</pre>
            </div>
        );
    };

    // L2 renderer
    const renderL2 = () => {
        if (!drill || drill.level !== 2 || !drill.l2) return null;
        const l2 = drill.l2;

        if (l2.view === "SNAPSHOT" && l2.checksheetId) {
            const cs = data.checksheets.find((c) => c.checksheetId === l2.checksheetId);
            if (!cs) return <div className={cn("p-4", THEME.cardInner)}>Snapshot not found.</div>;
            return <SnapshotViewer cs={cs} sectionsDef={SECTION_DEFS} />;
        }

        // occurrences list
        let rows = data.occurrences.slice();
        if (l2.filters.welderId) rows = rows.filter((r) => r.welderId === l2.filters.welderId);
        if (l2.filters.sectionKey) rows = rows.filter((r) => r.sectionKey === l2.filters.sectionKey);
        if (l2.filters.questionKey) rows = rows.filter((r) => r.questionKey === l2.filters.questionKey);
        if (l2.filters.defectType) rows = rows.filter((r) => r.defectType === l2.filters.defectType);
        if (l2.filters.isoDate) rows = rows.filter((r) => r.date === l2.filters.isoDate);

        // show latest first
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));

        return (
            <div className="space-y-3">
                <div className={cn("p-4", THEME.cardInner)}>
                    <div className={cn("font-bold", THEME.textMain)}>Occurrences</div>
                    <div className={cn("text-xs mt-1", THEME.textMuted)}>
                        Click a row → Snapshot viewer.
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <Badge tone="red">Rows: {rows.length}</Badge>
                        {l2.filters.welderId ? <Badge tone="blue">Welder filter</Badge> : null}
                        {l2.filters.sectionKey ? <Badge tone="slate">Section filter</Badge> : null}
                        {l2.filters.questionKey ? <Badge tone="violet">Question filter</Badge> : null}
                        {l2.filters.defectType ? <Badge tone="amber">Defect {l2.filters.defectType}</Badge> : null}
                        {l2.filters.isoDate ? <Badge tone="slate">Day {l2.filters.isoDate}</Badge> : null}
                    </div>
                </div>

                <div className={cn("p-4", THEME.cardInner)}>
                    <div className="overflow-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left">
                                <tr className="text-xs text-slate-500 dark:text-white/60">
                                    <th className="py-2 pr-3">Date</th>
                                    <th className="py-2 pr-3">Job</th>
                                    <th className="py-2 pr-3">Welder</th>
                                    <th className="py-2 pr-3">Section</th>
                                    <th className="py-2 pr-3">Question</th>
                                    <th className="py-2 pr-3">Defect</th>
                                    <th className="py-2 pr-3">Params</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.slice(0, 60).map((r) => (
                                    <tr
                                        key={r.occurrenceId}
                                        className="border-t border-slate-200/70 dark:border-white/10 hover:bg-white/50 dark:hover:bg-white/5 cursor-pointer"
                                        onClick={() => openL2Snapshot([...drill.breadcrumb, `Snapshot: ${r.jobId}`], { clickType: "PARAM_POINT", checksheetId: r.checksheetId, label: r.jobId }, r.checksheetId)}
                                    >
                                        <td className="py-2 pr-3">{r.date}</td>
                                        <td className="py-2 pr-3 font-semibold">{r.jobId}</td>
                                        <td className="py-2 pr-3">{r.welderName}</td>
                                        <td className="py-2 pr-3">{r.sectionName}</td>
                                        <td className="py-2 pr-3">{r.questionLabel}</td>
                                        <td className="py-2 pr-3">
                                            {r.defectType ? <Badge tone="red">{r.defectType}</Badge> : <Badge tone="slate">—</Badge>}
                                        </td>
                                        <td className="py-2 pr-3 font-mono text-xs">
                                            {r.params.currentA}A • {r.params.voltageV}V • {r.params.gasFlowLpm}LPM
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className={cn("text-xs mt-2", THEME.textMuted)}>Showing first 60 rows for demo.</div>
                </div>
            </div>
        );
    };

    // drawer titles + breadcrumbs
    const drawerTitle = drill?.level === 2 ? "Deep Dive" : "Details";
    const crumb = drill?.breadcrumb ?? ["CheckDash"];

    // back behavior
    const handleBack = () => {
        if (!drill) return;
        if (drill.level === 2) {
            // return to L1 with same ctx
            setDrill({ level: 1, ctx: drill.ctx, breadcrumb: drill.breadcrumb.slice(0, 2) });
        }
    };

    // -----------------------------------------
    // Main page widgets click handlers
    // -----------------------------------------
    const agg = data.aggregates;

    // helper: parse label->iso date by searching checksheets
    const isoByLabel = (label: string) => {
        const cs = data.checksheets.find((c) => format(parseISO(c.date), "MMM dd") === label);
        return cs?.date || "";
    };

    return (
        <PageShell>
            <div className="w-full space-y-6">
                {/* HEADER + FILTER BAR */}
                <div className={cn("p-5", THEME.card)}>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <div className={cn("text-2xl font-extrabold", THEME.textMain)}>CheckDash</div>
                            <div className={cn("text-sm mt-1", THEME.textMuted)}>
                                Checksheet Intelligence • Demo Mode • {data.meta.days} days • {data.meta.jobsPerDay.min}-{data.meta.jobsPerDay.max} jobs/day
                            </div>
                            <div className={cn("text-xs mt-1", THEME.textMuted)}>Seed: {data.meta.seed}</div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => applyPreset("7d")}
                                className={cn("px-3 py-2 rounded-xl text-sm font-semibold border", preset === "7d" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60 border-slate-200")}
                            >
                                Last 7 Days
                            </button>
                            <button
                                onClick={() => applyPreset("14d")}
                                className={cn("px-3 py-2 rounded-xl text-sm font-semibold border", preset === "14d" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60 border-slate-200")}
                            >
                                Last 14 Days
                            </button>

                            <div className={cn("px-3 py-2 rounded-xl border bg-white/60 border-slate-200 text-sm", THEME.textMain)}>
                                {dateFrom} → {dateTo}
                            </div>

                            <div className={cn("px-3 py-2 rounded-xl border bg-white/60 border-slate-200 text-sm", THEME.textMain)}>
                                Line:
                                <select
                                    value={workLineId}
                                    onChange={(e) => setWorkLineId(e.target.value as any)}
                                    className="ml-2 bg-transparent outline-none"
                                >
                                    <option value="WL_ARM_L1">ARM-L1</option>
                                    <option value="WL_ARM_L2">ARM-L2</option>
                                </select>
                            </div>

                            <button
                                onClick={() => setShuffleNonce((n) => n + 1)}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/60 border border-slate-200 font-semibold text-sm hover:scale-[1.02] transition"
                                title="Shuffle demo data (still realistic)"
                            >
                                <Shuffle size={16} />
                                Shuffle
                            </button>
                        </div>
                    </div>
                </div>

                {/* KPI STRIP (checksheet only) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                    <KPITile
                        title="OK Rate"
                        value={`${Math.round(agg.kpis.okRate * 100)}%`}
                        hint="OK / (OK+NOT_OK)"
                        icon={CheckCircle2}
                        tone="green"
                        onClick={() => openL1({ clickType: "KPI", kpiKey: "okRate", label: "OK Rate" }, ["CheckDash", "KPI: OK Rate"])}
                    />
                    <KPITile
                        title="NOT_OK"
                        value={`${agg.kpis.notOkCount}`}
                        hint="All sections + questions"
                        icon={AlertTriangle}
                        tone="red"
                        onClick={() => openL1({ clickType: "KPI", kpiKey: "notOk", label: "NOT_OK Count" }, ["CheckDash", "KPI: NOT_OK Count"])}
                    />
                    <KPITile
                        title="Total Checksheets"
                        value={`${agg.kpis.totalChecksheets}`}
                        hint={`${data.meta.days} days window`}
                        icon={ClipboardList}
                        tone="blue"
                        onClick={() => openL1({ clickType: "KPI", kpiKey: "checksheets", label: "Total Checksheets" }, ["CheckDash", "KPI: Total Checksheets"])}
                    />
                    <KPITile
                        title="Total Weld Qty"
                        value={`${agg.kpis.totalWeldQty}`}
                        hint="Sum across jobs"
                        icon={Zap}
                        tone="amber"
                        onClick={() => openL1({ clickType: "KPI", kpiKey: "weldQty", label: "Total Weld Qty" }, ["CheckDash", "KPI: Total Weld Qty"])}
                    />
                </div>

                {/* Row: Response Mix Donut + Defect Type Pie + Shift Breakdown */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card title="Response Mix" subtitle="OK / NOT_OK / NA / OTHER" right={<Badge tone="slate">click slice → details</Badge>}>
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={agg.responseMix.map((x) => ({ ...x, name: x.name.replace("_", " ") }))}
                                        dataKey="value"
                                        innerRadius={60}
                                        outerRadius={92}
                                        paddingAngle={2}
                                        onClick={(e: any) => {
                                            const name = (e?.name || "").toString().replace(" ", "_");
                                            if (name === "NOT_OK") openL1({ clickType: "KPI", kpiKey: "notOk", label: "NOT_OK Count" }, ["CheckDash", "Response Mix", "Slice: NOT_OK"]);
                                            if (name === "OK") openL1({ clickType: "KPI", kpiKey: "okRate", label: "OK Rate" }, ["CheckDash", "Response Mix", "Slice: OK"]);
                                        }}
                                    >
                                        {THEME.pieColors.map((c, i) => (
                                            <Cell key={i} fill={c} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="CTQ Defect Types" subtitle="UC / PO / OV / CTR" right={<Badge tone="amber">click → drill</Badge>}>
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={agg.defectTypes}
                                        dataKey="count"
                                        nameKey="defectType"
                                        innerRadius={60}
                                        outerRadius={92}
                                        paddingAngle={2}
                                        onClick={(e: any) => {
                                            const dt = e?.defectType as DefectType;
                                            if (!dt) return;
                                            openL1({ clickType: "DEFECT_TYPE", defectType: dt, label: dt }, ["CheckDash", "Defect Type", dt]);
                                        }}
                                    >
                                        <Cell fill={THEME.danger} />
                                        <Cell fill={THEME.amber} />
                                        <Cell fill={THEME.blue} />
                                        <Cell fill={THEME.violet} />
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Shift Breakdown" subtitle="A / B / C (checksheet only)" right={<Badge tone="blue">click bar</Badge>}>
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={agg.shifts.map((s) => ({ shift: `Shift ${s.shift}`, total: s.total, notOk: s.notOk, okRate: Math.round(s.okRate * 100) }))}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p) return;
                                        const shift = (p.shift as string).split(" ")[1] as Shift;
                                        openL1({ clickType: "SHIFT", shift, label: `Shift ${shift}` }, ["CheckDash", `Shift ${shift}`]);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="shift" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Bar dataKey="total" name="Checksheets" fill={THEME.blue} radius={[8, 8, 0, 0]} />
                                    <Bar dataKey="notOk" name="NOT_OK" fill={THEME.danger} radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Row: Trend + Voltage Histogram */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card
                        className="xl:col-span-2"
                        title="NOT_OK Trend"
                        subtitle="with anomaly markers (click day → occurrences)"
                        right={<Badge tone="slate">2 weeks</Badge>}
                    >
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={agg.trendDaily}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p) return;
                                        const iso = isoByLabel(p.date);
                                        if (!iso) return;
                                        openL2Occurrences(["CheckDash", "Trend", `Day: ${p.date}`], { clickType: "DAY", dateLabel: p.date, isoDate: iso, label: `Day ${p.date}` }, { isoDate: iso });
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="notOkCount" name="NOT_OK" stroke={THEME.danger} strokeWidth={3} fill={THEME.danger} fillOpacity={0.12} />
                                    <Area type="monotone" dataKey="weldQty" name="Weld Qty" stroke={THEME.primary} strokeWidth={2} fill={THEME.primary} fillOpacity={0.08} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                        <div className={cn("text-xs mt-2", THEME.textMuted)}>
                            Tip: click any day on the chart → occurrences list (L2) → snapshot.
                        </div>
                    </Card>

                    <Card title="Voltage Distribution" subtitle="Histogram (click bin → job list)" right={<Badge tone="violet">28–37V</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={agg.histograms.voltageV}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p) return;
                                        const min = p.min as number;
                                        const max = p.max as number;
                                        openL1({ clickType: "PARAM_BIN", paramKey: "voltageV", range: [min, max], label: `Voltage ${Math.round(min)}–${Math.round(max)} V` }, ["CheckDash", "Voltage Distribution", `${Math.round(min)}–${Math.round(max)}V`]);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 10, fontWeight: 600 }} interval={0} angle={-35} textAnchor="end" height={60} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Bar dataKey="count" name="Count" fill={THEME.violet} radius={[8, 8, 0, 0]}>
                                        {agg.histograms.voltageV.map((_, idx) => (
                                            <Cell key={idx} fill={idx % 2 === 0 ? "#8b5cf6" : "#c4b5fd"} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Row: Welder workload+quality + Workers pie */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card className="xl:col-span-2" title="Welder Workload vs Quality" subtitle="bar: weld qty | line: OK rate (click welder)" right={<Badge tone="blue">Top 10</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart
                                    data={agg.welders.slice(0, 10).map((w) => ({
                                        welderName: w.welderName,
                                        welderId: w.welderId,
                                        weldQty: w.totalWeldQty,
                                        okRate: Math.round(w.okRate * 100),
                                        notOk: w.notOkCount,
                                    }))}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p?.welderId) return;
                                        openL1({ clickType: "WELDER", welderId: p.welderId, label: p.welderName }, ["CheckDash", `Welder: ${p.welderName}`]);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="welderName" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <YAxis yAxisId="right" orientation="right" domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="weldQty" name="Weld Qty" fill={THEME.primary} radius={[8, 8, 0, 0]} />
                                    <Line yAxisId="right" type="monotone" dataKey="okRate" name="OK Rate %" stroke={THEME.blue} strokeWidth={3} dot={{ r: 4 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Workers Share" subtitle="Pie by weld qty (click worker)" right={<Badge tone="slate">Top 8</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={agg.workerPie}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={55}
                                        outerRadius={92}
                                        paddingAngle={2}
                                        onClick={(e: any) => {
                                            const welderId = e?.payload?.welderId as string;
                                            const name = e?.payload?.name as string;
                                            if (!welderId) return;
                                            openL1({ clickType: "WELDER", welderId, label: name }, ["CheckDash", `Welder: ${name}`]);
                                        }}
                                    >
                                        {agg.workerPie.map((_, i) => (
                                            <Cell key={i} fill={["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#22c55e", "#60a5fa", "#fb923c"][i % 8]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Row: Heatmap + Section Compliance (stacked bars) */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card className="xl:col-span-2" title="Welder × Section Heatmap" subtitle="value = NOT_OK (click cell)" right={<Badge tone="red">Red = high</Badge>}>
                        <div className="h-[340px] flex items-center">
                            <HeatmapGrid
                                rows={agg.heatmap}
                                onCellClick={(welderId, sectionKey) =>
                                    openL1(
                                        { clickType: "HEAT_CELL", welderId, sectionKey, label: "Heatmap Cell" },
                                        ["CheckDash", "Heatmap", `Welder+Section`]
                                    )
                                }
                            />
                        </div>
                    </Card>

                    <Card title="Section Compliance" subtitle="OK/NOT_OK/NA/OTHER (click section)" right={<Badge tone="slate">14 sections</Badge>}>
                        <div className="h-[340px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={agg.sections.map((s) => ({
                                        sectionKey: s.sectionKey,
                                        sectionName: s.sectionName,
                                        OK: s.ok,
                                        NOT_OK: s.notOk,
                                        NA: s.na,
                                        OTHER: s.other,
                                    }))}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p?.sectionKey) return;
                                        openL1({ clickType: "SECTION", sectionKey: p.sectionKey, label: p.sectionName }, ["CheckDash", `Section: ${p.sectionName}`]);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="sectionName" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 10, fontWeight: 600 }} interval={0} angle={-35} textAnchor="end" height={90} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="OK" stackId="a" fill={THEME.primary} />
                                    <Bar dataKey="NOT_OK" stackId="a" fill={THEME.danger} />
                                    <Bar dataKey="NA" stackId="a" fill={THEME.blue} />
                                    <Bar dataKey="OTHER" stackId="a" fill={THEME.amber} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Row: Pareto + Scatter */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card className="xl:col-span-2" title="Pareto: Top failing questions" subtitle="click bar → question details" right={<Badge tone="red">NOT_OK focus</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={agg.questions.slice(0, 12).map((q) => ({
                                        questionKey: q.questionKey,
                                        label: q.questionLabel.length > 20 ? q.questionLabel.slice(0, 20) + "…" : q.questionLabel,
                                        fullLabel: q.questionLabel,
                                        notOk: q.notOkCount,
                                        sectionName: q.sectionName,
                                    }))}
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p?.questionKey) return;
                                        openL1({ clickType: "QUESTION", questionKey: p.questionKey, label: p.fullLabel }, ["CheckDash", "Pareto", `Question: ${p.fullLabel}`]);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME.grayGrid} />
                                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }} interval={0} angle={-25} textAnchor="end" height={70} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Bar dataKey="notOk" name="NOT_OK" fill={THEME.danger} radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Scatter: Voltage vs NOT_OK" subtitle="click point → snapshot" right={<Badge tone="violet">realistic</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart
                                    onClick={(e: any) => {
                                        const p = e?.activePayload?.[0]?.payload;
                                        if (!p?.checksheetId) return;
                                        openL2Snapshot(["CheckDash", "Scatter", `Snapshot`], { clickType: "PARAM_POINT", checksheetId: p.checksheetId, label: p.checksheetId }, p.checksheetId);
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke={THEME.grayGrid} />
                                    <XAxis type="number" dataKey="voltageV" name="Voltage" unit="V" domain={[28, 37]} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <YAxis type="number" dataKey="notOk" name="NOT_OK" tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                                    <RechartsTooltip cursor={{ strokeDasharray: "3 3" }} />
                                    <Scatter name="Checksheets" data={agg.scatterVoltageVsNotOk} fill={THEME.violet} />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Row: Treemap + Correlation (bonus) + Repeat offenders */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <Card title="Hierarchy Treemap" subtitle="Section → Question by NOT_OK (click node)" right={<Badge tone="slate">zoom-like drill</Badge>}>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <Treemap
                                    data={agg.hierarchyTreemap}
                                    dataKey="size"
                                    stroke="#fff"
                                    fill={THEME.primary}
                                    onClick={(node: any) => {
                                        // node may be section or question
                                        if (node?.questionKey) {
                                            openL1({ clickType: "QUESTION", questionKey: node.questionKey, label: node.name }, ["CheckDash", "Treemap", `Question: ${node.name}`]);
                                        } else if (node?.sectionKey) {
                                            openL1({ clickType: "SECTION", sectionKey: node.sectionKey, label: node.name }, ["CheckDash", "Treemap", `Section: ${node.name}`]);
                                        }
                                    }}
                                />
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Correlation Matrix (Bonus)" subtitle="param vs section (click cell later)" right={<Badge tone="blue">demo</Badge>}>
                        <div className={cn("p-3", THEME.cardInner)}>
                            <div className={cn("text-xs", THEME.textMuted)}>
                                This is a demo correlation heatmap source (values 0.15–0.85). If you want, we can render a true heatmap later.
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                {agg.correlation.slice(0, 10).map((c, i) => (
                                    <div key={i} className={cn("p-2 rounded-xl flex items-center justify-between", THEME.cardInner)}>
                                        <div className={cn("text-xs font-semibold", THEME.textMain)}>{c.x} × {c.y.split(" ").slice(0, 2).join(" ")}</div>
                                        <Badge tone={c.value > 0.65 ? "red" : c.value > 0.45 ? "amber" : "green"}>{c.value}</Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card title="Repeat Offenders" subtitle="welder repeats same NOT_OK question (click row)" right={<Badge tone="red">{'>='} 3 repeats</Badge>}>
                        <div className="space-y-2">
                            {agg.repeatOffenders.slice(0, 10).map((r, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => openL2Occurrences(["CheckDash", "Repeat Offenders", `${r.welderName} • ${r.questionLabel}`], { clickType: "QUESTION", questionKey: r.questionKey, label: r.questionLabel }, { welderId: r.welderId, questionKey: r.questionKey })}
                                    className={cn("w-full p-3 rounded-xl flex items-center justify-between text-left", THEME.cardInner, "hover:scale-[1.01] transition")}
                                >
                                    <div className="min-w-0">
                                        <div className={cn("font-semibold truncate", THEME.textMain)}>{r.welderName}</div>
                                        <div className={cn("text-xs truncate", THEME.textMuted)}>{r.questionLabel}</div>
                                    </div>
                                    <Badge tone="red">{r.repeats}</Badge>
                                </button>
                            ))}
                            {agg.repeatOffenders.length === 0 ? <div className={cn("text-sm", THEME.textMuted)}>No repeats (demo seed). Shuffle to see repeats.</div> : null}
                        </div>
                    </Card>
                </div>

                {/* Drawer */}
                <Drawer
                    open={!!drill}
                    onClose={() => setDrill(null)}
                    title={drill?.level === 2 ? "Deep Dive" : "Details"}
                    breadcrumb={crumb}
                    onBack={handleBack}
                    canBack={drill?.level === 2}
                >
                    {drill?.level === 2 ? renderL2() : renderL1()}
                </Drawer>
            </div>
        </PageShell>
    );
}
