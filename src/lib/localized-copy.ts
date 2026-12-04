import { localizedLocation, type Locale, type LocalizedPage } from './localized-routes';
import { localizedContent } from './localized-content';
import { AUDIO_TOOLS } from './audio-tool-catalog';
import type { AudioToolMode } from './audio-tool-catalog';
import { getNewTool } from './new-tool-catalog';
import { isPdfRoute, isStandalonePdfRoute, pdfRouteCopy, pdfStandaloneCopy, type PdfRoute } from './localized-pdf-routes';
import { developerRouteCopy, isDeveloperRoute, type DeveloperRoute } from './localized-developer-routes';
import { financePageCopy, isFinanceRoute, type FinanceRoute } from './localized-finance-routes';

type PageCopy = { title: string; description: string; help?: string };
type LocaleCopy = {
  language: string;
  unavailable: string;
  openHome: string;
  skip: string;
  navigation: string;
  directory: string;
  privacy: string;
  terms: string;
  related: string;
  pages: Record<Exclude<LocalizedPage, AudioPage | PdfRoute | DeveloperRoute | FinanceRoute>, PageCopy>;
  percentage: {
    of: string; ratio: string; rate: string; number: string; part: string; whole: string;
    result: string; zero: string; invalid: string;
  };
  sip: {
    monthly: string; rate: string; years: string; step: string; value: string; invested: string;
    gain: string; annual: string; year: string; invalid: string;
  };
  json: {
    input: string; output: string; two: string; four: string; minify: string; yaml: string;
    typescript: string; clear: string; copy: string; copied: string; copyFailed: string;
    invalid: string; conversionFailed: string;
  };
};

type AudioPage = 'audioConvert' | 'audioCompress' | 'audioTrim' | 'audioJoin' | 'audioNormalize';
export const audioPageModes = {
  audioConvert: 'audio-converter',
  audioCompress: 'compress-audio',
  audioTrim: 'trim-audio',
  audioJoin: 'join-audio',
  audioNormalize: 'normalize-audio',
} satisfies Record<AudioPage, AudioToolMode>;

export const localizedCopy: Record<Locale, LocaleCopy> = {
  en: {
    language: 'Language', unavailable: 'This page is unavailable in this language.',
    openHome: 'Open homepage', skip: 'Skip to content', navigation: 'Tool categories',
    directory: 'Full tool directory (English)', privacy: 'Privacy policy', terms: 'Terms',
    related: 'Related tools',
    pages: {
      home: { title: 'Free Finance Calculators, Developer & PDF Tools', description: 'Find free finance calculators, developer utilities, PDF tools, and more. Tools marked local process inputs in your browser.' },
      finance: { title: 'Finance Calculators', description: 'Explore calculators for SIP returns, percentages, taxes, loans, and more.' },
      developer: { title: 'Developer Tools', description: 'Explore browser tools for JSON formatting, validation, and other developer tasks.' },
      directory: { title: 'Calculators and Developer Utilities', description: 'Find calculators, developer helpers, PDF converters, design studios, and everyday utilities.' },
      pdf: { title: 'PDF Tools', description: 'Compress, merge, split, and rotate PDFs, or convert a PDF to Word or images. Files stay in your browser.' },
      audio: { title: 'Audio Tools', description: 'Convert, compress, trim, join, and normalize audio in your browser. Listen to the result before downloading.' },
      percentage: { title: 'Percentage Calculator With Steps', description: 'Find a percentage of a number or calculate what percent one number is of another.', help: 'To find P% of N, divide P by 100 and multiply by N. For example, 18% of 250 is 45. To compare two numbers, divide the part by the whole and multiply by 100.' },
      sip: { title: 'SIP Calculator', description: 'Estimate the future value of monthly investments in INR, with an optional annual increase in contributions.', help: 'The model assumes contributions at the start of each month and a fixed annual return compounded monthly. The estimate excludes fees and taxes. Actual investment returns can vary.' },
      json: { title: 'JSON Formatter & Validator', description: 'Format, validate, and minify JSON, or convert it to YAML or TypeScript in your browser.', help: 'Paste a JSON value and choose a format. Use double quotes around object keys and strings, and omit trailing commas.' },
    },
    percentage: { of: 'What is P% of N?', ratio: 'X is what % of Y?', rate: 'Percentage', number: 'Number', part: 'Part (X)', whole: 'Whole (Y)', result: 'Result', zero: 'The whole value cannot be zero.', invalid: 'Enter a valid number in both fields.' },
    sip: { monthly: 'Monthly investment (INR)', rate: 'Expected annual return (%)', years: 'Years', step: 'Annual contribution increase (%)', value: 'Estimated value', invested: 'Total invested', gain: 'Estimated gain', annual: 'Year-by-year projection', year: 'Year', invalid: 'Enter a non-negative amount, a return from 0 to 100%, a contribution increase from 0 to 100%, and a whole duration from 1 to 50 years.' },
    json: { input: 'JSON input', output: 'Output', two: 'Format (2 spaces)', four: 'Format (4 spaces)', minify: 'Minify', yaml: 'Convert to YAML', typescript: 'Generate TypeScript types', clear: 'Clear', copy: 'Copy output', copied: 'Copied', copyFailed: 'Copy failed. Select the output and copy it manually.', invalid: 'Invalid JSON. Check the quotes, brackets, and commas.', conversionFailed: 'This valid JSON value could not be converted to the selected format.' },
  },
  hi: {
    language: 'भाषा', unavailable: 'यह पेज इस भाषा में उपलब्ध नहीं है।',
    openHome: 'मुखपृष्ठ खोलें', skip: 'मुख्य सामग्री पर जाएँ', navigation: 'टूल की श्रेणियाँ',
    directory: 'सभी टूल (अंग्रेज़ी)', privacy: 'गोपनीयता नीति (अंग्रेज़ी)', terms: 'नियम और शर्तें (अंग्रेज़ी)',
    related: 'संबंधित टूल',
    pages: {
      home: { title: 'मुफ़्त कैलकुलेटर और डेवलपर टूल', description: 'प्रतिशत निकालें, मासिक निवेश का अनुमान लगाएँ या JSON फ़ॉर्मैट करें। ये टूल सीधे आपके ब्राउज़र में चलते हैं।' },
      finance: { title: 'वित्तीय कैलकुलेटर', description: 'प्रतिशत की गणना करें और नियमित मासिक निवेश के संभावित मूल्य का अनुमान लगाएँ।' },
      developer: { title: 'डेवलपर टूल', description: 'अपने ब्राउज़र में JSON की जाँच करें, उसे पढ़ने लायक बनाएँ या दूसरे फ़ॉर्मैट में बदलें।' },
      directory: { title: 'सभी टूल की सूची', description: 'कैलकुलेटर, डेवलपर टूल, पीडीएफ़ कन्वर्टर, डिज़ाइन और रोज़मर्रा के टूल खोजें।' },
      pdf: { title: 'पीडीएफ़ टूल', description: 'पीडीएफ़ को कंप्रेस करें, जोड़ें, बाँटें या घुमाएँ। Word या इमेज में भी बदल सकते हैं। फ़ाइलें ब्राउज़र में रहती हैं।' },
      audio: { title: 'ऑडियो टूल', description: 'ब्राउज़र में ऑडियो बदलें, कंप्रेस करें, काटें, जोड़ें या पीक स्तर समायोजित करें। डाउनलोड से पहले परिणाम सुनें।' },
      percentage: { title: 'प्रतिशत कैलकुलेटर', description: 'किसी संख्या का प्रतिशत निकालें या जानें कि एक संख्या दूसरी संख्या का कितना प्रतिशत है।', help: 'N का P% निकालने के लिए P को 100 से भाग दें और N से गुणा करें। उदाहरण के लिए, 250 का 18% = 45। दो संख्याओं की तुलना के लिए भाग को कुल से भाग दें और 100 से गुणा करें।' },
      sip: { title: 'एसआईपी कैलकुलेटर', description: 'भारतीय रुपये में मासिक निवेश का भावी मूल्य निकालें। चाहें तो हर साल निवेश राशि में वृद्धि भी शामिल करें।', help: 'गणना मानती है कि किस्त महीने की शुरुआत में जमा होती है और तय वार्षिक दर पर मासिक चक्रवृद्धि होती है। शुल्क और कर शामिल नहीं हैं। वास्तविक रिटर्न अलग हो सकते हैं।' },
      json: { title: 'JSON फ़ॉर्मैटर और वैलिडेटर', description: 'ब्राउज़र में JSON को व्यवस्थित करें, जाँचें, छोटा करें या YAML और TypeScript में बदलें।', help: 'JSON डालें और कोई विकल्प चुनें। ऑब्जेक्ट की कुंजियों और स्ट्रिंग के लिए दोहरे उद्धरण चिह्न लगाएँ। आख़िरी आइटम के बाद कॉमा हटा दें।' },
    },
    percentage: { of: 'N का P% कितना है?', ratio: 'X, Y का कितना प्रतिशत है?', rate: 'प्रतिशत', number: 'संख्या', part: 'भाग (X)', whole: 'कुल (Y)', result: 'परिणाम', zero: 'कुल मान शून्य नहीं हो सकता।', invalid: 'दोनों फ़ील्ड में मान्य संख्या डालें।' },
    sip: { monthly: 'मासिक निवेश (INR)', rate: 'अनुमानित वार्षिक रिटर्न (%)', years: 'अवधि (वर्ष)', step: 'निवेश में वार्षिक वृद्धि (%)', value: 'अनुमानित मूल्य', invested: 'कुल निवेश', gain: 'अनुमानित लाभ', annual: 'साल-दर-साल अनुमान', year: 'वर्ष', invalid: 'शून्य या अधिक निवेश, 0 से 100% रिटर्न और वार्षिक वृद्धि, तथा 1 से 50 के बीच पूरे वर्ष डालें।' },
    json: { input: 'JSON डालें', output: 'आउटपुट', two: 'फ़ॉर्मैट करें (2 स्पेस)', four: 'फ़ॉर्मैट करें (4 स्पेस)', minify: 'छोटा करें', yaml: 'YAML में बदलें', typescript: 'TypeScript प्रकार बनाएँ', clear: 'साफ़ करें', copy: 'आउटपुट कॉपी करें', copied: 'कॉपी हो गया', copyFailed: 'कॉपी नहीं हो सका। आउटपुट चुनकर खुद कॉपी करें।', invalid: 'अमान्य JSON। उद्धरण चिह्न, कोष्ठक और कॉमा जाँचें।', conversionFailed: 'इस मान्य JSON को चुने हुए फ़ॉर्मैट में बदला नहीं जा सका।' },
  },
  'zh-hans': {
    language: '语言', unavailable: '此页面暂未提供该语言版本。',
    openHome: '打开首页', skip: '跳到主要内容', navigation: '工具分类',
    directory: '完整工具目录（英文）', privacy: '隐私政策（英文）', terms: '使用条款（英文）',
    related: '相关工具',
    pages: {
      home: { title: '免费计算器与开发工具', description: '计算百分比、估算定投收益或格式化 JSON。这些工具直接在浏览器中运行。' },
      finance: { title: '财务计算器', description: '计算百分比，或估算每月定投的未来价值。' },
      developer: { title: '开发工具', description: '在浏览器中检查、格式化或转换 JSON。' },
      directory: { title: '工具目录', description: '查找计算器、开发工具、PDF 转换工具、设计工具和日常实用工具。' },
      pdf: { title: 'PDF 工具', description: '在浏览器中压缩、合并、拆分或旋转 PDF，或将其转换为 Word 或图片。文件保留在浏览器中。' },
      audio: { title: '音频工具', description: '在浏览器中转换、压缩、裁剪、合并音频或进行峰值归一化。下载前可试听结果。' },
      percentage: { title: '百分比计算器', description: '计算一个数的指定百分比，或求一个数占另一个数的百分比。', help: '计算 N 的 P% 时，先将 P 除以 100，再乘以 N。例如，250 的 18% 等于 45。求占比时，将部分除以总数，再乘以 100。' },
      sip: { title: '定投计算器', description: '以印度卢比估算每月定投的未来价值，也可以设置每年增加的投入比例。', help: '计算假设每月月初投入，按固定年化收益率逐月复利。结果未计入费用和税款，实际收益可能不同。' },
      json: { title: 'JSON 格式化与校验', description: '在浏览器中格式化、校验或压缩 JSON，也可以转换为 YAML 或 TypeScript。', help: '粘贴 JSON 后选择操作。对象键和字符串须使用双引号，最后一项后不要保留逗号。' },
    },
    percentage: { of: 'N 的 P% 是多少？', ratio: 'X 占 Y 的百分之几？', rate: '百分比', number: '数值', part: '部分（X）', whole: '总数（Y）', result: '计算结果', zero: '总数不能为零。', invalid: '请输入两个有效数字。' },
    sip: { monthly: '每月投入（INR）', rate: '预计年化收益率（%）', years: '年数', step: '每年投入增幅（%）', value: '预计总额', invested: '累计投入', gain: '预计收益', annual: '逐年预测', year: '年份', invalid: '请输入非负投入金额、0 至 100% 的收益率和投入增幅，以及 1 至 50 之间的整数年数。' },
    json: { input: 'JSON 输入', output: '输出', two: '格式化（2 空格）', four: '格式化（4 空格）', minify: '压缩', yaml: '转为 YAML', typescript: '生成 TypeScript 类型', clear: '清空', copy: '复制输出', copied: '已复制', copyFailed: '复制失败，请手动选择并复制输出。', invalid: 'JSON 无效。请检查引号、括号和逗号。', conversionFailed: '此 JSON 有效，但无法转换为所选格式。' },
  },
  ar: {
    language: 'اللغة', unavailable: 'هذه الصفحة غير متاحة بهذه اللغة.',
    openHome: 'فتح الصفحة الرئيسية', skip: 'انتقل إلى المحتوى', navigation: 'فئات الأدوات',
    directory: 'دليل الأدوات الكامل (بالإنجليزية)', privacy: 'سياسة الخصوصية (بالإنجليزية)', terms: 'الشروط (بالإنجليزية)',
    related: 'أدوات ذات صلة',
    pages: {
      home: { title: 'حاسبات وأدوات تطوير مجانية', description: 'احسب النسب المئوية، وقدّر قيمة استثماراتك الدورية، ونسّق بيانات JSON. تعمل هذه الأدوات مباشرة في متصفحك.' },
      finance: { title: 'حاسبات مالية', description: 'احسب النسب المئوية وقدّر القيمة المستقبلية لاستثماراتك الشهرية.' },
      developer: { title: 'أدوات المطورين', description: 'تحقّق من بيانات JSON ونسّقها أو حوّلها إلى صيغة أخرى في متصفحك.' },
      directory: { title: 'دليل الأدوات', description: 'اعثر على الحاسبات وأدوات المطورين ومحولات PDF وأدوات التصميم والأدوات اليومية.' },
      pdf: { title: 'أدوات PDF', description: 'اضغط ملفات PDF أو ادمجها أو قسّمها أو دوّرها أو حوّلها إلى Word أو صور. تبقى ملفاتك في المتصفح.' },
      audio: { title: 'أدوات الصوت', description: 'حوّل الصوت أو اضغطه أو قصّه أو ادمجه أو سوِّ مستوى ذروته في المتصفح. استمع إلى الناتج قبل تنزيله.' },
      percentage: { title: 'حاسبة النسبة المئوية', description: 'احسب نسبة مئوية من عدد، أو اعرف النسبة التي يمثّلها عدد من عدد آخر.', help: 'لحساب نسبة مئوية من عدد، اقسم النسبة على 100 واضرب الناتج في العدد. مثلاً، 18% من 250 تساوي 45. ولحساب نسبة الجزء من الكل، اقسم الجزء على الكل واضرب في 100.' },
      sip: { title: 'حاسبة الاستثمار الدوري', description: 'قدّر القيمة المستقبلية لاستثماراتك الشهرية بالروبية الهندية، مع إمكانية زيادة مبلغ الاستثمار كل عام.', help: 'يفترض الحساب إيداع المبلغ في بداية كل شهر وعائداً سنوياً ثابتاً يُحتسب بشكل مركّب شهرياً. التقدير لا يشمل الرسوم والضرائب، وقد تختلف العوائد الفعلية.' },
      json: { title: 'منسّق JSON وأداة التحقّق', description: 'نسّق بيانات JSON وتحقّق منها وصغّرها أو حوّلها إلى YAML أو TypeScript في متصفحك.', help: 'ألصق بيانات JSON واختر العملية. استخدم علامات اقتباس مزدوجة للمفاتيح والنصوص، واحذف الفاصلة بعد العنصر الأخير.' },
    },
    percentage: { of: 'حساب نسبة من عدد', ratio: 'حساب نسبة الجزء من الكل', rate: 'النسبة المئوية', number: 'العدد', part: 'الجزء (X)', whole: 'الكل (Y)', result: 'النتيجة', zero: 'لا يمكن أن يكون الكل صفراً.', invalid: 'أدخل عدداً صالحاً في كل حقل.' },
    sip: { monthly: 'الاستثمار الشهري (INR)', rate: 'العائد السنوي المتوقع (%)', years: 'عدد السنوات', step: 'الزيادة السنوية في الاستثمار (%)', value: 'القيمة المقدّرة', invested: 'إجمالي الاستثمار', gain: 'الربح المقدّر', annual: 'التقدير لكل سنة', year: 'السنة', invalid: 'أدخل مبلغاً غير سالب، ونسباً بين 0 و100% للعائد والزيادة، وعدد سنوات صحيحاً بين 1 و50.' },
    json: { input: 'بيانات JSON', output: 'الناتج', two: 'تنسيق (مسافتان)', four: 'تنسيق (أربع مسافات)', minify: 'تصغير', yaml: 'تحويل إلى YAML', typescript: 'إنشاء أنواع TypeScript', clear: 'مسح', copy: 'نسخ الناتج', copied: 'تم النسخ', copyFailed: 'تعذّر النسخ. حدّد الناتج وانسخه يدوياً.', invalid: 'بيانات JSON غير صالحة. تحقّق من علامات الاقتباس والأقواس والفواصل.', conversionFailed: 'بيانات JSON صالحة، لكن تعذّر تحويلها إلى الصيغة المحددة.' },
  },
};

const labels: Record<string, [hi: string, zh: string, ar: string]> = {
  'Tools': ['टूल', '工具', 'الأدوات'],
  'All tools': ['सभी टूल', '所有工具', 'جميع الأدوات'],
  'English': ['अंग्रेज़ी', '英文', 'الإنجليزية'],
  'Hide tools sidebar': ['टूल साइडबार छिपाएँ', '隐藏工具侧栏', 'إخفاء الشريط الجانبي للأدوات'],
  'Show tools sidebar': ['टूल साइडबार दिखाएँ', '显示工具侧栏', 'إظهار الشريط الجانبي للأدوات'],
  'Find a tool': ['टूल खोजें', '查找工具', 'ابحث عن أداة'],
  'Find a tool in the sidebar': ['साइडबार में टूल खोजें', '在侧栏中查找工具', 'ابحث عن أداة في الشريط الجانبي'],
  'Clear tool search': ['टूल खोज साफ़ करें', '清除工具搜索', 'مسح البحث عن الأدوات'],
  'No tools match your search.': ['खोज से कोई टूल नहीं मिला।', '没有匹配的工具。', 'لا توجد أدوات تطابق بحثك.'],
  'Category overview': ['श्रेणी देखें', '查看分类', 'عرض الفئة'],
  'Search tools': ['टूल खोजें', '搜索工具', 'البحث عن الأدوات'],
  'Clear search': ['खोज साफ़ करें', '清除搜索', 'مسح البحث'],
  'Reset filters': ['फ़िल्टर रीसेट करें', '重置筛选', 'إعادة ضبط عوامل التصفية'],
  'Search results': ['खोज परिणाम', '搜索结果', 'نتائج البحث'],
  'Explore Specialized Workspaces': ['टूल की श्रेणियाँ देखें', '探索各类工具', 'استكشف فئات الأدوات'],
  'All Utilities Directory': ['सभी टूल की सूची', '工具目录', 'دليل الأدوات'],
  'Open Workspace': ['श्रेणी खोलें', '打开分类', 'فتح الفئة'],
  'View category': ['श्रेणी देखें', '查看分类', 'عرض الفئة'],
  'Site navigation': ['साइट नेविगेशन', '网站导航', 'التنقل في الموقع'],
  'Desktop shortcuts': ['शॉर्टकट', '快捷入口', 'الاختصارات'],
  'Tool Categories': ['टूल की श्रेणियाँ', '工具分类', 'فئات الأدوات'],
  'Toggle navigation menu': ['नेविगेशन मेनू खोलें या बंद करें', '展开或收起导航菜单', 'فتح قائمة التنقل أو إغلاقها'],
  'Guides': ['मार्गदर्शिकाएँ', '指南', 'الأدلة'],
  'How-To': ['इस्तेमाल कैसे करें', '操作教程', 'شروحات الاستخدام'],
  'Resume Builder': ['रिज़्यूमे बनाएँ', '简历制作器', 'منشئ السيرة الذاتية'],
  'ATS Resume Builder': ['एटीएस रिज़्यूमे बनाएँ', 'ATS 简历制作器', 'منشئ سيرة ذاتية متوافق مع ATS'],
  'More': ['और देखें', '更多', 'المزيد'],
  'Home': ['मुखपृष्ठ', '首页', 'الرئيسية'],
  'Breadcrumb': ['पेज का पथ', '面包屑导航', 'مسار التنقل'],
  'Finance Tools': ['वित्तीय टूल', '财务工具', 'الأدوات المالية'],
  'Developer Tools': ['डेवलपर टूल', '开发工具', 'أدوات المطورين'],
  'Design & Creative Studio': ['डिज़ाइन और क्रिएटिव टूल', '设计与创意工具', 'أدوات التصميم والإبداع'],
  'PDF Utilities': ['पीडीएफ़ टूल', 'PDF 工具', 'أدوات PDF'],
  'Audio Tools': ['ऑडियो टूल', '音频工具', 'أدوات الصوت'],
  'Everyday Utilities': ['रोज़मर्रा के टूल', '日常工具', 'أدوات يومية'],
  'Biodata Tools': ['बायोडाटा टूल', '婚介资料工具', 'أدوات بيانات الزواج'],
  'Gaming Tools': ['गेमिंग टूल', '游戏工具', 'أدوات الألعاب'],
  'Makers Tools': ['मेकर टूल', '创客工具', 'أدوات الصنّاع'],
  'Finance': ['वित्त', '财务', 'المالية'],
  'Developer': ['डेवलपर', '开发', 'التطوير'],
  'Design': ['डिज़ाइन', '设计', 'التصميم'],
  'Audio': ['ऑडियो', '音频', 'الصوت'],
  'Gaming': ['गेमिंग', '游戏', 'الألعاب'],
  'Makers': ['मेकर', '创客', 'الصنّاع'],
  'Biodata': ['बायोडाटा', '婚介资料', 'بيانات الزواج'],
  'Everyday': ['रोज़मर्रा', '日常', 'أدوات يومية'],
  'Explore Related Tools': ['संबंधित टूल देखें', '探索相关工具', 'استكشف الأدوات ذات الصلة'],
  'Try tool': ['टूल आज़माएँ', '试用工具', 'جرّب الأداة'],
  'Formula': ['सूत्र', '公式', 'المعادلة'],
  'Example': ['उदाहरण', '示例', 'مثال'],
  'Result': ['परिणाम', '结果', 'النتيجة'],
  'Reset': ['रीसेट करें', '重置', 'إعادة ضبط'],
  'Enter Known Values': ['ज्ञात मान डालें', '输入已知数值', 'أدخل القيم المعروفة'],
  'Calculated in this tab': ['गणना इसी टैब में होती है', '计算在此标签页中完成', 'يُجرى الحساب في علامة التبويب هذه'],
  'Decimal rate': ['दशमलव दर', '小数比率', 'النسبة العشرية'],
  'Remaining amount': ['बाकी राशि', '剩余数值', 'المبلغ المتبقي'],
  'Ratio': ['अनुपात', '比值', 'النسبة'],
  'Difference': ['अंतर', '差值', 'الفرق'],
  'years': ['वर्ष', '年', 'سنة'],
  'Print this calculation': ['यह गणना प्रिंट करें', '打印此计算', 'طباعة هذا الحساب'],
  'Formatting': ['फ़ॉर्मैटिंग', '格式化', 'التنسيق'],
  'Data Formatting': ['डेटा फ़ॉर्मैटिंग', '数据格式化', 'تنسيق البيانات'],
  'Advanced Generics': ['रूपांतरण', '转换', 'التحويل'],
  'Beautified JSON': ['व्यवस्थित JSON', '格式化的 JSON', 'بيانات JSON منسّقة'],
  'Minified JSON': ['छोटा किया गया JSON', '压缩的 JSON', 'بيانات JSON مصغّرة'],
  'YAML Format': ['YAML फ़ॉर्मैट', 'YAML 格式', 'صيغة YAML'],
  'TypeScript Interfaces': ['TypeScript इंटरफ़ेस', 'TypeScript 接口', 'واجهات TypeScript'],
  'Error': ['त्रुटि', '错误', 'خطأ'],
  'Output appears here after the text is formatted': ['फ़ॉर्मैट करने पर आउटपुट यहाँ दिखेगा', '格式化后将在此显示输出', 'سيظهر الناتج هنا بعد التنسيق'],
  'Privacy Policy': ['गोपनीयता नीति', '隐私政策', 'سياسة الخصوصية'],
  'Terms of Use': ['उपयोग की शर्तें', '使用条款', 'شروط الاستخدام'],
  'Contact': ['संपर्क', '联系', 'اتصل بنا'],
  'About': ['हमारे बारे में', '关于我们', 'من نحن'],
  'Finance Hub': ['वित्तीय टूल देखें', '财务工具', 'الأدوات المالية'],
  'Developer Hub': ['डेवलपर टूल देखें', '开发工具', 'أدوات المطورين'],
  'PDF Hub': ['पीडीएफ़ टूल देखें', 'PDF 工具', 'أدوات PDF'],
  'Finance Suite': ['वित्तीय टूल', '财务工具', 'الأدوات المالية'],
  'Dev Tools': ['डेवलपर टूल', '开发工具', 'أدوات المطورين'],
};

const translationIndex = { hi: 0, 'zh-hans': 1, ar: 2 } as const;

export function navigationText(locale: Locale, value: string) {
  if (locale === 'en') return value;
  const entry = Object.hasOwn(labels, value) ? labels[value]
    : Object.hasOwn(localizedContent, value) ? localizedContent[value] : undefined;
  return entry?.[translationIndex[locale]] ?? value;
}

export function localizedPageCopy(locale: Locale, href: string) {
  if (locale === 'en') return undefined;
  const { page } = localizedLocation(href);
  return page ? pageCopy(locale, page) : undefined;
}

export function pageCopy(locale: Locale, page: LocalizedPage): PageCopy {
  if (isFinanceRoute(page)) {
    const [title, description] = financePageCopy[page][locale];
    return { title, description };
  }
  if (isDeveloperRoute(page)) {
    if (locale === 'en') {
      const { title, description } = getNewTool(page, 'dev')!;
      return { title, description };
    }
    const [, title, description] = developerRouteCopy[page][locale];
    return { title, description };
  }
  if (isStandalonePdfRoute(page)) {
    const [, title, description] = pdfStandaloneCopy[page][locale];
    return { title, description };
  }
  if (isPdfRoute(page)) {
    if (locale === 'en') {
      const { title, description } = getNewTool(page, 'pdf')!;
      return { title, description };
    }
    const [, title, description] = pdfRouteCopy[page][locale];
    return { title, description };
  }
  if (Object.hasOwn(audioPageModes, page)) {
    const mode = audioPageModes[page as AudioPage];
    const audio = AUDIO_TOOLS.find((tool) => tool.mode === mode)!;
    return { title: navigationText(locale, audio.title), description: navigationText(locale, audio.description) };
  }
  return localizedCopy[locale].pages[page as Exclude<LocalizedPage, AudioPage | PdfRoute | DeveloperRoute | FinanceRoute>];
}

