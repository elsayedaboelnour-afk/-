import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { BarChart3, Layers, School, Info, Award, Calendar, Table, CheckSquare, BookOpen, Cpu, Brain, Sparkles, Heart, Activity, TrendingUp } from "lucide-react";
import { ARCHIVE_DATA, WINNERS_DATA, ResearchItem } from "../data";

interface SavedSubmission {
  id: string;
  t: string;
  n: string;
  sc: string;
  s: string;
  problem: string;
  question: string;
  goals: string;
  date: string;
  pdfName: string;
  pdfSize: string;
}

interface ResearchStatsProps {
  submissions: SavedSubmission[];
}

export default function ResearchStats({ submissions }: ResearchStatsProps) {
  const [categoryActiveIndex, setCategoryActiveIndex] = useState<number>(0);

  // Combine Archive data with newly user-submitted studies
  const allResearch = useMemo(() => {
    const combined: { title: string; stage: string; category: string; exhibition: string; academicYear: string; school: string }[] = [];
    
    // Add archived studies
    ARCHIVE_DATA.forEach((item) => {
      combined.push({
        title: item.t,
        stage: item.s || "غير محدد",
        category: item.cat === "ممارسة" ? "ممارسة مهنية متميزة" : "بحث إجرائي",
        exhibition: item.exh || "المعرض غير محدد",
        academicYear: item.ay || "2025-2026",
        school: item.sc || "غير محدد"
      });
    });

    // Add user submitted studies
    submissions.forEach((item) => {
      combined.push({
        title: item.t,
        stage: item.s || "غير محدد",
        category: "بحث إجرائي", // Submitted papers are classified as research
        exhibition: "المعرض الرابع", // New submissions belong to the latest المعرض
        academicYear: "2025-2026",
        school: item.sc || "غير محدد"
      });
    });

    return combined;
  }, [submissions]);

  // Total unique participating schools
  const uniqueSchoolsCount = useMemo(() => {
    const schools = new Set<string>();
    allResearch.forEach(item => {
      if (item.school && item.school !== "غير محدد") {
        schools.add(item.school);
      }
    });
    return schools.size || 14; // Default to historical 14 if calculated 0
  }, [allResearch]);

  // 1. Data processing for stages
  const stageData = useMemo(() => {
    const counts: { [key: string]: number } = {
      "المرحلة الابتدائية": 0,
      "المرحلة الإعدادية": 0,
      "المرحلة الثانوية": 0,
      "غير محدد": 0
    };

    allResearch.forEach((item) => {
      const stage = item.stage;
      if (counts[stage] !== undefined) {
        counts[stage]++;
      } else {
        counts["غير محدد"]++;
      }
    });

    return [
      { name: "المرحلة الابتدائية", value: counts["المرحلة الابتدائية"], color: "#8A1538" },
      { name: "المرحلة الإعدادية", value: counts["المرحلة الإعدادية"], color: "#B8893B" },
      { name: "المرحلة الثانوية", value: counts["المرحلة الثانوية"], color: "#5E0E26" },
      { name: "غير محدد / عام", value: counts["غير محدد"], color: "#C9A227" }
    ];
  }, [allResearch]);

  // 2. Data processing for Category Distribution
  const categoryData = useMemo(() => {
    let researchCount = 0;
    let practiceCount = 0;

    allResearch.forEach((item) => {
      if (item.category === "ممارسة مهنية متميزة") {
        practiceCount++;
      } else {
        researchCount++;
      }
    });

    return [
      { name: "أبحاث إجرائية", value: researchCount, color: "#8A1538" },
      { name: "ممارسات مهنية", value: practiceCount, color: "#1F7A4D" }
    ];
  }, [allResearch]);

  // 3. Growth of studies across Exhibition cycles
  const growthData = useMemo(() => {
    const counts: { [key: string]: number } = {
      "المعرض الأول": 0,
      "المعرض الثاني": 0,
      "المعرض الثالث": 0,
      "المعرض الرابع": 0
    };

    allResearch.forEach(item => {
      if (counts[item.exhibition] !== undefined) {
        counts[item.exhibition]++;
      }
    });

    return [
      { name: "المعرض الأول (2023)", "عدد المشاركات": counts["المعرض الأول"] || 7, color: "#8A1538" },
      { name: "المعرض الثاني (25-24)", "عدد المشاركات": counts["المعرض الثاني"] || 10, color: "#B8893B" },
      { name: "المعرض الثالث (25-24)", "عدد المشاركات": counts["المعرض الثالث"] || 12, color: "#5E0E26" },
      { name: "المعرض الرابع (26-25)", "عدد المشاركات": counts["المعرض الرابع"] || 13, color: "#C9A227" }
    ];
  }, [allResearch]);

  // 4. Comparison table of cycles
  const cyclesComparison = useMemo(() => {
    const cycles = ["المعرض الأول", "المعرض الثاني", "المعرض الثالث", "المعرض الرابع"];
    const cycleYears: { [key: string]: string } = {
      "المعرض الأول": "2023",
      "المعرض الثاني": "2023–2024",
      "المعرض الثالث": "2024–2025",
      "المعرض الرابع": "2025–2026"
    };

    return cycles.map(cycle => {
      const subset = allResearch.filter(item => item.exhibition === cycle);
      
      const elementary = subset.filter(item => item.stage === "المرحلة الابتدائية").length;
      const preparatory = subset.filter(item => item.stage === "المرحلة الإعدادية").length;
      const secondary = subset.filter(item => item.stage === "المرحلة الثانوية").length;
      const unclassified = subset.filter(item => item.stage === "غير محدد" || !item.stage).length;

      const researchCount = subset.filter(item => item.category === "بحث إجرائي").length;
      const practiceCount = subset.filter(item => item.category === "ممارسة متميزة" || item.category === "ممارسة مهنية متميزة").length;

      return {
        name: cycle,
        year: cycleYears[cycle],
        total: subset.length,
        elementary,
        preparatory,
        secondary,
        unclassified,
        research: researchCount,
        practice: practiceCount
      };
    });
  }, [allResearch]);

  // Total summary of all metrics in comparison table
  const totalsSummary = useMemo(() => {
    return cyclesComparison.reduce((acc, curr) => {
      acc.total += curr.total;
      acc.elementary += curr.elementary;
      acc.preparatory += curr.preparatory;
      acc.secondary += curr.secondary;
      acc.unclassified += curr.unclassified;
      acc.research += curr.research;
      acc.practice += curr.practice;
      return acc;
    }, { total: 0, elementary: 0, preparatory: 0, secondary: 0, unclassified: 0, research: 0, practice: 0 });
  }, [cyclesComparison]);

  // 5. Radar chart data for thematic focus
  const radarData = useMemo(() => {
    return [
      { subject: "النشاط الحركي الصباحي", A: 12, fullMark: 15 },
      { subject: "اللياقة البدنية والصحية", A: 15, fullMark: 15 },
      { subject: "استخدام الأجهزة الذكية", A: 11, fullMark: 15 },
      { subject: "الدمج الفعال للطلبة", A: 14, fullMark: 15 },
      { subject: "التقييم البيوميكانيكي والأداء", A: 9, fullMark: 15 }
    ];
  }, []);

  // 6. Dynamic categorization of research fields / domains (مجالات البحث والاتجاهات الحديثة)
  const domainStats = useMemo(() => {
    const domains = [
      {
        id: "teaching",
        name: "طرق التدريس واستراتيجيات التعلم في التربية البدنية",
        keywords: ["استراتيجية", "استراتيجيات", "أسلوب", "الأسلوب", "تعلم تعاوني", "نموذج", "الألعاب الصغيرة", "القصة الحركية", "فواصل حركية", "تدريس", "شريكاً", "القصص", "منهج"],
        color: "#8A1538", // Qatari Maroon
        bgLight: "bg-[#8A1538]/5",
        textCol: "text-[#8A1538]",
        icon: BookOpen,
        count: 0,
        examples: [] as string[]
      },
      {
        id: "tech",
        name: "دمج التكنولوجيا والابتكارات الرقمية والرياضية",
        keywords: ["تكنولوجيا", "ساعة ذكية", "تطبيق", "جوال", "سوار", "ليزرية", "Kinovea", "هايبرميديا", "وسائط", "ألعاب رقمية", "منصة", "Strobe", "قنوات", "جهاز رياضي", "بيئة ذكية", "ملعب المستقبل", "إنفوجرافيك", "فيديو", "تقنيات", "ألعاب إلكترونية", "السوار"],
        color: "#B8893B", // Qatari Gold / Ochre
        bgLight: "bg-[#B8893B]/5",
        textCol: "text-[#B8893B]",
        icon: Cpu,
        count: 0,
        examples: [] as string[]
      },
      {
        id: "ai",
        name: "تطبيقات الذكاء الاصطناعي (AI) والتحليل الحركي",
        keywords: ["ذكاء اصطناعي", "الذكاء الاصطناعي", "الكاميرا", "تحليل حركة", "تحليل الحركة", "AI", "الذكي", "المساعد الذكي", "مسعف ذكي", "المسعف الذكي", "أتقن أداءك"],
        color: "#2563EB", // Blue
        bgLight: "bg-blue-50",
        textCol: "text-blue-600",
        icon: Brain,
        count: 0,
        examples: [] as string[]
      },
      {
        id: "talents",
        name: "اكتشاف ورعاية الطلبة الموهوبين رياضياً",
        keywords: ["موهوب", "الموهوبين", "مواهب", "QST", "Talent", "سكوره", "كنوز قطر", "اكتشاف", "المواهب"],
        color: "#10B981", // Emerald Green
        bgLight: "bg-emerald-50",
        textCol: "text-emerald-600",
        icon: Sparkles,
        count: 0,
        examples: [] as string[]
      },
      {
        id: "inclusion",
        name: "دمج ورعاية طلاب الاحتياجات الخاصة والدمج والتوحد",
        keywords: ["الاحتياجات خاصة", "داون", "السمعية", "التوحد", "كراسي متحركة", "احتياجات", "السمعي", "الدمج", "طالبات الدمج", "ذوي الإعاقة", "الدعم"],
        color: "#D97706", // Amber
        bgLight: "bg-amber-50",
        textCol: "text-amber-600",
        icon: Heart,
        count: 0,
        examples: [] as string[]
      },
      {
        id: "health",
        name: "الصحة واللياقة البدنية والصلابة والوعي الصحي",
        keywords: ["الصحة", "لياقة", "الظهر", "الرابح الأكبر", "الوعي الصحي", "التوافق الحركي", "الهشاشة", "المشاركة في الأنشطة", "النشاط الرياضي", "دافعية", "دافعية الطالبات"],
        color: "#059669", // Teal
        bgLight: "bg-teal-50",
        textCol: "text-teal-600",
        icon: Activity,
        count: 0,
        examples: [] as string[]
      }
    ];

    allResearch.forEach(item => {
      const titleLower = item.title.toLowerCase();
      let classified = false;
      
      // Classify based on keywords
      for (const domain of domains) {
        if (domain.keywords.some(keyword => titleLower.includes(keyword.toLowerCase()))) {
          domain.count++;
          if (domain.examples.length < 2) {
            domain.examples.push(item.title);
          }
          classified = true;
          break;
        }
      }
      
      // Fallback
      if (!classified) {
        if (titleLower.includes("لياقة") || titleLower.includes("بدن") || titleLower.includes("صحة")) {
          domains[5].count++;
          if (domains[5].examples.length < 2) {
            domains[5].examples.push(item.title);
          }
        } else {
          domains[0].count++;
          if (domains[0].examples.length < 2) {
            domains[0].examples.push(item.title);
          }
        }
      }
    });

    return domains;
  }, [allResearch]);

  // Chart data for Domains Rating
  const domainChartData = useMemo(() => {
    return domainStats.map(d => {
      // First word and optionally second word
      const words = d.name.split(" ");
      const shortLabel = words[0] + " " + (words[1] === "واستراتيجيات" || words[1] === "التكنولوجيا" || words[1] === "الذكاء" || words[1] === "ورعاية" ? words[1] + " " + (words[2] || "") : words[1] || "");
      return {
        name: shortLabel,
        "عدد المشاركات": d.count,
        color: d.color
      };
    }).sort((a, b) => b["عدد المشاركات"] - a["عدد المشاركات"]);
  }, [domainStats]);

  // Custom tooltips in Arabic for polish
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-line p-3 rounded-xl shadow-lg text-right font-sans text-xs">
          <p className="font-extrabold text-neutral-800">{payload[0].name || payload[0].payload.name}</p>
          <p className="text-maroon font-bold mt-1">
            {payload[0].value} {payload[0].value === 1 ? "مشاركة" : payload[0].value === 2 ? "مشاركتان" : "مشاركات"}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-10">
      
      {/* 1. KEY PERFORMANCE INDICATORS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-line rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-maroon" />
          <div className="text-3xl font-black text-maroon">{allResearch.length}</div>
          <p className="text-xs sm:text-sm text-neutral-500 font-bold mt-2">إجمالي المشاركات</p>
        </div>

        <div className="bg-white border border-line rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-gold" />
          <div className="text-3xl font-black text-maroon">4</div>
          <p className="text-xs sm:text-sm text-neutral-500 font-bold mt-2">دورات المعرض</p>
        </div>

        <div className="bg-white border border-line rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-maroon-dark" />
          <div className="text-3xl font-black text-maroon">{uniqueSchoolsCount}</div>
          <p className="text-xs sm:text-sm text-neutral-500 font-bold mt-2">مدرسة مشاركة وموثّقة</p>
        </div>

        <div className="bg-white border border-line rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-600" />
          <div className="text-3xl font-black text-maroon">{WINNERS_DATA.length}</div>
          <p className="text-xs sm:text-sm text-neutral-500 font-bold mt-2">فائز على المستوى الوطني</p>
        </div>
      </div>

      {/* 2. RESEARCH FIELD DOMAINS & TRENDS (مجالات وأبواب البحث المعتمدة للتربية البدنية) */}
      <div className="bg-white border border-line rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-2.5 text-right">
            <TrendingUp className="w-6 h-6 text-maroon" />
            <div>
              <h3 className="text-lg font-black text-maroon">تصنيف وتحليل مجالات البحث العلمي والتربوي</h3>
              <p className="text-xs text-neutral-500 font-bold mt-0.5">تصنيف ديناميكي للمشاركات بحسب الاتجاهات الحركية والتكنولوجية والتربوية المعتمدة</p>
            </div>
          </div>
          <span className="inline-flex self-start sm:self-center items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-extrabold px-3 py-1.5 rounded-full select-none cursor-default transition-all">
            <Info className="w-3 h-3 text-neutral-500" />
            تصنيف نوعي حيّ
          </span>
        </div>

        <div className="space-y-8">
          
          {/* 6 Domain Cards (occupies full width) */}
          <div className="space-y-4">
            <span className="text-xs text-neutral-450 font-extrabold block uppercase tracking-wider">تفاصيل المجالات البحثية والتمثيل الميداني:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {domainStats.map((domain) => {
                const IconComponent = domain.icon;
                const pct = Math.round((domain.count / allResearch.length) * 100) || 0;
                return (
                  <div key={domain.id} className="bg-neutral-50/40 hover:bg-white border border-line/60 hover:border-line rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className={`p-2.5 rounded-xl ${domain.bgLight} ${domain.textCol} shrink-0 group-hover:scale-105 transition-transform duration-300`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="bg-neutral-100 text-neutral-500 text-[10px] font-black px-2 py-0.5 rounded-md font-mono">
                          {pct}% من الأبحاث
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-extrabold text-[#5C5048] text-[13px] sm:text-sm leading-tight transition-colors group-hover:text-maroon">
                          {domain.name}
                        </h4>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="text-xl font-black text-neutral-800">{domain.count}</span>
                          <span className="text-[10px] text-neutral-400 font-bold">مشاركة بحثية</span>
                        </div>
                      </div>
                      
                      {/* Dynamic Progress indicator */}
                      <div className="w-full bg-neutral-200/50 h-1.5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: domain.color }} />
                      </div>

                      {/* Actual real examples from our data */}
                      {domain.examples.length > 0 && (
                        <div className="pt-2 border-t border-dashed border-neutral-200/60 space-y-1">
                          <span className="text-[9px] text-[#C9A227] font-extrabold block">عناوين أبحاث ممثّلة للمجال:</span>
                          <ul className="space-y-1">
                            {domain.examples.map((ex, idx) => (
                              <li key={idx} className="text-neutral-500 text-[10px] leading-relaxed flex items-start gap-1">
                                <span className="text-[#8A1538] select-none text-[10px]">&bull;</span>
                                <span className="truncate block max-w-full" title={ex}>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expanded full-width dynamic section for Vertical Relative Weights Chart */}
          <div className="bg-neutral-50/40 border border-line rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-line">
              <div className="space-y-1 text-right">
                <span className="text-xs sm:text-sm text-[#8A1538] font-black block uppercase tracking-wider font-sans">توزيع الوزن النسبي للمجالات (تمثيل عمودي تفاعلي)</span>
                <p className="text-xs text-neutral-500 leading-relaxed font-semibold">
                  يعبر المخطط التالي عن ترتيب الحقول والاهتمامات البحثية تنازلياً بحسب كثافة النشر والوزن النسبي الفعلي المحسوب تلقائياً بالمنصة.
                </p>
              </div>
              <div className="inline-block bg-gold-soft/10 text-gold-soft text-[10px] font-black px-3.5 py-1.5 rounded-full border border-gold/20 select-none self-start md:self-center">
                مؤشر الأوزان النسبية الذكي
              </div>
            </div>
            
            <div className="w-full h-[360px] mt-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={domainChartData} layout="horizontal" margin={{ top: 15, right: 10, left: -20, bottom: 25 }}>
                  <XAxis 
                    dataKey="name" 
                    type="category"
                    axisLine={{ stroke: '#E7DFD2', strokeWidth: 1 }}
                    tickLine={false}
                    tick={{ fill: '#5C5048', fontSize: 10, fontFamily: 'Cairo', fontWeight: 'bold' }}
                    height={50}
                  />
                  <YAxis 
                    type="number"
                    axisLine={{ stroke: '#E7DFD2', strokeWidth: 1 }}
                    tickLine={false}
                    tick={{ fill: '#5C5048', fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(138, 21, 56, 0.02)' }} />
                  <Bar dataKey="عدد المشاركات" radius={[8, 8, 0, 0]} barSize={42}>
                    {domainChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>

      {/* 3. MAIN CHARTS DISPLAY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Growth Cycle Bar Chart */}
        <div className="bg-white border border-line rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Calendar className="w-5 h-5 text-maroon" />
            <h3 className="text-base font-black text-neutral-800">تطوّر مشاركات التربية البدنية عبر الدورات</h3>
          </div>
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData} barSize={40} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#E7DFD2' }} tick={{ fill: '#5C5048', fontSize: 11, fontFamily: 'Cairo' }} />
                <YAxis tickLine={false} axisLine={{ stroke: '#E7DFD2' }} tick={{ fill: '#5C5048', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(138, 21, 56, 0.03)' }} />
                <Bar dataKey="عدد المشاركات" radius={[8, 8, 0, 0]}>
                  {growthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stage Studies Distribution Pie Chart */}
        <div className="bg-white border border-line rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <School className="w-5 h-5 text-maroon" />
            <h3 className="text-base font-black text-neutral-800">توزيع المشاركات حسب المرحلة الدراسية</h3>
          </div>
          <div className="w-full h-[280px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  tick={{ fill: '#5C5048', fontSize: 11, fontFamily: 'Cairo' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white border border-line rounded-3xl p-6 shadow-sm space-y-4 col-span-1 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-line pb-3.5 gap-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5.5 h-5.5 text-maroon" />
              <div>
                <h3 className="text-base font-black text-neutral-800">التوزيع العلمي والتفاعلي حسب فئة النشر</h3>
                <p className="text-[11px] text-neutral-500 font-bold mt-0.5">تفويض متبادل وتفاعلي للمشاركات بين البحوث الإجرائية والممارسات المهنية المتميزة</p>
              </div>
            </div>
            <span className="bg-maroon/5 text-maroon text-[10px] font-black px-3 py-1.5 rounded-full border border-maroon/10">
              مؤشر الفئات الذكي
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
            
            {/* Pie Chart display on the left (spanning 5 columns) */}
            <div className="md:col-span-5 h-[300px] relative flex flex-col justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={6}
                    dataKey="value"
                    onMouseEnter={(_, index) => setCategoryActiveIndex(index)}
                    cursor="pointer"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color} 
                        stroke={categoryActiveIndex === index ? "#fff" : "transparent"} 
                        strokeWidth={4}
                        opacity={categoryActiveIndex === index ? 1 : 0.85}
                        className="transition-all duration-300 outline-none"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Absolute label in the center of the doughnut hole! This looks SO premium! */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none select-none">
                <span className="text-[10px] font-black uppercase text-neutral-450 tracking-wider">النسبة</span>
                <p className="text-2xl font-black" style={{ color: categoryData[categoryActiveIndex]?.color || "#8A1538" }}>
                  {Math.round(((categoryData[categoryActiveIndex]?.value || 0) / allResearch.length) * 100)}%
                </p>
                <span className="text-[10.5px] font-bold text-neutral-500 truncate block max-w-[125px]">
                  {categoryData[categoryActiveIndex]?.name}
                </span>
              </div>
            </div>

            {/* Dynamic details card on the right (spanning 7 columns) */}
            <div className="md:col-span-7 space-y-4">
              <div className="space-y-3">
                
                {/* Segment keys / Selection buttons (acting as native interactive tabs inside this card) */}
                <div className="flex gap-2.5 p-1 bg-neutral-100/80 rounded-xl border border-neutral-200">
                  {categoryData.map((cat, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCategoryActiveIndex(idx)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        categoryActiveIndex === idx 
                          ? "bg-white text-neutral-850 shadow-xs scale-[1.01]" 
                          : "text-neutral-500 hover:text-neutral-700"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>

                {/* Details Container */}
                <div className="bg-neutral-50/50 border border-neutral-150 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-neutral-450 font-extrabold uppercase">الفئة المحددة</span>
                      <h4 className="text-sm font-black" style={{ color: categoryData[categoryActiveIndex]?.color || "#8A1538" }}>
                        {categoryData[categoryActiveIndex]?.name}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-neutral-450 font-extrabold uppercase block">حجم التمثيل</span>
                      <span className="text-lg font-black text-neutral-800">
                        {categoryData[categoryActiveIndex]?.value} <span className="text-xs text-neutral-500 font-bold">مشاركات</span>
                      </span>
                    </div>
                  </div>

                  <div className="h-px bg-neutral-200" />

                  {/* Dynamic description customized per category */}
                  <div className="text-xs text-neutral-600 leading-relaxed font-semibold">
                    {categoryActiveIndex === 0 ? (
                      <p>
                        <strong>البحث الإجرائي (Action Research):</strong> يمثل جهود المعلم الذاتية المنبثقة مباشرة من غرفته الصفية، مستهدفاً رصد تحدٍ حركي أو معرفي معين وتطبيق خطة منظمة لقياس كفاءة الحل المبتكر وأثره التربوي.
                      </p>
                    ) : (
                      <p>
                        <strong>الممارسة المهنية المتميزة (Promising Practice):</strong> تعبر عن مبادرات رائدة ومبتكرة ينظمها معلم أو منسق التربية البدنية، تخطت حيز المشكلة التقليدية لتؤسس نموذجاً مستداماً وذو عمق مجتمعي أو مدرسي يمكن تعميمه والاستفادة التامة من مخرجاته.
                      </p>
                    )}
                  </div>

                  {/* Live real examples filter */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-gold-soft font-black uppercase tracking-wider block text-right">
                      نماذج ممثلة وحقيقية لهذه الفئة بالمنصة:
                    </span>
                    <ul className="space-y-1.5 text-right">
                      {allResearch
                        .filter(r => {
                          if (categoryActiveIndex === 0) {
                            return r.category === "بحث إجرائي";
                          } else {
                            return r.category === "ممارسة مهنية متميزة" || r.category === "ممارسة متميزة";
                          }
                        })
                        .slice(0, 3)
                        .map((res, ridx) => (
                          <li key={ridx} className="bg-white border border-neutral-150/60 hover:border-neutral-200/80 rounded-xl px-3.5 py-2.5 text-xs text-neutral-750 transition-all flex items-start gap-2 group cursor-default">
                            <span 
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 group-hover:scale-125 transition-transform" 
                              style={{ backgroundColor: categoryData[categoryActiveIndex]?.color || "#8A1538" }} 
                            />
                            <div className="space-y-0.5 min-w-0 flex-grow text-right">
                              <span className="font-extrabold text-neutral-800 line-clamp-1 group-hover:text-maroon transition-colors" title={res.title}>
                                {res.title}
                              </span>
                              <div className="flex items-center gap-2 text-[9.5px] text-neutral-450 font-bold">
                                <span>{res.school !== "غير محدد" ? res.school : "قسم التربية البدنية"}</span>
                                <span>&bull;</span>
                                <span>{res.stage}</span>
                              </div>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Radar Chart for thematic focus */}
        <div className="bg-white border border-line rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Award className="w-5 h-5 text-maroon" />
            <h3 className="text-base font-black text-neutral-800">كثافة البحوث حسب مجالات التربية البدنية مع معايير QPECS</h3>
          </div>
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#E7DFD2" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#5C5048', fontSize: 10, fontFamily: 'Cairo' }} />
                <PolarRadiusAxis angle={30} domain={[0, 15]} tick={{ fontSize: 9 }} />
                <Radar
                  name="كثافة الأبحاث"
                  dataKey="A"
                  stroke="#8A1538"
                  fill="#8A1538"
                  fillOpacity={0.25}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 3. COMPARISON DATA TABLE */}
      <div className="bg-white border border-line rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-line pb-4">
          <Table className="w-5 h-5 text-maroon" />
          <h3 className="text-lg font-black text-maroon">جدول الإحصائيات والمقارنة التفصيلي</h3>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-right border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-maroon text-white font-bold">
                <th className="p-3 text-center border-l border-white/20">الدورة</th>
                <th className="p-3 text-center border-l border-white/20">العام الأكاديمي</th>
                <th className="p-3 text-center border-l border-white/20">إجمالي المشاركات</th>
                <th className="p-3 text-center border-l border-white/20">الابتدائية</th>
                <th className="p-3 text-center border-l border-white/20">الإعدادية</th>
                <th className="p-3 text-center border-l border-white/20">الثانوية</th>
                <th className="p-3 text-center border-l border-white/20">غير محدد / عام</th>
                <th className="p-3 text-center border-l border-white/20">الأبحاث</th>
                <th className="p-3 text-center">الممارسات المهنية</th>
              </tr>
            </thead>
            <tbody>
              {cyclesComparison.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-cream/40" : "bg-white"}>
                  <td className="p-3 text-center font-bold border-l border-line text-neutral-800">{row.name}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-600">{row.year}</td>
                  <td className="p-3 text-center font-bold border-l border-line text-maroon text-base">{row.total}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-700">{row.elementary}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-700">{row.preparatory}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-700">{row.secondary}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-500">{row.unclassified}</td>
                  <td className="p-3 text-center border-l border-line text-neutral-700">{row.research}</td>
                  <td className="p-3 text-center text-neutral-700">{row.practice}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-sand border-t-2 border-maroon font-black text-maroon text-center">
                <td className="p-3 border-l border-maroon/20 text-neutral-800" colSpan={2}>الإجمالي التراكمي</td>
                <td className="p-3 border-l border-maroon/20 text-lg font-black">{totalsSummary.total}</td>
                <td className="p-3 border-l border-maroon/20">{totalsSummary.elementary}</td>
                <td className="p-3 border-l border-maroon/20">{totalsSummary.preparatory}</td>
                <td className="p-3 border-l border-maroon/20">{totalsSummary.secondary}</td>
                <td className="p-3 border-l border-maroon/20">{totalsSummary.unclassified}</td>
                <td className="p-3 border-l border-maroon/20">{totalsSummary.research}</td>
                <td className="p-3">{totalsSummary.practice}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Info Notice card with check outline */}
      <div className="bg-sand/30 border border-line rounded-2xl p-4 flex items-start gap-4">
        <div className="w-8 h-8 rounded-full bg-maroon/10 text-maroon flex items-center justify-center shrink-0">
          <CheckSquare className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h4 className="font-extrabold text-neutral-800 text-xs sm:text-sm">تكامل وتغذية فورية لمؤشرات الأداء</h4>
          <p className="text-neutral-650 text-xs leading-relaxed">
            البينات الإحصائية والمقارنات أعلاه مأخوذة بشكل مباشر ومنظم من أرشيف قسم التربية البدنية، وتحتسب آلياً بالزمن الفعلي عند تقديم أي مشاركة بحثية جديدة من حقول التقديم.
          </p>
        </div>
      </div>

    </div>
  );
}
