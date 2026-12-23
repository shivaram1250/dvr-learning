import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updatePassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Home,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  User,
  Search,
  Bell,
  Sun,
  Moon,
  Play,
  CheckCircle,
  Clock,
  Award,
  FileText,
  Download,
  Bookmark,
  Video,
  Radio,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Shield,
  Lock,
  Newspaper,
  TrendingUp,
  LogOut,
  Upload,
  X,
  AlertCircle,
  Flag,
  RotateCcw,
  CreditCard,
  Layers,
  ExternalLink,
  Maximize,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// ============================================================================
// 1. FIREBASE INITIALIZATION (OUTSIDE COMPONENT - STRICT ARCHITECTURE)
// ============================================================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'dvr-learning-prod';
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAaNwDiNf_NFqIzGsMK0FMBxY_ID2jVluk',
  authDomain: 'dvr-learning-df955.firebaseapp.com',
  projectId: 'dvr-learning-df955',
  storageBucket: 'dvr-learning-df955.firebasestorage.app',
  messagingSenderId: '395789339726',
  appId: '1:395789339726:web:1cef3845bf75e06a09871f',
};

let firebaseApp = null;
let auth = null;
let db = null;
let firebaseInitError = null;

try {
  const firebaseConfig =
    typeof __firebase_config !== 'undefined'
      ? JSON.parse(__firebase_config)
      : DEFAULT_FIREBASE_CONFIG;
  if (firebaseConfig && firebaseConfig.apiKey) {
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  } else {
    firebaseInitError = 'Firebase configuration not found in environment.';
  }
} catch (err) {
  firebaseInitError = err.message || 'Failed to initialize Firebase.';
}

// Helper to build strict Firestore collection paths
const pubCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
const pubDoc = (name, id) => doc(db, 'artifacts', appId, 'public', 'data', name, id);
const userCol = (uid, name) => collection(db, 'artifacts', appId, 'users', uid, name);
const userDoc = (uid, name, id) => doc(db, 'artifacts', appId, 'users', uid, name, id);

// ============================================================================
// 2. DVR LEARNING ORIGINAL SVG BRAND LOGO
// ============================================================================
const DvrLogo = ({ size = 40, showText = true, dark = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-sm"
    >
      <defs>
        <linearGradient id="dvrFlame" x1="60" y1="8" x2="60" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="dvrBookBlue" x1="20" y1="45" x2="100" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="dvrGold" x1="30" y1="70" x2="90" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
      <path
        d="M60 10C66 20 74 28 72 40C70 49 64 53 60 56C56 53 49 48 48 39C47 28 55 20 60 10Z"
        fill="url(#dvrFlame)"
      />
      <path d="M16 48L28 45V86L16 89V48Z" fill="#EA580C" />
      <path d="M104 48L92 45V86L104 89V48Z" fill="#EA580C" />
      <path d="M28 42C41 44 51 50 57 58V92C48 86 38 83 28 84V42Z" fill="url(#dvrBookBlue)" />
      <path d="M92 42C79 44 69 50 63 58V92C72 86 82 83 92 84V42Z" fill="url(#dvrBookBlue)" />
      <path d="M14 91L58 98L106 91L104 86L60 93L16 86L14 91Z" fill="#0EA5E9" />
      <path d="M60 51L69 66L63 86H57L51 66L60 51Z" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="60" cy="69" r="3.2" fill="#FFFFFF" />
      <path d="M60 72V85" stroke="#FFFFFF" strokeWidth="2" />
      <text
        x="60"
        y="108"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontWeight="900"
        fontSize="26"
        fill="url(#dvrGold)"
        stroke="#1E293B"
        strokeWidth="1.5"
        letterSpacing="2"
      >
        DVR
      </text>
    </svg>
    {showText && (
      <div className="leading-tight">
        <div className={'font-extrabold tracking-tight text-lg ' + (dark ? 'text-white' : 'text-blue-900')}>
          DVR <span className="text-blue-600 dark:text-blue-400">Learning</span>
        </div>
        <div className={'text-[10px] font-medium tracking-wide ' + (dark ? 'text-slate-400' : 'text-slate-500')}>
          Learning Made Easy
        </div>
      </div>
    )}
  </div>
);

// ============================================================================
// 3. INITIAL SEED DATA (11 CATEGORIES + LIVE CLASSES, TESTS, MATERIALS, CA)
// ============================================================================
const INITIAL_CATEGORIES = [
  { id: 'cat-lib-sci', name: 'Library Science', icon: '📚', order: 1 },
  { id: 'cat-ugc-net', name: 'UGC NET Preparation', icon: '🎓', order: 2 },
  { id: 'cat-kvs-nvs', name: 'KVS and NVS Preparation', icon: '🏫', order: 3 },
  { id: 'cat-railway', name: 'Railway Examinations', icon: '🚆', order: 4 },
  { id: 'cat-gs', name: 'General Studies', icon: '🌍', order: 5 },
  { id: 'cat-history', name: 'Indian History', icon: '🏛️', order: 6 },
  { id: 'cat-polity', name: 'Indian Polity', icon: '⚖️', order: 7 },
  { id: 'cat-geo', name: 'Geography', icon: '🗺️', order: 8 },
  { id: 'cat-scitech', name: 'Science and Technology', icon: '🔬', order: 9 },
  { id: 'cat-ca', name: 'Current Affairs', icon: '📰', order: 10 },
  { id: 'cat-comp', name: 'Competitive Examinations', icon: '🏆', order: 11 },
];

const LEGACY_DEMO_CLEANUP = {
  courses: ['course-lib-ugc', 'course-polity-gs', 'course-rrb-ntpc', 'course-kvs-nvs-pro'],
  subjects: ['sub-lib-1', 'sub-lib-2', 'sub-pol-1', 'sub-rrb-1'],
  modules: ['mod-lib-1', 'mod-lib-2', 'mod-pol-1', 'mod-rrb-1'],
  chapters: ['ch-lib-1', 'ch-lib-2', 'ch-pol-1', 'ch-rrb-1'],
  topics: ['top-lib-1', 'top-lib-2', 'top-pol-1', 'top-rrb-1'],
  lessons: ['les-lib-1', 'les-lib-2', 'les-lib-3', 'les-pol-1', 'les-rrb-1'],
};

const SEED_LIVE_CLASSES = [
  {
    id: 'live-1',
    courseId: 'course-lib-ugc',
    title: 'LIVE Marathon: UGC NET Library Science Top 100 PYQs',
    instructor: 'Dr. D. V. Rao',
    platform: 'YouTube Live',
    scheduledAt: 'Today, 07:00 PM IST',
    status: 'LIVE',
    joinUrl: 'https://www.youtube.com/live',
    recordingUrl: '',
  },
  {
    id: 'live-2',
    courseId: 'course-polity-gs',
    title: 'Constitutional Amendments 1st to 106th — Rapid Revision',
    instructor: 'Prof. Raghavendra Sharma',
    platform: 'Zoom',
    scheduledAt: 'Tomorrow, 06:00 PM IST',
    status: 'UPCOMING',
    joinUrl: 'https://zoom.us',
    recordingUrl: '',
  },
  {
    id: 'live-3',
    courseId: 'course-rrb-ntpc',
    title: 'RRB NTPC Reasoning: Syllogism & Seating Arrangement',
    instructor: 'Er. Sandeep Verma',
    platform: 'YouTube Live',
    scheduledAt: 'Yesterday, 08:00 PM IST',
    status: 'RECORDED',
    joinUrl: 'https://www.youtube.com',
    recordingUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  },
];

const SEED_TESTS = [
  {
    id: 'test-ugc-lib-1',
    title: 'UGC NET & KVS Library Science Mock Test #1',
    categoryId: 'cat-lib-sci',
    durationMinutes: 15,
    marksPerQuestion: 2,
    negativeMarking: 0.5,
    isFree: true,
    isDailyQuiz: false,
    description: 'Exam-level mock test covering Ranganathan Laws, DDC, AACR-2, and Library Automation.',
  },
  {
    id: 'test-daily-ca-1',
    title: 'Daily Current Affairs & General Studies Quiz',
    categoryId: 'cat-ca',
    durationMinutes: 10,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    isFree: true,
    isDailyQuiz: true,
    description: 'Quick 5-question daily drill covering National Affairs, Indian Polity, and Science & Tech.',
  },
];

const SEED_QUESTIONS = [
  {
    id: 'q-1',
    testId: 'test-ugc-lib-1',
    question: 'Who is known as the Father of Library Science in India?',
    options: ['Melvil Dewey', 'Dr. S. R. Ranganathan', 'Charles Ammi Cutter', 'B. S. Kesavan'],
    correctIndex: 1,
    explanation: 'Dr. Shiyali Ramamrita Ranganathan (1892-1972) is universally recognized as the Father of Library Science in India.',
  },
  {
    id: 'q-2',
    testId: 'test-ugc-lib-1',
    question: 'Colon Classification (CC) uses which type of classification scheme?',
    options: ['Purely Enumerative', 'Almost Enumerative', 'Freely Faceted (Analytico-Synthetic)', 'Broad System of Ordering'],
    correctIndex: 2,
    explanation: 'Colon Classification is a classic Analytico-Synthetic (Faceted) scheme based on PMEST fundamental categories.',
  },
  {
    id: 'q-3',
    testId: 'test-ugc-lib-1',
    question: 'In PMEST, what does the letter "M" stand for?',
    options: ['Management', 'Matter', 'Metadata', 'Manifestation'],
    correctIndex: 1,
    explanation: 'PMEST stands for Personality, Matter, Energy, Space, and Time.',
  },
  {
    id: 'q-4',
    testId: 'test-ugc-lib-1',
    question: 'INFLIBNET Centre is an autonomous Inter-University Centre of UGC located in:',
    options: ['New Delhi', 'Bengaluru', 'Gandhinagar, Gujarat', 'Hyderabad'],
    correctIndex: 2,
    explanation: 'INFLIBNET (Information and Library Network) Centre is headquartered at Gandhinagar, Gujarat.',
  },
  {
    id: 'q-5',
    testId: 'test-ugc-lib-1',
    question: 'Which standard is widely used for Machine-Readable Cataloguing?',
    options: ['ISO 9001', 'MARC 21', 'HTTP/3', 'ASCII'],
    correctIndex: 1,
    explanation: 'MARC 21 is the international standard format for encoding bibliographic data in library catalogues.',
  },
  {
    id: 'q-6',
    testId: 'test-daily-ca-1',
    question: 'Which Constitutional Amendment Act introduced the Goods and Services Tax (GST) in India?',
    options: ['99th Amendment', '100th Amendment', '101st Amendment', '103rd Amendment'],
    correctIndex: 2,
    explanation: 'The 101st Constitutional Amendment Act, 2016 paved the way for GST in India.',
  },
  {
    id: 'q-7',
    testId: 'test-daily-ca-1',
    question: 'Which Article of the Indian Constitution deals with the Uniform Civil Code (UCC)?',
    options: ['Article 40', 'Article 44', 'Article 48', 'Article 51'],
    correctIndex: 1,
    explanation: 'Article 44 under Directive Principles of State Policy (Part IV) directs the State to secure a Uniform Civil Code.',
  },
  {
    id: 'q-8',
    testId: 'test-daily-ca-1',
    question: 'ISRO solar mission positioned at the Sun-Earth L1 Lagrange point is named:',
    options: ['Gaganyaan', 'Aditya-L1', 'Chandrayaan-3', 'Shukrayaan'],
    correctIndex: 1,
    explanation: 'Aditya-L1 is India first space-based observatory dedicated to studying the Sun from the L1 point.',
  },
  {
    id: 'q-9',
    testId: 'test-daily-ca-1',
    question: 'Which river is known as the "Dakshin Ganga" (Ganga of the South)?',
    options: ['Krishna', 'Kaveri', 'Godavari', 'Mahanadi'],
    correctIndex: 2,
    explanation: 'The Godavari is India second-longest river and is widely known as Dakshin Ganga.',
  },
  {
    id: 'q-10',
    testId: 'test-daily-ca-1',
    question: 'The Finance Commission of India is constituted by the President under which Article?',
    options: ['Article 263', 'Article 280', 'Article 315', 'Article 324'],
    correctIndex: 1,
    explanation: 'Article 280 provides for a quasi-judicial Finance Commission every five years.',
  },
];

const SEED_MATERIALS = [
  {
    id: 'mat-1',
    title: 'UGC NET Library Science Complete Formula & Chronology Compendium',
    type: 'PDF Notes',
    categoryId: 'cat-lib-sci',
    pages: 64,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    summary: 'Covers Library Acts, Classification Editions, Cataloguing Codes, Information Systems (INIS, AGRIS, MEDLARS), and Bibliometrics laws (Lotka, Bradford, Zipf).',
  },
  {
    id: 'mat-2',
    title: 'KVS Librarian Previous Year Question Paper (Solved 2018-2024)',
    type: 'PYQ Paper',
    categoryId: 'cat-kvs-nvs',
    pages: 48,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    summary: 'Authentic solved previous year papers with detailed answer keys and exam trend analysis.',
  },
  {
    id: 'mat-3',
    title: 'Indian Polity Quick Revision E-Book (Articles, Schedules & Parts)',
    type: 'E-Book',
    categoryId: 'cat-polity',
    pages: 92,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    summary: 'High-yield tabular notes for UPSC, SSC, Railway, and State PSC aspirants.',
  },
  {
    id: 'mat-4',
    title: 'Monthly Current Affairs Digest — December 2026 PDF Compilation',
    type: 'Monthly PDF',
    categoryId: 'cat-ca',
    pages: 55,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    summary: 'Complete monthly compilation of National, International, Economy, Schemes, and One-Liner Current Affairs.',
  },
];

const SEED_CURRENT_AFFAIRS = [
  {
    id: 'ca-1',
    title: 'National Digital Library & One Nation One Subscription Expansion',
    category: 'Government Schemes',
    date: '23 Dec 2026',
    summary: 'Expansion of unified scholarly journal access across central and state universities, benefiting millions of researchers and competitive exam aspirants.',
    content:
      'Under the expanded One Nation One Subscription (ONOS) framework, over 6,000 government higher educational institutions and R&D centres now receive seamless digital access to top international STEM and Humanities journals. Key exam takeaways: Administered via INFLIBNET Centre (Gandhinagar), aligned with NEP 2020 goals for equitable knowledge access.',
    isMonthlyPdf: false,
  },
  {
    id: 'ca-2',
    title: 'ISRO Announces Next-Gen Reusable Launch Vehicle Milestones',
    category: 'Science & Tech',
    date: '22 Dec 2026',
    summary: 'Successful autonomous landing trials pave the way for cost-effective orbital satellite deployment.',
    content:
      'ISRO RLV-LEX series has demonstrated precision autonomous runway landings under challenging crosswind conditions. This milestone reduces per-kilogram payload launch costs and strengthens India commercial space footprint under NewSpace India Limited (NSIL).',
    isMonthlyPdf: false,
  },
  {
    id: 'ca-3',
    title: 'RBI Monetary Policy Review: Digital Payments & UPI Global Corridors',
    category: 'Economy',
    date: '21 Dec 2026',
    summary: 'NPCI expands real-time UPI cross-border settlement linkages to new partner nations.',
    content:
      'The Reserve Bank of India highlighted record monthly UPI transaction volumes and announced additional fast-payment linkages with ASEAN and Gulf partner nations, lowering remittance costs for the Indian diaspora.',
    isMonthlyPdf: false,
  },
];

const SEED_NOTIFICATIONS = [
  {
    id: 'not-1',
    title: 'LIVE Class Starting Soon!',
    message: 'Join Dr. D. V. Rao for the UGC NET Library Science Top 100 PYQs Marathon at 7:00 PM IST.',
    type: 'Live Class',
    createdAt: 'Today, 09:30 AM',
  },
  {
    id: 'not-2',
    title: 'New Mock Test Published',
    message: 'Daily Current Affairs & General Studies Quiz is now live. Attempt now to check your All-India Rank!',
    type: 'Exam Alert',
    createdAt: 'Today, 08:00 AM',
  },
  {
    id: 'not-3',
    title: 'Welcome to DVR Learning',
    message: 'Your platform is ready! Open the Admin Panel to publish your own courses, subjects, lessons, and mock tests.',
    type: 'Announcement',
    createdAt: 'Today',
  },
];

const SEED_COUPONS = [
  { id: 'coup-1', code: 'DVR20', discountPercent: 20, maxDiscount: 500, isActive: true },
  { id: 'coup-2', code: 'WELCOME10', discountPercent: 10, maxDiscount: 300, isActive: true },
];

// ============================================================================
// 4. ERROR BOUNDARY FOR STABILITY
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 border border-red-100 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Something went wrong</h2>
            <p className="text-sm text-slate-600 mb-4">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
            >
              Reload DVR Learning
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
function DvrLearningPlatform() {
  const [fbUser, setFbUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  const [profile, setProfile] = useState({
    name: 'Student Aspirant',
    email: '',
    mobile: '',
    qualification: 'B.Lib.I.Sc / Graduate',
    targetExam: 'UGC NET & KVS Librarian',
    role: 'student',
    isLoggedIn: false,
    studyMinutes: 145,
  });

  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('google'); // google | email | admin
  const [showPaymentModal, setShowPaymentModal] = useState(null);

  const [activeCourseId, setActiveCourseId] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeTestId, setActiveTestId] = useState(null);
  const [activeArticle, setActiveArticle] = useState(null);
  const [activeMaterial, setActiveMaterial] = useState(null);

  // Firestore Collections
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [modules, setModules] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [tests, setTests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [currentAffairs, setCurrentAffairs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [students, setStudents] = useState([]);

  // User-Private Collections
  const [enrollments, setEnrollments] = useState([]);
  const [lessonProgress, setLessonProgress] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [isSeeding, setIsSeeding] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ==========================================================================
  // EFFECT 1: FIREBASE AUTHENTICATION (GOOGLE SIGN-IN + EMAIL + GUEST FALLBACK)
  // ==========================================================================
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const initAuth = async () => {
      try {
        // Handle return from Google Sign-In redirect on mobile browsers
        const redirectRes = await getRedirectResult(auth).catch(() => null);
        if (redirectRes && redirectRes.user && db) {
          const u = redirectRes.user;
          await setDoc(
            userDoc(u.uid, 'profile', 'main'),
            {
              name: u.displayName || 'Student Aspirant',
              email: u.email || '',
              isLoggedIn: true,
            },
            { merge: true }
          );
          showToast('Signed in with Google as ' + (u.displayName || u.email) + '!');
        }

        if (!auth.currentUser) {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
          } else {
            await signInAnonymously(auth);
          }
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();

    const unsub = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setAuthReady(true);
      if (u && !u.isAnonymous) {
        setProfile((prev) => ({
          ...prev,
          name:
            prev.name && prev.name !== 'Student Aspirant'
              ? prev.name
              : u.displayName || (u.email ? u.email.split('@')[0] : 'Student Aspirant'),
          email: u.email || prev.email,
          isLoggedIn: true,
        }));
      }
    });
    return () => unsub();
  }, []);

  // ==========================================================================
  // SEED DEFAULT CATEGORIES & PLATFORM DEFAULTS
  // ==========================================================================
  const seedDemoDatabase = async (silent = false) => {
    if (!db || !fbUser) return;
    setIsSeeding(true);
    try {
      const writeBatchList = async (colName, items) => {
        await Promise.all(
          items.map((item) => {
            const { id, ...data } = item;
            return setDoc(pubDoc(colName, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
          })
        );
      };
      await Promise.all([
        writeBatchList('categories', INITIAL_CATEGORIES),
        writeBatchList('liveClasses', SEED_LIVE_CLASSES),
        writeBatchList('tests', SEED_TESTS),
        writeBatchList('questions', SEED_QUESTIONS),
        writeBatchList('studyMaterials', SEED_MATERIALS),
        writeBatchList('currentAffairs', SEED_CURRENT_AFFAIRS),
        writeBatchList('notifications', SEED_NOTIFICATIONS),
        writeBatchList('coupons', SEED_COUPONS),
      ]);
      if (!silent) showToast('Default categories, tests, and platform settings initialized!');
    } catch (err) {
      console.error('Seeding error:', err);
      if (!silent) showToast('Error initializing database: ' + err.message, 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  // ==========================================================================
  // EFFECT 2: REAL-TIME FIRESTORE LISTENERS
  // ==========================================================================
  useEffect(() => {
    if (!fbUser || !db) return;

    const cleanupLegacyDemoCourses = async () => {
      try {
        const deletes = [];
        Object.entries(LEGACY_DEMO_CLEANUP).forEach(([colName, ids]) => {
          ids.forEach((id) => deletes.push(deleteDoc(pubDoc(colName, id)).catch(() => {})));
        });
        deletes.push(deleteDoc(userDoc(fbUser.uid, 'enrollments', 'course-lib-ugc')).catch(() => {}));
        await Promise.all(deletes);
      } catch (err) {
        console.error('Demo cleanup error:', err);
      }
    };
    cleanupLegacyDemoCourses();

    const unsubs = [];
    let seededOnce = false;

    const subscribePublic = (colName, setter, checkAutoSeed = false) => {
      const u = onSnapshot(
        pubCol(colName),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setter(rows);
          if (checkAutoSeed && rows.length === 0 && !seededOnce) {
            seededOnce = true;
            seedDemoDatabase(true);
          }
        },
        (err) => console.error('Error listening to ' + colName + ':', err)
      );
      unsubs.push(u);
    };

    const subscribePrivate = (colName, setter) => {
      const u = onSnapshot(
        userCol(fbUser.uid, colName),
        (snap) => {
          setter(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => console.error('Error listening to user/' + colName + ':', err)
      );
      unsubs.push(u);
    };

    subscribePublic('categories', setCategories, true);
    subscribePublic('courses', setCourses);
    subscribePublic('subjects', setSubjects);
    subscribePublic('modules', setModules);
    subscribePublic('chapters', setChapters);
    subscribePublic('topics', setTopics);
    subscribePublic('lessons', setLessons);
    subscribePublic('liveClasses', setLiveClasses);
    subscribePublic('tests', setTests);
    subscribePublic('questions', setQuestions);
    subscribePublic('studyMaterials', setMaterials);
    subscribePublic('currentAffairs', setCurrentAffairs);
    subscribePublic('notifications', setNotifications);
    subscribePublic('coupons', setCoupons);
    subscribePublic('students', setStudents);

    subscribePrivate('enrollments', setEnrollments);
    subscribePrivate('progress', setLessonProgress);
    subscribePrivate('testResults', setTestResults);
    subscribePrivate('bookmarks', setBookmarks);
    subscribePrivate('payments', setPayments);
    subscribePrivate('reminders', setReminders);

    const profUnsub = onSnapshot(
      userDoc(fbUser.uid, 'profile', 'main'),
      (snap) => {
        if (snap.exists()) {
          setProfile((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Profile listener error:', err)
    );
    unsubs.push(profUnsub);

    return () => unsubs.forEach((fn) => fn());
  }, [fbUser]);

  // ==========================================================================
  // DERIVED METRICS & HELPERS
  // ==========================================================================
  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => (a.order || 99) - (b.order || 99)),
    [categories]
  );

  const activeCourses = useMemo(
    () => courses.filter((c) => c.isActive !== false),
    [courses]
  );

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.filter((e) => e.status === 'ACTIVE').map((e) => e.courseId)),
    [enrollments]
  );

  const completedLessonIds = useMemo(
    () => new Set(lessonProgress.filter((p) => p.completed).map((p) => p.lessonId || p.id)),
    [lessonProgress]
  );

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.materialId || b.id)),
    [bookmarks]
  );

  const reminderIds = useMemo(
    () => new Set(reminders.map((r) => r.liveClassId || r.id)),
    [reminders]
  );

  const getCourseCompletion = (courseId) => {
    const courseLessons = lessons.filter((l) => l.courseId === courseId && l.isPublished !== false);
    if (courseLessons.length === 0) return 0;
    const done = courseLessons.filter((l) => completedLessonIds.has(l.id)).length;
    return Math.round((done / courseLessons.length) * 100);
  };

  const avgAccuracy = useMemo(() => {
    if (testResults.length === 0) return 0;
    const sum = testResults.reduce((acc, r) => acc + (r.accuracy || 0), 0);
    return Math.round(sum / testResults.length);
  }, [testResults]);

  // ==========================================================================
  // STUDENT ACTIONS
  // ==========================================================================
  const saveProfile = async (updates, targetUid = null) => {
    const uid = targetUid || fbUser?.uid;
    if (!uid || !db) return;
    const next = { ...profile, ...updates };
    setProfile(next);
    try {
      await setDoc(userDoc(uid, 'profile', 'main'), next, { merge: true });
      // Sync registered student details to public admin directory
      if (next.isLoggedIn || next.email || next.mobile) {
        await setDoc(
          pubDoc('students', uid),
          {
            uid,
            name: next.name || 'Student Aspirant',
            email: next.email || '',
            mobile: next.mobile || '',
            qualification: next.qualification || '',
            targetExam: next.targetExam || '',
            role: next.role || 'student',
            status: next.status || 'ACTIVE',
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast('Failed to save profile: ' + err.message, 'error');
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setProfile({
        name: 'Student Aspirant',
        email: '',
        mobile: '',
        qualification: 'B.Lib.I.Sc / Graduate',
        targetExam: 'UGC NET & KVS Librarian',
        role: 'student',
        isLoggedIn: false,
        studyMinutes: 145,
      });
      await signInAnonymously(auth);
      setActiveTab('home');
      showToast('Signed out successfully.');
    } catch (err) {
      showToast('Sign out error: ' + err.message, 'error');
    }
  };

  const enrollFreeCourse = async (course) => {
    if (!fbUser || !db) return;
    if (course.price > 0) {
      setShowPaymentModal(course);
      return;
    }
    try {
      await setDoc(userDoc(fbUser.uid, 'enrollments', course.id), {
        courseId: course.id,
        enrolledAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + (course.validityDays || 365) * 86400000).toISOString(),
        status: 'ACTIVE',
        accessType: 'FREE',
      });
      showToast('Enrolled in "' + course.title + '"!');
      setActiveCourseId(course.id);
    } catch (err) {
      showToast('Enrollment failed: ' + err.message, 'error');
    }
  };

  const toggleBookmark = async (materialId) => {
    if (!fbUser || !db) return;
    try {
      if (bookmarkedIds.has(materialId)) {
        await deleteDoc(userDoc(fbUser.uid, 'bookmarks', materialId));
        showToast('Removed from bookmarks');
      } else {
        await setDoc(userDoc(fbUser.uid, 'bookmarks', materialId), {
          materialId,
          savedAt: new Date().toISOString(),
        });
        showToast('Bookmarked study material!');
      }
    } catch (err) {
      showToast('Bookmark error: ' + err.message, 'error');
    }
  };

  const toggleLiveReminder = async (liveClassId) => {
    if (!fbUser || !db) return;
    try {
      if (reminderIds.has(liveClassId)) {
        await deleteDoc(userDoc(fbUser.uid, 'reminders', liveClassId));
        showToast('Class reminder removed');
      } else {
        await setDoc(userDoc(fbUser.uid, 'reminders', liveClassId), {
          liveClassId,
          setAt: new Date().toISOString(),
        });
        showToast('Reminder set! We will notify you before class starts.');
      }
    } catch (err) {
      showToast('Reminder error: ' + err.message, 'error');
    }
  };

  const saveLessonProgress = async (lessonId, courseId, data) => {
    if (!fbUser || !db) return;
    try {
      await setDoc(
        userDoc(fbUser.uid, 'progress', lessonId),
        {
          lessonId,
          courseId,
          ...data,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Progress save error:', err);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <DvrLogo size={64} showText={true} />
        <div className="mt-6 flex items-center gap-2 text-blue-700 font-medium text-sm">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          Initializing DVR Learning Secure Session...
        </div>
      </div>
    );
  }

  if (firebaseInitError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-lg bg-white p-6 rounded-2xl shadow-md border border-slate-200">
          <DvrLogo size={48} />
          <h2 className="mt-4 text-lg font-bold text-red-600">Database Configuration Required</h2>
          <p className="mt-2 text-sm text-slate-600">{firebaseInitError}</p>
        </div>
      </div>
    );
  }

  if (activeTestId) {
    const testObj = tests.find((t) => t.id === activeTestId);
    const testQs = questions.filter((q) => q.testId === activeTestId);
    if (testObj) {
      return (
        <MockTestEngine
          test={testObj}
          questions={testQs}
          darkMode={darkMode}
          onClose={() => setActiveTestId(null)}
          onSaveResult={async (resultObj) => {
            if (!fbUser || !db) return;
            await addDoc(userCol(fbUser.uid, 'testResults'), {
              ...resultObj,
              testId: testObj.id,
              testTitle: testObj.title,
              submittedAt: new Date().toISOString(),
            });
            showToast('Exam submitted & analytics saved!');
          }}
        />
      );
    }
  }

  if (activeCourseId) {
    const courseObj = courses.find((c) => c.id === activeCourseId);
    if (courseObj) {
      return (
        <CoursePlayerWorkspace
          course={courseObj}
          isEnrolled={enrolledCourseIds.has(courseObj.id) || courseObj.price === 0}
          subjects={subjects.filter((s) => s.courseId === courseObj.id).sort((a, b) => (a.order || 0) - (b.order || 0))}
          modules={modules.filter((m) => m.courseId === courseObj.id).sort((a, b) => (a.order || 0) - (b.order || 0))}
          chapters={chapters.filter((c) => c.courseId === courseObj.id).sort((a, b) => (a.order || 0) - (b.order || 0))}
          topics={topics.filter((t) => t.courseId === courseObj.id).sort((a, b) => (a.order || 0) - (b.order || 0))}
          lessons={lessons.filter((l) => l.courseId === courseObj.id && l.isPublished !== false).sort((a, b) => (a.order || 0) - (b.order || 0))}
          activeLessonId={activeLessonId}
          setActiveLessonId={setActiveLessonId}
          lessonProgress={lessonProgress}
          completedLessonIds={completedLessonIds}
          onSaveProgress={saveLessonProgress}
          onRequestEnroll={() => enrollFreeCourse(courseObj)}
          onBack={() => {
            setActiveCourseId(null);
            setActiveLessonId(null);
          }}
          darkMode={darkMode}
          showToast={showToast}
        />
      );
    }
  }

  const filteredCourses = activeCourses.filter((c) => {
    const matchCat = selectedCategory === 'ALL' || c.categoryId === selectedCategory;
    const matchSearch =
      !searchQuery.trim() ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.instructor || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'learning', label: 'My Learning', icon: GraduationCap },
    { id: 'tests', label: 'Tests', icon: ClipboardCheck },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const desktopExtraNav = [
    { id: 'materials', label: 'Study Material', icon: FileText },
    { id: 'ca', label: 'Current Affairs', icon: Newspaper },
  ];

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors duration-200">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen shrink-0 z-30">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800">
            <DvrLogo size={42} showText={true} dark={darkMode} />
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Student Portal
            </div>
            {[...navItems, ...desktopExtraNav].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={
                    'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ' +
                    (active
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700')
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}

            <div className="pt-4 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Management
            </div>
            <button
              onClick={() => {
                if (profile.role === 'admin') {
                  setActiveTab('admin');
                } else {
                  setAuthMode('admin');
                  setShowAuthModal(true);
                }
              }}
              className={
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ' +
                (activeTab === 'admin'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-700')
              }
            >
              <Shield className="w-4 h-4 shrink-0" />
              Admin Panel
              {profile.role === 'admin' && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                  ON
                </span>
              )}
            </button>
          </nav>

          <div className="p-4 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-3.5 text-white">
              <div className="text-xs font-bold opacity-90">Target Exam</div>
              <div className="text-sm font-extrabold truncate mt-0.5">{profile.targetExam}</div>
              <div className="mt-2 flex items-center justify-between text-[11px] opacity-90">
                <span>{enrolledCourseIds.size} Courses</span>
                <span>{completedLessonIds.size} Lessons Done</span>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT WRAPPER */}
        <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
          {/* TOP HEADER BAR */}
          <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="lg:hidden">
                <DvrLogo size={34} showText={true} dark={darkMode} />
              </div>

              <div className="hidden sm:flex items-center flex-1 max-w-md bg-slate-100 dark:bg-slate-800 rounded-xl px-3.5 py-2 border border-transparent focus-within:border-blue-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeTab !== 'courses' && e.target.value.trim()) setActiveTab('courses');
                  }}
                  placeholder="Search courses, Library Science, Polity, Mock Tests..."
                  className="bg-transparent w-full text-sm outline-none placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (profile.role === 'admin') {
                      setActiveTab(activeTab === 'admin' ? 'home' : 'admin');
                    } else {
                      setAuthMode('admin');
                      setShowAuthModal(true);
                    }
                  }}
                  className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin
                </button>

                <button
                  onClick={() => setDarkMode(!darkMode)}
                  aria-label="Toggle Theme"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setShowNotifPanel(!showNotifPanel)}
                  aria-label="Notifications"
                  className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {Math.min(notifications.length, 9)}
                    </span>
                  )}
                </button>

                {!profile.isLoggedIn ? (
                  <button
                    onClick={() => {
                      setAuthMode('google');
                      setShowAuthModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
                  >
                    Login / Sign Up
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700"
                  >
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                      {(profile.name || 'S')[0].toUpperCase()}
                    </div>
                    <span className="hidden md:inline text-xs font-bold max-w-[110px] truncate">
                      {profile.name}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* MAIN VIEWPORT */}
          <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
            {/* TAB 1: HOME DASHBOARD */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-5 sm:p-7 shadow-xl shadow-blue-900/10">
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm mb-3">
                        <Award className="w-3.5 h-3.5 text-amber-300" />
                        Learning Made Easy, Knowledge Made Accessible
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Welcome back, {profile.name}!
                      </h1>
                      <p className="text-blue-100 text-sm mt-1 max-w-xl">
                        Target: <span className="font-semibold text-white">{profile.targetExam}</span> • Keep up your daily preparation streak with live classes, structured lessons, and mock tests.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          onClick={() => setActiveTab('courses')}
                          className="px-4 py-2.5 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all shadow-sm"
                        >
                          Explore Courses
                        </button>
                        <button
                          onClick={() => {
                            const daily = tests.find((t) => t.isDailyQuiz) || tests[0];
                            if (daily) setActiveTestId(daily.id);
                            else setActiveTab('tests');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-blue-800/60 hover:bg-blue-800 text-white border border-white/20 font-bold text-sm transition-all"
                        >
                          Take Daily Practice Quiz
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 shrink-0">
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                        <div className="text-xs text-blue-100">Enrolled Courses</div>
                        <div className="text-2xl font-extrabold mt-0.5">{enrolledCourseIds.size}</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                        <div className="text-xs text-blue-100">Lessons Completed</div>
                        <div className="text-2xl font-extrabold mt-0.5">{completedLessonIds.size}</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                        <div className="text-xs text-blue-100">Tests Taken</div>
                        <div className="text-2xl font-extrabold mt-0.5">{testResults.length}</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                        <div className="text-xs text-blue-100">Avg. Accuracy</div>
                        <div className="text-2xl font-extrabold mt-0.5">{avgAccuracy}%</div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Quick Mobile Action Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => setActiveTab('materials')}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all text-left shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Study Material</div>
                      <div className="text-[11px] text-slate-500">{materials.length} PDFs & PYQs</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('ca')}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all text-left shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Newspaper className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Current Affairs</div>
                      <div className="text-[11px] text-slate-500">Daily Digest & Quiz</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('tests')}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all text-left shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Mock Tests</div>
                      <div className="text-[11px] text-slate-500">{tests.length} Live Exams</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('learning')}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all text-left shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">My Courses</div>
                      <div className="text-[11px] text-slate-500">Continue Learning</div>
                    </div>
                  </button>
                </div>

                {/* Course Categories Strip */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-extrabold">Exam Categories</h2>
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
                    {sortedCategories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          setActiveTab('courses');
                        }}
                        className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 whitespace-nowrap text-xs font-bold shadow-sm transition-all shrink-0"
                      >
                        <span>{cat.icon || '📘'}</span>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Continue Learning Section */}
                {enrolledCourseIds.size > 0 && (
                  <section>
                    <h2 className="text-lg font-extrabold mb-3">Continue Learning</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeCourses
                        .filter((c) => enrolledCourseIds.has(c.id))
                        .map((course) => {
                          const pct = getCourseCompletion(course.id);
                          return (
                            <div
                              key={course.id}
                              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
                            >
                              <div className="flex items-start gap-3.5">
                                <div
                                  className={
                                    'w-14 h-14 rounded-2xl bg-gradient-to-br ' +
                                    (course.bannerGradient || 'from-blue-600 to-indigo-700') +
                                    ' text-white flex items-center justify-center shrink-0 shadow-md'
                                  }
                                >
                                  <Play className="w-6 h-6 fill-current" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                    {categories.find((cat) => cat.id === course.categoryId)?.name || 'Course'}
                                  </div>
                                  <h3 className="font-bold text-sm sm:text-base line-clamp-2 mt-0.5">
                                    {course.title}
                                  </h3>
                                  <div className="text-xs text-slate-500 mt-1">By {course.instructor}</div>
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                                  <span className="text-slate-500">Course Progress</span>
                                  <span className="text-blue-600 font-bold">{pct}%</span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                                    style={{ width: pct + '%' }}
                                  />
                                </div>
                                <button
                                  onClick={() => setActiveCourseId(course.id)}
                                  className="mt-3 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                                >
                                  Resume Lessons
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </section>
                )}

                {/* Live & Upcoming Classes */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-extrabold flex items-center gap-2">
                      <Radio className="w-5 h-5 text-red-500 animate-pulse" />
                      Live & Upcoming Classes
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {liveClasses.map((lc) => {
                      const isReminded = reminderIds.has(lc.id);
                      return (
                        <div
                          key={lc.id}
                          className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span
                                className={
                                  'text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ' +
                                  (lc.status === 'LIVE'
                                    ? 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400'
                                    : lc.status === 'UPCOMING'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')
                                }
                              >
                                {lc.status}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500">{lc.platform}</span>
                            </div>
                            <h3 className="font-bold text-sm leading-snug">{lc.title}</h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {lc.instructor} • {lc.scheduledAt}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {lc.status === 'LIVE' ? (
                              <a
                                href={lc.joinUrl || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                              >
                                <Video className="w-3.5 h-3.5" /> Join Live
                              </a>
                            ) : lc.status === 'UPCOMING' ? (
                              <button
                                onClick={() => toggleLiveReminder(lc.id)}
                                className={
                                  'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ' +
                                  (isReminded
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-300')
                                }
                              >
                                <Bell className="w-3.5 h-3.5" />
                                {isReminded ? 'Reminder Set' : 'Notify Me'}
                              </button>
                            ) : (
                              <a
                                href={lc.recordingUrl || lc.joinUrl || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5"
                              >
                                <Play className="w-3.5 h-3.5" /> Watch Recording
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Courses Section */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-extrabold">Courses</h2>
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Explore Catalog
                    </button>
                  </div>
                  {activeCourses.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-700">
                      <BookOpen className="w-10 h-10 text-blue-400 mx-auto mb-2" />
                      <h3 className="font-extrabold text-sm">No Courses Added Yet</h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                        Your DVR Learning catalog is clean and ready. Open the Administrator Panel to publish your own courses.
                      </p>
                      <button
                        onClick={() => {
                          if (profile.role === 'admin') setActiveTab('admin');
                          else {
                            setAuthMode('admin');
                            setShowAuthModal(true);
                          }
                        }}
                        className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                      >
                        + Add Your First Course
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {activeCourses.slice(0, 4).map((course) => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          categoryName={categories.find((c) => c.id === course.categoryId)?.name}
                          isEnrolled={enrolledCourseIds.has(course.id)}
                          onOpen={() => setActiveCourseId(course.id)}
                          onEnroll={() => enrollFreeCourse(course)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Daily Current Affairs & Latest Notifications Split */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-extrabold flex items-center gap-2">
                        <Newspaper className="w-5 h-5 text-blue-600" />
                        Daily Current Affairs
                      </h2>
                      <button
                        onClick={() => setActiveTab('ca')}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Read All
                      </button>
                    </div>
                    <div className="space-y-3">
                      {currentAffairs.slice(0, 3).map((ca) => (
                        <div
                          key={ca.id}
                          onClick={() => setActiveArticle(ca)}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors border border-transparent hover:border-blue-200"
                        >
                          <div className="flex items-center gap-2 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                            <span>{ca.category}</span>
                            <span>•</span>
                            <span className="text-slate-400">{ca.date}</span>
                          </div>
                          <h3 className="font-bold text-sm mt-1">{ca.title}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {ca.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h2 className="text-base font-extrabold flex items-center gap-2 mb-4">
                      <Bell className="w-5 h-5 text-amber-500" />
                      Latest Notifications
                    </h2>
                    <div className="space-y-3">
                      {notifications.slice(0, 4).map((n) => (
                        <div
                          key={n.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-blue-600 dark:text-blue-400">
                            <span>{n.type}</span>
                            <span className="text-slate-400">{n.createdAt}</span>
                          </div>
                          <div className="font-bold text-xs mt-1">{n.title}</div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COURSES CATALOG */}
            {activeTab === 'courses' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-extrabold">All Courses</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Structured preparation across {sortedCategories.length} competitive examination categories
                    </p>
                  </div>
                  <div className="sm:hidden flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2">
                    <Search className="w-4 h-4 text-slate-400 mr-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses..."
                      className="bg-transparent text-sm w-full outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2">
                  <button
                    onClick={() => setSelectedCategory('ALL')}
                    className={
                      'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ' +
                      (selectedCategory === 'ALL'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')
                    }
                  >
                    All Categories ({activeCourses.length})
                  </button>
                  {sortedCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={
                        'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ' +
                        (selectedCategory === cat.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')
                      }
                    >
                      {cat.icon} {cat.name}
                    </button>
                  ))}
                </div>

                {filteredCourses.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-600 dark:text-slate-300">No courses match this filter yet.</p>
                    <button
                      onClick={() => {
                        setSelectedCategory('ALL');
                        setSearchQuery('');
                      }}
                      className="mt-3 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        categoryName={categories.find((c) => c.id === course.categoryId)?.name}
                        isEnrolled={enrolledCourseIds.has(course.id)}
                        onOpen={() => setActiveCourseId(course.id)}
                        onEnroll={() => enrollFreeCourse(course)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MY LEARNING */}
            {activeTab === 'learning' && (
              <div className="space-y-5">
                <h1 className="text-2xl font-extrabold">My Learning</h1>
                {enrolledCourseIds.size === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800">
                    <GraduationCap className="w-12 h-12 text-blue-300 mx-auto mb-3" />
                    <h3 className="font-bold text-lg">No Enrolled Courses Yet</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Enroll in our free courses or paid selection batches to start learning.
                    </p>
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                    >
                      Browse Courses
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {activeCourses
                      .filter((c) => enrolledCourseIds.has(c.id))
                      .map((course) => {
                        const pct = getCourseCompletion(course.id);
                        const courseLessons = lessons.filter((l) => l.courseId === course.id);
                        const doneCount = courseLessons.filter((l) => completedLessonIds.has(l.id)).length;
                        return (
                          <div
                            key={course.id}
                            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                  {categories.find((c) => c.id === course.categoryId)?.name}
                                </span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                  Active
                                </span>
                              </div>
                              <h3 className="font-extrabold text-base mt-1.5">{course.title}</h3>
                              <p className="text-xs text-slate-500 mt-1">
                                {doneCount} of {courseLessons.length} lessons completed • Valid for {course.validityDays} days
                              </p>
                            </div>
                            <div>
                              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-3">
                                <div className="h-full bg-blue-600 rounded-full" style={{ width: pct + '%' }} />
                              </div>
                              <button
                                onClick={() => setActiveCourseId(course.id)}
                                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2"
                              >
                                <Play className="w-4 h-4 fill-current" /> Open Classroom
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: ONLINE EXAMS & MOCK TESTS */}
            {activeTab === 'tests' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-extrabold">Online Exams & Mock Tests</h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real CBT exam interface with timer, question palette, negative marking, and rank analytics
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tests.map((test) => {
                    const qCount = questions.filter((q) => q.testId === test.id).length;
                    const bestResult = testResults
                      .filter((r) => r.testId === test.id)
                      .sort((a, b) => b.score - a.score)[0];
                    return (
                      <div
                        key={test.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                              {test.isDailyQuiz ? 'Daily Practice Quiz' : 'Full Mock Test'}
                            </span>
                            <span className="text-xs font-bold text-emerald-600">
                              {test.isFree ? 'FREE' : 'PRO'}
                            </span>
                          </div>
                          <h3 className="font-extrabold text-base mt-2">{test.title}</h3>
                          <p className="text-xs text-slate-500 mt-1">{test.description}</p>

                          <div className="grid grid-cols-3 gap-2 mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                            <div>
                              <div className="text-xs font-extrabold">{qCount}</div>
                              <div className="text-[10px] text-slate-500">Questions</div>
                            </div>
                            <div>
                              <div className="text-xs font-extrabold">{test.durationMinutes} min</div>
                              <div className="text-[10px] text-slate-500">Duration</div>
                            </div>
                            <div>
                              <div className="text-xs font-extrabold">
                                +{test.marksPerQuestion} / -{test.negativeMarking}
                              </div>
                              <div className="text-[10px] text-slate-500">Marking</div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          {bestResult && (
                            <div className="text-xs font-semibold text-emerald-600">
                              Best: {bestResult.score}/{bestResult.maxScore} ({bestResult.accuracy}%)
                            </div>
                          )}
                          <button
                            onClick={() => {
                              if (qCount === 0) {
                                showToast('No questions added to this test yet.', 'error');
                                return;
                              }
                              setActiveTestId(test.id);
                            }}
                            className="ml-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                          >
                            {bestResult ? 'Re-Attempt Test' : 'Start Exam'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {testResults.length > 0 && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h2 className="text-base font-extrabold mb-3">Recent Test Performance</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                            <th className="py-2 pr-3">Exam Title</th>
                            <th className="py-2 px-3">Score</th>
                            <th className="py-2 px-3">Accuracy</th>
                            <th className="py-2 px-3">Percentile</th>
                            <th className="py-2 pl-3">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...testResults]
                            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
                            .map((r) => (
                              <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/60">
                                <td className="py-2.5 pr-3 font-bold">{r.testTitle}</td>
                                <td className="py-2.5 px-3 font-extrabold text-blue-600">
                                  {r.score} / {r.maxScore}
                                </td>
                                <td className="py-2.5 px-3">{r.accuracy}%</td>
                                <td className="py-2.5 px-3">{r.percentile}%ile</td>
                                <td className="py-2.5 pl-3 text-slate-500">
                                  {new Date(r.submittedAt).toLocaleDateString()}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: STUDY MATERIAL */}
            {activeTab === 'materials' && (
              <StudyMaterialsView
                materials={materials}
                categories={sortedCategories}
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={toggleBookmark}
                onOpenMaterial={setActiveMaterial}
              />
            )}

            {/* TAB 6: DAILY CURRENT AFFAIRS */}
            {activeTab === 'ca' && (
              <CurrentAffairsView
                articles={currentAffairs}
                onOpenArticle={setActiveArticle}
                onLaunchQuiz={() => {
                  const daily = tests.find((t) => t.isDailyQuiz) || tests[0];
                  if (daily) setActiveTestId(daily.id);
                }}
              />
            )}

            {/* TAB 7: STUDENT PROFILE & PROGRESS ANALYTICS */}
            {activeTab === 'profile' && (
              <StudentProfileAnalytics
                profile={profile}
                onSaveProfile={saveProfile}
                onSignOut={handleSignOut}
                onOpenLogin={() => {
                  setAuthMode('google');
                  setShowAuthModal(true);
                }}
                enrolledCount={enrolledCourseIds.size}
                completedCount={completedLessonIds.size}
                totalLessonsCount={lessons.length}
                testResults={testResults}
                avgAccuracy={avgAccuracy}
                payments={payments}
                courses={courses}
                onOpenAdmin={() => {
                  if (profile.role === 'admin') setActiveTab('admin');
                  else {
                    setAuthMode('admin');
                    setShowAuthModal(true);
                  }
                }}
              />
            )}

            {/* TAB 8: ADMINISTRATOR PANEL */}
            {activeTab === 'admin' && (
              <AdminPanel
                categories={sortedCategories}
                courses={courses}
                subjects={subjects}
                modules={modules}
                chapters={chapters}
                topics={topics}
                lessons={lessons}
                liveClasses={liveClasses}
                tests={tests}
                questions={questions}
                materials={materials}
                currentAffairs={currentAffairs}
                notifications={notifications}
                coupons={coupons}
                payments={payments}
                students={students}
                onSeedDemo={() => seedDemoDatabase(false)}
                isSeeding={isSeeding}
                showToast={showToast}
              />
            )}
          </main>
        </div>

        {/* ANDROID-FIRST MOBILE BOTTOM NAVIGATION */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={
                  'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ' +
                  (active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400')
                }
              >
                <Icon className={'w-5 h-5 ' + (active ? 'scale-110' : '')} />
                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* NOTIFICATION DRAWER */}
        {showNotifPanel && (
          <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={() => setShowNotifPanel(false)}>
            <div
              className="w-full max-w-sm bg-white dark:bg-slate-900 h-full p-5 shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-extrabold text-base">Notifications</h3>
                <button onClick={() => setShowNotifPanel(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between text-[10px] font-bold text-blue-600 dark:text-blue-400">
                      <span>{n.type}</span>
                      <span className="text-slate-400">{n.createdAt}</span>
                    </div>
                    <div className="font-bold text-sm mt-1">{n.title}</div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AUTH & ADMIN LOGIN MODAL (1-TAP GOOGLE SIGN-IN + EMAIL + ADMIN) */}
        {showAuthModal && (
          <AuthModal
            mode={authMode}
            setMode={setAuthMode}
            profile={profile}
            onClose={() => setShowAuthModal(false)}
            onCompleteStudentAuth={async (data, newUid) => {
              await saveProfile({ ...data, isLoggedIn: true }, newUid);
              setShowAuthModal(false);
            }}
            onGrantAdmin={async () => {
              await saveProfile({ role: 'admin', isLoggedIn: true });
              setShowAuthModal(false);
              setActiveTab('admin');
              showToast('Administrator access granted!');
            }}
            showToast={showToast}
          />
        )}

        {/* RAZORPAY CHECKOUT MODAL */}
        {showPaymentModal && (
          <RazorpayCheckoutModal
            course={showPaymentModal}
            coupons={coupons}
            onClose={() => setShowPaymentModal(null)}
            onCreatePaymentIntent={async (intentData) => {
              if (!fbUser || !db) return;
              await addDoc(userCol(fbUser.uid, 'payments'), {
                ...intentData,
                createdAt: new Date().toISOString(),
              });
              showToast('Payment order intent recorded (Pending Razorpay Gateway Verification).');
            }}
          />
        )}

        {/* CURRENT AFFAIRS READER MODAL */}
        {activeArticle && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setActiveArticle(null)}>
            <div
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                  {activeArticle.category} • {activeArticle.date}
                </span>
                <button onClick={() => setActiveArticle(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-xl font-extrabold">{activeArticle.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed whitespace-pre-line">
                {activeArticle.content || activeArticle.summary}
              </p>
            </div>
          </div>
        )}

        {/* STUDY MATERIAL READER MODAL */}
        {activeMaterial && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setActiveMaterial(null)}>
            <div
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
                  {activeMaterial.type} • {activeMaterial.pages || 20} Pages
                </span>
                <button onClick={() => setActiveMaterial(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-lg font-extrabold">{activeMaterial.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                {activeMaterial.summary}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={activeMaterial.fileUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Open / Download PDF
                </a>
                <button
                  onClick={() => toggleBookmark(activeMaterial.id)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-2"
                >
                  <Bookmark className="w-4 h-4" />
                  {bookmarkedIds.has(activeMaterial.id) ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TOAST NOTIFICATION */}
        {toast && (
          <div className="fixed bottom-20 lg:bottom-6 right-4 z-50 animate-bounce">
            <div
              className={
                'px-4 py-3 rounded-xl shadow-xl text-xs font-bold text-white flex items-center gap-2 max-w-sm ' +
                (toast.type === 'error' ? 'bg-red-600' : 'bg-slate-900 dark:bg-blue-600')
              }
            >
              {toast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 6. COURSE CARD COMPONENT
// ============================================================================
function CourseCard({ course, categoryName, isEnrolled, onOpen, onEnroll }) {
  const isFree = !course.price || Number(course.price) === 0;
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
      <div
        className={
          'h-28 bg-gradient-to-br ' +
          (course.bannerGradient || 'from-blue-600 to-indigo-700') +
          ' p-4 text-white flex flex-col justify-between'
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-2.5 py-0.5 rounded-full truncate">
            {categoryName || 'Competitive Exam'}
          </span>
          <span className="text-[10px] font-extrabold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full">
            ★ {course.rating || 4.8}
          </span>
        </div>
        <div className="text-xs font-semibold opacity-90">{course.language || 'Bilingual'} • {course.level || 'All Levels'}</div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-sm leading-snug line-clamp-2">{course.title}</h3>
          <p className="text-xs text-slate-500 mt-1">By {course.instructor || 'DVR Faculty'}</p>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div>
            {isFree ? (
              <div className="text-base font-extrabold text-emerald-600">FREE</div>
            ) : (
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-extrabold text-blue-700 dark:text-blue-400">₹{course.price}</span>
                {course.originalPrice && (
                  <span className="text-[11px] line-through text-slate-400">₹{course.originalPrice}</span>
                )}
              </div>
            )}
          </div>

          {isEnrolled ? (
            <button
              onClick={onOpen}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Open Course
            </button>
          ) : (
            <div className="flex gap-1.5">
              <button
                onClick={onOpen}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold"
              >
                Preview
              </button>
              <button
                onClick={onEnroll}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                {isFree ? 'Enroll Free' : 'Buy Now'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. COURSE WORKSPACE & VIDEO LEARNING SYSTEM (6-LEVEL HIERARCHY)
// ============================================================================
function CoursePlayerWorkspace({
  course,
  isEnrolled,
  subjects,
  modules,
  chapters,
  topics,
  lessons,
  activeLessonId,
  setActiveLessonId,
  lessonProgress,
  completedLessonIds,
  onSaveProgress,
  onRequestEnroll,
  onBack,
  darkMode,
  showToast,
}) {
  const videoRef = useRef(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [quality, setQuality] = useState('720p HD');
  const [lessonTab, setLessonTab] = useState('notes');
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const currentLesson = useMemo(() => {
    if (activeLessonId) return lessons.find((l) => l.id === activeLessonId) || lessons[0];
    return lessons[0] || null;
  }, [activeLessonId, lessons]);

  const currentIndex = lessons.findIndex((l) => l.id === currentLesson?.id);
  const canWatch = isEnrolled || currentLesson?.isFreePreview;

  useEffect(() => {
    if (!currentLesson || !videoRef.current) return;
    const prog = lessonProgress.find((p) => (p.lessonId || p.id) === currentLesson.id);
    if (prog?.lastPosition && prog.lastPosition > 2) {
      videoRef.current.currentTime = prog.lastPosition;
    }
    videoRef.current.playbackRate = playbackSpeed;
  }, [currentLesson?.id]);

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
  };

  const handleSaveTimestamp = () => {
    if (!videoRef.current || !currentLesson) return;
    onSaveProgress(currentLesson.id, course.id, {
      lastPosition: Math.floor(videoRef.current.currentTime),
    });
  };

  const toggleComplete = () => {
    if (!currentLesson) return;
    const isDone = completedLessonIds.has(currentLesson.id);
    onSaveProgress(currentLesson.id, course.id, { completed: !isDone });
    showToast(!isDone ? 'Lesson marked as completed!' : 'Lesson marked as incomplete.');
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-200"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">DVR Classroom</div>
              <h1 className="font-extrabold text-sm sm:text-base truncate">{course.title}</h1>
            </div>
          </div>

          {!isEnrolled && (
            <button
              onClick={onRequestEnroll}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0"
            >
              {course.price > 0 ? 'Unlock Course (₹' + course.price + ')' : 'Enroll Free'}
            </button>
          )}
        </header>

        <div className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {currentLesson ? (
              <>
                <div className="bg-slate-950 rounded-2xl overflow-hidden shadow-xl border border-slate-800 relative">
                  {canWatch ? (
                    <video
                      ref={videoRef}
                      key={currentLesson.id}
                      src={currentLesson.videoUrl}
                      controls
                      onPause={handleSaveTimestamp}
                      onEnded={() => onSaveProgress(currentLesson.id, course.id, { completed: true, lastPosition: 0 })}
                      className="w-full aspect-video bg-black"
                    />
                  ) : (
                    <div className="w-full aspect-video flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-slate-900 to-blue-950">
                      <Lock className="w-12 h-12 text-amber-400 mb-3" />
                      <h3 className="text-lg font-extrabold">Protected Paid Course Video</h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-md">
                        Enroll in this course to unlock HD recorded lectures, PDF notes, and live doubt sessions.
                      </p>
                      <button
                        onClick={onRequestEnroll}
                        className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                      >
                        Purchase Course (₹{course.price})
                      </button>
                    </div>
                  )}

                  {canWatch && (
                    <div className="bg-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 border-t border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 font-semibold">Speed:</span>
                        {[0.5, 1, 1.25, 1.5, 2].map((sp) => (
                          <button
                            key={sp}
                            onClick={() => handleSpeedChange(sp)}
                            className={
                              'px-2 py-0.5 rounded font-bold ' +
                              (playbackSpeed === sp ? 'bg-blue-600 text-white' : 'bg-slate-800 hover:bg-slate-700')
                            }
                          >
                            {sp}x
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={quality}
                          onChange={(e) => setQuality(e.target.value)}
                          className="bg-slate-800 text-xs font-bold px-2 py-1 rounded outline-none"
                        >
                          <option>Auto</option>
                          <option>1080p HD</option>
                          <option>720p HD</option>
                          <option>480p SD</option>
                          <option>360p Data Saver</option>
                        </select>
                        <button
                          onClick={() => videoRef.current?.requestFullscreen?.()}
                          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700"
                          title="Fullscreen"
                        >
                          <Maximize className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-base">{currentLesson.title}</h2>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" /> {currentLesson.durationMinutes || 30} mins
                      {currentLesson.liveClassLink && (
                        <a
                          href={currentLesson.liveClassLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-red-600 font-bold hover:underline ml-2"
                        >
                          • Live Link Available
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      disabled={currentIndex <= 0}
                      onClick={() => setActiveLessonId(lessons[currentIndex - 1]?.id)}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold"
                    >
                      Previous
                    </button>
                    <button
                      onClick={toggleComplete}
                      className={
                        'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ' +
                        (completedLessonIds.has(currentLesson.id)
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800')
                      }
                    >
                      <CheckCircle className="w-4 h-4" />
                      {completedLessonIds.has(currentLesson.id) ? 'Completed' : 'Mark Complete'}
                    </button>
                    <button
                      disabled={currentIndex >= lessons.length - 1}
                      onClick={() => setActiveLessonId(lessons[currentIndex + 1]?.id)}
                      className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold"
                    >
                      Next Lesson
                    </button>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
                    {[
                      { id: 'notes', label: 'Study Material' },
                      { id: 'practice', label: 'Practice Qs (' + (currentLesson.practiceQuestions || []).length + ')' },
                      { id: 'pyq', label: 'PYQ Analysis' },
                      { id: 'attachments', label: 'PDF & Downloads' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setLessonTab(t.id)}
                        className={
                          'px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ' +
                          (lessonTab === t.id
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700')
                        }
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-5">
                    {lessonTab === 'notes' && (
                      <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {currentLesson.studyMaterial || 'No text study notes attached to this lesson yet.'}
                      </div>
                    )}

                    {lessonTab === 'practice' && (
                      <div className="space-y-4">
                        {(currentLesson.practiceQuestions || []).length === 0 ? (
                          <p className="text-xs text-slate-500">No inline practice questions added for this lesson yet.</p>
                        ) : (
                          currentLesson.practiceQuestions.map((pq, idx) => {
                            const chosen = selectedAnswers[currentLesson.id + '-' + idx];
                            return (
                              <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                <div className="font-bold text-sm mb-2.5">
                                  Q{idx + 1}. {pq.q}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {pq.options.map((opt, oi) => {
                                    const isChosen = chosen === oi;
                                    const isCorrect = pq.ans === oi;
                                    let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                                    if (chosen !== undefined) {
                                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200';
                                      else if (isChosen) cls = 'bg-red-50 border-red-500 text-red-800 dark:bg-red-950 dark:text-red-200';
                                    }
                                    return (
                                      <button
                                        key={oi}
                                        onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentLesson.id + '-' + idx]: oi })}
                                        className={'text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-all ' + cls}
                                      >
                                        {String.fromCharCode(65 + oi)}. {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                                {chosen !== undefined && pq.exp && (
                                  <div className="mt-2.5 text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 p-2.5 rounded-lg">
                                    <strong>Explanation:</strong> {pq.exp}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {lessonTab === 'pyq' && (
                      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-sm">
                        <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">Previous-Year Question Focus</div>
                        <p className="text-slate-700 dark:text-slate-300">
                          {currentLesson.pyqText || 'No PYQ notes linked to this lesson.'}
                        </p>
                      </div>
                    )}

                    {lessonTab === 'attachments' && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <div className="flex items-center gap-3">
                          <FileText className="w-8 h-8 text-blue-600" />
                          <div>
                            <div className="font-bold text-sm">
                              {currentLesson.attachmentName || 'Lesson_PDF_Notes.pdf'}
                            </div>
                            <div className="text-xs text-slate-500">Downloadable Revision PDF</div>
                          </div>
                        </div>
                        {canWatch ? (
                          <a
                            href={currentLesson.pdfUrl || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 w-fit"
                          >
                            <Download className="w-3.5 h-3.5" /> Download PDF
                          </a>
                        ) : (
                          <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5" /> Enroll to Download
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800">
                <p className="font-bold">No lessons published in this course yet.</p>
                <p className="text-xs text-slate-500 mt-1">Administrators can add Subjects, Modules, Chapters, Topics & Lessons via the Admin Panel.</p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 h-fit lg:sticky lg:top-20 max-h-[82vh] overflow-y-auto">
            <h3 className="font-extrabold text-sm mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Course Curriculum (6-Level Tree)
            </h3>

            {subjects.length === 0 ? (
              <p className="text-xs text-slate-500">Curriculum structure is empty.</p>
            ) : (
              <div className="space-y-3">
                {subjects.map((sub) => (
                  <div key={sub.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                      Subject: {sub.title}
                    </div>
                    {modules
                      .filter((m) => m.subjectId === sub.id)
                      .map((mod) => (
                        <div key={mod.id} className="mt-2 pl-2 border-l-2 border-blue-200 dark:border-blue-900">
                          <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{mod.title}</div>
                          {chapters
                            .filter((ch) => ch.moduleId === mod.id)
                            .map((ch) => (
                              <div key={ch.id} className="mt-1.5 pl-2">
                                <div className="text-[11px] font-bold text-slate-500">{ch.title}</div>
                                {topics
                                  .filter((tp) => tp.chapterId === ch.id)
                                  .map((tp) => (
                                    <div key={tp.id} className="mt-1.5">
                                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                                        {tp.title}
                                      </div>
                                      <div className="space-y-1">
                                        {lessons
                                          .filter((l) => l.topicId === tp.id)
                                          .map((les) => {
                                            const isSelected = currentLesson?.id === les.id;
                                            const isDone = completedLessonIds.has(les.id);
                                            const locked = !isEnrolled && !les.isFreePreview;
                                            return (
                                              <button
                                                key={les.id}
                                                onClick={() => setActiveLessonId(les.id)}
                                                className={
                                                  'w-full text-left p-2 rounded-lg text-xs flex items-center gap-2 transition-all ' +
                                                  (isSelected
                                                    ? 'bg-blue-600 text-white font-bold'
                                                    : 'bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-slate-800')
                                                }
                                              >
                                                {locked ? (
                                                  <Lock className="w-3.5 h-3.5 shrink-0 opacity-70" />
                                                ) : isDone ? (
                                                  <CheckCircle className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                                                ) : (
                                                  <Play className="w-3.5 h-3.5 shrink-0" />
                                                )}
                                                <span className="truncate flex-1">{les.title}</span>
                                              </button>
                                            );
                                          })}
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            ))}
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. ONLINE EXAM & CBT MOCK TEST ENGINE
// ============================================================================
function MockTestEngine({ test, questions, darkMode, onClose, onSaveResult }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [timeLeft, setTimeLeft] = useState((test.durationMinutes || 15) * 60);
  const [submitted, setSubmitted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) {
      finalizeExam();
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  const finalizeExam = () => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    questions.forEach((q, i) => {
      const ans = answers[i];
      if (ans === undefined) unattempted++;
      else if (ans === q.correctIndex) correct++;
      else incorrect++;
    });

    const pos = Number(test.marksPerQuestion || 1);
    const neg = Number(test.negativeMarking || 0);
    const score = Number((correct * pos - incorrect * neg).toFixed(2));
    const maxScore = questions.length * pos;
    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percentile = Math.min(99.5, Math.max(12, Math.round((Math.max(0, score) / Math.max(1, maxScore)) * 96 + 3)));
    const estimatedRank = Math.max(1, Math.round(((100 - percentile) / 100) * 1250));

    const res = {
      score,
      maxScore,
      correct,
      incorrect,
      unattempted,
      accuracy,
      percentile,
      estimatedRank,
      timeSpentSecs: (test.durationMinutes || 15) * 60 - timeLeft,
    };
    setResult(res);
    setSubmitted(true);
    setShowSubmitConfirm(false);
    onSaveResult(res);
  };

  const currentQ = questions[idx];

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <header className="bg-blue-700 text-white px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-20 shadow-md">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">DVR Online CBT Exam</div>
            <h1 className="font-extrabold text-sm sm:text-base truncate">{test.title}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {!submitted && (
              <div
                className={
                  'px-3 py-1.5 rounded-xl font-mono font-extrabold text-sm flex items-center gap-1.5 ' +
                  (timeLeft < 60 ? 'bg-red-500 animate-pulse' : 'bg-blue-900/60')
                }
              >
                <Clock className="w-4 h-4" />
                {formatTime(timeLeft)}
              </div>
            )}
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
            >
              Exit
            </button>
          </div>
        </header>

        {!submitted ? (
          <div className="flex-1 max-w-6xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-5">
            <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-extrabold text-blue-600">
                    Question {idx + 1} of {questions.length}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    +{test.marksPerQuestion} Correct • -{test.negativeMarking} Wrong
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold mt-5 leading-relaxed">
                  {currentQ?.question}
                </h2>

                <div className="mt-5 space-y-3">
                  {(currentQ?.options || []).map((opt, oi) => {
                    const selected = answers[idx] === oi;
                    return (
                      <button
                        key={oi}
                        onClick={() => setAnswers({ ...answers, [idx]: oi })}
                        className={
                          'w-full text-left p-4 rounded-xl border-2 text-sm font-semibold flex items-center gap-3 transition-all ' +
                          (selected
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200'
                            : 'border-slate-200 dark:border-slate-800 hover:border-blue-300')
                        }
                      >
                        <span
                          className={
                            'w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ' +
                            (selected ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800')
                          }
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => setMarked({ ...marked, [idx]: !marked[idx] })}
                    className={
                      'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ' +
                      (marked[idx]
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800')
                    }
                  >
                    <Flag className="w-3.5 h-3.5" /> {marked[idx] ? 'Marked' : 'Mark for Review'}
                  </button>
                  <button
                    onClick={() => {
                      const copy = { ...answers };
                      delete copy[idx];
                      setAnswers(copy);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Clear
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    disabled={idx === 0}
                    onClick={() => setIdx(idx - 1)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold"
                  >
                    Previous
                  </button>
                  {idx < questions.length - 1 ? (
                    <button
                      onClick={() => setIdx(idx + 1)}
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                    >
                      Save & Next
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowSubmitConfirm(true)}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Submit Exam
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-sm mb-3">Question Palette</h3>
                <div className="grid grid-cols-5 gap-2">
                  {questions.map((_, qi) => {
                    const isAns = answers[qi] !== undefined;
                    const isMrk = marked[qi];
                    let cls = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
                    if (isMrk) cls = 'bg-purple-600 text-white';
                    else if (isAns) cls = 'bg-emerald-500 text-white';
                    if (qi === idx) cls += ' ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-900';
                    return (
                      <button
                        key={qi}
                        onClick={() => setIdx(qi)}
                        className={'h-9 rounded-lg text-xs font-extrabold transition-all ' + cls}
                      >
                        {qi + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 space-y-1.5 text-[11px] font-semibold text-slate-500">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-emerald-500" /> Answered ({Object.keys(answers).length})</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-purple-600" /> Marked for Review ({Object.values(marked).filter(Boolean).length})</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700" /> Unanswered ({questions.length - Object.keys(answers).length})</div>
                </div>
              </div>

              <button
                onClick={() => setShowSubmitConfirm(true)}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-sm"
              >
                Submit Final Exam
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl p-6 text-white shadow-xl">
              <div className="text-xs font-bold uppercase tracking-wider opacity-80">Examination Result & Analytics</div>
              <h2 className="text-2xl font-extrabold mt-1">{test.title}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                <div className="bg-white/15 rounded-2xl p-3.5">
                  <div className="text-xs opacity-80">Total Score</div>
                  <div className="text-2xl font-extrabold">{result.score} / {result.maxScore}</div>
                </div>
                <div className="bg-white/15 rounded-2xl p-3.5">
                  <div className="text-xs opacity-80">Accuracy</div>
                  <div className="text-2xl font-extrabold">{result.accuracy}%</div>
                </div>
                <div className="bg-white/15 rounded-2xl p-3.5">
                  <div className="text-xs opacity-80">Est. Percentile</div>
                  <div className="text-2xl font-extrabold">{result.percentile}%ile</div>
                </div>
                <div className="bg-white/15 rounded-2xl p-3.5">
                  <div className="text-xs opacity-80">Est. Rank</div>
                  <div className="text-2xl font-extrabold">#{result.estimatedRank}</div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold">
                <span className="text-emerald-300">✓ Correct: {result.correct}</span>
                <span className="text-red-300">✕ Incorrect: {result.incorrect}</span>
                <span className="text-blue-200">• Unattempted: {result.unattempted}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-extrabold">Detailed Solutions & Explanations</h3>
              {questions.map((q, qi) => {
                const chosen = answers[qi];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={qi}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm">
                        Q{qi + 1}. {q.question}
                      </h4>
                      <span
                        className={
                          'text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ' +
                          (chosen === undefined
                            ? 'bg-slate-100 text-slate-600'
                            : isRight
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700')
                        }
                      >
                        {chosen === undefined ? 'Skipped' : isRight ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oi) => (
                        <div
                          key={oi}
                          className={
                            'p-2.5 rounded-lg border font-semibold ' +
                            (oi === q.correctIndex
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                              : oi === chosen
                              ? 'bg-red-50 border-red-400 text-red-700 dark:bg-red-950 dark:text-red-200'
                              : 'border-slate-200 dark:border-slate-800 text-slate-500')
                          }
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <div className="mt-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-xs text-blue-800 dark:text-blue-200">
                        <strong>Explanation:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"
            >
              Return to Mock Tests Dashboard
            </button>
          </div>
        )}

        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
              <h3 className="text-lg font-extrabold">Submit Examination?</h3>
              <p className="text-xs text-slate-500 mt-2">
                You have answered <strong>{Object.keys(answers).length}</strong> out of{' '}
                <strong>{questions.length}</strong> questions. Once submitted, answers cannot be modified.
              </p>
              <div className="mt-5 flex gap-2 justify-end">
                <button
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={finalizeExam}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Confirm Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 9. STUDY MATERIALS & CURRENT AFFAIRS VIEWS
// ============================================================================
function StudyMaterialsView({ materials, categories, bookmarkedIds, onToggleBookmark, onOpenMaterial }) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [q, setQ] = useState('');

  const filtered = materials.filter((m) => {
    const matchType = typeFilter === 'ALL' || m.type === typeFilter;
    const matchBm = !onlyBookmarked || bookmarkedIds.has(m.id);
    const matchQ = !q.trim() || m.title.toLowerCase().includes(q.toLowerCase());
    return matchType && matchBm && matchQ;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Study Material Library</h1>
          <p className="text-xs text-slate-500">PDF Notes, E-Books, Chapter-wise Notes & Previous Year Question Papers</p>
        </div>
        <button
          onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          className={
            'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border w-fit ' +
            (onlyBookmarked
              ? 'bg-amber-500 text-white border-amber-500'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800')
          }
        >
          <Bookmark className="w-3.5 h-3.5" /> Bookmarked ({bookmarkedIds.size})
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search notes, PYQs..."
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs outline-none flex-1 min-w-[200px]"
        />
        {['ALL', 'PDF Notes', 'PYQ Paper', 'E-Book', 'Monthly PDF'].map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={
              'px-3 py-2 rounded-xl text-xs font-bold ' +
              (typeFilter === t
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')
            }
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((mat) => (
          <div
            key={mat.id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {mat.type}
                </span>
                <button
                  onClick={() => onToggleBookmark(mat.id)}
                  className={'p-1.5 rounded-lg ' + (bookmarkedIds.has(mat.id) ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500')}
                >
                  <Bookmark className={'w-4 h-4 ' + (bookmarkedIds.has(mat.id) ? 'fill-current' : '')} />
                </button>
              </div>
              <h3 className="font-extrabold text-sm mt-2">{mat.title}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{mat.summary}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400 font-semibold">
                {categories.find((c) => c.id === mat.categoryId)?.name || 'General'} • {mat.pages || 24} pages
              </span>
              <button
                onClick={() => onOpenMaterial(mat)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Read / Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CurrentAffairsView({ articles, onOpenArticle, onLaunchQuiz }) {
  const [cat, setCat] = useState('ALL');
  const cats = ['ALL', 'National', 'International', 'Government Schemes', 'Science & Tech', 'Economy', 'Appointments'];

  const filtered = articles.filter((a) => cat === 'ALL' || a.category === cat);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Daily Current Affairs</h1>
          <p className="text-xs text-slate-500">Curated exam-oriented news, government schemes, economy & daily quiz</p>
        </div>
        <button
          onClick={onLaunchQuiz}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold w-fit"
        >
          Attempt Daily Current Affairs Quiz
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ' +
              (cat === c
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')
            }
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((art) => (
          <div
            key={art.id}
            onClick={() => onOpenArticle(art)}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-400 cursor-pointer transition-all flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400">
                <span>{art.category}</span>
                <span className="text-slate-400">{art.date}</span>
              </div>
              <h3 className="font-extrabold text-sm mt-2">{art.title}</h3>
              <p className="text-xs text-slate-500 mt-1.5 line-clamp-3">{art.summary}</p>
            </div>
            <div className="text-xs font-bold text-blue-600 flex items-center gap-1">
              Read Full Analysis <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 10. STUDENT PROFILE, ANALYTICS & PAYMENT HISTORY
// ============================================================================
function StudentProfileAnalytics({
  profile,
  onSaveProfile,
  onSignOut,
  onOpenLogin,
  enrolledCount,
  completedCount,
  totalLessonsCount,
  testResults,
  avgAccuracy,
  payments,
  courses,
  onOpenAdmin,
}) {
  const [form, setForm] = useState(profile);
  useEffect(() => setForm(profile), [profile]);

  const chartData =
    testResults.length > 0
      ? testResults.map((r, i) => ({
          name: 'Test ' + (i + 1),
          accuracy: r.accuracy || 0,
          score: r.score || 0,
        }))
      : [
          { name: 'Wk 1', accuracy: 68, score: 12 },
          { name: 'Wk 2', accuracy: 74, score: 15 },
          { name: 'Wk 3', accuracy: 82, score: 18 },
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Student Profile & Progress</h1>
          {profile.email && (
            <p className="text-xs text-emerald-600 font-semibold mt-0.5">
              Signed in as {profile.email}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!profile.isLoggedIn ? (
            <button
              onClick={onOpenLogin}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Sign In with Google
            </button>
          ) : (
            <button
              onClick={onSignOut}
              className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-red-50 hover:text-red-600 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          )}
          <button
          onClick={onOpenAdmin}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 w-fit"
        >
          <Shield className="w-4 h-4" /> Open Administrator Panel
        </button>
      </div>
    </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 font-semibold">Courses Enrolled</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">{enrolledCount}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 font-semibold">Lessons Completed</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {completedCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessonsCount}</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 font-semibold">Avg. Mock Accuracy</div>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{avgAccuracy}%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 font-semibold">Total Study Time</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{profile.studyMinutes || 145} mins</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-extrabold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Mock Test Accuracy Trend (%)
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="accuracy" stroke="#2563EB" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-extrabold mb-4">Account & Exam Target Details</h2>
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500">Full Name</label>
                <input
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">WhatsApp / Mobile Number</label>
                <input
                  value={form.mobile || ''}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500">Qualification</label>
                <input
                  value={form.qualification || ''}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">Target Examination</label>
                <input
                  value={form.targetExam || ''}
                  onChange={(e) => setForm({ ...form, targetExam: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
            <button
              onClick={() => onSaveProfile(form)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Save Profile Changes
            </button>
          </div>
        </div>
      </div>

      {/* Password Management for Both Students & Admin */}
      <PasswordSecurityCard email={profile.email} showToast={showToast} />

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-extrabold mb-3 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          Payment & Subscription History
        </h2>
        {payments.length === 0 ? (
          <p className="text-xs text-slate-500">No paid transactions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold">{courses.find((c) => c.id === p.courseId)?.title || p.courseTitle}</div>
                  <div className="text-[11px] text-slate-500">Gateway: {p.gateway} • Ref: {p.orderRef}</div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold">₹{p.finalAmount}</div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PasswordSecurityCard({ email, showToast }) {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const notify = (msg, type = 'success') => {
    setStatusMsg({ type, text: msg });
    if (typeof showToast === 'function') showToast(msg, type);
  };

  const handleChangePassword = async () => {
    setStatusMsg(null);
    if (!auth || !auth.currentUser || auth.currentUser.isAnonymous) {
      return notify('Please sign in with Email/Password first to change your password.', 'error');
    }
    if (newPass.length < 6) {
      return notify('New password must be at least 6 characters.', 'error');
    }
    if (newPass !== confirmPass) {
      return notify('Passwords do not match.', 'error');
    }
    setLoading(true);
    try {
      await updatePassword(auth.currentUser, newPass);
      setNewPass('');
      setConfirmPass('');
      notify('Password updated successfully!', 'success');
    } catch (err) {
      if (err.code === 'auth/requires-recent-login') {
        notify('Please sign out and sign in again (or use Forgot Password email) to change your password.', 'error');
      } else {
        notify(err.message || 'Could not update password.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetEmail = async () => {
    setStatusMsg(null);
    const targetEmail = (email || auth?.currentUser?.email || '').trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      return notify('No registered email found. Sign in with your email first.', 'error');
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      notify('Password reset link sent to ' + targetEmail + '!', 'success');
    } catch (err) {
      notify(err.message || 'Failed to send reset email.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="text-base font-extrabold flex items-center gap-2">
          <Lock className="w-5 h-5 text-blue-600" />
          Password & Account Security
        </h2>
        <button
          onClick={handleResetEmail}
          disabled={loading}
          className="text-xs font-bold text-blue-600 hover:underline w-fit disabled:opacity-50"
        >
          Send Password Reset Email
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          placeholder="New Password (min 6 chars)"
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
        />
        <input
          type="password"
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          placeholder="Confirm New Password"
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
        />
      </div>
      <button
        onClick={handleChangePassword}
        disabled={loading}
        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50"
      >
        {loading ? 'Updating...' : 'Change Password'}
      </button>
      {statusMsg && (
        <div
          className={
            'text-xs font-semibold p-2.5 rounded-xl ' +
            (statusMsg.type === 'error'
              ? 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300')
          }
        >
          {statusMsg.text}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. AUTHENTICATION MODAL (1-TAP GOOGLE SIGN-IN + EMAIL + ADMIN)
// ============================================================================
function AuthModal({ mode, setMode, profile, onClose, onCompleteStudentAuth, onGrantAdmin, showToast }) {
  const [mobile, setMobile] = useState(profile.mobile || '');
  const [targetExam, setTargetExam] = useState(profile.targetExam || 'UGC NET & KVS Librarian');
  const [email, setEmail] = useState(profile.email || '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(profile.name === 'Student Aspirant' ? '' : profile.name || '');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleGoogleSignIn = async () => {
    if (!auth) return showToast('Firebase Auth not initialized.', 'error');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const u = cred.user;
      await onCompleteStudentAuth(
        {
          name: u.displayName || 'Student Aspirant',
          email: u.email || '',
          mobile: mobile.trim() || profile.mobile || '',
          targetExam: targetExam.trim() || profile.targetExam || 'UGC NET & KVS Librarian',
        },
        u.uid
      );
      showToast('Welcome, ' + (u.displayName || u.email) + '!');
    } catch (err) {
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
        try {
          const provider = new GoogleAuthProvider();
          await signInWithRedirect(auth, provider);
        } catch (redirErr) {
          showToast(redirErr.message || 'Google Sign-In failed.', 'error');
        }
      } else if (err.code === 'auth/unauthorized-domain') {
        showToast('Add this domain in Firebase Console -> Authentication -> Settings -> Authorized domains.', 'error');
      } else {
        showToast(err.message || 'Google Sign-In cancelled.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!auth) return showToast('Firebase Auth not initialized.', 'error');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || password.length < 6) {
      return showToast('Enter a valid email and password (min 6 characters).', 'error');
    }
    setLoading(true);
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await onCompleteStudentAuth(
          {
            name: name.trim() || cleanEmail.split('@')[0],
            email: cleanEmail,
            mobile: mobile.trim() || profile.mobile || '',
            targetExam: targetExam.trim() || profile.targetExam || 'UGC NET & KVS Librarian',
            role: 'student',
          },
          cred.user.uid
        );
        showToast('Account created and signed in!');
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await onCompleteStudentAuth(
          {
            name: cred.user.displayName || profile.name || cleanEmail.split('@')[0],
            email: cred.user.email || cleanEmail,
          },
          cred.user.uid
        );
        showToast('Signed in successfully!');
      }
    } catch (err) {
      showToast(err.message || 'Email authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!auth) return;
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      return showToast('Enter your registered email address above first.', 'error');
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      showToast('Password reset link sent to ' + cleanEmail + '!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not send reset email.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <DvrLogo size={36} showText={true} dark={false} />
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-5 text-xs font-bold">
          <button
            onClick={() => setMode('google')}
            className={'py-2 rounded-lg ' + (mode === 'google' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm' : 'text-slate-500')}
          >
            Google (Free)
          </button>
          <button
            onClick={() => setMode('email')}
            className={'py-2 rounded-lg ' + (mode === 'email' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm' : 'text-slate-500')}
          >
            Email
          </button>
          <button
            onClick={() => setMode('admin')}
            className={'py-2 rounded-lg ' + (mode === 'admin' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500')}
          >
            Admin
          </button>
        </div>

        {mode === 'google' && (
          <div className="space-y-3.5">
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200">
              <strong>Instant Student Login:</strong> Sign in with your Google account in 1 tap to save enrolled courses, mock test ranks, and study progress across devices.
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                WhatsApp / Mobile Number (Optional)
              </label>
              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Target Exam</label>
              <input
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                placeholder="e.g., UGC NET, KVS Librarian, RRB NTPC"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white border-2 border-slate-200 dark:border-slate-700 font-extrabold text-sm shadow-sm flex items-center justify-center gap-3 transition-all disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {loading ? 'Connecting to Google...' : 'Continue with Google'}
            </button>
          </div>
        )}

        {mode === 'email' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-blue-600">
                {isRegister ? 'Create New Student Account' : 'Sign In with Email'}
              </span>
              <button
                onClick={() => setIsRegister(!isRegister)}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                {isRegister ? 'Already have an account? Sign In' : 'New student? Create Account'}
              </button>
            </div>
            {isRegister && (
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Password (min 6 characters)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <button
              onClick={handleEmailAuth}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Free Account' : 'Sign In with Email'}
            </button>
            {!isRegister && (
              <button
                onClick={handleForgotPassword}
                className="w-full text-center text-xs font-bold text-blue-600 hover:underline"
              >
                Forgot Password?
              </button>
            )}
          </div>
        )}

        {mode === 'admin' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200">
              <strong>Secure Admin Portal:</strong> Sign in with your registered Administrator email and password. No passcode is displayed publicly.
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Admin Email</label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="dvrlearning@gmail.com"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Admin Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <button
              onClick={async () => {
                if (!auth) return;
                const cleanEmail = adminEmail.trim().toLowerCase();
                if (!cleanEmail.includes('@') || adminPassword.length < 6) {
                  return showToast('Enter your registered Admin email and password.', 'error');
                }
                setLoading(true);
                try {
                  const cred = await signInWithEmailAndPassword(auth, cleanEmail, adminPassword);
                  await onCompleteStudentAuth(
                    {
                      name: cred.user.displayName || 'Administrator',
                      email: cred.user.email || cleanEmail,
                      role: 'admin',
                    },
                    cred.user.uid
                  );
                  await onGrantAdmin();
                } catch (err) {
                  showToast(err.message || 'Invalid admin email or password.', 'error');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Sign In as Administrator'}
            </button>
            <button
              onClick={async () => {
                const cleanEmail = adminEmail.trim().toLowerCase();
                if (!cleanEmail.includes('@')) {
                  return showToast('Enter your registered Admin email above first.', 'error');
                }
                try {
                  await sendPasswordResetEmail(auth, cleanEmail);
                  showToast('Admin password reset email sent to ' + cleanEmail + '!', 'success');
                } catch (err) {
                  showToast(err.message || 'Could not send reset email.', 'error');
                }
              }}
              className="w-full text-center text-xs font-bold text-indigo-600 hover:underline"
            >
              Forgot Admin Password? Send Reset Email
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 12. RAZORPAY CHECKOUT MODAL (NEVER SIMULATES PAID SUCCESS)
// ============================================================================
function RazorpayCheckoutModal({ course, coupons, onClose, onCreatePaymentIntent }) {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [intentCreated, setIntentCreated] = useState(false);

  const discount = appliedCoupon
    ? Math.min(Math.round((course.price * appliedCoupon.discountPercent) / 100), appliedCoupon.maxDiscount || 1000)
    : 0;
  const finalAmount = Math.max(1, course.price - discount);

  const applyCoupon = () => {
    setCouponError('');
    const found = coupons.find(
      (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.isActive !== false
    );
    if (!found) {
      setCouponError('Invalid or expired coupon. Try DVR20 or WELCOME10.');
      setAppliedCoupon(null);
    } else {
      setAppliedCoupon(found);
    }
  };

  const handleRazorpayCheckout = async () => {
    const orderRef = 'ORD_DVR_' + Date.now();
    await onCreatePaymentIntent({
      courseId: course.id,
      courseTitle: course.title,
      basePrice: course.price,
      discount,
      couponCode: appliedCoupon?.code || null,
      finalAmount,
      gateway: 'Razorpay',
      orderRef,
      status: 'PENDING_VERIFICATION',
    });
    setIntentCreated(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" /> Course Checkout
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="font-bold text-sm">{course.title}</div>
          <div className="text-xs text-slate-500 mt-1">Validity: {course.validityDays} Days • Full HD Access</div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-bold text-slate-500">Have a Discount Coupon? (Try DVR20)</label>
          <div className="flex gap-2 mt-1">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase font-bold"
            />
            <button
              onClick={applyCoupon}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold"
            >
              Apply
            </button>
          </div>
          {couponError && <p className="text-[11px] text-red-500 mt-1">{couponError}</p>}
          {appliedCoupon && (
            <p className="text-[11px] text-emerald-600 font-bold mt-1">
              Coupon {appliedCoupon.code} applied! Saved ₹{discount}.
            </p>
          )}
        </div>

        <div className="mt-4 space-y-1.5 text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
          <div className="flex justify-between">
            <span className="text-slate-500">Course Fee</span>
            <span className="font-bold">₹{course.price}</span>
          </div>
          <div className="flex justify-between text-emerald-600">
            <span>Coupon Discount</span>
            <span className="font-bold">- ₹{discount}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Payable Total</span>
            <span className="text-blue-600">₹{finalAmount}</span>
          </div>
        </div>

        {!intentCreated ? (
          <button
            onClick={handleRazorpayCheckout}
            className="mt-5 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md"
          >
            Proceed to Razorpay Gateway (₹{finalAmount})
          </button>
        ) : (
          <div className="mt-4 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs space-y-2">
            <div className="font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> Razorpay Live API Credentials Required
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              In compliance with secure payment standards, paid courses are <strong>never unlocked via simulated payment</strong>. Your order intent has been saved as <code className="font-bold">PENDING_VERIFICATION</code>.
            </p>
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 font-mono text-[10px] text-slate-600 dark:text-slate-300">
              Required Config:<br />
              • VITE_RAZORPAY_KEY_ID=rzp_live_xxxx<br />
              • Cloud Function: verifyRazorpaySignature()<br />
              • Webhook: payment.captured → Activate Enrollment
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 13. COMPLETE ADMINISTRATOR PANEL
// ============================================================================
function AdminPanel({
  categories,
  courses,
  subjects,
  modules,
  chapters,
  topics,
  lessons,
  liveClasses,
  tests,
  questions,
  materials,
  currentAffairs,
  notifications,
  coupons,
  payments,
  students = [],
  onSeedDemo,
  isSeeding,
  showToast,
}) {
  const [tab, setTab] = useState('overview');
  const [studentSearch, setStudentSearch] = useState('');
  const [newCat, setNewCat] = useState({ name: '', icon: '📘' });
  const [newCourse, setNewCourse] = useState({
    title: '',
    categoryId: categories[0]?.id || 'cat-lib-sci',
    instructor: 'Dr. D. V. Rao',
    price: 0,
    originalPrice: 1999,
    validityDays: 365,
    description: '',
  });

  const [selCourse, setSelCourse] = useState(courses[0]?.id || '');
  const [selSubject, setSelSubject] = useState('');
  const [selModule, setSelModule] = useState('');
  const [selChapter, setSelChapter] = useState('');
  const [selTopic, setSelTopic] = useState('');

  const [subTitle, setSubTitle] = useState('');
  const [modTitle, setModTitle] = useState('');
  const [chapTitle, setChapTitle] = useState('');
  const [topTitle, setTopTitle] = useState('');
  const [lesForm, setLesForm] = useState({
    title: '',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdfUrl: '',
    studyMaterial: '',
    pyqText: '',
    durationMinutes: 30,
    isFreePreview: true,
  });

  const [liveForm, setLiveForm] = useState({
    title: '',
    instructor: 'Dr. D. V. Rao',
    platform: 'YouTube Live',
    scheduledAt: 'Tomorrow, 07:00 PM IST',
    status: 'UPCOMING',
    joinUrl: 'https://www.youtube.com/live',
  });

  const [testForm, setTestForm] = useState({
    title: '',
    durationMinutes: 20,
    marksPerQuestion: 2,
    negativeMarking: 0.5,
    isFree: true,
    description: '',
  });
  const [selTestId, setSelTestId] = useState(tests[0]?.id || '');
  const [qForm, setQForm] = useState({
    question: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctIndex: 0,
    explanation: '',
  });
  const [csvInput, setCsvInput] = useState('');

  const [matForm, setMatForm] = useState({ title: '', type: 'PDF Notes', categoryId: 'cat-lib-sci', fileUrl: '', summary: '' });
  const [caForm, setCaForm] = useState({ title: '', category: 'National', date: '23 Dec 2026', summary: '', content: '' });
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'Announcement' });

  const addCategory = async () => {
    if (!newCat.name.trim()) return;
    await addDoc(pubCol('categories'), { ...newCat, order: categories.length + 1 });
    setNewCat({ name: '', icon: '📘' });
    showToast('Category created!');
  };

  const addCourse = async () => {
    if (!newCourse.title.trim()) return showToast('Enter course title', 'error');
    await addDoc(pubCol('courses'), {
      ...newCourse,
      price: Number(newCourse.price),
      originalPrice: Number(newCourse.originalPrice),
      validityDays: Number(newCourse.validityDays),
      isActive: true,
      rating: 4.9,
      bannerGradient: 'from-blue-600 to-indigo-700',
    });
    setNewCourse({ ...newCourse, title: '', description: '' });
    showToast('Course published to Firestore!');
  };

  const toggleCourseStatus = async (c) => {
    await updateDoc(pubDoc('courses', c.id), { isActive: c.isActive === false ? true : false });
    showToast('Course ' + (c.isActive === false ? 'activated' : 'deactivated'));
  };

  const deleteItem = async (colName, id) => {
    await deleteDoc(pubDoc(colName, id));
    showToast('Item deleted from database.');
  };

  const handleBulkCsvImport = async () => {
    if (!selTestId || !csvInput.trim()) return showToast('Select a test and paste CSV rows', 'error');
    const lines = csvInput.trim().split('\n').filter(Boolean);
    let imported = 0;
    for (const line of lines) {
      const parts = line.split(',').map((s) => s.trim());
      if (parts.length >= 6) {
        await addDoc(pubCol('questions'), {
          testId: selTestId,
          question: parts[0],
          options: [parts[1], parts[2], parts[3], parts[4]],
          correctIndex: Math.min(3, Math.max(0, Number(parts[5]) || 0)),
          explanation: parts[6] || '',
        });
        imported++;
      }
    }
    setCsvInput('');
    showToast('Successfully bulk-imported ' + imported + ' MCQs!');
  };

  const adminTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'students', label: 'Students (' + students.length + ')' },
    { id: 'courses', label: 'Categories & Courses' },
    { id: 'curriculum', label: '6-Level Curriculum' },
    { id: 'live', label: 'Live Classes' },
    { id: 'tests', label: 'Tests & CSV Import' },
    { id: 'content', label: 'Materials & CA' },
    { id: 'broadcasts', label: 'Alerts & Payments' },
  ];

  const statsChart = [
    { name: 'Courses', count: courses.length },
    { name: 'Lessons', count: lessons.length },
    { name: 'Tests', count: tests.length },
    { name: 'MCQs', count: questions.length },
    { name: 'Materials', count: materials.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-indigo-700 to-blue-700 text-white p-5 rounded-3xl shadow-md">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">DVR Learning CMS</div>
          <h1 className="text-xl sm:text-2xl font-extrabold">Administrator Control Panel</h1>
        </div>
        <button
          onClick={onSeedDemo}
          disabled={isSeeding}
          className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold w-fit"
        >
          {isSeeding ? 'Initializing...' : 'Initialize Categories & Defaults'}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {adminTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ' +
              (tab === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Registered Students</div>
              <div className="text-2xl font-extrabold text-emerald-600">{students.length}</div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Total Courses</div>
              <div className="text-2xl font-extrabold text-blue-600">{courses.length}</div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Total Lessons</div>
              <div className="text-2xl font-extrabold text-indigo-600">{lessons.length}</div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Question Bank MCQs</div>
              <div className="text-2xl font-extrabold text-amber-600">{questions.length}</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="font-extrabold text-sm mb-4">Platform Content Inventory</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4F46E5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-base">Registered Students Management</h3>
              <p className="text-xs text-slate-500">
                View sign-up details, grant/block access, or delete student profiles
              </p>
            </div>
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none w-full sm:w-64"
            />
          </div>

          {students.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700">
              <User className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <div className="font-bold text-sm">No Registered Students Yet</div>
              <p className="text-xs text-slate-500 mt-1">
                Students who sign in with Google or Email will automatically appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {students
                .filter((st) => {
                  if (!studentSearch.trim()) return true;
                  const q = studentSearch.toLowerCase();
                  return (
                    (st.name || '').toLowerCase().includes(q) ||
                    (st.email || '').toLowerCase().includes(q) ||
                    (st.mobile || '').toLowerCase().includes(q)
                  );
                })
                .map((st) => {
                  const isBlocked = st.status === 'BLOCKED';
                  return (
                    <div
                      key={st.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-sm">{st.name || 'Student Aspirant'}</span>
                          <span
                            className={
                              'text-[10px] font-extrabold px-2 py-0.5 rounded-full ' +
                              (isBlocked
                                ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300')
                            }
                          >
                            {isBlocked ? 'BLOCKED' : 'ACTIVE'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                          <div>{st.email || 'No email'} {st.mobile ? '• ' + st.mobile : ''}</div>
                          <div>Target: <span className="font-semibold text-slate-700 dark:text-slate-300">{st.targetExam || 'N/A'}</span></div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const nextStatus = isBlocked ? 'ACTIVE' : 'BLOCKED';
                            await updateDoc(pubDoc('students', st.id), { status: nextStatus });
                            await setDoc(userDoc(st.id, 'profile', 'main'), { status: nextStatus }, { merge: true }).catch(() => {});
                            showToast(
                              nextStatus === 'BLOCKED'
                                ? 'Student access blocked.'
                                : 'Student access granted (Active).'
                            );
                          }}
                          className={
                            'px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ' +
                            (isBlocked
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800')
                          }
                        >
                          {isBlocked ? 'Give Access' : 'Block Student'}
                        </button>
                        <button
                          onClick={async () => {
                            await deleteDoc(pubDoc('students', st.id));
                            await deleteDoc(userDoc(st.id, 'profile', 'main')).catch(() => {});
                            showToast('Student profile deleted.');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800 text-xs font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-extrabold text-sm">Manage Categories</h3>
            <div className="flex gap-2">
              <input
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="New category name"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <button onClick={addCategory} className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Add
              </button>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                  <span className="font-semibold">{c.icon} {c.name}</span>
                  <button onClick={() => deleteItem('categories', c.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-extrabold text-sm">Create New Course</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                placeholder="Course Title"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <select
                value={newCourse.categoryId}
                onChange={(e) => setNewCourse({ ...newCourse, categoryId: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                value={newCourse.instructor}
                onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                placeholder="Instructor Name"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={newCourse.price}
                  onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                  placeholder="Price (0 = Free)"
                  className="w-1/2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <input
                  type="number"
                  value={newCourse.validityDays}
                  onChange={(e) => setNewCourse({ ...newCourse, validityDays: e.target.value })}
                  placeholder="Validity (Days)"
                  className="w-1/2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>
            <button onClick={addCourse} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              + Publish Course
            </button>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              {courses.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold">{c.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.price > 0 ? '₹' + c.price : 'FREE'} • {c.isActive !== false ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleCourseStatus(c)}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold text-[11px]"
                    >
                      {c.isActive !== false ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => deleteItem('courses', c.id)} className="text-red-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'curriculum' && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
          <div>
            <h3 className="font-extrabold text-base">6-Level Curriculum Builder</h3>
            <p className="text-xs text-slate-500">Course → Subject → Module → Chapter → Topic → Unlimited Lessons</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="font-extrabold text-blue-600">1. Select Course</div>
              <select
                value={selCourse}
                onChange={(e) => {
                  setSelCourse(e.target.value);
                  setSelSubject('');
                  setSelModule('');
                  setSelChapter('');
                  setSelTopic('');
                }}
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Choose Course --</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="font-extrabold text-blue-600">2. Subject</div>
              <select
                value={selSubject}
                onChange={(e) => { setSelSubject(e.target.value); setSelModule(''); }}
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Choose Subject --</option>
                {subjects.filter((s) => s.courseId === selCourse).map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
              <div className="flex gap-1.5">
                <input
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="New subject title"
                  className="flex-1 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <button
                  onClick={async () => {
                    if (!selCourse || !subTitle.trim()) return;
                    const ref = await addDoc(pubCol('subjects'), { courseId: selCourse, title: subTitle, order: subjects.length + 1 });
                    setSelSubject(ref.id);
                    setSubTitle('');
                    showToast('Subject added!');
                  }}
                  className="px-3 rounded-lg bg-blue-600 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="font-extrabold text-blue-600">3. Module</div>
              <select
                value={selModule}
                onChange={(e) => { setSelModule(e.target.value); setSelChapter(''); }}
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Choose Module --</option>
                {modules.filter((m) => m.subjectId === selSubject).map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
              <div className="flex gap-1.5">
                <input
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="New module title"
                  className="flex-1 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <button
                  onClick={async () => {
                    if (!selSubject || !modTitle.trim()) return;
                    const ref = await addDoc(pubCol('modules'), { courseId: selCourse, subjectId: selSubject, title: modTitle, order: modules.length + 1 });
                    setSelModule(ref.id);
                    setModTitle('');
                    showToast('Module added!');
                  }}
                  className="px-3 rounded-lg bg-blue-600 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="font-extrabold text-blue-600">4. Chapter</div>
              <select
                value={selChapter}
                onChange={(e) => { setSelChapter(e.target.value); setSelTopic(''); }}
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Choose Chapter --</option>
                {chapters.filter((ch) => ch.moduleId === selModule).map((ch) => (
                  <option key={ch.id} value={ch.id}>{ch.title}</option>
                ))}
              </select>
              <div className="flex gap-1.5">
                <input
                  value={chapTitle}
                  onChange={(e) => setChapTitle(e.target.value)}
                  placeholder="New chapter title"
                  className="flex-1 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <button
                  onClick={async () => {
                    if (!selModule || !chapTitle.trim()) return;
                    const ref = await addDoc(pubCol('chapters'), { courseId: selCourse, moduleId: selModule, title: chapTitle, order: chapters.length + 1 });
                    setSelChapter(ref.id);
                    setChapTitle('');
                    showToast('Chapter added!');
                  }}
                  className="px-3 rounded-lg bg-blue-600 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="font-extrabold text-blue-600">5. Topic</div>
              <select
                value={selTopic}
                onChange={(e) => setSelTopic(e.target.value)}
                className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Choose Topic --</option>
                {topics.filter((t) => t.chapterId === selChapter).map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
              <div className="flex gap-1.5">
                <input
                  value={topTitle}
                  onChange={(e) => setTopTitle(e.target.value)}
                  placeholder="New topic title"
                  className="flex-1 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <button
                  onClick={async () => {
                    if (!selChapter || !topTitle.trim()) return;
                    const ref = await addDoc(pubCol('topics'), { courseId: selCourse, chapterId: selChapter, title: topTitle, order: topics.length + 1 });
                    setSelTopic(ref.id);
                    setTopTitle('');
                    showToast('Topic added!');
                  }}
                  className="px-3 rounded-lg bg-blue-600 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {selTopic && (
            <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-3 text-xs">
              <div className="font-extrabold text-blue-700 dark:text-blue-300">6. Add Lesson to Selected Topic</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={lesForm.title}
                  onChange={(e) => setLesForm({ ...lesForm, title: e.target.value })}
                  placeholder="Lesson Title"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <input
                  value={lesForm.videoUrl}
                  onChange={(e) => setLesForm({ ...lesForm, videoUrl: e.target.value })}
                  placeholder="Video Lecture URL (.mp4)"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <input
                  value={lesForm.pdfUrl}
                  onChange={(e) => setLesForm({ ...lesForm, pdfUrl: e.target.value })}
                  placeholder="PDF Notes URL"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <input
                  value={lesForm.pyqText}
                  onChange={(e) => setLesForm({ ...lesForm, pyqText: e.target.value })}
                  placeholder="Previous-Year Question Note"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <textarea
                rows={3}
                value={lesForm.studyMaterial}
                onChange={(e) => setLesForm({ ...lesForm, studyMaterial: e.target.value })}
                placeholder="Text-based study material / lesson description..."
                className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              />
              <button
                onClick={async () => {
                  if (!lesForm.title.trim()) return showToast('Enter lesson title', 'error');
                  await addDoc(pubCol('lessons'), {
                    ...lesForm,
                    courseId: selCourse,
                    topicId: selTopic,
                    order: lessons.filter((l) => l.topicId === selTopic).length + 1,
                    isPublished: true,
                    practiceQuestions: [],
                  });
                  setLesForm({ ...lesForm, title: '', studyMaterial: '', pyqText: '' });
                  showToast('Lesson published to topic!');
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
              >
                + Publish Lesson
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'live' && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
          <h3 className="font-extrabold text-sm">Schedule Live Class (YouTube Live / Zoom)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={liveForm.title}
              onChange={(e) => setLiveForm({ ...liveForm, title: e.target.value })}
              placeholder="Live Class Title"
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <input
              value={liveForm.scheduledAt}
              onChange={(e) => setLiveForm({ ...liveForm, scheduledAt: e.target.value })}
              placeholder="Date & Time (e.g. Tomorrow, 6 PM)"
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <input
              value={liveForm.joinUrl}
              onChange={(e) => setLiveForm({ ...liveForm, joinUrl: e.target.value })}
              placeholder="Join URL (YouTube / Zoom)"
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <button
            onClick={async () => {
              if (!liveForm.title.trim()) return;
              await addDoc(pubCol('liveClasses'), liveForm);
              setLiveForm({ ...liveForm, title: '' });
              showToast('Live class scheduled!');
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
          >
            + Schedule Class
          </button>
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            {liveClasses.map((lc) => (
              <div key={lc.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold">{lc.title}</div>
                  <div className="text-[11px] text-slate-500">{lc.platform} • {lc.scheduledAt} • {lc.status}</div>
                </div>
                <button onClick={() => deleteItem('liveClasses', lc.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Create Mock Test</h3>
            <input
              value={testForm.title}
              onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
              placeholder="Mock Test Title"
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={testForm.durationMinutes}
                onChange={(e) => setTestForm({ ...testForm, durationMinutes: Number(e.target.value) })}
                placeholder="Mins"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <input
                type="number"
                value={testForm.marksPerQuestion}
                onChange={(e) => setTestForm({ ...testForm, marksPerQuestion: Number(e.target.value) })}
                placeholder="+Marks"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <input
                type="number"
                step="0.25"
                value={testForm.negativeMarking}
                onChange={(e) => setTestForm({ ...testForm, negativeMarking: Number(e.target.value) })}
                placeholder="-Neg"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <button
              onClick={async () => {
                if (!testForm.title.trim()) return;
                const ref = await addDoc(pubCol('tests'), testForm);
                setSelTestId(ref.id);
                setTestForm({ ...testForm, title: '' });
                showToast('Mock test created!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              + Create Test
            </button>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="font-bold">Bulk Import MCQs via CSV</div>
              <select
                value={selTestId}
                onChange={(e) => setSelTestId(e.target.value)}
                className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="">-- Select Target Mock Test --</option>
                {tests.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              <textarea
                rows={4}
                value={csvInput}
                onChange={(e) => setCsvInput(e.target.value)}
                placeholder="Format per line: Question,OptA,OptB,OptC,OptD,CorrectIndex(0-3),Explanation"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
              />
              <button
                onClick={handleBulkCsvImport}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> Import CSV Questions
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Add Single MCQ Question</h3>
            <select
              value={selTestId}
              onChange={(e) => setSelTestId(e.target.value)}
              className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <option value="">-- Select Target Mock Test --</option>
              {tests.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <input
              value={qForm.question}
              onChange={(e) => setQForm({ ...qForm, question: e.target.value })}
              placeholder="Question text"
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <div className="grid grid-cols-2 gap-2">
              <input value={qForm.optA} onChange={(e) => setQForm({ ...qForm, optA: e.target.value })} placeholder="Option A" className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              <input value={qForm.optB} onChange={(e) => setQForm({ ...qForm, optB: e.target.value })} placeholder="Option B" className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              <input value={qForm.optC} onChange={(e) => setQForm({ ...qForm, optC: e.target.value })} placeholder="Option C" className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              <input value={qForm.optD} onChange={(e) => setQForm({ ...qForm, optD: e.target.value })} placeholder="Option D" className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            </div>
            <div className="flex gap-2">
              <select
                value={qForm.correctIndex}
                onChange={(e) => setQForm({ ...qForm, correctIndex: Number(e.target.value) })}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value={0}>Correct: A</option>
                <option value={1}>Correct: B</option>
                <option value={2}>Correct: C</option>
                <option value={3}>Correct: D</option>
              </select>
              <input
                value={qForm.explanation}
                onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                placeholder="Explanation"
                className="flex-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <button
              onClick={async () => {
                if (!selTestId || !qForm.question.trim()) return showToast('Select test and enter question', 'error');
                await addDoc(pubCol('questions'), {
                  testId: selTestId,
                  question: qForm.question,
                  options: [qForm.optA, qForm.optB, qForm.optC, qForm.optD],
                  correctIndex: qForm.correctIndex,
                  explanation: qForm.explanation,
                });
                setQForm({ question: '', optA: '', optB: '', optC: '', optD: '', correctIndex: 0, explanation: '' });
                showToast('MCQ added to question bank!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              + Add Question
            </button>
          </div>
        </div>
      )}

      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Publish Study Material (PDF / PYQ)</h3>
            <input value={matForm.title} onChange={(e) => setMatForm({ ...matForm, title: e.target.value })} placeholder="Material Title" className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <input value={matForm.fileUrl} onChange={(e) => setMatForm({ ...matForm, fileUrl: e.target.value })} placeholder="PDF URL" className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <textarea rows={2} value={matForm.summary} onChange={(e) => setMatForm({ ...matForm, summary: e.target.value })} placeholder="Summary..." className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <button
              onClick={async () => {
                if (!matForm.title.trim()) return;
                await addDoc(pubCol('studyMaterials'), { ...matForm, pages: 32 });
                setMatForm({ ...matForm, title: '', summary: '' });
                showToast('Study material published!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              + Publish Material
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Publish Daily Current Affairs</h3>
            <input value={caForm.title} onChange={(e) => setCaForm({ ...caForm, title: e.target.value })} placeholder="Headline" className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <textarea rows={3} value={caForm.content} onChange={(e) => setCaForm({ ...caForm, content: e.target.value, summary: e.target.value.slice(0, 120) })} placeholder="Full article content..." className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <button
              onClick={async () => {
                if (!caForm.title.trim()) return;
                await addDoc(pubCol('currentAffairs'), caForm);
                setCaForm({ ...caForm, title: '', content: '', summary: '' });
                showToast('Current Affairs published!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              + Publish Article
            </button>
          </div>
        </div>
      )}

      {tab === 'broadcasts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Broadcast Student Notification</h3>
            <input value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} placeholder="Notification Title" className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <textarea rows={2} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} placeholder="Announcement message..." className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            <button
              onClick={async () => {
                if (!notifForm.title.trim()) return;
                await addDoc(pubCol('notifications'), { ...notifForm, createdAt: 'Just now' });
                setNotifForm({ ...notifForm, title: '', message: '' });
                showToast('Notification broadcast to all students!');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              Send Announcement
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Active Coupons & Payment Intents</h3>
            <div className="flex flex-wrap gap-2">
              {coupons.map((cp) => (
                <span key={cp.id} className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  {cp.code} ({cp.discountPercent}% OFF)
                </span>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="font-bold mb-2">Recent Payment Orders ({payments.length})</div>
              {payments.length === 0 ? (
                <p className="text-slate-500">No payment orders recorded in this session yet.</p>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 mb-1.5 flex justify-between">
                    <span>{p.courseTitle} ({p.orderRef})</span>
                    <span className="font-bold text-amber-600">₹{p.finalAmount} • {p.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 14. DEFAULT EXPORT WITH ERROR BOUNDARY
// ============================================================================
export default function App() {
  return (
    <ErrorBoundary>
      <DvrLearningPlatform />
    </ErrorBoundary>
  );
}