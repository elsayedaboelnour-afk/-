import React, { useState, useEffect, useRef, useMemo } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
  BookOpen,
  Award,
  Bot,
  Sparkles,
  PlusCircle,
  Search,
  Building2,
  User,
  GraduationCap,
  Trash2,
  Download,
  Eye,
  Send,
  Upload,
  CheckCircle2,
  Compass,
  FileText,
  AlertCircle,
  HelpCircle,
  Check,
  ChevronRight,
  Info,
  BarChart3,
  Copy,
  Heart
} from "lucide-react";
import { ARCHIVE_DATA, WINNERS_DATA, ResearchItem, WinnerItem } from "./data";
import ResearchStats from "./components/ResearchStats";

// Rubric criteria as laid out by Ministry workshop
const RUBRIC_CATEGORIES = [
  {
    id: "cat1",
    title: "1. مشكلة البحث وتحديدها (36 درجة)",
    desc: "تشمل المقدمة، الأهمية، الأهداف، التأمل الذاتي، صياغة المشكلة، الأدلة، الإطار المرجعي والفرضيات.",
    items: [
      { key: "c1", label: "مقدمة البحث محدد فيها دوافع القيام بالبحث بوضوح" },
      { key: "c2", label: "توضيح أهمية البحث بشكل مقنع نظرياً وميدانياً" },
      { key: "c3", label: "صياغة أهداف البحث العملية بدقة قابلة للتقييم والأثر" },
      { key: "c4", label: "توضيح عميق للشعور بالمشكلة وإدراكها (التأمل الذاتي للمعلّم)" },
      { key: "c5", label: "صوغ المشكلة بشكل صحيح ولغوي سليم يحمل المتغيرات" },
      { key: "c6", label: "تحليل أبعاد المشكلة بدقة وعرض الأدلة الموثقة على وجودها" },
      { key: "c7", label: "تقديم إطار نظري كافٍ وتضمين دراسات سابقة تدعم التوجه" },
      { key: "c8", label: "توضيح التوقعات والفرضيات العلمية للأثر المرجو بدرس التربية البدنية" },
      { key: "c9", label: "وصف وافٍ لأدوات القياس وعلاقتها بالمؤشرات والتوصل للبيانات" }
    ]
  },
  {
    id: "cat2",
    title: "2. الخطة العلاجية والمنهجية (12 درجة)",
    desc: "تصميم الخطة الإجرائية، خطوات التنفيذ، أصالة العمل وتعديله.",
    items: [
      { key: "c10", label: "تصميم خطة إجرائية متقنة لاختبار الفرضيات ووصف آلية التطبيق بدرس التربية البدنية" },
      { key: "c11", label: "تنظيم الإجراءات التنفيذية والبدائل وتوضيح الخطة الزمنية للمتابعة" },
      { key: "c12", label: "أصالة وملاءمة الإجراءات العملية ونأيها عن الاقتباس التقليدي" }
    ]
  },
  {
    id: "cat3",
    title: "3. النتائج ومناقشتها والتحسين المستمر (20 درجة)",
    desc: "عرض البيانات، التحليل الإحصائي، التأمل البعدي والتوصيات المستقبلية.",
    items: [
      { key: "c13", label: "تقديم وعرض البيانات الحيوية المستقاة بطرق واضحة ومبوبة جلياً" },
      { key: "c14", label: "مناقشة وتفنيد نتائج البحث في ضوء الفرضيات وسياقاتها بشكل موضوعي" },
      { key: "c15", label: "تقييم النتائج الحركية والسلوكية بموضوعية تامة (التأمل البعدي للمعلم الممارس)" },
      { key: "c16", label: "استخلاص استنتاجات نهائية صحيحة مبنية أساساً على المعطيات بالملعب" },
      { key: "c17", label: "تصميم خطة معلنة ومبرهنة لمتابعة واستدامة التدابير العلاجية الناتجة" }
    ]
  },
  {
    id: "cat4",
    title: "4. المراجع والتوثيق العلمي (8 درجات)",
    desc: "حداثة المصادر الرياضية وصحة التوثيق العلمي بالمتن.",
    items: [
      { key: "c18", label: "اتسام المصادر بالحداثة، الارتباط الوثيق ببرامج التعليم الحركي، وتوثيقها العلمي" },
      { key: "c19", label: "صحة التوثيق العلمي السليم بداخل ثنايا المتن والمحتوى بانسجام (طريقة APA)" }
    ]
  },
  {
    id: "cat5",
    title: "5. ملاحق وإثباتات البحث (4 درجات)",
    desc: "استبيانات، استمارات قيام بالاختبار وعينات بطاقات الملاحظة.",
    items: [
      { key: "c20", label: "إرفاق نماذج موثقة ومطابقة من الاختبارات، الفحوصات، الاستبيانات وعينات اليوميات" }
    ]
  },
  {
    id: "cat6",
    title: "6. العرض ونقاش لجنة التحكيم (20 درجة)",
    desc: "ثقة الباحث، وضوح تسلسل الأفكار والقدرة على الإقناع الفني بالملعب.",
    items: [
      { key: "c21", label: "الباحث يظهر فهماً عميقاً ومثبتاً لكافة تفاصيل ومراحل تطبيقه للبحث الإجرائي" },
      { key: "c22", label: "سلاسة وعرض المعلومات بتسلسل منطقي جذاب ومثمر للجنة التحكيم" },
      { key: "c23", label: "وضوح معالم المجهود الذاتي الملحوظ للمعلم في صياغة وبناء أدواته الرياضية وتدريبه" },
      { key: "c24", label: "امتلاك الباحث ناصية الحجج والقدرة المتميزة على الاستدلال والإقناع للجنة" },
      { key: "c25", label: "جودة العرض التوضيحي والشرائح شكلاً وتنظيماً وصياغة لغوية" }
    ]
  }
];

interface SavedSubmission {
  id: string;
  t: string; // Title
  n: string; // Researcher
  sc: string; // School
  s: string; // Stage
  problem: string; // Problem
  question: string; // Question
  goals: string; // Goals
  date: string;
  pdfName: string;
  pdfSize: string;
}

export default function App() {
  // Navigation active tab State
  const [activeTab, setActiveTab] = useState<"home" | "archive" | "submit" | "winners" | "bot" | "stats" | "favorites">("home");

  // Favorites list state (holds unique titles of favorited research items)
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("pe_research_favorites");
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  }, []);

  // Toggle favorite function
  const toggleFavorite = (title: string) => {
    let updated: string[];
    if (favorites.includes(title)) {
      updated = favorites.filter((t) => t !== title);
      triggerToast("تمت إزالة البحث من المفضلة 🤍");
    } else {
      updated = [...favorites, title];
      triggerToast("تمت إضافة البحث إلى المفضلة ❤️");
    }
    setFavorites(updated);
    try {
      localStorage.setItem("pe_research_favorites", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save favorites", e);
    }
  };

  // Archives filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterExh, setFilterExh] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterStage, setFilterStage] = useState("");

  // Submissions lists State from localStorage
  const [submissions, setSubmissions] = useState<SavedSubmission[]>([]);
  
  // Submission Form State
  const [formTitle, setFormTitle] = useState("");
  const [formName, setFormName] = useState("");
  const [formSchool, setFormSchool] = useState("");
  const [formStage, setFormStage] = useState("");
  const [formProblem, setFormProblem] = useState("");
  const [formQuestion, setFormQuestion] = useState("");
  const [formGoals, setFormGoals] = useState("");
  const [pickedFile, setPickedFile] = useState<{ name: string; size: string } | null>(null);

  // Rubric Scores State for Self Evaluation (25 criteria grouped into 6 categories)
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({
    // Category 1: مشكلة البحث (9 items)
    c1: 4, c2: 4, c3: 4, c4: 4, c5: 4, c6: 4, c7: 3, c8: 4, c9: 4,
    // Category 2: الخطة العلاجية (3 items)
    c10: 4, c11: 4, c12: 4,
    // Category 3: النتائج (5 items)
    c13: 4, c14: 3, c15: 4, c16: 4, c17: 4,
    // Category 4: المراجع (2 items)
    c18: 3, c19: 4,
    // Category 5: الملاحق (1 item)
    c20: 4,
    // Category 6: العرض (5 items)
    c21: 4, c22: 4, c23: 4, c24: 3, c25: 4
  });

  const [activeRefTab, setActiveRefTab] = useState<"chat" | "guidelines" | "rubric" | "formatting">("chat");
  const [expandedRubricCat, setExpandedRubricCat] = useState<string | null>(null);

  // Modal State for viewing specific submission details
  const [selectedSubmission, setSelectedSubmission] = useState<SavedSubmission | null>(null);

  // Chatbot state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([
    {
      role: "bot",
      text: "مرحباً بك في فضائك المعرفي المخصص! أنا **مستشار البحث الإجرائي الذكي** لقسم التربية البدنية بوزارة التربية والتعليم والتعليم العالي بدولة قطر.\n\nيسعدني جداً مساعدتك في صياغة مشكلة البحث، تحديد الأسئلة أو الأهداف الإجرائية، واقتراح مقاييس الأداء وأدوات جمع البيانات الميدانية لحصة التربية البدنية. ما المساعدة التي تحتاجها اليوم؟"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Global notifications (toast)
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Toast trigger helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  // Copy response text helper
  const handleCopyText = (text: string, index: number) => {
    // Strip markdown bold tags ** for a cleaner copied raw text experience if desired, 
    // but preserving is also fine. Let's clean it up slightly or just copy it straight.
    const cleanText = text.replace(/\*\*/g, "");
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cleanText)
        .then(() => {
          setCopiedIndex(index);
          triggerToast("تم نسخ نص الإحصائية أو الإجابة بنجاح! 📋");
          setTimeout(() => setCopiedIndex(null), 2000);
        })
        .catch(() => {
          fallbackCopyText(cleanText, index);
        });
    } else {
      fallbackCopyText(cleanText, index);
    }
  };

  const fallbackCopyText = (text: string, index: number) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      // Avoid scrolling to bottom
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      if (successful) {
        setCopiedIndex(index);
        triggerToast("تم نسخ نص الإجابة بنجاح! 📋");
        setTimeout(() => setCopiedIndex(null), 2000);
      } else {
        triggerToast("عذراً، فشل نسخ الإجابة.");
      }
    } catch (err) {
      triggerToast("عذراً، لم نتمكن من نسخ النص.");
    }
  };

  // Load submissions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("pe_submissions_index");
      if (stored) {
        setSubmissions(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load submissions", e);
    }
  }, []);

  // Auto scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isTyping]);

  // Archive filtered selector
  const filteredArchive = useMemo(() => {
    return ARCHIVE_DATA.filter((item) => {
      const matchText =
        !searchQuery ||
        item.t.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.n.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sc.toLowerCase().includes(searchQuery.toLowerCase());
      const matchExh = !filterExh || item.exh === filterExh;
      const matchCat = !filterCat || item.cat === filterCat;
      const matchStage = !filterStage || item.s === filterStage;
      return matchText && matchExh && matchCat && matchStage;
    });
  }, [searchQuery, filterExh, filterCat, filterStage]);

  // Available Filter Option Extraction
  const exhibitionOptions = useMemo(() => ["المعرض الرابع", "المعرض الثالث", "المعرض الثاني", "المعرض الأول"], []);
  const categoryOptions = useMemo(() => [
    { value: "بحث", label: "أبحاث إجرائية" },
    { value: "ممارسة", label: "ممارسات مهنية متميزة" }
  ], []);
  const stageOptions = useMemo(() => [
    "المرحلة الابتدائية",
    "المرحلة الإعدادية",
    "المرحلة الثانوية"
  ], []);

  // Handle Mock File selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        triggerToast("عذراً، يجب اختيار ملف بصيغة PDF فقط.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        triggerToast("عذراً، حجم الملف يجب أن يكون أقل من 5 ميجابايت.");
        return;
      }
      setPickedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      });
      triggerToast("تم تحميل المسودة بنجاح وبشكل آمن.");
    }
  };

  // Submit proposal handling
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle || !formName || !formSchool || !formStage || !formProblem || !formQuestion || !formGoals) {
      triggerToast("يرجى ملء جميع الحقول الإلزامية المطلوبة.");
      return;
    }

    if (!pickedFile) {
      triggerToast("يرجى اختيار وإرفاق ملف البحث بصيغة PDF.");
      return;
    }

    const newSub: SavedSubmission = {
      id: `sub_${Date.now()}`,
      t: formTitle,
      n: formName,
      sc: formSchool,
      s: formStage,
      problem: formProblem,
      question: formQuestion,
      goals: formGoals,
      date: new Date().toLocaleDateString("ar-QA"),
      pdfName: pickedFile.name,
      pdfSize: pickedFile.size
    };

    const updated = [newSub, ...submissions];
    setSubmissions(updated);
    localStorage.setItem("pe_submissions_index", JSON.stringify(updated));

    // Reset Form Fields
    setFormTitle("");
    setFormName("");
    setFormSchool("");
    setFormStage("");
    setFormProblem("");
    setFormQuestion("");
    setFormGoals("");
    setPickedFile(null);

    triggerToast("تم استلام مسودة بحثك العلمي وحفظها للمراجعة الأولية والتقييم.");
  };

  // Delete submission
  const handleDeleteSubmission = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("هل أنت متأكد من رغبتك في حذف مسودة هذا البحث؟")) return;

    const updated = submissions.filter((s) => s.id !== id);
    setSubmissions(updated);
    localStorage.setItem("pe_submissions_index", JSON.stringify(updated));
    triggerToast("تم حذف مسودة البحث من جهازك.");
  };

  // Export filtered archive to formatted PDF
  const exportToPDF = () => {
    if (filteredArchive.length === 0) {
      triggerToast("لا توجد أبحاث حالية لتصديرها طبقاً للفلاتر المحددة.");
      return;
    }

    setIsExporting(true);
    triggerToast("جاري تحضير وتوليد ملف الـ PDF... يرجى الانتظار لحين تحميل وحفظ الملف.");

    try {
      // 1. Create temporary off-screen container matching official letterhead
      const template = document.createElement("div");
      template.id = "pdf-export-template";
      template.style.position = "absolute";
      template.style.left = "-9999px";
      template.style.top = "-9999px";
      template.style.width = "980px";
      template.style.backgroundColor = "#FFFFFF";
      template.style.color = "#1F2937";
      template.style.direction = "rtl";
      template.style.padding = "40px";
      template.style.fontFamily = "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

      const formattedDate = new Date().toLocaleDateString("ar-QA", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });

      const rowsCount = filteredArchive.length;
      const rowsHtml = filteredArchive.map((item, index) => {
        const categoryLabel = item.cat === "ممارسة" ? "ممارسة متميزة" : "بحث إجرائي";
        const categoryColor = item.cat === "ممارسة" ? "#10B981" : "#D97706";
        return `
          <tr style="border-bottom: 1px solid #EDF2F7; font-size: 12px;">
            <td style="padding: 12px 10px; text-align: center; font-weight: bold; color: #718096; border: 1px solid #E2E8F0;">${index + 1}</td>
            <td style="padding: 12px 10px; text-align: right; font-weight: 800; color: #1A202C; max-width: 320px; line-height: 1.5; border: 1px solid #E2E8F0;">${item.t}</td>
            <td style="padding: 12px 10px; text-align: right; font-weight: 600; color: #2D3748; border: 1px solid #E2E8F0;">${item.n}</td>
            <td style="padding: 12px 10px; text-align: right; color: #4A5568; max-width: 180px; font-size: 11px; border: 1px solid #E2E8F0;">${item.sc || "—"}</td>
            <td style="padding: 12px 10px; text-align: center; color: #4A5568; font-weight: 600; border: 1px solid #E2E8F0;">${item.s || "—"}</td>
            <td style="padding: 12px 10px; text-align: center; font-weight: 850; color: ${categoryColor}; border: 1px solid #E2E8F0;">
              <span style="background-color: ${item.cat === 'ممارسة' ? '#ECFDF5' : '#FFFBEB'}; padding: 4px 8px; border-radius: 9999px; font-size: 10px; border: 1px solid ${item.cat === 'ممارسة' ? '#A7F3D0' : '#FDE68A'};">
                ${categoryLabel}
              </span>
            </td>
            <td style="padding: 12px 10px; text-align: center; font-weight: 800; color: #8A1538; border: 1px solid #E2E8F0;">${item.exh}</td>
          </tr>
        `;
      }).join("");

      template.innerHTML = `
        <div style="background: linear-gradient(to left, #8A1538, #C9A227); height: 8px; width: 100%; border-radius: 4px 4px 0 0; margin-bottom: 25px;"></div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px double #8A1538; padding-bottom: 20px; margin-bottom: 25px;">
          <div style="display: flex; align-items: center; gap: 15px;">
            <div style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.02)">
              <svg style="width: 100%; height: 100%; color: #8A1538;" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g transform="translate(10, 10)">
                  <path d="M 20 85 C 32 85, 68 75, 88 42 C 65 62, 35 72, 20 85" fill="#8A1538" />
                  <path d="M 80 85 C 68 85, 32 75, 12 42 C 35 62, 65 72, 80 85" fill="#8A1538" />
                  <circle cx="18" cy="87" r="3" fill="#8A1538" />
                  <path d="M 12 81 L 24 93" stroke="#8A1538" stroke-width="2.5" stroke-linecap="round" />
                  <path d="M 8 75 L 22 89" stroke="#8A1538" stroke-width="2" stroke-linecap="round" />
                  <circle cx="82" cy="87" r="3" fill="#8A1538" />
                  <path d="M 88 81 L 76 93" stroke="#8A1538" stroke-width="2.5" stroke-linecap="round" />
                  <path d="M 92 75 L 78 89" stroke="#8A1538" stroke-width="2" stroke-linecap="round" />
                  <circle cx="50" cy="46" r="28" stroke="#8A1538" stroke-width="3" fill="none" />
                  <path d="M 28 54 Q 39 49 50 54 Q 61 49 72 54" stroke="#8A1538" stroke-width="2" stroke-linecap="round" />
                  <path d="M 31 60 Q 40.5 56 50 60 Q 59.5 56 69 60" stroke="#8A1538" stroke-width="1.5" stroke-linecap="round" />
                  <path d="M 36 66 Q 43 63 50 66 Q 57 63 64 66" stroke="#8A1538" stroke-width="1" stroke-linecap="round" />
                  <path d="M 36 50 C 43 53, 57 53, 64 50 L 62 46 H 38 Z" fill="#8A1538" />
                  <path d="M 43 45 L 43 25 L 34 38 Z" fill="#8A1538" />
                  <path d="M 50 45 L 50 20 L 61 35 Z" fill="#8A1538" />
                  <path d="M 50 20 L 54 18 L 50 16 Z" fill="#8A1538" />
                  <path d="M 40 45 C 38 34, 30 28, 24 28 C 30 30, 36 36, 40 45" fill="#8A1538" />
                  <path d="M 38 41 C 33 29, 23 26, 21 28 C 26 31, 33 36, 38 41" fill="#8A1538" />
                  <path d="M 60 45 C 62 34, 70 28, 76 28 C 70 30, 64 36, 60 45" fill="#8A1538" />
                  <path d="M 62 41 C 67 29, 77 26, 79 28 C 74 31, 67 36, 62 41" fill="#8A1538" />
                </g>
              </svg>
            </div>
            <div>
              <h1 style="margin: 0; font-size: 16px; font-weight: 900; color: #8A1538; line-height: 1.3;">وزارة التربية والتعليم والتعليم العالي</h1>
              <h2 style="margin: 1px 0 0 0; font-size: 11px; font-weight: 700; color: #8A1538; letter-spacing: 0.5px;">Ministry of Education and Higher Education</h2>
              <div style="font-size: 9px; color: #718096; font-weight: 600; margin-top: 3px;">دولة قطر &bull; State of Qatar</div>
            </div>
          </div>
          
          <div style="display: flex; align-items: center; gap: 15px; text-align: right;">
            <div>
              <h1 style="margin: 0; font-size: 15px; font-weight: 900; color: #1A202C; line-height: 1.3;">مبادرة البحث الإجرائي بنشاط التربية البدنية</h1>
              <h2 style="margin: 1px 0 0 0; font-size: 11px; font-weight: 700; color: #E30613;">Action Research in Physical Education</h2>
              <div style="font-size: 9px; color: #718096; font-weight: 600; margin-top: 3px;">إدارة التوجيه التربوي &bull; قسم التربية البدنية</div>
            </div>
            <div style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; background: #FEF2F2; border: 1px solid #FEE2E2; border-radius: 12px; padding: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.02)">
              <svg style="width: 100%; height: 100%; color: #E30613;" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g transform="translate(10, 10)">
                  <path d="M 15 85 C 35 95, 85 95, 95 65 C 100 45, 90 25, 75 15" stroke="#E30613" stroke-width="2" stroke-linecap="round" opacity="0.15" />
                  <path d="M 25 75 C 45 85, 80 85, 87 62" stroke="#E30613" stroke-width="3" stroke-linecap="round" opacity="0.3" />
                  <path d="M 12 55 C 35 55, 55 35, 85 18" stroke="#E30613" stroke-width="1.5" stroke-linecap="round" opacity="0.4" />
                  <path d="M 20 62 C 40 62, 58 45, 78 30" stroke="#E30613" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />
                  <circle cx="68" cy="22" r="7" fill="#E30613" />
                  <path d="M 44 48 C 52 42, 62 36, 66 32 C 70 28, 73 30, 70 35 C 62 46, 52 58, 46 66" stroke="#E30613" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M 66 32 L 82 28 C 85 27, 88 29, 87 31 L 80 42" stroke="#E30613" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M 52 42 L 35 46 C 31 47, 28 45, 29 42 L 34 32" stroke="#E30613" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
                  <path d="M 46 66 L 62 82 L 80 82" stroke="#E30613" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M 48 55 C 42 58, 28 58, 20 70" stroke="#E30613" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 25px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #E2E8F0; padding-bottom: 12px;">
            <div>
              <h3 style="margin: 0; font-size: 18px; font-weight: 900; color: #8A1538; letter-spacing: -0.2px;">سجل وتصنيف أبحاث ومشاريع التربية البدنية</h3>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #4A5568; font-weight: 600;">كشف موثق بالممارسات المهنية والأبحاث الإجرائية في الميدان الرياضي المدرسي</p>
            </div>
            <div style="text-align: left; font-size: 10px; color: #4A5568; font-weight: bold; line-height: 1.5;">
              <div>تاريخ التصدير: <span style="color: #1A202C;">${formattedDate}م</span></div>
              <div>إجمالي الأبحاث المندرجة: <span style="color: #8A1538; font-weight: 900; font-size: 12px;">${rowsCount} مشاركة</span></div>
            </div>
          </div>

          <div style="background-color: #F7FAFC; border: 1px solid #E2E8F0; padding: 12px 18px; border-radius: 12px; margin-top: 15px; display: flex; flex-wrap: wrap; gap: 20px; font-size: 11px; font-weight: bold; color: #4A5568;">
            <div style="color: #1A202C; border-left: 2px solid #C9A227; padding-left: 10px;">محددات البحث الحالي:</div>
            <div>&bull; الدورة / المعرض المعلم: <span style="color: #8A1538;">${filterExh || "جميع الدورات والمعارض"}</span></div>
            <div>&bull; الفئة المطلوبة: <span style="color: #8A1538;">${filterCat === "بحث" ? "أبحاث إجرائية فقط" : filterCat === "ممارسة" ? "ممارسات متميزة فقط" : "كل الفئات البحثية"}</span></div>
            <div>&bull; الشريحة الدراسية: <span style="color: #8A1538;">${filterStage || "جميع المراحل التعليمية"}</span></div>
            ${searchQuery ? `<div>&bull; كلمة البحث اليدوي: <span style="color: #8A1538;">"${searchQuery}"</span></div>` : ""}
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <table style="width: 100%; border-collapse: collapse; text-align: right; border: 1px solid #CBD5E1;">
            <thead>
              <tr style="background-color: #8A1538; color: #FFFFFF; font-size: 12px; font-weight: 800;">
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: center; width: 45px;">م</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: right;">عنوان المبادرة الإجرائية / البحث المعتمَد</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: right; width: 150px;">المعِد / الموجه الفني</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: right; width: 200px;">المدرسة المنتسبة</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: center; width: 100px;">الشريحة</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: center; width: 95px;">فئة النشر</th>
                <th style="padding: 12px 10px; border: 1px solid #8A1538; text-align: center; width: 95px;">الدورة</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <div style="margin-top: 40px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 20px; font-size: 10px; color: #718096; font-weight: 600;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div>المنصة الوطنية الموحدة لأبحاث التربية البدنية</div>
            <div style="font-size: 8.5px; color: #A0AEC0;">قسم الاتصال والبحث العلمي والتواصل الميداني</div>
          </div>
          <div style="text-align: center; border: 1px dashed #C9A227; padding: 6px 14px; border-radius: 8px; background-color: #FFFDF5; color: #C9A227; font-weight: 800;">
            ختم الاعتماد الرقمي والتحقق المعتمد الصادر آلياً
          </div>
          <div style="text-align: left;">
            <div>وزارة التربية والتعليم والتعليم العالي</div>
            <div style="font-size: 8.5px; color: #A0AEC0;">إدارة التوجيه التربوي بدولة قطر</div>
          </div>
        </div>

        <div style="background: #8A1538; height: 6px; width: 100%; border-radius: 0 0 4px 4px; margin-top: 25px;"></div>
      `;

      document.body.appendChild(template);

      const opt = {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#FFFFFF"
      };

      html2canvas(template, opt).then((canvas) => {
        const imgWidth = 210; // A4 standard width in mm
        const pageHeight = 297; // A4 standard height in mm
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        
        const imgHeightInMM = (canvasHeight * imgWidth) / canvasWidth;
        
        const pdf = new jsPDF("p", "mm", "a4");
        let heightLeft = imgHeightInMM;
        let position = 0;

        pdf.addImage(canvas, "JPEG", 0, position, imgWidth, imgHeightInMM, undefined, "FAST");
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - imgHeightInMM;
          pdf.addPage();
          pdf.addImage(canvas, "JPEG", 0, position, imgWidth, imgHeightInMM, undefined, "FAST");
          heightLeft -= pageHeight;
        }

        pdf.save(`تقرير-أرشيف-الأبحاث-${new Date().toISOString().slice(0, 10)}.pdf`);
        document.body.removeChild(template);
        setIsExporting(false);
        triggerToast("تم تصدير ملف الـ PDF بنجاح وحفظه في جهازك! 📥");
      }).catch((err) => {
        console.error("PDF generation error:", err);
        setIsExporting(false);
        triggerToast("عذراً، حدث خطأ أثناء توليد التقرير.");
        if (document.getElementById("pdf-export-template")) {
          document.body.removeChild(template);
        }
      });
    } catch (error) {
      console.error("PDF setup error:", error);
      setIsExporting(false);
      triggerToast("عذراً، تعذر صياغة وتجهيز محتوى التصدير.");
    }
  };

  // Trigger preset question inside AI Chatbot
  const handlePresetQuestion = (text: string) => {
    setActiveTab("bot");
    sendChatMessage(text);
  };

  // Send chatbot message to server-side Gemini API
  const sendChatMessage = async (inputStr: string) => {
    const trimmed = inputStr.trim();
    if (!trimmed) return;

    // Append user message instantly
    const userMsg = { role: "user" as const, text: trimmed };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);

    try {
      // Create lightweight history array for the endpoint (express server)
      const mappedHistory = chatMessages.map((msg) => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.text
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: mappedHistory
        })
      });

      if (!res.ok) {
        throw new Error("خطأ في الشبكة أو تعطل الملقم");
      }

      const data = await res.json();
      setChatMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
    } catch (err) {
      console.error("Error communicating with server proxy:", err);
      // Fallback response helper
      const fallbackOptions = [
        "عذراً، يبدو أن هناك انقطاعاً مؤقتاً في الاتصال بخدمة الذكاء الاصطناعي الحية. سأقدم لك بعض النصائح المنهجية العامة:\n\n1. **في البحث الإجرائي**: هدفك الأساسي هو 'تحسين ممارستك التدريسية'، وليس إنتاج نظرية تعميمية.\n2. **أكثر المشكلات شيوعاً**: فتور الطالبات أو الطلاب في المشاركة، عثرات مهارية حركية محددة، أو تحديات إدارة الوقت والمساحات المفتوحة.\n3. **تحويل المشكلة**: حولها إلى سؤال بصيغة (ما فاعلية استخدام الاستراتيجية X في تحسين الجانب Y) للبدء الممنهج.",
        "أهلاً بك! كمستشار تربوي، أقترح عليك صياغة مشكلتك بالربط المباشر مع مهارة عملية وقابلة للملاحظة مثل:\n\n- أثر استخدام مهارات التفكير البصري لتعلّم حركات الجمباز للأعمار الصغيرة.\n- قياس أثر بطاقات التقييم الذاتي بمؤشرات (النجاح/الفشل) لتعليم الكرة الطائرة.\n\nتأكد دائماً من وجود قياس قبلي وآخر بعدي لإبراز جدوى تدخلك الإجرائي."
      ];
      const randomFallback = fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)];
      setChatMessages((prev) => [...prev, { role: "bot", text: randomFallback }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-cream antialiased select-none" dir="rtl">
      {/* ===================== CULTURAL HEADER (QATAR) ===================== */}
      <header className="flex flex-col shadow-lg">
        {/* Pristine Official Gov Letterhead (Modern White Banner) */}
        <div className="bg-white border-b-2 border-[#C9A227]/40 py-5 select-none relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            {/* Right Group: Ministry Logo (Bilingual Arabic/English) */}
            <div className="flex items-center gap-4 text-right">
              {/* Authentic Qatar Emblem Shield in official Maroon */}
              <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0 flex items-center justify-center p-1.5 rounded-2xl border border-neutral-200/60 bg-white shadow-sm hover:border-neutral-300 transition-colors duration-250">
                <svg className="w-full h-full text-[#8A1538]" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g transform="translate(10, 10)">
                    <path d="M 20 85 C 32 85, 68 75, 88 42 C 65 62, 35 72, 20 85" fill="#8A1538" />
                    <path d="M 80 85 C 68 85, 32 75, 12 42 C 35 62, 65 72, 80 85" fill="#8A1538" />
                    <circle cx="18" cy="87" r="3" fill="#8A1538" />
                    <path d="M 12 81 L 24 93" stroke="#8A1538" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M 8 75 L 22 89" stroke="#8A1538" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="82" cy="87" r="3" fill="#8A1538" />
                    <path d="M 88 81 L 76 93" stroke="#8A1538" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M 92 75 L 78 89" stroke="#8A1538" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="50" cy="46" r="28" stroke="#8A1538" strokeWidth="3" fill="none" />
                    <path d="M 28 54 Q 39 49 50 54 Q 61 49 72 54" stroke="#8A1538" strokeWidth="2" strokeLinecap="round" />
                    <path d="M 31 60 Q 40.5 56 50 60 Q 59.5 56 69 60" stroke="#8A1538" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M 36 66 Q 43 63 50 66 Q 57 63 64 66" stroke="#8A1538" strokeWidth="1" stroke-linecap="round" />
                    <path d="M 36 50 C 43 53, 57 53, 64 50 L 62 46 H 38 Z" fill="#8A1538" />
                    <path d="M 43 45 L 43 25 L 34 38 Z" fill="#8A1538" />
                    <path d="M 50 45 L 50 20 L 61 35 Z" fill="#8A1538" />
                    <path d="M 50 20 L 54 18 L 50 16 Z" fill="#8A1538" />
                    <path d="M 40 45 C 38 34, 30 28, 24 28 C 30 30, 36 36, 40 45" fill="#8A1538" />
                    <path d="M 38 41 C 33 29, 23 26, 21 28 C 26 31, 33 36, 38 41" fill="#8A1538" />
                    <path d="M 60 45 C 62 34, 70 28, 76 28 C 70 30, 64 36, 60 45" fill="#8A1538" />
                    <path d="M 62 41 C 67 29, 77 26, 79 28 C 74 31, 67 36, 62 41" fill="#8A1538" />
                  </g>
                </svg>
              </div>

              {/* Text metadata */}
              <div>
                <h1 className="text-base sm:text-lg font-black text-[#8A1538] leading-tight font-sans">
                  وزارة التربية والتعليم والتعليم العالي
                </h1>
                <div className="text-xs sm:text-sm font-bold text-[#8A1538] mt-0.5 tracking-tight font-sans">
                  Ministry of Education and Higher Education
                </div>
                <div className="text-[10px] sm:text-xs text-neutral-500 font-semibold mt-0.5">
                  دولة قطر &bull; State of Qatar
                </div>
              </div>
            </div>

            {/* Left Group: Official Action Research Logo (البحث الإجرائي في التربية البدنية) */}
            <div className="flex items-center gap-4 text-right">
              {/* Detailed Action Research Logo In Crimson */}
              <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0 flex items-center justify-center p-1.5 rounded-2xl border border-[#E30613]/10 bg-[#E30613]/5 shadow-sm hover:border-[#E30613]/25 transition-colors duration-250">
                <svg className="w-full h-full text-[#E30613]" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g transform="translate(10, 10)">
                    <path d="M 15 85 C 35 95, 85 95, 95 65 C 100 45, 90 25, 75 15" stroke="#E30613" strokeWidth="2" strokeLinecap="round" opacity="0.15" />
                    <path d="M 25 75 C 45 85, 80 85, 87 62" stroke="#E30613" strokeWidth="3" strokeLinecap="round" opacity="0.3" />
                    <path d="M 12 55 C 35 55, 55 35, 85 18" stroke="#E30613" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
                    <path d="M 20 62 C 40 62, 58 45, 78 30" stroke="#E30613" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
                    <circle cx="68" cy="22" r="7" fill="#E30613" />
                    <path d="M 44 48 C 52 42, 62 36, 66 32 C 70 28, 73 30, 70 35 C 62 46, 52 58, 46 66" stroke="#E30613" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M 66 32 L 82 28 C 85 27, 88 29, 87 31 L 80 42" stroke="#E30613" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M 52 42 L 35 46 C 31 47, 28 45, 29 42 L 34 32" stroke="#E30613" strokeWidth="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
                    <path d="M 46 66 L 62 82 L 80 82" stroke="#E30613" strokeWidth="5.5" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M 48 55 C 42 58, 28 58, 20 70" stroke="#E30613" strokeWidth="5" stroke-linecap="round" stroke-linejoin="round" />
                  </g>
                </svg>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-black text-neutral-900 leading-tight">
                  البحث الإجرائي في التربية البدنية
                </h2>
                <div className="text-xs sm:text-sm text-[#E30613] font-bold mt-0.5">
                  Action Research in Physical Education
                </div>
                <div className="text-[10px] sm:text-xs text-neutral-500 font-semibold mt-0.5 flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  العام الدراسي الحالي: ٢٠٢٥ – ٢٠٢٦ م
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Hero Section Container with Qatari Maroon to Crimson Gradient */}
        <div className="relative bg-gradient-to-br from-maroon-deep via-maroon to-maroon-dark text-white overflow-hidden py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-gold">
          {/* Subtle geometric pattern overlay */}
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
          
          <div className="max-w-7xl mx-auto">
            <span className="inline-block bg-gold-soft/20 text-gold-soft text-xs tracking-wider px-3 py-1 rounded-full uppercase font-bold mb-3 border border-gold/30">
              المبادرة المهنية الوطنية الموحدة
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4 leading-tight drop-shadow-sm">
              منصة البحث الإجرائي في التربية البدنية
            </h2>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed font-light">
              فضاء علمي متكامل لتوثيق وأرشفة النتاج المعرفي والممارسات المهنية المتميزة لمعلمي التربية البدنية بمدارس دولة قطر، ودعم المبتكرين بالاستشارة العلمية المدعومة بالذكاء الاصطناعي.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-gold-soft">{ARCHIVE_DATA.length}</div>
              <div className="text-xs text-white/80 font-medium mt-1">دراسة وممارسة مؤرشفة</div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-gold-soft">4</div>
              <div className="text-xs text-white/80 font-medium mt-1">دورات المعرض العلمي</div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-gold-soft">{WINNERS_DATA.length}</div>
              <div className="text-xs text-white/80 font-medium mt-1">بحوث فائزة في المسابقة الوطنية</div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-gold-soft">{submissions.length}</div>
              <div className="text-xs text-white/80 font-medium mt-1">مشاركتك قيد التقييم</div>
            </div>
          </div>
        </div>
      </header>

      {/* ===================== STICKY NAVIGATION BAR ===================== */}
      <nav className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-line shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 scrollbar-none">
            <button
              onClick={() => setActiveTab("home")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "home"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <Compass className="w-4 h-4" /> الرئيسية
            </button>
            
            <button
              onClick={() => setActiveTab("archive")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "archive"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <BookOpen className="w-4 h-4" /> أرشيف المعرض
            </button>

            <button
              onClick={() => setActiveTab("favorites")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "favorites"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <Heart className={`w-4 h-4 transition-colors ${
                favorites.length > 0 
                  ? (activeTab === "favorites" ? "fill-white text-white" : "fill-rose-500 text-rose-500 animate-pulse") 
                  : ""
              }`} /> المفضلة
              {favorites.length > 0 && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-black transition-colors ${
                  activeTab === "favorites" ? "bg-white text-maroon" : "bg-maroon text-white"
                }`}>
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("stats")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "stats"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <BarChart3 className="w-4 h-4" /> الإحصائيات والمقارنات
            </button>
            
            <button
              onClick={() => setActiveTab("submit")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "submit"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <PlusCircle className="w-4 h-4" /> تقديم بحث جديد
            </button>
            
            <button
              onClick={() => setActiveTab("winners")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "winners"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <Award className="w-4 h-4" /> الأبحاث الفائزة
            </button>
            
            <button
              onClick={() => setActiveTab("bot")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeTab === "bot"
                  ? "bg-maroon text-white shadow-md shadow-maroon/20"
                  : "text-neutral-600 hover:bg-sand/60 hover:text-maroon"
              }`}
            >
              <Bot className="w-4 h-4" /> المستشار الذكي
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            </button>
          </div>
        </div>
      </nav>

      {/* ===================== CENTRAL CONTENT AREA ===================== */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ===================== PANEL: HOME (OVERVIEW) ===================== */}
        {activeTab === "home" && (
          <div className="space-y-12">
            
            {/* Overview cards section in Qatar gold and maroon design */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white border border-line rounded-2xl p-6 shadow-sm hover:translate-y-[-4px] hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-gradient-to-tr from-maroon to-maroon-dark text-white rounded-xl flex items-center justify-center mb-4">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-maroon mb-2">الأرشيف العلمي الوطني</h3>
                  <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                    مكتبة توثيقية حية تستعرض الأبحاث والممارسات المتميزة المشاركة في المعارض السابقة لتسهيل الاطلاع والبحث والاقتباس.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("archive")}
                  className="mt-6 text-maroon hover:text-gold-soft font-bold text-xs sm:text-sm flex items-center gap-1 hover:gap-2 transition-all self-start"
                >
                  تصفح الأبحاث الآن &larr;
                </button>
              </div>

              <div className="bg-white border border-line rounded-2xl p-6 shadow-sm hover:translate-y-[-4px] hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-gradient-to-tr from-maroon to-maroon-dark text-white rounded-xl flex items-center justify-center mb-4">
                    <PlusCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-maroon mb-2">تقديم مشاركتك البحثية</h3>
                  <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                    شارك بنتاجك الإجرائي، وسجل مشكلتك الملاحظة وسؤال بحثك وأهدافه وصمم مستقبلاً واعداً للتربية البدنية بدعم لجان التحكيم.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("submit")}
                  className="mt-6 text-maroon hover:text-gold-soft font-bold text-xs sm:text-sm flex items-center gap-1 hover:gap-2 transition-all self-start"
                >
                  ابدأ تعبئة النموذج &larr;
                </button>
              </div>

              <div className="bg-white border border-line rounded-2xl p-6 shadow-sm hover:translate-y-[-4px] hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-gradient-to-tr from-maroon to-maroon-dark text-white rounded-xl flex items-center justify-center mb-4">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-maroon mb-2">لوحة شرف الأبطال</h3>
                  <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                    لوحة تقدير لأبرز معلمي التربية البدنية الفائزين بجوائز دولية ووطنية كباحثين واعدين في دولة قطر.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("winners")}
                  className="mt-6 text-maroon hover:text-gold-soft font-bold text-xs sm:text-sm flex items-center gap-1 hover:gap-2 transition-all self-start"
                >
                  شاهد سجل الفائزين &larr;
                </button>
              </div>

              <div className="bg-white border border-line rounded-2xl p-6 shadow-sm hover:translate-y-[-4px] hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-gradient-to-tr from-maroon to-maroon-dark text-white rounded-xl flex items-center justify-center mb-4">
                    <Bot className="w-6 h-6 text-gold-soft" />
                  </div>
                  <h3 className="text-lg font-bold text-maroon mb-2">المستشار المنهجي الذكي</h3>
                  <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                    ابنِ وصحح صياغتك المنهجية فورياً، واقترح استبيانات، وحلل مشكلات الفتور والصعوبات الميدانية الذاتية بتوجيه الذكاء الاصطناعي.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("bot")}
                  className="mt-6 text-maroon hover:text-gold-soft font-bold text-xs sm:text-sm flex items-center gap-1 hover:gap-2 transition-all self-start"
                >
                  تفاوض مع المساعد &larr;
                </button>
              </div>
            </div>

            {/* الإحصائيات والرسوم البيانية للمنصة */}
            <ResearchStats submissions={submissions} />

            {/* Strategic roadmap section */}
            <div className="bg-sand border border-line rounded-3xl p-8 shadow-sm">
              <div className="max-w-3xl">
                <span className="text-maroon font-bold text-xs tracking-wider uppercase bg-white/50 px-3 py-1 rounded-full border border-line">
                  الدليل الميداني المبسط
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-maroon mr-1 mt-3 mb-6">
                  كيف تصمم بحثاً إجرائياً تفاعلياً ناجحاً؟
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-maroon text-white font-black flex items-center justify-center shrink-0 shadow-md">
                    1
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-800 text-sm mb-1">تحديد المشكلة الصفية</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed">
                      رصد عجز حركي، خمول لدى الطالبات، تشتت الانتباه، أو عائق في استثمار المعدات التدريبية المدرسية.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-maroon text-white font-black flex items-center justify-center shrink-0 shadow-md">
                    2
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-800 text-sm mb-1">الاستجابة بالابتكار</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed">
                      تصميم تدخل رياضي مقنن (أدوات مطورة، ساعات تتبع ذكية، استراتيجية تعاونية تشرك ذوي الاحتياجات والدعم).
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-maroon text-white font-black flex items-center justify-center shrink-0 shadow-md">
                    3
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-800 text-sm mb-1">جمع البيانات وتحليلها</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed">
                      رصد مستوى نبضات القلب والتحصيل قبل المعالجة وبعدها لتوثيق الأداء الحركي متبوعاً بمؤشر رقمي.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-maroon text-white font-black flex items-center justify-center shrink-0 shadow-md">
                    4
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-800 text-sm mb-1">التوثيق والنشر</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed">
                      تسجيل الدراسة في منصتنا لمشاركتها مع الزملاء بالوزارة والمنافسة بالمنتديات الوطنية المفتوحة.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Call-to-action highlighting PE methodologies */}
            <div className="bg-white border border-line rounded-3xl p-8 flex flex-col lg:flex-row items-center gap-8 shadow-sm">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-gold to-gold-soft rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
                <HelpCircle className="w-8 h-8 sm:w-10 sm:h-10 text-maroon-deep" />
              </div>
              <div className="text-right flex-grow space-y-2">
                <h4 className="text-lg font-bold text-neutral-800">هل تحتاج لنقطة انطلاق لأفكارك البحثية المترددة؟</h4>
                <p className="text-neutral-600 text-xs sm:text-sm">
                  اختر أحد التساؤلات المنهجية الشائعة بالأسفل فوراً، ليرشدك المساعد الذكي لقسم التربية البدنية لأفضل أدوات رصد الأداء وكتابة مشكلة رصينة معاصرة.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handlePresetQuestion("كيف أصيغ مشكلة بحث إجرائي؟")}
                    className="bg-cream border border-line hover:border-maroon hover:text-maroon transition-all text-neutral-600 text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    صياغة المشكلة &larr;
                  </button>
                  <button
                    onClick={() => handlePresetQuestion("اقترح أدوات قياس لحصة التربية البدنية")}
                    className="bg-cream border border-line hover:border-maroon hover:text-maroon transition-all text-neutral-600 text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    أدوات القياس &larr;
                  </button>
                  <button
                    onClick={() => handlePresetQuestion("كيف أحوّل سؤال البحث إلى أهداف إجرائية؟")}
                    className="bg-cream border border-line hover:border-maroon hover:text-maroon transition-all text-neutral-600 text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    تحويل الأسئلة لأهداف &larr;
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ===================== PANEL: ARCHIVE ===================== */}
        {activeTab === "archive" && (
          <div className="space-y-8">
            <div className="border-r-4 border-gold pr-4">
              <h2 className="text-2xl font-black text-maroon">أرشيف الأبحاث والممارسات المتميزة المعتمدة</h2>
              <p className="text-neutral-600 text-xs sm:text-sm mt-1">
                سجل تاريخي للأبحاث الأكاديمية والمبادرات المشاركة في المعارض السنوية لقسم التربية البدنية.
              </p>
            </div>

            {/* Powerful dynamic filter bar */}
            <div className="bg-white border border-line rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Text search */}
                <div className="relative flex-grow">
                  <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-neutral-400">
                    <Search className="w-5 h-5" />
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بعنوان البحث، اسم الموجه/المعلم، أو اسم المدرسة المنتسبة..."
                    className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl pr-10 pl-4 py-3 text-sm placeholder-neutral-400 outline-none transition-all"
                  />
                </div>
                
                {/* select filters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0 lg:w-[480px]">
                  <select
                    value={filterExh}
                    onChange={(e) => setFilterExh(e.target.value)}
                    className="bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-3 py-3 text-xs sm:text-sm outline-none font-medium transition-all"
                  >
                    <option value="">كل معارض التربية البدنية</option>
                    {exhibitionOptions.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-3 py-3 text-xs sm:text-sm outline-none font-medium transition-all"
                  >
                    <option value="">كل فئات النشر</option>
                    {categoryOptions.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterStage}
                    onChange={(e) => setFilterStage(e.target.value)}
                    className="bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-3 py-3 text-xs sm:text-sm outline-none font-medium transition-all"
                  >
                    <option value="">جميع المراحل الدراسية</option>
                    {stageOptions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-neutral-500 text-xs sm:text-sm pt-2 border-t border-line/60">
                <div>
                  تم العثور على: <span className="font-black text-maroon">{filteredArchive.length}</span> مشاركة مؤرشفة
                </div>
                <div className="flex items-center gap-3">
                  {(searchQuery || filterExh || filterCat || filterStage) && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setFilterExh("");
                        setFilterCat("");
                        setFilterStage("");
                      }}
                      className="text-maroon hover:underline font-extrabold text-xs sm:text-sm"
                    >
                      إعادة تعيين الفلاتر
                    </button>
                  )}
                  {filteredArchive.length > 0 && (
                    <button
                      onClick={exportToPDF}
                      disabled={isExporting}
                      className="inline-flex items-center gap-1.5 bg-maroon hover:bg-[#72112e] text-white text-xs font-black px-4 py-2 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                    >
                      <Download className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce' : ''}`} />
                      {isExporting ? "جاري التحضير..." : "تصدير كـ PDF"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Catalog Grid */}
            {filteredArchive.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArchive.map((item, idx) => (
                  <div
                    key={idx}
                    className="relative bg-white border border-line rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Badge strip & Heart Toggle */}
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="bg-maroon text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                            {item.exh}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                              item.cat === "ممارسة"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-amber-50 border-amber-200 text-amber-700"
                            }`}
                          >
                            {item.cat === "ممارسة" ? "ممارسة متميزة" : "بحث إجرائي"}
                          </span>
                          {item.s && (
                            <span className="bg-sand border border-line text-neutral-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {item.s}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => toggleFavorite(item.t)}
                          className="text-neutral-300 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-full transition-all cursor-pointer focus:outline-none shrink-0"
                          title={favorites.includes(item.t) ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                        >
                          <Heart
                            className={`w-4.5 h-4.5 transition-all ${
                              favorites.includes(item.t) ? "fill-rose-500 text-rose-500 scale-110 animate-pulse" : "text-neutral-400"
                            }`}
                          />
                        </button>
                      </div>

                      <h4 className="text-sm sm:text-base font-black text-neutral-800 leading-relaxed mb-4 min-h-[50px] line-clamp-3">
                        {item.t}
                      </h4>
                    </div>

                    <div className="border-t border-line dashed pt-4 mt-2 space-y-2 text-xs sm:text-sm text-neutral-500">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gold shrink-0" />
                        <span className="font-semibold text-neutral-700 text-xs sm:text-sm">{item.n}</span>
                      </div>
                      {item.sc && (
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gold shrink-0" />
                          <span className="text-neutral-500 text-xs sm:text-sm line-clamp-1">{item.sc}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-line rounded-2xl p-12 text-center text-neutral-500">
                <Search className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <h4 className="text-lg font-bold mb-2">عذراً، لم نثبت نتائج مطابقة</h4>
                <p className="text-xs sm:text-sm text-neutral-400">
                  ربما يمكنك تبسيط الكلمات المفتاحية أو إبراء فلترة التصنيفات للوصول لنتائج أفضل.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterExh("");
                    setFilterCat("");
                    setFilterStage("");
                  }}
                  className="mt-4 bg-maroon text-white font-bold text-xs sm:text-sm px-6 py-2 rounded-xl hover:bg-maroon-dark transition-all"
                >
                  إعادة تهيئة المكتبة
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===================== PANEL: FAVORITES ===================== */}
        {activeTab === "favorites" && (
          <div className="space-y-8 animate-fade-in text-right">
            <div className="border-r-4 border-gold pr-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-maroon">الأبحاث والممارسات المفضلة</h2>
                <p className="text-neutral-600 text-xs sm:text-sm mt-1">
                  قائمتك الشخصية للأبحاث والممارسات المهنية المتميزة التي قمت بحفظها للرجوع إليها لاحقاً.
                </p>
              </div>
              {favorites.length > 0 && (
                <button
                  onClick={() => {
                    setFavorites([]);
                    try {
                      localStorage.setItem("pe_research_favorites", JSON.stringify([]));
                    } catch (e) {
                      console.error(e);
                    }
                    triggerToast("تم إفراغ قائمة المفضلة بالكامل 🤍");
                  }}
                  className="bg-transparent hover:bg-rose-50 border border-rose-200 text-rose-600 hover:text-rose-700 font-bold text-xs px-4 py-2 rounded-xl transition-all self-start sm:self-auto cursor-pointer focus:outline-none"
                >
                  إفراغ القائمة بالكامل
                </button>
              )}
            </div>

            {/* Filter and display only favorited items */}
            {ARCHIVE_DATA.filter(item => favorites.includes(item.t)).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ARCHIVE_DATA.filter(item => favorites.includes(item.t)).map((item, idx) => (
                  <div
                    key={idx}
                    className="relative bg-white border border-line rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all flex flex-col justify-between animate-fade-in"
                  >
                    <div>
                      {/* Badge strip & Heart Toggle */}
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="bg-maroon text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                            {item.exh}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                              item.cat === "ممارسة"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-amber-50 border-amber-200 text-amber-700"
                            }`}
                          >
                            {item.cat === "ممارسة" ? "ممارسة متميزة" : "بحث إجرائي"}
                          </span>
                          {item.s && (
                            <span className="bg-sand border border-line text-neutral-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {item.s}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => toggleFavorite(item.t)}
                          className="text-neutral-300 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-full transition-all cursor-pointer focus:outline-none shrink-0"
                          title="إزالة من المفضلة"
                        >
                          <Heart
                            className="w-4.5 h-4.5 transition-all fill-rose-500 text-rose-500 scale-110"
                          />
                        </button>
                      </div>

                      <h4 className="text-sm sm:text-base font-black text-neutral-800 leading-relaxed mb-4 min-h-[50px] line-clamp-3">
                        {item.t}
                      </h4>
                    </div>

                    <div className="border-t border-line dashed pt-4 mt-2 space-y-2 text-xs sm:text-sm text-neutral-500">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gold shrink-0" />
                        <span className="font-semibold text-neutral-700 text-xs sm:text-sm">{item.n}</span>
                      </div>
                      {item.sc && (
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gold shrink-0" />
                          <span className="text-neutral-500 text-xs sm:text-sm line-clamp-1">{item.sc}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-line rounded-3xl p-12 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
                <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Heart className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-neutral-800">قائمتك المفضلة فارغة حالياً</h4>
                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed max-w-md mx-auto">
                  تصفّح أرشيف المعرض السنوي لوزارة التربية واضغط على أيقونة القلب المفضلة لحفظ البحوث الإجرائية والممارسات التي تود قراءتها ومراجعتها لاحقاً.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab("archive")}
                    className="bg-maroon text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl hover:bg-maroon-dark transition-all cursor-pointer focus:outline-none shadow-md shadow-maroon/10"
                  >
                    الانتقال لأرشيف المعارض
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================== PANEL: STATS AND ANALYSIS ===================== */}
        {activeTab === "stats" && (
          <div className="space-y-8 animate-fade-in text-right">
            <div className="border-r-4 border-gold pr-4">
              <h2 className="text-2xl font-black text-maroon">التحليلات والمؤشرات الإحصائية العامة</h2>
              <p className="text-neutral-600 text-xs sm:text-sm mt-1">
                عرض بياني شامل وتفصيلي للمشاركات المعتمدة في معارض التربية البدنية، محسوب بدقة بالزمن الفعلي.
              </p>
            </div>
            <ResearchStats submissions={submissions} />
          </div>
        )}

        {/* ===================== PANEL: SUBMIT (NEW RESEARCH FORM & USER SUBMISSIONS) ===================== */}
        {activeTab === "submit" && (
          <div className="space-y-12">
            <div className="border-r-4 border-gold pr-4">
              <h2 className="text-2xl font-black text-maroon">تسجيل ورفع مشاركتك في التربية البدنية</h2>
              <p className="text-neutral-600 text-xs sm:text-sm mt-1">
                تتيح لك المنصة صياغة ورفع بحوثك، ومتابعة مراجعتها من لجان تحكيم التوجيه التربوي ببلدية الدوحة وقطر.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Form card columns */}
              <div className="bg-white border border-line rounded-2xl p-6 sm:p-8 shadow-sm lg:col-span-2 space-y-6">
                <div className="border-b border-line pb-4">
                  <h3 className="text-lg font-bold text-maroon">نموذج التقديم الأساسي</h3>
                  <p className="text-neutral-500 text-xs mt-1">تعبئة البيانات تمكن المحكمين من سرعة التدقيق والإجابة.</p>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      عنوان موضوع البحث الحركي <span className="text-maroon">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="مثال: أثر استخدام السوار الذكي لزيادة دافعية التعلم الحركي لطلاب المرحلة الابتدائية"
                      className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                        اسم الباحث الثلاثي <span className="text-maroon">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="الاسم مطابق للهوية المهنية"
                        className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                        المدرسة المنتسب لها <span className="text-maroon">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formSchool}
                        onChange={(e) => setFormSchool(e.target.value)}
                        placeholder="اسم مدرستك الحكومية أو الخاصة بقطر"
                        className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      المرحلة الدراسية المرصودة <span className="text-maroon">*</span>
                    </label>
                    <select
                      required
                      value={formStage}
                      onChange={(e) => setFormStage(e.target.value)}
                      className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm outline-none font-medium transition-all"
                    >
                      <option value="">— اختر المرحلة المستهدفة بالبحث —</option>
                      {stageOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      مشكلة البحث ورصد الثغرات الميدانية <span className="text-maroon">*</span>
                    </label>
                    <textarea
                      required
                      value={formProblem}
                      onChange={(e) => setFormProblem(e.target.value)}
                      rows={4}
                      placeholder="لخص المشكلة التي دعمتك للبحث (مثال: رصد انخفاض حاد في الياقة البدنية والقلبية لطلاب الدعم والمستوى الثامن بالمدرسة وفتور النشاط الحركي الصباحي...)"
                      className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all resize-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      سؤال البحث الأساسي <span className="text-maroon">*</span>
                    </label>
                    <textarea
                      required
                      value={formQuestion}
                      onChange={(e) => setFormQuestion(e.target.value)}
                      rows={2}
                      placeholder="ما فاعلية إدراج نموذج الرياضات التنافسية على دافعية المشاركين؟"
                      className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all resize-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      أهداف البحث الإجرائية المترتبة <span className="text-maroon">*</span>
                    </label>
                    <textarea
                      required
                      value={formGoals}
                      onChange={(e) => setFormGoals(e.target.value)}
                      rows={3}
                      placeholder="مثال: قياس التغير الحركي لدى عينة عشوائية بالمدرسة، تحفيز العمل الجماعي في حصة البدنية بنسبة 30%..."
                      className="w-full bg-cream border border-line focus:border-maroon focus:ring-1 focus:ring-maroon rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-400 outline-none transition-all resize-none leading-relaxed"
                    />
                  </div>

                  {/* PDF Upload container */}
                  <div className="space-y-2">
                    <label className="text-xs sm:text-sm font-extrabold text-neutral-700 block">
                      إرفاق مسودة البحث المنجزة (PDF فقط) <span className="text-maroon">*</span>
                    </label>

                    {!pickedFile ? (
                      <div className="border-2 border-dashed border-line rounded-2xl p-8 text-center bg-cream hover:bg-sand/40 hover:border-maroon cursor-pointer transition-all relative">
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleFileChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Upload className="w-10 h-10 text-maroon mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-neutral-800">اضغط هنا أو اسحب الملف لرفعه</h4>
                        <p className="text-neutral-400 text-[11px] mt-1">الحد الأقصى للمسودة: 5 ميجابايت (PDF)</p>
                      </div>
                    ) : (
                      <div className="bg-sand/60 border border-line rounded-xl p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <FileText className="w-8 h-8 text-maroon shrink-0" />
                          <div className="text-right">
                            <h5 className="font-extrabold text-neutral-800 text-xs sm:text-sm line-clamp-1">
                              {pickedFile.name}
                            </h5>
                            <p className="text-neutral-500 text-[11px] mt-0.5">{pickedFile.size}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPickedFile(null)}
                          className="bg-white border border-line hover:border-maroon hover:text-maroon text-neutral-600 rounded-lg text-xs font-bold px-3 py-1.5"
                        >
                          إلغاء الملف
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-4 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setFormTitle("");
                        setFormName("");
                        setFormSchool("");
                        setFormStage("");
                        setFormProblem("");
                        setFormQuestion("");
                        setFormGoals("");
                        setPickedFile(null);
                        triggerToast("تم تنظيف مسودة تعبئة النموذج.");
                      }}
                      className="bg-cream hover:bg-sand/60 border border-line text-neutral-600 text-xs sm:text-sm font-bold px-5 py-3 rounded-xl transition-all"
                    >
                      إلغاء التعبئة
                    </button>
                    
                    <button
                      type="submit"
                      className="bg-maroon hover:bg-maroon-dark text-white text-xs sm:text-sm font-bold px-8 py-3 rounded-xl shadow-md shadow-maroon/10 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" /> رفع وتسجيل البحث
                    </button>
                  </div>
                </form>
              </div>

              {/* Submitted lists sidebar */}
              <div className="bg-white border border-line rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-black text-maroon">أبحاثك المرفوعة قيد المراجعة</h3>
                  <p className="text-neutral-500 text-[11px] mt-1">تظهر هنا الأبحاث المسجلة محلياً على متصفحك الحالي.</p>
                </div>

                {submissions.length > 0 ? (
                  <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                    {submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="bg-cream border border-line rounded-xl p-4 space-y-3 relative overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-gold-soft/20 text-gold-soft border border-gold-soft/20 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                            قيد المراجعة والتدقيق
                          </span>
                          <span className="text-[10px] text-neutral-400 font-medium">{sub.date}</span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-neutral-800 line-clamp-2 leading-relaxed">
                          {sub.t}
                        </h4>

                        <div className="text-[11px] text-neutral-500 space-y-1">
                          <p className="font-semibold">{sub.n}</p>
                          <p className="line-clamp-1">{sub.sc} · {sub.s}</p>
                        </div>

                        {/* Control actions */}
                        <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-line/50">
                          <button
                            onClick={() => setSelectedSubmission(sub)}
                            className="bg-white hover:bg-maroon hover:text-white border border-line text-neutral-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-3.5 h-3.5" /> تفاصيل
                          </button>
                          
                          <button
                            onClick={() => {
                              // Simulate PDF download safely
                              const dummyContent = `بحث إجرائي بالتربية البدنية\nالباحث: ${sub.n}\nالعنوان: ${sub.t}\nمدرسة: ${sub.sc}`;
                              const blob = new Blob([dummyContent], { type: "text/plain" });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `${sub.pdfName || "بحث_إجرائي"}.pdf`;
                              a.click();
                              triggerToast("جاري بدء تنزيل مسودة البحث بصيغة PDF...");
                            }}
                            className="bg-white hover:bg-maroon hover:text-white border border-line text-neutral-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                            title="تنزيل الملف"
                          >
                            <Download className="w-3.5 h-3.5" /> تحميل
                          </button>

                          <button
                            onClick={(e) => handleDeleteSubmission(sub.id, e)}
                            className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 border border-red-200 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border border-dashed border-line/80 rounded-xl p-8 text-center text-neutral-400">
                    <FileText className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                    <p className="text-xs">لم تقم بتسجيل أي دراسة بعد.</p>
                    <p className="text-[10px] text-neutral-400 mt-1">تظهر قائمة دراساتك وسجلات التقييم هنا فور التسجيل.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ===================== PANEL: WINNERS ===================== */}
        {activeTab === "winners" && (
          <div className="space-y-12">
            <div className="border-r-4 border-gold pr-4">
              <h2 className="text-2xl font-black text-maroon">الأبحاث الفائزة بالمسابقة الوطنية للبحث العلمي والابتكار</h2>
              <p className="text-neutral-600 text-xs sm:text-sm mt-1">
                سجل المبدعين والمنجزين الوطنيين من رائدات ورواد تدريس الحركية والبدنية المدرسية بدورة قطر المتميزة.
              </p>
            </div>

            {/* Podium Display grouped by academic periods */}
            <div className="space-y-10">
              {/* Group together */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-black text-maroon whitespace-nowrap">جوائز باحثون واعدون من أجل قطر</h3>
                  <div className="h-px bg-line flex-grow" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {WINNERS_DATA.map((win, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-line rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                    >
                      {/* Medal decoration */}
                      <div className="absolute top-4 left-4 w-12 h-12 rounded-full bg-gradient-to-br from-gold to-gold-soft text-maroon-deep flex items-center justify-center font-black text-lg shadow-md border-2 border-white">
                        {win.r === 1 ? "🥇" : "🥈"}
                      </div>

                      <div className="text-gold-soft font-bold text-xs">
                        {win.ed} · العام {win.y}
                      </div>

                      <h4 className="text-neutral-800 text-base sm:text-lg font-black mt-3 mb-4 max-w-[85%] leading-relaxed">
                        {win.n}
                      </h4>

                      <div className="space-y-2 border-t border-line/60 pt-4 text-xs sm:text-sm text-neutral-500">
                        {win.t && (
                          <div className="flex items-start gap-2">
                            <BookOpen className="w-4 h-4 text-maroon shrink-0 mt-0.5" />
                            <span className="text-neutral-700 leading-relaxed font-medium">{win.t}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-maroon shrink-0" />
                          <span>{win.stage}</span>
                        </div>
                        {win.sc && (
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-maroon shrink-0" />
                            <span className="text-neutral-500">{win.sc}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic notice about participation and rewards */}
            <div className="bg-sand text-neutral-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-center border border-line">
              <div className="w-16 h-16 rounded-full bg-maroon/10 flex items-center justify-center text-maroon shrink-0">
                <Award className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 text-right flex-grow">
                <h4 className="font-extrabold text-neutral-850 text-base">هل تطمح لإدراج بحثك في لوحة التميز؟</h4>
                <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                  احرص على مكاملة معايير البحوث الرصينة ودقة رصد البيانات قبل الرفع. يمكنك الضغط على المستشار الذكي لمساعدتك في بناء استمارة تحكيم ذاتية للتأكد من المواءمة العلمية.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => handlePresetQuestion("كيف أصيغ ميثاق تحكيم ذاتي لأبحاث التربية البدنية؟")}
                    className="bg-white hover:bg-maroon hover:text-white border border-line text-neutral-850 font-black text-xs px-4 py-2 rounded-xl transition-all"
                  >
                    استفسر عن معايير التحكيم &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== PANEL: SMART AI ADVISOR ===================== */}
        {activeTab === "bot" && (
          <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header section with refined title and subtitle */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-maroon flex items-center justify-center gap-2">
                <Bot className="w-8 h-8 text-gold-soft animate-pulse shrink-0" />
                <span>المستشار الذكي والتقييم الذاتي للبحوث</span>
              </h2>
              <p className="text-neutral-500 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
                مساعدك العلمي التفاعلي المعتمد وصديقك الرقمي لبناء وصياغة أبحاث وممارسات التربية البدنية وفق المعايير الوزارية بدولة قطر.
              </p>
            </div>

            {/* Segmented Control Switcher - Simplifies and unclutters the workspace */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 p-1 bg-neutral-100 border border-neutral-200/80 rounded-2xl shadow-xs shrink-0 font-bold">
              <button
                type="button"
                onClick={() => setActiveRefTab("chat")}
                className={`flex items-center justify-center gap-2 py-3 px-3 text-xs sm:text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                  activeRefTab === "chat"
                    ? "bg-maroon text-white shadow-md scale-[1.01]"
                    : "text-neutral-600 hover:bg-white hover:shadow-xs"
                }`}
              >
                <Bot className="w-4 h-4 shrink-0" />
                <span>المستشار الذكي</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveRefTab("rubric");
                  // Reset category expansion to initial view if needed
                  setExpandedRubricCat("cat1");
                }}
                className={`flex items-center justify-center gap-2 py-3 px-3 text-xs sm:text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                  activeRefTab === "rubric"
                    ? "bg-maroon text-white shadow-md scale-[1.01]"
                    : "text-neutral-600 hover:bg-white hover:shadow-xs"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>استمارة التقييم الذاتي</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRefTab("guidelines")}
                className={`flex items-center justify-center gap-2 py-3 px-3 text-xs sm:text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                  activeRefTab === "guidelines"
                    ? "bg-maroon text-white shadow-md scale-[1.01]"
                    : "text-neutral-600 hover:bg-white hover:shadow-xs"
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>دليل الصياغة والمنهجية</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRefTab("formatting")}
                className={`flex items-center justify-center gap-2 py-3 px-3 text-xs sm:text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                  activeRefTab === "formatting"
                    ? "bg-maroon text-white shadow-md scale-[1.01]"
                    : "text-neutral-600 hover:bg-white hover:shadow-xs"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>شروط الخط والتنسيق</span>
              </button>
            </div>

            {/* TAB CONTENTS CONTAINER */}
            <div className="bg-white border border-line rounded-3xl overflow-hidden shadow-sm p-4 sm:p-6 min-h-[550px] flex flex-col justify-start">
              
              {/* ==================== SUB-VIEW 1: CHATBOT ==================== */}
              {activeRefTab === "chat" && (
                <div className="flex flex-col flex-grow w-full max-w-4xl mx-auto h-[550px]">
                  {/* Status indicator bar */}
                  <div className="bg-neutral-50 border border-neutral-150 rounded-2xl px-4 py-3 flex items-center justify-between shadow-xxs shrink-0 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                      <span className="text-xs font-black text-neutral-700">الموجه التربوي الرقمي</span>
                    </div>
                    <span className="text-[10px] sm:text-xs text-neutral-450 font-bold">بوابة المستشار التفاعلية</span>
                  </div>

                  {/* Messages Flow Area */}
                  <div className="flex-grow overflow-y-auto pr-2 pb-4 space-y-4 bg-transparent">
                    {chatMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                            msg.role === "user"
                              ? "bg-maroon text-white rounded-tl-none font-medium shadow-xs"
                              : "bg-neutral-50 text-neutral-850 border border-neutral-200 rounded-tr-none shadow-xs"
                          }`}
                        >
                          {/* Rich inline formatting */}
                          <div className="whitespace-pre-line space-y-2">
                            {msg.text.split("\n").map((line, lineIdx) => {
                              const segments = line.split("**");
                              return (
                                <p key={lineIdx}>
                                  {segments.map((seg, segIdx) =>
                                    segIdx % 2 === 1 ? (
                                      <strong key={segIdx} className="font-extrabold text-maroon">
                                        {seg}
                                      </strong>
                                    ) : (
                                      seg
                                    )
                                  )}
                                </p>
                              );
                            })}
                          </div>

                          {/* Quick copy helper under bot answers */}
                          {msg.role === "bot" && (
                            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-neutral-200/60 text-neutral-450 text-[11px] select-none">
                              <span className="text-[10px] text-neutral-400 font-bold">إدارة المساعدة الذكية</span>
                              <button
                                type="button"
                                onClick={() => handleCopyText(msg.text, i)}
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-neutral-200/50 hover:text-maroon text-neutral-500 font-extrabold transition-all cursor-pointer focus:outline-none"
                                title="نسخ نص الاستشارة"
                              >
                                {copiedIndex === i ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    <span className="text-emerald-600">تم النسخ!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>نسخ الاستشارة</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {isTyping && (
                      <div className="flex justify-start animate-pulse">
                        <div className="bg-neutral-50 border border-neutral-150 rounded-2xl rounded-tr-none py-3.5 px-5 flex items-center gap-1.5 shadow-xs">
                          <span className="w-2 h-2 rounded-full bg-gold-soft animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2 h-2 rounded-full bg-gold-soft animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2 h-2 rounded-full bg-gold-soft animate-bounce" />
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Suggested Quick Question chips */}
                  <div className="pb-3 pt-1 flex flex-wrap gap-1.5 overflow-x-auto scrollbar-none shrink-0 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => handlePresetQuestion("كيف أصيغ مشكلة بحث إجرائي؟")}
                      className="bg-neutral-50 hover:bg-maroon/5 hover:border-maroon/40 hover:text-maroon border border-neutral-200 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer"
                    >
                      صياغة المشكلة 💡
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetQuestion("ما الفرق بين البحث الإجرائي والبحث التقليدي؟")}
                      className="bg-neutral-50 hover:bg-maroon/5 hover:border-maroon/40 hover:text-maroon border border-neutral-200 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer"
                    >
                      البحث الإجرائي في التربية البدنية ❓
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetQuestion("اقترح موضوع بحث إجرائي لصف أول ابتدائي بالتربية البدنية")}
                      className="bg-neutral-50 hover:bg-maroon/5 hover:border-maroon/40 hover:text-maroon border border-neutral-200 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer"
                    >
                      مواضيع مقترحة (الابتدائي) 🎯
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetQuestion("كيف أحوّل سؤال البحث إلى أهداف إجرائية؟")}
                      className="bg-neutral-50 hover:bg-maroon/5 hover:border-maroon/40 hover:text-maroon border border-neutral-200 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer"
                    >
                      تحويل الأسئلة لأهداف 📋
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetQuestion("ما شروط تحكيم البحث الـ 25 بالتفصيل؟")}
                      className="bg-neutral-50 hover:bg-maroon/5 hover:border-maroon/40 hover:text-maroon border border-neutral-200 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer"
                    >
                      استمارة التحكيم والتنقيط 📊
                    </button>
                  </div>

                  {/* Chat input form */}
                  <div className="flex gap-2.5 pt-2 border-t border-neutral-100 shrink-0">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          sendChatMessage(chatInput);
                        }
                      }}
                      placeholder="كيف أصيغ مشكلة البحث... اكتب تساؤلك هنا، واضغط إرسال"
                      className="flex-grow bg-neutral-50 border border-neutral-200 focus:border-maroon/80 focus:bg-white rounded-xl px-4 py-3 text-xs sm:text-sm placeholder-neutral-450 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => sendChatMessage(chatInput)}
                      disabled={!chatInput.trim()}
                      className="bg-maroon hover:bg-maroon-dark disabled:opacity-40 text-white rounded-xl w-12 flex items-center justify-center shrink-0 transition-all cursor-pointer"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== SUB-VIEW 2: RUBRIC SCORECARD ==================== */}
              {activeRefTab === "rubric" && (
                <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in text-right">
                  <div className="border-b border-line pb-3">
                    <h3 className="text-lg font-black text-maroon flex items-center gap-1.5">
                      <Award className="w-6 h-6 text-gold-soft shrink-0" />
                      <span>حساب نقاط ومعايير التقييم الذاتي المعتمدة</span>
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      قم بقياس مدى اكتمال وصلاحية بحثك وفق الـ 25 معياراً المعتمدة في إدارة التوجيه التربوي. حدد التقييم المناسب لكل بند لتقدير نتيجتك الإجمالية:
                    </p>
                  </div>

                  {/* Dynamic Scoreboard Ribbon */}
                  {(() => {
                    const totalScore = (Object.values(rubricScores) as number[]).reduce((sum, val) => sum + val, 0);
                    let rankLabel = "مقبول";
                    let rankColor = "text-amber-800 bg-amber-50 border-amber-200";
                    if (totalScore >= 90) {
                      rankLabel = "ممتاز — ممارسة متميزة علمياً ومكتملة بشكل مستقل 🏆";
                      rankColor = "text-emerald-850 bg-emerald-50 border-emerald-200";
                    } else if (totalScore >= 80) {
                      rankLabel = "جيد جداً — عمل قائم على ركائز ثابتة ومنهجية واضحة 🌟";
                      rankColor = "text-teal-800 bg-teal-50 border-teal-200";
                    } else if (totalScore >= 60) {
                      rankLabel = "جيد — جهود محمودة ومكتملة الجوانب وبحاجة لتنقيح بسيط 📈";
                      rankColor = "text-blue-800 bg-blue-50 border-blue-200";
                    } else {
                      rankLabel = "مقبول — بحاجة لمراجعة دقيقة وتعميق للمخرجات والأثر ✏️";
                      rankColor = "text-rose-800 bg-rose-50 border-rose-200";
                    }

                    return (
                      <div className={`p-5 rounded-2xl border text-center space-y-1.5 shadow-xxs transition-all ${rankColor}`}>
                        <div className="text-[10px] uppercase tracking-wider font-extrabold opacity-80">الدرجة التقديرية لإجمالي البحث</div>
                        <div className="text-3xl sm:text-4xl font-black">{totalScore} / 100</div>
                        <div className="text-xs sm:text-sm font-black">{rankLabel}</div>
                      </div>
                    );
                  })()}

                  {/* Small Legend Scale */}
                  <div className="text-[11px] text-neutral-500 bg-neutral-50 border border-neutral-150 p-3 rounded-xl leading-normal flex flex-wrap justify-center gap-x-4 gap-y-1 font-bold">
                    <span>💡 التقييم الفني:</span>
                    <span><strong>4:</strong> ممتاز (مكتمل ومستقل)</span>
                    <span><strong>3:</strong> جيد جداً (رصين وعميق)</span>
                    <span><strong>2:</strong> جيد (مقبول ومبسط)</span>
                    <span><strong>1:</strong> مقبول (بسيط للتنمية)</span>
                  </div>

                  {/* Accordion Categories */}
                  <div className="space-y-3.5">
                    {RUBRIC_CATEGORIES.map((cat) => (
                      <div key={cat.id} className="border border-neutral-200 rounded-2xl overflow-hidden shadow-xxs bg-white">
                        <button
                          type="button"
                          onClick={() => setExpandedRubricCat(expandedRubricCat === cat.id ? null : cat.id)}
                          className="w-full bg-neutral-50 hover:bg-neutral-100 hover:text-maroon px-4 py-3.5 text-right flex justify-between items-center text-xs sm:text-sm font-black transition-all focus:outline-none cursor-pointer"
                        >
                          <span className="text-neutral-850 font-black">{cat.title}</span>
                          <span className="text-[11px] text-neutral-450 font-black">
                            {expandedRubricCat === cat.id ? "إغلاق التفاصيل ▲" : "استعراض المعايير والدرجات ▼"}
                          </span>
                        </button>
                        
                        {expandedRubricCat === cat.id && (
                          <div className="p-4 bg-white border-t border-neutral-150 space-y-4">
                            <p className="text-[11px] text-neutral-400 italic mb-2 leading-relaxed">{cat.desc}</p>
                            
                            {cat.items.map((item) => (
                              <div key={item.key} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-100 last:border-0 pb-3 last:pb-0 text-right">
                                <div className="text-xs sm:text-sm font-bold text-neutral-700 leading-relaxed sm:max-w-[70%]">
                                  {item.label}
                                </div>
                                
                                {/* Score selector numbers */}
                                <div className="flex gap-1 justify-end items-center self-end sm:self-center">
                                  {[1, 2, 3, 4].map((num) => (
                                    <button
                                      key={num}
                                      type="button"
                                      onClick={() => {
                                        setRubricScores(prev => ({ ...prev, [item.key]: num }));
                                        triggerToast(`تم تحديث المعيار الفرعي إلى ${num} نجاحاً`);
                                      }}
                                      className={`w-7 h-7 text-xs rounded-full border flex items-center justify-center font-black transition-all cursor-pointer focus:outline-none ${
                                        rubricScores[item.key] === num
                                          ? "bg-maroon text-white border-maroon scale-110 shadow-sm"
                                          : "bg-neutral-50 hover:bg-neutral-200 text-neutral-500 border-neutral-200"
                                      }`}
                                    >
                                      {num}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const freshScores: Record<string, number> = {};
                        Object.keys(rubricScores).forEach(key => { freshScores[key] = 4; });
                        setRubricScores(freshScores);
                        triggerToast("تمت إعادة تعيين جميع نقاط التقييم الذاتي بالكامل 🌟");
                      }}
                      className="px-6 py-2.5 text-center bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-extrabold text-xs rounded-xl transition-all outline-none focus:outline-none cursor-pointer"
                    >
                      إعادة تعيين الدرجات للقصوى (100)
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== SUB-VIEW 3: SCIENTIFIC GUIDELINES ==================== */}
              {activeRefTab === "guidelines" && (
                <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in text-right">
                  <div className="border-b border-line pb-3">
                    <h3 className="text-lg font-black text-maroon flex items-center gap-1.5">
                      <BookOpen className="w-6 h-6 text-gold-soft shrink-0" />
                      <span>ماهية وصياغة مشكلة البحث الإجرائي</span>
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      المادة العلمية التوجيهية الرسمية المقدمة بوزارة التربية لقسم التربية البدنية ومكاملة المعايير:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Concept Card */}
                    <div className="bg-neutral-50 border border-neutral-150 rounded-2xl p-4 sm:p-5 space-y-2">
                      <div className="text-xs font-black text-maroon">ما هو البحث الإجرائي بدرس التربية البدنية؟</div>
                      <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                        هو عملية منهجية منظمة ومستمرة يقوم بها معلم المادة بنفسه رغبة في حل مشكلة تعليمية أو معالجة فجوة مهارية/حركية يلاحظها داخل الفصول الدراسية للتربية البدنية. يرتكز بشكل أساسي على جمع الأدلة الميدانية، قياس أزمنة الممارسة، تعديل الأسلوب، ورصد الأثر التراكمي الفعلي.
                      </p>
                    </div>

                    {/* Scientific Difference Grid */}
                    <div className="bg-neutral-50 border border-neutral-150 rounded-2xl p-4 sm:p-5 space-y-3">
                      <div className="text-xs font-black text-maroon">أبرز الفروق الجوهرية عن البحث التقليدي</div>
                      
                      <div className="text-[11px] space-y-2 font-bold text-neutral-600">
                        <div className="flex justify-between border-b border-neutral-200 pb-1.5 text-neutral-800">
                          <span>البحث الإجرائي (الصفّي)</span>
                          <span className="text-maroon">البحث الأكاديمي (التقليدي)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>حل مشكلة صفية مستعجلة</span>
                          <span>إضافة معرفية عامة ونظرية</span>
                        </div>
                        <div className="flex justify-between">
                          <span>المعلم يقوم بدور الباحث</span>
                          <span>باحثون وأكاديميون متخصصون</span>
                        </div>
                        <div className="flex justify-between">
                          <span>سياق موضعي ضيق (الحصة)</span>
                          <span>عينات واسعة قابلة للتعميم</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Title Criteria Section */}
                  <div className="bg-neutral-50 border border-neutral-150 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="text-sm font-black text-maroon">قوالب وعناصر بناء العنوان المثالي بالوزارة:</div>
                    <ul className="text-xs text-neutral-600 space-y-2.5 pr-4 list-disc font-medium">
                      <li>
                        <strong className="text-neutral-800 font-extrabold">دراسة موضعية:</strong> يجب أن يعبر العنوان عن حل أثر حقيقي تم قياسه داخل حصة التربية البدنية.
                      </li>
                      <li>
                        <strong className="text-neutral-800 font-extrabold">المتغيرات المستقلة والتابعة:</strong> يجب تحديد الإجراء أو وسيلة التدخل (مثال: الألعاب الحركية الصغيرة) والتغير المرغوب قياسه (مثال: تنمية الثقة بالنفس أو سرعة التوافق الحركي).
                      </li>
                      <li>
                        <strong className="text-neutral-800 font-extrabold">العينة والبيئة:</strong> تحديد الفئة المستهدفة بوضوح (مثال: طلبة أول ابتدائي بمدرسة قطر الابتدائية).
                      </li>
                      <li>
                        <strong className="text-neutral-800 font-extrabold">قاعدة الطول الإيجازية:</strong> يجب أن يترواح طول العنوان بين <span className="font-extrabold text-maroon">15 إلى 19 كلمة</span> لتحقيق الإيجاز المطلوب دون إخلال أو تطويل.
                      </li>
                    </ul>
                  </div>

                  {/* Official Direct Contact Card */}
                  <div className="bg-[#8A1538]/5 border border-[#8A1538]/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-black text-maroon">هل تحتاج مراجعة أو إرشاداً إدارياً خاصاً؟</div>
                      <p className="text-[11px] sm:text-xs text-neutral-600 font-bold">
                        أ/ عائشة المهندي — استشاري التوجيه التربوي والمسؤول الأول لقسم التربية البدنية
                      </p>
                    </div>
                    <a
                      href="mailto:a.al-mohannadi@edu.gov.qa"
                      className="bg-maroon hover:bg-maroon-dark text-white text-xs font-black px-4 py-2 rounded-xl transition-all shrink-0 shadow-xs"
                    >
                      مراسلة الاستشارية &larr;
                    </a>
                  </div>
                </div>
              )}

              {/* ==================== SUB-VIEW 4: FORMATTING REQUIREMENTS ==================== */}
              {activeRefTab === "formatting" && (
                <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in text-right">
                  <div className="border-b border-line pb-3">
                    <h3 className="text-lg font-black text-maroon flex items-center gap-1.5">
                      <FileText className="w-6 h-6 text-gold-soft shrink-0" />
                      <span>قواعد التنسيق الشكلي والأكاديمي للتقرير السنوي</span>
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      قواعد الضبط والتحكيم الشكلي الصادرة عن إدارة التوجيه لضمان قبول الأبحاث إدارياً:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50 space-y-1.5">
                      <div className="text-xs font-black text-maroon">عدد صفحات التقرير</div>
                      <p className="text-xs text-neutral-600 leading-relaxed font-bold">
                        يجب ألا يقل حجم التقرير النهائي للبحث عن <strong className="text-maroon font-black">25 صفحة</strong>، وألا يتجاوز <strong className="text-maroon font-black">50 صفحة</strong> شاملة لكافة الملاحق والاستمارات.
                      </p>
                    </div>

                    <div className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50 space-y-1.5">
                      <div className="text-xs font-black text-maroon">الخط ونوع التوثيق العلمي</div>
                      <p className="text-xs text-neutral-600 leading-relaxed font-bold">
                        نوع الخط الإلزامي هو <strong className="text-neutral-850 font-black">Simplified Arabic</strong> وحجم الخط للمتن هو <strong className="text-neutral-850 font-black">14 عادي</strong>. ويشترط استخدام طريقة التوثيق العالمية <strong className="text-maroon font-black">APA</strong> للإحالات المكتوبة.
                      </p>
                    </div>

                    <div className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50 space-y-1.5">
                      <div className="text-xs font-black text-maroon">العناوين والهوامش</div>
                      <p className="text-xs text-neutral-600 leading-relaxed font-bold">
                        العناوين الرئيسية والفرعية بحجم خط <strong className="text-neutral-850 font-black">16 عريض (Bold)</strong>، وتوضع الهوامش السفلية المفسرة بحجم خط <strong className="text-neutral-850 font-black">12 عادي</strong>.
                      </p>
                    </div>

                    <div className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50 space-y-1.5">
                      <div className="text-xs font-black text-maroon">المرفقات والاستمارات</div>
                      <p className="text-xs text-neutral-600 leading-relaxed font-bold">
                        يُمنع وضع البيانات الفردية غير المنظحة في متن البحث. بل تُنسق في جداول ورسوم بيانية، وتُضم كامل الأوراق الثبوتية والامتحانات والملاحق بنهاية المذكرة.
                      </p>
                    </div>
                  </div>

                  {/* Flow chart for document organization */}
                  <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-5 space-y-3">
                    <div className="text-xs font-black text-maroon">الهيكل الأكاديمي الإلزامي لترتيب فصول التقرير الفني:</div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-3 text-[11px] sm:text-xs font-bold text-neutral-700">
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">1. صفحة الغلاف</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">2. الفهرس والمحتويات</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">3. الفصل الأول (مشكلة البحث)</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">4. الفصل الثاني (الخطة والمتابعة)</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">5. الفصل الثالث (تحليل البيانات)</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">6. الفصل الرابع (المناقشة والتوصيات)</span>
                      <span className="text-maroon">&larr;</span>
                      <span className="bg-white border border-neutral-250 py-1.5 px-3 rounded-lg shadow-xxs">7. المراجع والملاحق الرسمية</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </main>

      {/* ===================== COMPREHENSIVE SUBMISSION DETAIL MODAL ===================== */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-neutral-900/65 backdrop-blur-md">
          <div className="bg-white border border-line rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl relative text-right">
            
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <span className="bg-gold-soft/10 text-gold-soft text-[11px] font-extrabold px-3 py-1 rounded-full border border-gold-soft/20">
                  تفاصيل المسودة الرسمية المرفوعة
                </span>
                <h3 className="text-lg font-black text-maroon mt-2 leading-relaxed">
                  {selectedSubmission.t}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="w-10 h-10 rounded-full bg-cream hover:bg-sand flex items-center justify-center text-neutral-600 font-extrabold text-lg"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-4 bg-cream/50 p-4 rounded-2xl border border-line/40">
                <div>
                  <span className="text-neutral-400 text-[11px] block">اسم الباحث الثلاثي</span>
                  <span className="font-extrabold text-neutral-800">{selectedSubmission.n}</span>
                </div>
                <div>
                  <span className="text-neutral-400 text-[11px] block">تاريخ التسجيل بالمنصة</span>
                  <span className="font-extrabold text-neutral-800">{selectedSubmission.date}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-neutral-400 text-[11px] block">المدرسة والصف المستهدف</span>
                  <span className="font-bold text-neutral-700">
                    {selectedSubmission.sc} — {selectedSubmission.s}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-maroon font-bold text-xs sm:text-sm block">مشكلة الدراسة ورصد الصعوبات الميدانية:</span>
                <p className="text-neutral-600 bg-cream/30 p-3 rounded-xl leading-relaxed text-xs sm:text-sm">
                  {selectedSubmission.problem}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-maroon font-bold text-xs sm:text-sm block">سؤال البحث الرئيسي المعلن:</span>
                <p className="text-neutral-600 bg-cream/30 p-3 rounded-xl leading-relaxed text-xs sm:text-sm font-mono">
                  {selectedSubmission.question}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-maroon font-bold text-xs sm:text-sm block">أهداف البحث الإجرائية:</span>
                <p className="text-neutral-600 bg-cream/30 p-3 rounded-xl leading-relaxed text-xs sm:text-sm">
                  {selectedSubmission.goals}
                </p>
              </div>

              <div className="bg-sand p-4 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-maroon" />
                  <div>
                    <h5 className="font-extrabold text-neutral-800 text-xs sm:text-sm line-clamp-1">{selectedSubmission.pdfName}</h5>
                    <p className="text-neutral-500 text-[11px] mt-0.5">{selectedSubmission.pdfSize}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    // Simulate Download
                    const dummyContent = `بحث إجرائي بالتربية البدنية\nالباحث: ${selectedSubmission.n}\nالعنوان: ${selectedSubmission.t}`;
                    const blob = new Blob([dummyContent], { type: "text/plain" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${selectedSubmission.pdfName}.pdf`;
                    a.click();
                    triggerToast("بدء تنزيل ملف البحث المقترن مسودته حياً...");
                  }}
                  className="bg-maroon hover:bg-maroon-dark text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> تنزيل
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-line/60 flex justify-end">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="bg-cream hover:bg-sand border border-line text-neutral-600 rounded-xl px-6 py-2.5 text-xs sm:text-sm font-bold"
              >
                إغلاق النافذة
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ===================== CORE INSTITUTIONAL FOOTER ===================== */}
      <footer className="bg-maroon-deep text-white/90 py-12 border-t-2 border-gold text-right mt-16 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-8 border-b border-white/10">
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold text-gold text-sm border border-white/20">
                  منهج
                </div>
                <h4 className="font-black text-sm sm:text-base text-white">إشراف وتوجيه</h4>
              </div>
              <p className="text-xs text-white/70 leading-relaxed max-w-sm">
                تحت الإشراف المباشر لإدارة التوجيه التربوي - قسم التربية البدنية بوزارة التربية والتعليم والتعليم العالي بدولة قطر. تهدف المنصة لمواكبة معايير QPECS ودعم الباحثين والزملاء.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-black text-sm sm:text-base text-white border-r-2 border-gold-soft pr-2.5">روابط سريعة تفاعلية</h4>
              <ul className="text-xs text-white/80 space-y-2 font-medium">
                <li>
                  <button onClick={() => { setActiveTab("home"); }} className="hover:text-gold-soft transition-all">
                    الرئيسية والدليل الميداني
                  </button>
                </li>
                <li>
                  <button onClick={() => { setActiveTab("archive"); }} className="hover:text-gold-soft transition-all">
                    تصفح أرشيف الأبحاث والممارسات المعتمدة
                  </button>
                </li>
                <li>
                  <button onClick={() => { setActiveTab("submit"); }} className="hover:text-gold-soft transition-all">
                    تقديم بحث جديد وتسجيل المسودات
                  </button>
                </li>
                <li>
                  <button onClick={() => { setActiveTab("winners"); }} className="hover:text-gold-soft transition-all">
                    لوحة شرف الأبحاث المتميزة الفائزة
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-black text-sm sm:text-base text-white border-r-2 border-gold-soft pr-2.5">حقوق النشر والملكية الفكرية</h4>
              <p className="text-xs text-white/70 leading-relaxed">
                جميع الحقوق محفوظة لصالح وزارة التربية والتعليم والتعليم العالي بالدولة لعام 2026 م. يعامل النتاج العلمي المرفوع بسرية وينسب لمدارسه وباحثيه المسجلين.
              </p>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-6 text-[10px] sm:text-xs text-white/60">
            <p>© 2026 منصة تطبيق للبحث الإجرائي في التربية البدنية. جميع الحقوق محفوظة.</p>
            <p>تم التصميم بأناقة وعراقة تليق بريادة الرياضة القطرية المدرسية.</p>
          </div>
        </div>
      </footer>

      {/* ===================== TOAST NOTIFICATION CONTAINER ===================== */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-neutral-900 border border-neutral-700 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-3 transition-all duration-300 ${
          showToast ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0 pointer-events-none"
        }`}
      >
        <Check className="w-5 h-5 text-emerald-400 shrink-0" />
        <span className="text-xs sm:text-sm font-bold text-neutral-100">{toastMessage}</span>
      </div>

    </div>
  );
}
