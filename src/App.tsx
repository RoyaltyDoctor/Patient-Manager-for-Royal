import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Search, Calculator, User, 
  List, X, Percent, Info, ArrowUpDown, 
  ChevronUp, ChevronDown, Check, Calendar,
  Stethoscope, History, Edit2, FileText, FlaskConical,
  BarChart2, MoreHorizontal, Gift, Receipt, Undo,
  Moon, Sun
} from 'lucide-react';

// --- دوال مساعدة ---
const generateId = () => Math.random().toString(36).substring(2, 9);

const getFormattedDate = (dateObj = new Date()) => {
  return dateObj.toLocaleDateString('ar-EG', { month: 'long', day: 'numeric' });
};
const getCurrentDate = () => getFormattedDate();
const getCurrentTime = () => new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

const formatCurrency = (num: any) => {
  if (!num && num !== 0) return '0';
  const parsed = parseFloat(num);
  if (isNaN(parsed)) return '0';
  return parsed.toLocaleString('en-US');
};

interface Visit {
  id: string;
  date: string;
  procedure: string;
  cost: number;
  paid: number;
  labCost: number;
  notes: string;
  isFinancial?: boolean;
  type?: string;
  snapshot?: {
    cost: number;
    paid: number;
    remaining: number;
  };
}

interface Patient {
  id: string;
  name: string;
  cost: number;
  paid: number;
  remaining: number;
  date: string;
  time: string;
  timestamp: number;
  notes: string;
  nextAppointmentDate: string;
  nextAppointmentTime: string;
  age?: string;
  dateOfBirth?: string;
  phone?: string;
  gender?: string;
  complaint?: string;
  diagnosis?: string;
  visits: Visit[];
}

interface PatientCardProps {
  key?: string | number;
  patient: Patient;
  index: number;
  total: number;
  onPress: (p: Patient) => void;
  isCustomSort: boolean;
  onMoveUp: (idx: number) => void;
  onMoveDown: (idx: number) => void;
}

// ==========================================
// 1. مكون بطاقة المريض
// ==========================================
const PatientCard = ({ patient, index, total, onPress, isCustomSort, onMoveUp, onMoveDown }: PatientCardProps) => (
  <div 
    onClick={() => onPress(patient)}
    className="bg-white dark:bg-gray-800 my-1.5 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 cursor-pointer hover:shadow-md transition-shadow flex items-center gap-1"
  >
    <div className="flex-1 min-w-0 pr-1">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-tight whitespace-normal break-words">{patient.name}</h3>
      <div className="flex items-center gap-2 mt-0.5">
        <p className="text-[9px] text-gray-400 dark:text-gray-500">{patient.date}</p>
        {patient.nextAppointmentDate && (
          <div className="flex items-center gap-0.5 bg-indigo-50 dark:bg-indigo-900/30 px-1 rounded text-[#5a55d2] dark:text-indigo-400 text-[8px] font-bold">
            <Calendar size={8} />
            <span>قادم: {patient.nextAppointmentDate}</span>
          </div>
        )}
      </div>
    </div>

    <div className="flex flex-col items-center justify-center min-w-[50px]">
      <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-0.5">التكلفة</p>
      <p className="text-[13px] font-semibold text-gray-700 dark:text-gray-200">{formatCurrency(patient.cost)}</p>
    </div>

    <div className="flex flex-col items-center justify-center min-w-[50px] border-r border-gray-100 dark:border-gray-700 pr-1">
      <p className="text-[10px] text-[#5a55d2] dark:text-indigo-400 mb-0.5">المدفوع</p>
      <p className="text-[13px] font-bold text-[#5a55d2] dark:text-indigo-400">{formatCurrency(patient.paid)}</p>
    </div>

    <div className="flex flex-col items-center justify-center min-w-[50px] border-r border-gray-100 dark:border-gray-700 pr-1 pl-1">
      <p className="text-[10px] text-amber-500 dark:text-amber-400 mb-0.5 font-bold">المتبقي</p>
      <p className="text-[13px] font-black text-amber-500 dark:text-amber-400">{formatCurrency(patient.remaining)}</p>
    </div>

    {isCustomSort && (
      <div className="flex flex-col gap-1 border-r border-gray-100 dark:border-gray-700 pr-1 pl-1" onClick={(e) => e.stopPropagation()}>
         <button disabled={index === 0} onClick={() => onMoveUp(index)} className="text-gray-400 dark:text-gray-500 hover:text-[#5a55d2] dark:hover:text-indigo-400 disabled:opacity-20 p-0.5"><ChevronUp size={14}/></button>
         <button disabled={index === total - 1} onClick={() => onMoveDown(index)} className="text-gray-400 dark:text-gray-500 hover:text-[#5a55d2] dark:hover:text-indigo-400 disabled:opacity-20 p-0.5"><ChevronDown size={14}/></button>
      </div>
    )}
  </div>
);

// ==========================================
// المكون الرئيسي (App)
// ==========================================
export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [paid, setPaid] = useState('');
  
  const [showNewNotes, setShowNewNotes] = useState(false);

  const calculateAge = (yearStr: string) => {
    if (!yearStr) return '';
    const yearNum = parseInt(yearStr);
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > new Date().getFullYear()) return '';
    return (new Date().getFullYear() - yearNum).toString();
  };

  const calculateYear = (ageStr: string) => {
    if (!ageStr) return '';
    const ageNum = parseInt(ageStr);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) return '';
    return (new Date().getFullYear() - ageNum).toString();
  };

  const handleNewPatientAgeChange = (val: string) => {
    setNewPatientAge(val);
    setNewPatientDob(calculateYear(val));
  };

  const handleNewPatientDobChange = (val: string) => {
    setNewPatientDob(val);
    setNewPatientAge(calculateAge(val));
  };

  const handlePatientAgeChange = (patient: Patient, val: string) => {
    setSelectedPatient({...patient, age: val, dateOfBirth: calculateYear(val)});
  };

  const handlePatientDobChange = (patient: Patient, val: string) => {
    setSelectedPatient({...patient, dateOfBirth: val, age: calculateAge(val)});
  };

  const [newPatientNotes, setNewPatientNotes] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientDob, setNewPatientDob] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientGender, setNewPatientGender] = useState('');
  const [newPatientComplaint, setNewPatientComplaint] = useState('');
  const [newPatientDiagnosis, setNewPatientDiagnosis] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isEditingPatientDetails, setIsEditingPatientDetails] = useState(false);
  const [isEditingFinancialDetails, setIsEditingFinancialDetails] = useState(false);
  
  const [reportModalType, setReportModalType] = useState('none');
  const [showReports, setShowReports] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  
  const [sortBy, setSortBy] = useState('date');
  const [sortDesc, setSortDesc] = useState(true);
  const [showSortMenu, setShowSortMenu] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState('all');
  const [showMonthMenu, setShowMonthMenu] = useState(false);

  const [calcPercent, setCalcPercent] = useState('30');
  const [deductLabCost, setDeductLabCost] = useState(false);
  const [calcFromRemaining, setCalcFromRemaining] = useState(false);
  const [calcFromTotal, setCalcFromTotal] = useState(false);

  // حالة إضافة/تعديل جلسة علاجية
  const [sessionProcedure, setSessionProcedure] = useState('');
  const [sessionCost, setSessionCost] = useState('');
  const [sessionPaid, setSessionPaid] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [showSessionDetails, setShowSessionDetails] = useState(false);
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);

  // حالات العمليات المالية (القائمة المصغرة)
  const [showFinancialMenu, setShowFinancialMenu] = useState(false);
  const [financialAction, setFinancialAction] = useState<string | null>(null); // 'lab' | 'discount' | 'fee' | 'refund'
  const [finAmount, setFinAmount] = useState('');
  const [finNote, setFinNote] = useState('');
  const [finLabWorkType, setFinLabWorkType] = useState('');

  // حالات جديدة للتحكم في واجهة السجل والنوافذ المنبثقة المخصصة
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [dialog, setDialog] = useState<{ visible: boolean, message: string, type: 'alert' | 'confirm', onConfirm: (() => void) | null }>({ visible: false, message: '', type: 'alert', onConfirm: null });
  const [isDarkMode, setIsDarkMode] = useState(false);

  const showAlert = (message: string) => setDialog({ visible: true, message, type: 'alert', onConfirm: null });
  const showConfirm = (message: string, onConfirm: () => void) => setDialog({ visible: true, message, type: 'confirm', onConfirm });

  useEffect(() => {
    const saved = localStorage.getItem('@patients_pro_data_v3');
    if (saved) {
      try {
        setPatients(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading data', e);
      }
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('@patients_pro_data_v3', JSON.stringify(patients));
    } catch (e) {
      console.error('Error saving data', e);
    }
  }, [patients]);

  const handleAddPatient = () => {
    if (isAdding) return;
    if (!name.trim()) { showAlert('يرجى إدخال اسم المريض.'); return; }

    setIsAdding(true);
    const parsedCost = parseFloat(cost) || 0;
    const parsedPaid = paid === '' ? 0 : parseFloat(paid);
    
    const newPatient: Patient = {
      id: generateId(),
      name,
      cost: parsedCost,
      paid: parsedPaid,
      remaining: parsedCost - parsedPaid,
      date: getCurrentDate(),
      time: getCurrentTime(),
      timestamp: Date.now(),
      notes: '',
      nextAppointmentDate: '',
      nextAppointmentTime: '',
      age: newPatientAge,
      dateOfBirth: newPatientDob,
      phone: newPatientPhone,
      gender: newPatientGender,
      complaint: newPatientComplaint,
      diagnosis: newPatientDiagnosis,
      visits: (parsedCost > 0 || parsedPaid > 0 || newPatientNotes.trim()) ? [{
        id: generateId(),
        date: getCurrentDate(),
        procedure: newPatientNotes.trim() ? newPatientNotes.trim() : 'دفعة أولى / فتح ملف',
        cost: parsedCost,
        paid: parsedPaid,
        labCost: 0,
        notes: ''
      }] : []
    };

    setPatients([newPatient, ...patients]);
    setName(''); setCost(''); setPaid(''); setNewPatientNotes(''); 
    setNewPatientAge(''); setNewPatientDob(''); setNewPatientPhone(''); setNewPatientGender(''); 
    setNewPatientComplaint(''); setNewPatientDiagnosis(''); setShowNewNotes(false);
    setTimeout(() => setIsAdding(false), 500);
  };

  const handleDeletePatient = (id: string) => {
    showConfirm('هل أنت متأكد من حذف هذا المريض نهائياً؟', () => {
      setPatients(prev => prev.filter(p => p.id !== id));
      setSelectedPatient(null);
      setIsEditingPatientDetails(false);
    });
  };

  const updatePatient = (updatedPatient: Patient) => {
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
    setSelectedPatient(updatedPatient);
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsEditingPatientDetails(false);
    setIsEditingFinancialDetails(false);
  };

  const originalPatient = selectedPatient ? patients.find(p => p.id === selectedPatient.id) : null;
  
  const isPatientDetailsModified = originalPatient && selectedPatient && (
    selectedPatient.age !== originalPatient.age ||
    selectedPatient.dateOfBirth !== originalPatient.dateOfBirth ||
    selectedPatient.phone !== originalPatient.phone ||
    selectedPatient.gender !== originalPatient.gender ||
    selectedPatient.complaint !== originalPatient.complaint ||
    selectedPatient.diagnosis !== originalPatient.diagnosis
  );

  const isFinancialModified = originalPatient && selectedPatient && (
    selectedPatient.cost !== originalPatient.cost ||
    selectedPatient.nextAppointmentDate !== originalPatient.nextAppointmentDate ||
    selectedPatient.nextAppointmentTime !== originalPatient.nextAppointmentTime
  );

  const handleSavePatientDetails = () => {
    if (selectedPatient) {
      setPatients(prev => prev.map(p => p.id === selectedPatient.id ? selectedPatient : p));
      setIsEditingPatientDetails(false);
    }
  };

  const handleCancelPatientDetails = () => {
    if (originalPatient && selectedPatient) {
      setSelectedPatient({
        ...selectedPatient,
        age: originalPatient.age,
        dateOfBirth: originalPatient.dateOfBirth,
        phone: originalPatient.phone,
        gender: originalPatient.gender,
        complaint: originalPatient.complaint,
        diagnosis: originalPatient.diagnosis
      });
    }
    setIsEditingPatientDetails(false);
  };

  const handleSaveFinancialDetails = () => {
    if (selectedPatient) {
      setPatients(prev => prev.map(p => p.id === selectedPatient.id ? selectedPatient : p));
      setIsEditingFinancialDetails(false);
    }
  };

  const handleCancelFinancialDetails = () => {
    if (originalPatient && selectedPatient) {
      setSelectedPatient({
        ...selectedPatient,
        cost: originalPatient.cost,
        remaining: originalPatient.cost - originalPatient.paid,
        nextAppointmentDate: originalPatient.nextAppointmentDate,
        nextAppointmentTime: originalPatient.nextAppointmentTime
      });
    }
    setIsEditingFinancialDetails(false);
  };

  const handleAddSession = () => {
    if (!selectedPatient) return;
    if (!sessionProcedure.trim()) { showAlert('يرجى كتابة نوع الإجراء.'); return; }
    
    const costAmt = parseFloat(sessionCost) || 0;
    const paidAmt = parseFloat(sessionPaid) || 0;

    if (editingVisitId) {
      const oldVisit = selectedPatient.visits.find(v => v.id === editingVisitId);
      if (!oldVisit) return;
      const costDiff = costAmt - (oldVisit.cost || 0);
      const paidDiff = paidAmt - (oldVisit.paid || 0);

      const updatedVisits = selectedPatient.visits.map(v => 
        v.id === editingVisitId ? { ...v, procedure: sessionProcedure, cost: costAmt, paid: paidAmt, notes: sessionNotes } : v
      );

      const newTotalCost = (parseFloat(selectedPatient.cost as any) || 0) + costDiff;
      const newTotalPaid = (parseFloat(selectedPatient.paid as any) || 0) + paidDiff;

      updatePatient({
        ...selectedPatient,
        cost: newTotalCost,
        paid: newTotalPaid,
        remaining: newTotalCost - newTotalPaid,
        visits: updatedVisits
      });
      setEditingVisitId(null);
    } else {
      const newVisit: Visit = {
        id: generateId(),
        date: getFormattedDate(),
        procedure: sessionProcedure,
        cost: costAmt,
        paid: paidAmt,
        labCost: 0,
        notes: sessionNotes,
        isFinancial: false
      };

      const newTotalCost = (parseFloat(selectedPatient.cost as any) || 0) + costAmt;
      const newTotalPaid = (parseFloat(selectedPatient.paid as any) || 0) + paidAmt;

      updatePatient({
        ...selectedPatient,
        cost: newTotalCost,
        paid: newTotalPaid,
        remaining: newTotalCost - newTotalPaid,
        visits: [newVisit, ...selectedPatient.visits]
      });
    }

    setSessionProcedure(''); setSessionCost(''); setSessionPaid(''); setSessionNotes(''); setShowSessionDetails(false);
  };

  // دالة تنفيذ العمليات المالية (الخصم، المعمل، الرسوم، الاسترداد)
  const executeFinancialAction = () => {
    if (!selectedPatient) return;
    const amt = parseFloat(finAmount) || 0;
    if (amt <= 0) { showAlert('يرجى إدخال مبلغ صحيح.'); return; }

    let newCost = parseFloat(selectedPatient.cost as any) || 0;
    let newPaid = parseFloat(selectedPatient.paid as any) || 0;
    let actionName = '';
    let visitCost = 0;
    let visitPaid = 0;
    let labAmt = 0;

    if (financialAction === 'discount') {
      const appliedAmt = Math.min(amt, newCost); // لا يمكن خصم مبلغ أكبر من التكلفة
      if (appliedAmt <= 0) { showAlert('لا يوجد تكلفة كافية لخصمها.'); return; }
      newCost -= appliedAmt;
      visitCost = -appliedAmt;
      actionName = 'خصم مالي';
    } else if (financialAction === 'fee') {
      newCost += amt;
      visitCost = amt;
      actionName = 'رسوم إضافية';
    } else if (financialAction === 'refund') {
      const appliedAmt = Math.min(amt, newPaid); // لا يمكن استرداد مبلغ أكبر من المدفوع
      if (appliedAmt <= 0) { showAlert('لا يوجد مبلغ مدفوع كافٍ لإرجاعه.'); return; }
      newPaid -= appliedAmt;
      visitPaid = -appliedAmt;
      actionName = 'استرداد مالي للمريض';
    } else if (financialAction === 'lab') {
      labAmt = amt;
      actionName = 'حساب معمل';
    }

    let finalNote = finNote;
    if (financialAction === 'lab' && finLabWorkType) {
      finalNote = finNote ? `${finNote} - نوع العمل: ${finLabWorkType}` : `نوع العمل: ${finLabWorkType}`;
    }

    const newVisit: Visit = {
      id: generateId(),
      date: getFormattedDate(),
      procedure: actionName,
      cost: visitCost,
      paid: visitPaid,
      labCost: labAmt,
      notes: finalNote,
      isFinancial: true,
      type: financialAction || undefined
    };

    updatePatient({
      ...selectedPatient,
      cost: newCost,
      paid: newPaid,
      remaining: newCost - newPaid,
      visits: [newVisit, ...selectedPatient.visits]
    });

    setFinancialAction(null); setFinAmount(''); setFinNote(''); setFinLabWorkType(''); setShowFinancialMenu(false);
  };

  const handleDeleteSession = (visitId: string, isFinancial?: boolean) => {
    if (!selectedPatient) return;
    const confirmMsg = isFinancial ? 'هل أنت متأكد من التراجع عن هذه العملية المالية واستعادة الحسابات السابقة؟' : 'هل أنت متأكد من حذف هذه الجلسة؟';
    showConfirm(confirmMsg, () => {
      const visit = selectedPatient.visits.find(v => v.id === visitId);
      if (!visit) return;

      let newCost = (parseFloat(selectedPatient.cost as any) || 0) - (visit.cost || 0);
      let newPaid = (parseFloat(selectedPatient.paid as any) || 0) - (visit.paid || 0);

      updatePatient({
        ...selectedPatient,
        cost: newCost,
        paid: newPaid,
        remaining: newCost - newPaid,
        visits: selectedPatient.visits.filter(v => v.id !== visitId)
      });
    });
  };

  const handleEditSession = (visit: Visit) => {
    if (visit.isFinancial) { showAlert('لا يمكن تعديل العمليات المالية المباشرة، قم بالتراجع عنها وإضافتها من جديد إن لزم الأمر.'); return; }
    setEditingVisitId(visit.id);
    setSessionProcedure(visit.procedure);
    setSessionCost(visit.cost ? visit.cost.toString() : '');
    setSessionPaid(visit.paid ? visit.paid.toString() : '');
    setSessionNotes(visit.notes || '');
    setShowSessionDetails(!!visit.notes);
  };

  const getPatientLabCost = (patient: Patient) => {
    return patient.visits?.reduce((sum, v) => sum + (parseFloat(v.labCost as any) || 0), 0) || 0;
  };

  const totalSystemCost = patients.reduce((sum, p) => sum + (parseFloat(p.cost as any) || 0), 0);
  const totalSystemPaid = patients.reduce((sum, p) => sum + (parseFloat(p.paid as any) || 0), 0);
  const totalSystemRemaining = patients.reduce((sum, p) => sum + (parseFloat(p.remaining as any) || 0), 0);
  const totalSystemLabCost = patients.reduce((sum, p) => sum + getPatientLabCost(p), 0);

  const moveItem = (index: number, direction: number) => {
    const newPatients = [...patients];
    const targetIndex = index + direction;
    if (targetIndex >= 0 && targetIndex < newPatients.length) {
      [newPatients[index], newPatients[targetIndex]] = [newPatients[targetIndex], newPatients[index]];
      setPatients(newPatients);
    }
  };

  const getMonthKey = (timestamp: number) => {
    if (!timestamp) return 'غير محدد';
    return new Date(timestamp).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
  };
  const availableMonths = [...new Set(patients.map(p => getMonthKey(p.timestamp)))];

  let displayPatients = patients.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  if (selectedMonth !== 'all') displayPatients = displayPatients.filter(p => getMonthKey(p.timestamp) === selectedMonth);

  if (sortBy !== 'custom') {
    displayPatients.sort((a, b) => {
      let valA = sortBy === 'cost' ? a.cost : sortBy === 'paid' ? a.paid : sortBy === 'remaining' ? a.remaining : (a.timestamp || 0);
      let valB = sortBy === 'cost' ? b.cost : sortBy === 'paid' ? b.paid : sortBy === 'remaining' ? b.remaining : (b.timestamp || 0);
      if (valA < valB) return sortDesc ? 1 : -1;
      if (valA > valB) return sortDesc ? -1 : 1;
      return 0;
    });
  }

  const getReportData = () => {
    switch(reportModalType) {
      case 'debts': return patients.filter(p => p.remaining > 0).map(p => ({...p, val: formatCurrency(p.remaining), label: 'متبقي'}));
      case 'paid': return patients.filter(p => p.paid > 0).map(p => ({...p, val: formatCurrency(p.paid), label: 'دفع'}));
      case 'cost': return patients.filter(p => p.cost > 0).map(p => ({...p, val: formatCurrency(p.cost), label: 'تكلفة'}));
      case 'lab': return patients.filter(p => getPatientLabCost(p) > 0).map(p => ({...p, val: formatCurrency(getPatientLabCost(p)), label: 'معمل'}));
      default: return [];
    }
  };
  const reportData = getReportData();

  return (
    <div dir="rtl" className={`min-h-screen ${isDarkMode ? 'dark bg-gray-900 text-gray-100' : 'bg-[#f8f9fc] text-gray-900'} font-sans text-right flex justify-center selection:bg-indigo-100 transition-colors duration-300`}>
      <div className={`w-full max-w-md ${isDarkMode ? 'bg-gray-800' : 'bg-white dark:bg-gray-800'} min-h-screen relative shadow-2xl overflow-hidden flex flex-col transition-colors duration-300`}>
        
        <header className="bg-[#5a55d2] text-white py-3 px-4 rounded-b-3xl shadow-lg z-10 relative shrink-0">
          <div className="flex justify-between items-center">
            <h1 className="text-lg font-bold flex items-center gap-1">إدارة عيادة الأسنان 🦷</h1>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="bg-white/20 dark:bg-gray-800/20 p-1.5 rounded-xl backdrop-blur-sm hover:bg-white/30 dark:hover:bg-gray-800/30 transition-colors">
              {isDarkMode ? <Sun size={20} className="text-white" /> : <Moon size={20} className="text-white" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 -mt-4 pb-20 z-20">
          
          {/* إضافة مريض */}
          <div className="bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-4 mt-8">
            <div className="flex gap-2 mb-3 pt-2">
              <div className="relative flex-1">
                <User className="absolute right-3 top-2.5 text-gray-400 dark:text-gray-500 z-10" size={16} />
                <input 
                  id="patientName"
                  type="text" placeholder="إسم المريض..." value={name} onChange={(e) => setName(e.target.value)}
                  className="peer w-full border border-gray-200 dark:border-gray-600 rounded-xl py-2 pr-9 pl-3 text-sm text-gray-700 dark:text-gray-200 bg-transparent dark:text-white focus:outline-none focus:border-[#5a55d2] placeholder-transparent"
                />
                <label htmlFor="patientName" className="absolute right-8 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">إسم المريض</label>
              </div>
              <button onClick={() => setShowNewNotes(!showNewNotes)} className={`w-12 h-10 flex justify-center items-center rounded-xl border transition-colors ${showNewNotes ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-600 dark:bg-gray-700'}`} title="إضافة تفاصيل">
                <FileText size={18} />
              </button>
            </div>
            
            {showNewNotes && (
              <div className="flex flex-col gap-2 mb-3 animate-fade-in">
                <div className="relative w-full">
                  <textarea id="newPatientNotes" placeholder="تفاصيل الإجراء أو ملاحظات..." value={newPatientNotes} onChange={(e) => setNewPatientNotes(e.target.value)} rows={1} className="peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none resize-none placeholder-transparent" />
                  <label htmlFor="newPatientNotes" className="absolute right-2 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">تفاصيل الإجراء أو ملاحظات</label>
                </div>
                
                <div className="flex gap-1.5">
                  <div className="flex border border-gray-200 dark:border-gray-600 rounded-xl bg-transparent dark:bg-gray-800 focus-within:border-[#5a55d2] focus-within:ring-1 focus-within:ring-[#5a55d2] transition-all">
                    <div className="relative w-12 border-l border-gray-200 dark:border-gray-600">
                      <input id="newPatientAge" type="number" placeholder="العمر" value={newPatientAge} onChange={(e) => handleNewPatientAgeChange(e.target.value)} className="peer w-full text-xs bg-transparent dark:text-white rounded-r-xl p-2 text-center outline-none placeholder-transparent" />
                      <label htmlFor="newPatientAge" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 z-20">العمر</label>
                    </div>
                    <div className="relative w-16">
                      <input id="newPatientDob" type="number" placeholder="سنة الميلاد" value={newPatientDob} onChange={(e) => handleNewPatientDobChange(e.target.value)} className="peer w-full text-xs bg-transparent dark:text-white rounded-l-xl p-2 text-center outline-none placeholder-transparent" />
                      <label htmlFor="newPatientDob" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 z-20">الميلاد</label>
                    </div>
                  </div>
                  <div className="relative flex-1">
                    <input id="newPatientPhone" type="tel" placeholder="رقم الهاتف" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} className="peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 text-center focus:border-[#5a55d2] outline-none placeholder-transparent" />
                    <label htmlFor="newPatientPhone" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800">رقم الهاتف</label>
                  </div>
                  <div className="flex w-24 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 overflow-hidden">
                    <button onClick={() => setNewPatientGender('ذكر')} className={`flex-1 py-2 text-xs font-bold transition-colors ${newPatientGender === 'ذكر' ? 'bg-blue-500 dark:bg-blue-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'}`}>ذكر</button>
                    <div className="w-px bg-gray-200 dark:bg-gray-600"></div>
                    <button onClick={() => setNewPatientGender('أنثى')} className={`flex-1 py-2 text-xs font-bold transition-colors ${newPatientGender === 'أنثى' ? 'bg-pink-500 dark:bg-pink-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'}`}>أنثى</button>
                  </div>
                </div>

                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <input id="newPatientComplaint" type="text" placeholder="شكوى المريض..." value={newPatientComplaint} onChange={(e) => setNewPatientComplaint(e.target.value)} className="peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none placeholder-transparent" />
                    <label htmlFor="newPatientComplaint" className="absolute right-2 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">شكوى المريض</label>
                  </div>
                  <div className="relative flex-1">
                    <input id="newPatientDiagnosis" type="text" placeholder="التشخيص..." value={newPatientDiagnosis} onChange={(e) => setNewPatientDiagnosis(e.target.value)} className="peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none placeholder-transparent" />
                    <label htmlFor="newPatientDiagnosis" className="absolute right-2 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-white dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-white peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">التشخيص</label>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-gray-50 dark:border-gray-700 items-stretch">
              <div className="flex-1 relative">
                <span className="absolute -top-3 right-2 bg-white dark:bg-gray-800 px-1 text-[9px] font-bold text-gray-400 dark:text-gray-500">التكلفة</span>
                <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} className="w-full border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl py-1.5 px-2 text-center text-sm text-gray-700 dark:text-gray-200 font-bold focus:outline-none focus:border-[#5a55d2]" placeholder="0" />
              </div>
              <div className="flex-1 relative">
                <span className="absolute -top-3 right-2 bg-white dark:bg-gray-800 px-1 text-[9px] font-bold text-[#5a55d2] dark:text-indigo-400">المدفوع</span>
                <input type="number" value={paid} onChange={(e) => setPaid(e.target.value)} className="w-full border border-[#5a55d2] dark:border-indigo-500 bg-[#f8f7ff] dark:bg-indigo-900/20 dark:text-indigo-300 rounded-xl py-1.5 px-2 text-center text-sm text-[#5a55d2] dark:text-indigo-400 font-bold focus:outline-none" placeholder="0" />
              </div>
              <div className="flex-1 relative">
                <span className="absolute -top-3 right-2 bg-white dark:bg-gray-800 px-1 text-[9px] font-bold text-amber-500 dark:text-amber-400">المتبقي</span>
                <div className="w-full bg-[#fffcf5] dark:bg-amber-900/20 border border-amber-200 dark:border-amber-500/50 rounded-xl py-1.5 flex justify-center items-center h-full text-amber-500 dark:text-amber-400 font-bold text-sm">{formatCurrency((parseFloat(cost)||0)-(parseFloat(paid)||0))}</div>
              </div>
              <div className="relative shrink-0 flex">
                <button onClick={handleAddPatient} disabled={isAdding} className="w-12 bg-[#5a55d2] hover:bg-indigo-700 text-white rounded-xl flex justify-center items-center shadow-md"><Plus size={20} /></button>
              </div>
            </div>
          </div>

          {/* شريط الأدوات السريعة */}
          <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar pb-1">
            <button 
              onClick={() => { setShowReports(!showReports); setShowCalculator(false); }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shadow-sm border ${showReports ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:bg-gray-700'}`}
            >
              <BarChart2 size={14} /> 
              التقارير المالية
            </button>
            <button 
              onClick={() => { setShowCalculator(!showCalculator); setShowReports(false); }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shadow-sm border ${showCalculator ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:bg-gray-700'}`}
            >
              <Percent size={14} /> 
              حاسبة النسبة
            </button>
          </div>

          {/* قسم التقارير المالية (مخفي افتراضياً) */}
          {showReports && (
            <div className="animate-fade-in mb-5">
              <div className="grid grid-cols-2 gap-2">
                <div onClick={() => setReportModalType('cost')} className="bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 text-center flex flex-col justify-center transition-colors">
                  <p className="text-[10px] text-gray-600 dark:text-gray-300 font-bold mb-0.5 flex justify-center items-center gap-1">إجمالي التكلفة <Info size={10} /></p>
                  <p className="text-lg font-black text-gray-800 dark:text-gray-100">{formatCurrency(totalSystemCost)}</p>
                </div>
                <div onClick={() => setReportModalType('paid')} className="bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-indigo-50 dark:border-indigo-900/50 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 text-center flex flex-col justify-center transition-colors">
                  <p className="text-[10px] text-[#5a55d2] dark:text-indigo-400 font-bold mb-0.5 flex justify-center items-center gap-1">إجمالي المدفوعات <Info size={10} /></p>
                  <p className="text-lg font-black text-[#5a55d2] dark:text-indigo-400">{formatCurrency(totalSystemPaid)}</p>
                </div>
                <div onClick={() => setReportModalType('debts')} className="bg-[#fffcf5] dark:bg-amber-900/20 p-3 rounded-2xl shadow-sm border border-amber-100 dark:border-amber-900/50 cursor-pointer hover:bg-amber-50 dark:bg-amber-900/20 text-center flex flex-col justify-center transition-colors">
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold mb-0.5 flex justify-center items-center gap-1">إجمالي المتبقي <Info size={10} /></p>
                  <p className="text-lg font-black text-amber-600 dark:text-amber-400">{formatCurrency(totalSystemRemaining)}</p>
                </div>
                <div onClick={() => setReportModalType('lab')} className="bg-red-50 dark:bg-red-900/20/50 p-3 rounded-2xl shadow-sm border border-red-100 cursor-pointer hover:bg-red-50 dark:bg-red-900/20 text-center flex flex-col justify-center transition-colors">
                  <p className="text-[10px] text-red-500 font-bold mb-0.5 flex justify-center items-center gap-1">حساب المعامل <Info size={10} /></p>
                  <p className="text-lg font-black text-red-500">{formatCurrency(totalSystemLabCost)}</p>
                </div>
              </div>
            </div>
          )}

          {/* حاسبة النسبة المتطورة */}
          {showCalculator && (
            <div className="animate-fade-in mb-5">
              <div className="bg-[#f0f2fb] p-3 rounded-2xl border border-[#e2e6fa] flex flex-col gap-3">
                {/* نسخة مصغرة من التفاصيل المالية */}
                <div className="flex items-center justify-between gap-1 bg-white dark:bg-gray-800 p-2 rounded-xl border border-indigo-50 dark:border-indigo-900/50 shadow-sm">
                  <div className="flex flex-col items-center flex-1 border-l border-gray-100 dark:border-gray-700">
                    <span className="text-[8px] text-gray-400 dark:text-gray-500 font-bold">التكلفة</span>
                    <span className="text-[11px] font-bold text-gray-700 dark:text-gray-200">{formatCurrency(totalSystemCost)}</span>
                  </div>
                  <div className="flex flex-col items-center flex-1 border-l border-gray-100 dark:border-gray-700">
                    <span className="text-[8px] text-[#5a55d2] dark:text-indigo-400 font-bold">المدفوعات</span>
                    <span className="text-[11px] font-bold text-[#5a55d2] dark:text-indigo-400">{formatCurrency(totalSystemPaid)}</span>
                  </div>
                  <div className="flex flex-col items-center flex-1 border-l border-gray-100 dark:border-gray-700">
                    <span className="text-[8px] text-amber-500 dark:text-amber-400 font-bold">المتبقي</span>
                    <span className="text-[11px] font-bold text-amber-500 dark:text-amber-400">{formatCurrency(totalSystemRemaining)}</span>
                  </div>
                  <div className="flex flex-col items-center flex-1">
                    <span className="text-[8px] text-red-500 dark:text-red-400 font-bold">المعمل</span>
                    <span className="text-[11px] font-bold text-red-500 dark:text-red-400">{formatCurrency(totalSystemLabCost)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Percent size={14} className="text-[#5a55d2] dark:text-indigo-400" />
                    <input type="number" value={calcPercent} onChange={(e) => setCalcPercent(e.target.value)} className="w-10 text-center text-sm font-bold text-[#5a55d2] dark:text-indigo-400 bg-white dark:bg-gray-800 border border-indigo-100 dark:border-indigo-800 rounded-lg py-1 focus:outline-none" />
                  </div>
                  <div className="flex gap-1 flex-wrap justify-center">
                    {[40, 45, 50, 55, 60].map(pct => (
                      <button key={pct} onClick={() => setCalcPercent(pct.toString())} className={`px-2 py-1 rounded-lg text-[10px] font-bold ${calcPercent === pct.toString() ? 'bg-white dark:bg-gray-800 text-[#5a55d2] dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800'}`}>{pct}%</button>
                    ))}
                  </div>
                  <div className="flex-1 bg-[#10b981] text-white rounded-lg px-2 py-1.5 flex justify-center items-center ml-1">
                    <span className="text-sm font-black truncate">{formatCurrency(((calcFromTotal ? totalSystemCost : calcFromRemaining ? totalSystemRemaining : totalSystemPaid) - (deductLabCost ? totalSystemLabCost : 0)) * (parseFloat(calcPercent) || 0) / 100)}</span>
                  </div>
                </div>
                
                {/* صف التحكم (Toggles) */}
                <div className="flex gap-1.5 flex-wrap">
                   <button 
                     onClick={() => setDeductLabCost(!deductLabCost)} 
                     className={`px-2 py-1 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-colors border ${deductLabCost ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200' : 'bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600'}`}
                   >
                     <FlaskConical size={10} /> {deductLabCost ? 'تم خصم المعمل' : 'استقطاع المعمل؟'}
                   </button>
                   <button 
                     onClick={() => { setCalcFromRemaining(!calcFromRemaining); if (!calcFromRemaining) setCalcFromTotal(false); }} 
                     className={`px-2 py-1 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-colors border ${calcFromRemaining ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-200' : 'bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600'}`}
                   >
                     <Calculator size={10} /> {calcFromRemaining ? 'حساب من المتبقي' : 'نسبة المتبقي'}
                   </button>
                   <button 
                     onClick={() => { setCalcFromTotal(!calcFromTotal); if (!calcFromTotal) setCalcFromRemaining(false); }} 
                     className={`px-2 py-1 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-colors border ${calcFromTotal ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-700' : 'bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600'}`}
                   >
                     <Calculator size={10} /> {calcFromTotal ? 'حساب من الإجمالي' : 'نسبة الإجمالي'}
                   </button>
                </div>
              </div>
            </div>
          )}

          {/* شريط البحث والفرز */}
          <div className="flex justify-between items-center mb-3 px-1 relative z-30 gap-2">
            <h2 className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 whitespace-nowrap">
              <List size={14} /> المرضى ({displayPatients.length})
            </h2>
            <div className="relative flex-1">
              <Search className="absolute right-2 top-1.5 text-gray-400 dark:text-gray-500" size={14} />
              <input type="text" placeholder="بحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-full py-1 pr-7 pl-2 text-xs focus:outline-none focus:border-[#5a55d2]" />
            </div>
            <div className="flex items-center gap-1.5 relative">
              <button onClick={() => {setShowMonthMenu(!showMonthMenu); setShowSortMenu(false);}} className={`p-1.5 rounded-lg border ${selectedMonth !== 'all' ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-[#5a55d2] dark:text-indigo-400' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'}`}><Calendar size={14} /></button>
              <button onClick={() => {setShowSortMenu(!showSortMenu); setShowMonthMenu(false);}} className={`p-1.5 rounded-lg border ${sortBy !== 'date' || !sortDesc ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-[#5a55d2] dark:text-indigo-400' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'}`}><ArrowUpDown size={14} /></button>
            
              {showMonthMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMonthMenu(false)}></div>
                  <div className="absolute left-0 top-full mt-2 w-max min-w-[120px] max-w-[200px] bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 p-2 z-50 flex flex-col gap-1">
                    <button onClick={() => { setSelectedMonth('all'); setShowMonthMenu(false); }} className={`text-xs px-3 py-2 rounded-lg text-right ${selectedMonth === 'all' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-[#5a55d2] font-bold' : 'text-gray-600 dark:text-gray-300'}`}>كل الأشهر</button>
                    {availableMonths.map(m => (
                      <button key={m} onClick={() => { setSelectedMonth(m); setShowMonthMenu(false); }} className={`text-xs px-3 py-2 rounded-lg text-right ${selectedMonth === m ? 'bg-indigo-50 dark:bg-indigo-900/30 text-[#5a55d2] font-bold' : 'text-gray-600 dark:text-gray-300'}`}>{m}</button>
                    ))}
                  </div>
                </>
              )}
              {showSortMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSortMenu(false)}></div>
                  <div className="absolute left-0 top-full mt-2 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 p-2 z-50 flex flex-col gap-1">
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold px-2 py-1">ترتيب حسب:</p>
                    {[{ id: 'date', label: 'تاريخ الإضافة' }, { id: 'cost', label: 'التكلفة' }, { id: 'paid', label: 'المدفوع' }, { id: 'remaining', label: 'المتبقي' }, { id: 'custom', label: 'مخصص (يدوي)' }].map(s => (
                      <button key={s.id} onClick={() => { setSortBy(s.id); if(s.id === 'custom') setShowSortMenu(false); }} className={`text-xs px-3 py-2 rounded-lg text-right flex justify-between items-center ${sortBy === s.id ? 'bg-indigo-50 dark:bg-indigo-900/30 text-[#5a55d2] font-bold' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-700'}`}>
                        {s.label}
                        {sortBy === s.id && <Check size={14} />}
                      </button>
                    ))}
                    {sortBy !== 'custom' && (
                      <>
                        <div className="h-px bg-gray-100 dark:bg-gray-700 my-1"></div>
                        <button onClick={() => {setSortDesc(!sortDesc); setShowSortMenu(false);}} className="text-xs px-3 py-2 rounded-lg text-right flex justify-between items-center text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-700">
                          <span>{sortDesc ? 'تنازلي (الأعلى/الأحدث)' : 'تصاعدي (الأقل/الأقدم)'}</span>
                          <ArrowUpDown size={14} className="text-gray-400 dark:text-gray-500" />
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mb-4">
            {displayPatients.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
                <User size={64} className="mb-4 text-gray-300" strokeWidth={1.5} />
                <p className="text-lg font-bold mb-1 text-gray-500 dark:text-gray-400">لا يوجد مرضى حالياً</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">أضف مريضاً جديداً من الأعلى</p>
              </div>
            ) : (
              displayPatients.map((p, i) => (
                <PatientCard key={p.id} patient={p} index={i} total={displayPatients.length} isCustomSort={sortBy === 'custom'} onMoveUp={(idx) => moveItem(idx, -1)} onMoveDown={(idx) => moveItem(idx, 1)} onPress={handleSelectPatient} />
              ))
            )}
          </div>
        </main>

        {/* ==========================================
            نافذة تفاصيل المريض المتقدمة
        ========================================== */}
        {selectedPatient && (
          <div className="absolute inset-0 z-[100] bg-black/40 flex justify-center items-end sm:items-center sm:p-4 backdrop-blur-sm" onClick={() => { setSelectedPatient(null); setIsEditingPatientDetails(false); setIsEditingFinancialDetails(false); }}>
            <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh]" onClick={e => e.stopPropagation()}>
              
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 leading-none flex items-center gap-2">
                  <Stethoscope size={20} className="text-[#5a55d2]" /> {selectedPatient.name}
                </h2>
                <button onClick={() => { setSelectedPatient(null); setIsEditingPatientDetails(false); setIsEditingFinancialDetails(false); }} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:bg-gray-600 dark:hover:bg-gray-600"><X size={18} /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {/* تفاصيل المريض الإضافية */}
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl mb-4 border border-gray-100 dark:border-dashed dark:border-gray-600">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-bold text-gray-600 dark:text-gray-300 flex items-center gap-1"><User size={14} /> تفاصيل المريض</h3>
                    <div className="flex items-center gap-1">
                      {isPatientDetailsModified && (
                        <button onClick={handleSavePatientDetails} className="p-1.5 rounded-lg bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/70 transition-colors animate-fade-in">
                          <Check size={14} />
                        </button>
                      )}
                      <button onClick={() => isEditingPatientDetails ? handleCancelPatientDetails() : setIsEditingPatientDetails(true)} className={`p-1.5 rounded-lg transition-colors ${isEditingPatientDetails ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                        {isEditingPatientDetails ? <X size={14} /> : <Edit2 size={14} />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-1.5">
                      <div className={`flex border border-gray-200 dark:border-gray-600 rounded-xl bg-transparent transition-all ${isEditingPatientDetails ? 'focus-within:border-[#5a55d2] focus-within:ring-1 focus-within:ring-[#5a55d2]' : 'opacity-80'}`}>
                        <div className="relative w-12 border-l border-gray-200 dark:border-gray-600">
                          <input id="selectedPatientAge" type="number" placeholder="العمر" value={selectedPatient.age || ''} onChange={(e) => handlePatientAgeChange(selectedPatient, e.target.value)} readOnly={!isEditingPatientDetails} className={`peer w-full text-xs bg-transparent dark:text-white rounded-r-xl p-2 text-center outline-none placeholder-transparent ${!isEditingPatientDetails ? 'pointer-events-none' : ''}`} />
                          <label htmlFor="selectedPatientAge" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-gray-50 dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-gray-50 peer-focus:dark:bg-gray-800 z-20">العمر</label>
                        </div>
                        <div className="relative w-16">
                          <input id="selectedPatientDob" type="number" placeholder="سنة الميلاد" value={selectedPatient.dateOfBirth || ''} onChange={(e) => handlePatientDobChange(selectedPatient, e.target.value)} readOnly={!isEditingPatientDetails} className={`peer w-full text-xs bg-transparent dark:text-white rounded-l-xl p-2 text-center outline-none placeholder-transparent ${!isEditingPatientDetails ? 'pointer-events-none' : ''}`} />
                          <label htmlFor="selectedPatientDob" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-gray-50 dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-gray-50 peer-focus:dark:bg-gray-800 z-20">الميلاد</label>
                        </div>
                      </div>
                      <div className={`relative flex-1 ${!isEditingPatientDetails ? 'opacity-80' : ''}`}>
                        <input id="selectedPatientPhone" type="tel" placeholder="رقم الهاتف" value={selectedPatient.phone || ''} onChange={(e) => setSelectedPatient({...selectedPatient, phone: e.target.value})} readOnly={!isEditingPatientDetails} className={`peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 text-center focus:border-[#5a55d2] outline-none placeholder-transparent ${!isEditingPatientDetails ? 'pointer-events-none' : ''}`} />
                        <label htmlFor="selectedPatientPhone" className="absolute right-0 left-0 mx-auto w-fit px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-gray-50 dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-gray-50 peer-focus:dark:bg-gray-800">رقم الهاتف</label>
                      </div>
                      <div className={`flex w-24 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 overflow-hidden ${!isEditingPatientDetails ? 'opacity-80' : ''}`}>
                        <button disabled={!isEditingPatientDetails} onClick={() => setSelectedPatient({...selectedPatient, gender: 'ذكر'})} className={`flex-1 py-2 text-xs font-bold transition-colors ${selectedPatient.gender === 'ذكر' ? 'bg-blue-500 dark:bg-blue-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'}`}>ذكر</button>
                        <div className="w-px bg-gray-200 dark:bg-gray-600"></div>
                        <button disabled={!isEditingPatientDetails} onClick={() => setSelectedPatient({...selectedPatient, gender: 'أنثى'})} className={`flex-1 py-2 text-xs font-bold transition-colors ${selectedPatient.gender === 'أنثى' ? 'bg-pink-500 dark:bg-pink-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'}`}>أنثى</button>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <div className={`relative flex-1 ${!isEditingPatientDetails ? 'opacity-80' : ''}`}>
                        <input id="selectedPatientComplaint" type="text" placeholder="شكوى المريض..." value={selectedPatient.complaint || ''} onChange={(e) => setSelectedPatient({...selectedPatient, complaint: e.target.value})} readOnly={!isEditingPatientDetails} className={`peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none placeholder-transparent ${!isEditingPatientDetails ? 'pointer-events-none' : ''}`} />
                        <label htmlFor="selectedPatientComplaint" className="absolute right-2 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-gray-50 dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-gray-50 peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">شكوى المريض</label>
                      </div>
                      <div className={`relative flex-1 ${!isEditingPatientDetails ? 'opacity-80' : ''}`}>
                        <input id="selectedPatientDiagnosis" type="text" placeholder="التشخيص..." value={selectedPatient.diagnosis || ''} onChange={(e) => setSelectedPatient({...selectedPatient, diagnosis: e.target.value})} readOnly={!isEditingPatientDetails} className={`peer w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none placeholder-transparent ${!isEditingPatientDetails ? 'pointer-events-none' : ''}`} />
                        <label htmlFor="selectedPatientDiagnosis" className="absolute right-2 px-1 transition-all duration-200 pointer-events-none text-gray-400 dark:text-gray-500 -top-2 text-[8px] bg-gray-50 dark:bg-gray-800 peer-placeholder-shown:top-2 peer-placeholder-shown:text-xs peer-placeholder-shown:bg-transparent peer-focus:-top-2 peer-focus:text-[8px] peer-focus:bg-gray-50 peer-focus:dark:bg-gray-800 after:content-['...'] after:opacity-0 peer-placeholder-shown:after:opacity-100 peer-focus:after:opacity-0">التشخيص</label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* قسم المبالغ + زر العمليات المالية الجديد */}
                <div className="mb-4 relative">
                  <div className="flex justify-between items-center mb-2 px-1">
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">التقرير المالي للمريض</span>
                    <div className="flex items-center gap-1">
                      {isFinancialModified && (
                        <button onClick={handleSaveFinancialDetails} className="p-1.5 rounded-lg bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/70 transition-colors animate-fade-in">
                          <Check size={14} />
                        </button>
                      )}
                      <button onClick={() => isEditingFinancialDetails ? handleCancelFinancialDetails() : setIsEditingFinancialDetails(true)} className={`p-1.5 rounded-lg transition-colors ${isEditingFinancialDetails ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                        {isEditingFinancialDetails ? <X size={14} /> : <Edit2 size={14} />}
                      </button>
                      <button 
                        onClick={() => setShowFinancialMenu(!showFinancialMenu)}
                        className="p-1 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-600 dark:hover:bg-gray-600 transition-colors"
                      >
                        <MoreHorizontal size={16} className="text-gray-600 dark:text-gray-300" />
                      </button>
                    </div>
                    
                    {/* القائمة المنسدلة للعمليات المالية */}
                    {showFinancialMenu && (
                      <>
                        <div className="fixed inset-0 z-[105]" onClick={() => setShowFinancialMenu(false)}></div>
                        <div className="absolute left-0 top-8 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 p-1.5 z-[110] flex flex-col gap-0.5 animate-fade-in">
                          <button onClick={() => {setFinancialAction('lab'); setShowFinancialMenu(false);}} className="text-xs px-2 py-2 rounded-lg text-right flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-gray-700"><FlaskConical size={14} className="text-red-500" /> إضافة حساب معمل</button>
                          <button onClick={() => {setFinancialAction('discount'); setShowFinancialMenu(false);}} className="text-xs px-2 py-2 rounded-lg text-right flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-gray-700"><Gift size={14} className="text-emerald-500" /> عمل خصم للمريض</button>
                          <button onClick={() => {setFinancialAction('fee'); setShowFinancialMenu(false);}} className="text-xs px-2 py-2 rounded-lg text-right flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-gray-700"><Receipt size={14} className="text-amber-500" /> رسوم إضافية</button>
                          <button onClick={() => {setFinancialAction('refund'); setShowFinancialMenu(false);}} className="text-xs px-2 py-2 rounded-lg text-right flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-gray-700"><Undo size={14} className="text-indigo-500" /> استرداد مالي (إرجاع)</button>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <div className={`flex-1 bg-gray-50 dark:bg-gray-700 p-2 rounded-xl text-center border border-gray-100 dark:border-gray-700 transition-all ${isEditingFinancialDetails ? 'ring-1 ring-[#5a55d2]' : 'opacity-80'}`}>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold mb-1">إجمالي التكلفة</p>
                      <input type="number" value={selectedPatient.cost} onChange={(e) => setSelectedPatient({...selectedPatient, cost: parseFloat(e.target.value)||0, remaining: (parseFloat(e.target.value)||0)-selectedPatient.paid})} readOnly={!isEditingFinancialDetails} className={`w-full text-center text-lg font-bold text-gray-700 dark:text-gray-200 bg-transparent dark:text-white border-0 focus:ring-0 p-0 m-0 ${!isEditingFinancialDetails ? 'pointer-events-none' : ''}`} />
                    </div>
                    <div className="flex-1 bg-[#f8f7ff] dark:bg-indigo-900/20 p-2 rounded-xl text-center border border-indigo-50 dark:border-indigo-900/50 flex flex-col justify-center">
                      <p className="text-[10px] text-[#5a55d2] dark:text-indigo-400 font-bold mb-1">إجمالي المدفوعات</p>
                      <p className="text-lg font-black text-[#5a55d2] dark:text-indigo-400 leading-none">{formatCurrency(selectedPatient.paid)}</p>
                    </div>
                    <div className="flex-1 bg-[#fffcf5] dark:bg-amber-900/20 p-2 rounded-xl text-center border border-amber-100 dark:border-amber-900/50 flex flex-col justify-center">
                      <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold mb-1">المتبقي</p>
                      <p className="text-lg font-black text-amber-500 leading-none">{formatCurrency(selectedPatient.remaining)}</p>
                    </div>
                  </div>
                </div>

                <div className={`bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-2xl mb-4 border border-indigo-100 dark:border-indigo-800 transition-all ${isEditingFinancialDetails ? 'ring-1 ring-[#5a55d2]' : 'opacity-80'}`}>
                  <h3 className="text-xs font-bold text-[#5a55d2] mb-2 flex items-center gap-1"><Calendar size={14} /> موعد الجلسة القادمة</h3>
                  <div className="flex gap-2">
                    <input type="text" placeholder="التاريخ (مثلاً: 15 مايو)" value={selectedPatient.nextAppointmentDate} onChange={(e) => setSelectedPatient({...selectedPatient, nextAppointmentDate: e.target.value})} readOnly={!isEditingFinancialDetails} className={`flex-1 text-xs border-0 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 bg-white dark:bg-gray-800 dark:text-white ${!isEditingFinancialDetails ? 'pointer-events-none' : ''}`} />
                    <input type="text" placeholder="الساعة" value={selectedPatient.nextAppointmentTime} onChange={(e) => setSelectedPatient({...selectedPatient, nextAppointmentTime: e.target.value})} readOnly={!isEditingFinancialDetails} className={`w-20 text-xs border-0 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 text-center bg-white dark:bg-gray-800 dark:text-white ${!isEditingFinancialDetails ? 'pointer-events-none' : ''}`} />
                  </div>
                </div>

                {/* نموذج إدخال العملية المالية (يظهر عند اختيار عنصر من القائمة السابقة) */}
                {financialAction && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 p-3 rounded-2xl mb-4 animate-fade-in flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300">
                        {financialAction === 'lab' && <><FlaskConical size={14} className="text-red-500"/> حساب معمل</>}
                        {financialAction === 'discount' && <><Gift size={14} className="text-emerald-500"/> عمل خصم</>}
                        {financialAction === 'fee' && <><Receipt size={14} className="text-amber-500"/> رسوم إضافية</>}
                        {financialAction === 'refund' && <><Undo size={14} className="text-indigo-500"/> استرداد مالي</>}
                      </h3>
                      <button onClick={() => {setFinancialAction(null); setFinAmount(''); setFinNote('');}} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"><X size={14} /></button>
                    </div>
                    <div className="flex gap-2">
                      <input type="number" placeholder="المبلغ..." value={finAmount} onChange={(e) => setFinAmount(e.target.value)} className="w-20 text-xs border border-indigo-200 dark:border-indigo-700 rounded-xl p-2 focus:border-[#5a55d2] outline-none text-center bg-white dark:bg-gray-800 shrink-0" />
                      {financialAction === 'lab' ? (
                        <>
                          <input type="text" placeholder="اسم المعمل" value={finNote} onChange={(e) => setFinNote(e.target.value)} className="flex-1 min-w-0 text-xs border border-indigo-200 dark:border-indigo-700 rounded-xl p-2 focus:border-[#5a55d2] outline-none bg-white dark:bg-gray-800" />
                          <input type="text" placeholder="نوع العمل" value={finLabWorkType} onChange={(e) => setFinLabWorkType(e.target.value)} className="flex-1 min-w-0 text-xs border border-indigo-200 dark:border-indigo-700 rounded-xl p-2 focus:border-[#5a55d2] outline-none bg-white dark:bg-gray-800" />
                        </>
                      ) : (
                        <input type="text" placeholder="ملاحظة (اختياري)..." value={finNote} onChange={(e) => setFinNote(e.target.value)} className="flex-1 text-xs border border-indigo-200 dark:border-indigo-700 rounded-xl p-2 focus:border-[#5a55d2] outline-none bg-white dark:bg-gray-800" />
                      )}
                      <button onClick={executeFinancialAction} className="bg-[#5a55d2] text-white px-3 rounded-xl hover:bg-indigo-700 transition-colors shrink-0"><Check size={16} /></button>
                    </div>
                  </div>
                )}

                {/* نموذج الجلسة العادية */}
                <div className="bg-white dark:bg-gray-800 border border-dashed border-gray-200 dark:border-gray-600 p-3 rounded-2xl mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {editingVisitId ? <Edit2 size={14} className="text-[#5a55d2] dark:text-indigo-400" /> : <Plus size={14} />} 
                      {editingVisitId ? 'تعديل بيانات الجلسة' : 'تسجيل إجراء / دفعة جديدة'}
                    </h3>
                  </div>
                  <div className="flex flex-col gap-2">
                    
                    <div className="flex gap-2">
                      <input type="text" placeholder="نوع الإجراء (مثلاً: حشو عصب)" value={sessionProcedure} onChange={(e) => setSessionProcedure(e.target.value)} className="flex-1 text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2.5 focus:border-[#5a55d2] outline-none" />
                      <button onClick={() => setShowSessionDetails(!showSessionDetails)} className={`w-10 flex justify-center items-center rounded-xl border transition-colors ${showSessionDetails ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-600'}`}>
                        <FileText size={14} />
                      </button>
                    </div>

                    {showSessionDetails && (
                      <textarea placeholder="تفاصيل دقيقة للإجراء (اختياري)..." value={sessionNotes} onChange={(e) => setSessionNotes(e.target.value)} rows={1} className="w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none resize-none animate-fade-in" />
                    )}

                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <span className="absolute -top-2 right-2 bg-white dark:bg-gray-800 px-1 text-[8px] text-gray-400 dark:text-gray-500">تكلفة الإجراء</span>
                        <input type="number" placeholder="0" value={sessionCost} onChange={(e) => setSessionCost(e.target.value)} className="w-full text-xs border border-gray-200 dark:border-gray-600 bg-transparent dark:text-white rounded-xl p-2 focus:border-[#5a55d2] outline-none text-center" />
                      </div>
                      
                      <div className="flex-1 relative">
                        <span className="absolute -top-2 right-2 bg-white dark:bg-gray-800 px-1 text-[8px] text-[#5a55d2] dark:text-indigo-400">المدفوع الان</span>
                        <input type="number" placeholder="0" value={sessionPaid} onChange={(e) => setSessionPaid(e.target.value)} className="w-full text-xs border border-[#5a55d2] dark:border-indigo-500 rounded-xl p-2 focus:border-[#5a55d2] outline-none text-center font-bold text-[#5a55d2] dark:text-indigo-400 bg-[#f8f7ff] dark:bg-indigo-900/20" />
                      </div>

                      {editingVisitId ? (
                        <div className="flex gap-1 items-center">
                          <button onClick={handleAddSession} className="bg-[#5a55d2] text-white h-full px-3 rounded-xl hover:bg-indigo-700 transition-colors flex justify-center items-center"><Check size={16} /></button>
                          <button onClick={() => {setEditingVisitId(null); setSessionProcedure(''); setSessionCost(''); setSessionPaid(''); setSessionNotes(''); setShowSessionDetails(false);}} className="bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 h-full px-3 rounded-xl hover:bg-gray-300 transition-colors flex justify-center items-center"><X size={16} /></button>
                        </div>
                      ) : (
                        <button onClick={handleAddSession} className="bg-[#10b981] text-white px-4 rounded-xl hover:bg-emerald-600 transition-colors flex justify-center items-center"><Plus size={18} /></button>
                      )}
                    </div>
                  </div>
                </div>

                {/* قسم السجلات المطوي (Accordion) */}
                <div onClick={() => setIsHistoryExpanded(!isHistoryExpanded)} className="flex items-center justify-between mb-2 px-1 cursor-pointer bg-gray-50 dark:bg-gray-700 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 dark:bg-gray-700 transition-colors border border-gray-100 dark:border-gray-700">
                  <h3 className="text-xs font-bold text-gray-600 dark:text-gray-300 flex items-center gap-1">
                    <History size={14} className="text-[#5a55d2]" /> سجل الجلسات والمدفوعات ({selectedPatient.visits.length})
                  </h3>
                  {isHistoryExpanded ? <ChevronUp size={16} className="text-gray-400 dark:text-gray-500" /> : <ChevronDown size={16} className="text-gray-400 dark:text-gray-500" />}
                </div>

                {isHistoryExpanded && (
                  <div className="space-y-2 animate-fade-in mb-4">
                    {(() => {
                      // حساب الرصيد التراكمي لعرضه في الشريط المصغر
                      let runningCost = parseFloat(selectedPatient.cost as any) || 0;
                      let runningPaid = parseFloat(selectedPatient.paid as any) || 0;

                      const visitsWithSnapshots = [...selectedPatient.visits].map((v) => {
                        const currentSnapshot = {
                          cost: runningCost,
                          paid: runningPaid,
                          remaining: runningCost - runningPaid
                        };
                        // خصم مساهمة هذه العملية للحصول على الأرصدة التي كانت قبلها
                        runningCost -= (parseFloat(v.cost as any) || 0);
                        runningPaid -= (parseFloat(v.paid as any) || 0);
                        return { ...v, snapshot: currentSnapshot };
                      });

                      return visitsWithSnapshots.map((v) => (
                        <div key={v.id} className={`flex flex-col p-3 rounded-xl border shadow-sm ${v.isFinancial ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-100 dark:border-indigo-800' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}>
                          
                          {/* السطر الأول: التاريخ وأزرار التحكم */}
                          <div className="flex justify-between items-center mb-2 border-b border-gray-50 dark:border-gray-700 pb-2">
                            <span className="text-[10px] text-[#5a55d2] dark:text-indigo-300 font-bold bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-md flex items-center gap-1"><Calendar size={10} /> {v.date}</span>
                            <div className="flex gap-3">
                              {!v.isFinancial && <button onClick={() => handleEditSession(v)} className="text-[#5a55d2] dark:text-indigo-400 text-[10px] font-bold flex items-center gap-0.5 hover:underline"><Edit2 size={10}/> تعديل</button>}
                              <button onClick={() => handleDeleteSession(v.id, v.isFinancial)} className="text-red-500 dark:text-red-400 text-[10px] font-bold flex items-center gap-0.5 hover:underline">
                                {v.isFinancial ? <Undo size={10}/> : <Trash2 size={10}/>} 
                                {v.isFinancial ? 'تراجع' : 'حذف'}
                              </button>
                            </div>
                          </div>

                          <div className="flex justify-between items-start w-full">
                            <div className="flex-1 pr-1">
                              <p className={`text-xs font-bold leading-tight mb-1 flex items-center gap-1 ${v.type === 'discount' ? 'text-emerald-600 dark:text-emerald-400' : v.type === 'refund' ? 'text-indigo-500 dark:text-indigo-400' : v.type === 'fee' ? 'text-amber-600 dark:text-amber-400' : v.type === 'lab' ? 'text-red-500 dark:text-red-400' : 'text-gray-800 dark:text-gray-100'}`}>
                                {v.type === 'discount' && <Gift size={12}/>}
                                {v.type === 'fee' && <Receipt size={12}/>}
                                {v.type === 'refund' && <Undo size={12}/>}
                                {v.type === 'lab' && <FlaskConical size={12}/>}
                                {v.procedure}
                              </p>
                              {v.notes && <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-1 leading-tight">{v.notes}</p>}
                            </div>
                            <div className="text-left flex flex-col items-end justify-center min-w-[70px] pl-1 gap-0.5">
                              {v.cost > 0 && <span className={`${v.type === 'fee' ? 'text-sm font-black text-amber-600 dark:text-amber-400' : 'text-[10px] font-bold text-gray-500 dark:text-gray-400'}`}>تكلفة: {v.type === 'fee' ? '+' : ''}{formatCurrency(v.cost)}</span>}
                              {v.cost < 0 && <span className="text-sm font-black text-emerald-500 dark:text-emerald-400">خصم: {formatCurrency(Math.abs(v.cost))}</span>}
                              
                              {v.paid > 0 && <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">دفع: +{formatCurrency(v.paid)}</span>}
                              {v.paid < 0 && <span className="text-sm font-black text-indigo-500 dark:text-indigo-400">إرجاع: {formatCurrency(Math.abs(v.paid))}</span>}
                              
                              {v.labCost > 0 && <span className="text-sm font-black text-red-500 dark:text-red-400">معمل: {formatCurrency(v.labCost)}</span>}
                              {(!v.cost && !v.paid && !v.labCost) && <span className="text-[10px] text-gray-400 dark:text-gray-500">بدون مبالغ</span>}
                            </div>
                          </div>

                          {/* شريط حالة الحساب المصغر بعد العملية */}
                          <div className="mt-2 bg-gray-50 dark:bg-gray-700 rounded-md p-1.5 flex justify-between items-center text-[9px] text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700 shadow-sm">
                            <span className="font-bold text-gray-600 dark:text-gray-300">الرصيد بعدها:</span>
                            <span>التكلفة: <span className="font-bold text-gray-700 dark:text-gray-200">{formatCurrency(v.snapshot.cost)}</span></span>
                            <span className="text-[#5a55d2] dark:text-indigo-400">المدفوع: <span className="font-bold">{formatCurrency(v.snapshot.paid)}</span></span>
                            <span className="text-amber-600 dark:text-amber-400">المتبقي: <span className="font-bold">{formatCurrency(v.snapshot.remaining)}</span></span>
                          </div>
                        </div>
                      ));
                    })()}
                    {selectedPatient.visits.length === 0 && (
                      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 py-2">لا توجد سجلات</p>
                    )}
                  </div>
                )}

                <textarea rows={2} placeholder="ملاحظات عامة لملف المريض..." value={selectedPatient.notes} onChange={(e) => updatePatient({...selectedPatient, notes: e.target.value})} className="w-full border border-gray-100 dark:border-gray-700 rounded-xl p-3 text-xs mt-2 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:border-[#5a55d2] resize-none" />
                
                <button onClick={() => handleDeletePatient(selectedPatient.id)} className="w-full mt-6 text-red-400 hover:text-red-600 dark:text-red-400 text-xs font-bold py-2 border border-dashed border-red-100 rounded-xl">حذف ملف المريض بالكامل</button>
              </div>
            </div>
          </div>
        )}

        {/* نافذة التقارير المجمعة */}
        {reportModalType !== 'none' && (
          <div className="absolute inset-0 z-[110] bg-black/50 flex justify-center items-center backdrop-blur-sm p-4" onClick={() => setReportModalType('none')}>
            <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl shadow-2xl flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-700">
                <h2 className={`text-lg font-bold flex items-center gap-2 ${reportModalType === 'debts' ? 'text-amber-600 dark:text-amber-400' : reportModalType === 'paid' ? 'text-[#5a55d2] dark:text-indigo-400' : reportModalType === 'lab' ? 'text-red-500 dark:text-red-400' : 'text-gray-800 dark:text-gray-100'}`}>
                  <Info size={20} /> 
                  {reportModalType === 'debts' ? 'كشف الديون (المتبقي)' : 
                   reportModalType === 'paid' ? 'كشف المبالغ المدفوعة' : 
                   reportModalType === 'cost' ? 'كشف إجمالي التكاليف' : 
                   'كشف حسابات المعمل'}
                </h2>
                <button onClick={() => setReportModalType('none')} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"><X size={18} className="text-gray-600 dark:text-gray-300" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {reportData.map(p => (
                  <div key={p.id} onClick={() => { setSelectedPatient(p); setReportModalType('none'); }} className="flex justify-between items-center border-b border-gray-50 dark:border-gray-700 py-3 cursor-pointer hover:bg-gray-50 dark:bg-gray-700 px-2 rounded-lg transition-colors">
                    <span className="font-bold text-sm text-gray-800 dark:text-gray-100">{p.name}</span>
                    <span className={`font-black px-3 py-1 rounded-lg text-sm ${reportModalType === 'debts' ? 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20' : reportModalType === 'paid' ? 'text-[#5a55d2] dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : reportModalType === 'lab' ? 'text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20' : 'text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700'}`}>
                      {p.val}
                    </span>
                  </div>
                ))}
                {reportData.length === 0 && (
                  <div className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">لا توجد بيانات مرتبطة بهذا القسم 🎉</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* نظام التنبيهات المخصص (Custom Dialogs) */}
        {dialog.visible && (
          <div className="absolute inset-0 z-[200] bg-black/50 flex justify-center items-center backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl shadow-2xl p-5 flex flex-col gap-4 animate-fade-in">
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                {dialog.type === 'confirm' ? <Info className="text-amber-500" size={20}/> : <Info className="text-indigo-500" size={20}/>}
                {dialog.type === 'confirm' ? 'تأكيد الإجراء' : 'تنبيه'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{dialog.message}</p>
              <div className="flex justify-end gap-2 mt-2">
                <button onClick={() => setDialog({ ...dialog, visible: false, message: '', type: 'alert', onConfirm: null })} className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold hover:bg-gray-200 dark:bg-gray-600 dark:hover:bg-gray-600 transition-colors">
                  {dialog.type === 'confirm' ? 'إلغاء' : 'حسناً فهمت'}
                </button>
                {dialog.type === 'confirm' && dialog.onConfirm && (
                  <button onClick={() => { if(dialog.onConfirm) dialog.onConfirm(); setDialog({ ...dialog, visible: false, message: '', type: 'alert', onConfirm: null }); }} className="px-5 py-2.5 bg-red-500 text-white rounded-xl text-xs font-bold hover:bg-red-600 transition-colors">
                    نعم، تأكيد
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

