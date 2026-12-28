/* =====================================================================
   TuitionTrack – Smart Tuition Management System
   Vanilla JavaScript | Zero External Dependencies | localStorage Store
   ===================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'tuitiontrack_data_v2';
  const SCHEMA_VERSION = 1;
  const CLASSES = [6, 7, 8, 9, 10];
  const NAME_REGEX = /^[\p{L}][\p{L}\s.'-]*$/u;
  const MOBILE_REGEX = /^[6-9]\d{9}$/;
  const DATE_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;
  const MONTH_KEY_REGEX = /^\d{4}-\d{2}$/;
  const CALENDAR_START_MONTH = '2027-01';
  const CALENDAR_START_DATE = '2027-01-01';

  const REMINDER_TEMPLATES = {
    first: {
      stage: 'first',
      label: 'First Reminder',
      shortLabel: '1st Reminder',
      rangeLabel: 'Day 6–10',
      badgeClass: 'badge-blue',
      message:
        "Dear Parent, your child's tuition fee for this month is still pending. Kindly complete the payment as soon as possible. Thank you."
    },
    second: {
      stage: 'second',
      label: 'Second Reminder',
      shortLabel: '2nd Reminder',
      rangeLabel: 'Day 11–20',
      badgeClass: 'badge-amber',
      message:
        "Dear Parent, more than 10 days of this month have already passed, and your child's tuition fee is still pending. Please complete the payment without further delay."
    },
    final: {
      stage: 'final',
      label: 'Final Warning',
      shortLabel: 'Final Warning',
      rangeLabel: 'Day 21–Month End',
      badgeClass: 'badge-red',
      message:
        "Dear Parent, only a few days are remaining in this month, and your child's tuition fee is still pending. Please complete the payment before the end of the month. Failure to pay may result in discontinuation of tuition classes from next month, subject to the teacher's decision."
    }
  };

  /* ===================================================================
     Inline SVG Icon Helpers
     =================================================================== */
  const ICONS = {
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    alertCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
    rupee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a4 4 0 0 0 0-10"></path></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    calendarCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="m9 16 2 2 4-4"></path></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    alertTriangle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>'
  };

  /* ===================================================================
     Date & Formatting Helpers (Strictly Local Timezone)
     =================================================================== */
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateISO(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function getDefaultActiveDate() {
    const raw = formatDateISO(new Date());
    return raw < CALENDAR_START_DATE ? CALENDAR_START_DATE : raw;
  }

  function getTodayISO() {
    const saved = typeof state === 'object' && state?.settings?.activeDate;
    if (DATE_ISO_REGEX.test(saved || '') && saved >= CALENDAR_START_DATE) {
      return saved;
    }
    return getDefaultActiveDate();
  }

  function getCurrentMonthKey() {
    return getTodayISO().slice(0, 7);
  }

  function shiftMonthKey(monthKey, delta) {
    const [y, m] = monthKey.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
  }

  function getDaysInMonth(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }

  function getMonthEndISO(monthKey) {
    return `${monthKey}-${pad2(getDaysInMonth(monthKey))}`;
  }

  function parseISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function isSunday(iso) {
    return parseISODate(iso).getDay() === 0;
  }

  function formatMonthLabel(monthKey) {
    if (!MONTH_KEY_REGEX.test(monthKey || '')) return monthKey || '';
    const [y, m] = monthKey.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }

  function formatDateDisplay(iso) {
    if (!DATE_ISO_REGEX.test(iso || '')) return '—';
    return parseISODate(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatTimestamp(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatCurrency(amount) {
    const n = Number(amount) || 0;
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(value) {
    return String(value ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function maskMobile(mobile, isDemo) {
    const s = String(mobile || '');
    if (s.length !== 10) return s;
    return isDemo ? `${s.slice(0, 5)}•••••` : `+91 ${s}`;
  }

  function normalizeName(name) {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  /* ===================================================================
     Demo Data Generator (150 fictional students across Classes 6–10)
     =================================================================== */
  function buildDemoData() {
    const firstNames = [
      'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
      'Ananya', 'Diya', 'Aadhya', 'Pari', 'Saanvi', 'Myra', 'Kavya', 'Navya', 'Riya', 'Meera',
      'Rohan', 'Karan', 'Nikhil', 'Siddharth', 'Harsh', 'Pranav', 'Tanvi', 'Pooja', 'Neha', 'Sneha',
      'Arnav', 'Dhruv', 'Kabir', 'Shaurya', 'Yash', 'Manav', 'Priya', 'Anjali', 'Shruti', 'Ishita',
      'Tejas', 'Om', 'Ritvik', 'Dev', 'Gaurav', 'Aryan', 'Bhavya', 'Kriti', 'Nandini', 'Aditi'
    ];
    const fatherNames = [
      'Rajesh', 'Suresh', 'Mahesh', 'Ramesh', 'Dinesh', 'Naresh', 'Vikram', 'Sanjay', 'Vijay', 'Ashok',
      'Manoj', 'Deepak', 'Sunil', 'Anil', 'Pankaj', 'Amit', 'Sumit', 'Rahul', 'Nitin', 'Ravi',
      'Prakash', 'Harish', 'Ganesh', 'Mohan', 'Shankar', 'Vinod', 'Satish', 'Kishore', 'Ajay', 'Rakesh'
    ];
    const motherNames = [
      'Sunita', 'Kavita', 'Anita', 'Meena', 'Geeta', 'Seema', 'Rekha', 'Pooja', 'Neha', 'Priya',
      'Lakshmi', 'Savita', 'Radha', 'Sushma', 'Vandana', 'Shobha', 'Usha', 'Asha', 'Renu', 'Mamta',
      'Archana', 'Bharti', 'Chitra', 'Deepa', 'Hema', 'Jyoti', 'Kiran', 'Madhu', 'Nisha', 'Poonam'
    ];
    const lastNames = [
      'Sharma', 'Verma', 'Patel', 'Nair', 'Reddy', 'Iyer', 'Menon', 'Gupta', 'Mehta', 'Joshi',
      'Kulkarni', 'Desai', 'Singh', 'Kumar', 'Rao', 'Pillai', 'Bhat', 'Choudhary', 'Mishra', 'Tiwari'
    ];
    const feeByClass = { 6: 800, 7: 900, 8: 1000, 9: 1200, 10: 1500 };

    const today = new Date();
    const todayISO = formatDateISO(today);
    const currentMonth = getCurrentMonthKey();
    const prevMonth = shiftMonthKey(currentMonth, -1);
    const twoMonthsAgo = shiftMonthKey(currentMonth, -2);
    const [curY, curM] = currentMonth.split('-').map(Number);

    const students = [];
    const fees = { [prevMonth]: {}, [currentMonth]: {} };
    const attendance = {};
    const reminderLogs = [];

    let seq = 1;
    // Create 30 fictional students per class = 150 students total
    CLASSES.forEach((cls, clsIdx) => {
      for (let i = 0; i < 30; i++) {
        const id = `TT-${String(seq).padStart(4, '0')}`;
        const fIdx = (clsIdx * 11 + i * 3) % firstNames.length;
        const lIdx = (clsIdx * 7 + i * 5) % lastNames.length;
        const faIdx = (clsIdx * 5 + i * 2) % fatherNames.length;
        const moIdx = (clsIdx * 3 + i * 7) % motherNames.length;

        const name = `${firstNames[fIdx]} ${lastNames[lIdx]}`;
        const fatherName = `${fatherNames[faIdx]} ${lastNames[lIdx]}`;
        const motherName = `${motherNames[moIdx]} ${lastNames[lIdx]}`;

        // Strictly synthetic demo numbers starting with 90000xxxxx (flagged isDemo: true)
        const fatherMobile = `90000${String(10000 + seq).slice(-5)}`;
        const motherMobile = i % 3 === 0 ? `90000${String(20000 + seq).slice(-5)}` : '';

        // Joining dates comfortably before previous month (except 1 late joiner in Class 10)
        const joinDay = 1 + ((i * 2) % 18);
        let joiningDate;
        if (i < 24) {
          joiningDate = `${twoMonthsAgo}-${pad2(joinDay)}`;
        } else {
          joiningDate = `${prevMonth}-${pad2(Math.min(15, joinDay))}`;
        }
        if (joiningDate > todayISO) joiningDate = todayISO;

        const baseFee = feeByClass[cls];
        // Slight variation for 1–2 students to demo custom fee amounts
        const monthlyFee = i === 29 ? baseFee + 200 : baseFee;

        students.push({
          id,
          name,
          class: cls,
          fatherName,
          motherName,
          fatherMobile,
          motherMobile,
          monthlyFee,
          joiningDate,
          isDemo: true,
          createdAt: new Date(Date.now() - (90 - (i % 30)) * 86400000).toISOString()
        });

        // Previous month fees: mostly paid (90%) with historical fee snapshot
        const prevPaid = i % 10 !== 0;
        const [pY, pM] = prevMonth.split('-').map(Number);
        const prevPaidDay = Math.min(28, 1 + (i % 12));
        fees[prevMonth][id] = {
          amount: i === 5 ? baseFee - 100 : monthlyFee, // Demonstrate historical fee preservation!
          status: prevPaid ? 'paid' : 'pending',
          paidDate: prevPaid ? `${pY}-${pad2(pM)}-${pad2(prevPaidDay)}` : '',
          method: prevPaid ? (i % 2 === 0 ? 'UPI' : 'Cash') : '',
          updatedAt: new Date(pY, pM - 1, prevPaidDay).toISOString()
        };

        // Current month fees: ~68% paid, ~32% pending
        const curPaid = (i + clsIdx) % 3 !== 0;
        const maxDay = Math.max(1, Math.min(today.getDate(), 18));
        const curPaidDay = 1 + (i % maxDay);
        fees[currentMonth][id] = {
          amount: monthlyFee,
          status: curPaid ? 'paid' : 'pending',
          paidDate: curPaid ? `${curY}-${pad2(curM)}-${pad2(Math.min(today.getDate(), curPaidDay))}` : '',
          method: curPaid ? (i % 3 === 0 ? 'Bank Transfer' : i % 2 === 0 ? 'UPI' : 'Cash') : '',
          updatedAt: new Date(curY, curM - 1, Math.min(today.getDate(), curPaidDay)).toISOString()
        };

        seq++;
      }
    });

    // Seed morning & evening attendance sessions for the current month (skipping Sundays!)
    const maxAttendDay = Math.min(today.getDate(), 28);
    let recordedDates = [];
    for (let d = 1; d <= maxAttendDay; d++) {
      const iso = `${curY}-${pad2(curM)}-${pad2(d)}`;
      if (!isSunday(iso) && iso <= todayISO) {
        recordedDates.push(iso);
      }
    }
    // Keep up to the most recent 10 non-Sunday days so Fine Reports are meaningful and realistic
    if (recordedDates.length > 10) {
      recordedDates = recordedDates.slice(-10);
    }

    // Leave the very last day unrecorded for half the classes if today is a weekday, or keep realistic coverage
    recordedDates.forEach((dateISO, dayIdx) => {
      attendance[dateISO] = {};
      CLASSES.forEach((cls) => {
        attendance[dateISO][cls] = {};
        const clsStudents = students.filter((s) => s.class === cls && s.joiningDate <= dateISO);
        ['morning', 'evening'].forEach((session, sIdx) => {
          // Skip evening session on today for demoing "unrecorded session"
          if (dateISO === todayISO && session === 'evening' && cls >= 9) return;
          const records = {};
          clsStudents.forEach((s, idx) => {
            // Give a few students deterministic absences > 4 so fines show cleanly (e.g. 6 to 10 absences)
            let isAbsent = false;
            if (idx === 2) {
              // Frequently absent (~60%)
              isAbsent = (dayIdx + sIdx) % 2 === 0 || dayIdx % 3 === 0;
            } else if (idx === 6) {
              // Moderately high absences (~50%)
              isAbsent = (dayIdx + sIdx) % 2 === 1;
            } else if (idx === 11) {
              // Just above threshold (~35%)
              isAbsent = (dayIdx * 2 + sIdx) % 3 === 0;
            } else if (idx === 17 && cls <= 8) {
              isAbsent = dayIdx % 2 === 0;
            } else {
              // Occasional realistic absence (~8%)
              isAbsent = (dayIdx * 7 + idx * 5 + sIdx * 3 + cls) % 13 === 0;
            }
            records[s.id] = isAbsent ? 'absent' : 'present';
          });
          attendance[dateISO][cls][session] = {
            records,
            updatedAt: new Date(parseISODate(dateISO).getTime() + (sIdx === 0 ? 10 : 18) * 3600000).toISOString()
          };
        });
      });
    });

    // Seed 2 example reminder history entries from previous month
    const unpaidPrev = students.filter((s) => fees[prevMonth][s.id]?.status === 'pending').slice(0, 3);
    unpaidPrev.forEach((st, idx) => {
      const stageKey = idx === 0 ? 'first' : idx === 1 ? 'second' : 'final';
      reminderLogs.push({
        id: `REM-DEMO-${idx + 1}`,
        studentId: st.id,
        studentName: st.name,
        class: st.class,
        month: prevMonth,
        stage: stageKey,
        stageLabel: REMINDER_TEMPLATES[stageKey].label,
        message: REMINDER_TEMPLATES[stageKey].message,
        actionType: 'copied',
        demoDate: `${prevMonth}-${stageKey === 'first' ? '08' : stageKey === 'second' ? '15' : '24'}`,
        timestamp: new Date(Date.now() - (25 + idx) * 86400000).toISOString(),
        isDemo: true
      });
    });

    return {
      app: 'TuitionTrack',
      schemaVersion: SCHEMA_VERSION,
      nextStudentSeq: seq,
      settings: {
        centreName: 'Sri Sai Tuition Center',
        teacherName: 'Prof. R. Deshmukh',
        allowedAbsences: 4,
        finePerSession: 20
      },
      students,
      fees,
      attendance,
      reminderLogs
    };
  }

  /* ===================================================================
     Application State & Persistence
     =================================================================== */
  let state = loadState();

  const ui = {
    route: 'dashboard',
    selectedClass: 6,
    classSearch: '',
    classFeeFilter: 'all',
    classSort: 'name',
    feeClass: 'all',
    feeMonth: getCurrentMonthKey(),
    feeSearch: '',
    attendDate: getTodayISO(),
    attendClass: 6,
    attendSession: 'morning',
    attendSearch: '',
    attendDraft: {}, // { [studentId]: 'present' | 'absent' }
    attendDraftKey: '',
    reminderDemoDate: getTodayISO(),
    reminderClass: 'all',
    reminderIncludeDetails: true,
    fineMonth: getCurrentMonthKey(),
    fineClass: 'all',
    fineFilter: 'all',
    fineSearch: ''
  };

  function getDefaultEmptyState() {
    return {
      app: 'TuitionTrack',
      schemaVersion: SCHEMA_VERSION,
      nextStudentSeq: 1,
      settings: {
        centreName: 'Sri Sai Tuition Center',
        teacherName: 'Teacher',
        allowedAbsences: 4,
        finePerSession: 20,
        activeDate: getDefaultActiveDate(),
        autoSendFines: true
      },
      students: [],
      fees: {},
      attendance: {},
      reminderLogs: [],
      fineNotificationLogs: []
    };
  }

  function loadState() {
    try {
      // Remove legacy v1 pre-seeded demo key so fresh load starts completely clean
      localStorage.removeItem('tuitiontrack_data_v1');
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const empty = getDefaultEmptyState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
        return empty;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.students)) {
        const empty = getDefaultEmptyState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
        return empty;
      }
      // Ensure required keys exist; auto-update placeholder default name to Sri Sai Tuition Center
      const rawCentre = sanitizeText(parsed.settings?.centreName || '');
      const centreName =
        !rawCentre || rawCentre === 'My Tuition Centre' || rawCentre === 'Bright Future Tuition'
          ? 'Sri Sai Tuition Center'
          : rawCentre;
      return {
        app: 'TuitionTrack',
        schemaVersion: SCHEMA_VERSION,
        nextStudentSeq: Math.max(1, Number(parsed.nextStudentSeq) || 1),
        settings: {
          centreName,
          teacherName: sanitizeText(parsed.settings?.teacherName || 'Teacher'),
          allowedAbsences: Math.max(0, Number(parsed.settings?.allowedAbsences ?? 4)),
          finePerSession: Math.max(0, Number(parsed.settings?.finePerSession ?? 20)),
          activeDate:
            DATE_ISO_REGEX.test(parsed.settings?.activeDate || '') && parsed.settings.activeDate >= CALENDAR_START_DATE
              ? parsed.settings.activeDate
              : getDefaultActiveDate(),
          autoSendFines: parsed.settings?.autoSendFines !== false
        },
        students: parsed.students,
        fees: parsed.fees && typeof parsed.fees === 'object' ? parsed.fees : {},
        attendance: parsed.attendance && typeof parsed.attendance === 'object' ? parsed.attendance : {},
        reminderLogs: Array.isArray(parsed.reminderLogs) ? parsed.reminderLogs : [],
        fineNotificationLogs: Array.isArray(parsed.fineNotificationLogs) ? parsed.fineNotificationLogs : []
      };
    } catch (err) {
      console.error('Failed to load state from localStorage:', err);
      return getDefaultEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateSidebarMeta();
      updateReminderBadge();
    } catch (err) {
      console.error('Failed to save state:', err);
      showToast('Storage quota exceeded or unavailable. Please export a JSON backup.', 'error');
    }
  }

  function generateNextStudentId() {
    let maxNum = Math.max(0, (Number(state.nextStudentSeq) || 1) - 1);
    for (const s of state.students) {
      const m = String(s.id || '').match(/(\d+)$/);
      if (m) {
        const num = parseInt(m[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    const existingIds = new Set(state.students.map((s) => s.id));
    let candidateSeq = maxNum + 1;
    let candidateId = `TT-${String(candidateSeq).padStart(4, '0')}`;
    while (existingIds.has(candidateId)) {
      candidateSeq++;
      candidateId = `TT-${String(candidateSeq).padStart(4, '0')}`;
    }
    return { id: candidateId, seq: candidateSeq + 1 };
  }

  /* ===================================================================
     Domain Helpers (Fees, Reminders, Attendance, Fines)
     =================================================================== */
  function isStudentEnrolledForMonth(student, monthKey) {
    if (!DATE_ISO_REGEX.test(student.joiningDate || '')) return true;
    return student.joiningDate <= getMonthEndISO(monthKey);
  }

  function getFeeRecord(student, monthKey) {
    const monthBucket = state.fees[monthKey] || {};
    const rec = monthBucket[student.id];
    if (rec && typeof rec === 'object') {
      return {
        amount: Number(rec.amount) > 0 ? Number(rec.amount) : Number(student.monthlyFee),
        status: rec.status === 'paid' ? 'paid' : 'pending',
        paidDate: rec.paidDate || '',
        method: rec.method || '',
        updatedAt: rec.updatedAt || ''
      };
    }
    return {
      amount: Number(student.monthlyFee) || 0,
      status: 'pending',
      paidDate: '',
      method: '',
      updatedAt: ''
    };
  }

  function getMonthlyFeeStats(monthKey, classFilter = 'all') {
    const eligible = state.students.filter(
      (s) => (classFilter === 'all' || s.class === Number(classFilter)) && isStudentEnrolledForMonth(s, monthKey)
    );
    let paidCount = 0;
    let pendingCount = 0;
    let collectedAmount = 0;
    let pendingAmount = 0;

    for (const s of eligible) {
      const fee = getFeeRecord(s, monthKey);
      if (fee.status === 'paid') {
        paidCount++;
        collectedAmount += fee.amount;
      } else {
        pendingCount++;
        pendingAmount += fee.amount;
      }
    }
    return {
      total: eligible.length,
      paidCount,
      pendingCount,
      collectedAmount,
      pendingAmount,
      collectionPct: eligible.length > 0 ? Math.round((paidCount / eligible.length) * 100) : 0
    };
  }

  function getTodayAttendanceSummary() {
    const todayISO = getTodayISO();
    const dayBucket = state.attendance[todayISO] || {};
    let recordedSessions = 0;
    let presentCount = 0;
    let absentCount = 0;
    let morningSessions = 0;
    let eveningSessions = 0;

    CLASSES.forEach((cls) => {
      const clsBucket = dayBucket[cls];
      if (!clsBucket) return;
      ['morning', 'evening'].forEach((session) => {
        const entry = clsBucket[session];
        if (!entry || !entry.records) return;
        recordedSessions++;
        if (session === 'morning') morningSessions++;
        else eveningSessions++;
        Object.values(entry.records).forEach((val) => {
          if (val === 'present') presentCount++;
          else if (val === 'absent') absentCount++;
        });
      });
    });

    const totalMarks = presentCount + absentCount;
    return {
      recordedSessions,
      morningSessions,
      eveningSessions,
      presentCount,
      absentCount,
      totalMarks,
      rate: totalMarks > 0 ? Math.round((presentCount / totalMarks) * 100) : null
    };
  }

  function computeStudentFine(student, monthKey) {
    const allowed = Math.max(0, Number(state.settings.allowedAbsences) || 0);
    const finePerSession = Math.max(0, Number(state.settings.finePerSession) || 0);
    let present = 0;
    let absent = 0;

    for (const [dateISO, dayObj] of Object.entries(state.attendance)) {
      if (!dateISO.startsWith(monthKey + '-')) continue;
      if (DATE_ISO_REGEX.test(student.joiningDate || '') && dateISO < student.joiningDate) continue;
      if (!dayObj || typeof dayObj !== 'object') continue;

      for (const clsObj of Object.values(dayObj)) {
        if (!clsObj || typeof clsObj !== 'object') continue;
        for (const sessObj of Object.values(clsObj)) {
          if (!sessObj || !sessObj.records) continue;
          const status = sessObj.records[student.id];
          if (status === 'present') present++;
          else if (status === 'absent') absent++;
        }
      }
    }

    const totalRecorded = present + absent;
    const attendancePct = totalRecorded > 0 ? Math.round((present / totalRecorded) * 1000) / 10 : null;
    const chargeableAbsences = Math.max(0, absent - allowed);
    const fineAmount = chargeableAbsences * finePerSession;

    return {
      present,
      absent,
      totalRecorded,
      attendancePct,
      allowed,
      chargeableAbsences,
      finePerSession,
      fineAmount
    };
  }

  function getMonthlyFinesOverview(monthKey, classFilter = 'all') {
    const eligible = state.students.filter(
      (s) => (classFilter === 'all' || s.class === Number(classFilter)) && isStudentEnrolledForMonth(s, monthKey)
    );
    let totalFines = 0;
    let studentsWithFine = 0;
    let totalPresent = 0;
    let totalAbsent = 0;
    let maxRecordedSessions = 0;

    const rows = eligible.map((student) => {
      const stats = computeStudentFine(student, monthKey);
      totalFines += stats.fineAmount;
      if (stats.fineAmount > 0) studentsWithFine++;
      totalPresent += stats.present;
      totalAbsent += stats.absent;
      if (stats.totalRecorded > maxRecordedSessions) maxRecordedSessions = stats.totalRecorded;
      return { student, ...stats };
    });

    const totalMarks = totalPresent + totalAbsent;
    return {
      rows,
      totalFines,
      studentsWithFine,
      avgAttendancePct: totalMarks > 0 ? Math.round((totalPresent / totalMarks) * 1000) / 10 : null,
      maxRecordedSessions,
      recordedClassSessions: countMonthRecordedSessions(monthKey, classFilter)
    };
  }

  function countMonthRecordedSessions(monthKey, classFilter = 'all') {
    let count = 0;
    for (const [dateISO, dayObj] of Object.entries(state.attendance)) {
      if (!dateISO.startsWith(monthKey + '-') || !dayObj) continue;
      for (const [cls, clsObj] of Object.entries(dayObj)) {
        if (classFilter !== 'all' && Number(cls) !== Number(classFilter)) continue;
        if (!clsObj) continue;
        if (clsObj.morning?.records) count++;
        if (clsObj.evening?.records) count++;
      }
    }
    return count;
  }

  function getReminderStageForDate(dateISO) {
    if (!DATE_ISO_REGEX.test(dateISO || '')) return null;
    const day = parseInt(dateISO.slice(8, 10), 10);
    const monthKey = dateISO.slice(0, 7);
    const daysInMonth = getDaysInMonth(monthKey);
    if (day <= 5) return { stage: 'regular', label: 'Regular Payment Period', day, daysInMonth, monthKey };
    if (day <= 10) return { ...REMINDER_TEMPLATES.first, day, daysInMonth, monthKey };
    if (day <= 20) return { ...REMINDER_TEMPLATES.second, day, daysInMonth, monthKey };
    return { ...REMINDER_TEMPLATES.final, day, daysInMonth, monthKey };
  }

  function hasReminderBeenLogged(studentId, monthKey, stage) {
    return state.reminderLogs.some(
      (log) => log.studentId === studentId && log.month === monthKey && log.stage === stage
    );
  }

  function getStudentReminderCountForMonth(studentId, monthKey) {
    const stages = new Set(
      state.reminderLogs
        .filter((log) => log.studentId === studentId && log.month === monthKey)
        .map((log) => log.stage)
    );
    return stages.size;
  }

  function buildReminderMessage(student, monthKey, stageKey, includeDetails) {
    const base = REMINDER_TEMPLATES[stageKey].message;
    if (!includeDetails) return base;
    const fee = getFeeRecord(student, monthKey);
    const monthLabel = formatMonthLabel(monthKey);
    return `${base}\n\nStudent: ${student.name} (Class ${student.class})\nMonth: ${monthLabel}\nPending Fee: ${formatCurrency(fee.amount)}\n— ${state.settings.centreName}`;
  }

  function buildFineMessage(student, monthKey, stats) {
    const monthLabel = formatMonthLabel(monthKey);
    if (stats.fineAmount > 0) {
      return `Dear Parent, here is ${student.name}'s (Class ${student.class}) attendance summary for ${monthLabel}:\n• Recorded Sessions: ${stats.totalRecorded}\n• Present: ${stats.present}\n• Absent: ${stats.absent} (Allowed: ${stats.allowed})\n• Chargeable Absences: ${stats.chargeableAbsences}\n• Attendance Fine: ${formatCurrency(stats.fineAmount)} (${formatCurrency(stats.finePerSession)} per extra absent session)\n\nKindly ensure regular attendance and settle the fine with the monthly fee. Thank you.\n— ${state.settings.centreName}`;
    }
    return `Dear Parent, here is ${student.name}'s (Class ${student.class}) attendance summary for ${monthLabel}:\n• Recorded Sessions: ${stats.totalRecorded}\n• Present: ${stats.present}\n• Absent: ${stats.absent} (Allowed: ${stats.allowed})\n• Attendance Fine: ₹0\n\nThank you for ensuring regular attendance!\n— ${state.settings.centreName}`;
  }

  /* ===================================================================
     Active Date Sync & Auto Month-End Fine Dispatcher
     =================================================================== */
  function isMonthEnded(monthKey, refDateISO = getTodayISO()) {
    if (!MONTH_KEY_REGEX.test(monthKey || '') || !DATE_ISO_REGEX.test(refDateISO || '')) return false;
    const refMonth = refDateISO.slice(0, 7);
    if (monthKey < refMonth) return true;
    if (monthKey === refMonth && refDateISO === getMonthEndISO(monthKey)) return true;
    return false;
  }

  function getFineNoticeLog(studentId, monthKey) {
    if (!Array.isArray(state.fineNotificationLogs)) return null;
    return state.fineNotificationLogs.find((l) => l.studentId === studentId && l.month === monthKey) || null;
  }

  function dispatchMonthEndFines(monthKey, { trigger = 'auto', sentDate = getTodayISO() } = {}) {
    if (!Array.isArray(state.fineNotificationLogs)) state.fineNotificationLogs = [];
    const overview = getMonthlyFinesOverview(monthKey, 'all');
    let sentCount = 0;

    overview.rows.forEach((r) => {
      if (r.fineAmount <= 0) return;
      if (getFineNoticeLog(r.student.id, monthKey)) return;
      state.fineNotificationLogs.push({
        id: `FINE-${Date.now()}-${Math.floor(Math.random() * 10000)}-${sentCount}`,
        studentId: r.student.id,
        studentName: r.student.name,
        class: r.student.class,
        month: monthKey,
        absent: r.absent,
        allowed: r.allowed,
        chargeableAbsences: r.chargeableAbsences,
        fineAmount: r.fineAmount,
        message: buildFineMessage(r.student, monthKey, r),
        trigger,
        sentDate,
        timestamp: new Date().toISOString(),
        isDemo: Boolean(r.student.isDemo)
      });
      sentCount++;
    });

    if (sentCount > 0) saveState();
    return sentCount;
  }

  function runAutoMonthEndFineCheck({ silent = false } = {}) {
    if (!state.settings.autoSendFines) return 0;
    const refDate = getTodayISO();
    const monthsToCheck = new Set([getCurrentMonthKey()]);
    Object.keys(state.attendance || {}).forEach((dateISO) => {
      if (DATE_ISO_REGEX.test(dateISO)) monthsToCheck.add(dateISO.slice(0, 7));
    });

    let totalSent = 0;
    const sentMonths = [];
    Array.from(monthsToCheck)
      .sort()
      .forEach((mKey) => {
        if (isMonthEnded(mKey, refDate)) {
          const count = dispatchMonthEndFines(mKey, { trigger: 'auto', sentDate: refDate });
          if (count > 0) {
            totalSent += count;
            sentMonths.push(formatMonthLabel(mKey));
          }
        }
      });

    if (totalSent > 0 && !silent) {
      showToast(
        `Auto Month-End: ${totalSent} fine notice${totalSent === 1 ? '' : 's'} automatically sent for ${sentMonths.join(', ')}!`,
        'success',
        4800
      );
    }
    return totalSent;
  }

  function setActiveDate(dateISO, { syncMonthViews = true, notify = true } = {}) {
    if (!DATE_ISO_REGEX.test(dateISO || '')) return false;
    const target = dateISO < CALENDAR_START_DATE ? CALENDAR_START_DATE : dateISO;
    const prevMonth = (state.settings.activeDate || '').slice(0, 7);
    const nextMonth = target.slice(0, 7);

    state.settings.activeDate = target;
    ui.attendDate = target;
    ui.reminderDemoDate = target;
    ui.attendDraftKey = '';
    if (syncMonthViews && prevMonth !== nextMonth) {
      ui.feeMonth = nextMonth;
      ui.fineMonth = nextMonth;
    }

    const autoSent = runAutoMonthEndFineCheck({ silent: !notify });
    saveState();
    return autoSent;
  }

  /* ===================================================================
     UI Shell: Toast, Modal, Navigation
     =================================================================== */
  function showToast(message, type = 'info', duration = 3400) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(16px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, duration);
  }

  function openModal({ title, subtitle = '', bodyHtml = '', footerHtml = '', size = '', onOpen }) {
    const backdrop = document.getElementById('modalBackdrop');
    const dialog = document.getElementById('modalDialog');
    const titleEl = document.getElementById('modalTitle');
    const subEl = document.getElementById('modalSubtitle');
    const bodyEl = document.getElementById('modalBody');
    const footerEl = document.getElementById('modalFooter');

    dialog.className = `modal ${size}`;
    titleEl.textContent = title;
    if (subtitle) {
      subEl.textContent = subtitle;
      subEl.hidden = false;
    } else {
      subEl.hidden = true;
    }
    bodyEl.innerHTML = bodyHtml;
    if (footerHtml) {
      footerEl.innerHTML = footerHtml;
      footerEl.hidden = false;
    } else {
      footerEl.innerHTML = '';
      footerEl.hidden = true;
    }

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    if (typeof onOpen === 'function') onOpen(bodyEl, footerEl);
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function confirmAction({ title, message, confirmLabel = 'Confirm', confirmClass = 'btn-danger', cancelLabel = 'Cancel', onConfirm }) {
    openModal({
      title,
      size: 'modal-sm',
      bodyHtml: `<p style="margin:0;color:var(--slate-700);line-height:1.55;">${escapeHtml(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="confirmCancelBtn">${escapeHtml(cancelLabel)}</button>
        <button type="button" class="btn ${escapeHtml(confirmClass)}" id="confirmOkBtn">${escapeHtml(confirmLabel)}</button>
      `,
      onOpen: (body, footer) => {
        footer.querySelector('#confirmCancelBtn').addEventListener('click', closeModal);
        footer.querySelector('#confirmOkBtn').addEventListener('click', () => {
          closeModal();
          onConfirm();
        });
      }
    });
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function updateSidebarMeta() {
    const nameEl = document.getElementById('sidebarCentreName');
    const teacherEl = document.getElementById('sidebarTeacherName');
    const avatarEl = document.getElementById('sidebarCentreAvatar');
    const dateLabel = document.getElementById('topbarDateLabel');
    const dateInput = document.getElementById('topbarDateInput');
    const dateChip = document.getElementById('topbarDateChip');

    const cName = state.settings.centreName || 'TuitionTrack';
    if (nameEl) nameEl.textContent = cName;
    if (teacherEl) teacherEl.textContent = state.settings.teacherName || 'Classes 6–10';
    if (avatarEl) avatarEl.textContent = cName.charAt(0).toUpperCase();
    const activeISO = getTodayISO();
    const formatted = parseISODate(activeISO).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    if (dateLabel) dateLabel.textContent = formatted;
    if (dateInput) dateInput.value = activeISO;
    if (dateChip) dateChip.textContent = formatted;
  }

  function updateReminderBadge() {
    const badge = document.getElementById('navReminderBadge');
    if (!badge) return;
    const stageInfo = getReminderStageForDate(ui.reminderDemoDate);
    if (!stageInfo || stageInfo.stage === 'regular') {
      badge.hidden = true;
      return;
    }
    const eligible = state.students.filter(
      (s) =>
        isStudentEnrolledForMonth(s, stageInfo.monthKey) &&
        getFeeRecord(s, stageInfo.monthKey).status === 'pending' &&
        !hasReminderBeenLogged(s.id, stageInfo.monthKey, stageInfo.stage)
    );
    if (eligible.length > 0) {
      badge.textContent = String(eligible.length);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function navigate(route, params = {}) {
    ui.route = route;
    if (params.classNum !== undefined) ui.selectedClass = Number(params.classNum);

    const activeNavKey = route === 'class-detail' ? 'classes' : route;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === activeNavKey);
    });
    document.querySelectorAll('.bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === activeNavKey);
    });

    const meta = {
      dashboard: { title: 'Dashboard', sub: `Monthly overview for ${formatMonthLabel(getCurrentMonthKey())}` },
      classes: { title: 'Classes', sub: 'Manage students independently across Class 6 to Class 10' },
      'class-detail': { title: `Class ${ui.selectedClass}`, sub: `Independent student roster for Class ${ui.selectedClass}` },
      fees: { title: 'Monthly Fees', sub: 'Track paid and pending monthly tuition fees with historical records' },
      attendance: { title: 'Daily Attendance', sub: 'Morning & evening session tracking with strict date validation' },
      reminders: { title: 'Fee Reminders', sub: 'Automated stage-based reminder messages (manual teacher send)' },
      fines: { title: 'Fine Reports', sub: 'Automatic attendance-based fine calculation & parent notices' },
      settings: { title: 'Settings', sub: 'Fine rules, centre profile, JSON backup & demo data controls' }
    };
    const info = meta[route] || meta.dashboard;
    document.getElementById('pageTitle').textContent = info.title;
    document.getElementById('pageSubtitle').textContent = info.sub;

    renderCurrentRoute();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderCurrentRoute() {
    updateSidebarMeta();
    updateReminderBadge();
    const container = document.getElementById('appContent');
    switch (ui.route) {
      case 'dashboard':
        renderDashboard(container);
        break;
      case 'classes':
        renderClassesOverview(container);
        break;
      case 'class-detail':
        renderClassDetail(container);
        break;
      case 'fees':
        renderFees(container);
        break;
      case 'attendance':
        renderAttendance(container);
        break;
      case 'reminders':
        renderReminders(container);
        break;
      case 'fines':
        renderFines(container);
        break;
      case 'settings':
        renderSettings(container);
        break;
      default:
        renderDashboard(container);
    }
  }

  /* ===================================================================
     Shared Class Card Renderer
     =================================================================== */
  function buildClassCardHtml(cls) {
    const monthKey = getCurrentMonthKey();
    const stats = getMonthlyFeeStats(monthKey, cls);
    const totalStudents = state.students.filter((s) => s.class === cls).length;
    return `
      <button type="button" class="class-card" data-open-class="${cls}">
        <div class="class-card-top">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="class-pill">${cls}</div>
            <div>
              <h3 class="class-card-title">Class ${cls}</h3>
              <span class="class-card-sub">${formatCurrency(stats.collectedAmount)} collected</span>
            </div>
          </div>
          <span class="badge badge-blue">${stats.collectionPct}%</span>
        </div>
        <div class="class-metrics">
          <div class="class-metric">
            <span class="num">${totalStudents}</span>
            <span class="lbl">Enrolled</span>
          </div>
          <div class="class-metric paid">
            <span class="num">${stats.paidCount}</span>
            <span class="lbl">Paid</span>
          </div>
          <div class="class-metric pending">
            <span class="num">${stats.pendingCount}</span>
            <span class="lbl">Pending</span>
          </div>
        </div>
        <div class="progress-track" aria-label="Fee collection progress ${stats.collectionPct}%">
          <div class="progress-fill" style="width:${stats.collectionPct}%"></div>
        </div>
        <div class="class-card-foot">
          <span>Manage Class ${cls}</span>
          ${ICONS.arrowRight}
        </div>
      </button>
    `;
  }

  /* ===================================================================
     1. HOME DASHBOARD
     =================================================================== */
  function renderDashboard(container) {
    const monthKey = getCurrentMonthKey();
    const feeStats = getMonthlyFeeStats(monthKey, 'all');
    const attendToday = getTodayAttendanceSummary();
    const finesStats = getMonthlyFinesOverview(monthKey, 'all');
    const totalEnrolled = state.students.length;
    const demoCount = state.students.filter((s) => s.isDemo).length;
    const stageInfo = getReminderStageForDate(ui.reminderDemoDate);

    const todayAttendText =
      attendToday.totalMarks > 0
        ? `${attendToday.presentCount} / ${attendToday.totalMarks}`
        : 'Not Recorded';
    const todayAttendSub =
      attendToday.recordedSessions > 0
        ? `${attendToday.rate}% present • ${attendToday.morningSessions} AM, ${attendToday.eveningSessions} PM sessions`
        : isSunday(getTodayISO())
          ? 'Sunday — Optional class day'
          : 'No sessions recorded yet today';

    container.innerHTML = `
      <div class="dash-welcome">
        <div>
          <h2>Welcome back, ${escapeHtml(state.settings.teacherName)}</h2>
          <p>${escapeHtml(state.settings.centreName)} • ${formatMonthLabel(monthKey)} summary${demoCount > 0 ? ` • Includes ${demoCount} fictional demo students` : ''}</p>
        </div>
        <div class="dash-quick-actions">
          <button type="button" class="btn btn-white btn-sm" id="dashAddStudentBtn">${ICONS.plus} Add Student</button>
          <button type="button" class="btn btn-glass btn-sm" id="dashTakeAttendBtn">${ICONS.calendarCheck} Attendance</button>
          <button type="button" class="btn btn-glass btn-sm" id="dashRemindersBtn">${ICONS.bell} Reminders</button>
        </div>
      </div>

      ${totalEnrolled === 0 ? `
        <div class="alert alert-blue">
          ${ICONS.plus}
          <div style="flex:1;">
            <strong>Fresh Workspace Ready — Start Adding Your Data!</strong>
            No students are preloaded. Click <strong>Add Student</strong> (or click any Class card below) to register students manually. You can also customize your tuition centre name &amp; fine rules in <strong>Settings</strong>.
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="dashStartSetupBtn">Add First Student</button>
          <button type="button" class="btn btn-secondary btn-sm" id="dashOpenSettingsBtn">Settings</button>
        </div>
      ` : ''}

      ${(state.fineNotificationLogs || []).filter((l) => l.month === monthKey).length > 0 ? `
        <div class="alert alert-green">
          ${ICONS.checkCircle}
          <div style="flex:1;">
            <strong>Month-End Fine Notices Sent (${escapeHtml(formatMonthLabel(monthKey))}):</strong>
            ${(state.fineNotificationLogs || []).filter((l) => l.month === monthKey).length} fine notice(s) logged automatically.
          </div>
          <button type="button" class="btn btn-soft-green btn-sm" id="dashOpenFinesBtn">View Report</button>
        </div>
      ` : ''}

      ${stageInfo && stageInfo.stage !== 'regular' && feeStats.pendingCount > 0 ? `
        <div class="alert ${stageInfo.stage === 'final' ? 'alert-red' : 'alert-amber'}">
          ${ICONS.bell}
          <div style="flex:1;">
            <strong>${escapeHtml(stageInfo.label)} Period (${escapeHtml(stageInfo.rangeLabel)})</strong>:
            ${feeStats.pendingCount} student${feeStats.pendingCount === 1 ? '' : 's'} still have pending fees for ${escapeHtml(formatMonthLabel(stageInfo.monthKey))}.
            Reminders require manual teacher review before copying or sharing.
          </div>
          <button type="button" class="btn btn-sm ${stageInfo.stage === 'final' ? 'btn-soft-red' : 'btn-soft-amber'}" id="dashOpenRemindersInline">Review</button>
        </div>
      ` : ''}

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Total Enrolled Students</span>
            <div class="stat-icon blue">${ICONS.users}</div>
          </div>
          <div class="stat-value">${totalEnrolled}</div>
          <div class="stat-foot">Across Classes 6–10</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Students Paid Fees</span>
            <div class="stat-icon green">${ICONS.checkCircle}</div>
          </div>
          <div class="stat-value green">${feeStats.paidCount}</div>
          <div class="stat-foot">${feeStats.collectionPct}% of ${feeStats.total} due this month</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Students Pending Fees</span>
            <div class="stat-icon red">${ICONS.alertCircle}</div>
          </div>
          <div class="stat-value red">${feeStats.pendingCount}</div>
          <div class="stat-foot">${formatMonthLabel(monthKey)}</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Monthly Attendance Fines</span>
            <div class="stat-icon amber">${ICONS.clock}</div>
          </div>
          <div class="stat-value amber">${formatCurrency(finesStats.totalFines)}</div>
          <div class="stat-foot">${finesStats.studentsWithFine} student${finesStats.studentsWithFine === 1 ? '' : 's'} above ${state.settings.allowedAbsences} absences</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Total Fees Collected</span>
            <div class="stat-icon green">${ICONS.rupee}</div>
          </div>
          <div class="stat-value green">${formatCurrency(feeStats.collectedAmount)}</div>
          <div class="stat-foot">${formatMonthLabel(monthKey)}</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">Total Pending Fee Amount</span>
            <div class="stat-icon red">${ICONS.rupee}</div>
          </div>
          <div class="stat-value red">${formatCurrency(feeStats.pendingAmount)}</div>
          <div class="stat-foot">Due from ${feeStats.pendingCount} student${feeStats.pendingCount === 1 ? '' : 's'}</div>
        </div>

        <div class="stat-card wide">
          <div class="stat-top">
            <span class="stat-label">Today's Attendance (${formatDateDisplay(getTodayISO())})</span>
            <div class="stat-icon blue">${ICONS.calendarCheck}</div>
          </div>
          <div class="stat-value blue">${todayAttendText}</div>
          <div class="stat-foot">
            <span>${escapeHtml(todayAttendSub)}</span>
            <button type="button" class="btn btn-soft-blue btn-sm" style="margin-left:auto;" id="dashAttendCardBtn">Mark / Edit Today</button>
          </div>
        </div>
      </div>

      <div class="section-header">
        <div>
          <h2 class="section-title">Classes (6 to 10)</h2>
          <p class="section-sub">Click any class card to view, search, add, edit or delete students</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="dashViewAllClassesBtn">View All Classes</button>
      </div>

      <div class="classes-grid">
        ${CLASSES.map((cls) => buildClassCardHtml(cls)).join('')}
      </div>

      <div class="alert alert-blue mt-16 mb-0">
        ${ICONS.shield}
        <div>
          <strong>Browser-Local Prototype:</strong> All student, fee, attendance, and reminder records are saved locally in your browser's <code>localStorage</code>. Use <strong>Settings → Export JSON Backup</strong> regularly to back up data across devices. Demo phone numbers are synthetic and never receive real text messages.
        </div>
      </div>
    `;

    container.querySelector('#dashAddStudentBtn').addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: 6 }));
    container.querySelector('#dashTakeAttendBtn').addEventListener('click', () => navigate('attendance'));
    container.querySelector('#dashAttendCardBtn').addEventListener('click', () => navigate('attendance'));
    container.querySelector('#dashRemindersBtn').addEventListener('click', () => navigate('reminders'));
    container.querySelector('#dashViewAllClassesBtn').addEventListener('click', () => navigate('classes'));
    const remInline = container.querySelector('#dashOpenRemindersInline');
    if (remInline) remInline.addEventListener('click', () => navigate('reminders'));
    const startSetupBtn = container.querySelector('#dashStartSetupBtn');
    if (startSetupBtn) startSetupBtn.addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: 6 }));
    const openSettingsBtn = container.querySelector('#dashOpenSettingsBtn');
    if (openSettingsBtn) openSettingsBtn.addEventListener('click', () => navigate('settings'));
    const openFinesBtn = container.querySelector('#dashOpenFinesBtn');
    if (openFinesBtn) openFinesBtn.addEventListener('click', () => navigate('fines'));

    container.querySelectorAll('[data-open-class]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('class-detail', { classNum: Number(btn.dataset.openClass) }));
    });
  }

  /* ===================================================================
     2. CLASSES OVERVIEW PAGE
     =================================================================== */
  function renderClassesOverview(container) {
    container.innerHTML = `
      <div class="toolbar">
        <div>
          <h2 class="section-title" style="margin:0;">Select a Class</h2>
          <p class="section-sub">Each class operates independently with its own roster, search, and fee status overview.</p>
        </div>
        <button type="button" class="btn btn-primary" id="classesAddStudentBtn">${ICONS.plus} Add New Student</button>
      </div>

      <div class="classes-grid large">
        ${CLASSES.map((cls) => buildClassCardHtml(cls)).join('')}
      </div>
    `;

    container.querySelector('#classesAddStudentBtn').addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: ui.selectedClass }));
    container.querySelectorAll('[data-open-class]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('class-detail', { classNum: Number(btn.dataset.openClass) }));
    });
  }

  /* ===================================================================
     2B. CLASS-WISE STUDENT MANAGEMENT PAGE
     =================================================================== */
  function renderClassDetail(container) {
    const cls = ui.selectedClass;
    const monthKey = getCurrentMonthKey();
    const stats = getMonthlyFeeStats(monthKey, cls);
    const totalInClass = state.students.filter((s) => s.class === cls).length;

    container.innerHTML = `
      <div class="class-tabs">
        <button type="button" class="btn btn-secondary btn-sm" id="backToClassesBtn">${ICONS.arrowLeft} All Classes</button>
        ${CLASSES.map(
      (c) => `<button type="button" class="tab-pill ${c === cls ? 'active' : ''}" data-switch-class="${c}">Class ${c} (${state.students.filter((s) => s.class === c).length})</button>`
    ).join('')}
      </div>

      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-label">Enrolled in Class ${cls}</div>
          <div class="mini-stat-value">${totalInClass}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Paid (${formatMonthLabel(monthKey)})</div>
          <div class="mini-stat-value green">${stats.paidCount}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Pending (${formatMonthLabel(monthKey)})</div>
          <div class="mini-stat-value red">${stats.pendingCount}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Collected Amount</div>
          <div class="mini-stat-value blue">${formatCurrency(stats.collectedAmount)}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Class ${cls} Students</h2>
            <p class="card-subtitle" id="classCountSubtitle">Showing students</p>
          </div>
          <button type="button" class="btn btn-primary" id="classAddStudentBtn">${ICONS.plus} Add Student to Class ${cls}</button>
        </div>
        <div class="card-body" style="padding-bottom:12px;">
          <div class="toolbar mb-0">
            <div class="search-wrap">
              ${ICONS.search}
              <input type="search" class="input" id="classSearchInput" placeholder="Search by name, father's name or mobile..." value="${escapeHtml(ui.classSearch)}" />
            </div>
            <div class="toolbar-group">
              <select class="select" id="classFeeFilterSelect" style="width:auto;">
                <option value="all" ${ui.classFeeFilter === 'all' ? 'selected' : ''}>All Fee Statuses</option>
                <option value="paid" ${ui.classFeeFilter === 'paid' ? 'selected' : ''}>Paid This Month</option>
                <option value="pending" ${ui.classFeeFilter === 'pending' ? 'selected' : ''}>Pending This Month</option>
              </select>
              <select class="select" id="classSortSelect" style="width:auto;">
                <option value="name" ${ui.classSort === 'name' ? 'selected' : ''}>Sort: Name (A–Z)</option>
                <option value="joined" ${ui.classSort === 'joined' ? 'selected' : ''}>Sort: Joining Date</option>
                <option value="fee" ${ui.classSort === 'fee' ? 'selected' : ''}>Sort: Monthly Fee</option>
              </select>
            </div>
          </div>
        </div>
        <div class="table-wrap" id="classTableContainer"></div>
      </div>
    `;

    const drawTable = () => {
      const q = ui.classSearch.trim().toLowerCase();
      let list = state.students.filter((s) => s.class === cls);
      if (q) {
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q) ||
            (s.fatherName || '').toLowerCase().includes(q) ||
            (s.motherName || '').toLowerCase().includes(q) ||
            (s.fatherMobile || '').includes(q) ||
            (s.motherMobile || '').includes(q)
        );
      }
      if (ui.classFeeFilter !== 'all') {
        list = list.filter((s) => getFeeRecord(s, monthKey).status === ui.classFeeFilter);
      }
      list.sort((a, b) => {
        if (ui.classSort === 'id') return a.id.localeCompare(b.id);
        if (ui.classSort === 'joined') return (b.joiningDate || '').localeCompare(a.joiningDate || '');
        if (ui.classSort === 'fee') return (b.monthlyFee || 0) - (a.monthlyFee || 0);
        return a.name.localeCompare(b.name);
      });

      const sub = container.querySelector('#classCountSubtitle');
      sub.textContent = `Showing ${list.length} of ${totalInClass} student${totalInClass === 1 ? '' : 's'}`;

      const tableWrap = container.querySelector('#classTableContainer');
      if (list.length === 0) {
        tableWrap.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">${ICONS.users}</div>
            <h3>${totalInClass === 0 ? `No students in Class ${cls} yet` : 'No matching students'}</h3>
            <p>${totalInClass === 0 ? 'Add your first student to start tracking fees and attendance.' : 'Try adjusting your search query or fee status filter.'}</p>
            ${totalInClass === 0 ? `<button type="button" class="btn btn-primary btn-sm" id="emptyClassAddBtn">${ICONS.plus} Add Student</button>` : ''}
          </div>
        `;
        const eBtn = tableWrap.querySelector('#emptyClassAddBtn');
        if (eBtn) eBtn.addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: cls }));
        return;
      }

      tableWrap.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Parent Contact</th>
              <th>Monthly Fee</th>
              <th>Joined</th>
              <th>${escapeHtml(formatMonthLabel(monthKey).split(' ')[0])} Fee</th>
              <th class="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list
          .map((s) => {
            const fee = getFeeRecord(s, monthKey);
            const isDue = isStudentEnrolledForMonth(s, monthKey);
            return `
                  <tr>
                    <td>
                      <div class="student-cell">
                        <div class="avatar-circle">${escapeHtml(getInitials(s.name))}</div>
                        <div>
                          <span class="student-name-main">${escapeHtml(s.name)} ${s.isDemo ? '<span class="badge badge-slate" style="font-size:0.65rem;padding:1px 6px;">Demo</span>' : ''}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="fw-600" style="color:var(--slate-800);">${escapeHtml(s.fatherName || '—')}</div>
                      <div class="student-id-sub">${escapeHtml(maskMobile(s.fatherMobile, s.isDemo))}</div>
                    </td>
                    <td class="fw-600 tabular">${formatCurrency(s.monthlyFee)}</td>
                    <td class="tabular text-muted">${escapeHtml(formatDateDisplay(s.joiningDate))}</td>
                    <td>
                      ${!isDue
                ? '<span class="badge badge-slate">Next Month</span>'
                : fee.status === 'paid'
                  ? `<span class="badge badge-green">Paid</span>`
                  : `<span class="badge badge-red">Pending</span>`}
                    </td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="icon-btn primary" title="View details" aria-label="View ${escapeHtml(s.name)}" data-view-student="${escapeHtml(s.id)}">${ICONS.eye}</button>
                        <button type="button" class="icon-btn primary" title="Edit student" aria-label="Edit ${escapeHtml(s.name)}" data-edit-student="${escapeHtml(s.id)}">${ICONS.edit}</button>
                        <button type="button" class="icon-btn danger" title="Delete student" aria-label="Delete ${escapeHtml(s.name)}" data-delete-student="${escapeHtml(s.id)}">${ICONS.trash}</button>
                      </div>
                    </td>
                  </tr>
                `;
          })
          .join('')}
          </tbody>
        </table>
      `;

      tableWrap.querySelectorAll('[data-view-student]').forEach((btn) => {
        btn.addEventListener('click', () => openStudentDetailsModal(btn.dataset.viewStudent));
      });
      tableWrap.querySelectorAll('[data-edit-student]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = state.students.find((x) => x.id === btn.dataset.editStudent);
          if (st) openStudentModal({ mode: 'edit', student: st });
        });
      });
      tableWrap.querySelectorAll('[data-delete-student]').forEach((btn) => {
        btn.addEventListener('click', () => confirmDeleteStudent(btn.dataset.deleteStudent));
      });
    };

    drawTable();

    container.querySelector('#backToClassesBtn').addEventListener('click', () => navigate('classes'));
    container.querySelector('#classAddStudentBtn').addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: cls }));
    container.querySelectorAll('[data-switch-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.classSearch = '';
        navigate('class-detail', { classNum: Number(btn.dataset.switchClass) });
      });
    });
    container.querySelector('#classSearchInput').addEventListener('input', (e) => {
      ui.classSearch = e.target.value;
      drawTable();
    });
    container.querySelector('#classFeeFilterSelect').addEventListener('change', (e) => {
      ui.classFeeFilter = e.target.value;
      drawTable();
    });
    container.querySelector('#classSortSelect').addEventListener('change', (e) => {
      ui.classSort = e.target.value;
      drawTable();
    });
  }

  /* ===================================================================
     3. STUDENT REGISTRATION / EDIT MODAL + STRICT VALIDATION
     =================================================================== */
  function attachMobileFieldGuards(inputEl, errorEl) {
    inputEl.addEventListener('keydown', (e) => {
      const allowed = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
        if (errorEl) {
          errorEl.textContent = 'Only numeric digits (0–9) are allowed in mobile number fields.';
          inputEl.classList.add('invalid');
        }
      }
    });
    inputEl.addEventListener('input', () => {
      const raw = inputEl.value;
      const digits = raw.replace(/\D/g, '').slice(0, 10);
      if (raw !== digits) {
        inputEl.value = digits;
        if (errorEl) {
          errorEl.textContent = 'Removed invalid characters. Enter exactly 10 digits starting with 6, 7, 8 or 9.';
          inputEl.classList.add('invalid');
        }
      } else if (digits.length === 10 && !MOBILE_REGEX.test(digits)) {
        if (errorEl) {
          errorEl.textContent = 'Indian mobile numbers must start with 6, 7, 8 or 9.';
          inputEl.classList.add('invalid');
        }
      } else {
        if (errorEl) errorEl.textContent = '';
        inputEl.classList.remove('invalid');
      }
    });
    inputEl.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text') || '';
      const digits = pasted.replace(/\D/g, '').slice(0, 10);
      inputEl.value = digits;
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  function findDuplicateCandidates({ name, classNum, fatherMobile, excludeId }) {
    const norm = normalizeName(name);
    if (!norm && !fatherMobile) return [];
    return state.students.filter((s) => {
      if (excludeId && s.id === excludeId) return false;
      const sameName = norm && normalizeName(s.name) === norm;
      const samePhone = fatherMobile && s.fatherMobile === fatherMobile;
      const sameClass = s.class === Number(classNum);
      return (sameName && sameClass) || (sameName && samePhone) || (samePhone && sameClass);
    });
  }

  function openStudentModal({ mode = 'add', defaultClass = 6, student = null }) {
    const isEdit = mode === 'edit' && student;
    const todayISO = getTodayISO();

    const bodyHtml = `
      <form id="studentForm" novalidate>
        <div id="duplicateWarningBox" class="alert alert-amber" hidden>
          ${ICONS.alertTriangle}
          <div id="duplicateWarningContent"></div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="sfName">Student Name <span class="required-star">*</span></label>
            <input type="text" class="input" id="sfName" maxlength="80" placeholder="e.g. Aarav Sharma" value="${escapeHtml(isEdit ? student.name : '')}" required />
            <span class="field-error" id="errName"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="sfClass">Class <span class="required-star">*</span></label>
            <select class="select" id="sfClass" required>
              ${CLASSES.map((c) => `<option value="${c}" ${(isEdit ? student.class : defaultClass) === c ? 'selected' : ''}>Class ${c}</option>`).join('')}
            </select>
            <span class="field-error" id="errClass"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="sfFatherName">Father's Name <span class="required-star">*</span></label>
            <input type="text" class="input" id="sfFatherName" maxlength="80" placeholder="e.g. Rajesh Sharma" value="${escapeHtml(isEdit ? student.fatherName : '')}" required />
            <span class="field-error" id="errFatherName"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="sfMotherName">Mother's Name <span class="optional-tag">(Optional)</span></label>
            <input type="text" class="input" id="sfMotherName" maxlength="80" placeholder="e.g. Sunita Sharma" value="${escapeHtml(isEdit ? student.motherName : '')}" />
            <span class="field-error" id="errMotherName"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="sfFatherMobile">Father's Mobile Number <span class="required-star">*</span></label>
            <div class="phone-input-group">
              <span class="phone-prefix">+91</span>
              <input type="tel" inputmode="numeric" maxlength="10" class="input tabular" id="sfFatherMobile" placeholder="10-digit mobile (6-9...)" value="${escapeHtml(isEdit ? student.fatherMobile : '')}" required />
            </div>
            <span class="field-error" id="errFatherMobile"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="sfMotherMobile">Mother's Mobile Number <span class="optional-tag">(Optional)</span></label>
            <div class="phone-input-group">
              <span class="phone-prefix">+91</span>
              <input type="tel" inputmode="numeric" maxlength="10" class="input tabular" id="sfMotherMobile" placeholder="10-digit mobile (optional)" value="${escapeHtml(isEdit ? student.motherMobile : '')}" />
            </div>
            <span class="field-error" id="errMotherMobile"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="sfFee">Monthly Tuition Fee (₹) <span class="required-star">*</span></label>
            <input type="number" class="input tabular" id="sfFee" min="1" step="1" placeholder="e.g. 1000" value="${escapeHtml(isEdit ? student.monthlyFee : '')}" required />
            <span class="field-hint">${isEdit ? 'Changing this only affects unpaid/future months; past paid amounts stay preserved.' : 'Enter fee amount greater than ₹0.'}</span>
            <span class="field-error" id="errFee"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="sfJoiningDate">Joining Date <span class="required-star">*</span></label>
            <input type="date" class="input" id="sfJoiningDate" min="${CALENDAR_START_DATE}" value="${escapeHtml(isEdit ? student.joiningDate : todayISO)}" required />
            <span class="field-hint">Select any date from 01 Jan 2027 onwards.</span>
            <span class="field-error" id="errJoiningDate"></span>
          </div>

          <div class="fee-form-toggle ${isEdit && getFeeRecord(student, getCurrentMonthKey()).status === 'paid' ? 'checked' : ''}" id="sfFeeToggleBox">
            <div class="fee-form-toggle-head">
              <label class="fee-tick-wrap" for="sfFeePaidCheck">
                <input type="checkbox" class="fee-tick-input" id="sfFeePaidCheck" ${isEdit && getFeeRecord(student, getCurrentMonthKey()).status === 'paid' ? 'checked' : ''} />
                <span class="fee-tick-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
                <span class="fee-form-toggle-title">Fee Payment Completed (${escapeHtml(formatMonthLabel(getCurrentMonthKey()))})</span>
              </label>
              <span class="badge ${isEdit && getFeeRecord(student, getCurrentMonthKey()).status === 'paid' ? 'badge-green' : 'badge-red'}" id="sfFeeStatusBadge">${isEdit && getFeeRecord(student, getCurrentMonthKey()).status === 'paid' ? 'Completed (Paid)' : 'Pending'}</span>
            </div>
            <div class="fee-form-toggle-sub">Tick if this month's fee is already paid. Leave unticked to keep it in Pending Fees.</div>
            <div class="fee-form-extra" id="sfFeeExtraFields" ${isEdit && getFeeRecord(student, getCurrentMonthKey()).status === 'paid' ? '' : 'hidden'}>
              <div class="form-group">
                <label class="form-label" for="sfPayDate">Payment Date</label>
                <input type="date" class="input" id="sfPayDate" min="${CALENDAR_START_DATE}" value="${escapeHtml(isEdit && getFeeRecord(student, getCurrentMonthKey()).paidDate ? getFeeRecord(student, getCurrentMonthKey()).paidDate : todayISO)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sfPayMethod">Payment Mode</label>
                <select class="select" id="sfPayMethod">
                  ${['Cash', 'UPI', 'Bank Transfer', 'Other'].map((m) => `<option value="${m}" ${isEdit && getFeeRecord(student, getCurrentMonthKey()).method === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>
        <label id="dupConfirmLabel" style="display:none;margin-top:12px;align-items:center;gap:8px;font-size:0.84rem;font-weight:600;color:var(--amber-700);cursor:pointer;">
          <input type="checkbox" id="dupConfirmCheckbox" />
          <span>I checked the warning above — this is a different student, save anyway.</span>
        </label>
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary" id="sfCancelBtn">Cancel</button>
      <button type="button" class="btn btn-primary" id="sfSaveBtn">${isEdit ? 'Save Changes' : 'Register Student'}</button>
    `;

    openModal({
      title: isEdit ? `Edit Student — ${student.name}` : 'Register New Student',
      subtitle: isEdit ? `Update details for Class ${student.class}` : `Class ${defaultClass} • Validates names, Indian mobile numbers & duplicates`,
      bodyHtml,
      footerHtml,
      onOpen: (body, footer) => {
        const fName = body.querySelector('#sfName');
        const fFatherName = body.querySelector('#sfFatherName');
        const fMotherName = body.querySelector('#sfMotherName');
        const fFatherMob = body.querySelector('#sfFatherMobile');
        const fMotherMob = body.querySelector('#sfMotherMobile');
        const fClass = body.querySelector('#sfClass');
        const fFee = body.querySelector('#sfFee');
        const fJoin = body.querySelector('#sfJoiningDate');
        const dupBox = body.querySelector('#duplicateWarningBox');
        const dupContent = body.querySelector('#duplicateWarningContent');
        const dupLabel = body.querySelector('#dupConfirmLabel');
        const dupCheck = body.querySelector('#dupConfirmCheckbox');
        const sfFeePaidCheck = body.querySelector('#sfFeePaidCheck');
        const sfFeeToggleBox = body.querySelector('#sfFeeToggleBox');
        const sfFeeStatusBadge = body.querySelector('#sfFeeStatusBadge');
        const sfFeeExtraFields = body.querySelector('#sfFeeExtraFields');
        const sfPayDate = body.querySelector('#sfPayDate');
        const sfPayMethod = body.querySelector('#sfPayMethod');

        sfFeePaidCheck.addEventListener('change', () => {
          const paid = sfFeePaidCheck.checked;
          sfFeeToggleBox.classList.toggle('checked', paid);
          sfFeeExtraFields.hidden = !paid;
          sfFeeStatusBadge.textContent = paid ? 'Completed (Paid)' : 'Pending';
          sfFeeStatusBadge.className = `badge ${paid ? 'badge-green' : 'badge-red'}`;
        });

        const errMap = {
          class: body.querySelector('#errClass'),
          name: body.querySelector('#errName'),
          fatherName: body.querySelector('#errFatherName'),
          motherName: body.querySelector('#errMotherName'),
          fatherMobile: body.querySelector('#errFatherMobile'),
          motherMobile: body.querySelector('#errMotherMobile'),
          fee: body.querySelector('#errFee'),
          joiningDate: body.querySelector('#errJoiningDate')
        };

        attachMobileFieldGuards(fFatherMob, errMap.fatherMobile);
        attachMobileFieldGuards(fMotherMob, errMap.motherMobile);

        const refreshDuplicateWarning = () => {
          const matches = findDuplicateCandidates({
            name: fName.value,
            classNum: fClass.value,
            fatherMobile: fFatherMob.value.trim(),
            excludeId: isEdit ? student.id : null
          });
          if (matches.length > 0) {
            dupBox.hidden = false;
            dupLabel.style.display = 'flex';
            dupContent.innerHTML = `<strong>Possible duplicate detected:</strong> ${matches
              .slice(0, 3)
              .map((m) => `${escapeHtml(m.name)} (Class ${m.class}, Mobile: ${escapeHtml(maskMobile(m.fatherMobile, m.isDemo))})`)
              .join(' • ')}. Please verify before saving.`;
          } else {
            dupBox.hidden = true;
            dupLabel.style.display = 'none';
            dupCheck.checked = false;
          }
          return matches;
        };

        [fName, fClass, fFatherMob].forEach((el) => el.addEventListener('input', refreshDuplicateWarning));
        fClass.addEventListener('change', refreshDuplicateWarning);

        const setFieldErr = (el, key, msg) => {
          errMap[key].textContent = msg;
          el.classList.toggle('invalid', Boolean(msg));
        };

        const validate = () => {
          let valid = true;
          const clsVal = Number(fClass.value);
          if (!CLASSES.includes(clsVal)) {
            setFieldErr(fClass, 'class', 'Please select a valid class (6–10).');
            valid = false;
          } else setFieldErr(fClass, 'class', '');

          const nameVal = sanitizeText(fName.value);
          if (!nameVal) {
            setFieldErr(fName, 'name', 'Student name is required.');
            valid = false;
          } else if (nameVal.length < 2) {
            setFieldErr(fName, 'name', 'Student name must be at least 2 characters.');
            valid = false;
          } else if (!NAME_REGEX.test(nameVal)) {
            setFieldErr(fName, 'name', "Name may only contain letters, spaces, periods (.), hyphens (-) and apostrophes (').");
            valid = false;
          } else setFieldErr(fName, 'name', '');

          const faVal = sanitizeText(fFatherName.value);
          if (!faVal) {
            setFieldErr(fFatherName, 'fatherName', "Father's name is required.");
            valid = false;
          } else if (!NAME_REGEX.test(faVal)) {
            setFieldErr(fFatherName, 'fatherName', "Only letters, spaces, periods, hyphens and apostrophes are allowed.");
            valid = false;
          } else setFieldErr(fFatherName, 'fatherName', '');

          const moVal = sanitizeText(fMotherName.value);
          if (moVal && !NAME_REGEX.test(moVal)) {
            setFieldErr(fMotherName, 'motherName', "Only letters, spaces, periods, hyphens and apostrophes are allowed.");
            valid = false;
          } else setFieldErr(fMotherName, 'motherName', '');

          const fmVal = fFatherMob.value.trim();
          if (!fmVal) {
            setFieldErr(fFatherMob, 'fatherMobile', "Father's mobile number is required.");
            valid = false;
          } else if (!/^\d{10}$/.test(fmVal)) {
            setFieldErr(fFatherMob, 'fatherMobile', 'Mobile number must contain exactly 10 digits.');
            valid = false;
          } else if (!MOBILE_REGEX.test(fmVal)) {
            setFieldErr(fFatherMob, 'fatherMobile', 'Indian mobile numbers must start with 6, 7, 8 or 9.');
            valid = false;
          } else setFieldErr(fFatherMob, 'fatherMobile', '');

          const mmVal = fMotherMob.value.trim();
          if (mmVal) {
            if (!/^\d{10}$/.test(mmVal)) {
              setFieldErr(fMotherMob, 'motherMobile', 'Mobile number must contain exactly 10 digits.');
              valid = false;
            } else if (!MOBILE_REGEX.test(mmVal)) {
              setFieldErr(fMotherMob, 'motherMobile', 'Indian mobile numbers must start with 6, 7, 8 or 9.');
              valid = false;
            } else setFieldErr(fMotherMob, 'motherMobile', '');
          } else setFieldErr(fMotherMob, 'motherMobile', '');

          const feeVal = Number(fFee.value);
          if (!fFee.value || !Number.isFinite(feeVal) || feeVal <= 0) {
            setFieldErr(fFee, 'fee', 'Monthly tuition fee must be greater than ₹0.');
            valid = false;
          } else setFieldErr(fFee, 'fee', '');

          const joinVal = fJoin.value;
          if (!DATE_ISO_REGEX.test(joinVal)) {
            setFieldErr(fJoin, 'joiningDate', 'Please select a valid joining date.');
            valid = false;
          } else if (joinVal < CALENDAR_START_DATE && (!isEdit || joinVal !== student.joiningDate)) {
            setFieldErr(fJoin, 'joiningDate', 'Calendar starts from 01 Jan 2027.');
            valid = false;
          } else setFieldErr(fJoin, 'joiningDate', '');

          return {
            valid,
            data: {
              class: clsVal,
              name: nameVal,
              fatherName: faVal,
              motherName: moVal,
              fatherMobile: fmVal,
              motherMobile: mmVal,
              monthlyFee: Math.round(feeVal * 100) / 100,
              joiningDate: joinVal
            }
          };
        };

        footer.querySelector('#sfCancelBtn').addEventListener('click', closeModal);
        footer.querySelector('#sfSaveBtn').addEventListener('click', () => {
          const { valid, data } = validate();
          if (!valid) {
            showToast('Please fix the highlighted validation errors.', 'error');
            return;
          }
          const dupes = refreshDuplicateWarning();
          if (dupes.length > 0 && !dupCheck.checked) {
            showToast('Possible duplicate found. Confirm the checkbox to save anyway.', 'warning');
            return;
          }

          const curMonthKey = getCurrentMonthKey();
          const markPaidNow = sfFeePaidCheck.checked;
          const chosenPayDate = DATE_ISO_REGEX.test(sfPayDate.value) && sfPayDate.value >= CALENDAR_START_DATE ? sfPayDate.value : getTodayISO();
          const chosenPayMethod = sfPayMethod.value || 'Cash';

          if (isEdit) {
            student.class = data.class;
            student.name = data.name;
            student.fatherName = data.fatherName;
            student.motherName = data.motherName;
            student.fatherMobile = data.fatherMobile;
            student.motherMobile = data.motherMobile;
            student.monthlyFee = data.monthlyFee;
            student.joiningDate = data.joiningDate;
            if (!state.fees[curMonthKey]) state.fees[curMonthKey] = {};
            const existingFee = state.fees[curMonthKey][student.id];
            if (markPaidNow) {
              state.fees[curMonthKey][student.id] = {
                amount: existingFee?.status === 'paid' && existingFee.amount > 0 ? existingFee.amount : data.monthlyFee,
                status: 'paid',
                paidDate: chosenPayDate,
                method: chosenPayMethod,
                updatedAt: new Date().toISOString()
              };
            } else if (existingFee?.status === 'paid') {
              state.fees[curMonthKey][student.id] = {
                amount: existingFee.amount || data.monthlyFee,
                status: 'pending',
                paidDate: '',
                method: '',
                updatedAt: new Date().toISOString()
              };
            }
            saveState();
            closeModal();
            showToast(`Updated ${student.name} (${markPaidNow ? 'Fee Completed' : 'Fee Pending'}).`, 'success');
            renderCurrentRoute();
          } else {
            const newIdObj = generateNextStudentId();
            const newStudent = {
              id: newIdObj.id,
              ...data,
              isDemo: false,
              createdAt: new Date().toISOString()
            };
            state.students.push(newStudent);
            state.nextStudentSeq = newIdObj.seq;
            if (markPaidNow) {
              if (!state.fees[curMonthKey]) state.fees[curMonthKey] = {};
              state.fees[curMonthKey][newStudent.id] = {
                amount: data.monthlyFee,
                status: 'paid',
                paidDate: chosenPayDate,
                method: chosenPayMethod,
                updatedAt: new Date().toISOString()
              };
            }
            saveState();
            closeModal();
            showToast(
              `Registered ${newStudent.name} in Class ${newStudent.class} — Fee ${markPaidNow ? 'Completed (Paid)' : 'Pending'}.`,
              'success'
            );
            if (ui.route === 'classes' || ui.route === 'class-detail') {
              navigate('class-detail', { classNum: newStudent.class });
            } else {
              renderCurrentRoute();
            }
          }
        });

        setTimeout(() => fName.focus(), 50);
      }
    });
  }

  function openStudentDetailsModal(studentId) {
    const s = state.students.find((x) => x.id === studentId);
    if (!s) return;
    const curMonth = getCurrentMonthKey();
    const fineStats = computeStudentFine(s, curMonth);

    // Gather historical fee months
    const monthSet = new Set([curMonth, ...Object.keys(state.fees)]);
    const feeMonths = Array.from(monthSet)
      .filter((m) => isStudentEnrolledForMonth(s, m))
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 6);

    const bodyHtml = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
        <div class="avatar-circle" style="width:52px;height:52px;font-size:1.1rem;">${escapeHtml(getInitials(s.name))}</div>
        <div style="flex:1;">
          <div style="font-size:1.18rem;font-weight:700;color:var(--slate-900);">
            ${escapeHtml(s.name)}
            ${s.isDemo ? '<span class="badge badge-slate">Demo Student</span>' : ''}
          </div>
          <div class="text-muted tabular" style="font-size:0.84rem;">Class ${s.class} • Monthly Fee: <strong>${formatCurrency(s.monthlyFee)}</strong></div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-item"><span class="k">Father's Name</span><span class="v">${escapeHtml(s.fatherName || '—')}</span></div>
        <div class="detail-item"><span class="k">Mother's Name</span><span class="v">${escapeHtml(s.motherName || '—')}</span></div>
        <div class="detail-item"><span class="k">Father's Mobile</span><span class="v tabular">${escapeHtml(s.isDemo ? `${s.fatherMobile} (Demo)` : `+91 ${s.fatherMobile}`)}</span></div>
        <div class="detail-item"><span class="k">Mother's Mobile</span><span class="v tabular">${s.motherMobile ? escapeHtml(s.isDemo ? `${s.motherMobile} (Demo)` : `+91 ${s.motherMobile}`) : 'Not provided'}</span></div>
        <div class="detail-item"><span class="k">Joining Date</span><span class="v tabular">${escapeHtml(formatDateDisplay(s.joiningDate))}</span></div>
        <div class="detail-item"><span class="k">Attendance (${formatMonthLabel(curMonth)})</span><span class="v tabular">${fineStats.present}P / ${fineStats.absent}A ${fineStats.fineAmount > 0 ? `<span class="badge badge-red" style="margin-left:6px;">Fine ${formatCurrency(fineStats.fineAmount)}</span>` : '<span class="badge badge-green" style="margin-left:6px;">No Fine</span>'}</span></div>
      </div>

      <h3 style="margin:0 0 8px;font-size:0.94rem;color:var(--slate-800);">Fee Payment History</h3>
      <div class="table-wrap" style="border:1px solid var(--slate-200);border-radius:var(--radius-md);">
        <table style="min-width:420px;">
          <thead>
            <tr>
              <th>Month</th>
              <th>Fee Amount</th>
              <th>Status</th>
              <th>Payment Date</th>
            </tr>
          </thead>
          <tbody>
            ${feeMonths
        .map((m) => {
          const f = getFeeRecord(s, m);
          return `
                  <tr>
                    <td class="fw-600">${escapeHtml(formatMonthLabel(m))}</td>
                    <td class="tabular">${formatCurrency(f.amount)}</td>
                    <td>${f.status === 'paid' ? '<span class="badge badge-green">Paid</span>' : '<span class="badge badge-red">Pending</span>'}</td>
                    <td class="tabular text-muted">${f.paidDate ? escapeHtml(formatDateDisplay(f.paidDate)) : '—'}</td>
                  </tr>
                `;
        })
        .join('')}
          </tbody>
        </table>
      </div>
    `;

    openModal({
      title: 'Student Profile',
      size: 'modal-lg',
      bodyHtml,
      footerHtml: `
        <button type="button" class="btn btn-soft-red" id="detDeleteBtn">${ICONS.trash} Delete</button>
        <button type="button" class="btn btn-secondary" id="detEditBtn">${ICONS.edit} Edit</button>
        <button type="button" class="btn btn-primary" id="detCloseBtn">Close</button>
      `,
      onOpen: (body, footer) => {
        footer.querySelector('#detCloseBtn').addEventListener('click', closeModal);
        footer.querySelector('#detEditBtn').addEventListener('click', () => {
          closeModal();
          openStudentModal({ mode: 'edit', student: s });
        });
        footer.querySelector('#detDeleteBtn').addEventListener('click', () => {
          closeModal();
          confirmDeleteStudent(s.id);
        });
      }
    });
  }

  function confirmDeleteStudent(studentId) {
    const s = state.students.find((x) => x.id === studentId);
    if (!s) return;
    confirmAction({
      title: 'Delete Student Record?',
      message: `Are you sure you want to permanently delete ${s.name} from Class ${s.class}? Their monthly fee records and attendance entries will also be removed.`,
      confirmLabel: 'Delete Student',
      confirmClass: 'btn-danger',
      onConfirm: () => {
        state.students = state.students.filter((x) => x.id !== studentId);
        // Clean up linked records
        Object.values(state.fees).forEach((m) => {
          if (m && m[studentId]) delete m[studentId];
        });
        Object.values(state.attendance).forEach((dayObj) => {
          if (!dayObj) return;
          Object.values(dayObj).forEach((clsObj) => {
            if (!clsObj) return;
            Object.values(clsObj).forEach((sessObj) => {
              if (sessObj?.records && sessObj.records[studentId]) delete sessObj.records[studentId];
            });
          });
        });
        state.reminderLogs = state.reminderLogs.filter((r) => r.studentId !== studentId);
        state.fineNotificationLogs = (state.fineNotificationLogs || []).filter((f) => f.studentId !== studentId);
        saveState();
        showToast(`Deleted ${s.name}.`, 'success');
        renderCurrentRoute();
      }
    });
  }

  /* ===================================================================
     4. MONTHLY FEE MANAGEMENT PAGE
     =================================================================== */
  function renderFees(container) {
    const monthKey = ui.feeMonth;
    const stats = getMonthlyFeeStats(monthKey, ui.feeClass);

    const eligible = state.students.filter(
      (s) => (ui.feeClass === 'all' || s.class === Number(ui.feeClass)) && isStudentEnrolledForMonth(s, monthKey)
    );
    const q = ui.feeSearch.trim().toLowerCase();
    const filtered = q
      ? eligible.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.fatherMobile.includes(q)
      )
      : eligible;

    const paidList = [];
    const pendingList = [];
    filtered.forEach((s) => {
      const rec = getFeeRecord(s, monthKey);
      if (rec.status === 'paid') paidList.push({ student: s, fee: rec });
      else pendingList.push({ student: s, fee: rec });
    });

    paidList.sort((a, b) => a.student.name.localeCompare(b.student.name));
    pendingList.sort((a, b) => a.student.name.localeCompare(b.student.name));

    container.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-group">
          <select class="select" id="feeClassSelect" style="width:auto;">
            <option value="all" ${ui.feeClass === 'all' ? 'selected' : ''}>All Classes (6–10)</option>
            ${CLASSES.map((c) => `<option value="${c}" ${String(ui.feeClass) === String(c) ? 'selected' : ''}>Class ${c}</option>`).join('')}
          </select>
          <input type="month" class="input" id="feeMonthInput" min="${CALENDAR_START_MONTH}" value="${escapeHtml(monthKey)}" style="width:auto;" />
        </div>
        <div class="search-wrap" style="max-width:300px;">
          ${ICONS.search}
          <input type="search" class="input" id="feeSearchInput" placeholder="Search student or mobile..." value="${escapeHtml(ui.feeSearch)}" />
        </div>
      </div>

      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-label">Students Due (${escapeHtml(formatMonthLabel(monthKey))})</div>
          <div class="mini-stat-value">${stats.total}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Paid Fees</div>
          <div class="mini-stat-value green">${stats.paidCount} <span style="font-size:0.86rem;font-weight:600;">(${formatCurrency(stats.collectedAmount)})</span></div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Pending Fees</div>
          <div class="mini-stat-value red">${stats.pendingCount} <span style="font-size:0.86rem;font-weight:600;">(${formatCurrency(stats.pendingAmount)})</span></div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Collection Rate</div>
          <div class="mini-stat-value blue">${stats.collectionPct}%</div>
        </div>
      </div>

      <div class="fees-split">
        <!-- Pending Fees Section -->
        <div class="card">
          <div class="card-header section-card-head pending">
            <div>
              <h2 class="card-title text-red">Pending Fees <span class="badge badge-red">${pendingList.length}</span></h2>
              <p class="card-subtitle">Mark students as paid to move them immediately to Paid Fees</p>
            </div>
          </div>
          <div class="table-wrap">
            ${pendingList.length === 0
        ? `<div class="empty-state" style="padding:28px;"><h3>All fees paid! 🎉</h3><p class="mb-0">No pending fee entries match the selected filters for ${escapeHtml(formatMonthLabel(monthKey))}.</p></div>`
        : `<table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Monthly Fee</th>
                      <th>Status</th>
                      <th>Payment Date</th>
                      <th class="align-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pendingList
          .map(
            ({ student, fee }) => `
                        <tr>
                          <td>
                            <span class="student-name-main">${escapeHtml(student.name)}</span>
                          </td>
                          <td><span class="badge badge-blue">Class ${student.class}</span></td>
                          <td class="fw-600 tabular">${formatCurrency(fee.amount)}</td>
                          <td><span class="badge badge-red">Pending</span></td>
                          <td class="text-muted">—</td>
                          <td class="align-right">
                            <button type="button" class="btn btn-success btn-sm" data-mark-paid="${escapeHtml(student.id)}">${ICONS.checkCircle} Mark Paid</button>
                          </td>
                        </tr>
                      `
          )
          .join('')}
                  </tbody>
                </table>`}
          </div>
        </div>

        <!-- Paid Fees Section -->
        <div class="card">
          <div class="card-header section-card-head paid">
            <div>
              <h2 class="card-title text-green">Paid Fees <span class="badge badge-green">${paidList.length}</span></h2>
              <p class="card-subtitle">Historical fee amounts are preserved automatically; duplicate payments are prevented</p>
            </div>
          </div>
          <div class="table-wrap">
            ${paidList.length === 0
        ? `<div class="empty-state" style="padding:28px;"><h3>No paid records yet</h3><p class="mb-0">Payments recorded for ${escapeHtml(formatMonthLabel(monthKey))} will appear here.</p></div>`
        : `<table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Fee Paid</th>
                      <th>Status</th>
                      <th>Payment Date</th>
                      <th class="align-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${paidList
          .map(
            ({ student, fee }) => `
                        <tr>
                          <td>
                            <span class="student-name-main">${escapeHtml(student.name)}</span>
                            ${fee.method ? `<span class="student-id-sub">${escapeHtml(fee.method)}</span>` : ''}
                          </td>
                          <td><span class="badge badge-blue">Class ${student.class}</span></td>
                          <td class="fw-600 tabular text-green">${formatCurrency(fee.amount)}</td>
                          <td><span class="badge badge-green">Paid</span></td>
                          <td class="tabular">${fee.paidDate ? escapeHtml(formatDateDisplay(fee.paidDate)) : '—'}</td>
                          <td class="align-right">
                            <button type="button" class="btn btn-secondary btn-sm" data-mark-pending="${escapeHtml(student.id)}">${ICONS.undo} Correct Status</button>
                          </td>
                        </tr>
                      `
          )
          .join('')}
                  </tbody>
                </table>`}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#feeClassSelect').addEventListener('change', (e) => {
      ui.feeClass = e.target.value;
      renderFees(container);
    });
    container.querySelector('#feeMonthInput').addEventListener('change', (e) => {
      if (MONTH_KEY_REGEX.test(e.target.value)) {
        if (e.target.value < CALENDAR_START_MONTH) {
          showToast('Calendar starts from January 2027.', 'warning');
          e.target.value = CALENDAR_START_MONTH;
          ui.feeMonth = CALENDAR_START_MONTH;
        } else {
          ui.feeMonth = e.target.value;
        }
        renderFees(container);
      }
    });
    container.querySelector('#feeSearchInput').addEventListener('input', (e) => {
      ui.feeSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderFees(container);
      const next = container.querySelector('#feeSearchInput');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll('[data-mark-paid]').forEach((btn) => {
      btn.addEventListener('click', () => openMarkPaidModal(btn.dataset.markPaid, monthKey));
    });
    container.querySelectorAll('[data-mark-pending]').forEach((btn) => {
      btn.addEventListener('click', () => confirmRevertPayment(btn.dataset.markPending, monthKey));
    });
  }

  function openMarkPaidModal(studentId, monthKey) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    const existing = getFeeRecord(student, monthKey);
    if (existing.status === 'paid') {
      showToast(`${student.name}'s fee for ${formatMonthLabel(monthKey)} is already marked Paid. Duplicate payment prevented.`, 'warning');
      return;
    }

    const todayISO = getTodayISO();
    const monthEndISO = getMonthEndISO(monthKey);
    const defaultPayDate = todayISO > monthEndISO ? monthEndISO : todayISO;

    openModal({
      title: 'Record Fee Payment',
      subtitle: `${student.name} • Class ${student.class} • ${formatMonthLabel(monthKey)}`,
      size: 'modal-sm',
      bodyHtml: `
        <div class="form-grid" style="grid-template-columns:1fr;">
          <div class="form-group">
            <label class="form-label" for="payAmount">Fee Amount (₹)</label>
            <input type="number" class="input tabular fw-700" id="payAmount" min="1" step="1" value="${escapeHtml(existing.amount)}" />
            <span class="field-hint">This exact amount will be locked in the payment history for ${escapeHtml(formatMonthLabel(monthKey))}.</span>
            <span class="field-error" id="payAmountErr"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="payDate">Payment Date</label>
            <input type="date" class="input" id="payDate" min="${CALENDAR_START_DATE}" value="${defaultPayDate}" />
            <span class="field-error" id="payDateErr"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="payMethod">Payment Mode</label>
            <select class="select" id="payMethod">
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="payCancelBtn">Cancel</button>
        <button type="button" class="btn btn-success" id="payConfirmBtn">${ICONS.checkCircle} Confirm Payment</button>
      `,
      onOpen: (body, footer) => {
        footer.querySelector('#payCancelBtn').addEventListener('click', closeModal);
        footer.querySelector('#payConfirmBtn').addEventListener('click', () => {
          const amt = Number(body.querySelector('#payAmount').value);
          const dateVal = body.querySelector('#payDate').value;
          const method = body.querySelector('#payMethod').value;

          let ok = true;
          if (!Number.isFinite(amt) || amt <= 0) {
            body.querySelector('#payAmountErr').textContent = 'Enter a valid amount greater than ₹0.';
            ok = false;
          } else body.querySelector('#payAmountErr').textContent = '';

          if (!DATE_ISO_REGEX.test(dateVal) || dateVal < CALENDAR_START_DATE) {
            body.querySelector('#payDateErr').textContent = 'Select a valid payment date (from 01 Jan 2027 onwards).';
            ok = false;
          } else body.querySelector('#payDateErr').textContent = '';

          if (!ok) return;

          if (!state.fees[monthKey]) state.fees[monthKey] = {};
          if (state.fees[monthKey][studentId]?.status === 'paid') {
            closeModal();
            showToast('Duplicate payment prevented: already marked Paid.', 'warning');
            return;
          }

          state.fees[monthKey][studentId] = {
            amount: Math.round(amt * 100) / 100,
            status: 'paid',
            paidDate: dateVal,
            method,
            updatedAt: new Date().toISOString()
          };
          saveState();
          closeModal();
          showToast(`Marked ${student.name} as Paid (${formatCurrency(amt)}) for ${formatMonthLabel(monthKey)}.`, 'success');
          renderCurrentRoute();
        });
      }
    });
  }

  function confirmRevertPayment(studentId, monthKey) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    const rec = getFeeRecord(student, monthKey);
    confirmAction({
      title: 'Correct Payment Status to Pending?',
      message: `Are you sure you want to change ${student.name}'s ${formatMonthLabel(monthKey)} fee (${formatCurrency(rec.amount)}) back from Paid to Pending? The payment date will be cleared.`,
      confirmLabel: 'Move to Pending',
      confirmClass: 'btn-amber',
      onConfirm: () => {
        if (!state.fees[monthKey]) state.fees[monthKey] = {};
        state.fees[monthKey][studentId] = {
          amount: rec.amount,
          status: 'pending',
          paidDate: '',
          method: '',
          updatedAt: new Date().toISOString()
        };
        saveState();
        showToast(`${student.name} moved back to Pending Fees for ${formatMonthLabel(monthKey)}.`, 'info');
        renderCurrentRoute();
      }
    });
  }

  /* ===================================================================
     5. AUTOMATED FEE REMINDER SYSTEM
     =================================================================== */
  function renderReminders(container) {
    const demoDate = ui.reminderDemoDate || getTodayISO();
    const stageInfo = getReminderStageForDate(demoDate);
    const monthKey = stageInfo.monthKey;
    const [y, m] = monthKey.split('-').map(Number);

    const unpaidStudents = state.students
      .filter((s) => (ui.reminderClass === 'all' || s.class === Number(ui.reminderClass)) && isStudentEnrolledForMonth(s, monthKey) && getFeeRecord(s, monthKey).status === 'pending')
      .sort((a, b) => a.class - b.class || a.name.localeCompare(b.name));

    const monthLogs = state.reminderLogs
      .filter((l) => l.month === monthKey)
      .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));

    const presetDate = (day) => `${y}-${pad2(m)}-${pad2(Math.min(day, stageInfo.daysInMonth))}`;

    container.innerHTML = `
      <div class="alert alert-blue">
        ${ICONS.info}
        <div>
          <strong>Prototype Notice — Manual Teacher Action Required:</strong> Reminders are <em>automatically generated</em> according to the payment schedule. Click <strong>Send Message</strong> to log a reminder message as <strong>Message Sent</strong> (browser-local prototype — no external SMS gateway connected).
        </div>
      </div>

      <!-- Demo Date Selector -->
      <div class="card mb-16">
        <div class="card-header">
          <div>
            <h2 class="card-title">Demo Date Selector &amp; Filters</h2>
            <p class="card-subtitle">Detected ${stageInfo.daysInMonth} days in ${escapeHtml(formatMonthLabel(monthKey))} • Currently testing <strong>Day ${stageInfo.day}</strong> (${escapeHtml(stageInfo.label)})</p>
          </div>
          <label style="display:flex;align-items:center;gap:7px;font-size:0.82rem;font-weight:600;color:var(--slate-700);cursor:pointer;">
            <input type="checkbox" id="remIncludeDetailsChk" ${ui.reminderIncludeDetails ? 'checked' : ''} />
            <span>Append student name &amp; amount</span>
          </label>
        </div>
        <div class="card-body">
          <div class="toolbar mb-0">
            <div class="toolbar-group">
              <input type="date" class="input" id="remDemoDateInput" min="${CALENDAR_START_DATE}" value="${escapeHtml(demoDate)}" style="width:auto;" />
              <select class="select" id="remClassSelect" style="width:auto;">
                <option value="all" ${ui.reminderClass === 'all' ? 'selected' : ''}>All Classes (6–10)</option>
                ${CLASSES.map((c) => `<option value="${c}" ${String(ui.reminderClass) === String(c) ? 'selected' : ''}>Class ${c}</option>`).join('')}
              </select>
            </div>
            <div class="toolbar-group">
              <button type="button" class="btn btn-secondary btn-sm" data-preset-date="${presetDate(3)}">Day 3 (Regular)</button>
              <button type="button" class="btn btn-soft-blue btn-sm" data-preset-date="${presetDate(8)}">Day 8 (1st)</button>
              <button type="button" class="btn btn-soft-amber btn-sm" data-preset-date="${presetDate(15)}">Day 15 (2nd)</button>
              <button type="button" class="btn btn-soft-red btn-sm" data-preset-date="${presetDate(25)}">Day 25 (Final)</button>
              <button type="button" class="btn btn-secondary btn-sm" data-preset-date="${getTodayISO()}">Today</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage Timeline -->
      <div class="stage-timeline">
        <div class="stage-box ${stageInfo.stage === 'regular' ? 'active regular' : ''}">
          <div class="stage-days">Day 1–5</div>
          <div class="stage-name">Regular Period</div>
          <div class="stage-desc">No reminders generated yet. Standard fee collection window.</div>
        </div>
        <div class="stage-box ${stageInfo.stage === 'first' ? 'active' : ''}">
          <div class="stage-days">Day 6–10</div>
          <div class="stage-name">First Reminder</div>
          <div class="stage-desc">Polite reminder to pending fee students (1 per stage).</div>
        </div>
        <div class="stage-box ${stageInfo.stage === 'second' ? 'active second' : ''}">
          <div class="stage-days">Day 11–20</div>
          <div class="stage-name">Second Reminder</div>
          <div class="stage-desc">Firm follow-up noting more than 10 days passed.</div>
        </div>
        <div class="stage-box ${stageInfo.stage === 'final' ? 'active final' : ''}">
          <div class="stage-days">Day 21–${stageInfo.daysInMonth}</div>
          <div class="stage-name">Final Warning</div>
          <div class="stage-desc">Requires teacher confirmation before preparing/sending.</div>
        </div>
      </div>

      <!-- Eligible Queue -->
      <div class="card mb-16">
        <div class="card-header">
          <div>
            <h2 class="card-title">
              ${stageInfo.stage === 'regular' ? 'Unpaid Students (Reminder Window Opens on Day 6)' : `${escapeHtml(stageInfo.label)} Queue`}
              <span class="badge ${stageInfo.stage === 'regular' ? 'badge-slate' : stageInfo.badgeClass}">${unpaidStudents.length} Unpaid</span>
            </h2>
            <p class="card-subtitle">Max 3 reminders per student per month • Paid students are automatically removed</p>
          </div>
        </div>
        ${stageInfo.stage === 'regular'
        ? `<div class="card-body">
              <div class="empty-state" style="padding:20px;">
                <h3>Regular Fee Payment Period (Day 1–5)</h3>
                <p>Currently Day ${stageInfo.day} of ${escapeHtml(formatMonthLabel(monthKey))}. Automated reminders start from <strong>Day 6</strong>. Use the demo date buttons above (Day 8, Day 15, Day 25) to test the three reminder stages.</p>
              </div>
            </div>`
        : `<div class="card-body" style="padding-bottom:10px;">
              <div class="message-preview-box ${stageInfo.stage === 'final' ? 'warning' : ''}">${escapeHtml(stageInfo.message)}</div>
            </div>
            <div class="table-wrap">
              ${unpaidStudents.length === 0
          ? `<div class="empty-state" style="padding:28px;"><h3>No pending reminders!</h3><p class="mb-0">Every student in the selected filter has paid fees for ${escapeHtml(formatMonthLabel(monthKey))}.</p></div>`
          : `<table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Class</th>
                        <th>Pending Fee</th>
                        <th>Parent Mobile</th>
                        <th>Sent This Month</th>
                        <th class="align-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${unpaidStudents
            .map((s) => {
              const fee = getFeeRecord(s, monthKey);
              const alreadyStage = hasReminderBeenLogged(s.id, monthKey, stageInfo.stage);
              const stageCount = getStudentReminderCountForMonth(s.id, monthKey);
              return `
                            <tr>
                              <td>
                                <span class="student-name-main">${escapeHtml(s.name)} ${s.isDemo ? '<span class="badge badge-slate" style="font-size:0.65rem;padding:1px 6px;">Demo</span>' : ''}</span>
                              </td>
                              <td><span class="badge badge-blue">Class ${s.class}</span></td>
                              <td class="fw-600 tabular text-red">${formatCurrency(fee.amount)}</td>
                              <td class="tabular">${escapeHtml(maskMobile(s.fatherMobile, s.isDemo))}</td>
                              <td>
                                <span class="badge ${stageCount >= 3 ? 'badge-red' : 'badge-slate'}">${stageCount} / 3</span>
                                ${alreadyStage ? '<span class="badge badge-green" style="margin-left:4px;">Stage Prepared</span>' : ''}
                              </td>
                              <td class="align-right">
                                <div class="row-actions">
                                  <button type="button" class="btn btn-sm ${stageInfo.stage === 'final' ? 'btn-soft-red' : 'btn-soft-blue'}" data-preview-rem="${escapeHtml(s.id)}">
                                    ${ICONS.message} ${alreadyStage ? 'View Log' : 'Preview & Send'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          `;
            })
            .join('')}
                    </tbody>
                  </table>`}
            </div>`}
      </div>

      <!-- Reminder History -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Reminder History — ${escapeHtml(formatMonthLabel(monthKey))} <span class="badge badge-slate">${monthLogs.length}</span></h2>
            <p class="card-subtitle">Tracks which text reminder messages were sent or copied each month${monthLogs.length > 60 ? ` • Showing latest 60 of ${monthLogs.length}` : ''}</p>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-soft-red btn-sm" id="clearMonthHistoryBtn" ${monthLogs.length === 0 ? 'disabled' : ''}>
              ${ICONS.trash} Clear ${escapeHtml(formatMonthLabel(monthKey).split(' ')[0])} History
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="clearAllHistoryBtn" ${state.reminderLogs.length === 0 ? 'disabled' : ''}>
              Clear All (${state.reminderLogs.length})
            </button>
          </div>
        </div>
        <div class="table-wrap">
          ${monthLogs.length === 0
        ? `<div class="empty-state" style="padding:26px;"><h3>No reminders logged for ${escapeHtml(formatMonthLabel(monthKey))}</h3><p class="mb-0">When you send or copy a reminder message, it will be recorded here.</p></div>`
        : `<table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Class</th>
                    <th>Stage</th>
                    <th>Action</th>
                    <th>Demo Date</th>
                    <th>Logged At</th>
                    <th class="align-right">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  ${monthLogs
          .slice(0, 60)
          .map(
            (log) => `
                      <tr>
                        <td>
                          <span class="student-name-main">${escapeHtml(log.studentName)}</span>
                        </td>
                        <td><span class="badge badge-blue">Class ${escapeHtml(log.class)}</span></td>
                        <td><span class="badge ${REMINDER_TEMPLATES[log.stage]?.badgeClass || 'badge-slate'}">${escapeHtml(log.stageLabel)}</span></td>
                        <td><span class="badge ${log.actionType === 'sms' || log.actionType === 'demo-sms' ? 'badge-green' : 'badge-slate'}">${escapeHtml(log.actionType === 'sms' || log.actionType === 'whatsapp' ? 'Message Sent' : log.actionType === 'demo-sms' || log.actionType === 'demo-whatsapp' ? 'Message Sent (Demo)' : 'Message Copied')}</span></td>
                        <td class="tabular">${escapeHtml(formatDateDisplay(log.demoDate))}</td>
                        <td class="tabular text-muted">${escapeHtml(formatTimestamp(log.timestamp))}</td>
                        <td class="align-right">
                          <button type="button" class="icon-btn danger" title="Delete this history entry" aria-label="Delete history entry for ${escapeHtml(log.studentName)}" data-delete-log="${escapeHtml(log.id)}">${ICONS.trash}</button>
                        </td>
                      </tr>
                    `
          )
          .join('')}
                </tbody>
              </table>`}
        </div>
      </div>
    `;

    container.querySelector('#remDemoDateInput').addEventListener('change', (e) => {
      if (DATE_ISO_REGEX.test(e.target.value)) {
        const nextDate = e.target.value < CALENDAR_START_DATE ? CALENDAR_START_DATE : e.target.value;
        if (e.target.value < CALENDAR_START_DATE) {
          showToast('Calendar starts from 01 Jan 2027.', 'warning');
          e.target.value = CALENDAR_START_DATE;
        }
        setActiveDate(nextDate, { syncMonthViews: true, notify: true });
        renderCurrentRoute();
      }
    });
    container.querySelector('#remClassSelect').addEventListener('change', (e) => {
      ui.reminderClass = e.target.value;
      renderReminders(container);
    });
    container.querySelector('#remIncludeDetailsChk').addEventListener('change', (e) => {
      ui.reminderIncludeDetails = e.target.checked;
    });
    container.querySelectorAll('[data-preset-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveDate(btn.dataset.presetDate, { syncMonthViews: true, notify: true });
        renderCurrentRoute();
      });
    });
    container.querySelectorAll('[data-preview-rem]').forEach((btn) => {
      btn.addEventListener('click', () => openReminderActionModal(btn.dataset.previewRem, stageInfo));
    });

    const clearMonthBtn = container.querySelector('#clearMonthHistoryBtn');
    if (clearMonthBtn) {
      clearMonthBtn.addEventListener('click', () => {
        if (monthLogs.length === 0) return;
        confirmAction({
          title: `Clear ${formatMonthLabel(monthKey)} History?`,
          message: `Delete all ${monthLogs.length} reminder history record(s) for ${formatMonthLabel(monthKey)}? Student, fee, and attendance data will NOT be affected.`,
          confirmLabel: 'Clear Month History',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.reminderLogs = state.reminderLogs.filter((l) => l.month !== monthKey);
            saveState();
            showToast(`Cleared ${monthLogs.length} history record(s) for ${formatMonthLabel(monthKey)}.`, 'success');
            renderReminders(container);
          }
        });
      });
    }

    const clearAllHistBtn = container.querySelector('#clearAllHistoryBtn');
    if (clearAllHistBtn) {
      clearAllHistBtn.addEventListener('click', () => {
        const total = state.reminderLogs.length;
        if (total === 0) return;
        confirmAction({
          title: 'Clear ALL Reminder History?',
          message: `Delete all ${total} reminder history record(s) across all months? Student, fee, and attendance records will stay completely safe.`,
          confirmLabel: 'Clear All History',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.reminderLogs = [];
            saveState();
            showToast(`Cleared all ${total} reminder history record(s).`, 'success');
            renderReminders(container);
          }
        });
      });
    }

    container.querySelectorAll('[data-delete-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const logId = btn.dataset.deleteLog;
        const entry = state.reminderLogs.find((l) => l.id === logId);
        if (!entry) return;
        confirmAction({
          title: 'Delete History Entry?',
          message: `Remove the ${entry.stageLabel} history entry for ${entry.studentName} (${formatMonthLabel(entry.month)})?`,
          confirmLabel: 'Delete Entry',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.reminderLogs = state.reminderLogs.filter((l) => l.id !== logId);
            saveState();
            showToast(`Deleted history entry for ${entry.studentName}.`, 'success');
            renderReminders(container);
          }
        });
      });
    });
  }

  function logReminderOnce({ student, monthKey, stageKey, message, actionType, demoDate }) {
    const existing = state.reminderLogs.find(
      (l) => l.studentId === student.id && l.month === monthKey && l.stage === stageKey
    );
    if (existing) return false; // Strictly 1 reminder per student per stage
    if (getStudentReminderCountForMonth(student.id, monthKey) >= 3) return false;

    state.reminderLogs.push({
      id: `REM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      month: monthKey,
      stage: stageKey,
      stageLabel: REMINDER_TEMPLATES[stageKey].label,
      message,
      actionType,
      demoDate,
      timestamp: new Date().toISOString(),
      isDemo: Boolean(student.isDemo)
    });
    saveState();
    return true;
  }

  function openReminderActionModal(studentId, stageInfo) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    if (getFeeRecord(student, stageInfo.monthKey).status === 'paid') {
      showToast(`${student.name} has already paid fees for ${formatMonthLabel(stageInfo.monthKey)}. Reminders stopped.`, 'info');
      renderCurrentRoute();
      return;
    }

    const msg = buildReminderMessage(student, stageInfo.monthKey, stageInfo.stage, ui.reminderIncludeDetails);
    const isFinal = stageInfo.stage === 'final';
    const alreadyLogged = hasReminderBeenLogged(student.id, stageInfo.monthKey, stageInfo.stage);

    openModal({
      title: `${stageInfo.label} — ${student.name}`,
      subtitle: `Class ${student.class} • ${formatMonthLabel(stageInfo.monthKey)} • ${student.isDemo ? 'DEMO STUDENT (No real message sent)' : `+91 ${student.fatherMobile}`}`,
      bodyHtml: `
        ${isFinal ? `
          <div class="alert alert-red">
            ${ICONS.alertTriangle}
            <div>
              <strong>Teacher Confirmation Required (Final Warning):</strong> This message mentions possible discontinuation subject to your decision. TuitionTrack will <em>never</em> automatically discontinue any student.
            </div>
          </div>
        ` : ''}
        ${alreadyLogged ? `
          <div class="alert alert-green">
            ${ICONS.checkCircle}
            <div>A <strong>${escapeHtml(stageInfo.label)}</strong> has already been logged for this student in ${escapeHtml(formatMonthLabel(stageInfo.monthKey))}. Duplicate stage logs are prevented automatically.</div>
          </div>
        ` : ''}
        ${student.isDemo ? `
          <div class="alert alert-amber">
            ${ICONS.shield}
            <div><strong>Demo Safety Active:</strong> This is a fictional demo student with a synthetic phone number (<code>${escapeHtml(student.fatherMobile)}</code>). Sending logs locally only so no real phone number is ever contacted.</div>
          </div>
        ` : ''}
        <div class="form-group">
          <label class="form-label">Message Preview</label>
          <div class="message-preview-box ${isFinal ? 'warning' : ''}" id="remPreviewText">${escapeHtml(msg)}</div>
        </div>
        ${isFinal ? `
          <label style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:0.86rem;font-weight:600;color:var(--red-700);cursor:pointer;">
            <input type="checkbox" id="finalWarningConfirmChk" />
            <span>I confirm I want to send/copy this Final Warning to the parent.</span>
          </label>
        ` : ''}
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="remCloseBtn">Close</button>
        <button type="button" class="btn btn-soft-blue" id="remCopyBtn">${ICONS.copy} Copy Message</button>
        <button type="button" class="btn ${isFinal ? 'btn-danger' : 'btn-success'}" id="remSendBtn">
          ${ICONS.send} ${alreadyLogged ? 'Message Sent ✓' : 'Send Message'}
        </button>
      `,
      onOpen: (body, footer) => {
        const checkFinalAllowed = () => {
          if (!isFinal) return true;
          const chk = body.querySelector('#finalWarningConfirmChk');
          if (!chk || !chk.checked) {
            showToast('Please tick the confirmation box before using the Final Warning message.', 'warning');
            return false;
          }
          return true;
        };

        footer.querySelector('#remCloseBtn').addEventListener('click', closeModal);
        footer.querySelector('#remCopyBtn').addEventListener('click', async () => {
          if (!checkFinalAllowed()) return;
          const copied = await copyToClipboard(msg);
          if (copied) {
            const added = logReminderOnce({
              student,
              monthKey: stageInfo.monthKey,
              stageKey: stageInfo.stage,
              message: msg,
              actionType: 'copied',
              demoDate: ui.reminderDemoDate
            });
            showToast(added ? 'Message copied & recorded in Reminder History!' : 'Message copied (already logged for this stage).', 'success');
            closeModal();
            renderCurrentRoute();
          } else {
            showToast('Could not copy automatically. Please select and copy the text manually.', 'error');
          }
        });

        footer.querySelector('#remSendBtn').addEventListener('click', () => {
          if (!checkFinalAllowed()) return;
          const smsAction = student.isDemo ? 'demo-sms' : 'sms';
          const added = logReminderOnce({
            student,
            monthKey: stageInfo.monthKey,
            stageKey: stageInfo.stage,
            message: msg,
            actionType: smsAction,
            demoDate: ui.reminderDemoDate
          });
          if (added) {
            showToast(
              student.isDemo
                ? 'Message Sent (Demo — logged locally).'
                : `Message Sent! Text message recorded for +91 ${student.fatherMobile}.`,
              'success',
              4200
            );
          } else {
            showToast('Message Sent! (Already recorded in Reminder History for this stage.)', 'success', 3800);
          }
          // Show clear inline "Message Sent" confirmation banner before closing
          const sendBtn = footer.querySelector('#remSendBtn');
          sendBtn.innerHTML = `${ICONS.checkCircle} Message Sent ✓`;
          sendBtn.disabled = true;
          const existingBanner = body.querySelector('#remSentConfirmBanner');
          if (!existingBanner) {
            const banner = document.createElement('div');
            banner.id = 'remSentConfirmBanner';
            banner.className = 'alert alert-green mt-12 mb-0';
            banner.innerHTML = `${ICONS.checkCircle}<div><strong>Message Sent!</strong> Logged in Reminder History for ${escapeHtml(student.name)}${student.isDemo ? ' (Demo mode).' : ` (+91 ${escapeHtml(student.fatherMobile)}).`}</div>`;
            body.appendChild(banner);
          }
          updateReminderBadge();
          if (ui.route === 'reminders') renderReminders(document.getElementById('appContent'));
        });
      }
    });
  }

  /* ===================================================================
     6. DAILY ATTENDANCE MANAGEMENT PAGE
     =================================================================== */
  function getAttendDraftKey() {
    return `${ui.attendDate}|${ui.attendClass}|${ui.attendSession}`;
  }

  function loadAttendDraftIfNeeded() {
    const key = getAttendDraftKey();
    if (ui.attendDraftKey === key) return;
    ui.attendDraftKey = key;
    ui.attendDraft = {};

    const saved = state.attendance[ui.attendDate]?.[ui.attendClass]?.[ui.attendSession];
    const classStudents = state.students.filter((s) => s.class === ui.attendClass);
    classStudents.forEach((s) => {
      if (s.joiningDate <= ui.attendDate) {
        if (saved?.records && saved.records[s.id]) {
          ui.attendDraft[s.id] = saved.records[s.id];
        } else {
          ui.attendDraft[s.id] = 'present';
        }
      }
    });
  }

  function renderAttendance(container) {
    const todayISO = getTodayISO();
    if (ui.attendDate < CALENDAR_START_DATE) ui.attendDate = CALENDAR_START_DATE;

    loadAttendDraftIfNeeded();

    const dateISO = ui.attendDate;
    const cls = ui.attendClass;
    const session = ui.attendSession;
    const savedMorningEntry = state.attendance[dateISO]?.[cls]?.morning;
    const savedEveningEntry = state.attendance[dateISO]?.[cls]?.evening;
    const savedMorning = Boolean(savedMorningEntry?.records);
    const savedEvening = Boolean(savedEveningEntry?.records);
    const savedEntry = state.attendance[dateISO]?.[cls]?.[session];
    const isSundayDate = isSunday(dateISO);

    const countSessionMarks = (entry) => {
      if (!entry?.records) return '';
      const vals = Object.values(entry.records);
      const p = vals.filter((v) => v === 'present').length;
      const a = vals.filter((v) => v === 'absent').length;
      return `${p}P • ${a}A`;
    };

    const students = state.students
      .filter((s) => s.class === cls)
      .sort((a, b) => a.name.localeCompare(b.name));

    const eligible = students.filter((s) => s.joiningDate <= dateISO);
    const presentCount = eligible.filter((s) => ui.attendDraft[s.id] === 'present').length;
    const absentCount = eligible.filter((s) => ui.attendDraft[s.id] === 'absent').length;

    const attQuery = ui.attendSearch.trim().toLowerCase();
    const visibleStudents = attQuery
      ? students.filter((s) => s.name.toLowerCase().includes(attQuery))
      : students;

    // Recent saved sessions this month for selected class
    const monthPrefix = dateISO.slice(0, 7);
    const recentSessions = [];
    for (const [dIso, dayObj] of Object.entries(state.attendance)) {
      if (!dIso.startsWith(monthPrefix + '-')) continue;
      const clsObj = dayObj?.[cls];
      if (!clsObj) continue;
      ['morning', 'evening'].forEach((sess) => {
        if (clsObj[sess]?.records) {
          recentSessions.push({ dateISO: dIso, session: sess, summary: countSessionMarks(clsObj[sess]) });
        }
      });
    }
    recentSessions.sort((a, b) => b.dateISO.localeCompare(a.dateISO) || a.session.localeCompare(b.session));

    container.innerHTML = `
      <!-- Simple 3-Step Attendance Selector -->
      <div class="card mb-16">
        <div class="att-setup-card">
          <div class="att-step">
            <div class="att-step-head">
              <span class="att-step-num">1</span>
              <span class="att-step-title">Select Date</span>
            </div>
            <div class="att-date-row">
              <button type="button" class="btn btn-secondary btn-sm" id="attPrevDayBtn" ${dateISO <= CALENDAR_START_DATE ? 'disabled' : ''} aria-label="Previous day">‹ Prev</button>
              <input type="date" class="input" id="attDateInput" min="${CALENDAR_START_DATE}" value="${escapeHtml(dateISO)}" style="width:auto;" />
              <button type="button" class="btn btn-secondary btn-sm" id="attNextDayBtn" aria-label="Next day">Next ›</button>
              <button type="button" class="btn btn-soft-blue btn-sm" id="attTodayBtn" ${dateISO === todayISO ? 'disabled' : ''}>${todayISO === CALENDAR_START_DATE ? '01 Jan 2027' : 'Today'}</button>
              <span class="att-date-label">${escapeHtml(parseISODate(dateISO).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' }))}</span>
            </div>
          </div>

          <div class="att-step">
            <div class="att-step-head">
              <span class="att-step-num">2</span>
              <span class="att-step-title">Select Class</span>
            </div>
            <div class="att-class-pills">
              ${CLASSES.map((c) => {
      const cnt = state.students.filter((s) => s.class === c).length;
      return `<button type="button" class="att-class-pill ${cls === c ? 'active' : ''}" data-att-class="${c}">
                  Class ${c} <span class="cnt">${cnt}</span>
                </button>`;
    }).join('')}
            </div>
          </div>

          <div class="att-step">
            <div class="att-step-head">
              <span class="att-step-num">3</span>
              <span class="att-step-title">Select Session (Morning &amp; Evening are saved separately)</span>
            </div>
            <div class="att-session-grid">
              <button type="button" class="att-session-card morning ${session === 'morning' ? 'active' : ''}" data-att-session="morning">
                <div class="att-sess-left">
                  <span class="att-sess-icon morning">${ICONS.sun}</span>
                  <div>
                    <span class="att-sess-name">Morning Session</span>
                    <span class="att-sess-meta">${savedMorning ? `Saved (${countSessionMarks(savedMorningEntry)})` : 'Not saved yet'}</span>
                  </div>
                </div>
                <span class="badge ${savedMorning ? 'badge-green' : 'badge-amber'}">${savedMorning ? 'Saved ✓' : 'Pending'}</span>
              </button>

              <button type="button" class="att-session-card evening ${session === 'evening' ? 'active' : ''}" data-att-session="evening">
                <div class="att-sess-left">
                  <span class="att-sess-icon evening">${ICONS.moon}</span>
                  <div>
                    <span class="att-sess-name">Evening Session</span>
                    <span class="att-sess-meta">${savedEvening ? `Saved (${countSessionMarks(savedEveningEntry)})` : 'Not saved yet'}</span>
                  </div>
                </div>
                <span class="badge ${savedEvening ? 'badge-green' : 'badge-amber'}">${savedEvening ? 'Saved ✓' : 'Pending'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      ${isSundayDate ? `
        <div class="alert alert-blue">
          ${ICONS.info}
          <div><strong>Sunday:</strong> Sundays &amp; unrecorded sessions are never counted as absences. Only save if a special class was held today.</div>
        </div>
      ` : ''}

      <!-- Clear Live Counts -->
      <div class="att-summary-bar">
        <div class="att-kpi total">
          <strong>${eligible.length}</strong>
          <span>Students</span>
        </div>
        <div class="att-kpi present">
          <strong id="attPresentTop">${presentCount}</strong>
          <span>Present</span>
        </div>
        <div class="att-kpi absent">
          <strong id="attAbsentTop">${absentCount}</strong>
          <span>Absent</span>
        </div>
      </div>

      <!-- Student Attendance List -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">
              Class ${cls} • ${session === 'morning' ? '☀️ Morning' : '🌙 Evening'}
              <span class="badge ${savedEntry ? 'badge-green' : 'badge-amber'}">${savedEntry ? 'Saved — Editing' : 'Not Saved'}</span>
            </h2>
            <p class="card-subtitle">${savedEntry ? `Last saved: ${formatTimestamp(savedEntry.updatedAt)}` : 'Tap Present or Absent for each student, then click Save Attendance.'}</p>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-soft-green btn-sm" id="attMarkAllPresentBtn" ${eligible.length === 0 ? 'disabled' : ''}>${ICONS.checkCircle} All Present</button>
            <button type="button" class="btn btn-soft-red btn-sm" id="attMarkAllAbsentBtn" ${eligible.length === 0 ? 'disabled' : ''}>All Absent</button>
            ${eligible.length > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="attSaveTopBtn">${savedEntry ? 'Update Attendance' : 'Save Attendance'}</button>` : ''}
          </div>
        </div>

        ${students.length > 6 ? `
          <div class="card-body" style="padding:12px 18px;border-bottom:1px solid var(--slate-100);">
            <div class="search-wrap" style="max-width:340px;">
              ${ICONS.search}
              <input type="search" class="input" id="attSearchInput" placeholder="Find student in Class ${cls}..." value="${escapeHtml(ui.attendSearch)}" />
            </div>
          </div>
        ` : ''}

        <div class="att-student-list">
          ${students.length === 0
        ? `<div class="empty-state"><h3>No students in Class ${cls} yet</h3><p>Add students to Class ${cls} first to mark daily attendance.</p><button type="button" class="btn btn-primary btn-sm" id="attEmptyAddBtn">${ICONS.plus} Add Student</button></div>`
        : visibleStudents.length === 0
          ? `<div class="empty-state" style="padding:26px;"><h3>No matching student</h3><p class="mb-0">Try a different name in the search box.</p></div>`
          : visibleStudents
            .map((s) => {
              const eligibleFlag = s.joiningDate <= dateISO;
              const st = ui.attendDraft[s.id] || 'present';
              const rowClass = !eligibleFlag ? 'is-ineligible' : st === 'absent' ? 'is-absent' : 'is-present';
              return `
                      <div class="att-student-row ${rowClass}">
                        <div class="student-cell">
                          <div class="avatar-circle">${escapeHtml(getInitials(s.name))}</div>
                          <div>
                            <span class="student-name-main">${escapeHtml(s.name)}</span>
                            ${!eligibleFlag ? `<span class="student-id-sub">Joins on ${escapeHtml(formatDateDisplay(s.joiningDate))}</span>` : ''}
                          </div>
                        </div>
                        ${eligibleFlag
                  ? `<div class="att-pa-group">
                              <button type="button" class="att-pa-btn present ${st === 'present' ? 'active' : ''}" data-set-att="${escapeHtml(s.id)}" data-val="present">✓ Present</button>
                              <button type="button" class="att-pa-btn absent ${st === 'absent' ? 'active' : ''}" data-set-att="${escapeHtml(s.id)}" data-val="absent">✕ Absent</button>
                            </div>`
                  : '<span class="badge badge-slate">Joined Later</span>'}
                      </div>
                    `;
            })
            .join('')}
        </div>
      </div>

      ${eligible.length > 0 ? `
        <div class="attend-sticky-bar">
          <div class="attend-sticky-summary">
            <span class="pill-dot"><span class="dot green"></span> Present: <strong id="attPresentTotal">${presentCount}</strong></span>
            <span class="pill-dot"><span class="dot red"></span> Absent: <strong id="attAbsentTotal">${absentCount}</strong></span>
          </div>
          <button type="button" class="btn btn-primary" id="attSaveBtn">${savedEntry ? 'Update Attendance' : 'Save Attendance'}</button>
        </div>
      ` : ''}

      ${recentSessions.length > 0 ? `
        <div class="card mt-16">
          <div class="card-header">
            <div>
              <h2 class="card-title">Saved Sessions — Class ${cls} (${escapeHtml(formatMonthLabel(monthPrefix))})</h2>
              <p class="card-subtitle">Tap any session below to view or edit it</p>
            </div>
          </div>
          <div class="card-body">
            <div class="session-history-chips">
              ${recentSessions
          .slice(0, 20)
          .map(
            (rs) => `<button type="button" class="session-chip" data-jump-date="${rs.dateISO}" data-jump-sess="${rs.session}">
                    ${escapeHtml(formatDateDisplay(rs.dateISO))} • ${rs.session === 'morning' ? 'Morning' : 'Evening'} (${escapeHtml(rs.summary)})
                  </button>`
          )
          .join('')}
            </div>
          </div>
        </div>
      ` : ''}
    `;

    const doSaveAttendance = () => {
      if (ui.attendDate < CALENDAR_START_DATE) {
        showToast('Calendar starts from 01 Jan 2027.', 'warning');
        return;
      }
      const records = {};
      eligible.forEach((s) => {
        if (s.joiningDate <= ui.attendDate) {
          records[s.id] = ui.attendDraft[s.id] === 'absent' ? 'absent' : 'present';
        }
      });
      if (!state.attendance[ui.attendDate]) state.attendance[ui.attendDate] = {};
      if (!state.attendance[ui.attendDate][ui.attendClass]) state.attendance[ui.attendDate][ui.attendClass] = {};

      const isUpdate = Boolean(state.attendance[ui.attendDate][ui.attendClass][ui.attendSession]);
      state.attendance[ui.attendDate][ui.attendClass][ui.attendSession] = {
        records,
        updatedAt: new Date().toISOString()
      };
      saveState();
      showToast(
        `${isUpdate ? 'Updated' : 'Saved'} Class ${ui.attendClass} ${ui.attendSession} attendance (${formatDateDisplay(ui.attendDate)})!`,
        'success'
      );
      renderAttendance(container);
    };

    container.querySelector('#attDateInput').addEventListener('change', (e) => {
      const val = e.target.value;
      if (!DATE_ISO_REGEX.test(val)) return;
      if (val < CALENDAR_START_DATE) {
        showToast('Calendar starts from 01 Jan 2027.', 'warning');
        e.target.value = CALENDAR_START_DATE;
        setActiveDate(CALENDAR_START_DATE, { syncMonthViews: true, notify: true });
        renderCurrentRoute();
        return;
      }
      setActiveDate(val, { syncMonthViews: true, notify: true });
      renderCurrentRoute();
    });

    const shiftAttendDay = (delta) => {
      const d = parseISODate(ui.attendDate);
      d.setDate(d.getDate() + delta);
      const nextISO = formatDateISO(d);
      if (nextISO < CALENDAR_START_DATE) {
        showToast('Calendar starts from 01 Jan 2027.', 'warning');
        return;
      }
      setActiveDate(nextISO, { syncMonthViews: true, notify: true });
      renderCurrentRoute();
    };

    const prevDayBtn = container.querySelector('#attPrevDayBtn');
    if (prevDayBtn) prevDayBtn.addEventListener('click', () => shiftAttendDay(-1));
    const nextDayBtn = container.querySelector('#attNextDayBtn');
    if (nextDayBtn) nextDayBtn.addEventListener('click', () => shiftAttendDay(1));

    const todayBtn = container.querySelector('#attTodayBtn');
    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        ui.attendDate = getTodayISO();
        ui.attendDraftKey = '';
        renderAttendance(container);
      });
    }

    container.querySelectorAll('[data-att-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.attendClass = Number(btn.dataset.attClass);
        ui.attendSearch = '';
        ui.attendDraftKey = '';
        renderAttendance(container);
      });
    });

    container.querySelectorAll('[data-att-session]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.attendSession = btn.dataset.attSession;
        ui.attendDraftKey = '';
        renderAttendance(container);
      });
    });

    const attSearchEl = container.querySelector('#attSearchInput');
    if (attSearchEl) {
      attSearchEl.addEventListener('input', (e) => {
        ui.attendSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderAttendance(container);
        const next = container.querySelector('#attSearchInput');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }

    const emptyAddBtn = container.querySelector('#attEmptyAddBtn');
    if (emptyAddBtn) {
      emptyAddBtn.addEventListener('click', () => openStudentModal({ mode: 'add', defaultClass: cls }));
    }

    container.querySelector('#attMarkAllPresentBtn').addEventListener('click', () => {
      eligible.forEach((s) => { ui.attendDraft[s.id] = 'present'; });
      renderAttendance(container);
      showToast(`Marked all ${eligible.length} students Present. Click Save Attendance!`, 'info');
    });

    container.querySelector('#attMarkAllAbsentBtn').addEventListener('click', () => {
      eligible.forEach((s) => { ui.attendDraft[s.id] = 'absent'; });
      renderAttendance(container);
    });

    container.querySelectorAll('[data-set-att]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.setAtt;
        const val = btn.dataset.val;
        ui.attendDraft[sid] = val;
        const row = btn.closest('.att-student-row');
        row.className = `att-student-row ${val === 'absent' ? 'is-absent' : 'is-present'}`;
        row.querySelectorAll('.att-pa-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.val === val);
        });
        const pCount = eligible.filter((s) => ui.attendDraft[s.id] === 'present').length;
        const aCount = eligible.filter((s) => ui.attendDraft[s.id] === 'absent').length;
        ['#attPresentTotal', '#attPresentTop'].forEach((id) => {
          const el = container.querySelector(id);
          if (el) el.textContent = String(pCount);
        });
        ['#attAbsentTotal', '#attAbsentTop'].forEach((id) => {
          const el = container.querySelector(id);
          if (el) el.textContent = String(aCount);
        });
      });
    });

    ['#attSaveBtn', '#attSaveTopBtn'].forEach((sel) => {
      const btn = container.querySelector(sel);
      if (btn) btn.addEventListener('click', doSaveAttendance);
    });

    container.querySelectorAll('[data-jump-date]').forEach((chip) => {
      chip.addEventListener('click', () => {
        ui.attendDate = chip.dataset.jumpDate;
        ui.attendSession = chip.dataset.jumpSess;
        ui.attendDraftKey = '';
        renderAttendance(container);
      });
    });
  }

  /* ===================================================================
     7. FINE REPORTS PAGE
     =================================================================== */
  function renderFines(container) {
    const monthKey = ui.fineMonth;
    const overview = getMonthlyFinesOverview(monthKey, ui.fineClass);
    const allMonthOverview = getMonthlyFinesOverview(monthKey, 'all');
    const monthEndISO = getMonthEndISO(monthKey);
    const monthEnded = isMonthEnded(monthKey, getTodayISO());
    const pendingAutoCount = allMonthOverview.rows.filter(
      (r) => r.fineAmount > 0 && !getFineNoticeLog(r.student.id, monthKey)
    ).length;
    const fineMonthLogs = (state.fineNotificationLogs || [])
      .filter((l) => l.month === monthKey)
      .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
    const q = ui.fineSearch.trim().toLowerCase();

    let rows = overview.rows;
    if (q) {
      rows = rows.filter((r) => r.student.name.toLowerCase().includes(q) || r.student.id.toLowerCase().includes(q));
    }
    if (ui.fineFilter === 'with-fine') rows = rows.filter((r) => r.fineAmount > 0);
    else if (ui.fineFilter === 'zero') rows = rows.filter((r) => r.fineAmount === 0);

    rows.sort((a, b) => b.fineAmount - a.fineAmount || b.absent - a.absent || a.student.name.localeCompare(b.student.name));

    container.innerHTML = `
      <!-- Auto Month-End Fine Notification Card -->
      <div class="auto-fine-banner ${monthEnded && fineMonthLogs.length > 0 && pendingAutoCount === 0 ? 'active-sent' : ''}">
        <div class="auto-fine-info">
          <div class="auto-fine-title">
            <span>Auto Month-End Fine Notices</span>
            <span class="badge ${state.settings.autoSendFines ? 'badge-green' : 'badge-slate'}">${state.settings.autoSendFines ? 'Auto-Send ON' : 'Auto-Send OFF'}</span>
            <span class="badge ${monthEnded ? 'badge-green' : 'badge-blue'}">${monthEnded ? `Month Ended (${formatDateDisplay(monthEndISO)})` : `Triggers on ${formatDateDisplay(monthEndISO)}`}</span>
          </div>
          <div class="auto-fine-sub">
            ${monthEnded
        ? (pendingAutoCount === 0
          ? (fineMonthLogs.length > 0 ? `All ${fineMonthLogs.length} fine notice(s) for ${escapeHtml(formatMonthLabel(monthKey))} have been sent/logged automatically.` : `Month ended — no students exceeded ${state.settings.allowedAbsences} absences.`)
          : `${pendingAutoCount} fine notice(s) ready to auto-send for ${escapeHtml(formatMonthLabel(monthKey))}.`)
        : `When the active date reaches ${formatDateDisplay(monthEndISO)} (or moves to next month), all pending fines are automatically sent and logged. (Browser-local prototype — no external SMS gateway.)`}
          </div>
        </div>
        <div class="auto-fine-actions">
          <label class="switch-label">
            <input type="checkbox" id="fineAutoToggleChk" ${state.settings.autoSendFines ? 'checked' : ''} />
            <span>Auto-Send</span>
          </label>
          ${!monthEnded ? `<button type="button" class="btn btn-soft-blue btn-sm" id="simulateMonthEndBtn">Jump to ${escapeHtml(formatDateDisplay(monthEndISO))}</button>` : ''}
          <button type="button" class="btn btn-success btn-sm" id="sendPendingFinesNowBtn" ${pendingAutoCount === 0 ? 'disabled' : ''}>
            ${ICONS.send} Auto-Send Pending (${pendingAutoCount})
          </button>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <input type="month" class="input" id="fineMonthInput" min="${CALENDAR_START_MONTH}" value="${escapeHtml(monthKey)}" style="width:auto;" />
          <select class="select" id="fineClassSelect" style="width:auto;">
            <option value="all" ${ui.fineClass === 'all' ? 'selected' : ''}>All Classes (6–10)</option>
            ${CLASSES.map((c) => `<option value="${c}" ${String(ui.fineClass) === String(c) ? 'selected' : ''}>Class ${c}</option>`).join('')}
          </select>
          <select class="select" id="fineFilterSelect" style="width:auto;">
            <option value="all" ${ui.fineFilter === 'all' ? 'selected' : ''}>All Students</option>
            <option value="with-fine" ${ui.fineFilter === 'with-fine' ? 'selected' : ''}>With Fine Only</option>
            <option value="zero" ${ui.fineFilter === 'zero' ? 'selected' : ''}>No Fine (₹0)</option>
          </select>
        </div>
        <div class="toolbar-group">
          <div class="search-wrap" style="max-width:240px;">
            ${ICONS.search}
            <input type="search" class="input" id="fineSearchInput" placeholder="Search student..." value="${escapeHtml(ui.fineSearch)}" />
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="finePrintBtn">${ICONS.printer} Print</button>
        </div>
      </div>

      <div class="alert alert-blue">
        ${ICONS.info}
        <div>
          <strong>Fine Formula:</strong> <code>Total Fine = Max(0, Absent Sessions − ${state.settings.allowedAbsences}) × ${formatCurrency(state.settings.finePerSession)}</code>
          — Only explicitly recorded absences count. You can configure these limits in <strong>Settings</strong>.
        </div>
      </div>

      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-label">Recorded Class Sessions</div>
          <div class="mini-stat-value blue">${overview.recordedClassSessions}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Average Attendance</div>
          <div class="mini-stat-value green">${overview.avgAttendancePct !== null ? `${overview.avgAttendancePct}%` : '—'}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Students With Fine</div>
          <div class="mini-stat-value red">${overview.studentsWithFine}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Total Monthly Fines</div>
          <div class="mini-stat-value amber">${formatCurrency(overview.totalFines)}</div>
        </div>
      </div>

      <div class="card mb-16">
        <div class="card-header">
          <div>
            <h2 class="card-title">Attendance &amp; Fine Report — ${escapeHtml(formatMonthLabel(monthKey))}</h2>
            <p class="card-subtitle">Showing ${rows.length} student${rows.length === 1 ? '' : 's'} sorted by fine amount</p>
          </div>
        </div>
        <div class="table-wrap">
          ${rows.length === 0
        ? `<div class="empty-state"><h3>No matching records</h3><p class="mb-0">Try changing the month, class, or filter.</p></div>`
        : `<table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th class="align-center">Recorded</th>
                    <th class="align-center">Present</th>
                    <th class="align-center">Absent</th>
                    <th class="align-center">Attendance %</th>
                    <th class="align-center">Allowed</th>
                    <th class="align-center">Chargeable</th>
                    <th class="align-right">Total Fine</th>
                    <th class="align-center">Notice Status</th>
                    <th class="align-right">Notice</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows
          .map((r) => {
            const noticeLog = getFineNoticeLog(r.student.id, monthKey);
            const statusBadge =
              r.fineAmount <= 0
                ? '<span class="badge badge-slate">No Fine</span>'
                : noticeLog
                  ? `<span class="badge badge-green">${noticeLog.trigger === 'auto' ? 'Auto-Sent ✓' : 'Sent ✓'}</span>`
                  : monthEnded
                    ? '<span class="badge badge-amber">Ready</span>'
                    : '<span class="badge badge-blue">Month-End</span>';
            return `
                      <tr>
                        <td>
                          <span class="student-name-main">${escapeHtml(r.student.name)}</span>
                          <span class="student-id-sub">Class ${r.student.class}</span>
                        </td>
                        <td class="align-center tabular">${r.totalRecorded}</td>
                        <td class="align-center tabular fw-600 text-green">${r.present}</td>
                        <td class="align-center tabular fw-600 ${r.absent > r.allowed ? 'text-red' : ''}">${r.absent}</td>
                        <td class="align-center tabular">
                          ${r.attendancePct !== null
                ? `<span class="badge ${r.attendancePct >= 75 ? 'badge-green' : r.attendancePct >= 50 ? 'badge-amber' : 'badge-red'}">${r.attendancePct}%</span>`
                : '—'}
                        </td>
                        <td class="align-center tabular text-muted">${r.allowed}</td>
                        <td class="align-center tabular fw-600 ${r.chargeableAbsences > 0 ? 'text-red' : 'text-muted'}">${r.chargeableAbsences}</td>
                        <td class="align-right tabular fw-700 ${r.fineAmount > 0 ? 'text-red' : 'text-green'}">${formatCurrency(r.fineAmount)}</td>
                        <td class="align-center">${statusBadge}</td>
                        <td class="align-right">
                          <button type="button" class="btn btn-sm ${r.fineAmount > 0 ? 'btn-soft-amber' : 'btn-secondary'}" data-fine-msg="${escapeHtml(r.student.id)}">
                            ${ICONS.message} Notify
                          </button>
                        </td>
                      </tr>
                    `;
          })
          .join('')}
                </tbody>
              </table>`}
        </div>
      </div>

      <!-- Month-End Fine Notice History -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Fine Notice History — ${escapeHtml(formatMonthLabel(monthKey))} <span class="badge badge-slate">${fineMonthLogs.length}</span></h2>
            <p class="card-subtitle">Tracks all auto-sent and manually sent fine messages${fineMonthLogs.length > 60 ? ` • Showing latest 60 of ${fineMonthLogs.length}` : ''}</p>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-soft-red btn-sm" id="clearMonthFineHistBtn" ${fineMonthLogs.length === 0 ? 'disabled' : ''}>
              ${ICONS.trash} Clear ${escapeHtml(formatMonthLabel(monthKey).split(' ')[0])} History
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="clearAllFineHistBtn" ${(state.fineNotificationLogs || []).length === 0 ? 'disabled' : ''}>
              Clear All (${(state.fineNotificationLogs || []).length})
            </button>
          </div>
        </div>
        <div class="table-wrap">
          ${fineMonthLogs.length === 0
        ? `<div class="empty-state" style="padding:26px;"><h3>No fine notices sent for ${escapeHtml(formatMonthLabel(monthKey))}</h3><p class="mb-0">Notices will appear here automatically at month-end or when you click <strong>Notify → Send Message</strong>.</p></div>`
        : `<table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Class</th>
                    <th class="align-center">Absent / Chargeable</th>
                    <th class="align-right">Fine</th>
                    <th>Mode</th>
                    <th>Sent Date</th>
                    <th class="align-right">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  ${fineMonthLogs
          .slice(0, 60)
          .map(
            (log) => `
                      <tr>
                        <td><span class="student-name-main">${escapeHtml(log.studentName)}</span></td>
                        <td><span class="badge badge-blue">Class ${escapeHtml(log.class)}</span></td>
                        <td class="align-center tabular">${log.absent} / ${log.chargeableAbsences}</td>
                        <td class="align-right tabular fw-700 text-red">${formatCurrency(log.fineAmount)}</td>
                        <td><span class="badge ${log.trigger === 'auto' ? 'badge-green' : 'badge-blue'}">${log.trigger === 'auto' ? 'Auto Month-End' : 'Manual Send'}</span></td>
                        <td class="tabular text-muted">${escapeHtml(formatDateDisplay(log.sentDate))}</td>
                        <td class="align-right">
                          <button type="button" class="icon-btn danger" title="Delete this fine notice log" data-delete-fine-log="${escapeHtml(log.id)}">${ICONS.trash}</button>
                        </td>
                      </tr>
                    `
          )
          .join('')}
                </tbody>
              </table>`}
        </div>
      </div>
    `;

    container.querySelector('#fineAutoToggleChk').addEventListener('change', (e) => {
      state.settings.autoSendFines = e.target.checked;
      saveState();
      if (state.settings.autoSendFines) {
        const sent = runAutoMonthEndFineCheck({ silent: true });
        showToast(
          sent > 0
            ? `Auto Month-End enabled! Sent ${sent} pending fine notice(s).`
            : 'Auto Month-End fine notices enabled.',
          'success'
        );
      } else {
        showToast('Auto Month-End fine notices paused.', 'info');
      }
      renderFines(container);
    });

    const simBtn = container.querySelector('#simulateMonthEndBtn');
    if (simBtn) {
      simBtn.addEventListener('click', () => {
        setActiveDate(monthEndISO, { syncMonthViews: true, notify: true });
        renderCurrentRoute();
      });
    }

    container.querySelector('#sendPendingFinesNowBtn').addEventListener('click', () => {
      const sent = dispatchMonthEndFines(monthKey, { trigger: 'auto', sentDate: getTodayISO() });
      if (sent > 0) {
        showToast(`Message Sent! Auto-sent ${sent} fine notice(s) for ${formatMonthLabel(monthKey)}.`, 'success', 4200);
      } else {
        showToast('No new pending fine notices to send for this month.', 'info');
      }
      renderFines(container);
    });

    container.querySelector('#fineMonthInput').addEventListener('change', (e) => {
      if (MONTH_KEY_REGEX.test(e.target.value)) {
        if (e.target.value < CALENDAR_START_MONTH) {
          showToast('Calendar starts from January 2027.', 'warning');
          e.target.value = CALENDAR_START_MONTH;
          ui.fineMonth = CALENDAR_START_MONTH;
        } else {
          ui.fineMonth = e.target.value;
        }
        renderFines(container);
      }
    });
    container.querySelector('#fineClassSelect').addEventListener('change', (e) => {
      ui.fineClass = e.target.value;
      renderFines(container);
    });
    container.querySelector('#fineFilterSelect').addEventListener('change', (e) => {
      ui.fineFilter = e.target.value;
      renderFines(container);
    });
    container.querySelector('#fineSearchInput').addEventListener('input', (e) => {
      ui.fineSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderFines(container);
      const next = container.querySelector('#fineSearchInput');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
    container.querySelector('#finePrintBtn').addEventListener('click', () => window.print());
    container.querySelectorAll('[data-fine-msg]').forEach((btn) => {
      btn.addEventListener('click', () => openFineMessageModal(btn.dataset.fineMsg, monthKey));
    });

    const clearMonthFineBtn = container.querySelector('#clearMonthFineHistBtn');
    if (clearMonthFineBtn) {
      clearMonthFineBtn.addEventListener('click', () => {
        if (fineMonthLogs.length === 0) return;
        confirmAction({
          title: `Clear ${formatMonthLabel(monthKey)} Fine History?`,
          message: `Delete all ${fineMonthLogs.length} fine notice log(s) for ${formatMonthLabel(monthKey)}? Attendance & fine amounts stay untouched.`,
          confirmLabel: 'Clear Month History',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.fineNotificationLogs = (state.fineNotificationLogs || []).filter((l) => l.month !== monthKey);
            saveState();
            showToast(`Cleared fine notice history for ${formatMonthLabel(monthKey)}.`, 'success');
            renderFines(container);
          }
        });
      });
    }

    const clearAllFineBtn = container.querySelector('#clearAllFineHistBtn');
    if (clearAllFineBtn) {
      clearAllFineBtn.addEventListener('click', () => {
        const total = (state.fineNotificationLogs || []).length;
        if (total === 0) return;
        confirmAction({
          title: 'Clear ALL Fine Notice History?',
          message: `Delete all ${total} fine notice log(s) across all months? Student, fee, and attendance records will stay safe.`,
          confirmLabel: 'Clear All History',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.fineNotificationLogs = [];
            saveState();
            showToast(`Cleared all ${total} fine notice history log(s).`, 'success');
            renderFines(container);
          }
        });
      });
    }

    container.querySelectorAll('[data-delete-fine-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const logId = btn.dataset.deleteFineLog;
        const entry = (state.fineNotificationLogs || []).find((l) => l.id === logId);
        if (!entry) return;
        confirmAction({
          title: 'Delete Fine Notice Log?',
          message: `Remove the fine notice history entry for ${entry.studentName} (${formatMonthLabel(entry.month)})?`,
          confirmLabel: 'Delete Entry',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            state.fineNotificationLogs = state.fineNotificationLogs.filter((l) => l.id !== logId);
            saveState();
            showToast(`Deleted fine notice log for ${entry.studentName}.`, 'success');
            renderFines(container);
          }
        });
      });
    });
  }

  function openFineMessageModal(studentId, monthKey) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    const stats = computeStudentFine(student, monthKey);
    const msg = buildFineMessage(student, monthKey, stats);

    openModal({
      title: `Attendance & Fine Notice — ${student.name}`,
      subtitle: `Class ${student.class} • ${formatMonthLabel(monthKey)}`,
      bodyHtml: `
        ${student.isDemo ? `
          <div class="alert alert-amber">
            ${ICONS.shield}
            <div><strong>Demo Student:</strong> External SMS sending is disabled for synthetic demo phone numbers.</div>
          </div>
        ` : ''}
        <div class="message-preview-box ${stats.fineAmount > 0 ? 'warning' : ''}">${escapeHtml(msg)}</div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="fmCloseBtn">Close</button>
        <button type="button" class="btn btn-soft-blue" id="fmCopyBtn">${ICONS.copy} Copy Message</button>
        <button type="button" class="btn btn-success" id="fmSendBtn">${ICONS.send} Send Message</button>
      `,
      onOpen: (body, footer) => {
        footer.querySelector('#fmCloseBtn').addEventListener('click', closeModal);
        footer.querySelector('#fmCopyBtn').addEventListener('click', async () => {
          const ok = await copyToClipboard(msg);
          showToast(ok ? 'Attendance & fine message copied!' : 'Could not copy message.', ok ? 'success' : 'error');
        });
        footer.querySelector('#fmSendBtn').addEventListener('click', () => {
          if (!Array.isArray(state.fineNotificationLogs)) state.fineNotificationLogs = [];
          if (!getFineNoticeLog(student.id, monthKey)) {
            state.fineNotificationLogs.push({
              id: `FINE-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
              studentId: student.id,
              studentName: student.name,
              class: student.class,
              month: monthKey,
              absent: stats.absent,
              allowed: stats.allowed,
              chargeableAbsences: stats.chargeableAbsences,
              fineAmount: stats.fineAmount,
              message: msg,
              trigger: 'manual',
              sentDate: getTodayISO(),
              timestamp: new Date().toISOString(),
              isDemo: Boolean(student.isDemo)
            });
            saveState();
          }
          const sendBtn = footer.querySelector('#fmSendBtn');
          sendBtn.innerHTML = `${ICONS.checkCircle} Message Sent ✓`;
          sendBtn.disabled = true;
          if (!body.querySelector('#fmSentConfirmBanner')) {
            const banner = document.createElement('div');
            banner.id = 'fmSentConfirmBanner';
            banner.className = 'alert alert-green mt-12 mb-0';
            banner.innerHTML = `${ICONS.checkCircle}<div><strong>Message Sent!</strong> ${student.isDemo ? 'Logged locally (Demo mode).' : `Recorded for +91 ${escapeHtml(student.fatherMobile)}.`}</div>`;
            body.appendChild(banner);
          }
          showToast(
            student.isDemo
              ? 'Message Sent (Demo — logged locally).'
              : `Message Sent! Text notice recorded for +91 ${student.fatherMobile}.`,
            'success'
          );
          if (ui.route === 'fines') renderFines(document.getElementById('appContent'));
        });
      }
    });
  }

  /* ===================================================================
     8. SETTINGS, JSON BACKUP/RESTORE & DEMO CONTROLS
     =================================================================== */
  function countStorageMetrics() {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const kb = (new Blob([raw]).size / 1024).toFixed(1);
    let feeCount = 0;
    Object.values(state.fees).forEach((m) => { if (m) feeCount += Object.keys(m).length; });
    let attendSessions = 0;
    Object.values(state.attendance).forEach((d) => {
      if (!d) return;
      Object.values(d).forEach((c) => {
        if (c?.morning?.records) attendSessions++;
        if (c?.evening?.records) attendSessions++;
      });
    });
    const demoStudents = state.students.filter((s) => s.isDemo).length;
    return { kb, feeCount, attendSessions, demoStudents };
  }

  function validateBackupPayload(data) {
    const errors = [];
    if (!data || typeof data !== 'object') return ['Backup file must be a JSON object.'];
    if (!Array.isArray(data.students)) errors.push('Missing or invalid "students" array.');
    if (!data.fees || typeof data.fees !== 'object' || Array.isArray(data.fees)) errors.push('Missing or invalid "fees" object.');
    if (!data.attendance || typeof data.attendance !== 'object' || Array.isArray(data.attendance)) errors.push('Missing or invalid "attendance" object.');
    if (!Array.isArray(data.reminderLogs)) errors.push('Missing or invalid "reminderLogs" array.');
    if (!data.settings || typeof data.settings !== 'object') errors.push('Missing or invalid "settings" object.');

    if (errors.length > 0) return errors;

    const seenIds = new Set();
    data.students.forEach((s, idx) => {
      if (!s || typeof s !== 'object') {
        errors.push(`Student at index ${idx} is invalid.`);
        return;
      }
      if (!s.id || typeof s.id !== 'string') errors.push(`Student #${idx + 1} is missing an ID.`);
      else if (seenIds.has(s.id)) errors.push(`Duplicate student ID found: ${s.id}`);
      else seenIds.add(s.id);

      if (!CLASSES.includes(Number(s.class))) errors.push(`Student ${s.id || idx + 1} has invalid class (${s.class}).`);
      if (!s.name || !NAME_REGEX.test(sanitizeText(s.name))) errors.push(`Student ${s.id || idx + 1} has invalid name.`);
      if (s.fatherName && !NAME_REGEX.test(sanitizeText(s.fatherName))) errors.push(`Student ${s.id || idx + 1} has invalid father name.`);
      if (s.motherName && !NAME_REGEX.test(sanitizeText(s.motherName))) errors.push(`Student ${s.id || idx + 1} has invalid mother name.`);
      if (!MOBILE_REGEX.test(String(s.fatherMobile || ''))) errors.push(`Student ${s.id || idx + 1} has invalid father mobile.`);
      if (s.motherMobile && !MOBILE_REGEX.test(String(s.motherMobile))) errors.push(`Student ${s.id || idx + 1} has invalid mother mobile.`);
      if (!Number.isFinite(Number(s.monthlyFee)) || Number(s.monthlyFee) <= 0) errors.push(`Student ${s.id || idx + 1} has invalid monthly fee.`);
      if (!DATE_ISO_REGEX.test(String(s.joiningDate || ''))) errors.push(`Student ${s.id || idx + 1} has invalid joining date.`);
    });

    const allowedAbs = Number(data.settings.allowedAbsences);
    const fineAmt = Number(data.settings.finePerSession);
    if (!Number.isFinite(allowedAbs) || allowedAbs < 0) errors.push('settings.allowedAbsences must be 0 or greater.');
    if (!Number.isFinite(fineAmt) || fineAmt < 0) errors.push('settings.finePerSession must be 0 or greater.');

    return errors.slice(0, 10);
  }

  function renderSettings(container) {
    const metrics = countStorageMetrics();
    const exampleFine = Math.max(0, 10 - state.settings.allowedAbsences) * state.settings.finePerSession;

    container.innerHTML = `
      <div class="settings-grid">
        <!-- Centre Profile -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Tuition Centre Profile</h2>
              <p class="card-subtitle">Displayed on dashboard &amp; parent reminder messages</p>
            </div>
          </div>
          <div class="card-body">
            <div class="form-group mb-12">
              <label class="form-label" for="setCentreName">Centre Name</label>
              <input type="text" class="input" id="setCentreName" maxlength="80" value="${escapeHtml(state.settings.centreName)}" />
            </div>
            <div class="form-group mb-16">
              <label class="form-label" for="setTeacherName">Teacher Name</label>
              <input type="text" class="input" id="setTeacherName" maxlength="80" value="${escapeHtml(state.settings.teacherName)}" />
            </div>
            <button type="button" class="btn btn-primary" id="saveProfileBtn">Save Profile</button>
          </div>
        </div>

        <!-- Fine Rules -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Attendance Fine Rules</h2>
              <p class="card-subtitle">Changes recalculate Fine Reports &amp; Dashboard instantly</p>
            </div>
          </div>
          <div class="card-body">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="setAllowedAbs">Allowed Absences / Month</label>
                <input type="number" class="input tabular" id="setAllowedAbs" min="0" step="1" value="${escapeHtml(state.settings.allowedAbsences)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="setFinePerSession">Fine Per Extra Absence (₹)</label>
                <input type="number" class="input tabular" id="setFinePerSession" min="0" step="1" value="${escapeHtml(state.settings.finePerSession)}" />
              </div>
            </div>
            <div class="formula-preview" id="liveFormulaPreview">
              Example: <strong>10 absent sessions</strong> − ${state.settings.allowedAbsences} allowed = <strong>${Math.max(0, 10 - state.settings.allowedAbsences)} chargeable</strong> × ${formatCurrency(state.settings.finePerSession)} = <strong>${formatCurrency(exampleFine)}</strong>
            </div>
            <label style="display:flex;align-items:center;gap:8px;margin:12px 0 14px;font-size:0.86rem;font-weight:600;color:var(--slate-800);cursor:pointer;">
              <input type="checkbox" id="setAutoSendFines" ${state.settings.autoSendFines ? 'checked' : ''} style="width:16px;height:16px;accent-color:#4f46e5;" />
              <span>Automatically send &amp; log fine notices when a month ends</span>
            </label>
            <button type="button" class="btn btn-primary" id="saveFineRulesBtn">Save Fine Rules</button>
          </div>
        </div>

        <!-- Backup & Restore -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Backup &amp; Restore (JSON)</h2>
              <p class="card-subtitle">Export all records safely or restore from a validated JSON backup</p>
            </div>
          </div>
          <div class="card-body">
            <p class="text-muted mt-0 mb-16" style="font-size:0.86rem;">
              Since TuitionTrack is a browser-local prototype, exporting a JSON backup lets you preserve data across browsers or share it on another device.
            </p>
            <div class="gap-8">
              <button type="button" class="btn btn-primary" id="exportBackupBtn">${ICONS.download} Export JSON Backup</button>
              <label class="btn btn-secondary" for="importBackupInput" style="cursor:pointer;">
                ${ICONS.upload} Import JSON Backup
              </label>
              <input type="file" id="importBackupInput" accept="application/json,.json" hidden />
            </div>
            <div id="importErrorBox" class="alert alert-red mt-16 mb-0" hidden>
              ${ICONS.alertTriangle}
              <div id="importErrorText"></div>
            </div>
          </div>
        </div>

        <!-- Local Storage & Demo Data -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Browser Storage &amp; Demo Data</h2>
              <p class="card-subtitle">Manage fictional demo records or reset browser storage</p>
            </div>
          </div>
          <div class="card-body">
            <div class="storage-stats">
              <div class="storage-tile"><strong>${state.students.length}</strong><span>Total Students (${metrics.demoStudents} demo)</span></div>
              <div class="storage-tile"><strong>${metrics.feeCount}</strong><span>Fee Records Stored</span></div>
              <div class="storage-tile"><strong>${metrics.attendSessions}</strong><span>Attendance Sessions</span></div>
              <div class="storage-tile"><strong>${metrics.kb} KB</strong><span>localStorage Used</span></div>
            </div>
            <div class="gap-8">
              <button type="button" class="btn btn-soft-red btn-sm" id="clearDemoBtn" ${metrics.demoStudents === 0 ? 'disabled' : ''}>${ICONS.trash} Clear Demo Data (${metrics.demoStudents})</button>
              <button type="button" class="btn btn-soft-blue btn-sm" id="loadDemoBtn">Load Sample Demo Data (Optional)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="resetAllBtn">Reset All Data</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Profile save
    container.querySelector('#saveProfileBtn').addEventListener('click', () => {
      const cName = sanitizeText(container.querySelector('#setCentreName').value);
      const tName = sanitizeText(container.querySelector('#setTeacherName').value);
      if (!cName || !tName) {
        showToast('Centre name and teacher name cannot be empty.', 'error');
        return;
      }
      state.settings.centreName = cName;
      state.settings.teacherName = tName;
      saveState();
      showToast('Centre profile updated.', 'success');
    });

    // Live fine preview
    const absInput = container.querySelector('#setAllowedAbs');
    const fineInput = container.querySelector('#setFinePerSession');
    const previewEl = container.querySelector('#liveFormulaPreview');
    const updatePreview = () => {
      const a = Math.max(0, Math.floor(Number(absInput.value) || 0));
      const f = Math.max(0, Number(fineInput.value) || 0);
      const chg = Math.max(0, 10 - a);
      previewEl.innerHTML = `Example: <strong>10 absent sessions</strong> − ${a} allowed = <strong>${chg} chargeable</strong> × ${formatCurrency(f)} = <strong>${formatCurrency(chg * f)}</strong>`;
    };
    absInput.addEventListener('input', updatePreview);
    fineInput.addEventListener('input', updatePreview);

    container.querySelector('#saveFineRulesBtn').addEventListener('click', () => {
      const a = Number(absInput.value);
      const f = Number(fineInput.value);
      if (!Number.isFinite(a) || a < 0 || !Number.isFinite(f) || f < 0) {
        showToast('Allowed absences and fine amount must be 0 or greater.', 'error');
        return;
      }
      state.settings.allowedAbsences = Math.floor(a);
      state.settings.finePerSession = Math.round(f * 100) / 100;
      state.settings.autoSendFines = Boolean(container.querySelector('#setAutoSendFines')?.checked);
      saveState();
      showToast(`Fine rules saved: ${state.settings.allowedAbsences} allowed, ${formatCurrency(state.settings.finePerSession)}/session (Auto-send ${state.settings.autoSendFines ? 'ON' : 'OFF'}).`, 'success');
    });

    // Export JSON Backup
    container.querySelector('#exportBackupBtn').addEventListener('click', () => {
      const payload = {
        app: 'TuitionTrack',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        nextStudentSeq: state.nextStudentSeq,
        settings: state.settings,
        students: state.students,
        fees: state.fees,
        attendance: state.attendance,
        reminderLogs: state.reminderLogs,
        fineNotificationLogs: state.fineNotificationLogs || []
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tuitiontrack-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('JSON backup exported successfully!', 'success');
    });

    // Import JSON Backup with strict validation
    container.querySelector('#importBackupInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      const errBox = container.querySelector('#importErrorBox');
      const errText = container.querySelector('#importErrorText');
      errBox.hidden = true;

      const reader = new FileReader();
      reader.onload = () => {
        let parsed;
        try {
          parsed = JSON.parse(String(reader.result || ''));
        } catch (parseErr) {
          errText.innerHTML = '<strong>Invalid JSON file:</strong> Could not parse file contents.';
          errBox.hidden = false;
          showToast('Backup restore failed: invalid JSON syntax.', 'error');
          return;
        }
        const validationErrors = validateBackupPayload(parsed);
        if (validationErrors.length > 0) {
          errText.innerHTML = `<strong>Backup validation failed:</strong><ul style="margin:6px 0 0 18px;padding:0;">${validationErrors.map((er) => `<li>${escapeHtml(er)}</li>`).join('')}</ul>`;
          errBox.hidden = false;
          showToast('Backup file failed validation. Existing data was not changed.', 'error');
          return;
        }

        confirmAction({
          title: 'Restore From JSON Backup?',
          message: `Backup validated successfully! It contains ${parsed.students.length} students, ${Object.keys(parsed.fees).length} fee month(s), ${Object.keys(parsed.attendance).length} attendance date(s), and ${parsed.reminderLogs.length} reminder log(s). Restoring will replace your current browser data.`,
          confirmLabel: 'Restore Backup',
          confirmClass: 'btn-primary',
          onConfirm: () => {
            state = {
              app: 'TuitionTrack',
              schemaVersion: SCHEMA_VERSION,
              nextStudentSeq: Math.max(1, Number(parsed.nextStudentSeq) || parsed.students.length + 1),
              settings: {
                centreName: sanitizeText(parsed.settings.centreName || 'Sri Sai Tuition Center'),
                teacherName: sanitizeText(parsed.settings.teacherName || 'Teacher'),
                allowedAbsences: Math.max(0, Math.floor(Number(parsed.settings.allowedAbsences) || 0)),
                finePerSession: Math.max(0, Number(parsed.settings.finePerSession) || 0)
              },
              students: parsed.students.map((s) => ({
                id: String(s.id),
                name: sanitizeText(s.name),
                class: Number(s.class),
                fatherName: sanitizeText(s.fatherName || ''),
                motherName: sanitizeText(s.motherName || ''),
                fatherMobile: String(s.fatherMobile),
                motherMobile: String(s.motherMobile || ''),
                monthlyFee: Number(s.monthlyFee),
                joiningDate: String(s.joiningDate),
                isDemo: Boolean(s.isDemo),
                createdAt: s.createdAt || new Date().toISOString()
              })),
              fees: parsed.fees,
              attendance: parsed.attendance,
              reminderLogs: parsed.reminderLogs,
              fineNotificationLogs: Array.isArray(parsed.fineNotificationLogs) ? parsed.fineNotificationLogs : []
            };
            ui.attendDraftKey = '';
            saveState();
            showToast(`Restored ${state.students.length} students from backup!`, 'success');
            renderCurrentRoute();
          }
        });
      };
      reader.readAsText(file);
    });

    // Clear Demo Data only (preserves real students!)
    container.querySelector('#clearDemoBtn').addEventListener('click', () => {
      const demoIds = new Set(state.students.filter((s) => s.isDemo).map((s) => s.id));
      if (demoIds.size === 0) return;
      const realCount = state.students.length - demoIds.size;
      confirmAction({
        title: 'Clear Demo Data?',
        message: `Remove ${demoIds.size} fictional demo students and their demo fee/attendance/reminder records? ${realCount > 0 ? `Your ${realCount} real student record(s) will be kept safely.` : 'You will start with an empty student list.'}`,
        confirmLabel: 'Clear Demo Data',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          state.students = state.students.filter((s) => !s.isDemo);
          Object.values(state.fees).forEach((m) => {
            if (!m) return;
            demoIds.forEach((id) => delete m[id]);
          });
          Object.values(state.attendance).forEach((dayObj) => {
            if (!dayObj) return;
            Object.values(dayObj).forEach((clsObj) => {
              if (!clsObj) return;
              Object.values(clsObj).forEach((sessObj) => {
                if (!sessObj?.records) return;
                demoIds.forEach((id) => delete sessObj.records[id]);
              });
            });
          });
          state.reminderLogs = state.reminderLogs.filter((l) => !l.isDemo && !demoIds.has(l.studentId));
          state.fineNotificationLogs = (state.fineNotificationLogs || []).filter((l) => !l.isDemo && !demoIds.has(l.studentId));
          ui.attendDraftKey = '';
          saveState();
          showToast(`Cleared ${demoIds.size} demo students.`, 'success');
          renderCurrentRoute();
        }
      });
    });

    // Load Optional Sample Demo Data
    container.querySelector('#loadDemoBtn').addEventListener('click', () => {
      confirmAction({
        title: 'Load Optional Sample Demo Data?',
        message: 'This will replace all current records in this browser with 150 fictional sample students across Classes 6–10 for testing. Export a backup first if you already entered real students.',
        confirmLabel: 'Load Sample Data',
        confirmClass: 'btn-primary',
        onConfirm: () => {
          state = buildDemoData();
          ui.attendDraftKey = '';
          saveState();
          showToast('Loaded 150 fictional sample students across Classes 6–10.', 'success');
          renderCurrentRoute();
        }
      });
    });

    // Reset All Data
    container.querySelector('#resetAllBtn').addEventListener('click', () => {
      confirmAction({
        title: 'Reset ALL Data?',
        message: 'This permanently deletes every student, fee, attendance, and reminder record stored in this browser. Export a JSON backup first if you want to save anything.',
        confirmLabel: 'Delete Everything',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          state = getDefaultEmptyState();
          ui.attendDraftKey = '';
          saveState();
          showToast('All browser data cleared.', 'info');
          renderCurrentRoute();
        }
      });
    });
  }

  /* ===================================================================
     Bootstrap & Event Wiring
     =================================================================== */
  function init() {
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });

    document.getElementById('topbarAddStudentBtn').addEventListener('click', () => {
      openStudentModal({
        mode: 'add',
        defaultClass: ui.route === 'class-detail' ? ui.selectedClass : 6
      });
    });

    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.getElementById('modalBackdrop').hidden) {
        closeModal();
      }
    });

    const topbarDateInput = document.getElementById('topbarDateInput');
    if (topbarDateInput) {
      topbarDateInput.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!DATE_ISO_REGEX.test(val)) return;
        if (val < CALENDAR_START_DATE) {
          showToast('Calendar starts from 01 Jan 2027.', 'warning');
          e.target.value = CALENDAR_START_DATE;
          setActiveDate(CALENDAR_START_DATE, { syncMonthViews: true, notify: true });
          renderCurrentRoute();
          return;
        }
        setActiveDate(val, { syncMonthViews: true, notify: true });
        renderCurrentRoute();
      });
    }

    runAutoMonthEndFineCheck({ silent: false });
    navigate('dashboard');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

