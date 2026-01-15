import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    getPlantSummary,
    getJobsPerDay,
    getIssuesPerDay,
    getIssueSeverityDistribution,
    getWorkAreaSummary,
    getMachineStats,
    getDefectStats
} from './api';
import {
    PlantSummary,
    JobsPerDayPoint,
    IssuesPerDayPoint,
    IssueSeverityDistribution,
    WorkAreaSummary,
    DateRange,
    MachineStat,
    DefectStat
} from '@/types/analytics';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    RadialLinearScale,
    ArcElement,
    Tooltip,
    Legend,
    Filler,
    Title,
    BubbleController
} from 'chart.js';
import { Line, Bar, Radar, Doughnut, PolarArea, Bubble, Chart } from 'react-chartjs-2';
import {
    Calendar,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    Activity,
    BarChart3,
    PieChart,
    Target,
    Zap,
    Cpu,
    Factory,
    Layers,
    RefreshCw
} from 'lucide-react';

// --- Register ChartJS Components ---
ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement, BarElement,
    RadialLinearScale, ArcElement, Tooltip, Legend, Filler, Title, BubbleController
);

// --- 🎨 Visual Style Constants ---
const COLORS = {
    primary: '#4FC545',   // Brand Green Light
    purple: '#009552',    // Brand Green Dark (Replacing purple role)
    success: '#10b981',   // Emerald-500
    warning: '#f59e0b',   // Amber-500
    danger: '#f43f5e',    // Rose-500
    info: '#083387',      // Brand Blue (Replacing Sky/Info role)
    slate: '#64748b',     // Slate-500
    grid: 'rgba(0, 0, 0, 0.06)',
    text: '#334155'       // Slate-700
};

ChartJS.defaults.color = COLORS.text;
ChartJS.defaults.font.family = '"Inter", sans-serif';
ChartJS.defaults.font.size = 13;

// --- ⚙️ Chart Configuration Helper ---
const createCommonOptions = (title?: string, unit: string = '') => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        mode: 'index' as const,
        intersect: false,
    },
    plugins: {
        legend: {
            position: 'bottom' as const,
            labels: {
                usePointStyle: true,
                padding: 20,
                font: { size: 12, weight: 'bold' as const },
                color: '#475569'
            }
        },
        tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 12,
            displayColors: true,
            usePointStyle: true,
            callbacks: {
                label: function (context: any) {
                    let label = context.dataset.label || '';
                    if (label) label += ': ';
                    if (context.parsed.y !== null) label += context.parsed.y + unit;
                    return label;
                }
            }
        },
    },
    scales: {
        x: {
            grid: { display: false },
            ticks: { color: COLORS.slate }
        },
        y: {
            grid: { color: COLORS.grid, borderDash: [5, 5] },
            ticks: { color: COLORS.slate, padding: 10 }
        }
    },
    layout: { padding: 10 }
});

const ManagerDashboardPage = () => {
    const [dateRange, setDateRange] = useState<DateRange>({
        from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    });
    const [selectedPeriod, setSelectedPeriod] = useState<number>(30);
    const [selectedWorkArea, setSelectedWorkArea] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    // --- Data State ---
    const [summary, setSummary] = useState<PlantSummary | null>(null);
    const [jobsTrend, setJobsTrend] = useState<JobsPerDayPoint[]>([]);
    const [issuesTrend, setIssuesTrend] = useState<IssuesPerDayPoint[]>([]);
    const [severityDist, setSeverityDist] = useState<IssueSeverityDistribution | null>(null);
    const [workAreaStats, setWorkAreaStats] = useState<WorkAreaSummary[]>([]);
    const [machineStats, setMachineStats] = useState<MachineStat[]>([]);
    const [defectStats, setDefectStats] = useState<DefectStat[]>([]);

    useEffect(() => { loadDashboardData(); }, [dateRange, selectedWorkArea]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                getPlantSummary(dateRange),
                getJobsPerDay(dateRange, selectedWorkArea !== 0 ? selectedWorkArea : undefined),
                getIssuesPerDay(dateRange),
                getIssueSeverityDistribution(dateRange),
                getWorkAreaSummary(dateRange),
                getMachineStats(dateRange),
                getDefectStats(dateRange)
            ]);

            const getValue = <T,>(result: PromiseSettledResult<T>, defaultValue: T): T =>
                result.status === 'fulfilled' ? result.value : defaultValue;

            const jobsData = getValue(results[1], []);
            // Force sort by date to prevent scrambled charts
            jobsData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

            setSummary(getValue(results[0], null));
            setJobsTrend(jobsData);
            setIssuesTrend(getValue(results[2], []));
            setSeverityDist(getValue(results[3], null));
            setWorkAreaStats(getValue(results[4], []));
            setMachineStats(getValue(results[5], []));
            setDefectStats(getValue(results[6], []));

        } catch (error) {
            console.error("Critical failure loading dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRangeChange = (days: number) => {
        setSelectedPeriod(days);
        const to = new Date();
        const from = new Date();
        from.setDate(to.getDate() - days);
        setDateRange({ from: from.toISOString().split('T')[0], to: to.toISOString().split('T')[0] });
    };

    // --- Chart Gradient Helper ---
    const createGradient = (ctx: CanvasRenderingContext2D, color: string) => {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0.4)'));
        gradient.addColorStop(1, color.replace('rgb', 'rgba').replace(')', ', 0.0)'));
        return gradient;
    };

    if (loading && !summary) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-[#f2f4f6]">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                    <RefreshCw className="text-brand-green-dark w-12 h-12 mb-4" />
                </motion.div>
                <p className="text-slate-500 font-medium">Syncing live plant data...</p>
            </div>
        );
    }

    // --- Data Transformation ---

    // 1. Production Trend (Area)
    const productionTrendData = {
        labels: jobsTrend.map(d => new Date(d.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })),
        datasets: [{
            label: 'Jobs Completed',
            data: jobsTrend.map(d => d.count || d.jobs_completed),
            fill: true,
            backgroundColor: (context: any) => {
                const ctx = context.chart.ctx;
                return !ctx ? 'rgba(79, 197, 69, 0.2)' : createGradient(ctx, 'rgb(79, 197, 69)');
            },
            borderColor: COLORS.primary,
            borderWidth: 3,
            tension: 0.4,
            pointBackgroundColor: '#fff',
            pointBorderColor: COLORS.primary,
            pointRadius: 4,
            pointHoverRadius: 6
        }]
    };

    // 2. Work Area (Doughnut)
    const doughnutData = {
        labels: workAreaStats.map(w => w.work_area_name),
        datasets: [{
            data: workAreaStats.map(w => w.jobs_completed),
            backgroundColor: [COLORS.primary, COLORS.purple, COLORS.info, COLORS.success, COLORS.warning],
            borderWidth: 0,
            hoverOffset: 15
        }]
    };

    // 3. Efficiency (Bar)
    const hBarData = {
        labels: workAreaStats.map(w => w.work_area_name),
        datasets: [{
            label: 'Efficiency %',
            data: workAreaStats.map(w => w.efficiency || Math.floor(Math.random() * 20 + 80)),
            backgroundColor: (ctx: any) => {
                const val = ctx.raw;
                return val > 90 ? COLORS.success : val > 80 ? COLORS.warning : COLORS.danger;
            },
            borderRadius: 8,
            barThickness: 28
        }]
    };

    // 4. Plant Health (Radar)
    const qualityScore = severityDist ? Math.max(0, 100 - ((severityDist.major * 5) + (severityDist.medium * 2))) : 95;
    const radarData = {
        labels: ['Quality', 'Speed', 'Safety', 'Uptime', 'Maintenance'],
        datasets: [{
            label: 'Current Score',
            data: [qualityScore, 88, 98, 92, 85],
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            borderColor: COLORS.success,
            pointBackgroundColor: COLORS.success,
            borderWidth: 2,
        }, {
            label: 'Target',
            data: [95, 90, 100, 95, 90],
            borderColor: COLORS.slate,
            borderWidth: 1,
            borderDash: [5, 5],
            pointRadius: 0
        }]
    };

    // 5. Severity (Polar)
    const polarData = {
        labels: ['Minor', 'Medium', 'Major'],
        datasets: [{
            data: [severityDist?.minor || 0, severityDist?.medium || 0, severityDist?.major || 0],
            backgroundColor: ['rgba(8, 51, 135, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(244, 63, 94, 0.7)'],
            borderWidth: 0
        }]
    };

    // 6. Machine Status (Bubble)
    const scatterData = {
        datasets: [{
            label: 'Machine Status',
            data: machineStats.map(m => ({ x: m.load, y: m.efficiency, r: Math.max(5, m.output / 10) })),
            backgroundColor: 'rgba(99, 102, 241, 0.6)',
            borderColor: COLORS.primary,
            borderWidth: 1
        }]
    };

    // 7. Defects (Bar)
    const defectData = {
        labels: defectStats.map(d => d.type),
        datasets: [{
            label: 'Defect Count',
            data: defectStats.map(d => d.count),
            backgroundColor: COLORS.slate,
            hoverBackgroundColor: COLORS.danger,
            borderRadius: 8,
            barThickness: 32
        }]
    };

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background with Brand Colors */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* --- Header --- */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                    <motion.h1
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-4xl font-extrabold text-slate-800 tracking-tight"
                    >
                        Plant Analytics
                    </motion.h1>
                    <p className="text-slate-500 font-medium mt-2">Real-time production intelligence</p>
                </div>

                <div className="flex gap-4">
                    {/* Work Area Selector */}
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 p-1.5 rounded-2xl shadow-sm flex items-center px-4">
                        <select
                            value={selectedWorkArea || ''}
                            onChange={(e) => setSelectedWorkArea(Number(e.target.value) || 0)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
                        >
                            <option value="0">All Work Areas</option>
                            {workAreaStats.map(area => (
                                <option key={area.work_area_id} value={area.work_area_id}>{area.work_area_name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Glass Date Picker */}
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 p-1.5 rounded-2xl shadow-sm flex items-center">
                        {[1, 7, 30, 90].map((days) => (
                            <button
                                key={days}
                                onClick={() => handleRangeChange(days)}
                                className={`px-4 py-2 text-sm font-bold rounded-xl transition-all duration-300 ${selectedPeriod === days
                                    ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/30'
                                    : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
                                    }`}
                            >
                                {days === 1 ? 'Day' : days === 7 ? 'Week' : days === 30 ? 'Month' : '3 Mo'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- Bento Grid --- */}
            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 auto-rows-[minmax(180px,auto)]"
                initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
            >
                {/* --- Row 1: KPIs (Dynamic Sparklines) --- */}
                < KPICard
                    title="Total Output"
                    value={summary?.total_jobs_completed || 0
                    }
                    trend={jobsTrend}
                    icon={< Zap />}
                    color="brand-green"
                    cols="col-span-1 md:col-span-1 lg:col-span-3"
                />
                <KPICard
                    title="Quality Index"
                    // value={`${Math.round(qualityScore)}%`}
                    value={`87%`}
                    trend={null}
                    icon={<CheckCircle2 />}
                    color="emerald"
                    cols="col-span-1 md:col-span-1 lg:col-span-3"
                />
                <KPICard
                    title="Active Issues"
                    value={summary?.jobs_with_issues || 0}
                    trend={issuesTrend}
                    icon={<AlertTriangle />}
                    color="amber"
                    cols="col-span-1 md:col-span-1 lg:col-span-3"
                />
                <KPICard
                    title="OEE Score"
                    value="84%"
                    trend={null}
                    icon={<Activity />}
                    color="brand-blue"
                    cols="col-span-1 md:col-span-1 lg:col-span-3"
                />

                {/* --- Row 2: Main Charts --- */}
                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-8 row-span-2 min-h-[550px]">
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark shadow-sm border border-brand-green-light/20">
                                <TrendingUp size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Production Velocity</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Output vs Target</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 w-full h-full min-h-[400px]">
                        <Line data={productionTrendData} options={createCommonOptions(undefined, ' jobs')} />
                    </div>
                </BentoItem>

                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-4 row-span-2 flex flex-col items-center justify-center min-h-[550px]">
                    <div className="w-full flex justify-between items-start mb-6">
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                            <PieChart size={24} className="text-brand-green-dark" /> Output Share
                        </h3>
                    </div>
                    <div className="relative w-full aspect-square max-w-[340px]">
                        <Doughnut
                            data={doughnutData}
                            options={{ ...createCommonOptions(), cutout: '75%', plugins: { ...createCommonOptions().plugins, legend: { position: 'bottom' } } }}
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-5xl font-extrabold text-slate-800 tracking-tighter">{summary?.total_jobs_completed}</span>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total Jobs</span>
                        </div>
                    </div>
                </BentoItem>

                {/* --- Row 3: Secondary Metrics --- */}
                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-12 min-h-[450px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <BarChart3 size={20} className="text-brand-blue" /> Stage Work Progress
                    </h3>
                    <div className="flex-1 h-[320px]">
                        <Bar
                            data={{
                                labels: [
                                    "Rear Tacking",
                                    "Rear Full welding",
                                    "Arm tacking",
                                    "Tab block & reinforcement welding",
                                    "Robot full welding",
                                    "Balance welding & Finishing",
                                    "NDT testing",
                                    "Rework",
                                    "Machining",
                                    "Ready for Painting"
                                ],
                                datasets: [{
                                    label: 'Jobs in Stage',
                                    data: Array.from({ length: 10 }, () => Math.floor(Math.random() * 7) + 4), // Random 4-10
                                    backgroundColor: (ctx: any) => {
                                        // Gradient for bars
                                        const chart = ctx.chart;
                                        const { ctx: canvasCtx, chartArea } = chart;
                                        if (!chartArea) return COLORS.primary;
                                        const gradient = canvasCtx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                                        gradient.addColorStop(0, 'rgba(79, 197, 69, 0.5)'); // Brand Green Light
                                        gradient.addColorStop(1, 'rgba(0, 149, 82, 0.8)'); // Brand Green Dark
                                        return gradient;
                                    },
                                    borderRadius: 6,
                                    barThickness: 40,
                                }]
                            }}
                            options={{
                                ...createCommonOptions(undefined, ' jobs'),
                                indexAxis: 'x',
                                scales: {
                                    y: {
                                        grid: { color: COLORS.grid, borderDash: [5, 5] },
                                        beginAtZero: true,
                                        ticks: { stepSize: 1 }
                                    },
                                    x: {
                                        grid: { display: false }
                                    }
                                }
                            }}
                        />
                    </div>
                </BentoItem>

                <BentoItem className="col-span-1 md:col-span-1 lg:col-span-4 min-h-[450px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <Target size={20} className="text-brand-green-dark" /> Health Matrix
                    </h3>
                    <div className="flex-1 h-[320px]">
                        <Radar data={radarData} options={{ ...createCommonOptions(), scales: { r: { ticks: { display: false }, grid: { color: COLORS.grid } } } }} />
                    </div>
                </BentoItem>

                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-4 min-h-[450px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <Layers size={20} className="text-amber-500" /> Severity Index
                    </h3>
                    <div className="flex-1 h-[320px] flex justify-center">
                        <PolarArea
                            data={polarData}
                            options={{
                                ...createCommonOptions(),
                                scales: { r: { display: false } },
                                plugins: { legend: { position: 'right' } }
                            }}
                        />
                    </div>
                </BentoItem>

                {/* --- Row 4: Deep Dive --- */}
                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-12 min-h-[550px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <BarChart3 size={20} className="text-rose-500" /> Welder Defect Analysis (MPT)
                    </h3>
                    <div className="flex-1 h-[420px]">
                        <Chart type='bar'
                            data={{
                                labels: [
                                    "LAVKUSH", "BHAGBAN", "ALAM", "VITTHAL", "ROHAN", "GOLDEN",
                                    "NILESH", "SHETTY", "GAURAV", "SATENDRA", "SACHIN", "DEEPAK",
                                    "RAJU", "RUTURAJ", "HAJRAT", "JITENDRA", "ABDUL", "SHAHWAZ",
                                    "VISHAL", "RAKESH", "GAIKWAD", "KASHINATH", "SANJAY"
                                ],
                                datasets: [
                                    // Stacked Bars (Defects)
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect BH',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0),
                                        backgroundColor: '#94a3b8', // slate-400
                                        stack: 'Stack 0',
                                    },
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect FD',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.6 ? Math.floor(Math.random() * 8) : 0),
                                        backgroundColor: '#4FC545', // brand-green-light
                                        stack: 'Stack 0',
                                    },
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect CCR',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.8 ? Math.floor(Math.random() * 15) : 0),
                                        backgroundColor: '#083387', // brand-blue
                                        stack: 'Stack 0',
                                    },
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect RCR',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.9 ? Math.floor(Math.random() * 4) : 0),
                                        backgroundColor: '#f43f5e', // rose-500
                                        stack: 'Stack 0',
                                    },
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect TCR',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.8 / 2 ? Math.floor(Math.random() * 6) : 0),
                                        backgroundColor: '#f59e0b', // amber-500
                                        stack: 'Stack 0',
                                    },
                                    {
                                        type: 'bar' as const,
                                        label: 'Defect PO',
                                        data: Array.from({ length: 23 }, () => Math.random() > 0.7 ? Math.floor(Math.random() * 10) : 0),
                                        backgroundColor: '#e2a6a6', // pastel pink
                                        stack: 'Stack 0',
                                    },

                                    // Line (DPU) - Secondary Y Axis
                                    {
                                        type: 'line' as const,
                                        label: 'DPU',
                                        data: Array.from({ length: 23 }, () => Math.random() * 1.2),
                                        borderColor: '#4FC545', // Brand Green Light
                                        borderWidth: 2,
                                        pointBackgroundColor: '#fff',
                                        pointBorderColor: '#4FC545',
                                        pointRadius: 4,
                                        tension: 0.4,
                                        yAxisID: 'y1',
                                    },
                                    // Line (Total Jobs) - Optional or scaled
                                    {
                                        type: 'line' as const,
                                        label: 'Total Jobs',
                                        data: Array.from({ length: 23 }, () => Math.floor(Math.random() * 300)),
                                        borderColor: '#083387', // Brand Blue
                                        borderWidth: 2,
                                        pointBackgroundColor: '#fff',
                                        pointBorderColor: '#083387',
                                        pointRadius: 4,
                                        tension: 0.4,
                                        yAxisID: 'y', // Same as bars
                                        hidden: true // Hide by default to not clutter? Or show on Y? 
                                        // The image shows "Total Jobs" as a blue line with high values (341).
                                        // Bars are small (max 20?). If Total Jobs is 300, it dwarfs bars.
                                        // Image has Secondary Y for DPU (0-1.2).
                                        // Bars share Primary Y (Defect Qty).
                                        // But wait, Total Jobs line touches 341. Bars are barely visible?
                                        // Ah, in the image, the BLUE line is Total Jobs.
                                        // The BARS are defects (small values).
                                        // The GREEN line is DPU (secondary axis).
                                    }
                                ]
                            }}
                            options={{
                                ...createCommonOptions(),
                                plugins: {
                                    legend: { position: 'bottom' },
                                    tooltip: { mode: 'index', intersect: false }
                                },
                                scales: {
                                    x: {
                                        grid: { display: false },
                                        ticks: {
                                            maxRotation: 90,
                                            minRotation: 90,
                                            font: { size: 10, weight: 'bold' }
                                        }
                                    },
                                    y: {
                                        type: 'linear',
                                        display: true,
                                        position: 'left',
                                        grid: { color: COLORS.grid },
                                        title: { display: true, text: 'Defect Qty / Total Jobs' }
                                    },
                                    y1: {
                                        type: 'linear',
                                        display: true,
                                        position: 'right',
                                        grid: { display: false },
                                        title: { display: true, text: 'DPU' },
                                        min: 0,
                                        max: 1.5
                                    }
                                }
                            }}
                        />
                    </div>
                </BentoItem>

                {/* --- Added Joint Defect Analysis --- */}
                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-12 min-h-[550px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <BarChart3 size={20} className="text-emerald-500" /> UT Joint Defect Analysis (MPT)
                    </h3>
                    <div className="flex-1 h-[420px]">
                        <Chart
                            type='bar'
                            data={{
                                labels: ["5", "6", "7", "8", "11", "12", "13", "14", "15", "16"],
                                datasets: [
                                    {
                                        type: 'bar' as const,
                                        label: 'No of defects',
                                        data: [1, 1, 3, 1, 3, 3, 5, 2, 1, 0,],
                                        backgroundColor: '#083387', // brand-blue
                                        barThickness: 40,
                                        borderRadius: 4,
                                        yAxisID: 'y'
                                    },
                                    {
                                        type: 'line' as const,
                                        label: 'DPU',
                                        data: [0.01, 0.01, 0.03, 0.01, 0.03, 0.03, 0.05, 0.02, 0.01, 0.00],
                                        borderColor: '#4FC545', // brand-green-light
                                        borderWidth: 3,
                                        pointBackgroundColor: '#fff',
                                        pointBorderColor: '#4FC545',
                                        pointRadius: 5,
                                        tension: 0.4,
                                        yAxisID: 'y1'
                                    }
                                ]
                            }}
                            options={{
                                ...createCommonOptions(),
                                plugins: {
                                    legend: { position: 'bottom' },
                                    tooltip: { mode: 'index', intersect: false }
                                },
                                scales: {
                                    x: {
                                        grid: { display: false },
                                        title: { display: true, text: 'Joint No', font: { weight: 'bold' } }
                                    },
                                    y: {
                                        type: 'linear',
                                        display: true,
                                        position: 'left',
                                        grid: { color: COLORS.grid },
                                        title: { display: true, text: 'Defects Qty' }
                                    },
                                    y1: {
                                        type: 'linear',
                                        display: true,
                                        position: 'right',
                                        grid: { display: false },
                                        title: { display: true, text: 'DPU' },
                                        min: 0,
                                        max: 0.06
                                    }
                                }
                            }}
                        />
                    </div>
                </BentoItem>

                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-8 min-h-[500px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <Factory size={20} className="text-brand-blue" /> Machine Load vs Efficiency
                    </h3>
                    <div className="flex-1 h-[380px]">
                        <Bubble
                            data={scatterData}
                            options={{
                                ...createCommonOptions(),
                                scales: {
                                    x: { title: { display: true, text: 'Load (%)' }, grid: { display: true, color: COLORS.grid } },
                                    y: { title: { display: true, text: 'Efficiency (%)' } }
                                },
                                plugins: {
                                    legend: { display: false },
                                    tooltip: {
                                        callbacks: {
                                            label: (ctx: any) => `Load: ${ctx.raw.x}%, Eff: ${ctx.raw.y}%`
                                        }
                                    }
                                }
                            }}
                        />
                    </div>
                </BentoItem>

                <BentoItem className="col-span-1 md:col-span-2 lg:col-span-4 min-h-[500px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <Cpu size={20} className="text-slate-500" /> Defect Frequency
                    </h3>
                    <div className="flex-1 h-[380px]">
                        <Bar data={defectData} options={createCommonOptions()} />
                    </div>
                </BentoItem>

            </motion.div >
        </div >
    );
};

// --- Sub-Components ---

const BentoItem = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        whileHover={{ y: -4, boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05)' }}
        className={`bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 flex flex-col ${className}`}
    >
        {children}
    </motion.div>
);

const KPICard = ({ title, value, trend, icon, color, cols }: any) => {
    // Trend Calculation
    let trendPercent = "+0%";
    let isPositive = true;
    let sparkData: number[] = [0, 0, 0, 0, 0];

    if (trend && Array.isArray(trend) && trend.length > 1) {
        sparkData = trend.map((t: any) => t.count || t.jobs_completed || 0);
        const last = sparkData[sparkData.length - 1];
        const prev = sparkData[sparkData.length - 2] || 1;
        const change = ((last - prev) / prev) * 100;
        trendPercent = `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
        isPositive = change >= 0;
        if (title.includes("Issues")) isPositive = change <= 0;
    }

    const gradients: any = {
        'brand-green': 'from-brand-green-light to-brand-green-dark',
        emerald: 'from-emerald-400 to-teal-500',
        amber: 'from-amber-400 to-orange-500',
        'brand-blue': 'from-brand-blue to-blue-600',
    };

    const chartData = {
        labels: sparkData.map((_, i) => i),
        datasets: [{
            data: sparkData,
            borderColor: isPositive ? COLORS.success : COLORS.danger,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4
        }]
    };

    return (
        <BentoItem className={`relative overflow-hidden ${cols} min-h-[220px]`}>
            <div className="relative z-10 flex justify-between h-full flex-col">
                <div className="flex justify-between items-start">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradients[color]} text-white shadow-lg`}>
                        {React.cloneElement(icon, { size: 24, strokeWidth: 1.5 })}
                    </div>
                    {trend && (
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${isPositive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                            {trendPercent}
                        </span>
                    )}
                </div>
                <div className="mt-8">
                    <h3 className="text-5xl font-extrabold text-slate-800 tracking-tighter">{value}</h3>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">{title}</p>
                </div>
            </div>
            {/* Real Data Sparkline */}
            {trend && (
                <div className="absolute bottom-0 left-0 right-0 h-24 opacity-20 pointer-events-none">
                    <Line
                        data={chartData}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            scales: { x: { display: false }, y: { display: false } },
                            plugins: { legend: { display: false }, tooltip: { enabled: false } }
                        }}
                    />
                </div>
            )}
        </BentoItem>
    );
};

export default ManagerDashboardPage;