import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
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
  Bell,
  Sun,
  Moon,
  Play,
  CheckCircle,
  Clock,
  Award,
  FileText,
  Video,
  Trash2,
  Shield,
  Lock,
  LogOut,
  X,
  AlertCircle,
  CreditCard,
  Users,
  Plus,
  Search,
  KeyRound,
  Ban,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// ============================================================================
// 1. FIREBASE CONFIGURATION (Configured for dvr-learning-df955)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyAaNwDiNf_NFqIzGsMK0FMBxY_ID2jVluk',
  authDomain: 'dvr-learning-df955.firebaseapp.com',
  projectId: 'dvr-learning-df955',
  storageBucket: 'dvr-learning-df955.firebasestorage.app',
  messagingSenderId: '395789339726',
  appId: '1:395789339726:web:1cef3845bf75e06a09871f',
};

const appId = 'dvr-learning-v1';
const ADMIN_EMAILS = ['dvrlearning@gmail.com']; // Add any additional admin emails here

let fbApp = null;
let auth = null;
let db = null;

try {
  if (firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY') {
    fbApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(fbApp);
    db = getFirestore(fbApp);
  }
} catch (err) {
  console.error('Firebase initialization warning:', err);
}

// ============================================================================
// 2. BRAND LOGO COMPONENT
// ============================================================================
function DvrLogo({ size = 36, showText = true, dark = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black flex items-center justify-center shadow-md text-xs tracking-tight shrink-0"
      >
        DVR
      </div>
      {showText && (
        <div className="leading-tight">
          <div className={'font-extrabold text-sm ' + (dark ? 'text-white' : 'text-slate-900 dark:text-white')}>
            DVR <span className="text-blue-600 dark:text-blue-400">Learning</span>
          </div>
          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Learning Made Easy
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. ERROR BOUNDARY
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }
  componentDidCatch(error, info) {
    console.error('DVR Learning ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Something went wrong</h2>
            <p className="text-xs text-slate-500 break-words">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"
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
// 4. SAMPLE / FALLBACK SEED DATA
// ============================================================================
const INITIAL_COURSES = [
  {
    id: 'c1',
    title: 'UGC NET Library & Information Science',
    category: 'Library Science',
    instructor: 'Dr. D. V. Rao',
    price: 1499,
    validityDays: 365,
    lessonsCount: 48,
    description: 'Complete Paper II coverage with recorded lectures, PYQs, and downloadable PDF notes.',
  },
  {
    id: 'c2',
    title: 'KVS / NVS Librarian Foundation Batch',
    category: 'Competitive Exams',
    instructor: 'Dr. D. V. Rao',
    price: 0,
    validityDays: 180,
    lessonsCount: 24,
    description: 'Free foundation batch covering Library Management, Classification, and Cataloguing basics.',
  },
];

const INITIAL_TESTS = [
  {
    id: 't1',
    title: 'UGC NET LIS — Full Mock Test 01',
    durationMins: 60,
    questionsCount: 50,
    category: 'Library Science',
    totalMarks: 100,
  },
  {
    id: 't2',
    title: 'DDC & CC Classification Practice Quiz',
    durationMins: 20,
    questionsCount: 20,
    category: 'Library Science',
    totalMarks: 40,
  },
];

const PERFORMANCE_DATA = [
  { label: 'Test 1', score: 62 },
  { label: 'Test 2', score: 71 },
  { label: 'Test 3', score: 68 },
  { label: 'Test 4', score: 80 },
  { label: 'Test 5', score: 86 },
];

// ============================================================================
// 5. PASSWORD & ACCOUNT SECURITY CARD (For Both Admins & Students)
// ============================================================================
function PasswordSecurityCard({ user, profile, showToast }) {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChangePassword = async () => {
    if (!auth?.currentUser) return showToast('Please sign in first.', 'error');
    if (newPass.length < 6) return showToast('Password must be at least 6 characters.', 'error');
    if (newPass !== confirmPass) return showToast('Passwords do not match.', 'error');
    setBusy(true);
    try {
      await updatePassword(auth.currentUser, newPass);
      setNewPass('');
      setConfirmPass('');
      showToast('Password updated successfully!');
    } catch (err) {
      if (err?.code === 'auth/requires-recent-login') {
        showToast('For security, please log out and sign in again before changing your password.', 'error');
      } else {
        showToast(err.message || 'Could not update password.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendResetEmail = async () => {
    const email = user?.email || profile?.email;
    if (!auth || !email) return showToast('No registered email found for this account.', 'error');
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email);
      showToast('Password reset link sent to ' + email);
    } catch (err) {
      showToast(err.message || 'Could not send reset email.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <KeyRound className="w-5 h-5 text-blue-600" />
        <h3 className="font-extrabold text-sm">Password & Account Security</h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <input
          type="password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          placeholder="New password (min 6 chars)"
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
        />
        <input
          type="password"
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          placeholder="Confirm new password"
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleChangePassword}
          disabled={busy}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
        >
          {busy ? 'Updating...' : 'Update Password'}
        </button>
        <button
          onClick={handleSendResetEmail}
          disabled={busy}
          className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
        >
          Send Reset Email
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 6. AUTH MODAL (1-TAP GOOGLE + EMAIL + SECURE ADMIN PORTAL)
// ============================================================================
function AuthModal({ mode, setMode, profile, onClose, onCompleteStudentAuth, onGrantAdmin, showToast }) {
  const [name, setName] = useState(profile?.name && profile.name !== 'Student Aspirant' ? profile.name : '');
  const [mobile, setMobile] = useState(profile?.mobile || '');
  const [targetExam, setTargetExam] = useState(profile?.targetExam || 'UGC NET & KVS Librarian');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!auth) return showToast('Add your Firebase config keys in src/App.jsx first.', 'error');
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      const u = res.user;
      await onCompleteStudentAuth(
        {
          name: u.displayName || name || 'Student Aspirant',
          email: u.email || '',
          mobile: mobile.trim(),
          targetExam: targetExam.trim() || 'UGC NET & KVS Librarian',
          role: 'student',
        },
        u.uid
      );
      showToast('Signed in with Google!');
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, new GoogleAuthProvider());
      } else if (err?.code === 'auth/unauthorized-domain') {
        showToast('Add this domain in Firebase Console → Authentication → Settings → Authorized domains.', 'error');
      } else {
        showToast(err.message || 'Google Sign-In failed.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!auth) return showToast('Add your Firebase config keys in src/App.jsx first.', 'error');
    if (!email.trim() || !password.trim()) return showToast('Enter both email and password.', 'error');
    setBusy(true);
    try {
      if (isSignUp) {
        const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await onCompleteStudentAuth(
          {
            name: name.trim() || email.split('@')[0],
            email: email.trim(),
            mobile: mobile.trim(),
            targetExam: targetExam.trim() || 'UGC NET & KVS Librarian',
            role: 'student',
          },
          res.user.uid
        );
        showToast('Account created & signed in!');
      } else {
        const res = await signInWithEmailAndPassword(auth, email.trim(), password);
        await onCompleteStudentAuth(
          {
            name: res.user.displayName || name.trim() || email.split('@')[0],
            email: res.user.email || email.trim(),
            mobile: mobile.trim(),
            targetExam: targetExam.trim() || 'UGC NET & KVS Librarian',
            role: 'student',
          },
          res.user.uid
        );
        showToast('Signed in successfully!');
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSignIn = async () => {
    if (!auth) return showToast('Add your Firebase config keys in src/App.jsx first.', 'error');
    if (!email.trim() || !password.trim()) return showToast('Enter your Admin email and password.', 'error');
    setBusy(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email.trim(), password);
      await onGrantAdmin(res.user);
    } catch (err) {
      showToast(err.message || 'Invalid Admin email or password.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!auth) return showToast('Add your Firebase config keys in src/App.jsx first.', 'error');
    if (!email.trim()) return showToast('Enter your registered email first.', 'error');
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset link sent to ' + email.trim() + '!');
    } catch (err) {
      showToast(err.message || 'Could not send reset email.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <DvrLogo size={36} showText={true} />
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
          {[
            { id: 'google', label: 'Google (Free)' },
            { id: 'email', label: 'Email' },
            { id: 'admin', label: 'Admin' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setMode(t.id)}
              className={
                'py-2 rounded-xl transition-all ' +
                (mode === t.id
                  ? t.id === 'admin'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500')
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {mode === 'google' && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 leading-relaxed">
              <strong>Instant Student Login:</strong> Sign in with Google in 1 tap to save enrolled courses, mock test scores, and progress across devices.
            </div>
            <div>
              <label className="font-bold text-slate-600 dark:text-slate-300">WhatsApp / Mobile Number (Optional)</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 dark:text-slate-300">Target Exam</label>
              <input
                type="text"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <button
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="w-full py-3 rounded-xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <span>{busy ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
          </div>
        )}

        {mode === 'email' && (
          <div className="space-y-3 text-xs">
            {isSignUp && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
            <button
              onClick={handleEmailAuth}
              disabled={busy}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm"
            >
              {busy ? 'Please wait...' : isSignUp ? 'Create Student Account' : 'Sign In'}
            </button>
            <div className="flex items-center justify-between pt-1">
              <button onClick={() => setIsSignUp(!isSignUp)} className="text-blue-600 font-bold hover:underline">
                {isSignUp ? 'Already have an account? Sign In' : 'New student? Sign Up'}
              </button>
              <button onClick={handleForgotPassword} className="text-slate-500 font-bold hover:underline">
                Forgot Password?
              </button>
            </div>
          </div>
        )}

        {mode === 'admin' && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 leading-relaxed">
              <strong>Secure Admin Portal:</strong> Sign in with your registered Administrator email and password. No passcode is displayed publicly.
            </div>
            <div>
              <label className="font-bold text-slate-600 dark:text-slate-300">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dvrlearning@gmail.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 dark:text-slate-300">Admin Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <button
              onClick={handleAdminSignIn}
              disabled={busy}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm"
            >
              {busy ? 'Verifying...' : 'Sign In as Administrator'}
            </button>
            <button onClick={handleForgotPassword} className="w-full text-center text-indigo-600 font-bold hover:underline pt-1">
              Forgot Admin Password? Send Reset Email
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 7. STUDENT PROFILE & ANALYTICS
// ============================================================================
function StudentProfileAnalytics({ user, profile, isAdmin, onOpenAdmin, onLogout, showToast }) {
  return (
    <div className="space-y-4 pb-24">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-xl">
            {(profile?.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg">{profile?.name || 'Student Aspirant'}</h2>
              {isAdmin && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black uppercase">
                  Admin
                </span>
              )}
            </div>
            <p className="text-xs text-blue-100">{user?.email || profile?.email || 'Not signed in'}</p>
            <p className="text-[11px] text-blue-200 mt-0.5">{profile?.targetExam || 'UGC NET & KVS Librarian'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-xl bg-white text-indigo-700 font-bold text-xs flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4" /> Admin Panel
            </button>
          )}
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="font-extrabold text-sm mb-3">Mock Test Performance Trend</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={PERFORMANCE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="score" stroke="#2563eb" fill="#93c5fd" fillOpacity={0.35} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <PasswordSecurityCard user={user} profile={profile} showToast={showToast} />
    </div>
  );
}

// ============================================================================
// 8. ADMIN PANEL (Courses + Students Directory Excluding Admins)
// ============================================================================
function AdminPanel({ courses, students, onAddCourse, onDeleteCourse, onToggleStudentBlock, onDeleteStudent, onClose, showToast }) {
  const [adminTab, setAdminTab] = useState('students');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Library Science');
  const [price, setPrice] = useState('0');
  const [searchTerm, setSearchTerm] = useState('');

  // Exclude admin accounts from the Student Directory
  const filteredStudents = useMemo(() => {
    return (students || [])
      .filter((s) => s.role !== 'admin' && !ADMIN_EMAILS.includes((s.email || '').toLowerCase()))
      .filter((s) => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return true;
        return (
          (s.name || '').toLowerCase().includes(q) ||
          (s.email || '').toLowerCase().includes(q) ||
          (s.mobile || '').toLowerCase().includes(q)
        );
      });
  }, [students, searchTerm]);

  const handleCreateCourse = async () => {
    if (!title.trim()) return showToast('Enter a course title.', 'error');
    await onAddCourse({
      title: title.trim(),
      category: category.trim() || 'Library Science',
      instructor: 'Dr. D. V. Rao',
      price: Number(price) || 0,
      validityDays: 365,
      lessonsCount: 1,
      description: 'Published from DVR Learning Admin Panel.',
    });
    setTitle('');
    setPrice('0');
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between bg-indigo-600 text-white rounded-3xl p-5 shadow-lg">
        <div>
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <Shield className="w-5 h-5" /> Administrator Panel
          </h2>
          <p className="text-xs text-indigo-100">Manage courses and student accounts securely</p>
        </div>
        <button onClick={onClose} className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold">
          Back to App
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setAdminTab('students')}
          className={
            'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ' +
            (adminTab === 'students' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800')
          }
        >
          <Users className="w-4 h-4" /> Students ({filteredStudents.length})
        </button>
        <button
          onClick={() => setAdminTab('courses')}
          className={
            'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ' +
            (adminTab === 'courses' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800')
          }
        >
          <BookOpen className="w-4 h-4" /> Courses ({courses.length})
        </button>
      </div>

      {adminTab === 'students' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student name, email, or phone..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
          </div>

          {filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No student accounts found yet. (Admin accounts are hidden from this list.)
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredStudents.map((st) => (
                <div
                  key={st.id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm flex items-center gap-2">
                      {st.name || 'Student'}
                      {st.blocked && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                          Blocked
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{st.email} {st.mobile ? `• ${st.mobile}` : ''}</div>
                    <div className="text-[11px] text-slate-400">{st.targetExam || 'UGC NET'}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onToggleStudentBlock(st)}
                      className={
                        'px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 ' +
                        (st.blocked ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800')
                      }
                    >
                      {st.blocked ? <><Check className="w-3.5 h-3.5" /> Give Access</> : <><Ban className="w-3.5 h-3.5" /> Block</>}
                    </button>
                    <button
                      onClick={() => onDeleteStudent(st.id)}
                      className="p-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {adminTab === 'courses' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-sm">Publish New Course</h3>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Course Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
              />
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price (0 for Free)"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
              />
            </div>
            <button
              onClick={handleCreateCourse}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Publish Course
            </button>
          </div>

          <div className="space-y-2.5">
            {courses.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm">{c.title}</div>
                  <div className="text-xs text-slate-500">
                    {c.category} • {Number(c.price) > 0 ? `₹${c.price}` : 'Free'}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteCourse(c.id)}
                  className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. MAIN PLATFORM
// ============================================================================
function DvrLearningPlatform() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('google');

  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [students, setStudents] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        const adminMatch = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
        setIsAdmin(adminMatch);
        setProfile({
          name: u.displayName || (adminMatch ? 'Administrator' : 'Student Aspirant'),
          email: u.email || '',
          role: adminMatch ? 'admin' : 'student',
          targetExam: 'UGC NET & KVS Librarian',
        });
      } else {
        setIsAdmin(false);
        setProfile(null);
        setShowAdminPanel(false);
      }
    });
    return () => unsub();
  }, []);

  // Firestore listeners
  useEffect(() => {
    if (!db) return;
    const unsubCourses = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'courses'), (snap) => {
      if (!snap.empty) {
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    });
    const unsubStudents = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'students'), (snap) => {
      setStudents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => {
      unsubCourses();
      unsubStudents();
    };
  }, []);

  const saveStudentProfile = async (data, uid) => {
    setProfile(data);
    setAuthModalOpen(false);
    // Do NOT add Admin accounts into the public students list
    if (data.role === 'admin' || ADMIN_EMAILS.includes((data.email || '').toLowerCase())) {
      return;
    }
    if (db && uid) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'students', uid),
        { ...data, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
  };

  const handleGrantAdmin = async (fbUser) => {
    setIsAdmin(true);
    setProfile({
      name: fbUser?.displayName || 'Administrator',
      email: fbUser?.email || 'dvrlearning@gmail.com',
      role: 'admin',
    });
    setAuthModalOpen(false);
    setShowAdminPanel(true);
    showToast('Welcome to the Admin Portal!');
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setShowAdminPanel(false);
    setActiveTab('home');
    showToast('Signed out.');
  };

  const handleAddCourse = async (courseData) => {
    if (db) {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'courses'), {
        ...courseData,
        createdAt: serverTimestamp(),
      });
    } else {
      setCourses((prev) => [{ id: 'c-' + Date.now(), ...courseData }, ...prev]);
    }
    showToast('Course published!');
  };

  const handleDeleteCourse = async (id) => {
    if (db) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'courses', id));
    } else {
      setCourses((prev) => prev.filter((c) => c.id !== id));
    }
    showToast('Course deleted.');
  };

  const handleToggleStudentBlock = async (st) => {
    if (!db) return;
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', st.id), {
      blocked: !st.blocked,
    });
    showToast(st.blocked ? 'Student access restored.' : 'Student blocked.');
  };

  const handleDeleteStudent = async (id) => {
    if (!db) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', id));
    showToast('Student deleted.');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <DvrLogo size={36} showText={true} />
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isAdmin) setShowAdminPanel(!showAdminPanel);
                else {
                  setAuthMode('admin');
                  setAuthModalOpen(true);
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-xs font-bold flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-600" /> Admin
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <button
                onClick={() => {
                  setShowAdminPanel(false);
                  setActiveTab('profile');
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Profile
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('google');
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4">
        {showAdminPanel && isAdmin ? (
          <AdminPanel
            courses={courses}
            students={students}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onToggleStudentBlock={handleToggleStudentBlock}
            onDeleteStudent={handleDeleteStudent}
            onClose={() => setShowAdminPanel(false)}
            showToast={showToast}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <div className="space-y-5 pb-24">
                <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-6 text-white shadow-xl">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold mb-3">
                    <Award className="w-3.5 h-3.5 text-amber-300" /> Learning Made Easy, Knowledge Made Accessible
                  </div>
                  <h1 className="text-2xl font-black leading-tight">
                    Crack UGC NET, KVS & Competitive Exams
                  </h1>
                  <p className="text-xs text-blue-100 mt-2 max-w-lg">
                    Structured video courses, downloadable PDF notes, live doubt sessions, and CBT mock tests.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-5">
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="px-5 py-2.5 rounded-xl bg-white text-blue-700 font-extrabold text-xs"
                    >
                      Explore Courses
                    </button>
                    {!user && (
                      <button
                        onClick={() => {
                          setAuthMode('google');
                          setAuthModalOpen(true);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs"
                      >
                        Free Student Login
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="font-extrabold text-base mb-3">Featured Courses</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {courses.map((c) => (
                      <div
                        key={c.id}
                        className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded-full">
                            {c.category}
                          </span>
                          <h3 className="font-extrabold text-sm mt-2.5">{c.title}</h3>
                          <p className="text-xs text-slate-500 mt-1">{c.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                          <span className="font-black text-blue-600">
                            {Number(c.price) > 0 ? `₹${c.price}` : 'FREE'}
                          </span>
                          <button
                            onClick={() => showToast('Opening ' + c.title)}
                            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                          >
                            View Course
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'courses' && (
              <div className="space-y-4 pb-24">
                <h2 className="font-extrabold text-lg">All Courses</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {courses.map((c) => (
                    <div
                      key={c.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-blue-600">{c.category}</span>
                        <span className="font-black text-sm text-blue-600">
                          {Number(c.price) > 0 ? `₹${c.price}` : 'FREE'}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm">{c.title}</h3>
                      <p className="text-xs text-slate-500">{c.description}</p>
                      <div className="text-[11px] text-slate-400">
                        Instructor: {c.instructor} • {c.validityDays || 365} days validity
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'tests' && (
              <div className="space-y-4 pb-24">
                <h2 className="font-extrabold text-lg">Mock Tests & Quizzes</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {INITIAL_TESTS.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                    >
                      <span className="text-[10px] font-bold uppercase text-indigo-600">{t.category}</span>
                      <h3 className="font-extrabold text-sm">{t.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t.durationMins} mins</span>
                        <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {t.questionsCount} Qs</span>
                      </div>
                      <button
                        onClick={() => showToast('Starting ' + t.title)}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                      >
                        Start Mock Test
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              user ? (
                <StudentProfileAnalytics
                  user={user}
                  profile={profile}
                  isAdmin={isAdmin}
                  onOpenAdmin={() => setShowAdminPanel(true)}
                  onLogout={handleLogout}
                  showToast={showToast}
                />
              ) : (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 space-y-4">
                  <Lock className="w-10 h-10 text-blue-600 mx-auto" />
                  <h2 className="font-extrabold text-lg">Sign in to view your Profile</h2>
                  <p className="text-xs text-slate-500">Save your courses, mock test progress, and manage your password securely.</p>
                  <button
                    onClick={() => {
                      setAuthMode('google');
                      setAuthModalOpen(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
                  >
                    Login / Sign Up
                  </button>
                </div>
              )
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-md mx-auto grid grid-cols-4 py-2">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'courses', label: 'Courses', icon: BookOpen },
            { id: 'tests', label: 'Tests', icon: ClipboardCheck },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !showAdminPanel;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setShowAdminPanel(false);
                  setActiveTab(item.id);
                }}
                className={
                  'flex flex-col items-center gap-1 py-1 text-[10px] font-bold ' +
                  (active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500')
                }
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Auth Modal */}
      {authModalOpen && (
        <AuthModal
          mode={authMode}
          setMode={setAuthMode}
          profile={profile}
          onClose={() => setAuthModalOpen(false)}
          onCompleteStudentAuth={saveStudentProfile}
          onGrantAdmin={handleGrantAdmin}
          showToast={showToast}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={
            'fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl ' +
            (toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white')
          }
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. DEFAULT EXPORT WITH ERROR BOUNDARY
// ============================================================================
export default function App() {
  return (
    <ErrorBoundary>
      <DvrLearningPlatform />
    </ErrorBoundary>
  );
}