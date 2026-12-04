export const financeRoutes = {
  "finance/compound-interest": {
    "en": "finance/compound-interest",
    "hi": "वित्त/चक्रवृद्धि-ब्याज",
    "zh-hans": "财务/复利计算器",
    "ar": "المالية/حاسبة-الفائدة-المركبة"
  },
  "finance/mortgage-calculator": {
    "en": "finance/mortgage-calculator",
    "hi": "वित्त/गृह-ऋण-कैलकुलेटर",
    "zh-hans": "财务/房贷计算器",
    "ar": "المالية/حاسبة-الرهن-العقاري"
  },
  "finance/roi-calculator": {
    "en": "finance/roi-calculator",
    "hi": "वित्त/निवेश-रिटर्न-कैलकुलेटर",
    "zh-hans": "财务/投资回报率计算器",
    "ar": "المالية/حاسبة-عائد-الاستثمار"
  },
  "finance/lumpsum-calculator": {
    "en": "finance/lumpsum-calculator",
    "hi": "वित्त/एकमुश्त-निवेश-कैलकुलेटर",
    "zh-hans": "财务/一次性投资计算器",
    "ar": "المالية/حاسبة-الاستثمار-دفعة-واحدة"
  },
  "finance/fd-calculator": {
    "en": "finance/fd-calculator",
    "hi": "वित्त/सावधि-जमा-कैलकुलेटर",
    "zh-hans": "财务/定期存款计算器",
    "ar": "المالية/حاسبة-الوديعة-لأجل"
  },
  "finance/savings-goal": {
    "en": "finance/savings-goal",
    "hi": "वित्त/बचत-लक्ष्य",
    "zh-hans": "财务/储蓄目标计算器",
    "ar": "المالية/حاسبة-هدف-الادخار"
  },
  "finance/retirement-corpus": {
    "en": "finance/retirement-corpus",
    "hi": "वित्त/सेवानिवृत्ति-निधि",
    "zh-hans": "财务/退休储备金计算器",
    "ar": "المالية/حاسبة-مدخرات-التقاعد"
  },
  "finance/inflation-calculator": {
    "en": "finance/inflation-calculator",
    "hi": "वित्त/महँगाई-कैलकुलेटर",
    "zh-hans": "财务/通胀计算器",
    "ar": "المالية/حاسبة-التضخم"
  },
  "finance/loan-prepayment": {
    "en": "finance/loan-prepayment",
    "hi": "वित्त/कर्ज़-की-जल्दी-अदायगी",
    "zh-hans": "财务/贷款提前还款计算器",
    "ar": "المالية/حاسبة-السداد-المبكر-للقرض"
  },
  "finance/car-loan": {
    "en": "finance/car-loan",
    "hi": "वित्त/कार-लोन-कैलकुलेटर",
    "zh-hans": "财务/车贷计算器",
    "ar": "المالية/حاسبة-قرض-السيارة"
  },
  "finance/percentage-change-calculator": {
    "en": "finance/percentage-change-calculator",
    "hi": "वित्त/प्रतिशत-बदलाव",
    "zh-hans": "财务/百分比变化计算器",
    "ar": "المالية/حاسبة-التغير-المئوي"
  },
  "finance/reverse-percentage-calculator": {
    "en": "finance/reverse-percentage-calculator",
    "hi": "वित्त/उलटी-प्रतिशत-गणना",
    "zh-hans": "财务/反向百分比计算器",
    "ar": "المالية/حاسبة-النسبة-المئوية-العكسية"
  },
  "finance/discount-calculator-after-tax": {
    "en": "finance/discount-calculator-after-tax",
    "hi": "वित्त/कर-सहित-छूट-कैलकुलेटर",
    "zh-hans": "财务/税后折扣计算器",
    "ar": "المالية/حاسبة-الخصم-بعد-الضريبة"
  }
} as const;

export type FinanceRoute = keyof typeof financeRoutes;

export function isFinanceRoute(id: string): id is FinanceRoute {
  return Object.hasOwn(financeRoutes, id);
}

export const financePageCopy = {
  "finance/compound-interest": {
    "en": [
      "Compound Interest Calculator",
      "Calculates future value with annual, quarterly, monthly, or daily compounding from A = P(1 + r/n)^(nt)."
    ],
    "hi": [
      "चक्रवृद्धि ब्याज कैलकुलेटर",
      "A = P(1 + r/n)^(nt) से वार्षिक, त्रैमासिक, मासिक या दैनिक संयोजन के साथ भविष्य के मूल्य की गणना करता है।"
    ],
    "zh-hans": [
      "复利计算器",
      "通过年度、季度、每月或每日复利计算未来价值 A = P(1 + r/n)^(nt)。"
    ],
    "ar": [
      "حاسبة الفائدة المركبة",
      "حساب القيمة المستقبلية بتركيب سنوي أو ربع سنوي أو شهري أو يومي من A = P(1 + r/n)^(nt)."
    ]
  },
  "finance/mortgage-calculator": {
    "en": [
      "Mortgage Calculator",
      "Estimates the monthly mortgage payment, total interest, and payoff amount for a loan balance, rate, and term."
    ],
    "hi": [
      "बंधक कैलक्यूलेटर",
      "मासिक बंधक भुगतान, कुल ब्याज और ऋण शेष, दर और अवधि के लिए भुगतान राशि का अनुमान लगाता है।"
    ],
    "zh-hans": [
      "抵押计算器",
      "估算每月抵押贷款还款额、总利息以及贷款余额、利率和期限的还款金额。"
    ],
    "ar": [
      "حاسبة الرهن العقاري",
      "تقدير دفعة الرهن العقاري الشهرية وإجمالي الفائدة ومبلغ العائد لرصيد القرض وسعره ومدته."
    ]
  },
  "finance/roi-calculator": {
    "en": [
      "ROI and CAGR Calculator",
      "Calculates total return and compound annual growth rate from a starting value, ending value, and holding period."
    ],
    "hi": [
      "आरओआई और सीएजीआर कैलकुलेटर",
      "प्रारंभिक मूल्य, अंतिम मूल्य और होल्डिंग अवधि से कुल रिटर्न और चक्रवृद्धि वार्षिक वृद्धि दर की गणना करता है।"
    ],
    "zh-hans": [
      "投资回报率和复合年增长率计算器",
      "根据起始值、终止值和持有期计算总回报和复合年增长率。"
    ],
    "ar": [
      "حاسبة العائد على الاستثمار ومعدل النمو السنوي المركب",
      "حساب إجمالي العائد ومعدل النمو السنوي المركب من قيمة البداية وقيمة النهاية وفترة الاحتفاظ."
    ]
  },
  "finance/lumpsum-calculator": {
    "en": [
      "Lumpsum Calculator",
      "Projects one deposit with monthly compounding, plus gain and a Rule of 72 estimate. No further deposits are added."
    ],
    "hi": [
      "एकमुश्त कैलकुलेटर",
      "मासिक चक्रवृद्धि, प्लस लाभ और 72 अनुमान के नियम के साथ एक जमा परियोजना। कोई और जमा राशि नहीं जोड़ी गई है."
    ],
    "zh-hans": [
      "一次性计算器",
      "预测一笔存款每月复利，加上收益和 72 规则估计。不再添加更多存款。"
    ],
    "ar": [
      "حاسبة المبلغ المقطوع",
      "مشاريع وديعة واحدة مع مضاعفة شهرية، بالإضافة إلى المكاسب وتقدير قاعدة 72. لا تتم إضافة أي ودائع أخرى."
    ]
  },
  "finance/fd-calculator": {
    "en": [
      "Fixed Deposit Calculator",
      "Estimates fixed-deposit maturity from principal, annual rate, tenure, and compounding frequency, plus interest earned."
    ],
    "hi": [
      "सावधि जमा कैलकुलेटर",
      "मूलधन, वार्षिक दर, कार्यकाल और चक्रवृद्धि आवृत्ति, साथ ही अर्जित ब्याज से निश्चित जमा परिपक्वता का अनुमान लगाता है।"
    ],
    "zh-hans": [
      "定期存款计算器",
      "根据本金、年利率、期限、复利频率以及所赚取的利息估算定期存款到期日。"
    ],
    "ar": [
      "حاسبة الودائع الثابتة",
      "تقدير استحقاق الودائع الثابتة من أصل المبلغ، ومعدل الفائدة السنوي، والحيازة، والتكرار المركب، بالإضافة إلى الفائدة المكتسبة."
    ]
  },
  "finance/savings-goal": {
    "en": [
      "Savings Goal Calculator",
      "Monthly deposit, paid at the start of each month, that reaches a target at a constant annual return. No starting balance."
    ],
    "hi": [
      "बचत लक्ष्य कैलक्यूलेटर",
      "मासिक जमा, प्रत्येक माह की शुरुआत में भुगतान किया जाता है, जो निरंतर वार्षिक रिटर्न के लक्ष्य तक पहुंचता है। कोई आरंभिक संतुलन नहीं."
    ],
    "zh-hans": [
      "储蓄目标计算器",
      "每月存款在每个月初支付，达到固定年度回报的目标。无起始余额。"
    ],
    "ar": [
      "حاسبة هدف الادخار",
      "وديعة شهرية، تُدفع في بداية كل شهر، وتصل إلى الهدف بعائد سنوي ثابت. لا يوجد رصيد البداية."
    ]
  },
  "finance/retirement-corpus": {
    "en": [
      "Retirement Corpus Calculator",
      "Inflates today's expense to retirement, then discounts a flat annual amount for the retirement years."
    ],
    "hi": [
      "सेवानिवृत्ति निधि कैलकुलेटर",
      "मौजूदा खर्च को महँगाई के हिसाब से सेवानिवृत्ति तक बढ़ाता है और फिर अपेक्षित वार्षिक खर्च से ज़रूरी निधि का अनुमान लगाता है।"
    ],
    "zh-hans": [
      "退休储备金计算器",
      "按通胀率估算退休时的支出，再根据退休后的固定年度支出折现，估算所需储备金。"
    ],
    "ar": [
      "حاسبة التقاعد",
      "يقوم بتضخيم نفقات اليوم حتى التقاعد، ثم يقوم بخصم مبلغ سنوي ثابت لسنوات التقاعد."
    ]
  },
  "finance/inflation-calculator": {
    "en": [
      "Inflation Calculator",
      "Estimates a future price after inflation and the purchasing-power change of a present amount over selected years."
    ],
    "hi": [
      "मुद्रास्फीति कैलकुलेटर",
      "मुद्रास्फीति के बाद भविष्य की कीमत और चयनित वर्षों में वर्तमान राशि की क्रय-शक्ति में परिवर्तन का अनुमान लगाता है।"
    ],
    "zh-hans": [
      "通货膨胀计算器",
      "估计通货膨胀后的未来价格和选定年份当前金额的购买力变化。"
    ],
    "ar": [
      "حاسبة التضخم",
      "تقدير السعر المستقبلي بعد التضخم وتغير القوة الشرائية لمبلغ حالي خلال سنوات محددة."
    ]
  },
  "finance/loan-prepayment": {
    "en": [
      "Loan Prepayment Calculator",
      "Keeps the EMI and adds an extra amount every month, then reports interest saved and months removed."
    ],
    "hi": [
      "ऋण पूर्वभुगतान कैलकुलेटर",
      "EMI रखता है और हर महीने एक अतिरिक्त राशि जोड़ता है, फिर ब्याज की बचत और हटाए गए महीनों की रिपोर्ट करता है।"
    ],
    "zh-hans": [
      "贷款提前还款计算器",
      "保留 EMI 并每月添加额外金额，然后报告节省的利息和删除的月份。"
    ],
    "ar": [
      "حاسبة الدفع المسبق للقرض",
      "يحتفظ بـ EMI ويضيف مبلغًا إضافيًا كل شهر، ثم يُبلغ عن الفوائد المحفوظة والأشهر المحذوفة."
    ]
  },
  "finance/car-loan": {
    "en": [
      "Car Loan EMI Calculator",
      "Calculates a reducing-balance car-loan EMI, total interest, and total payable from loan amount, rate, and tenure."
    ],
    "hi": [
      "कार ऋण EMI कैलकुलेटर",
      "घटते-शेष कार-ऋण EMI, कुल ब्याज और ऋण राशि, दर और कार्यकाल से देय कुल की गणना करता है।"
    ],
    "zh-hans": [
      "汽车贷款EMI计算器",
      "根据贷款金额、利率和期限计算余额减少的汽车贷款 EMI、总利息和应付总额。"
    ],
    "ar": [
      "حاسبة قرض السيارة EMI",
      "حساب قرض السيارة ذو الرصيد المتناقص EMI وإجمالي الفائدة وإجمالي الدفع من مبلغ القرض ومعدله ومدته."
    ]
  },
  "finance/percentage-change-calculator": {
    "en": [
      "Percentage Increase or Decrease Calculator",
      "The calculator measures percentage increase or decrease from old to new values and shows the signed rate, absolute change, formula, and steps."
    ],
    "hi": [
      "प्रतिशत वृद्धि या कमी कैलकुलेटर",
      "कैलकुलेटर पुराने से नए मानों में प्रतिशत वृद्धि या कमी को मापता है और हस्ताक्षरित दर, पूर्ण परिवर्तन, सूत्र और चरणों को दिखाता है।"
    ],
    "zh-hans": [
      "增加或减少百分比计算器",
      "该计算器测量从旧值到新值的增加或减少百分比，并显示带符号的比率、绝对变化、公式和步骤。"
    ],
    "ar": [
      "حاسبة نسبة الزيادة أو النقصان",
      "تقيس الآلة الحاسبة النسبة المئوية للزيادة أو النقصان من القيم القديمة إلى القيم الجديدة وتظهر المعدل الموقع والتغير المطلق والصيغة والخطوات."
    ]
  },
  "finance/reverse-percentage-calculator": {
    "en": [
      "Reverse Percentage Calculator Original Value",
      "The calculator finds an original amount before a percentage increase or decrease and shows the inverse formula, multiplier, and forward check."
    ],
    "hi": [
      "रिवर्स प्रतिशत कैलकुलेटर मूल मान",
      "कैलकुलेटर प्रतिशत वृद्धि या कमी से पहले एक मूल राशि ढूंढता है और व्युत्क्रम सूत्र, गुणक और आगे की जांच दिखाता है।"
    ],
    "zh-hans": [
      "反向百分比计算器 原始值",
      "计算器查找增加或减少百分比之前的原始金额，并显示逆公式、乘数和前向检查。"
    ],
    "ar": [
      "عكس حاسبة النسبة المئوية القيمة الأصلية",
      "تعثر الآلة الحاسبة على المبلغ الأصلي قبل الزيادة أو النقصان في النسبة المئوية وتعرض الصيغة العكسية والمضاعف والشيك الآجل."
    ]
  },
  "finance/discount-calculator-after-tax": {
    "en": [
      "Discount Calculator After Tax",
      "Discount is applied first, then tax on the reduced price. A 1,000 price at 20% off and 5% tax is 840."
    ],
    "hi": [
      "टैक्स के बाद डिस्काउंट कैलकुलेटर",
      "पहले छूट लागू होती है, फिर घटी हुई कीमत पर टैक्स। 20% छूट और 5% टैक्स पर 1,000 की कीमत 840 है।"
    ],
    "zh-hans": [
      "税后折扣计算器",
      "先计算折扣，再对折后金额计税。原价为 1,000、折扣为 20%、税率为 5% 时，应付 840。"
    ],
    "ar": [
      "حاسبة الخصم بعد الضريبة",
      "يتم تطبيق الخصم أولا، ثم الضريبة على السعر المخفض. سعر 1000 بخصم 20% وضريبة 5% هو 840."
    ]
  }
} as const;
