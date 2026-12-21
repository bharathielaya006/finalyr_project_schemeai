import { Lang, translations } from './i18n';
import { getLocalizedScheme, SchemeTranslation } from './schemeTranslations';
import { extraSchemesPart1 } from './extraSchemesPart1';
import { extraSchemesPart2 } from './extraSchemesPart2';

export type SchemeCategory =
  | 'Scholarship'
  | 'Farmer'
  | 'Women Welfare'
  | 'Startup'
  | 'Education Loan'
  | 'Senior Citizen'
  | 'Health'
  | 'Housing';

export interface SchemeDoc {
  name: string;
  type: string;
}

export interface SchemeFAQ {
  q: string;
  a: string;
}

export interface Scheme {
  id: string;
  name: string;
  category: SchemeCategory;
  ministry: string;
  shortDescription: string;
  overview: string;
  benefits: string[];
  eligibility: string[];
  documents: string[];
  applicationSteps: string[];
  importantDates: { label: string; date: string }[];
  website: string;
  applyUrl?: string;
  faqs: SchemeFAQ[];
  aiExplanation: string;
  // matching signals
  tags: string[];
  minAge?: number;
  maxAge?: number;
  gender?: 'Male' | 'Female' | 'Any';
  maxIncomeLakh?: number;
  states?: string[]; // empty = all states
  categories?: string[]; // SC/ST/OBC/General/EWS
  occupations?: string[];
  educations?: string[];
  deadlineISO: string; // for countdown
  state?: string;
  incomeLimitText?: string;
  financialAssistance?: string;
  disabilityOnly?: boolean;
  minorityOnly?: boolean;
  maritalStatuses?: string[];
  verificationStatus?: 'verified' | 'requires_verification';
  sourceLabel?: 'Central Government' | 'Tamil Nadu Government' | 'Central & State';
  i18n?: {
    ta?: {
      name: string;
      ministry: string;
      shortDescription: string;
      financialAssistance?: string;
      incomeLimitText?: string;
      state?: string;
      aiExplanation?: string;
    };
    hi?: {
      name: string;
      ministry: string;
      shortDescription: string;
      financialAssistance?: string;
      incomeLimitText?: string;
      state?: string;
      aiExplanation?: string;
    };
  };
}

const coreSchemes: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-Kisan Samman Nidhi',
    category: 'Farmer',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    shortDescription: '₹6,000 per year direct income support to all landholding farmer families across India.',
    overview:
      'Pradhan Mantri Kisan Samman Nidhi is a central sector scheme that provides direct income support of ₹6,000 per year to all landholding farmer families across India, payable in three equal four-monthly installments of ₹2,000 each into their Aadhaar-linked bank accounts.',
    benefits: [
      '₹6,000 per year distributed in 3 equal installments of ₹2,000',
      'Direct Benefit Transfer (DBT) straight into bank account',
      'Zero middlemen — transparent digital verification',
      'Enables purchasing seeds, fertilizers, and agricultural inputs',
    ],
    eligibility: [
      'Must be an Indian citizen landholding farmer family',
      'Cultivable land registered in state revenue records',
      'Excludes institutional landholders and constitutional post holders',
      'Excludes serving/retired government employees and income-tax payers',
    ],
    documents: ['Aadhaar Card', 'Land revenue records (Khata/Patta/7/12 extract)', 'Active bank passbook', 'Mobile number linked with Aadhaar'],
    applicationSteps: [
      'Visit the official PM-Kisan portal (pmkisan.gov.in)',
      'Click on "New Farmer Registration" and enter Aadhaar and State',
      'Fill in land ownership, survey number, and bank account details',
      'Complete OTP-based e-KYC or biometric authentication',
      'Track status online through "Know Your Status"',
    ],
    importantDates: [
      { label: 'Current Installment Cycle', date: '2026-09-01' },
      { label: 'Next Installment Release', date: '2026-12-01' },
    ],
    website: 'https://pmkisan.gov.in',
    applyUrl: 'https://pmkisan.gov.in/RegistrationFormNew.aspx',
    faqs: [
      { q: 'How much money will I receive?', a: '₹6,000 per year, paid in three installments of ₹2,000 every four months.' },
      { q: 'How is the money disbursed?', a: 'Directly deposited into your Aadhaar-seeded bank account through DBT.' },
      { q: 'Is e-KYC mandatory?', a: 'Yes, completing e-KYC on the PM-Kisan portal or CSC center is mandatory.' },
    ],
    aiExplanation:
      'PM-Kisan gives ₹6,000 every year directly to farmers who own agricultural land. The money is transferred in three installments of ₹2,000 each, straight to your bank account without any middlemen.',
    tags: ['farmer', 'agriculture', 'income support', 'rural', 'pm kisan', 'dbt'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Farmer'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-01',
    state: 'All India',
  },
  {
    id: 'pre-matric-scholarship-sc',
    name: 'Pre-Matric Scholarship for SC Students',
    category: 'Scholarship',
    ministry: 'Ministry of Social Justice and Empowerment',
    shortDescription: 'Financial scholarship for SC students in classes 9–10 with annual family income up to ₹2.5 lakh.',
    overview:
      'A centrally sponsored scheme implemented through State Governments/UT administrations to support Scheduled Caste students in Class 9 and 10, preventing dropouts and boosting secondary education completion.',
    benefits: [
      'Academic allowance of up to ₹3,500 to ₹7,000 per annum',
      'Special disability allowance for differently-abled students',
      'Direct credit to student’s bank account via NSP DBT',
      'Covers tuition fees and basic learning materials',
    ],
    eligibility: [
      'Must belong to Scheduled Caste (SC) community',
      'Regular student studying in Class 9th or 10th in a recognized school',
      'Annual family income from all sources must not exceed ₹2.50 lakh',
      'Passed previous grade with satisfactory attendance',
    ],
    documents: ['Aadhaar Card', 'SC Caste Certificate', 'Income Certificate issued by competent authority', 'School ID and previous year marksheet', 'Bank passbook'],
    applicationSteps: [
      'Register on the National Scholarship Portal (scholarships.gov.in)',
      'Choose "Pre-Matric Scholarship for SC" and input school details',
      'Upload verified caste and income certificates',
      'Submit application and get it verified by school headmaster',
    ],
    importantDates: [
      { label: 'Application Open', date: '2026-08-01' },
      { label: 'Application Deadline', date: '2026-11-30' },
    ],
    website: 'https://scholarships.gov.in',
    applyUrl: 'https://scholarships.gov.in/fresh/newstdRegfrmInstruction',
    faqs: [
      { q: 'Who can apply?', a: 'Class 9 and 10 SC students whose family income is below ₹2.5 Lakh per annum.' },
      { q: 'Do I need to apply every year?', a: 'Yes, you must submit a renewal application for Class 10 on the NSP portal.' },
    ],
    aiExplanation:
      'This scholarship supports Scheduled Caste students in classes 9 and 10 with direct monetary grants for books, school expenses, and tuition so they can continue education smoothly.',
    tags: ['scholarship', 'education', 'sc', 'school', 'students', 'nsp'],
    minAge: 12,
    maxAge: 18,
    gender: 'Any',
    maxIncomeLakh: 2.5,
    states: [],
    categories: ['SC'],
    occupations: ['Student'],
    educations: ['School'],
    deadlineISO: '2026-11-30',
    state: 'All India',
  },
  {
    id: 'beti-bachao-beti-padhao',
    name: 'Beti Bachao Beti Padhao',
    category: 'Women Welfare',
    ministry: 'Ministry of Women and Child Development',
    shortDescription: 'National flagship scheme to protect, educate, and empower the girl child.',
    overview:
      'A tri-ministerial convergence initiative to prevent gender-biased sex selection, ensure survival and protection of the girl child, and ensure quality schooling and transition of girls into higher education.',
    benefits: [
      'Incentives and institutional support for girls education and health',
      'Direct link with Sukanya Samriddhi high-interest savings',
      'District-level girl child welfare and protection cells',
      'Community scholarships and career development guidance',
    ],
    eligibility: [
      'Indian family with girl child aged 0 to 18 years',
      'Any economic background (open to all categories)',
      'Enrolled in recognized educational institutions or anganwadis',
    ],
    documents: ['Birth Certificate of Girl Child', 'Parents Aadhaar Card', 'Address Proof', 'Bank/Post Office Passbook'],
    applicationSteps: [
      'Visit your local Anganwadi center, Gram Panchayat, or Post Office',
      'Submit birth certificate and parents identity proof',
      'Open a dedicated Sukanya Samriddhi girl child account',
      'Access district women welfare educational and career initiatives',
    ],
    importantDates: [{ label: 'Enrolment', date: '2026-12-31' }],
    website: 'https://wcd.nic.in/schemes/beti-bachao-beti-padhao-scheme',
    applyUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Sukanya-Samriddhi-Account.aspx',
    faqs: [
      { q: 'What is the main objective?', a: 'To eliminate gender bias, enhance child sex ratio, and ensure education for every girl.' },
      { q: 'Is there direct financial assistance?', a: 'It links beneficiaries with Sukanya Samriddhi accounts and girl education scholarships.' },
    ],
    aiExplanation:
      'Beti Bachao Beti Padhao ensures girls get equal protection, healthcare, and education opportunities along with special government savings benefits.',
    tags: ['women', 'girl child', 'education', 'welfare', 'sukanya', 'empowerment'],
    minAge: 0,
    maxAge: 18,
    gender: 'Female',
    maxIncomeLakh: 8,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student', 'Homemaker', 'Unemployed', 'Farmer', 'Self-Employed', 'Salaried'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'startup-india-seed',
    name: 'Startup India Seed Fund Scheme (SISFS)',
    category: 'Startup',
    ministry: 'Department for Promotion of Industry and Internal Trade (DPIIT)',
    shortDescription: 'Financial assistance up to ₹50 lakh for early-stage startup proof of concept, prototype, and trials.',
    overview:
      'Provides financial assistance to startups for proof of concept, prototype development, product trials, market entry, and commercialization through approved incubators across India.',
    benefits: [
      'Up to ₹20 lakh grant for Proof of Concept & prototype development',
      'Up to ₹50 lakh via convertible debentures or debt-linked investments for commercialization',
      'Incubator mentorship, lab facilities, and network access',
      'Collateral-free government equity/debt support',
    ],
    eligibility: [
      'DPIIT-recognized startup incorporated not more than 2 years ago',
      'Must have a business idea developed into a viable product or service with market fit',
      'Should not have received more than ₹10 lakh in monetary support from other central/state schemes',
      'Indian promoters holding at least 51% shareholding',
    ],
    documents: ['DPIIT Recognition Certificate', 'Company PAN & Incorporation Certificate', 'Pitch deck and project proposal', 'Bank statements and founder KYC'],
    applicationSteps: [
      'Log into the official Startup India Seed Fund portal (seedfund.startupindia.gov.in)',
      'Apply online and select up to 3 preferred incubators in your domain',
      'Submit business pitch, milestone targets, and fund allocation plan',
      'Present to the Incubator Seed Management Committee (ISMC) upon shortlisting',
    ],
    importantDates: [
      { label: 'Rolling Cycle 1', date: '2026-09-30' },
      { label: 'Rolling Cycle 2', date: '2027-02-28' },
    ],
    website: 'https://seedfund.startupindia.gov.in',
    applyUrl: 'https://seedfund.startupindia.gov.in/login',
    faqs: [
      { q: 'Is it a repayable loan?', a: 'Grants up to ₹20 lakh for prototype are non-repayable; commercialization support is via convertible debentures.' },
      { q: 'Can non-tech startups apply?', a: 'Yes, innovative startups in agriculture, healthcare, manufacturing, waste management, etc., are eligible.' },
    ],
    aiExplanation:
      'If you have an early-stage startup or prototype, this scheme provides up to ₹50 lakh in government funding through incubators to build your product, run tests, and bring it to market.',
    tags: ['startup', 'business', 'entrepreneur', 'seed fund', 'dpiit', 'innovation'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Self-Employed', 'Entrepreneur', 'Salaried'],
    educations: ['Undergraduate', 'Postgraduate', 'School'],
    deadlineISO: '2026-09-30',
    state: 'All India',
  },
  {
    id: 'vidya-lakshmi-education-loan',
    name: 'Vidya Lakshmi Portal Education Loan',
    category: 'Education Loan',
    ministry: 'Department of Higher Education & Department of Financial Services',
    shortDescription: 'Single-window portal to apply for higher education loans up to ₹40 lakh across 40+ banks.',
    overview:
      'A unified IT portal developed under the guidance of Department of Higher Education, Department of Financial Services, and IBA to view, apply, and track education loans and government interest subsidies.',
    benefits: [
      'Collateral-free loans up to ₹7.5 lakh under Credit Guarantee Fund Scheme',
      'Loans up to ₹20 lakh for India and ₹40+ lakh for overseas studies',
      'Integrated with Padho Pardesh and CSIS government interest subsidy schemes',
      'Single application form accepted by 40+ national and private banks',
    ],
    eligibility: [
      'Indian national secured admission to recognized professional or technical course in India or abroad',
      'Completed 10+2 or graduation from recognized board/university',
      'Parent or legal guardian as co-applicant',
    ],
    documents: ['Admission Letter with fee breakdown', 'Mark sheets (10th, 12th, Degree)', 'KYC documents of student and parents', 'Income proof (ITR/Form 16/Salary slip)', 'Bank account statement (last 6 months)'],
    applicationSteps: [
      'Register on the Vidya Lakshmi Portal (vidyalakshmi.co.in)',
      'Fill the Common Education Loan Application Form (CELAF)',
      'Search loan schemes and select up to 3 preferred banks',
      'Upload academic records and submit online directly to banks',
    ],
    importantDates: [{ label: 'Open Year-Round', date: '2026-12-31' }],
    website: 'https://www.vidyalakshmi.co.in',
    applyUrl: 'https://www.vidyalakshmi.co.in/Students/signup',
    faqs: [
      { q: 'What is the repayment moratorium period?', a: 'Course period plus 6 to 12 months after securing employment.' },
      { q: 'Is collateral needed for all loans?', a: 'No collateral is required for loans up to ₹7.5 lakh under credit guarantee rules.' },
    ],
    aiExplanation:
      'Vidya Lakshmi allows students to apply for low-interest education loans across multiple banks with one simple online application and track approvals digitally.',
    tags: ['education loan', 'student', 'higher studies', 'loan', 'college', 'vidya lakshmi'],
    minAge: 17,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student'],
    educations: ['Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'indira-gandhi-old-age',
    name: 'Indira Gandhi National Old Age Pension (IGNOAPS)',
    category: 'Senior Citizen',
    ministry: 'Ministry of Rural Development',
    shortDescription: 'Monthly social security pension for BPL senior citizens aged 60 and above.',
    overview:
      'A component of the National Social Assistance Programme (NSAP) providing non-contributory monthly pensions to senior citizens living below the poverty line.',
    benefits: [
      'Monthly direct financial support credited directly to bank/post office',
      'Additional matching top-ups contributed by state governments (₹1,000 to ₹3,000/mo)',
      'Higher rate for super-senior citizens aged 80 and above',
      'Linked with free health screenings and medical concessions',
    ],
    eligibility: [
      'Indian citizen aged 60 years or above',
      'Must belong to a household living Below Poverty Line (BPL)',
      'No other regular source of substantial pension or income',
    ],
    documents: ['Aadhaar Card', 'Age proof (Voter ID/Birth Certificate)', 'BPL Ration Card', 'Bank/Post Office Passbook'],
    applicationSteps: [
      'Apply online via NSAP portal or submit hardcopy at Gram Panchayat/Block Office',
      'Provide proof of age and BPL card identification',
      'Local revenue verification and recommendation by Gram Sabha/Municipality',
      'Receive monthly pension via Direct Benefit Transfer',
    ],
    importantDates: [{ label: 'Always Open', date: '2026-12-31' }],
    website: 'https://nsap.nic.in',
    applyUrl: 'https://nsap.nic.in/applyonline.do',
    faqs: [
      { q: 'What is the qualifying age?', a: '60 years and above for senior citizens with BPL cards.' },
      { q: 'How is the pension paid?', a: 'Monthly directly into the beneficiary bank or post office savings account.' },
    ],
    aiExplanation:
      'Elderly citizens living below the poverty line receive a guaranteed monthly government pension to cover their living and healthcare costs.',
    tags: ['senior citizen', 'pension', 'old age', 'bpl', 'nsap', 'social security'],
    minAge: 60,
    gender: 'Any',
    maxIncomeLakh: 1,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Retired', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pmjjby',
    name: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
    category: 'Senior Citizen',
    ministry: 'Ministry of Finance',
    shortDescription: '₹2 lakh renewable life insurance cover at an affordable premium of ₹436 per year.',
    overview:
      'A government-backed life insurance scheme providing life cover of ₹2 lakh for death due to any reason to all bank account holders aged 18 to 50 years.',
    benefits: [
      '₹2,00,000 life insurance coverage to nominee upon demise',
      'Extremely low annual premium of ₹436 only (just ₹1.20 per day)',
      'Hassle-free auto-debit facility from savings bank account',
      'Simple claim settlement with direct credit to nominee',
    ],
    eligibility: [
      'Age between 18 and 50 years',
      'Active savings bank or post office account',
      'Consent to enable auto-debit of annual premium',
    ],
    documents: ['Aadhaar Card', 'Bank Passbook', 'Nominee identification and KYC'],
    applicationSteps: [
      'Visit your bank branch, post office, or netbanking mobile app',
      'Submit the one-page PMJJBY consent and auto-debit authorization form',
      'Provide nominee details and phone number',
      'Policy certificate generated and premium deducted annually on May 31st',
    ],
    importantDates: [{ label: 'Annual Renewal Window', date: '2026-05-31' }],
    website: 'https://www.jansuraksha.gov.in',
    applyUrl: 'https://www.jansuraksha.gov.in/Forms-PMJJBY.aspx',
    faqs: [
      { q: 'What is the sum assured?', a: '₹2,00,000 payable to the nominee on demise due to any cause.' },
      { q: 'Can I enroll through netbanking?', a: 'Yes, almost all public and private banks offer instant PMJJBY online activation.' },
    ],
    aiExplanation:
      'For only ₹436 a year, this government scheme gives ₹2 lakh life insurance security to your family in case of any unfortunate incident.',
    tags: ['insurance', 'life cover', 'finance', 'senior citizen', 'jansuraksha'],
    minAge: 18,
    maxAge: 50,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Salaried', 'Self-Employed', 'Farmer', 'Homemaker', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-05-31',
    state: 'All India',
  },
  {
    id: 'stand-up-india',
    name: 'Stand-Up India Scheme',
    category: 'Startup',
    ministry: 'Department of Financial Services, Ministry of Finance',
    shortDescription: 'Composite bank loans from ₹10 lakh to ₹1 crore for SC, ST, and Women entrepreneurs.',
    overview:
      'Facilitates bank loans between ₹10 lakh and ₹1 crore to at least one SC/ST borrower and at least one woman borrower per bank branch for setting up greenfield enterprises in manufacturing, services, or trading.',
    benefits: [
      'Composite loan covering term loan and working capital between ₹10 lakh and ₹1 crore',
      'Repayment tenure up to 7 years with a moratorium period up to 18 months',
      'Credit guarantee support via National Credit Guarantee Trustee Company (NCGTC)',
      'Handholding support with project preparation and skill training',
    ],
    eligibility: [
      'SC/ST and/or Woman entrepreneur aged 18 years and above',
      'Setting up a greenfield (first-time venture) in manufacturing, services, trading, or agri-allied sector',
      'In non-individual enterprises, 51% shareholding and controlling stake must be held by SC/ST or Woman',
      'Borrower should not be in default to any bank/financial institution',
    ],
    documents: ['Aadhaar & PAN card', 'Caste Certificate (for SC/ST applicants)', 'Detailed Project Report (DPR)', 'Business registration proof', 'Bank statements for the last 6 months'],
    applicationSteps: [
      'Visit the Stand-Up Mitra portal (standupmitra.in)',
      'Register as a borrower and fill in business details and fund requirement',
      'Select preferred commercial bank branch',
      'Attend handholding sessions or bank interview for loan sanction',
    ],
    importantDates: [{ label: 'Apply Anytime', date: '2026-12-31' }],
    website: 'https://www.standupmitra.in',
    applyUrl: 'https://www.standupmitra.in/Login/Register',
    faqs: [
      { q: 'Is collateral mandatory?', a: 'Banks provide loans against the Stand-Up India Credit Guarantee scheme without requiring collateral up to ₹10 lakh.' },
      { q: 'Can existing businesses expand under this scheme?', a: 'Stand-Up India is specifically for greenfield (new) business units.' },
    ],
    aiExplanation:
      'If you are a woman or from SC/ST category and want to launch a new enterprise, Stand-Up India helps you secure bank loans from ₹10 lakh up to ₹1 crore with government guarantee.',
    tags: ['startup', 'loan', 'women', 'sc', 'st', 'business', 'stand up india'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST'],
    occupations: ['Self-Employed', 'Entrepreneur'],
    educations: ['School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'ayushman-bharat',
    name: 'Ayushman Bharat PMJAY',
    category: 'Health',
    ministry: 'National Health Authority, Ministry of Health & Family Welfare',
    shortDescription: '₹5 lakh cashless health insurance cover per family per year across 28,000+ hospitals.',
    overview:
      'The world’s largest government-funded health assurance scheme, providing a health cover of ₹5,00,000 per family per year for secondary and tertiary care hospitalization to over 12 crore poor and vulnerable families.',
    benefits: [
      '₹5,00,000 cashless health insurance cover per family per year',
      'Covers 1,949 medical procedures including surgeries, ICU, implants, and oncology',
      'Completely cashless and paperless at all empanelled public and private hospitals',
      'National portability — use your Ayushman Card in any state across India',
    ],
    eligibility: [
      'Families identified in SECC 2011 deprivation criteria or active NFSA ration card holders',
      'No cap on family size, age, or gender',
      'Pre-existing diseases covered from day one',
    ],
    documents: ['Aadhaar Card', 'Ration Card / Family ID', 'Mobile number linked to Aadhaar'],
    applicationSteps: [
      'Visit beneficiary.nha.gov.in or nearest CSC/Ayushman Mitra at government hospital',
      'Authenticate with your Aadhaar and Ration Card number',
      'Complete e-KYC and download Ayushman Golden Card (PVC/PDF)',
      'Present card at hospital reception for 100% cashless treatment',
    ],
    importantDates: [{ label: 'Enrolment Ongoing', date: '2026-12-31' }],
    website: 'https://pmjay.gov.in',
    applyUrl: 'https://beneficiary.nha.gov.in',
    faqs: [
      { q: 'Is there any premium to pay?', a: 'No, Ayushman Bharat PM-JAY is 100% free for all eligible citizens.' },
      { q: 'Are pre-existing conditions covered?', a: 'Yes, all pre-existing medical conditions are covered from day one of enrolment.' },
    ],
    aiExplanation:
      'Ayushman Bharat gives your entire family up to ₹5 lakh free hospital treatment every year for major operations and treatments across 28,000+ recognized hospitals.',
    tags: ['health', 'insurance', 'hospital', 'poor', 'pmjay', 'cashless'],
    minAge: 0,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Unemployed', 'Farmer', 'Self-Employed', 'Homemaker', 'Retired'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pradhan-mantri-awas-yojana',
    name: 'Pradhan Mantri Awas Yojana — Urban (PMAY-U)',
    category: 'Housing',
    ministry: 'Ministry of Housing and Urban Affairs',
    shortDescription: 'Housing for All with interest subsidy up to ₹2.67 lakh on home loans for urban citizens.',
    overview:
      'Provides central assistance to urban households for purchasing, constructing, or enhancing pucca houses with interest subsidies under Credit Linked Subsidy Scheme (CLSS) and beneficiary-led construction grants.',
    benefits: [
      'Interest subsidy up to ₹2.67 lakh credited upfront into home loan account',
      'Direct central grant of ₹1.5 lakh for building a house on your own land',
      'Houses equipped with basic civic amenities (water, sanitation, electricity, LPG)',
      'Mandatory female ownership or co-ownership to promote women empowerment',
    ],
    eligibility: [
      'Beneficiary family should not own a pucca house anywhere in India',
      'Annual family income: EWS (up to ₹3 lakh), LIG (₹3 to ₹6 lakh), MIG (₹6 to ₹18 lakh)',
      'Urban resident under municipality jurisdiction',
    ],
    documents: ['Aadhaar Card of all family members', 'Income Certificate / Salary slips / ITR', 'Land title documents (for new construction)', 'Bank account details and loan sanction letter'],
    applicationSteps: [
      'Visit the official PMAY portal (pmaymis.gov.in) or apply through your home loan lender bank',
      'Fill in personal details, Aadhaar, and family income under Citizen Assessment',
      'Submit property details and loan account number',
      'Subsidy calculated and credited directly to principal loan amount',
    ],
    importantDates: [{ label: 'Application Window', date: '2026-12-31' }],
    website: 'https://pmaymis.gov.in',
    applyUrl: 'https://pmaymis.gov.in/Open/Check_Aadhar_Existence.aspx?ActionId=1',
    faqs: [
      { q: 'How does the interest subsidy work?', a: 'The subsidy is calculated for a 20-year loan tenure and deducted upfront from the principal loan balance.' },
      { q: 'Can single women apply?', a: 'Yes, unmarried, widowed, or divorced women are encouraged and prioritized.' },
    ],
    aiExplanation:
      'PMAY-Urban helps families buy or build their own home by discounting home loan interest up to ₹2.67 lakh, significantly lowering monthly EMI payments.',
    tags: ['housing', 'home loan', 'urban', 'awas yojana', 'clss', 'subsidy'],
    minAge: 18,
    gender: 'Any',
    maxIncomeLakh: 18,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Salaried', 'Self-Employed', 'Farmer', 'Homemaker', 'Unemployed'],
    educations: ['Any', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'nsp-post-matric-obc',
    name: 'Post-Matric Scholarship for OBC Students',
    category: 'Scholarship',
    ministry: 'Ministry of Social Justice and Empowerment',
    shortDescription: 'Scholarship covering maintenance allowance and compulsory fees from Class 11 to PhD for OBC students.',
    overview:
      'A centrally sponsored scheme providing financial assistance to Other Backward Classes (OBC) students pursuing higher education after matriculation (Class 10).',
    benefits: [
      'Monthly maintenance allowance up to ₹1,200 for hostellers and ₹750 for day scholars',
      '100% reimbursement of non-refundable compulsory institutional fees',
      'Study tour and thesis typing allowances for doctoral and professional courses',
      'Direct Benefit Transfer to student bank accounts via NSP',
    ],
    eligibility: [
      'Belong to OBC category certified by state or central list',
      'Enrolled in Class 11, 12, ITI, Polytechnic, UG, PG, or Ph.D. in a recognized institution',
      'Total annual family income not exceeding ₹2.50 lakh from all sources',
      'Not receiving any other government scholarship simultaneously',
    ],
    documents: ['Aadhaar Card', 'OBC Community/Caste Certificate', 'Current year Income Certificate', 'Previous year marksheet', 'Fee receipt and college bonafide certificate', 'Bank passbook'],
    applicationSteps: [
      'Register on the National Scholarship Portal (scholarships.gov.in)',
      'Select "Post Matric Scholarship for OBC Students"',
      'Fill in academic course, college AISHE code, and bank details',
      'Upload caste, income, and fee receipts for online verification by institute',
    ],
    importantDates: [
      { label: 'Portal Opens', date: '2026-08-15' },
      { label: 'Portal Closes', date: '2026-12-15' },
    ],
    website: 'https://scholarships.gov.in',
    applyUrl: 'https://scholarships.gov.in',
    faqs: [
      { q: 'Are private university students eligible?', a: 'Yes, if the course and institute are approved by UGC, AICTE, or the relevant State Council.' },
      { q: 'Is renewal automatic?', a: 'No, students must submit a renewal application each academic year after passing exams.' },
    ],
    aiExplanation:
      'This scholarship pays your college tuition fees and provides a monthly allowance so OBC students from low-income families can finish college, degree, or diploma studies worry-free.',
    tags: ['scholarship', 'obc', 'education', 'students', 'college', 'nsp'],
    minAge: 15,
    gender: 'Any',
    maxIncomeLakh: 2.5,
    states: [],
    categories: ['OBC'],
    occupations: ['Student'],
    educations: ['School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-15',
    state: 'All India',
  },
  {
    id: 'mudra-yojana',
    name: 'Pradhan Mantri Mudra Yojana (PMMY)',
    category: 'Startup',
    ministry: 'Department of Financial Services, Ministry of Finance',
    shortDescription: 'Collateral-free business loans up to ₹20 lakh under Shishu, Kishore, and Tarun Plus categories.',
    overview:
      'Provides loans up to ₹20 lakh to non-corporate, non-farm micro and small enterprises for income generation, trade, services, manufacturing, and retail businesses.',
    benefits: [
      'Shishu: Loans up to ₹50,000 for starting micro businesses',
      'Kishore: Loans from ₹50,000 up to ₹5 lakh for business expansion',
      'Tarun & Tarun Plus: Loans from ₹5 lakh up to ₹20 lakh for established units',
      'Zero collateral or third-party guarantee required',
    ],
    eligibility: [
      'Any Indian citizen who has a business plan for non-farm income-generating activity',
      'Age 18 years and above',
      'Includes shopkeepers, artisans, fruit vendors, small manufacturers, transport operators',
    ],
    documents: ['Aadhaar Card and PAN', 'Proof of business address & quotation of machinery/goods', 'Bank statements (last 6 months)', 'Passport size photos'],
    applicationSteps: [
      'Visit any commercial bank, RRB, MFI, or apply online on Udyamimitra portal (udyamimitra.in)',
      'Fill the MUDRA loan application under Shishu, Kishore, or Tarun',
      'Submit business proposal and quotation of purchases',
      'Loan sanctioned and disbursed directly with Mudra Debit Card for working capital',
    ],
    importantDates: [{ label: 'Apply Anytime', date: '2026-12-31' }],
    website: 'https://www.mudra.org.in',
    applyUrl: 'https://www.udyamimitra.in',
    faqs: [
      { q: 'Is there any processing fee for Shishu loans?', a: 'No processing fee is charged by banks for Shishu loans up to ₹50,000.' },
      { q: 'What is the MUDRA Card?', a: 'It is a RuPay debit card providing working capital facility with anytime withdrawal flexibility.' },
    ],
    aiExplanation:
      'MUDRA offers business loans up to ₹20 lakh without asking for property or gold as collateral, helping you set up shops, service centers, or manufacturing units.',
    tags: ['loan', 'business', 'mudra', 'startup', 'small business', 'msme', 'collateral free'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Self-Employed', 'Entrepreneur'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-svanidhi',
    name: 'PM Street Vendor\'s AtmaNirbhar Nidhi (PM SVANidhi)',
    category: 'Startup',
    ministry: 'Ministry of Housing and Urban Affairs',
    shortDescription: 'Micro-credit collateral-free working capital loan up to ₹50,000 with 7% interest subsidy for street vendors.',
    overview:
      'A special micro-credit facility for urban, peri-urban, and rural street vendors to resume their livelihood, offering collateral-free working capital loans with progressive tranches of ₹10,000, ₹20,000, and ₹50,000.',
    benefits: [
      '1st Tranche: ₹10,000 working capital loan (repayable in 1 year)',
      '2nd Tranche: Up to ₹20,000 upon timely repayment of first tranche',
      '3rd Tranche: Up to ₹50,000 for continuous prompt payers',
      '7% interest subsidy credited directly to bank account on digital repayments',
      'Cashback up to ₹1,200/year for digital transactions using QR codes',
    ],
    eligibility: [
      'Street vendors possessing Certificate of Vending or Identity Card issued by Urban Local Bodies (ULBs)',
      'Vendors identified in vending survey or with Letter of Recommendation (LoR)',
      'Operating before or on statutory cut-off dates in urban jurisdictions',
    ],
    documents: ['Aadhaar Card', 'Vending Certificate / ULB Letter of Recommendation', 'Bank account passbook', 'Mobile number linked to Aadhaar'],
    applicationSteps: [
      'Visit the PM SVANidhi portal (pmsvanidhi.mohua.gov.in) or mobile app',
      'Enter Aadhaar number and verify via OTP',
      'Select your local ULB and choose preferred lending institution/bank',
      'Submit loan request; approval and credit within 7 working days',
    ],
    importantDates: [{ label: 'Facility Active', date: '2026-12-31' }],
    website: 'https://pmsvanidhi.mohua.gov.in',
    applyUrl: 'https://pmsvanidhi.mohua.gov.in/Home/Vendor_Registration',
    faqs: [
      { q: 'Is any collateral required?', a: 'No, PM SVANidhi loans are completely collateral-free.' },
      { q: 'What happens if I repay early?', a: 'There is no penalty for prepayment, and you become instantly eligible for the next higher loan tranche.' },
    ],
    aiExplanation:
      'Street vendors and cart owners can get collateral-free loans starting from ₹10,000 up to ₹50,000 with a 7% government interest discount and extra digital cashback rewards.',
    tags: ['startup', 'street vendor', 'micro credit', 'svanidhi', 'self employed', 'loan'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Self-Employed', 'Entrepreneur'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-vishwakarma',
    name: 'PM Vishwakarma Kaushal Samman',
    category: 'Startup',
    ministry: 'Ministry of Micro, Small and Medium Enterprises',
    shortDescription: 'Collateral-free loans up to ₹3 lakh at 5% interest plus ₹15,000 toolkit incentive for traditional artisans.',
    overview:
      'A holistic central sector scheme to provide end-to-end support to traditional artisans and craftspeople across 18 trades including carpenters, blacksmiths, goldsmiths, potters, masons, and cobblers.',
    benefits: [
      'PM Vishwakarma Certificate and ID Card recognition',
      'Basic skill training (5–7 days) and advanced training (15 days) with ₹500/day stipend',
      '₹15,000 digital e-voucher for modern tools purchase',
      'Collateral-free enterprise loan: ₹1 lakh (Tranche 1) and ₹2 lakh (Tranche 2) at only 5% interest with 8% govt subvention',
    ],
    eligibility: [
      'Artisan or craftsperson working with hands and tools in one of 18 traditional trades',
      'Minimum age 18 years on the date of registration',
      'Beneficiary should not have availed loans under PMEGP, PM SVANidhi, or Mudra in past 5 years',
      'Only one member per family is eligible',
    ],
    documents: ['Aadhaar Card', 'Mobile Number', 'Bank Account details', 'Ration Card'],
    applicationSteps: [
      'Visit your nearest Common Service Centre (CSC) or pmvishwakarma.gov.in',
      'Complete Aadhaar biometric authentication and mobile verification',
      'Register trade details and get verified by Gram Panchayat / Urban Local Body',
      'Receive Vishwakarma Certificate, toolkit voucher, and apply for 5% loan',
    ],
    importantDates: [{ label: 'Enrolment Ongoing', date: '2026-12-31' }],
    website: 'https://pmvishwakarma.gov.in',
    applyUrl: 'https://pmvishwakarma.gov.in/Home/HowToRegister',
    faqs: [
      { q: 'Which trades are covered?', a: '18 trades: Carpenter, Boat Maker, Armourer, Blacksmith, Hammer & Tool Kit Maker, Locksmith, Sculptor, Goldsmith, Potter, Cobbler, Mason, Basket/Mat/Broom Maker, Doll & Toy Maker, Barber, Garland Maker, Washerman, Tailor, and Fishing Net Maker.' },
      { q: 'What is the interest rate?', a: 'Concessional interest rate of just 5% per annum.' },
    ],
    aiExplanation:
      'If you work as a carpenter, blacksmith, tailor, mason, or in any traditional craft, you get ₹15,000 for tools, free daily stipend training, and up to ₹3 lakh business loan at just 5% interest.',
    tags: ['vishwakarma', 'artisan', 'craft', 'loan', 'toolkit', 'msme', 'self employed'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Self-Employed', 'Entrepreneur'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pmay-gramin',
    name: 'Pradhan Mantri Awas Yojana — Gramin (PMAY-G)',
    category: 'Housing',
    ministry: 'Ministry of Rural Development',
    shortDescription: 'Financial grant of ₹1.20 lakh to ₹1.30 lakh for building a pucca house in rural areas.',
    overview:
      'A flagship rural housing scheme to provide a pucca house with basic amenities to all houseless households and households living in kutcha and dilapidated houses in rural areas.',
    benefits: [
      'Direct grant of ₹1,20,000 in plain areas and ₹1,30,000 in hilly/difficult/IAP districts',
      'Additional ₹12,000 assistance for toilet construction via Swachh Bharat Mission-Gramin',
      '90 to 95 days of unskilled labor wages under MGNREGS (approx. ₹25,000+)',
      'Piped drinking water, electricity connection, and clean LPG under Ujjwala convergence',
    ],
    eligibility: [
      'Houseless rural families or families living in zero, one, or two-room kutcha houses with kutcha roof',
      'Identified through Socio-Economic and Caste Census (SECC) and Awaas+ list',
      'Must not own a motorized vehicle, mechanized farm equipment, or kisan credit card above ₹50,000',
    ],
    documents: ['Aadhaar Card', 'MGNREGA Job Card', 'Bank Account linked to Aadhaar', 'Land/Plot possession certificate'],
    applicationSteps: [
      'Check name on Gram Panchayat PMAY-G permanent waitlist (AwaasSoft)',
      'Submit Aadhaar and bank details to Gram Rozgar Sahayak or Block Development Officer',
      'Geo-tagged photo verification of construction stages (Foundation, Plinth, Lintel, Roof)',
      'Funds released in 3–4 installments directly to bank account via DBT',
    ],
    importantDates: [{ label: 'Awaas+ Verification', date: '2026-12-31' }],
    website: 'https://pmayg.nic.in',
    applyUrl: 'https://awaassoft.nic.in',
    faqs: [
      { q: 'Do I need to repay this money?', a: 'No, this is a 100% non-repayable direct financial grant from the government.' },
      { q: 'What is the minimum house size?', a: 'Minimum 25 sq. metres including a dedicated hygienic cooking space.' },
    ],
    aiExplanation:
      'PMAY-Gramin provides up to ₹1.30 lakh direct non-repayable cash assistance plus toilet money and MGNREGA wages to build your permanent brick home in rural villages.',
    tags: ['housing', 'rural', 'awas gramin', 'pmay g', 'grant', 'village'],
    minAge: 18,
    gender: 'Any',
    maxIncomeLakh: 2,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Farmer', 'Unemployed', 'Self-Employed', 'Homemaker'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pmegp',
    name: 'Prime Minister\'s Employment Generation Programme (PMEGP)',
    category: 'Startup',
    ministry: 'Ministry of Micro, Small and Medium Enterprises / KVIC',
    shortDescription: 'Up to 35% government subsidy on project loans up to ₹50 lakh for setting up micro-enterprises.',
    overview:
      'A credit-linked subsidy programme aimed at generating employment opportunities through establishment of micro-enterprises in rural as well as urban areas.',
    benefits: [
      'Project cost up to ₹50 lakh for manufacturing and ₹20 lakh for service units',
      'Subsidy of 25% to 35% for special categories (SC/ST/OBC/Women/Ex-servicemen/PH/Minorities)',
      'Subsidy of 15% to 25% for general category applicants',
      'Own contribution required is only 5% to 10% of total project cost',
    ],
    eligibility: [
      'Any individual above 18 years of age',
      'At least 8th standard pass for manufacturing units above ₹10 lakh and service units above ₹5 lakh',
      'Existing units or units that have already availed government subsidies are not eligible',
    ],
    documents: ['Aadhaar Card and PAN', 'Educational Qualification Certificate', 'Detailed Project Profile / DPR', 'Caste/Special Category Certificate', 'Rural Area Certificate (if claiming rural rate)'],
    applicationSteps: [
      'Visit the official KVIC PMEGP e-Portal (kviconline.gov.in/pmegpeportal)',
      'Submit Online Application with personal, proposed trade, and bank details',
      'Upload project report and caste/qualification certificates',
      'Score card evaluated by District Level Task Force Committee (DLTFC) and forwarded to bank',
    ],
    importantDates: [{ label: 'Apply Anytime', date: '2026-12-31' }],
    website: 'https://www.kviconline.gov.in/pmegpeportal',
    applyUrl: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp',
    faqs: [
      { q: 'What is the maximum subsidy amount?', a: 'Up to ₹17.5 lakh (35% on ₹50 lakh manufacturing project in rural areas for special categories).' },
      { q: 'Is EDP training mandatory?', a: 'Yes, mandatory online or physical Entrepreneurship Development Programme (EDP) training is provided before disbursement.' },
    ],
    aiExplanation:
      'PMEGP gives up to 35% non-repayable government cash subsidy on business project loans up to ₹50 lakh, meaning the government pays a large chunk of your loan.',
    tags: ['startup', 'subsidy', 'pmegp', 'kvic', 'business loan', 'manufacturing', 'msme'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Self-Employed', 'Entrepreneur', 'Unemployed'],
    educations: ['School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'sukanya-samriddhi',
    name: 'Sukanya Samriddhi Yojana (SSY)',
    category: 'Women Welfare',
    ministry: 'Ministry of Finance / Department of Posts',
    shortDescription: 'Guaranteed 8.2% tax-free interest rate small savings scheme for girl children under 10 years.',
    overview:
      'A government-backed savings scheme launched under the Beti Bachao Beti Padhao campaign offering maximum interest rate and complete triple tax exemption (EEE) to build marriage and higher education funds for girl children.',
    benefits: [
      'High guaranteed government interest rate (currently 8.2% per annum, compounded annually)',
      'Exempt-Exempt-Exempt (EEE) tax status under Section 80C, interest earned, and maturity proceeds',
      'Flexible deposits from as low as ₹250 up to ₹1,50,000 per financial year',
      '50% partial withdrawal permitted after age 18 for girl higher education expenses',
    ],
    eligibility: [
      'Girl child who is an Indian resident and aged below 10 years at account opening',
      'Account opened by biological parents or legal guardian',
      'Maximum of two girl children per family (triplets/twins exceptions apply)',
    ],
    documents: ['Birth Certificate of the girl child', 'Identity & Address proof of parent/guardian (Aadhaar/PAN)', 'Recent photograph of child and parent'],
    applicationSteps: [
      'Visit any Post Office branch or authorized public/private commercial bank',
      'Fill in the Sukanya Samriddhi Account Opening Form',
      'Attach girl child birth certificate and KYC documents with initial deposit (min ₹250)',
      'Receive official SSY passbook to track interest credits',
    ],
    importantDates: [{ label: 'Yearly Deposit Window', date: '2027-03-31' }],
    website: 'https://www.indiapost.gov.in',
    applyUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Sukanya-Samriddhi-Account.aspx',
    faqs: [
      { q: 'What is the maturity period?', a: '21 years from account opening or upon girl marriage after reaching 18 years.' },
      { q: 'Can I transfer the account?', a: 'Yes, free transfer is available anywhere in India between post offices and banks.' },
    ],
    aiExplanation:
      'Open a high-earning 8.2% interest savings account for your daughter before she turns 10. Deposits earn compound interest completely tax-free to fund her future university education or marriage.',
    tags: ['women', 'girl child', 'savings', 'sukanya', 'high interest', 'tax free', 'education'],
    minAge: 0,
    maxAge: 10,
    gender: 'Female',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student', 'Homemaker', 'Farmer', 'Salaried', 'Self-Employed', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2027-03-31',
    state: 'All India',
  },
  {
    id: 'pmsby',
    name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
    category: 'Senior Citizen',
    ministry: 'Ministry of Finance',
    shortDescription: '₹2 lakh accidental death and permanent disability insurance cover at just ₹20 per year.',
    overview:
      'An ultra-affordable accident insurance scheme providing financial compensation of ₹2 lakh for accidental death and permanent total disability, and ₹1 lakh for permanent partial disability.',
    benefits: [
      '₹2,00,000 for accidental death or permanent total disability (loss of both eyes/limbs)',
      '₹1,00,000 for permanent partial disability (loss of one eye or one limb)',
      'Nominal premium of only ₹20 per year auto-debited once annually',
      'Simple paperless claim process through bank branches',
    ],
    eligibility: [
      'Indian resident aged between 18 and 70 years',
      'Savings bank or post office account holder',
      'Auto-debit authorization for ₹20 annual premium',
    ],
    documents: ['Aadhaar Card', 'Savings Bank Passbook', 'Nominee identification and address proof'],
    applicationSteps: [
      'Visit your bank branch, banking correspondent (BC), or netbanking portal',
      'Fill the PMSBY enrolment form with nominee name',
      'Authorize annual auto-debit of ₹20 from savings account',
      'Policy cover is active immediately upon debit on May 31st',
    ],
    importantDates: [{ label: 'Annual Renewal Due', date: '2026-05-31' }],
    website: 'https://www.jansuraksha.gov.in',
    applyUrl: 'https://www.jansuraksha.gov.in/Forms-PMSBY.aspx',
    faqs: [
      { q: 'Does it cover natural illness or suicide?', a: 'No, PMSBY exclusively covers accidental deaths and physical disabilities caused by accidents.' },
      { q: 'Can I join in multiple banks?', a: 'No, you can hold only one active PMSBY policy across all bank accounts.' },
    ],
    aiExplanation:
      'For just ₹20 per year, this scheme gives you ₹2 lakh accidental insurance cover. The money is deducted automatically once a year from your bank account.',
    tags: ['insurance', 'accident', 'finance', 'senior citizen', 'pmsby', 'jansuraksha'],
    minAge: 18,
    maxAge: 70,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Salaried', 'Self-Employed', 'Farmer', 'Homemaker', 'Retired', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-05-31',
    state: 'All India',
  },
  {
    id: 'pm-fasal-bima',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'Farmer',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    shortDescription: 'Comprehensive crop insurance with nominal premium (1.5% to 2%) covering yield losses and natural calamities.',
    overview:
      'Provides comprehensive insurance cover against loss of crops from pre-sowing to post-harvest stages due to non-preventable natural risks like drought, flood, pests, and cyclones.',
    benefits: [
      'Extremely low farmer premium: 2% for Kharif crops, 1.5% for Rabi crops, and 5% for commercial/horticultural crops',
      'Remaining bulk of actuarial premium subsidized equally by Central and State governments',
      'Coverage for prevented sowing, localized calamities (landslide/hailstorm), and post-harvest losses',
      'Direct assessment using satellite imagery, drones, and smartphone crop cutting experiments',
    ],
    eligibility: [
      'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas',
      'Both loanee farmers (with KCC/crop loans) and non-loanee farmers eligible',
    ],
    documents: ['Aadhaar Card', 'Land ownership documents (Khasra/Khatauni) or Tenant agreement', 'Sowing certificate / Land revenue declaration', 'Bank passbook details'],
    applicationSteps: [
      'Visit the PMFBY portal (pmfby.gov.in) or nearest CSC / bank branch before crop cut-off date',
      'Register with farmer mobile number and select state, season, and crop',
      'Upload land documents and crop sowing certificate',
      'Pay nominal premium and receive acknowledgement slip',
    ],
    importantDates: [
      { label: 'Kharif Cut-off', date: '2026-07-31' },
      { label: 'Rabi Cut-off', date: '2026-12-31' },
    ],
    website: 'https://pmfby.gov.in',
    applyUrl: 'https://pmfby.gov.in/farmerRegistrationForm',
    faqs: [
      { q: 'How do I report crop damage?', a: 'Report within 72 hours of damage through the Crop Insurance App or toll-free number 14447.' },
      { q: 'Are tenant farmers eligible?', a: 'Yes, tenant farmers with valid rent agreements or village certificates can enroll.' },
    ],
    aiExplanation:
      'PMFBY protects farmers from financial ruin if crops fail due to drought, floods, pests, or hail. You pay only 1.5% to 2% premium and get full compensation for losses.',
    tags: ['farmer', 'agriculture', 'crop insurance', 'pmfby', 'harvest', 'disaster relief'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Farmer'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM Solar Agriculture Scheme',
    category: 'Farmer',
    ministry: 'Ministry of New and Renewable Energy (MNRE)',
    shortDescription: 'Up to 60% subsidy for installing standalone solar irrigation pumps and solarizing grid pumps.',
    overview:
      'Provides energy and water security to farmers and de-dieselizes the farm sector by providing subsidies up to 60% for installing solar water pumps and grid-connected solar power plants on barren land.',
    benefits: [
      '60% subsidy (30% Central + 30% State government) on standalone solar pump installation',
      'Bank loan available for 30% of project cost; farmer pays only 10% upfront',
      'Eliminates diesel costs and provides reliable daytime electricity for irrigation',
      'Farmers can sell excess solar power back to the grid for regular additional income',
    ],
    eligibility: [
      'Individual farmers, farmer groups, cooperatives, panchayats, and Farmer Producer Organizations (FPOs)',
      'Possess cultivable or uncultivable barren land within 5 km radius of sub-station (for Component A)',
    ],
    documents: ['Aadhaar Card', 'Land ownership proof (7/12 extract / Jamabandi)', 'Bank passbook', 'Electricity consumer connection number (if existing pump)'],
    applicationSteps: [
      'Visit your state renewable energy development agency portal or pmkusum.mnre.gov.in',
      'Fill in applicant details, land coordinates, pump capacity (3 HP to 10 HP)',
      'Pay 10% farmer share via online portal or demand draft',
      'Agency conducts site survey, installs solar panels and DC/AC solar pump',
    ],
    importantDates: [{ label: 'State Quota Window', date: '2026-12-31' }],
    website: 'https://pmkusum.mnre.gov.in',
    applyUrl: 'https://pmkusum.mnre.gov.in',
    faqs: [
      { q: 'What pump sizes are covered?', a: 'Solar water pumps ranging from 3 Horsepower (HP) up to 10 HP.' },
      { q: 'Can I earn money from the solar plant?', a: 'Yes, farmers can sell excess electricity generated to DISCOMs under Component C.' },
    ],
    aiExplanation:
      'Get up to 60% government subsidy to install solar water pumps on your agricultural farm, eliminating diesel bills and giving you free daytime irrigation.',
    tags: ['farmer', 'solar', 'kusum', 'irrigation', 'subsidy', 'agriculture', 'renewable'],
    minAge: 18,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Farmer'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'post-matric-scholarship-st',
    name: 'Post-Matric Scholarship for ST Students',
    category: 'Scholarship',
    ministry: 'Ministry of Tribal Affairs',
    shortDescription: '100% financial assistance for Scheduled Tribe students pursuing higher education after Class 10.',
    overview:
      'A centrally sponsored scheme providing full financial support to Scheduled Tribe students studying at post-matriculation level to enable them to complete higher education.',
    benefits: [
      'Full compulsory non-refundable fees reimbursed directly to institution or student account',
      'Monthly maintenance allowance up to ₹1,350 for hostellers and ₹700 for day scholars',
      'Special book allowances and disability grant for professional and technical degrees',
      'Covers diploma, degree, postgraduate, medical, engineering, and research studies',
    ],
    eligibility: [
      'Must belong to a Scheduled Tribe (ST) recognized by central/state notifications',
      'Studying in a recognized post-matric course (Class 11, 12, ITI, Degree, PG, Ph.D.)',
      'Annual family income from all sources should not exceed ₹2.50 lakh',
    ],
    documents: ['Aadhaar Card', 'ST Tribe Certificate', 'Income Certificate', 'Previous qualifying examination marksheet', 'Fee structure & college bonafide', 'Bank passbook'],
    applicationSteps: [
      'Register on the National Scholarship Portal (scholarships.gov.in)',
      'Apply under "Post Matric Scholarship Schemes for ST Students"',
      'Upload verified tribe certificate and institutional admission details',
      'Verified by college nodal officer and state tribal welfare department',
    ],
    importantDates: [
      { label: 'Portal Opens', date: '2026-08-01' },
      { label: 'Portal Closes', date: '2026-12-15' },
    ],
    website: 'https://scholarships.gov.in',
    applyUrl: 'https://scholarships.gov.in',
    faqs: [
      { q: 'Can correspondence/distance students apply?', a: 'Yes, students enrolled in recognized open universities (e.g. IGNOU) receive book grants and fee reimbursements.' },
      { q: 'Is there any restriction on courses?', a: 'Covers almost all recognized graduation, post-graduation, professional, and vocational courses.' },
    ],
    aiExplanation:
      'Full scholarship for Scheduled Tribe students studying in college or diploma courses, covering college fees plus monthly pocket maintenance allowance.',
    tags: ['scholarship', 'st', 'tribal', 'education', 'college', 'students', 'nsp'],
    minAge: 15,
    gender: 'Any',
    maxIncomeLakh: 2.5,
    states: [],
    categories: ['ST'],
    occupations: ['Student'],
    educations: ['School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-15',
    state: 'All India',
  },
  {
    id: 'begum-hazrat-mahal',
    name: 'Begum Hazrat Mahal National Scholarship',
    category: 'Scholarship',
    ministry: 'Ministry of Minority Affairs',
    shortDescription: 'Scholarship of ₹5,000 to ₹6,000 per year for meritorious girl students belonging to minority communities.',
    overview:
      'Provides financial assistance to meritorious girl students belonging to notified minority communities (Muslims, Christians, Sikhs, Buddhists, Jains, and Parsis) studying in Classes 9th to 12th.',
    benefits: [
      '₹5,000 per year for Class 9 and 10 students',
      '₹6,000 per year for Class 11 and 12 students',
      'Direct Benefit Transfer (DBT) into the student’s bank account',
      'Helps eliminate secondary school dropout among minority girls',
    ],
    eligibility: [
      'Girl student belonging to minority communities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)',
      'Studying in Class 9, 10, 11, or 12 with minimum 50% marks in previous class',
      'Annual family income from all sources must not exceed ₹2.00 lakh',
    ],
    documents: ['Aadhaar Card', 'Minority Community Self-Declaration Certificate', 'Income Certificate', 'Previous Year Marksheet with 50%+ marks', 'School Verification Form', 'Bank passbook'],
    applicationSteps: [
      'Register on National Scholarship Portal (scholarships.gov.in)',
      'Select "Begum Hazrat Mahal National Scholarship Scheme for Minorities"',
      'Fill in marks, family income, and school affiliation details',
      'School verifies student records online for sanction',
    ],
    importantDates: [
      { label: 'Application Opens', date: '2026-08-15' },
      { label: 'Application Closes', date: '2026-11-30' },
    ],
    website: 'https://scholarships.gov.in',
    applyUrl: 'https://scholarships.gov.in',
    faqs: [
      { q: 'Is there any application fee?', a: 'No, applying on NSP is 100% free of cost.' },
      { q: 'Can two girls from the same family apply?', a: 'Yes, up to two girls from the same family are eligible.' },
    ],
    aiExplanation:
      'Minority girl students studying in classes 9 to 12 who scored 50%+ marks receive up to ₹6,000 cash grant every year directly into their bank account.',
    tags: ['scholarship', 'minority', 'women', 'girl child', 'education', 'school', 'nsp'],
    minAge: 13,
    maxAge: 19,
    gender: 'Female',
    maxIncomeLakh: 2,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student'],
    educations: ['School'],
    deadlineISO: '2026-11-30',
    state: 'All India',
  },
  {
    id: 'national-apprenticeship-promotion',
    name: 'National Apprenticeship Promotion Scheme (NAPS)',
    category: 'Scholarship',
    ministry: 'Ministry of Skill Development and Entrepreneurship',
    shortDescription: 'Paid on-the-job apprenticeship training with government stipend sharing up to ₹1,500/month for youth.',
    overview:
      'Promotes apprenticeship training across industries by sharing 25% of the prescribed stipend (up to ₹1,500 per month per apprentice) with employers and providing practical industry experience to job-seeking youth.',
    benefits: [
      'Monthly stipend ranging from ₹6,000 to ₹15,000 paid during training',
      'Direct on-the-job training in top companies and public sector units',
      'National Apprenticeship Certificate (NAC) recognized across India and abroad',
      'High conversion rate into full-time permanent corporate employment',
    ],
    eligibility: [
      'Indian youth aged 14 years and above (18+ for hazardous industries)',
      'Possess minimum educational qualification (5th, 8th, 10th, 12th, ITI, Diploma, or Graduate)',
      'Aadhaar linked bank account',
    ],
    documents: ['Aadhaar Card', 'Educational Marksheets / ITI Diploma', 'Bank Passbook', 'Resume / Bio-data'],
    applicationSteps: [
      'Register as a Candidate on the Apprenticeship India Portal (apprenticeshipindia.gov.in)',
      'Complete profile and e-KYC with 100% profile score',
      'Search apprenticeship opportunities by trade, state, or enterprise and click "Apply"',
      'Sign digital apprenticeship contract upon company selection',
    ],
    importantDates: [{ label: 'Apprenticeship Hiring', date: '2026-12-31' }],
    website: 'https://www.apprenticeshipindia.gov.in',
    applyUrl: 'https://www.apprenticeshipindia.gov.in/candidate-registration',
    faqs: [
      { q: 'Is this a permanent job or training?', a: 'It is a 6-month to 36-month paid industrial training leading to high-demand permanent job offers.' },
      { q: 'Do graduates qualify?', a: 'Yes, graduate and technician apprentices in engineering, commerce, arts, and science are fully eligible.' },
    ],
    aiExplanation:
      'Get paid monthly stipends while gaining real work experience at top companies, receiving government certification and job placement pathways.',
    tags: ['apprenticeship', 'skill', 'stipend', 'job', 'student', 'youth', 'training'],
    minAge: 18,
    maxAge: 35,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student', 'Unemployed'],
    educations: ['School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-matru-vandana',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    category: 'Women Welfare',
    ministry: 'Ministry of Women and Child Development',
    shortDescription: 'Maternity cash incentive of ₹5,000 for first child and ₹6,000 for second girl child for pregnant mothers.',
    overview:
      'A direct benefit transfer maternity scheme providing cash incentives to pregnant women and lactating mothers for wage compensation, better nutrition, and institutional delivery.',
    benefits: [
      '₹5,000 in two installments for the first living child upon early pregnancy registration and child vaccination',
      '₹6,000 in single installment on the birth of a second child if the baby is a girl',
      'Direct Benefit Transfer to mother’s Aadhaar-seeded bank account',
      'Promotes adequate rest, ante-natal check-ups, and institutional child delivery',
    ],
    eligibility: [
      'Pregnant women and lactating mothers (PW&LM) aged 19 years or above',
      'Belonging to socially/economically disadvantaged sections (BPL, SC/ST, EWS, NFSA ration card, MNREGA card, annual income below ₹8 lakh)',
      'Excludes regular employees of Central/State Governments or PSUs',
    ],
    documents: ['Aadhaar Card of Mother and Husband', 'Mother-Child Protection (MCP) Card', 'Bank Passbook in mother\'s name', 'Eligibility proof (Ration Card / Income Certificate)'],
    applicationSteps: [
      'Register at your local Anganwadi Centre (AWC) or apply online at pmmvy.wcd.gov.in',
      'Fill Form 1A with MCP card details for early registration within 570 days of LMP',
      'Installments credited automatically following medical check-up and infant immunisation',
    ],
    importantDates: [{ label: 'Continuous Enrolment', date: '2026-12-31' }],
    website: 'https://pmmvy.wcd.gov.in',
    applyUrl: 'https://pmmvy.wcd.gov.in/pmmvy/citizen_login',
    faqs: [
      { q: 'How many children are covered?', a: 'First living child (₹5,000) and second child if it is a girl child (₹6,000).' },
      { q: 'How is the money paid?', a: 'Directly into the mother\'s Aadhaar-linked bank account via DBT.' },
    ],
    aiExplanation:
      'Pregnant and nursing mothers receive up to ₹6,000 cash assistance directly into their bank account to support healthy nutrition, doctor check-ups, and child immunization.',
    tags: ['women', 'maternity', 'mother', 'infant', 'health', 'cash incentive', 'pmmvy'],
    minAge: 19,
    maxAge: 45,
    gender: 'Female',
    maxIncomeLakh: 8,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Homemaker', 'Self-Employed', 'Unemployed', 'Farmer'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'mahila-samman-savings',
    name: 'Mahila Samman Savings Certificate (MSSC)',
    category: 'Women Welfare',
    ministry: 'Ministry of Finance / Department of Economic Affairs',
    shortDescription: 'Attractive 7.5% fixed interest 2-year government guaranteed deposit scheme exclusively for women and girls.',
    overview:
      'A dedicated small savings certificate scheme launched to foster financial empowerment and security among women, offering 7.5% interest compounded quarterly for a 2-year deposit tenure.',
    benefits: [
      'High guaranteed interest rate of 7.5% per annum, compounded quarterly',
      'Short 2-year flexible maturity tenure',
      'Deposit from ₹1,000 up to ₹2,00,000 in multiples of ₹100',
      'Partial withdrawal up to 40% of eligible balance permitted after 1 year',
    ],
    eligibility: [
      'Any woman citizen of India for herself, or a guardian on behalf of a minor girl child',
      'No upper age limit',
      'Multiple accounts allowed with a minimum gap of 3 months up to overall ₹2 lakh limit',
    ],
    documents: ['Aadhaar Card', 'PAN Card (for deposits exceeding statutory threshold)', 'KYC documents and passport size photo', 'Cheque / Cash for deposit'],
    applicationSteps: [
      'Visit any Post Office or authorized commercial bank branch',
      'Fill Application for Purchase of Mahila Samman Savings Certificate (Form-1)',
      'Submit KYC documents and deposit amount',
      'Receive official Mahila Samman passbook/certificate',
    ],
    importantDates: [{ label: 'Subscription Window', date: '2026-12-31' }],
    website: 'https://www.indiapost.gov.in',
    applyUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Mahila-Samman-Savings-Certificate.aspx',
    faqs: [
      { q: 'Is there any risk on capital?', a: 'Zero risk — the investment and returns are 100% sovereign guaranteed by the Government of India.' },
      { q: 'Can premature closure be done?', a: 'Premature closure is allowed after 6 months with 2% interest reduction or under emergency compassionate grounds.' },
    ],
    aiExplanation:
      'Women and young girls can deposit money for 2 years at a high 7.5% government-backed fixed interest rate with complete capital safety and withdrawal freedom.',
    tags: ['women', 'savings', 'fixed deposit', 'high interest', 'finance', 'post office'],
    minAge: 0,
    gender: 'Female',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Homemaker', 'Salaried', 'Self-Employed', 'Student', 'Retired', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'central-sector-interest-subsidy',
    name: 'Central Sector Interest Subsidy (CSIS) on Education Loans',
    category: 'Education Loan',
    ministry: 'Department of Higher Education, Ministry of Education',
    shortDescription: '100% interest waiver during course period and moratorium on education loans for EWS students.',
    overview:
      'Provides full interest subsidy during the moratorium period (course duration plus 1 year) on education loans taken by students belonging to Economically Weaker Sections (EWS) for technical and professional courses in India.',
    benefits: [
      '100% government payment of all interest accrued during course + 1 year moratorium',
      'Saves lakhs of rupees in interest before the student begins repayment',
      'Applicable on education loans up to ₹10 lakh disbursed by scheduled commercial banks',
      'No repayment pressure on parents during the study period',
    ],
    eligibility: [
      'Enrolled in recognized professional/technical courses in India',
      'Annual gross parental/family income from all sources must not exceed ₹4.50 lakh',
      'Loan availed under the IBA Model Education Loan Scheme without collateral up to ₹7.5 lakh',
    ],
    documents: ['Education Loan Sanction Letter', 'Income Certificate issued by designated state revenue authority', 'College Admission Proof and Fee Structure', 'Aadhaar Card of student and parent'],
    applicationSteps: [
      'Apply while taking an education loan at your bank or via Vidya Lakshmi portal',
      'Submit valid annual Income Certificate (below ₹4.5 lakh) to the lending bank',
      'Bank uploads claim on Canara Bank CSIS Portal on behalf of the student',
      'Government disburses interest subsidy directly to loan account every year',
    ],
    importantDates: [{ label: 'Yearly Bank Claims', date: '2026-12-31' }],
    website: 'https://www.education.gov.in',
    applyUrl: 'https://www.vidyalakshmi.co.in',
    faqs: [
      { q: 'Is this available for foreign studies?', a: 'CSIS is for professional and technical courses within India. For foreign studies, check Padho Pardesh / Dr. Ambedkar schemes.' },
      { q: 'Does the subsidy continue after getting a job?', a: 'It covers the moratorium period; regular EMI starts 1 year after course completion or upon getting a job.' },
    ],
    aiExplanation:
      'If your family income is under ₹4.5 lakh, the central government pays all interest on your college education loan while you are studying, so your loan balance does not inflate.',
    tags: ['education loan', 'subsidy', 'interest waiver', 'ews', 'higher education', 'students'],
    minAge: 17,
    maxAge: 30,
    gender: 'Any',
    maxIncomeLakh: 4.5,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student'],
    educations: ['Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'dr-ambedkar-interest-subsidy',
    name: 'Dr. Ambedkar Central Sector Scheme for Overseas Studies',
    category: 'Education Loan',
    ministry: 'Ministry of Social Justice and Empowerment',
    shortDescription: 'Full interest subsidy on overseas education loans for OBC and EWS students pursuing Masters & Ph.D.',
    overview:
      'Awards interest subsidy on educational loans for overseas studies to meritorious students belonging to Other Backward Classes (OBCs) and Economically Weaker Sections (EWS) to pursue Masters, M.Phil, and Ph.D. degrees abroad.',
    benefits: [
      'Full interest subsidy payable during the moratorium period (course + 1 year)',
      'Subsidized loan principal up to ₹20 lakh for overseas education',
      'Enables students to attend prestigious global universities without heavy debt load',
      'Direct credit to loan account through nodal bank',
    ],
    eligibility: [
      'Must belong to OBC (non-creamy layer) or EWS category',
      'Total annual family income must not exceed ₹8.00 lakh for OBC and ₹5.00 lakh for EWS',
      'Secured admission in approved Masters, M.Phil, or Ph.D. course abroad',
    ],
    documents: ['Foreign University Admission Offer', 'OBC Caste / EWS Certificate', 'Income Certificate', 'IBA Education Loan Sanction Letter', 'Visa and Passport copy'],
    applicationSteps: [
      'Obtain an education loan from any scheduled commercial bank for overseas studies',
      'Submit category certificate and income certificate to your bank loan officer',
      'Bank uploads subsidy claim to the Ministry nodal portal',
      'Interest subsidy credited directly against your loan account',
    ],
    importantDates: [{ label: 'Annual Claim Cycle', date: '2026-12-31' }],
    website: 'https://socialjustice.gov.in',
    applyUrl: 'https://socialjustice.gov.in/schemes',
    faqs: [
      { q: 'What degrees are eligible?', a: 'Master\'s degrees, M.Phil, and Ph.D. abroad in Science, Engineering, Medicine, Management, and Humanities.' },
      { q: 'Is it available for Bachelor degrees abroad?', a: 'No, it is exclusively for post-graduate and doctoral programmes abroad.' },
    ],
    aiExplanation:
      'OBC and EWS students pursuing Masters or PhD degrees abroad get 100% of their education loan interest waived by the government during their entire study period.',
    tags: ['education loan', 'overseas study', 'abroad', 'masters', 'obc', 'ews', 'subsidy'],
    minAge: 20,
    maxAge: 38,
    gender: 'Any',
    maxIncomeLakh: 8,
    states: [],
    categories: ['OBC', 'EWS'],
    occupations: ['Student'],
    educations: ['Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'atal-vayo-abhyuday',
    name: 'Atal Vayo Abhyuday Yojana (AVYAY)',
    category: 'Senior Citizen',
    ministry: 'Ministry of Social Justice and Empowerment',
    shortDescription: 'Free assisted-living physical aids, medical devices, and senior welfare centres for elderly citizens.',
    overview:
      'A comprehensive national scheme empowering senior citizens through Rashtriya Vayoshri Yojana (RVY) providing free assisted living devices and physical aids to seniors with age-related disabilities.',
    benefits: [
      'Free high-grade assisted-living devices: Walkers, wheelchairs, crutches, hearing aids, spectacles, tripod walking sticks, and artificial dentures',
      'Support for Senior Citizen Senior Living Homes and Day Care Continuous Care Centres',
      'Free medical health check-up camps and diagnostic screenings',
      'Dedicated National Helpline for Senior Citizens "Elderline" (14567)',
    ],
    eligibility: [
      'Senior citizens aged 60 years and above',
      'Belonging to BPL category or with monthly family income not exceeding ₹15,000',
      'Suffering from any age-related physical infirmity/disability (locomotor, vision, hearing, dental)',
    ],
    documents: ['Aadhaar Card', 'Age proof', 'BPL Card / Income Certificate from Tehsildar', 'Medical assessment certificate from camp doctor'],
    applicationSteps: [
      'Attend the designated ALIMCO / District Social Welfare Vayoshri assessment camp',
      'Undergo free doctor check-up and measurement for hearing aids/wheelchair/dentures',
      'Receive customized assistive devices free of cost at distribution mega camp',
    ],
    importantDates: [{ label: 'District Camp Schedule', date: '2026-12-31' }],
    website: 'https://socialjustice.gov.in',
    applyUrl: 'https://socialjustice.gov.in/schemes/41',
    faqs: [
      { q: 'Are the devices really free?', a: 'Yes, 100% free of charge funded by the Ministry of Social Justice.' },
      { q: 'How can seniors get urgent help?', a: 'Call the National Senior Citizen Helpline toll-free number 14567.' },
    ],
    aiExplanation:
      'Elderly citizens aged 60+ receive completely free wheelchairs, hearing aids, walking sticks, spectacles, and medical devices through special government camps.',
    tags: ['senior citizen', 'elderly', 'disability', 'hearing aid', 'wheelchair', 'welfare', 'elderline'],
    minAge: 60,
    gender: 'Any',
    maxIncomeLakh: 1.8,
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Retired', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-vaya-vandana',
    name: 'Pradhan Mantri Vaya Vandana Yojana (PMVVY)',
    category: 'Senior Citizen',
    ministry: 'Ministry of Finance / Life Insurance Corporation of India (LIC)',
    shortDescription: 'Guaranteed 7.4% annual pension scheme for senior citizens aged 60+ operated by LIC.',
    overview:
      'A government-backed pension scheme implemented through Life Insurance Corporation of India (LIC) offering guaranteed regular pension payouts for 10 years on a lump-sum purchase price.',
    benefits: [
      'Guaranteed pension payout of 7.40% per annum payable monthly (equivalent to 7.66% per annum)',
      'Choose payout frequency: Monthly, Quarterly, Half-Yearly, or Yearly',
      'Loan facility available up to 75% of purchase price after 3 policy years',
      'Full purchase price refunded to nominee on death of pensioner',
    ],
    eligibility: [
      'Indian citizen aged 60 years and above',
      'No upper age limit',
      'Maximum investment limit of ₹15 lakh per senior citizen',
    ],
    documents: ['Aadhaar Card', 'Age Proof / PAN Card', 'Bank Account details for NEFT pension', 'Cheque for purchase price'],
    applicationSteps: [
      'Visit any LIC branch or purchase online on the LIC India portal (licindia.in)',
      'Select lump-sum investment amount (from ₹1,56,658 to ₹15,00,000)',
      'Submit KYC documents and bank mandate',
      'Pension starts depositing into your bank account from the very next month',
    ],
    importantDates: [{ label: 'Policy Window', date: '2026-12-31' }],
    website: 'https://licindia.in',
    applyUrl: 'https://licindia.in/Products/Pension-Plans',
    faqs: [
      { q: 'What is the maximum monthly pension I can get?', a: 'Up to ₹9,250 per month on a maximum investment of ₹15 lakh.' },
      { q: 'Is there any medical examination needed?', a: 'No medical checkup or health certification is required.' },
    ],
    aiExplanation:
      'Senior citizens can invest up to ₹15 lakh with LIC to receive a guaranteed monthly pension of up to ₹9,250 every month with 100% government-backed safety.',
    tags: ['senior citizen', 'pension', 'lic', 'investment', 'guaranteed return', 'retirement'],
    minAge: 60,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Retired', 'Unemployed'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'ayushman-bharat-vaya-vandana',
    name: 'Ayushman Bharat Vay Vandana (70+ Senior Citizen Health Cover)',
    category: 'Health',
    ministry: 'National Health Authority, Ministry of Health & Family Welfare',
    shortDescription: 'Free ₹5 lakh annual health coverage for ALL senior citizens aged 70 and above, regardless of income.',
    overview:
      'A universal health insurance expansion under Ayushman Bharat providing an exclusive distinct ₹5,00,000 free annual hospital cover to all senior citizens aged 70 years and above across India, irrespective of their socio-economic status or income level.',
    benefits: [
      '₹5,00,000 separate family floater health cover exclusively for seniors aged 70+',
      'Zero income criteria — available to every senior citizen in India regardless of wealth or pension',
      'Separate top-up card: If family is already in PM-JAY, seniors get an extra ₹5 lakh cover solely for themselves',
      'Complete cashless treatments across 29,000+ empanelled hospitals nationwide',
    ],
    eligibility: [
      'Any Indian citizen who has completed 70 years of age (based on Aadhaar)',
      'No income, caste, or background restrictions',
      'Can choose between Ayushman PM-JAY or existing central schemes (CGHS/ECHS/AB-PMJAY)',
    ],
    documents: ['Aadhaar Card with correct date of birth', 'Active Mobile Number for OTP authentication'],
    applicationSteps: [
      'Visit beneficiary.nha.gov.in or download the Ayushman App',
      'Select "Senior Citizen 70+ Registration" and verify with Aadhaar OTP',
      'Upload recent photograph and complete instant e-KYC',
      'Download distinct Ayushman Vay Vandana Golden Card immediately',
    ],
    importantDates: [{ label: 'Universal Enrolment Open', date: '2026-12-31' }],
    website: 'https://beneficiary.nha.gov.in',
    applyUrl: 'https://beneficiary.nha.gov.in',
    faqs: [
      { q: 'Is there an income limit?', a: 'No, all citizens aged 70 and above are eligible, whether rich, middle class, or poor.' },
      { q: 'What if I already have private health insurance?', a: 'You can still get the Ayushman Vay Vandana card and use it at any empanelled hospital.' },
    ],
    aiExplanation:
      'Every senior citizen aged 70 and older in India gets free ₹5 lakh annual hospital insurance, regardless of their family income or job status.',
    tags: ['health', 'senior citizen', '70 plus', 'ayushman', 'pmjay', 'free healthcare', 'hospital'],
    minAge: 70,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Retired', 'Unemployed', 'Farmer', 'Self-Employed', 'Homemaker'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'kisan-credit-card',
    name: 'Kisan Credit Card (KCC) Scheme',
    category: 'Farmer',
    ministry: 'Ministry of Agriculture and Farmers Welfare / RBI / NABARD',
    shortDescription: 'Concessional crop loans up to ₹3 lakh at an effective 4% annual interest rate with ATM card access.',
    overview:
      'Provides adequate and timely credit support from the banking system under a single window with flexible and simplified procedures to farmers for their cultivation and other agricultural needs.',
    benefits: [
      'Credit limit up to ₹3,00,000 at concessional 7% interest with 3% prompt repayment incentive (effective rate only 4% p.a.)',
      'Collateral-free credit limit up to ₹1,60,000 (raised to ₹2 lakh for milk/fisheries)',
      'RuPay KCC debit card enables cash withdrawal from any bank ATM and purchase of inputs',
      'Built-in accidental insurance cover up to ₹50,000',
    ],
    eligibility: [
      'All farmers — individuals / joint borrowers who are owner cultivators',
      'Tenant farmers, oral lessees, and sharecroppers',
      'Self Help Groups (SHGs) or Joint Liability Groups (JLGs) of farmers',
      'Animal husbandry, dairy, poultry, and fisheries farmers',
    ],
    documents: ['Aadhaar Card and PAN', 'Land ownership documents (7/12, Patta, Jamabandi) or cropping certificate', 'Passport photos and active bank account details'],
    applicationSteps: [
      'Visit your local bank branch or download KCC form from pmkisan.gov.in / bank website',
      'Fill in 1-page simplified KCC application form',
      'Attach land records and submit to bank branch',
      'Card issued within 14 working days with sanction limit',
    ],
    importantDates: [{ label: 'Drive Active', date: '2026-12-31' }],
    website: 'https://pmkisan.gov.in',
    applyUrl: 'https://pmkisan.gov.in/Documents/KCC_Form.pdf',
    faqs: [
      { q: 'What is the interest rate?', a: 'Nominal 7%, reduced to 4% if loan is repaid promptly within 1 year.' },
      { q: 'Are dairy and fish farmers eligible?', a: 'Yes, KCC is extended to dairy, poultry, and fisheries farmers with credit limits up to ₹2 lakh.' },
    ],
    aiExplanation:
      'Farmers get a special ATM debit card with credit up to ₹3 lakh at an ultra-low 4% interest rate to buy seeds, fertilizers, tractor fuel, and cattle feed.',
    tags: ['farmer', 'kcc', 'kisan credit card', 'loan', 'low interest', 'agriculture', 'dairy'],
    minAge: 18,
    maxAge: 75,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Farmer'],
    educations: ['Any', 'No Formal Education', 'School', 'Undergraduate', 'Postgraduate'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
  {
    id: 'pm-poshan-shakti',
    name: 'PM POSHAN (Pradhan Mantri Poshan Shakti Nirman)',
    category: 'Scholarship',
    ministry: 'Department of School Education and Literacy, Ministry of Education',
    shortDescription: 'Free nutritious hot cooked meals and health supplements for over 12 crore school students.',
    overview:
      'A national school meal programme covering all school children studying in Balvatika and Classes 1 to 8 in Government and Government-Aided schools to improve nutritional status and enhance school enrolment and retention.',
    benefits: [
      'Free hot cooked nutritious lunch on all school days with minimum 450–700 calories and 12–20g protein',
      'Fortified rice with iron, folic acid, and vitamin B12 to eliminate childhood anaemia',
      'Free biannual deworming tablets and IFA supplements',
      'Promotes social integration, gender equality, and classroom concentration',
    ],
    eligibility: [
      'All children studying in Pre-Primary (Balvatika) and Classes 1 to 8',
      'Enrolled in Government, Local Body, or Government-Aided schools across India',
      'No income or category restriction — universal for all students in covered schools',
    ],
    documents: ['School Admission Record / Student Registration on UDISE+'],
    applicationSteps: [
      'Enrol child in any Government or Government-aided primary/upper-primary school',
      'Benefit is provided automatically to every attending student daily without separate application',
    ],
    importantDates: [{ label: 'Active School Term', date: '2026-12-31' }],
    website: 'https://pmposhan.education.gov.in',
    applyUrl: 'https://pmposhan.education.gov.in',
    faqs: [
      { q: 'Do parents need to pay anything?', a: 'No, the meals and nutritional supplements are 100% free of cost.' },
      { q: 'Who monitors food safety?', a: 'School Management Committees (SMCs), mothers roaster, and FSSAI certified kitchens.' },
    ],
    aiExplanation:
      'All children in government schools receive free hot nutritious lunches every school day along with vitamins and iron supplements to boost health and learning.',
    tags: ['scholarship', 'nutrition', 'meal', 'school', 'children', 'education', 'health'],
    minAge: 5,
    maxAge: 15,
    gender: 'Any',
    states: [],
    categories: ['SC', 'ST', 'OBC', 'General', 'EWS'],
    occupations: ['Student'],
    educations: ['School'],
    deadlineISO: '2026-12-31',
    state: 'All India',
  },
];

export const schemes: Scheme[] = [...coreSchemes, ...extraSchemesPart1, ...extraSchemesPart2];

export const popularSearches = [
  'Scholarship',
  'PM Kisan',
  'Women Welfare',
  'Mudra Loan',
  'Ayushman Bharat',
  'Sukanya Samriddhi',
  'PM Vishwakarma',
  'Education Loan',
  'Senior Citizen',
  'PMAY Housing',
];

export function getSchemeById(id: string): Scheme | undefined {
  return schemes.find((s) => s.id === id);
}

export function searchSchemes(
  query: string,
  lang: Lang = 'en',
  dynamicSchemes?: Record<string, SchemeTranslation>,
  dynamicUi?: Record<string, string>
): Scheme[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  return schemes.filter((s) => {
    const loc = getLocalizedScheme(s, lang, dynamicSchemes);
    const catKey = `cat_${s.category.replace(/\s+/g, '_')}`;
    const localizedCategory = translations[lang]?.[catKey] || dynamicUi?.[catKey] || s.category;
    const haystack = (
      s.name + ' ' + s.category + ' ' + s.shortDescription + ' ' + s.tags.join(' ') + ' ' + s.ministry + ' ' +
      loc.name + ' ' + loc.shortDescription + ' ' + loc.ministry + ' ' + localizedCategory
    ).toLowerCase();
    if (haystack.includes(q)) return true;
    return words.length > 0 && words.every((w) => haystack.includes(w));
  });
}

export interface UserProfile {
  name?: string;
  email?: string;
  state?: string;
  district?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  annualIncomeLakh?: number;
  category?: 'SC' | 'ST' | 'OBC' | 'General' | 'EWS';
  occupation?: string;
  education?: string;
  disability?: boolean;
  minority?: boolean;
  course?: string;
  college?: string;
  familyStatus?: string;
  phone?: string;
  address?: string;
  pincode?: string;
  maritalStatus?: string;
  employmentType?: string;
}

export interface SchemeMatch {
  scheme: Scheme;
  eligibilityScore: number;
  matchedTags: string[];
}

export function recommendSchemes(profile: UserProfile): SchemeMatch[] {
  const userMarital = (profile.maritalStatus || profile.familyStatus || '').toLowerCase();
  const userState = (profile.state || '').trim().toLowerCase();

  const matches: SchemeMatch[] = schemes.map((scheme) => {
    let score = 40; // base
    const matched: string[] = [];

    if (scheme.minAge != null && profile.age != null) {
      if (profile.age >= scheme.minAge) {
        score += 12;
        matched.push('Age');
      } else {
        score -= 28;
      }
    }
    if (scheme.maxAge != null && profile.age != null) {
      if (profile.age <= scheme.maxAge) {
        score += 8;
        matched.push('Age range');
      } else {
        score -= 22;
      }
    }

    if (scheme.gender && scheme.gender !== 'Any' && profile.gender) {
      if (scheme.gender.toLowerCase() === profile.gender.toLowerCase()) {
        score += 16;
        matched.push('Gender');
      } else {
        score -= 35;
      }
    }

    if (scheme.maxIncomeLakh != null && profile.annualIncomeLakh != null) {
      if (profile.annualIncomeLakh <= scheme.maxIncomeLakh) {
        score += 18;
        matched.push('Income');
      } else {
        score -= 25;
      }
    }

    if (scheme.categories && scheme.categories.length && profile.category) {
      if (scheme.categories.includes(profile.category)) {
        score += 12;
        matched.push('Category');
      } else {
        score -= 18;
      }
    }

    if (scheme.occupations && scheme.occupations.length && profile.occupation) {
      if (scheme.occupations.some((o) => o.toLowerCase() === profile.occupation?.toLowerCase())) {
        score += 14;
        matched.push('Occupation');
      }
    }

    if (scheme.educations && scheme.educations.length && profile.education) {
      if (scheme.educations.some((e) => e.toLowerCase() === profile.education?.toLowerCase())) {
        score += 8;
        matched.push('Education');
      }
    }

    // Location / State matching
    if (scheme.states && scheme.states.length > 0 && userState) {
      const stateMatch = scheme.states.some((st) => st.toLowerCase() === userState);
      if (stateMatch) {
        score += 20;
        matched.push('State');
      } else {
        score -= 35;
      }
    }

    // Disability matching
    if (scheme.disabilityOnly) {
      if (profile.disability) {
        score += 25;
        matched.push('Disability');
      } else if (profile.disability === false) {
        score -= 35;
      }
    }

    // Minority matching
    if (scheme.minorityOnly) {
      if (profile.minority) {
        score += 22;
        matched.push('Minority');
      } else if (profile.minority === false) {
        score -= 30;
      }
    }

    // Marital / Family status matching (Widow, Single, Married, etc.)
    if (scheme.maritalStatuses && scheme.maritalStatuses.length > 0 && userMarital) {
      const mMatch = scheme.maritalStatuses.some((ms) => userMarital.includes(ms.toLowerCase()));
      if (mMatch) {
        score += 22;
        matched.push('Family status');
      } else {
        score -= 30;
      }
    }

    score = Math.max(8, Math.min(99, score));
    return { scheme, eligibilityScore: score, matchedTags: matched };
  });

  return matches.sort((a, b) => b.eligibilityScore - a.eligibilityScore);
}

export function daysUntil(iso: string): number {
  const target = new Date(iso).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}
