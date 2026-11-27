import { SupportedLanguage } from './languages';

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    courses: string;
    verify: string;
    dashboard: string;
    signIn: string;
    getStarted: string;
    signOut: string;
  };
  catalog: {
    badge: string;
    title: string;
    subtitle: string;
    allTracks: string;
    filterByLevel: string;
    filterByLanguage: string;
    allLanguages: string;
    categories: string;
    searchPlaceholder: string;
    freeBadge: string;
    certificateIncluded: string;
    emptyCourses: string;
  };
  course: {
    prerequisites: string;
    outcomes: string;
    syllabus: string;
    enrollNow: string;
    startLearning: string;
    duration: string;
    lessons: string;
    quizzes: string;
    certificate: string;
  };
  verify: {
    title: string;
    subtitle: string;
    inputPlaceholder: string;
    lookupButton: string;
    validTitle: string;
    revokedTitle: string;
    notFoundTitle: string;
    issuedTo: string;
    issueDate: string;
    instructor: string;
  };
}

export const dictionaries: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    brand: {
      name: 'Timhirt Academy',
      tagline: 'Practical online education for Ethiopia and East Africa',
    },
    nav: {
      courses: 'Courses',
      verify: 'Verify Credential',
      dashboard: 'Dashboard',
      signIn: 'Sign In',
      getStarted: 'Get Started',
      signOut: 'Sign Out',
    },
    catalog: {
      badge: 'Curriculum Catalog',
      title: 'All Academic Tracks',
      subtitle: 'Structured courses with recorded lessons, assessments, and verifiable certificates.',
      allTracks: 'All Tracks',
      filterByLevel: 'Level',
      filterByLanguage: 'Language',
      allLanguages: 'All Languages',
      categories: 'Categories',
      searchPlaceholder: 'Search tracks by title, skill, or keyword...',
      freeBadge: 'Free',
      certificateIncluded: 'Verifiable Certificate',
      emptyCourses: 'No courses found matching your filter criteria.',
    },
    course: {
      prerequisites: 'Prerequisites & Foundations',
      outcomes: 'What You Will Learn',
      syllabus: 'Curriculum Syllabus',
      enrollNow: 'Enroll in Track',
      startLearning: 'Start Learning',
      duration: 'Total Duration',
      lessons: 'Lessons',
      quizzes: 'Quizzes',
      certificate: 'Certificate of Completion',
    },
    verify: {
      title: 'Academic Credential Verification',
      subtitle: 'Cryptographically verify certificates issued by Timhirt Academy.',
      inputPlaceholder: 'e.g. ACAD-2026-ETH9821',
      lookupButton: 'Verify Credential',
      validTitle: 'Credential Verified & Authentic',
      revokedTitle: 'Credential Has Been Revoked',
      notFoundTitle: 'Credential Record Not Found',
      issuedTo: 'Issued To',
      issueDate: 'Issue Date',
      instructor: 'Instructor of Record',
    },
  },
  am: {
    brand: {
      name: 'ትምህርት አካዳሚ (Timhirt Academy)',
      tagline: 'ተግባራዊ የመስመር ላይ ትምህርት ለኢትዮጵያ እና ለምስራቅ አፍሪካ',
    },
    nav: {
      courses: 'ኮርሶች',
      verify: 'የምስክር ወረቀት ማረጋገጫ',
      dashboard: 'ዳሽቦርድ',
      signIn: 'ይግቡ',
      getStarted: 'ይጀምሩ',
      signOut: 'ይውጡ',
    },
    catalog: {
      badge: 'የትምህርት ካታሎግ',
      title: 'ሁሉም የትምህርት ዘርፎች',
      subtitle: 'በቪዲዮ ትምህርቶች፣ ጥያቄዎች እና ማረጋገጫ የምስክር ወረቀት የተደራጁ ኮርሶች።',
      allTracks: 'ሁሉም ኮርሶች',
      filterByLevel: 'ደረጃ',
      filterByLanguage: 'ቋንቋ',
      allLanguages: 'ሁሉም ቋንቋዎች',
      categories: 'ዘርፎች',
      searchPlaceholder: 'ኮርሶችን በርዕስ ወይም በሙያ ይፈልጉ...',
      freeBadge: 'ነፃ',
      certificateIncluded: 'የሚረጋገጥ የምስክር ወረቀት',
      emptyCourses: 'በዚህ ምርጫ የተገኘ ኮርስ የለም።',
    },
    course: {
      prerequisites: 'ቅድመ-ሁኔታዎች',
      outcomes: 'ከዚህ ኮርስ ምን ይማራሉ?',
      syllabus: 'የትምህርቱ ዝርዝር ይዘት',
      enrollNow: 'አሁን ይመዝገቡ',
      startLearning: 'ትምህርቱን ይጀምሩ',
      duration: 'ጠቅላላ ሰዓት',
      lessons: 'ክፍለ-ትምህርቶች',
      quizzes: 'ፈተናዎች',
      certificate: 'የምረቃ የምስክር ወረቀት',
    },
    verify: {
      title: 'የምስክር ወረቀት ትክክለኛነት ማረጋገጫ',
      subtitle: 'በትምህርት አካዳሚ የተሰጡ የምስክር ወረቀቶችን በትክክል ያረጋግጡ።',
      inputPlaceholder: 'ምሳሌ፦ ACAD-2026-ETH9821',
      lookupButton: 'አረጋግጥ',
      validTitle: 'ትክክለኛ እና የተረጋገጠ ምስክር ወረቀት',
      revokedTitle: 'ይህ ምስክር ወረቀት ተሰርዟል',
      notFoundTitle: 'የምስክር ወረቀት መረጃው አልተገኘም',
      issuedTo: 'የተሰጠው ለ',
      issueDate: 'የተሰጠበት ቀን',
      instructor: 'አስተማሪ',
    },
  },
  // Afaan Oromoo localization hook (inherits English/Amharic structure)
  om: {
    brand: {
      name: 'Timhirt Academy',
      tagline: 'Barnoota sarara irraa qabatamaa Itoophiyaa fi Baha Afrikaaf',
    },
    nav: {
      courses: 'Koorsoota',
      verify: 'Ragaa Mirkaneessi',
      dashboard: 'Daashboordii',
      signIn: 'Seensaa',
      getStarted: 'Jalqabi',
      signOut: 'Ba\'i',
    },
    catalog: {
      badge: 'Kaataloogii Barnootaa',
      title: 'Koorsoota Hunda',
      subtitle: 'Koorsoota qindeessaa ragaa mirkanaa\'aa waliin.',
      allTracks: 'Koorsoota Hunda',
      filterByLevel: 'Sadarkaa',
      filterByLanguage: 'Afaan',
      allLanguages: 'Afaanota Hunda',
      categories: 'Kutaalee',
      searchPlaceholder: 'Koorsoota mata-dureen ykn dandeettiidhaan barbaadi...',
      freeBadge: 'Bilaasa',
      certificateIncluded: 'Waraqaa Ragaa Mirkanaa\'aa',
      emptyCourses: 'Koorsoon filannoo kanaan walgitu hin argamne.',
    },
    course: {
      prerequisites: 'Ulaagaalee Barbaachisan',
      outcomes: 'Wanta Barattu',
      syllabus: 'Qabiyyee Barnootaa',
      enrollNow: 'Amma Galmaa\'i',
      startLearning: 'Barachuu Jalqabi',
      duration: 'Yeroo Waliigalaa',
      lessons: 'Barnoota',
      quizzes: 'Qormaata',
      certificate: 'Waraqaa Ragaa Xumuraa',
    },
    verify: {
      title: 'Ragaa Barnootaa Mirkaneessuu',
      subtitle: 'Waraqaa ragaa Timhirt Academy kenname mirkaneessi.',
      inputPlaceholder: 'Fkn: ACAD-2026-ETH9821',
      lookupButton: 'Mirkaneessi',
      validTitle: 'Ragaan Dhugaa fi Mirkanaa\'aa dha',
      revokedTitle: 'Ragaan kun haqameera',
      notFoundTitle: 'Ragaan hin argamne',
      issuedTo: 'Kan kennameef',
      issueDate: 'Guyyaa kenname',
      instructor: 'Barsiisaa',
    },
  },
  // Tigrinya localization hook (inherits English/Amharic structure)
  ti: {
    brand: {
      name: 'ትምህርቲ ኣካዳሚ (Timhirt Academy)',
      tagline: 'ተግባራዊ ናይ ኦንላይን ትምህርቲ ንኢትዮጵያን ምብራቕ ኣፍሪቃን',
    },
    nav: {
      courses: 'ኮርሳት',
      verify: 'መረጋገጺ ምስክር ወረቐት',
      dashboard: 'ዳሽቦርድ',
      signIn: 'እተው',
      getStarted: 'ጀምር',
      signOut: 'ውጻእ',
    },
    catalog: {
      badge: 'ካታሎግ ትምህርቲ',
      title: 'ኩሎም ኮርሳት',
      subtitle: 'ብቪድዮ፣ ፈተናታትን ብዝረጋገጽ ምስክር ወረቐትን ዝተዳለዉ ኮርሳት።',
      allTracks: 'ኩሎም ኮርሳት',
      filterByLevel: 'ደረጃ',
      filterByLanguage: 'ቋንቋ',
      allLanguages: 'ኩሎም ቋንቋታት',
      categories: 'ዓይነታት',
      searchPlaceholder: 'ኮርሳት ብኣርእስቲ ድለዩ...',
      freeBadge: 'ናጻ',
      certificateIncluded: 'ዝረጋገጽ ምስክር ወረቐት',
      emptyCourses: 'በዚ ዝተመርጸ ዝተረኽበ ኮርስ የለን።',
    },
    course: {
      prerequisites: 'ቅድመ-ኩነታት',
      outcomes: 'ካብዚ እንታይ ክትመሃሩ ኢኹም?',
      syllabus: 'ትሕዝቶ ትምህርቲ',
      enrollNow: 'ሕጂ ተመዝገብ',
      startLearning: 'ትምህርቲ ጀምር',
      duration: 'ሓፈሻዊ ግዜ',
      lessons: 'ትምህርትታት',
      quizzes: 'ፈተናታት',
      certificate: 'ናይ ምረቓ ምስክር ወረቐት',
    },
    verify: {
      title: 'ምስክር ወረቐት ምርግጋጽ',
      subtitle: 'ብትምህርቲ ኣካዳሚ ዝተዋህበ ምስክር ወረቐት ኣረጋግጽ።',
      inputPlaceholder: 'ንኣብነት፦ ACAD-2026-ETH9821',
      lookupButton: 'ኣረጋግጽ',
      validTitle: 'ትክክለኛን ዝተረጋገጸን ምስክር ወረቐት',
      revokedTitle: 'እዚ ምስክር ወረቐት ተሰሪዙ እዩ',
      notFoundTitle: 'ሓበሬታ ምስክር ወረቐት ኣይተረኽበን',
      issuedTo: 'ዝተዋህቦ ሰብ',
      issueDate: 'ዝተዋህበሉ ዕለት',
      instructor: 'መምህር',
    },
  },
};

export function getDictionary(language: SupportedLanguage = 'en'): TranslationDictionary {
  return dictionaries[language] || dictionaries.en;
}
