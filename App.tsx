
import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Plus,
  Check,
  X,
  Loader2,
  ChevronRight,
  Search,
  Building,
  Upload,
  FileText,
  Briefcase,
  Wallet,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Download,
  Fingerprint,
  Scan,
  Database,
  SearchCode,
  Eye,
  AlertCircle,
  UserPlus,
  LogIn,
  ShieldAlert,
  UserCheck,
  Sparkles,
  Zap,
  Trash2,
  MapPin,
  Image as ImageIcon,
  Calculator,
  BookOpen,
  ClipboardList,
  CreditCard,
  UserCircle,
  Phone,
  Menu
} from 'lucide-react';
import {
  User,
  College,
  Application,
  CourseInfo,
  GradeData,
  SubjectScore
} from './types';

const API_BASE = "/api";

const PREDEFINED_COURSES = [
  "Computer Science Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "Electronics & Communication", "Information Technology",
  "MBBS", "BDS", "B.Pharm", "Nursing",
  "BBA", "MBA", "B.Com", "M.Com", "Chartered Accountancy",
  "B.A. English", "B.A. Psychology", "B.A. Economics", "B.A. History",
  "B.Sc. Physics", "B.Sc. Chemistry", "B.Sc. Mathematics", "B.Sc. Biology",
  "Law (LLB)", "Architecture (B.Arch)", "Design (B.Des)", "Hotel Management",
  "Journalism & Mass Comm", "Agriculture", "Data Science", "Artificial Intelligence"
];

const api = {
  request: async (endpoint: string, method = 'GET', body?: any) => {
    try {
      const options: RequestInit = {
        method,
        headers: { 'Content-Type': 'application/json' },
      };
      if (body) options.body = JSON.stringify(body);
      const res = await fetch(`${API_BASE}${endpoint}`, options);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error('API Error Response:', errorData);
        throw new Error(errorData.message || 'API Error');
      }
      return await res.json();
    } catch (err: any) {
      console.error('API Request Failed:', err);
      return { success: false, message: err.message };
    }
  }
};

const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    return data.success ? data.url : null;
  } catch (e) {
    return null;
  }
};

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const GradeDisplayCard = ({ title, data }: { title: string, data: GradeData }) => (
  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 md:p-8 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4 md:mb-6">
      <div>
        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">{title}</span>
        <h4 className="text-lg md:text-xl font-black text-slate-900 mt-2">{data.schoolName}</h4>
      </div>
      <div className="text-right">
        <p className="text-2xl md:text-3xl font-black text-indigo-600 leading-none">{data.percentage.toFixed(1)}%</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Percentage</p>
      </div>
    </div>
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 md:gap-3 mb-4 md:mb-6">
      {data.subjects.map((s, i) => (
        <div key={i} className="bg-slate-50 p-2 md:p-4 rounded-xl md:rounded-2xl text-center border border-slate-100/50">
          <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase truncate mb-1">{s.name}</p>
          <p className="text-xs md:text-sm font-black text-slate-900">{s.score}</p>
        </div>
      ))}
    </div>
    <div className="flex justify-between items-center pt-4 md:pt-6 border-t border-slate-100">
      <div className="flex gap-4 md:gap-8">
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total</p>
          <p className="text-base md:text-lg font-black text-slate-900">{data.total} <span className="text-[10px] text-slate-300">/ 500</span></p>
        </div>
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Average</p>
          <p className="text-base md:text-lg font-black text-slate-900">{data.average.toFixed(1)}</p>
        </div>
      </div>
      {data.marksheetFile && (
        <button
          onClick={() => {
            try {
              const parsed = JSON.parse(data.marksheetFile as string);
              if (parsed && parsed.url) {
                const win = window.open();
                if (win) {
                  win.document.write(`<iframe src="${parsed.url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                }
              } else {
                alert(`Cannot open marksheet: ${data.marksheetFile}`);
              }
            } catch (e) {
              alert(`Cannot open marksheet: ${data.marksheetFile}`);
            }
          }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase max-w-[120px] truncate">
            {(() => {
              try {
                return JSON.parse(data.marksheetFile as string).name || 'Document';
              } catch {
                return data.marksheetFile;
              }
            })()}
          </span>
        </button>
      )}
    </div>
  </div>
);

const ProfilePage = ({ user, onUpdate }: { user: User, onUpdate: (u: User) => void }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    district: user.district || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.district.trim()) {
      alert("Please enter the data in the field");
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(formData.name) || !/^[A-Za-z\s]+$/.test(formData.district)) {
      alert("Text field should contain only text");
      return;
    }
    if (!/^\+?[\d\s\-]+$/.test(formData.phone)) {
      alert("Numeric field should contain only numbers");
      return;
    }
    setLoading(true);
    const res = await api.request(`/user/${user.id}`, 'PUT', formData);
    if (res?.success) {
      onUpdate(res.user);
      alert("Profile updated successfully!");
    } else {
      alert(res?.message || "Update failed");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-20 animate-in fade-in duration-500">
      <div className="bg-white p-6 md:p-12 lg:p-20 rounded-3xl md:rounded-[4rem] shadow-2xl border border-slate-50">
        <div className="flex items-center gap-4 md:gap-6 mb-8 md:mb-12">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-indigo-600 rounded-2xl md:rounded-3xl flex items-center justify-center text-white shadow-xl">
            <UserCircle className="w-8 h-8 md:w-10 md:h-10" />
          </div>
          <div>
            <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter">My Profile</h2>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] md:text-xs mt-1">Manage your personal information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</p>
              <input
                className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 focus:ring-4 ring-indigo-50 transition-all"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</p>
              <input
                type="email"
                className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 focus:ring-4 ring-indigo-50 transition-all"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</p>
              <div className="relative">
                <Phone className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                <input
                  className="w-full p-4 md:p-6 pl-12 md:pl-14 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 focus:ring-4 ring-indigo-50 transition-all"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">District</p>
              <div className="relative">
                <MapPin className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                <input
                  className="w-full p-4 md:p-6 pl-12 md:pl-14 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 focus:ring-4 ring-indigo-50 transition-all"
                  value={formData.district}
                  onChange={e => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. Chennai"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-6 md:py-8 bg-indigo-600 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-xl shadow-2xl shadow-indigo-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="animate-spin w-6 h-6" /> : 'SAVE CHANGES'}
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminDashboard = ({ user }: { user: User }) => {
  const [apps, setApps] = useState<Application[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [editingCollege, setEditingCollege] = useState<string | null>(null);
  const [view, setView] = useState<'APPS' | 'COLLEGES'>('APPS');
  const [newAdminCreds, setNewAdminCreds] = useState<{ email: string, password: string } | null>(null);

  const [newCollege, setNewCollege] = useState<Partial<College>>({
    name: '',
    state: '',
    district: '',
    image: 'https://picsum.photos/seed/college/800/600',
    courses: [],
    totalSeats: 60,
    availableSeats: 60
  });
  const [otherCourse, setOtherCourse] = useState('');

  useEffect(() => { fetchData(); fetchColleges(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const endpoint = user.collegeId ? `/admin/applications?collegeId=${user.collegeId}` : '/admin/applications';
    const data = await api.request(endpoint);
    if (Array.isArray(data)) setApps(data);
    setLoading(false);
  };

  const fetchColleges = async () => {
    const data = await api.request('/colleges');
    if (Array.isArray(data)) setColleges(data);
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await api.request(`/application/${id}`, 'PUT', { status });
    if (res?.success) {
      alert(`Application ${status}`);
      fetchData();
      setSelectedApp(null);
    }
  };

  const toggleCourse = (courseName: string) => {
    const currentCourses = [...(newCollege.courses || [])];
    const index = currentCourses.findIndex(c => c.name === courseName);
    if (index > -1) {
      currentCourses.splice(index, 1);
    } else {
      currentCourses.push({ name: courseName, fee: 50000, image: `https://picsum.photos/seed/${courseName}/400/300` });
    }
    setNewCollege({ ...newCollege, courses: currentCourses });
  };

  const addOtherCourse = () => {
    if (!otherCourse.trim()) return;
    toggleCourse(otherCourse.trim());
    setOtherCourse('');
  };

  const handleAddCollege = async () => {
    if (!newCollege.name?.trim() || !newCollege.state?.trim() || !newCollege.district?.trim() || newCollege.totalSeats === undefined) {
      alert("Please enter the data in the field");
      return;
    }
    if (!/^[A-Za-z0-9\s\.,'\-&()]+$/.test(newCollege.name) || !/^[A-Za-z0-9\s\.,'\-&()]+$/.test(newCollege.state) || !/^[A-Za-z0-9\s\.,'\-&()]+$/.test(newCollege.district)) {
      alert("Text field should contain only text");
      return;
    }
    if (isNaN(Number(newCollege.totalSeats))) {
      alert("Numeric field should contain only numbers");
      return;
    }
    if (!newCollege.image || newCollege.image === 'Uploading...') {
      alert("Please upload the documents");
      return;
    }

    if (editingCollege) {
      const res = await api.request(`/colleges/${editingCollege}`, 'PUT', {
        ...newCollege,
        availableSeats: newCollege.totalSeats // Reset available seats if total changes for demo
      });
      if (res?.success) {
        alert("College Updated Successfully");
        setShowAddCollege(false);
        setEditingCollege(null);
        setNewCollege({ name: '', state: '', district: '', image: 'https://picsum.photos/seed/college/800/600', courses: [], totalSeats: 60, availableSeats: 60 });
        fetchColleges();
      }
    } else {
      const res = await api.request('/colleges', 'POST', {
        ...newCollege,
        id: `COL-${Date.now()}`,
        courses: newCollege.courses,
        availableSeats: newCollege.totalSeats
      });
      if (res?.success) {
        setShowAddCollege(false);
        setNewCollege({ name: '', state: '', district: '', image: 'https://picsum.photos/seed/college/800/600', courses: [], totalSeats: 60, availableSeats: 60 });
        fetchColleges();
        if (res.adminCreds) {
          setNewAdminCreds(res.adminCreds);
        } else {
          alert("College Added Successfully");
        }
      }
    }
  };

  const deleteCollege = async (id: string) => {
    if (!confirm("Are you sure you want to delete this college?")) return;
    const res = await api.request(`/colleges/${id}`, 'DELETE');
    if (res?.success) {
      alert("College Deleted");
      fetchColleges();
    }
  };

  const startEdit = (college: College) => {
    setNewCollege(college);
    setEditingCollege(college.id);
    setShowAddCollege(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600 w-12 h-12" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-16 animate-in fade-in duration-500">
      <div className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-2 tracking-tight">Institutional Intake Control</h1>
          <div className="flex items-center gap-2 md:gap-4">
            <p className="text-xs md:text-slate-500 font-medium">
              {user.collegeId ? `Managing applications for your institution.` : 'System-wide admission oversight.'}
            </p>
            {user.collegeId && (
              <div className="flex items-center gap-2 px-3 md:px-4 py-1 md:py-1.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
                <Building className="w-3 h-3 md:w-4 md:h-4" />
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest">
                  Seats: {colleges.find(c => c.id === user.collegeId)?.availableSeats} / {colleges.find(c => c.id === user.collegeId)?.totalSeats}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2 md:gap-4 w-full md:w-auto">
          {!user.collegeId && (
            <div className="flex bg-slate-100 p-1 rounded-xl md:rounded-2xl flex-1 md:flex-none">
              <button
                onClick={() => setView('APPS')}
                className={`flex-1 md:px-6 py-2 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${view === 'APPS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Applications
              </button>
              <button
                onClick={() => setView('COLLEGES')}
                className={`flex-1 md:px-6 py-2 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${view === 'COLLEGES' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Institutions
              </button>
            </div>
          )}
          {!user.collegeId && (
            <button
              onClick={() => {
                setEditingCollege(null);
                setNewCollege({ name: '', state: '', district: '', image: '', courses: [] });
                setShowAddCollege(true);
              }}
              className="px-4 md:px-8 py-3 md:py-4 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-sm flex items-center gap-2 shadow-xl shadow-indigo-100 hover:scale-105 transition-all"
            >
              <Plus className="w-4 h-4 md:w-5 md:h-5" /> ADD COLLEGE
            </button>
          )}
        </div>
      </div>

      {showAddCollege && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-6">
          <div className="bg-white w-full max-w-4xl rounded-3xl md:rounded-[3rem] shadow-2xl p-6 md:p-12 animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 md:mb-8">
              <h2 className="text-xl md:text-3xl font-black text-slate-900 tracking-tighter">{editingCollege ? 'Update Institution' : 'New Institution'}</h2>
              <button onClick={() => setShowAddCollege(false)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-6 md:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <input placeholder="College Name" className="w-full h-fit p-4 md:p-5 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none font-bold text-sm md:text-base" value={newCollege.name} onChange={e => setNewCollege({ ...newCollege, name: e.target.value })} />
                <label className={`block p-6 border-2 border-dashed rounded-xl md:rounded-2xl text-center cursor-pointer transition-all ${newCollege.image && newCollege.image !== 'Uploading...' ? 'bg-emerald-50 border-emerald-200' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <Upload className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">
                    {newCollege.image ? (newCollege.image === 'Uploading...' ? 'Uploading...' : 'Image Uploaded!') : 'Upload College Profile Image'}
                  </p>
                  <input type="file" className="hidden" accept="image/*" onChange={async e => {
                    if (e.target.files && e.target.files[0]) {
                      setNewCollege({ ...newCollege, image: 'Uploading...' });
                      const url = await uploadFile(e.target.files[0]);
                      if (url) setNewCollege({ ...newCollege, image: url });
                      else alert('Upload failed');
                    }
                  }} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <input placeholder="State" className="w-full p-4 md:p-5 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none font-bold text-sm md:text-base" value={newCollege.state} onChange={e => setNewCollege({ ...newCollege, state: e.target.value })} />
                <input placeholder="District" className="w-full p-4 md:p-5 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none font-bold text-sm md:text-base" value={newCollege.district} onChange={e => setNewCollege({ ...newCollege, district: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Seat Capacity</p>
                <input type="number" placeholder="e.g. 60, 120" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newCollege.totalSeats} onChange={e => setNewCollege({ ...newCollege, totalSeats: parseInt(e.target.value) || 0 })} />
              </div>

              <div className="space-y-4">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Courses Offered</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PREDEFINED_COURSES.map(course => (
                    <button
                      key={course}
                      onClick={() => toggleCourse(course)}
                      className={`p-4 rounded-xl text-xs font-bold border transition-all text-left ${newCollege.courses?.find(c => c.name === course) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-indigo-200'}`}
                    >
                      {course}
                    </button>
                  ))}
                </div>
                <div className="flex gap-4 mt-6">
                  <input
                    placeholder="Other Course Name"
                    className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none font-bold text-sm"
                    value={otherCourse}
                    onChange={e => setOtherCourse(e.target.value)}
                  />
                  <button onClick={addOtherCourse} className="px-6 py-4 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest">Add Custom</button>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Course Fees</p>
                {newCollege.courses?.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <span className="font-bold text-sm text-slate-700">{c.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-400">₹</span>
                      <input
                        type="number"
                        className="w-32 p-2 bg-white border border-slate-100 rounded-lg outline-none font-bold text-sm"
                        value={c.fee}
                        onChange={e => {
                          const courses = [...(newCollege.courses || [])];
                          courses[i].fee = parseInt(e.target.value) || 0;
                          setNewCollege({ ...newCollege, courses });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={handleAddCollege} className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-indigo-100 mt-4">
                {editingCollege ? 'UPDATE INSTITUTION' : 'REGISTER INSTITUTION'}
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'APPS' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
          <div className="lg:col-span-4 bg-white rounded-3xl md:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-black text-slate-900 text-[10px] md:text-xs uppercase tracking-widest">Student Queue</h3>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[8px] md:text-[10px] font-black">{apps.length} Total</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-[400px] md:max-h-[600px] overflow-y-auto">
              {apps.map(app => (
                <div
                  key={app.id}
                  onClick={() => setSelectedApp(app)}
                  className={`p-6 md:p-8 flex justify-between items-center cursor-pointer transition-colors ${selectedApp?.id === app.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                >
                  <div>
                    <p className="font-black text-slate-900 text-xs md:text-sm">{app.userName}</p>
                    <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase mt-0.5">{app.course} • {app.collegeName}</p>
                  </div>
                  <ChevronRight className={`w-3 h-3 md:w-4 md:h-4 transition-transform ${selectedApp?.id === app.id ? 'translate-x-1 text-indigo-600' : 'text-slate-300'}`} />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedApp ? (
              <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right duration-300">
                <div className="bg-white rounded-3xl md:rounded-[3rem] border border-slate-100 shadow-xl p-6 md:p-10">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-6 md:mb-10 pb-6 md:pb-10 border-b border-slate-100 gap-4">
                    <div>
                      <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-1">{selectedApp.userName}</h2>
                      <p className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest">{selectedApp.course} @ {selectedApp.collegeName}</p>
                    </div>
                    <div className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl font-black text-[8px] md:text-[10px] uppercase tracking-widest ${selectedApp.paymentStatus === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      Reservation Fee: {selectedApp.paymentStatus}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:gap-8">
                    {!user.collegeId ? (
                      <div className="bg-slate-50 p-6 md:p-10 rounded-2xl md:rounded-[2.5rem] border border-slate-100 text-center">
                        <ShieldAlert className="w-12 h-12 md:w-16 md:h-16 text-indigo-600 mx-auto mb-4 md:mb-6 opacity-40" />
                        <h4 className="text-xl md:text-2xl font-black text-slate-900 mb-2">System Oversight Mode</h4>
                        <p className="text-xs md:text-sm text-slate-500 font-medium">As a system administrator, you have view-only access to basic application details. Academic records and approval controls are reserved for institutional administrators.</p>
                      </div>
                    ) : (
                      <>
                        <GradeDisplayCard title="10th Standard" data={selectedApp.marks10th} />
                        <GradeDisplayCard title="12th Standard" data={selectedApp.marks12th} />
                      </>
                    )}
                  </div>

                  {user.collegeId && selectedApp.status === 'PENDING' ? (
                    <div className="mt-8 md:mt-12 flex flex-col sm:flex-row gap-3 md:gap-4">
                      <button onClick={() => updateStatus(selectedApp.id, 'APPROVED')} className="flex-1 py-4 md:py-6 bg-emerald-500 text-white rounded-2xl md:rounded-3xl font-black shadow-lg shadow-emerald-100 hover:scale-[1.02] transition-all text-sm md:text-base">APPROVE ADMISSION</button>
                      <button onClick={() => updateStatus(selectedApp.id, 'REJECTED')} className="flex-1 py-4 md:py-6 bg-slate-900 text-white rounded-2xl md:rounded-3xl font-black hover:scale-[1.02] transition-all text-sm md:text-base">REJECT</button>
                    </div>
                  ) : user.collegeId && selectedApp.status !== 'PENDING' ? (
                    <div className="mt-8 md:mt-12 p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl text-center">
                      <p className="font-black text-slate-400 uppercase tracking-widest text-sm md:text-base">Status: <span className={selectedApp.status === 'APPROVED' ? 'text-emerald-600' : 'text-slate-900'}>{selectedApp.status}</span></p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="h-[300px] md:h-[600px] border-2 border-dashed border-slate-200 rounded-3xl md:rounded-[3rem] flex flex-col items-center justify-center text-slate-400 text-center px-6 md:px-10">
                <ClipboardList className="w-12 h-12 md:w-20 md:h-20 mb-4 md:mb-6 opacity-20" />
                <p className="text-xl md:text-2xl font-black text-slate-900/40">Select a candidate profile</p>
                <p className="max-w-xs font-medium mt-2 text-xs md:text-sm">Click on a student from the queue to review their academic records.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {colleges.map(college => (
            <div key={college.id} className="bg-white rounded-3xl md:rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all group">
              <div className="h-40 md:h-48 bg-slate-100 relative">
                <img src={college.image} className="w-full h-full object-cover" alt={college.name} />
                <div className="absolute top-3 right-3 flex gap-2">
                  <button onClick={() => startEdit(college)} className="p-2 md:p-3 bg-white/90 backdrop-blur rounded-lg md:rounded-xl text-indigo-600 shadow-lg hover:scale-110 transition-all"><BookOpen className="w-3.5 h-3.5 md:w-4 md:h-4" /></button>
                  <button onClick={() => deleteCollege(college.id)} className="p-2 md:p-3 bg-white/90 backdrop-blur rounded-lg md:rounded-xl text-red-600 shadow-lg hover:scale-110 transition-all"><Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" /></button>
                </div>
              </div>
              <div className="p-6 md:p-8">
                <h3 className="text-lg md:text-xl font-black text-slate-900 mb-1 md:mb-2">{college.name}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 md:mb-6">{college.district}, {college.state}</p>

                <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6">
                  <div className="p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl border border-slate-100">
                    <p className="text-[7px] md:text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Available Seats</p>
                    <p className="text-lg md:text-xl font-black text-indigo-600">{college.availableSeats}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl border border-slate-100">
                    <p className="text-[7px] md:text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Capacity</p>
                    <p className="text-lg md:text-xl font-black text-slate-900">{college.totalSeats}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Courses Offered:</p>
                  <div className="flex flex-wrap gap-2">
                    {college.courses.map((course, idx) => (
                      <span key={idx} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-bold text-slate-600">
                        {course.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{college.courses.length} Courses</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {college.id}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {newAdminCreds && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-6">
          <div className="bg-white w-full max-w-md rounded-3xl md:rounded-[3rem] shadow-2xl p-6 md:p-10 animate-in zoom-in duration-300 relative text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-emerald-100 text-emerald-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-2">College Registered!</h3>
            <p className="text-sm md:text-base font-medium text-slate-500 mb-8">
              A dedicated administrator account has been generated. Please store these credentials securely as they will only be shown once.
            </p>
            <div className="space-y-4 mb-8">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Admin Email</p>
                <p className="font-bold text-slate-900 break-all">{newAdminCreds.email}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Temporary Password</p>
                <p className="font-bold text-slate-900">{newAdminCreds.password}</p>
              </div>
            </div>
            <button
              onClick={() => setNewAdminCreds(null)}
              className="w-full py-4 md:py-5 bg-slate-900 text-white rounded-2xl md:rounded-3xl font-black text-sm md:text-base shadow-xl hover:bg-slate-800 transition-colors"
            >
              I HAVE SAVED THESE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const GetCollegePage = ({ user, college, selectedCourse, onComplete }: any) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const [formData, setFormData] = useState({
    studentName: user?.name || '',
    priority: '1',
    school10th: '',
    school12th: '',
    marksheet10thFile: '',
    marksheet12thFile: '',
    marksheet10thFileName: '',
    marksheet12thFileName: '',
    marks10th: Array(5).fill(0),
    marks12th: Array(5).fill(0)
  });

  const calculateGrades = (marks: number[]) => {
    const total = marks.reduce((a, b) => a + b, 0);
    return {
      total,
      average: total / 5,
      percentage: (total / 500) * 100
    };
  };

  const handleFinalSubmit = async () => {
    if (formData.marks12th.some(m => m === 0)) {
      alert("Please enter the data in the field");
      return;
    }
    if (!formData.marksheet12thFile) {
      alert("Please upload the documents");
      return;
    }
    setLoading(true);
    const m10 = calculateGrades(formData.marks10th);
    const m12 = calculateGrades(formData.marks12th);

    const application: Application = {
      id: `APP-${Date.now()}`,
      userId: user.id,
      userName: formData.studentName,
      collegeId: college.id,
      collegeName: college.name,
      course: selectedCourse.name,
      priority: formData.priority,
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      amount: selectedCourse.fee,
      date: new Date().toLocaleDateString(),
      marks10th: {
        schoolName: formData.school10th,
        subjects: formData.marks10th.map((s, i) => ({ name: `Subject ${i + 1}`, score: s })),
        ...m10,
        marksheetFile: formData.marksheet10thFile
      },
      marks12th: {
        schoolName: formData.school12th,
        subjects: formData.marks12th.map((s, i) => ({ name: `Subject ${i + 1}`, score: s })),
        ...m12,
        marksheetFile: formData.marksheet12thFile
      }
    };

    const res = await api.request('/apply', 'POST', application);
    if (res?.success) setStep(4);
    else alert("Submission failed. Please check connection.");
    setLoading(false);
  };

  const MarksFields = ({ values, onChange }: any) => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        {values.map((val: number, i: number) => (
          <div key={i}>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Subject {i + 1}</p>
            <input
              type="number" max="99" min="0"
              className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 ring-indigo-50 font-black text-center text-lg transition-all"
              value={val === 0 ? '' : val}
              placeholder="00"
              onInput={(e: any) => {
                if (e.target.value.length > 2) e.target.value = e.target.value.slice(0, 2);
              }}
              onChange={(e) => {
                const newMarks = [...values];
                newMarks[i] = Math.min(99, Math.max(0, parseInt(e.target.value) || 0));
                onChange(newMarks);
              }}
            />
          </div>
        ))}
      </div>
      <div className="bg-indigo-600 rounded-3xl md:rounded-[2.5rem] p-6 md:p-10 flex flex-col md:flex-row justify-around items-center text-white shadow-xl shadow-indigo-100 gap-6 md:gap-0">
        <div className="text-center">
          <p className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em] mb-1 md:mb-2">Aggregate Total</p>
          <p className="text-4xl md:text-5xl font-black">{values.reduce((a: number, b: number) => a + b, 0)} <span className="text-xs md:text-sm font-medium opacity-50">/ 500</span></p>
        </div>
        <div className="w-full md:w-px h-px md:h-16 bg-white/20 md:bg-white/10 block"></div>
        <div className="text-center">
          <p className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em] mb-1 md:mb-2">Calculated Percentage</p>
          <p className="text-4xl md:text-5xl font-black">{((values.reduce((a: number, b: number) => a + b, 0) / 500) * 100).toFixed(1)}<span className="text-xs md:text-sm font-medium opacity-50">%</span></p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-20 animate-in fade-in duration-500">
      <div className="mb-10 md:mb-16 text-center">
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-2 md:mb-4 tracking-tighter">Admission Intake Form</h1>
        <p className="text-sm md:text-xl text-slate-400 font-bold uppercase tracking-widest">{college.name} • {selectedCourse.name}</p>
      </div>

      <div className="flex justify-center mb-20 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-2.5 rounded-full transition-all duration-700 ${step >= i ? 'bg-indigo-600 w-32' : 'bg-slate-200 w-12'}`}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="bg-white p-6 md:p-16 rounded-3xl md:rounded-[4rem] shadow-2xl border border-slate-50 animate-in slide-in-from-bottom duration-500">
          <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-10">
            <div className="w-10 h-10 md:w-14 md:h-14 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600"><UserCheck className="w-5 h-5 md:w-7 md:h-7" /></div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900">Student Profile</h2>
          </div>
          <div className="space-y-4 md:space-y-8">
            <input placeholder="Full Legal Name" className="w-full p-4 md:p-7 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[2.5rem] outline-none font-bold text-sm md:text-lg" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} />
            <select 
              className="w-full p-4 md:p-7 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[2.5rem] outline-none font-bold text-sm md:text-lg text-slate-600"
              value={formData.priority}
              onChange={e => setFormData({ ...formData, priority: e.target.value })}
            >
              <option value="1">Priority 1 (First Choice)</option>
              <option value="2">Priority 2 (Second Choice)</option>
              <option value="3">Priority 3 (Third Choice)</option>
            </select>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
              <input placeholder="10th Grade School Name" className="w-full p-4 md:p-7 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[2.5rem] outline-none font-bold text-sm md:text-base" value={formData.school10th} onChange={e => setFormData({ ...formData, school10th: e.target.value })} />
              <input placeholder="12th Grade School Name" className="w-full p-4 md:p-7 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[2.5rem] outline-none font-bold text-sm md:text-base" value={formData.school12th} onChange={e => setFormData({ ...formData, school12th: e.target.value })} />
            </div>
            <button onClick={() => {
              if (!formData.studentName.trim() || !formData.school10th.trim() || !formData.school12th.trim()) {
                alert("Please enter the data in the field");
                return;
              }
              if (!/^[A-Za-z\s]+$/.test(formData.studentName) || !/^[A-Za-z\s]+$/.test(formData.school10th) || !/^[A-Za-z\s]+$/.test(formData.school12th)) {
                alert("Text field should contain only text");
                return;
              }
              setStep(2);
            }} className="w-full py-4 md:py-8 bg-indigo-600 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-2xl shadow-xl shadow-indigo-100">Continue</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white p-6 md:p-16 rounded-3xl md:rounded-[4rem] shadow-2xl border border-slate-50 animate-in slide-in-from-bottom duration-500">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-6 md:mb-8 flex items-center gap-2 md:gap-3"><Calculator className="w-6 h-6 md:w-8 md:h-8 text-indigo-600" /> 10th Standard Marks</h2>
          <MarksFields values={formData.marks10th} onChange={(v: any) => setFormData({ ...formData, marks10th: v })} />
          <div className="mt-8 md:mt-12">
            <label className={`block p-8 md:p-12 border-2 border-dashed rounded-3xl md:rounded-[3rem] text-center cursor-pointer transition-all ${formData.marksheet10thFileName ? 'bg-emerald-50 border-emerald-200' : 'border-slate-100 hover:bg-slate-50'}`}>
              <Upload className="w-10 h-10 md:w-14 md:h-14 mx-auto mb-3 md:mb-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formData.marksheet10thFileName || "Upload 10th Marksheet"}</p>
              <input type="file" className="hidden" accept="image/*,.pdf" onChange={async e => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  setFormData({ ...formData, marksheet10thFileName: 'Uploading...' });
                  const url = await uploadFile(file);
                  if (url) {
                    setFormData({ ...formData, marksheet10thFileName: file.name, marksheet10thFile: JSON.stringify({ name: file.name, url }) });
                  } else {
                    setFormData({ ...formData, marksheet10thFileName: 'Upload Failed' });
                  }
                }
              }} />
            </label>
          </div>
          <button onClick={() => {
            if (formData.marks10th.some(m => m === 0)) {
              alert("Please enter the data in the field");
              return;
            }
            if (!formData.marksheet10thFile) {
              alert("Please upload the documents");
              return;
            }
            setStep(3);
          }} className="w-full mt-8 md:mt-12 py-4 md:py-8 bg-indigo-600 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-2xl shadow-xl shadow-indigo-100">Next: 12th Grade</button>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white p-6 md:p-16 rounded-3xl md:rounded-[4rem] shadow-2xl border border-slate-50 animate-in slide-in-from-bottom duration-500">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-6 md:mb-8 flex items-center gap-2 md:gap-3"><BookOpen className="w-6 h-6 md:w-8 h-8 text-indigo-600" /> 12th Standard Marks</h2>
          <MarksFields values={formData.marks12th} onChange={(v: any) => setFormData({ ...formData, marks12th: v })} />
          <div className="mt-8 md:mt-12">
            <label className={`block p-8 md:p-12 border-2 border-dashed rounded-3xl md:rounded-[3rem] text-center cursor-pointer transition-all ${formData.marksheet12thFileName ? 'bg-emerald-50 border-emerald-200' : 'border-slate-100 hover:bg-slate-50'}`}>
              <Upload className="w-10 h-10 md:w-14 md:h-14 mx-auto mb-3 md:mb-4 text-slate-300" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formData.marksheet12thFileName || "Upload 12th Marksheet"}</p>
              <input type="file" className="hidden" accept="image/*,.pdf" onChange={async e => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  setFormData({ ...formData, marksheet12thFileName: 'Uploading...' });
                  const url = await uploadFile(file);
                  if (url) {
                    setFormData({ ...formData, marksheet12thFileName: file.name, marksheet12thFile: JSON.stringify({ name: file.name, url }) });
                  } else {
                    setFormData({ ...formData, marksheet12thFileName: 'Upload Failed' });
                  }
                }
              }} />
            </label>
          </div>
          <button onClick={handleFinalSubmit} disabled={loading} className="w-full mt-8 md:mt-12 py-4 md:py-8 bg-slate-900 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-2xl shadow-xl flex items-center justify-center gap-3">
            {loading ? <Loader2 className="animate-spin" /> : 'Final Submit'}
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="bg-white p-8 md:p-24 rounded-3xl md:rounded-[5rem] text-center shadow-2xl border border-slate-50 animate-in zoom-in duration-500">
          <div className="w-24 h-24 md:w-36 md:h-36 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 md:mb-12"><CheckCircle2 className="w-12 h-12 md:w-20 md:h-20" /></div>
          <h2 className="text-3xl md:text-6xl font-black text-slate-900 mb-4 md:mb-6">Application Submitted</h2>
          <p className="text-lg md:text-2xl text-slate-400 font-medium mb-10 md:mb-16">Your academic profile has been logged. You will be notified once the institution reviews your records.</p>
          <button onClick={() => onComplete()} className="px-10 md:px-20 py-4 md:py-8 bg-indigo-600 text-white rounded-2xl md:rounded-[3rem] font-black text-xl md:text-3xl shadow-xl md:shadow-2xl">Return to Portal</button>
        </div>
      )}

      {showPayment && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-lg rounded-[5rem] shadow-2xl p-20 text-center animate-in zoom-in duration-300">
            <CreditCard className="w-56 h-56 text-indigo-600 mx-auto mb-10" />
            <h4 className="text-5xl font-black text-slate-900 mb-2">₹{selectedCourse.fee.toLocaleString()}</h4>
            <p className="text-slate-400 font-bold mb-12">Secure Payment via Razorpay</p>
            <button onClick={() => window.location.reload()} className="w-full py-7 bg-slate-900 text-white rounded-[2.5rem] font-black text-xl">Done</button>
          </div>
        </div>
      )}
    </div>
  );
};

const LoginPage = ({ onLoginSuccess }: any) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (isLogin) {
      if (!email.trim() || !password.trim()) {
        alert("Please enter the data in the field");
        return;
      }
    } else {
      if (!name.trim() || !email.trim() || !password.trim() || !phone.trim() || !district.trim()) {
        alert("Please enter the data in the field");
        return;
      }
      if (!/^[A-Za-z\s]+$/.test(name) || !/^[A-Za-z\s]+$/.test(district)) {
        alert("Text field should contain only text");
        return;
      }
      if (!/^\+?[\d\s\-]+$/.test(phone)) {
        alert("Numeric field should contain only numbers");
        return;
      }
    }
    const endpoint = isLogin ? '/verify-login' : '/register';
    const payload = isLogin ? { email, password } : { name, email, password, phone, district };
    const res = await api.request(endpoint, 'POST', payload);
    if (res?.success) onLoginSuccess(res.user);
    else alert(res?.message || 'Access Denied');
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 md:p-6 bg-slate-50">
      <div className="bg-white w-full max-w-5xl rounded-3xl md:rounded-[4rem] shadow-2xl overflow-hidden flex flex-col md:flex-row shadow-indigo-100/50">
        {/* Left Side: Brand & Visuals */}
        <div className="md:w-1/2 bg-indigo-600 p-8 pt-12 pb-16 md:p-20 text-white flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none flex items-center justify-center translate-x-1/4">
            <Scan className="w-full h-full scale-150 md:scale-[2] rotate-12" />
          </div>
          <div className="relative z-10 text-center md:text-left">
            <Fingerprint className="w-16 h-16 md:w-24 md:h-24 mb-6 md:mb-10 opacity-80 mx-auto md:mx-0" />
            <h1 className="text-4xl md:text-7xl font-black tracking-tight md:tracking-tighter mb-4 md:mb-6 leading-[1.1] md:leading-[0.9]">Admission <br className="hidden md:block" />Gateway.</h1>
            <p className="text-base md:text-2xl font-medium opacity-80 max-w-xs mx-auto md:mx-0">Universal digital portal for verified academic intake.</p>
            <div className="mt-8 md:mt-16 flex flex-wrap justify-center md:justify-start gap-2 md:gap-4">
              <button onClick={() => { setEmail('student@campusly.com'); setPassword('student123'); setIsLogin(true); }} className="px-4 md:px-6 py-2.5 md:py-3 bg-white/20 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all border border-white/20 shadow-sm backdrop-blur-sm">Student</button>
              <button onClick={() => { setEmail('admin@campusly.com'); setPassword('admin123'); setIsLogin(true); }} className="px-4 md:px-6 py-2.5 md:py-3 bg-white/20 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all border border-white/20 shadow-sm backdrop-blur-sm">Admin</button>
              <button onClick={() => { setEmail('mit@admin.com'); setPassword('mit123'); setIsLogin(true); }} className="px-4 md:px-6 py-2.5 md:py-3 bg-white/20 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all border border-white/20 shadow-sm backdrop-blur-sm">MIT</button>
              <button onClick={() => { setEmail('stanford@admin.com'); setPassword('stanford123'); setIsLogin(true); }} className="px-4 md:px-6 py-2.5 md:py-3 bg-white/20 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all border border-white/20 shadow-sm backdrop-blur-sm">Stanford</button>
            </div>
          </div>
        </div>
        {/* Right Side: Form */}
        <div className="md:w-1/2 p-8 md:p-20 flex flex-col justify-center">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-1 md:mb-2 tracking-tighter">{isLogin ? 'Welcome Back.' : 'Join Us.'}</h2>
          <p className="text-slate-400 font-bold mb-8 md:mb-12 text-sm md:text-base">{isLogin ? 'Sign in to access your portal.' : 'Create your student profile.'}</p>
          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            {!isLogin && (
              <>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</p>
                  <input placeholder="As per documents" className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-sm md:text-base" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone</p>
                    <input placeholder="+91..." className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-sm md:text-base" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">District</p>
                    <input placeholder="City/District" className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-sm md:text-base" value={district} onChange={e => setDistrict(e.target.value)} />
                  </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</p>
              <input type="email" placeholder="email@example.com" className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 text-sm md:text-base" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Keyphrase</p>
              <input type="password" placeholder="••••••••" className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none font-bold text-slate-900 text-sm md:text-base" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button className="w-full py-6 md:py-8 bg-indigo-600 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-xl shadow-2xl shadow-indigo-100 hover:scale-[1.02] transition-all">
              {isLogin ? 'Enter Gateway' : 'Register Profile'}
            </button>
          </form>
          <button onClick={() => setIsLogin(!isLogin)} className="mt-8 md:mt-10 text-xs md:text-sm font-black text-indigo-600 hover:underline">
            {isLogin ? "Don't have a profile? Register Now" : "Already have a profile? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ScholarshipsPage = () => (
  <div className="animate-in fade-in duration-700">
    <div className="bg-campusly-gradient text-white pt-24 md:pt-40 pb-32 md:pb-56 px-6 text-center">
      <h1 className="text-4xl md:text-8xl font-black mb-4 md:mb-6 tracking-tighter">Scholarships</h1>
      <p className="text-lg md:text-2xl opacity-70 font-medium">Discover financial aid opportunities for your education</p>
    </div>
    <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-16 md:-mt-32 mb-20 md:mb-40">
      <div className="bg-white p-6 md:p-20 rounded-3xl md:rounded-[5rem] shadow-3xl border border-slate-50">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 md:mb-16 tracking-tighter">Available Scholarships</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {[
            { title: 'Merit-Based Scholarship', amount: 'Up to ₹50,000 per year', eligibility: 'Minimum 90% in 12th grade', deadline: 'March 31, 2024', desc: 'Rewards academic excellence with financial support for deserving students.' },
            { title: 'Need-Based Scholarship', amount: 'Up to ₹75,000 per year', eligibility: 'Family income below ₹5 lakhs', deadline: 'April 15, 2024', desc: 'Supports students from economically disadvantaged backgrounds.' },
            { title: 'Sports Scholarship', amount: 'Up to ₹30,000 per year', eligibility: 'State/National level sports achievements', deadline: 'May 1, 2024', desc: 'Encourages talented athletes to pursue higher education.' },
            { title: 'Minority Scholarship', amount: 'Up to ₹60,000 per year', eligibility: 'Students from minority communities', deadline: 'April 30, 2024', desc: 'Promotes education among minority communities.' }
          ].map((s, i) => (
            <div key={i} className="p-6 md:p-10 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[3rem] hover:bg-white hover:shadow-xl transition-all group">
              <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-3 md:mb-4">{s.title}</h3>
              <div className="space-y-1 md:space-y-2 mb-4 md:mb-6">
                <p className="text-xs md:text-sm font-bold text-slate-600"><span className="text-indigo-600">Amount:</span> {s.amount}</p>
                <p className="text-xs md:text-sm font-bold text-slate-600"><span className="text-indigo-600">Eligibility:</span> {s.eligibility}</p>
                <p className="text-xs md:text-sm font-bold text-slate-600"><span className="text-indigo-600">Deadline:</span> {s.deadline}</p>
              </div>
              <p className="text-xs md:text-sm text-slate-400 font-medium mb-6 md:mb-8 leading-relaxed">{s.desc}</p>
              <button className="w-full py-3 md:py-4 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-xs md:text-sm shadow-lg shadow-indigo-100 group-hover:scale-105 transition-all">Apply Now</button>
            </div>
          ))}
        </div>

        <div className="mt-20 md:mt-32 grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20">
          <div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 md:mb-10 tracking-tighter">Eligibility Criteria</h2>
            <div className="space-y-6 md:space-y-8">
              <div>
                <h4 className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest mb-3 md:mb-4">General Requirements:</h4>
                <ul className="space-y-3 md:space-y-4">
                  {['Must be an Indian citizen', 'Must have completed 12th grade or equivalent', 'Must be enrolled in a recognized college', 'Must meet specific criteria for each type', 'Must submit documents before deadline'].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600 font-medium text-xs md:text-base">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-indigo-600 mt-1.5 md:mt-2 shrink-0"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest mb-3 md:mb-4">Required Documents:</h4>
                <ul className="space-y-2 md:space-y-3">
                  {['12th grade mark sheet', 'Income certificate', 'Identity proof (Aadhar)', 'Admission letter', 'Bank account details', 'Photographs'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-600 font-medium text-xs md:text-base">
                      <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-slate-300"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 md:mb-10 tracking-tighter">Application Process</h2>
            <div className="space-y-4 md:space-y-6">
              {[
                'Browse available scholarships and check eligibility',
                'Click "Apply Now" on the scholarship you want',
                'Fill out the application form with your details',
                'Upload all required documents',
                'Submit the application before the deadline',
                'Wait for review and approval',
                'Receive confirmation via email'
              ].map((step, i) => (
                <div key={i} className="flex gap-3 md:gap-4 items-start">
                  <span className="font-black text-indigo-600 text-xs md:text-sm shrink-0 mt-0.5">{i + 1}.</span>
                  <p className="text-slate-600 font-bold text-xs md:text-sm">{step}</p>
                </div>
              ))}
              <div className="pt-6 md:pt-10">
                <button className="px-8 md:px-10 py-4 md:py-5 bg-emerald-500 text-white rounded-xl md:rounded-2xl font-black text-xs md:text-sm shadow-xl shadow-emerald-100">General Enquiry</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const LoansPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bank: '',
    amount: '',
    course: '',
    college: '',
    income: '',
    admissionLetter: '',
    markSheets: '',
    incomeProof: '',
    idProof: '',
    photo: ''
  });

  const handleLoanSubmit = () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.bank || !formData.amount.trim() || !formData.course.trim() || !formData.college.trim() || !formData.income.trim()) {
      alert("Please enter the data in the field");
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(formData.name)) {
      alert("Text field should contain only text");
      return;
    }
    if (!/^\+?[\d\s\-]+$/.test(formData.phone) || !/^\d+$/.test(formData.amount) || !/^\d+$/.test(formData.income)) {
      alert("Numeric field should contain only numbers");
      return;
    }
    if (!formData.admissionLetter || !formData.markSheets || !formData.incomeProof || !formData.idProof || !formData.photo) {
      alert("Please upload the documents");
      return;
    }
    alert("Application submitted successfully!");
  };

  return (
    <div className="animate-in fade-in duration-700">
      <div className="bg-campusly-gradient text-white pt-24 md:pt-40 pb-32 md:pb-56 px-6 text-center">
        <h1 className="text-4xl md:text-8xl font-black mb-4 md:mb-6 tracking-tighter">Loan Assistance</h1>
        <p className="text-lg md:text-2xl opacity-70 font-medium">Get financial support for your education through our trusted bank partners</p>
      </div>
      <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-16 md:-mt-32 mb-20 md:mb-40">
        <div className="bg-white p-6 md:p-20 rounded-3xl md:rounded-[5rem] shadow-3xl border border-slate-50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 mb-16 md:mb-32">
            <div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 md:mb-10 tracking-tighter">Loan Process</h2>
              <div className="space-y-4 md:space-y-6">
                <p className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest mb-3 md:mb-4">How to Apply:</p>
                {[
                  'Research & Compare: Review different loan options and interest rates',
                  'Check Eligibility: Verify that you meet the eligibility criteria',
                  'Gather Documents: Collect all required documents',
                  'Fill Application: Complete the loan application form',
                  'Upload Documents: Upload all required documents through the form',
                  'Submit Application: Submit your application to the bank',
                  'Verification: Bank will verify your documents and eligibility',
                  'Approval: Loan amount will be disbursed to your college',
                  'Repayment: Start repaying after course completion'
                ].map((step, i) => (
                  <div key={i} className="flex gap-3 md:gap-4 items-start">
                    <span className="font-black text-indigo-600 text-xs md:text-sm shrink-0 mt-0.5">{i + 1}.</span>
                    <p className="text-slate-600 font-bold text-xs md:text-sm">{step.split(': ')[1]}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-8 md:space-y-12">
              <div>
                <h4 className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest mb-4 md:mb-6">Required Documents:</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    'Admission letter from the college',
                    '10th and 12th grade mark sheets',
                    'Income proof of parent/guardian',
                    'Identity proof (Aadhar card)',
                    'Address proof (Utility bills)',
                    'Passport size photographs',
                    'Co-applicant documents',
                    'Bank statements (last 6 months)'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600 font-medium text-xs md:text-sm">
                      <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-indigo-600 mt-1.5 md:mt-1.5 shrink-0"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest mb-4 md:mb-6">Loan Features:</h4>
                <ul className="space-y-2 md:space-y-3">
                  {[
                    'Coverage up to ₹20 lakhs for domestic',
                    'Coverage up to ₹50 lakhs for international',
                    'Low interest rates from 8.5%',
                    'Flexible repayment options',
                    'Moratorium period during course',
                    'Tax benefits under Section 80E'
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-600 font-medium text-xs md:text-sm">
                      <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-emerald-500"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <h2 className="text-5xl font-black text-slate-900 mb-16 tracking-tighter">Bank Partners</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-32">
            {[
              { name: 'State Bank of India', rate: '8.5% - 10.5%', max: '₹20 Lakhs', fee: 'Nil' },
              { name: 'HDFC Bank', rate: '9.0% - 11.0%', max: '₹25 Lakhs', fee: '₹1,000' },
              { name: 'ICICI Bank', rate: '8.75% - 10.75%', max: '₹30 Lakhs', fee: '₹1,500' },
              { name: 'Axis Bank', rate: '9.25% - 11.25%', max: '₹20 Lakhs', fee: '₹1,000' },
              { name: 'Punjab National Bank', rate: '8.5% - 10.0%', max: '₹15 Lakhs', fee: 'Nil' },
              { name: 'Bank of Baroda', rate: '8.75% - 10.5%', max: '₹20 Lakhs', fee: '₹500' }
            ].map((b, i) => (
              <div key={i} className="p-10 bg-slate-50 border border-slate-100 rounded-[3rem] hover:bg-white hover:shadow-xl transition-all">
                <h3 className="text-xl font-black text-slate-900 mb-6">{b.name}</h3>
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Interest Rate: <span className="text-slate-900">{b.rate}</span></p>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Max Loan Amount: <span className="text-slate-900">{b.max}</span></p>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Processing Fee: <span className="text-slate-900">{b.fee}</span></p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-5xl font-black text-slate-900 mb-16 tracking-tighter">Loan Application Form</h2>
          <form className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name *</p>
                <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address *</p>
                <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number *</p>
                <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Preferred Bank *</p>
                <select className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.bank} onChange={e => setFormData({ ...formData, bank: e.target.value })}>
                  <option value="">Select Bank</option>
                  <option value="SBI">SBI</option>
                  <option value="HDFC">HDFC</option>
                  <option value="ICICI">ICICI</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loan Amount Required (₹) *</p>
                <input type="number" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Course Name *</p>
                <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.course} onChange={e => setFormData({ ...formData, course: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">College/University Name *</p>
                <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Annual Family Income (₹) *</p>
                <input type="number" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={formData.income} onChange={e => setFormData({ ...formData, income: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Additional Information</p>
              <textarea className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold h-32"></textarea>
            </div>

            <div className="space-y-8">
              <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Upload Required Documents</p>
              {[
                { label: 'Admission Letter from College/University *', field: 'admissionLetter' as keyof typeof formData },
                { label: '10th & 12th Grade Mark Sheets *', field: 'markSheets' as keyof typeof formData },
                { label: 'Income Proof (Salary Slips / IT Returns) *', field: 'incomeProof' as keyof typeof formData },
                { label: 'Identity Proof (Aadhar Card / PAN Card) *', field: 'idProof' as keyof typeof formData },
                { label: 'Passport Size Photograph *', field: 'photo' as keyof typeof formData },
                { label: 'Co-Applicant ID Proof (if applicable)', field: '' as any }
              ].map(({ label, field }, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{label}</p>
                  <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center gap-4">
                    <input type="file" className="text-xs font-bold text-slate-400" onChange={(e) => {
                      if (field && e.target.files && e.target.files.length > 0) {
                        setFormData({ ...formData, [field]: e.target.files[0].name });
                      }
                    }} />
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium">Accepted formats: PDF, JPG, PNG (Max size: 5MB)</p>
                </div>
              ))}
            </div>

            <div className="flex gap-4 pt-10">
              <button type="button" onClick={handleLoanSubmit} className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-100">Submit Application</button>
              <button type="button" className="px-12 py-5 bg-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-100">General Enquiry</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const CollegesPage = ({ colleges, onApply }: any) => {
  const [search, setSearch] = useState('');
  const [filterState, setFilterState] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);

  const states = Array.from(new Set(colleges.map((c: College) => c.state?.trim()))).filter(Boolean) as string[];
  const districts = Array.from(new Set(colleges.filter((c: College) => !filterState || c.state?.trim() === filterState).map((c: College) => c.district?.trim()))).filter(Boolean) as string[];

  const filteredColleges = colleges.filter((c: College) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          (c.state && c.state.toLowerCase().includes(search.toLowerCase())) || 
                          (c.district && c.district.toLowerCase().includes(search.toLowerCase()));
    const matchesState = filterState ? c.state?.trim() === filterState : true;
    const matchesDistrict = filterDistrict ? c.district?.trim() === filterDistrict : true;
    return matchesSearch && matchesState && matchesDistrict;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-24 animate-in fade-in duration-700">
      <div className="mb-12 md:mb-24 text-center lg:text-left">
        <h2 className="text-4xl md:text-8xl lg:text-9xl font-black text-slate-900 mb-6 md:mb-10 tracking-tighter leading-none">Find Your <br /><span className="text-indigo-600">Institution.</span></h2>
        
        <div className="flex flex-col md:flex-row gap-4 max-w-5xl mx-auto lg:mx-0">
          <div className="relative group flex-1">
            <Search className="absolute left-6 md:left-10 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 md:w-8 md:h-8 group-focus-within:text-indigo-600 transition-colors" />
            <input type="text" placeholder="Filter institutions..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-16 md:pl-24 p-6 md:p-10 bg-white border border-slate-100 rounded-2xl md:rounded-[4rem] outline-none shadow-2xl shadow-slate-200/50 font-bold text-slate-900 text-lg md:text-2xl focus:ring-4 ring-indigo-50 transition-all" />
          </div>
          
          <div className="flex gap-4 md:w-auto w-full">
            <select 
              value={filterState} 
              onChange={e => {
                setFilterState(e.target.value);
                setFilterDistrict(''); // Reset district when state changes
              }}
              className="p-6 md:p-8 bg-white border border-slate-100 rounded-2xl md:rounded-[2rem] outline-none shadow-xl shadow-slate-200/50 font-bold text-slate-900 text-sm md:text-lg focus:ring-4 ring-indigo-50 transition-all cursor-pointer flex-1"
            >
              <option value="">All States</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            
            <select 
              value={filterDistrict} 
              onChange={e => setFilterDistrict(e.target.value)}
              className="p-6 md:p-8 bg-white border border-slate-100 rounded-2xl md:rounded-[2rem] outline-none shadow-xl shadow-slate-200/50 font-bold text-slate-900 text-sm md:text-lg focus:ring-4 ring-indigo-50 transition-all cursor-pointer flex-1"
            >
              <option value="">All Districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-16">
        {filteredColleges.map((c: College) => (
          <div key={c.id} onClick={() => setSelectedCollege(c)} className="bg-white rounded-3xl md:rounded-[4rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-3xl transition-all group flex flex-col cursor-pointer">
            <div className="h-48 md:h-80 bg-slate-100 overflow-hidden relative">
              <img src={c.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={c.name} />
              <div className="absolute top-4 md:top-8 left-4 md:left-8 flex flex-col gap-2">
                <div className="px-3 md:px-5 py-1.5 md:py-2.5 bg-white/95 backdrop-blur rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase text-slate-900 tracking-widest shadow-xl border border-white flex items-center gap-1.5 md:gap-2">
                  <MapPin className="w-3 h-3 md:w-4 md:h-4 text-indigo-600" /> {c.district}, {c.state}
                </div>
              </div>
            </div>
            <div className="p-6 md:p-14 flex-1 flex flex-col">
              <h3 className="text-2xl md:text-4xl font-black text-slate-900 mb-2 md:mb-4 min-h-[4rem] md:min-h-[6rem]">{c.name}</h3>
              <div className="flex justify-between items-center mt-auto">
                <span className="px-3 md:px-4 py-1.5 md:py-2 bg-indigo-50 text-indigo-600 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest">{c.courses?.length} Programs</span>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 text-white rounded-xl md:rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Course Selection Modal */}
      {selectedCollege && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-6">
          <div className="bg-white w-full max-w-3xl rounded-3xl md:rounded-[4rem] shadow-2xl p-6 md:p-12 animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6 md:mb-10">
              <div>
                <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter mb-1 md:mb-2">{selectedCollege.name}</h2>
                <p className="text-[10px] md:text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 md:gap-2">
                  <MapPin className="w-3 h-3 md:w-4 md:h-4 text-indigo-600" /> {selectedCollege.district}, {selectedCollege.state}
                </p>
              </div>
              <button onClick={() => setSelectedCollege(null)} className="p-2 md:p-4 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6 md:w-8 md:h-8 text-slate-400" /></button>
            </div>

            <div className="space-y-4 md:space-y-6">
              <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 md:mb-4">Select Your Program</p>
              <div className="grid grid-cols-1 gap-3 md:gap-4">
                {selectedCollege.courses?.map((course: CourseInfo, idx: number) => (
                  <div key={idx} className="flex justify-between items-center p-4 md:p-8 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[3rem] group/course hover:bg-white hover:border-indigo-100 transition-all cursor-pointer" onClick={() => { onApply(selectedCollege, course); setSelectedCollege(null); }}>
                    <div className="flex items-center gap-4 md:gap-6">
                      {course.image && (
                        <div className="w-12 h-12 md:w-20 md:h-20 rounded-xl md:rounded-3xl overflow-hidden shrink-0 shadow-sm">
                          <img src={course.image} className="w-full h-full object-cover" alt={course.name} />
                        </div>
                      )}
                      <div>
                        <p className="font-black text-slate-900 text-base md:text-xl">{course.name}</p>
                        <p className="text-xs md:text-sm font-bold text-indigo-600 mt-0.5 md:mt-1">Fee: ₹{course.fee.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-indigo-600 text-white rounded-xl md:rounded-[1.5rem] shadow-lg flex items-center justify-center group-hover/course:scale-110 transition-all">
                      <ChevronRight className="w-5 h-5 md:w-8 md:h-8" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = ({ user, onNavigate }: any) => {
  const [apps, setApps] = useState<Application[]>([]);
  const [showPayment, setShowPayment] = useState<Application | null>(null);

  const fetchApps = () => {
    api.request(`/applications?userId=${user.id}`).then(data => Array.isArray(data) && setApps(data));
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleAccept = async (app: Application) => {
    const res = await loadRazorpay();
    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    const order = await api.request('/create-order', 'POST', {
      amount: app.amount,
      currency: 'INR',
      receipt: app.id
    });

    if (!order || !order.id) {
      alert("Failed to create payment order.");
      return;
    }

    const options = {
      key: 'rzp_test_SJqInw0mrP7oTx',
      amount: order.amount,
      currency: order.currency,
      name: "Bright Futures Portal",
      description: `Admission Fee for ${app.collegeName}`,
      order_id: order.id,
      handler: async (response: any) => {
        const verifyRes = await api.request('/verify-payment', 'POST', {
          ...response,
          applicationId: app.id
        });
        if (verifyRes?.success) {
          alert("Admission Confirmed! Payment Successful.");
          fetchApps();
          setShowPayment(null);
        } else {
          alert("Payment verification failed.");
        }
      },
      prefill: {
        name: user.name,
        email: user.email,
      },
      theme: {
        color: "#4f46e5",
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="bg-indigo-600 text-white pt-24 md:pt-40 pb-32 md:pb-56 px-6 text-center">
        <h1 className="text-4xl md:text-8xl font-black mb-4 md:mb-6 tracking-tighter">My Gateway.</h1>
        <p className="text-lg md:text-2xl opacity-70 font-medium">Tracking {apps.length} active reservations</p>
      </div>
      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-16 md:-mt-32 mb-20 md:mb-40">
        <div className="bg-white p-4 md:p-20 rounded-3xl md:rounded-[5rem] shadow-3xl border border-slate-50 min-h-[400px] md:min-h-[600px] relative">
          {apps.map(app => (
            <div key={app.id} className="p-6 md:p-12 border border-slate-100 rounded-2xl md:rounded-[3rem] mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-center group hover:bg-slate-50 transition-all gap-6 md:gap-8">
              <div className="flex items-center gap-4 md:gap-8 w-full sm:w-auto">
                <div className="w-12 h-12 md:w-20 md:h-20 bg-white border border-slate-100 rounded-xl md:rounded-[2rem] flex items-center justify-center text-indigo-600 shadow-sm shrink-0"><CheckCircle2 className="w-6 h-6 md:w-10 md:h-10" /></div>
                <div>
                  <h4 className="text-xl md:text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{app.collegeName}</h4>
                  <p className="text-slate-400 font-bold uppercase text-[10px] md:text-xs tracking-widest mt-1">{app.course} • {app.date}</p>
                </div>
              </div>
              <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 w-full sm:w-auto justify-between">
                <span className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest ${app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : app.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                  {app.status}
                </span>
                {app.status === 'APPROVED' && app.paymentStatus === 'UNPAID' && (
                  <button
                    onClick={() => setShowPayment(app)}
                    className="px-4 md:px-6 py-2 md:py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 transition-all"
                  >
                    Accept & Pay
                  </button>
                )}
                {app.paymentStatus === 'PAID' && (
                  <span className="px-4 md:px-6 py-2 md:py-3 bg-emerald-500 text-white rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest">
                    Finalized
                  </span>
                )}
              </div>
            </div>
          ))}
          {apps.length === 0 && (
            <div className="py-20 md:py-40 text-center flex flex-col items-center">
              <Database className="w-16 h-16 md:w-24 md:h-24 text-slate-100 mb-6 md:mb-8" />
              <p className="text-xl md:text-3xl font-black text-slate-900/40">No active applications found.</p>
              <button onClick={() => onNavigate('colleges')} className="mt-8 md:mt-10 px-10 md:px-16 py-5 md:py-7 bg-indigo-600 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-2xl shadow-2xl">Start Exploring</button>
            </div>
          )}
        </div>
      </div>

      {showPayment && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4 md:p-6">
          <div className="bg-white w-full max-w-lg rounded-3xl md:rounded-[5rem] shadow-2xl p-8 md:p-20 text-center animate-in zoom-in duration-300">
            <CreditCard className="w-32 h-32 md:w-56 md:h-56 text-indigo-600 mx-auto mb-6 md:mb-10" />
            <h4 className="text-3xl md:text-5xl font-black text-slate-900 mb-2">₹{showPayment.amount.toLocaleString()}</h4>
            <p className="text-slate-400 font-bold mb-4 uppercase tracking-widest text-[10px] md:text-xs">Admission Fee for {showPayment.collegeName}</p>
            <p className="text-slate-400 font-medium mb-8 md:mb-12 text-xs md:text-sm italic">Secure payment via Razorpay</p>
            <div className="flex gap-3 md:gap-4">
              <button onClick={() => setShowPayment(null)} className="flex-1 py-5 md:py-7 bg-slate-100 text-slate-600 rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-xl">Cancel</button>
              <button onClick={() => handleAccept(showPayment)} className="flex-1 py-5 md:py-7 bg-slate-900 text-white rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-xl">Pay Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const HomePage = ({ onStart }: any) => (
  <div className="bg-white min-h-[calc(100vh-5rem)] flex items-center overflow-hidden relative">
    <div className="absolute top-0 right-0 w-[600px] md:w-[1000px] h-[600px] md:h-[1000px] bg-indigo-50/50 rounded-full blur-[100px] md:blur-[200px] -z-10 translate-x-1/2 -translate-y-1/2"></div>
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-24 text-center lg:text-left flex flex-col lg:flex-row items-center gap-12 md:gap-32">
      <div className="lg:w-1/2 space-y-8 md:space-y-16 animate-in slide-in-from-left duration-1000">
        <div className="inline-flex px-6 md:px-8 py-2 md:py-3 bg-indigo-50 text-indigo-600 rounded-full text-[10px] md:text-xs font-black uppercase tracking-[0.2em] md:tracking-[0.4em] border border-indigo-100">National Intake Portal 2025</div>
        <h1 className="text-5xl md:text-8xl lg:text-[10rem] font-black tracking-tighter leading-[0.9] md:leading-[0.8] text-slate-900">Bright <br /><span className="text-indigo-600">Futures.</span></h1>
        <p className="text-lg md:text-4xl text-slate-500 font-medium leading-tight max-w-xl">Unified admission gateway for the nation's premier academic institutions.</p>
        <button onClick={onStart} className="px-8 md:px-20 py-4 md:py-10 bg-indigo-600 text-white rounded-2xl md:rounded-[4rem] font-black text-lg md:text-4xl shadow-2xl hover:scale-[1.05] transition-all">Start Today</button>
      </div>
      <div className="lg:w-1/2 animate-in slide-in-from-right duration-1000 relative">
        <img src="https://picsum.photos/seed/campus/800/1000" alt="Campus illustration" className="rounded-3xl md:rounded-[5rem] shadow-4xl border-[10px] md:border-[30px] border-white relative z-10 w-full h-auto object-cover" />
      </div>
    </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [colleges, setColleges] = useState<College[]>([]);
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [hasPaidApp, setHasPaidApp] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('campusly_user');
    if (saved) setUser(JSON.parse(saved));
    api.request('/colleges').then(data => Array.isArray(data) && setColleges(data));
  }, []);

  useEffect(() => {
    if (user?.role === 'STUDENT') {
      api.request(`/applications?userId=${user.id}`).then(data => {
        if (Array.isArray(data)) {
          setHasPaidApp(data.some(app => app.paymentStatus === 'PAID'));
        }
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    let timeoutId: any;

    const logoutUser = () => {
      setUser(null);
      localStorage.removeItem('campusly_user');
      setCurrentPage('login');
      alert("Session timed out due to inactivity. Please log in again.");
    };

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      // 15 minutes timeout
      timeoutId = setTimeout(logoutUser, 15 * 60 * 1000);
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [user]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage onStart={() => setCurrentPage('colleges')} />;
      case 'login': return <LoginPage onLoginSuccess={(u: User) => { setUser(u); localStorage.setItem('campusly_user', JSON.stringify(u)); setCurrentPage(u.role === 'ADMIN' ? 'admin-dashboard' : 'dashboard'); }} />;
      case 'colleges': return <CollegesPage colleges={colleges} onApply={(c: any, cs: any) => {
        if (!user) {
          alert("Login first then apply");
          setCurrentPage('login');
        }
        else if (hasPaidApp) alert("You already have an enrolled and paid course. You cannot apply for more courses.");
        else { setSelectedInstitution(c); setSelectedCourse(cs); setCurrentPage('get-college'); }
      }} />;
      case 'dashboard': return <Dashboard user={user} onNavigate={setCurrentPage} />;
      case 'profile': return <ProfilePage user={user!} onUpdate={(u) => { setUser(u); localStorage.setItem('campusly_user', JSON.stringify(u)); }} />;
      case 'get-college': return <GetCollegePage user={user} college={selectedInstitution} selectedCourse={selectedCourse} onComplete={() => setCurrentPage('dashboard')} />;
      case 'admin-dashboard': return <AdminDashboard user={user!} />;
      case 'scholarships': return user?.role === 'STUDENT' ? <ScholarshipsPage /> : <HomePage onStart={() => setCurrentPage('colleges')} />;
      case 'loans': return user?.role === 'STUDENT' ? <LoansPage /> : <HomePage onStart={() => setCurrentPage('colleges')} />;
      default: return <HomePage onStart={() => setCurrentPage('colleges')} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} onLogout={() => { setUser(null); localStorage.removeItem('campusly_user'); setCurrentPage('home'); }} onNavigate={setCurrentPage} />
      <main className="flex-1">{renderPage()}</main>
      <footer className="bg-slate-900 py-12 md:py-24 px-6 text-center border-t border-white/5">
        <div className="flex flex-col items-center gap-6 md:gap-10">
          <span className="text-2xl md:text-4xl font-black text-indigo-400 tracking-tighter">Campusly.</span>
          <p className="text-slate-700 font-bold text-[8px] md:text-xs uppercase tracking-[0.2em] md:tracking-[0.4em]">© 2025 National Institution Intake Gateway</p>
        </div>
      </footer>
    </div>
  );
}

const Navbar = ({ user, onLogout, onNavigate }: any) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex justify-between items-center relative">
        <div className="flex items-center cursor-pointer group" onClick={() => handleNav('home')}>
          <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-lg md:rounded-xl flex items-center justify-center mr-2 md:mr-3 group-hover:rotate-12 transition-transform">
            <GraduationCap className="text-white w-5 h-5 md:w-6 md:h-6" />
          </div>
          <span className="text-lg md:text-2xl font-black text-slate-900 tracking-tighter">Campusly</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex space-x-8 md:space-x-12">
          <button onClick={() => handleNav('home')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">Explore</button>
          {user?.role === 'STUDENT' && (
            <>
              <button onClick={() => handleNav('scholarships')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">Scholarships</button>
              <button onClick={() => handleNav('loans')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">Loans</button>
              <button onClick={() => handleNav('colleges')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">Institutions</button>
              <button onClick={() => handleNav('dashboard')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">My Portal</button>
              <button onClick={() => handleNav('profile')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors flex items-center gap-1.5 md:gap-2">
                <UserCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> Profile
              </button>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <button onClick={() => handleNav('admin-dashboard')} className="text-slate-500 hover:text-indigo-600 font-black text-[10px] md:text-sm uppercase tracking-widest transition-colors">Console</button>
          )}
        </div>

        <div className="flex items-center space-x-3 md:space-x-6">
          {user ? (
            <div className="flex items-center gap-3 md:gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] md:text-xs font-black text-slate-900 leading-none">{user.name}</p>
                <p className="text-[8px] md:text-[9px] font-black text-indigo-500 uppercase tracking-widest mt-1">{user.role}</p>
              </div>
              <button onClick={() => { onLogout(); setMobileMenuOpen(false); }} className="px-4 md:px-6 py-2 md:py-2.5 bg-slate-900 text-white rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase tracking-widest hidden sm:block">Sign Out</button>
            </div>
          ) : (
            <button onClick={() => handleNav('login')} className="hidden sm:block bg-indigo-600 text-white px-5 md:px-8 py-2 md:py-3 rounded-xl md:rounded-2xl font-black text-[10px] md:text-sm shadow-xl shadow-indigo-100">Sign In</button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            className="lg:hidden p-2 text-slate-600 hover:text-indigo-600 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-16 left-0 w-full bg-white border-b border-slate-100 shadow-xl py-4 px-6 flex flex-col space-y-4 animate-in slide-in-from-top-2 duration-200 z-40">
          <button onClick={() => handleNav('home')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">Explore</button>

          {user?.role === 'STUDENT' && (
            <>
              <button onClick={() => handleNav('scholarships')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">Scholarships</button>
              <button onClick={() => handleNav('loans')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">Loans</button>
              <button onClick={() => handleNav('colleges')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">Institutions</button>
              <button onClick={() => handleNav('dashboard')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">My Portal</button>
              <button onClick={() => handleNav('profile')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                <UserCircle className="w-4 h-4" /> Profile
              </button>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <button onClick={() => handleNav('admin-dashboard')} className="text-left py-2 text-slate-600 font-black text-xs uppercase tracking-widest">Console</button>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
            {user ? (
              <button onClick={() => { onLogout(); setMobileMenuOpen(false); }} className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Sign Out</button>
            ) : (
              <button onClick={() => handleNav('login')} className="w-full py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Sign In</button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
