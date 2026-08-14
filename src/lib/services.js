/**
 * 10 service categories with subjects for order forms and marketing.
 */
export const SERVICE_CATEGORIES = [
  {
    id: "science-technical",
    num: "01",
    title: "Science & Technical",
    desc: "Mathematics, statistics, data analysis, and technical software support.",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=220&fit=crop",
    subjects: [
      "Algebra",
      "Calculus",
      "Mathematics",
      "Statistics",
      "Descriptive Statistics",
      "Inferential Statistics",
      "Regression Analysis",
      "Correlation Analysis",
      "Hypothesis Testing",
      "ANOVA",
      "Time-Series Analysis",
      "Data Visualization",
      "Quantitative Research",
      "Environmental Issues",
      "Environmental Data Analysis",
      "Python",
      "R",
      "SPSS",
      "Stata",
      "SAS",
      "Jamovi",
      "Microsoft Excel",
      "Power Query",
      "Power BI",
      "VBA",
      "Tableau",
    ],
  },
  {
    id: "business",
    num: "02",
    title: "Business, Economics & Management",
    desc: "Business essays, economics, management, marketing, and business plans.",
    img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=220&fit=crop",
    subjects: [
      "Business and Entrepreneurship",
      "Business Essay Writing",
      "Macroeconomics",
      "Microeconomics",
      "Management",
      "Marketing",
      "Business Plans",
    ],
  },
  {
    id: "health",
    num: "03",
    title: "Health, Nursing & Nutrition",
    desc: "Healthcare writing, nursing essays, and nutrition-focused work.",
    img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=220&fit=crop",
    subjects: ["Healthcare", "Nursing Essay Writing", "Nutrition"],
  },
  {
    id: "social-sciences",
    num: "04",
    title: "Social Sciences & Psychology",
    desc: "Psychology, sociology, geography, and communication for adult learners.",
    img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=220&fit=crop",
    subjects: [
      "Psychology",
      "Sociology",
      "Geography",
      "Communication Strategies",
      "Adult Learners",
    ],
  },
  {
    id: "humanities",
    num: "05",
    title: "Humanities, History & Culture",
    desc: "History, philosophy, ethics, literature, English, and linguistics.",
    img: "https://images.unsplash.com/photo-1507842217345-b467ff94c1a8?w=400&h=220&fit=crop",
    subjects: [
      "History",
      "African-American Studies",
      "Philosophy",
      "Ethics",
      "Literature",
      "English",
      "Linguistics",
    ],
  },
  {
    id: "arts-media",
    num: "06",
    title: "Arts, Media & Communication",
    desc: "Art, theatre, film, copywriting, and presentation decks.",
    img: "https://images.unsplash.com/photo-1523726491678-bf852e717f6a?w=400&h=220&fit=crop",
    subjects: [
      "Art, Theatre and Film",
      "Communication Strategies",
      "Copywriting",
      "Presentation/PowerPoint",
    ],
  },
  {
    id: "education",
    num: "07",
    title: "Education & Academic Studies",
    desc: "Coursework, annotated bibliography, ESL support, and thesis writing.",
    img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=220&fit=crop",
    subjects: [
      "Education",
      "Education Essay Writing",
      "Coursework",
      "Annotated Bibliography",
      "Article Annotation Exercise Help",
      "Essay Writing for ESL Students",
      "Essay Writing for Adult Learners",
      "Thesis Writing",
      "Master's Thesis Writing",
    ],
  },
  {
    id: "politics-law",
    num: "08",
    title: "Politics, International Affairs & Justice",
    desc: "Political science, IR, criminal justice, and military/veteran essays.",
    img: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=400&h=220&fit=crop",
    subjects: [
      "Political Science",
      "International and Public Relations",
      "Criminal Justice Essay Writing",
      "Military & Veteran Essay Writing",
    ],
  },
  {
    id: "religion",
    num: "09",
    title: "Religion, Theology & Specialized Studies",
    desc: "Religion, theology, Christian college essays, and ethics.",
    img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=220&fit=crop",
    subjects: [
      "Religion and Theology",
      "Christian College Essay Writing",
      "Ethics",
    ],
  },
  {
    id: "academic-writing",
    num: "10",
    title: "Academic & Professional Writing",
    desc: "Essays, research papers, dissertations, editing, resumes, and white papers.",
    img: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=220&fit=crop",
    subjects: [
      "Student Services",
      "Essay Writing Service",
      "Research Papers",
      "Dissertations",
      "Editing Services",
      "Resumes & Cover Letters",
      "White Papers",
      "Academic Writing Support",
      "Online Class Support",
    ],
  },
];

/** Flat list of selectable options: "Category › Subject" */
export function getServiceOptions() {
  const opts = [];
  for (const cat of SERVICE_CATEGORIES) {
    for (const subject of cat.subjects) {
      opts.push({
        value: `${cat.title} — ${subject}`,
        category: cat.title,
        categoryId: cat.id,
        subject,
        label: subject,
        searchText: `${cat.title} ${subject}`.toLowerCase(),
      });
    }
  }
  return opts;
}

export const SERVICE_OPTIONS = getServiceOptions();

export const TIMEZONES = [
  { value: "Africa/Nairobi", label: "EAT (Nairobi, UTC+3)" },
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "America/Toronto", label: "Eastern (Toronto)" },
  { value: "Europe/London", label: "UK (London)" },
  { value: "Europe/Paris", label: "Central Europe (Paris)" },
  { value: "Europe/Berlin", label: "Central Europe (Berlin)" },
  { value: "Asia/Dubai", label: "Gulf (Dubai)" },
  { value: "Asia/Kolkata", label: "India (Kolkata)" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Tokyo", label: "Japan (Tokyo)" },
  { value: "Australia/Sydney", label: "Australia (Sydney)" },
  { value: "Pacific/Auckland", label: "New Zealand (Auckland)" },
];

export function detectTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
