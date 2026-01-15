import { addDays, format, parseISO, differenceInDays } from 'date-fns';

// --- Constants & Config ---
const WELDERS = [
    "Rajesh Kumar", "Suresh Patel", "Amit Singh", "Vikram Yadav", "Rahul Sharma",
    "Deepak Verma", "Manoj Gupta", "Sanjay Mishra", "Anil Choudhary", "Rakesh Singh",
    "Sunil Kumar", "Vijay Patil", "Praveen Mehta", "Ganesh Gaikwad", "Sandip More"
];

const SECTIONS = [
    "S01 Fitup Check", "S02 Root Run", "S03 Hot Pass",
    "S04 Filling Pass", "S05 Capping", "S06 Back Gouging",
    "S07 Visual Inspection", "S08 Dimension Check", "S09 NDT Preparation",
    "S10 Final Signoff"
];

const DEFECT_TYPES = ["UC", "PO", "OV", "CTR", "Spatter", "Crater", "Porosity", "Lack of Fusion"];

// --- Types ---
export interface DemoChecksheet {
    id: number;
    date: string;
    welder: string;
    work_area: string;
    sections: {
        key: string;
        label: string;
        status: 'OK' | 'NOT_OK' | 'NA';
        questions: {
            key: string;
            label: string;
            value: any;
            unit?: string;
            is_issue: boolean;
            remark?: string;
        }[];
    }[];
    issues: number;
    status: 'Passed' | 'Failed';
}

// Stats Types matching API
export interface OverviewStats {
    mode: 'demo';
    total_checklists: number;
    dropdown_totals: { OK: number; NOT_OK: number; NA: number };
    ok_rate: number;
    defect_count: number;
    avg_current: number;
    avg_voltage: number;
}


export interface WelderStats {
    welder_name: string;
    total_checklists: number;
    total_defects: number;
    dpu: number;
    total_responses: number;
}

export interface SectionStats {
    section: string;
    ok_count: number;
    not_ok_count: number;
    compliance_rate: number;
}

// --- Generator ---

class Random {
    seed: number;

    constructor(seed: number) {
        this.seed = seed;
    }

    // Pseudo-random 0-1
    next() {
        this.seed = (this.seed * 9301 + 49297) % 233280;
        return this.seed / 233280;
    }

    // Range [min, max]
    range(min: number, max: number) {
        return min + this.next() * (max - min);
    }

    // Int Range [min, max]
    int(min: number, max: number) {
        return Math.floor(this.range(min, max + 1));
    }

    // Pick random item
    pick<T>(arr: T[]): T {
        return arr[this.int(0, arr.length - 1)];
    }

    // Weighted Choice: true with prob p
    bool(p: number) {
        return this.next() < p;
    }
}

export const generateDemoData = (filters: any) => {
    // 1. Derive Seed
    // Combine date_from + date_to + seed_offset (if any)
    const seedStr = `${filters.date_from || 'start'}-${filters.date_to || 'end'}-${filters.work_area || 'all'}-${filters.seed || ''}`;
    let seedVal = 0;
    for (let i = 0; i < seedStr.length; i++) seedVal += seedStr.charCodeAt(i);

    const rng = new Random(seedVal);

    // 2. Determine Scale
    const start = filters.date_from ? parseISO(filters.date_from) : addDays(new Date(), -30);
    const end = filters.date_to ? parseISO(filters.date_to) : new Date();
    const days = Math.max(1, differenceInDays(end, start));

    // Checksheets per day: 10-30
    const totalChecksheets = days * rng.int(8, 20);

    const checksheets: DemoChecksheet[] = [];
    let grandTotalOK = 0;
    let grandTotalNOTOK = 0;
    let grandTotalNA = 0;

    // Generate Checksheets
    for (let i = 0; i < totalChecksheets; i++) {
        const dayOffset = rng.int(0, days);
        const date = format(addDays(start, dayOffset), 'yyyy-MM-dd');
        const welder = rng.pick(WELDERS);

        let sheetIssues = 0;
        const sectionsData = SECTIONS.map((sec, idx) => {
            const isFailingSection = rng.bool(0.08); // 8% chance section fails
            const questions = [];

            // 3-5 questions per section
            const qCount = rng.int(3, 5);
            let sectionOK = 0;
            let sectionNOK = 0;

            for (let q = 0; q < qCount; q++) {
                // Determine Field Type logic
                const isParam = rng.bool(0.4); // 40% metric params
                let val, unit, isIssue = false;
                let label = `Check Point ${q + 1}`;

                if (isParam) {
                    const type = rng.pick(['Current', 'Voltage', 'Gap', 'TravelSpeed']);
                    if (type === 'Current') {
                        // Range 200-400 A
                        val = rng.int(210, 380);
                        unit = 'A';
                        label = 'Weld Current';
                        if (isFailingSection && rng.bool(0.3)) {
                            val = rng.bool(0.5) ? rng.int(180, 199) : rng.int(401, 420); // Out of range
                            isIssue = true;
                        }
                    } else if (type === 'Voltage') {
                        // Range 22-32 V
                        val = Number(rng.range(22.5, 31.5).toFixed(1));
                        unit = 'V';
                        label = 'Weld Voltage';
                        if (isFailingSection && rng.bool(0.3)) {
                            val = rng.bool(0.5) ? Number(rng.range(18, 21).toFixed(1)) : Number(rng.range(33, 36).toFixed(1));
                            isIssue = true;
                        }
                    } else if (type === 'Gap') {
                        // Range 1-5 mm
                        val = Number(rng.range(1.2, 4.8).toFixed(1));
                        unit = 'mm';
                        label = 'Root Gap';
                        if (isFailingSection && rng.bool(0.3)) {
                            val = rng.bool(0.5) ? Number(rng.range(0.1, 0.9).toFixed(1)) : Number(rng.range(5.1, 7.0).toFixed(1));
                            isIssue = true;
                        }
                    } else {
                        // Travel Speed
                        val = rng.int(150, 300);
                        unit = 'mm/min';
                        label = 'Travel Speed';
                    }
                } else {
                    // Checkbox / Dropdown
                    label = rng.pick(['Visual Appearance', 'Spatter Check', 'Undercut Check', 'Porosity Check', 'Weld Bead Profile']);

                    if (isFailingSection && rng.bool(0.6)) {
                        val = 'NOT_OK';
                        isIssue = true;
                    } else if (rng.bool(0.05)) {
                        val = 'NA';
                    } else {
                        val = 'OK';
                    }
                }

                if (isIssue) {
                    sheetIssues++;
                    sectionNOK++;
                    grandTotalNOTOK++;
                } else {
                    if (val === 'NA') grandTotalNA++;
                    else {
                        sectionOK++;
                        grandTotalOK++;
                    }
                }

                questions.push({
                    key: `Q_${idx}_${q}`,
                    label: `${type || 'Check'} Point ${q + 1}`,
                    value: val,
                    unit,
                    is_issue: isIssue,
                    remark: isIssue ? rng.pick(DEFECT_TYPES) : undefined
                });
            }

            return {
                key: `S${idx + 1}`,
                label: sec,
                status: sectionNOK > 0 ? 'NOT_OK' as const : (sectionOK > 0 ? 'OK' as const : 'NA' as const),
                questions
            };
        });

        checksheets.push({
            id: 10000 + i,
            date,
            welder,
            work_area: 'Arm Fabrication',
            sections: sectionsData,
            issues: sheetIssues,
            status: sheetIssues > 0 ? 'Failed' : 'Passed'
        });
    }

    // 3. Aggregate Welders
    const welderMap = new Map<string, WelderStats>();
    WELDERS.forEach(w => welderMap.set(w, { welder_name: w, total_checklists: 0, total_defects: 0, dpu: 0, total_responses: 0 }));

    checksheets.forEach(c => {
        const w = welderMap.get(c.welder)!;
        w.total_checklists++;
        w.total_defects += c.issues;
        w.total_responses += 14 * 4; // Approx
    });

    const welders = Array.from(welderMap.values()).map(w => ({
        ...w,
        dpu: w.total_checklists ? Number((w.total_defects / w.total_checklists).toFixed(2)) : 0
    })).filter(w => w.total_checklists > 0).sort((a, b) => b.total_defects - a.total_defects);

    // 4. Aggregate Sections
    const sectionMap = new Map<string, SectionStats>();
    SECTIONS.forEach((s, idx) => sectionMap.set(`S${idx + 1}`, { section: s, ok_count: 0, not_ok_count: 0, compliance_rate: 0 }));

    checksheets.forEach(c => {
        c.sections.forEach(s => {
            const stat = sectionMap.get(s.key);
            if (stat) {
                if (s.status === 'OK') stat.ok_count++;
                if (s.status === 'NOT_OK') stat.not_ok_count++;
            }
        });
    });

    const sections = Array.from(sectionMap.values()).map(s => {
        const total = s.ok_count + s.not_ok_count;
        return {
            ...s,
            compliance_rate: total ? Number(((s.ok_count / total) * 100).toFixed(1)) : 0
        };
    });

    // 5. Overview Stats
    const total_resp = grandTotalOK + grandTotalNOTOK;

    // Calculate Avg Current/Voltage
    let totalCurrent = 0, countCurrent = 0;
    let totalVoltage = 0, countVoltage = 0;

    checksheets.forEach(c => {
        c.sections.forEach(s => {
            s.questions.forEach(q => {
                if (q.unit === 'A' && typeof q.value === 'number') {
                    totalCurrent += q.value;
                    countCurrent++;
                }
                if (q.unit === 'V' && typeof q.value === 'number') {
                    totalVoltage += q.value;
                    countVoltage++;
                }
            });
        });
    });

    const overview: OverviewStats = {
        mode: 'demo',
        total_checklists: checksheets.length,
        dropdown_totals: { OK: grandTotalOK, NOT_OK: grandTotalNOTOK, NA: grandTotalNA },
        ok_rate: total_resp ? Number((grandTotalOK / total_resp * 100).toFixed(1)) : 0,
        defect_count: grandTotalNOTOK,
        avg_current: countCurrent ? Math.round(totalCurrent / countCurrent) : 0,
        avg_voltage: countVoltage ? Number((totalVoltage / countVoltage).toFixed(1)) : 0
    };

    // 6. Heatmap Data (Welder x Section Defects)
    // We need fixed lists for axes to keep indices stable
    const heatmapWelders = welders.map(w => w.welder_name).slice(0, 15); // Top 15
    const heatmapSections = SECTIONS.map(s => s.split(' ')[0]); // S01, S02...

    const heatmapData: [number, number, number][] = [];

    heatmapWelders.forEach((welder, yIndex) => {
        heatmapSections.forEach((secKey, xIndex) => {
            // Find counts for this welder + section
            // This is O(N^3)ish but N is small (300 sheets)
            let count = 0;
            checksheets.forEach(c => {
                if (c.welder === welder) {
                    const s = c.sections.find(sect => sect.key === `S${xIndex + 1}`);
                    if (s && s.status === 'NOT_OK') count++;
                }
            });
            if (count > 0) heatmapData.push([xIndex, yIndex, count]);
        });
    });

    const heatmap = {
        welders: heatmapWelders,
        sections: heatmapSections,
        data: heatmapData
    };

    // 7. Pareto Data (Top Failing Questions)
    const questionFailMap = new Map<string, { label: string, count: number }>();
    checksheets.forEach(c => {
        c.sections.forEach(s => {
            s.questions.forEach(q => {
                if (q.is_issue) {
                    const existing = questionFailMap.get(q.key) || { label: q.label, count: 0 };
                    existing.count++;
                    questionFailMap.set(q.key, existing);
                }
            });
        });
    });
    const pareto = Array.from(questionFailMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    // 8. Trend Data (Daily Defect Rate)
    const trendMap = new Map<string, { date: string, total: number, defects: number }>();
    checksheets.forEach(c => {
        const d = c.date;
        const entry = trendMap.get(d) || { date: d, total: 0, defects: 0 };
        entry.total++; // Counting checksheets? Or items?
        // User wants "NOT_OK over time". Usually Defect Rate.
        // Let's count checksheets that failed, or total defect count?
        // "NOT_OK over time" -> Count of NOT_OK responses usually, or Defect Rate %.
        // Let's use Defect Rate % (defects / total checksheets or total features?)
        // Let's track Total Checksheets and Total Defects
        entry.defects += c.issues;
        trendMap.set(d, entry);
    });

    // Sort by date
    const trend = Array.from(trendMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map(t => ({
            date: t.date,
            defect_rate: t.total ? Number((t.defects / t.total).toFixed(1)) : 0, // DPU-like
            total_defects: t.defects
        }));

    // 9. Insights (Mock)
    const insights = [
        { type: 'critical', title: 'High Defect Rate', message: 'Boom Shop exceeded 5% defect threshold this week.', metric: '8.2%' },
        { type: 'warning', title: 'Welder Performance', message: '3 Welders are consistently below 90% compliance.', metric: '3 Users' },
        { type: 'success', title: 'Section Improvement', message: 'S05 Grease Hole defect rate dropped by 15%.', metric: '-15%' },
        { type: 'info', title: 'Data Coverage', message: '100% of expected checksheets submitted today.', metric: '100%' }
    ];

    return {
        overview,
        welders,
        sections,
        checksheets,
        heatmap,
        pareto,
        trend,
        insights
    };
};
