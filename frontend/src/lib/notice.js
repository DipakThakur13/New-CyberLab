// Builds a plain-language privacy notice draft from a few answers.
//
// Rule 3 of the DPDP Rules says a notice must stand on its own, be in clear and
// plain language, list the personal data and the purpose, and tell people how
// to withdraw consent, use their rights and complain to the Board. The draft
// covers those points and the usual good-practice sections around them.
// It is a starting point for a real notice, not a finished legal document.

export const DATA_TYPES = [
  { id: "contact", label: "Name and contact details", text: "your name, phone number, email address and postal address" },
  { id: "identity", label: "Identity documents (Aadhaar, PAN, etc.)", text: "identity details you give us, such as PAN or Aadhaar number, where the law requires or allows us to ask for them" },
  { id: "payment", label: "Payment and billing details", text: "billing details and records of payments (card and UPI details are handled by our payment provider; we do not store them)" },
  { id: "account", label: "Account and login details", text: "your account username, encrypted password and account settings" },
  { id: "orders", label: "Orders, bookings or service history", text: "records of the products, bookings or services you have asked us for" },
  { id: "health", label: "Health information", text: "health information you give us or that we record while providing care, such as symptoms, reports and prescriptions" },
  { id: "education", label: "Student and education records", text: "admission details, attendance, marks and other education records" },
  { id: "employment", label: "Job applications and employee records", text: "details in job applications and, for staff, employment and payroll records" },
  { id: "usage", label: "Website usage and device data", text: "technical data such as IP address, device type and pages visited" },
  { id: "messages", label: "Messages you send us", text: "the content of enquiries, emails, chat and WhatsApp messages you send us" },
];

export const PURPOSES = [
  { id: "service", label: "To provide the product or service", text: "to provide the products or services you ask for, and to contact you about them" },
  { id: "payments", label: "To take payments and issue invoices", text: "to take payments, issue invoices and keep accounts" },
  { id: "support", label: "To answer enquiries and give support", text: "to answer your questions and give you support" },
  { id: "legal", label: "To meet legal and regulatory duties", text: "to meet our legal, tax and regulatory duties" },
  { id: "marketing", label: "To send offers and updates (with consent)", text: "to send you offers and updates, only if you have agreed to receive them" },
  { id: "improve", label: "To improve the website or service", text: "to understand how our website and services are used and to improve them" },
  { id: "security", label: "To keep systems secure and prevent fraud", text: "to keep our systems secure and to prevent fraud and misuse" },
];

export const SHARING = [
  { id: "payments", label: "Payment providers", text: "payment providers, to process your payments" },
  { id: "hosting", label: "Hosting, cloud and IT providers", text: "hosting, cloud storage and IT support providers, who store or process data on our instructions" },
  { id: "delivery", label: "Delivery and logistics partners", text: "delivery and logistics partners, to deliver your orders" },
  { id: "analytics", label: "Analytics or advertising tools", text: "analytics or advertising tools, where you have agreed to them" },
  { id: "professional", label: "Accountants, auditors or lawyers", text: "our accountants, auditors and legal advisers, under a duty of confidentiality" },
  { id: "authorities", label: "Government bodies when the law requires", text: "government bodies, courts and regulators, when the law requires us to" },
];

export const RETENTION = [
  { id: "service", label: "While you use the service, then deleted", text: "We keep your personal data for as long as you use our services. When it is no longer needed for the purpose it was collected for, we erase it, unless a law requires us to keep it for longer." },
  { id: "1y", label: "For 1 year after our last dealing with you", text: "We keep your personal data for one year after our last dealing with you and then erase it, unless a law requires us to keep it for longer." },
  { id: "3y", label: "For 3 years after our last dealing with you", text: "We keep your personal data for three years after our last dealing with you and then erase it, unless a law requires us to keep it for longer." },
  { id: "8y", label: "For 8 years (tax and accounting records)", text: "We keep records needed for tax and accounting for eight years, as the law requires. Other personal data is erased once it is no longer needed." },
];

export const EMPTY_NOTICE = {
  business: "", website: "", email: "", officer: "", phone: "",
  data: ["contact", "messages"], purposes: ["service", "support", "legal"], sharing: ["hosting", "authorities"],
  retention: "service", children: "no", date: "",
};

const pick = (options, ids) => options.filter((option) => ids.includes(option.id));

const HI_DATA = {
  contact: "आपका नाम, फ़ोन नंबर, ईमेल पता और डाक पता",
  identity: "कानून द्वारा आवश्यक या अनुमत पहचान विवरण, जैसे पैन (PAN) या आधार नंबर",
  payment: "बिलिंग विवरण और भुगतान रिकॉर्ड (कार्ड और यूपीआई विवरण हमारा पेमेंट प्रोवाइडर संभालता है; हम इन्हें स्टोर नहीं करते)",
  account: "आपका खाता यूज़रनेम, एन्क्रिप्टेड पासवर्ड और खाता सेटिंग्स",
  orders: "आपके द्वारा अनुरोध किए गए उत्पादों, बुकिंग या सेवाओं का रिकॉर्ड",
  health: "देखभाल के दौरान दिया या दर्ज किया गया स्वास्थ्य विवरण, जैसे लक्षण, रिपोर्ट और प्रिस्क्रिप्शन",
  education: "प्रवेश विवरण, उपस्थिति, अंक और अन्य शिक्षा रिकॉर्ड",
  employment: "नौकरी आवेदन विवरण और कर्मचारियों के लिए रोज़गार व वेतन रिकॉर्ड",
  usage: "तकनीकी डेटा जैसे आईपी पता, डिवाइस प्रकार और देखे गए पेज",
  messages: "आपकी पूछताछ, ईमेल, चैट और व्हाट्सऐप संदेशों की सामग्री",
};

const HI_PURPOSES = {
  service: "आपके द्वारा मांगी गई सेवा या उत्पाद देने और उस विषय में संपर्क करने के लिए",
  payments: "भुगतान लेने, इनवॉइस जारी करने और लेखा-जोखा रखने के लिए",
  support: "आपके प्रश्नों का उत्तर देने और सहायता प्रदान करने के लिए",
  legal: "कानूनी, कर और नियामक दायित्वों को पूरा करने के लिए",
  marketing: "केवल आपकी सहमति होने पर ऑफ़र और अपडेट भेजने के लिए",
  improve: "हमारी वेबसाइट और सेवाओं के उपयोग को समझने और बेहतर बनाने के लिए",
  security: "हमारे सिस्टम को सुरक्षित रखने और धोखाधड़ी रोकने के लिए",
};

const HI_SHARING = {
  payments: "भुगतान प्रोसेस करने के लिए पेमेंट प्रोवाइडर",
  hosting: "हमारे निर्देशों पर डेटा स्टोर या प्रोसेस करने वाले होस्टिंग, क्लाउड और आईटी प्रदाता",
  delivery: "आपके ऑर्डर पहुँचाने वाले डिलीवरी और लॉजिस्टिक्स पार्टनर",
  analytics: "आपकी सहमति होने पर एनालिटिक्स या विज्ञापन टूल",
  professional: "गोपनीयता के तहत हमारे अकाउंटेंट, ऑडिटर और कानूनी सलाहकार",
  authorities: "कानून द्वारा आवश्यक होने पर सरकारी निकाय, न्यायालय और नियामक",
};

const HI_RETENTION = {
  service: "जब तक आप हमारी सेवाओं का उपयोग करते हैं, हम आपका व्यक्तिगत डेटा रखते हैं। उद्देश्य पूरा होने के बाद हम इसे मिटा देते हैं, जब तक कानून इसे लंबे समय तक रखने की मांग न करे।",
  "1y": "आपसे हमारे अंतिम संपर्क के बाद हम एक वर्ष तक डेटा रखते हैं और फिर मिटा देते हैं, जब तक कानून इसे अधिक समय तक रखने की मांग न करे।",
  "3y": "आपसे हमारे अंतिम संपर्क के बाद हम तीन वर्ष तक डेटा रखते हैं और फिर मिटा देते हैं, जब तक कानून इसे अधिक समय तक रखने की मांग न करे।",
  "8y": "कर और लेखा-जोखा के लिए आवश्यक रिकॉर्ड कानून के अनुसार आठ वर्ष तक रखे जाते हैं। अन्य व्यक्तिगत डेटा आवश्यकता समाप्त होते ही मिटा दिया जाता है।",
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** @returns {{title:string, sections:{heading:string, paragraphs?:string[], bullets?:string[]}[], missing:string[]}} */
export function buildNotice(input, { lang = "en" } = {}) {
  const form = { ...EMPTY_NOTICE, ...input };
  const name = form.business.trim() || (lang === "hi" ? "[आपके व्यवसाय का नाम]" : "[Your business name]");
  const email = form.email.trim() || (lang === "hi" ? "[संपर्क ईमेल]" : "[contact email]");
  const who = form.officer.trim() ? `${form.officer.trim()}, ${lang === "hi" ? "ईमेल:" : "at"} ${email}` : email;
  const missing = [];
  if (!form.business.trim()) missing.push("your business name");
  if (!form.email.trim()) missing.push("a contact email");
  if (!form.data.length) missing.push("at least one kind of personal data");
  if (!form.purposes.length) missing.push("at least one purpose");

  if (lang === "hi") {
    const sections = [
      {
        heading: "हम कौन हैं",
        paragraphs: [
          `${name}${form.website.trim() ? ` (${form.website.trim()})` : ""} यह तय करता है कि आपका व्यक्तिगत डेटा कैसे और क्यों उपयोग किया जाता है। भारत के डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 (DPDP Act, 2023) के अंतर्गत हम “डेटा फ़िड्यूशियरी” हैं। यह नोटिस सरल भाषा में बताता है कि हम क्या एकत्र करते हैं, क्यों करते हैं, और आपके पास क्या विकल्प हैं।`,
        ],
      },
      { heading: "हम कौन-सा व्यक्तिगत डेटा एकत्र करते हैं", paragraphs: ["हम केवल आवश्यक जानकारी एकत्र करते हैं:"], bullets: form.data.map((id) => HI_DATA[id]).filter(Boolean) },
      { heading: "हम इसे क्यों एकत्र करते हैं", paragraphs: ["हम आपके व्यक्तिगत डेटा का उपयोग केवल निम्नलिखित उद्देश्यों के लिए करते हैं:"], bullets: form.purposes.map((id) => HI_PURPOSES[id]).filter(Boolean) },
      {
        heading: "आपकी सहमति और इसे वापस लेने का तरीका",
        paragraphs: [
          "जहाँ हम आपकी सहमति पर निर्भर करते हैं, वहाँ डेटा लेने से पहले स्पष्ट सहमति मांगी जाती है। आप किसी भी समय अपनी सहमति वापस ले सकते हैं, और यह देना जितना ही आसान है।",
          `सहमति वापस लेने के लिए ${who} पर लिखें। हम उस उद्देश्य के लिए आपका डेटा उपयोग करना बंद कर देंगे और मिटा देंगे, जब तक कानून इसे रखने की मांग न करे।`,
        ],
      },
      form.sharing.length
        ? {
            heading: "हम यह डेटा किसके साथ साझा करते हैं",
            paragraphs: ["हम आपका व्यक्तिगत डेटा बेचते नहीं हैं। इसे केवल निम्न के साथ साझा किया जाता है:", "हमारे लिए डेटा प्रोसेस करने वाले सभी पक्ष अनुबंध के तहत इसकी सुरक्षा करने के लिए बाध्य हैं।"],
            bullets: form.sharing.map((id) => HI_SHARING[id]).filter(Boolean),
          }
        : { heading: "हम यह डेटा किसके साथ साझा करते हैं", paragraphs: ["हम आपका व्यक्तिगत डेटा किसी अन्य पक्ष को बेचते या साझा नहीं करते, जब तक कानून इसकी मांग न करे।"] },
      { heading: "हम डेटा कब तक रखते हैं", paragraphs: [HI_RETENTION[form.retention] || HI_RETENTION.service] },
      {
        heading: "हम इसे कैसे सुरक्षित रखते हैं",
        paragraphs: ["हम एक्सेस कंट्रोल, उपयुक्त एन्क्रिप्शन और बैकअप जैसे उचित सुरक्षा उपाय अपनाते हैं। यदि किसी डेटा उल्लंघन (ब्रीच) का असर आपके डेटा पर पड़ता है, तो हम बिना देरी आपको और भारतीय डेटा संरक्षण बोर्ड को सूचित करेंगे।"],
      },
      {
        heading: "आपके अधिकार",
        paragraphs: ["आपको यह अधिकार है कि आप:"],
        bullets: [
          "पूछें कि आपके बारे में हमारे पास कौन-सा व्यक्तिगत डेटा है और उसका क्या उपयोग हुआ;",
          "गलत या अधूरे डेटा को सही या अपडेट कराएं;",
          "आवश्यकता समाप्त होने पर अपना डेटा मिटवाएं;",
          "अपनी शिकायत का समाधान हमारे माध्यम से कराएं;",
          "मृत्यु या अक्षमता की स्थिति में इन अधिकारों के उपयोग के लिए किसी व्यक्ति को नामित करें।",
        ],
      },
      {
        heading: "अधिकारों का उपयोग या शिकायत कैसे करें",
        paragraphs: [
          `${who}${form.phone.trim() ? ` पर लिखें या ${form.phone.trim()} पर कॉल करें` : " पर लिखें"}। हम उचित समय में और अधिकतम 90 दिनों के भीतर उत्तर देंगे।`,
          "यदि आप हमारे उत्तर से संतुष्ट नहीं हैं, तो आप भारतीय डेटा संरक्षण बोर्ड (Data Protection Board of India) से शिकायत कर सकते हैं।",
        ],
      },
      {
        heading: "बच्चों का डेटा",
        paragraphs: [
          form.children === "yes"
            ? "हमारी कुछ सेवाओं का उपयोग 18 वर्ष से कम आयु के लोग करते हैं। बच्चे का डेटा प्रोसेस करने से पहले हम माता-पिता या वैध अभिभावक की सत्यापित सहमति लेते हैं। हम बच्चों को ट्रैक नहीं करते और न ही उन पर विज्ञापन लक्षित करते हैं।"
            : "हमारी सेवाएं 18 वर्ष से कम आयु के लोगों के लिए नहीं हैं, और हम जानबूझकर बच्चों का व्यक्तिगत डेटा एकत्र नहीं करते। यदि आपको लगे कि किसी बच्चे ने डेटा दिया है, तो हमें बताएं और हम उसे मिटा देंगे।",
        ],
      },
      {
        heading: "इस नोटिस में बदलाव",
        paragraphs: [`हमारी प्रक्रियाएं बदलने पर हम इस नोटिस को अपडेट करेंगे। अंतिम अपडेट तिथि: ${form.date || "[तिथि]"}।`],
      },
    ];
    return { title: `${name} की गोपनीयता सूचना (Privacy Notice)`, sections, missing };
  }

  const sections = [
    {
      heading: "Who we are",
      paragraphs: [
        `${name}${form.website.trim() ? ` (${form.website.trim()})` : ""} decides how and why your personal data is used. Under India’s Digital Personal Data Protection Act, 2023 we are the “Data Fiduciary”. This notice explains, in plain language, what we collect, why, and the choices you have.`,
      ],
    },
    { heading: "What personal data we collect", paragraphs: ["We collect only what we need:"], bullets: pick(DATA_TYPES, form.data).map((item) => item.text) },
    { heading: "Why we collect it", paragraphs: ["We use your personal data for these purposes and no others:"], bullets: pick(PURPOSES, form.purposes).map((item) => item.text) },
    {
      heading: "Your consent, and how to withdraw it",
      paragraphs: [
        "Where we rely on your consent, we ask for it clearly before we collect or use your data. You can withdraw your consent at any time, and it is as easy as giving it.",
        `To withdraw consent, write to ${who}. We will stop using your data for that purpose and erase it, unless a law requires us to keep it. Withdrawing consent does not affect what was done lawfully before, and may mean we can no longer provide a service that depends on that data.`,
      ],
    },
  ];

  if (form.sharing.length) {
    sections.push({
      heading: "Who we share it with",
      paragraphs: ["We do not sell your personal data. We share it only with:"],
      bullets: pick(SHARING, form.sharing).map((item) => item.text),
    });
    sections[sections.length - 1].paragraphs.push("Anyone who processes data for us does so under a contract that requires them to protect it.");
  } else {
    sections.push({ heading: "Who we share it with", paragraphs: ["We do not sell or share your personal data with anyone else, unless the law requires us to."] });
  }

  sections.push(
    { heading: "How long we keep it", paragraphs: [RETENTION.find((r) => r.id === form.retention)?.text || RETENTION[0].text] },
    {
      heading: "How we protect it",
      paragraphs: ["We use reasonable security safeguards to protect your personal data, including access controls, encryption where appropriate, and backups. If a breach affects your personal data, we will tell you and the Data Protection Board of India without delay."],
    },
    {
      heading: "Your rights",
      paragraphs: ["You have the right to:"],
      bullets: [
        "ask what personal data of yours we hold and what we have done with it;",
        "have inaccurate or incomplete data corrected or updated;",
        "have your data erased when it is no longer needed;",
        "have your grievance heard and resolved by us;",
        "nominate another person to use these rights for you if you die or become unable to.",
      ],
    },
    {
      heading: "How to use your rights or raise a grievance",
      paragraphs: [
        `Write to ${who}${form.phone.trim() ? `, or call ${form.phone.trim()}` : ""}. Tell us who you are and what you would like us to do. We will respond within a reasonable time and in any case within 90 days.`,
        "If you are not satisfied with our response, you may complain to the Data Protection Board of India.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        form.children === "yes"
          ? "Some of our services are used by people under 18. Before we process a child’s personal data we obtain verifiable consent from a parent or lawful guardian. We do not track children’s behaviour or direct advertising at them."
          : "Our services are not meant for anyone under 18, and we do not knowingly collect personal data from children. If you believe a child has given us personal data, tell us and we will erase it.",
      ],
    },
    {
      heading: "Changes to this notice",
      paragraphs: [`We will update this notice when what we do changes, and show the date below. This notice was last updated on ${form.date || "[date]"}.`],
    },
  );

  return { title: `Privacy notice of ${name}`, sections, missing };
}

/** The notice as plain text, for copying or saving. */
export function noticeToText(notice) {
  const lines = [notice.title.toUpperCase(), ""];
  for (const section of notice.sections) {
    lines.push(section.heading, "-".repeat(section.heading.length));
    for (const [index, paragraph] of (section.paragraphs || []).entries()) {
      lines.push(paragraph);
      if (index === 0 && section.bullets) lines.push(...section.bullets.map((bullet) => `  • ${bullet}`));
    }
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}

export function noticeToMarkdown(notice) {
  const lines = [`# ${notice.title}`, ""];
  for (const section of notice.sections) {
    lines.push(`## ${section.heading}`, "");
    for (const [index, paragraph] of (section.paragraphs || []).entries()) {
      lines.push(paragraph, "");
      if (index === 0 && section.bullets) {
        lines.push(...section.bullets.map((bullet) => `- ${bullet}`), "");
      }
    }
  }
  return lines.join("\n").trim() + "\n";
}

export function noticeToHtml(notice) {
  const parts = [`<article>`, `  <h1>${escapeHtml(notice.title)}</h1>`];
  for (const section of notice.sections) {
    parts.push(`  <section>`, `    <h2>${escapeHtml(section.heading)}</h2>`);
    for (const [index, paragraph] of (section.paragraphs || []).entries()) {
      parts.push(`    <p>${escapeHtml(paragraph)}</p>`);
      if (index === 0 && section.bullets) {
        parts.push(`    <ul>`, ...section.bullets.map((bullet) => `      <li>${escapeHtml(bullet)}</li>`), `    </ul>`);
      }
    }
    parts.push(`  </section>`);
  }
  parts.push(`</article>`);
  return parts.join("\n") + "\n";
}

/** Ready-to-paste short consent wording for website forms and WhatsApp inquiries. */
export function buildConsentSnippets(input) {
  const form = { ...EMPTY_NOTICE, ...input };
  const name = form.business.trim() || "our business";
  const site = form.website.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  const policyUrl = site ? `https://${site}/privacy` : "/privacy";
  const formHtml = `<label>\n  <input type="checkbox" name="consent" required>\n  I agree that ${escapeHtml(name)} may use these details to respond to my enquiry, as described in the <a href="${escapeHtml(policyUrl)}">privacy notice</a>. I can withdraw consent at any time.\n</label>`;
  const whatsapp = `Thank you for messaging ${name}. By continuing, you agree that we may use your details to respond to your enquiry. Read our privacy notice at ${policyUrl}. Reply STOP anytime to withdraw consent.`;
  return { formHtml, whatsapp };
}
