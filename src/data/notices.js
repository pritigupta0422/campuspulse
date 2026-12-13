export const INITIAL_NOTICES = [
  {
    id: 'not-1',
    title: 'End-Semester Lab & Project Viva Schedule Released (SAP Portal)',
    department: 'KIIT Academic Affairs',
    publishedDate: 'Dec 13, 2026',
    priority: 'High',
    summary:
      'Final lab evaluations and B.Tech minor project viva-voce slots for Autumn 2026 are now published on the KIIT SAP portal.',
    fullText:
      'Final lab evaluations and capstone viva-voce slots for Autumn 2026 have been published across all engineering and management schools. Students must verify their panel numbers and submit final repository links 24 hours before their scheduled slot.',
  },
  {
    id: 'not-2',
    title: '24/7 KIIT Central Library Access During Finals Week',
    department: 'Central Library, Campus 8',
    publishedDate: 'Dec 12, 2026',
    priority: 'Medium',
    summary:
      'Levels 2 and 3 of the KIIT Central Library will remain open 24 hours starting Dec 15 through Dec 28 with quiet study pods.',
    fullText:
      'To support students during the end-semester examination period, Levels 2 and 3 of the KIIT Central Library (Campus 8) will operate 24/7 from Dec 15 to Dec 28. KIIT ID cards are required for entry after 11:00 PM.',
  },
  {
    id: 'not-3',
    title: 'KIIT Summer Research Fellowship Applications Open',
    department: 'Office of Research & TBI',
    publishedDate: 'Dec 11, 2026',
    priority: 'High',
    summary:
      'Undergraduate research fellowships offering stipends and faculty mentorship are accepting proposals until Dec 22.',
    fullText:
      'Applications are open for the 2027 KIIT Summer Undergraduate Research Fellowship. Eligible 2nd and 3rd year students from all schools may submit a 2-page research proposal endorsed by a faculty advisor.',
  },
  {
    id: 'not-4',
    title: 'Campus Shuttle Loop & Hostel Night Transit Update',
    department: 'KIIT Transport Cell',
    publishedDate: 'Dec 10, 2026',
    priority: 'Low',
    summary:
      'Evening campus shuttles now run every 10 minutes until 11:30 PM connecting KP/QC Hostels, Campus 15, and Central Library.',
    fullText:
      'Effective immediately, the KIIT Campus Loop shuttle operates every 10 minutes between KP/QC Hostels, Campus 6, Campus 15, and the Central Library.',
  },
];

export const INITIAL_DEADLINES = [
  {
    id: 'dl-1',
    title: 'Figma Bootcamp Registration Closes',
    courseOrOrg: 'GDG on Campus KIIT',
    dueDate: 'Dec 14, 2026',
    timeLeft: 'Tomorrow · 10:00 PM',
    urgency: 'Critical',
    type: 'Registration',
  },
  {
    id: 'dl-2',
    title: 'CS3004 Distributed Systems Project Submission',
    courseOrOrg: 'School of Computer Engineering',
    dueDate: 'Dec 16, 2026',
    timeLeft: 'In 3 days',
    urgency: 'High',
    type: 'Assignment',
  },
  {
    id: 'dl-3',
    title: 'HackKIIT 2026 Team Lock-In',
    courseOrOrg: 'Konnexions & Robotics',
    dueDate: 'Dec 16, 2026',
    timeLeft: 'In 3 days',
    urgency: 'High',
    type: 'Registration',
  },
  {
    id: 'dl-4',
    title: 'Autumn 2026 End-Sem Examinations Begin',
    courseOrOrg: 'KIIT Controller of Exams',
    dueDate: 'Dec 21, 2026',
    timeLeft: 'In 8 days',
    urgency: 'Medium',
    type: 'Exam',
  },
];

export const INITIAL_TIMELINE = [
  {
    id: 'tl-1',
    time: 'Dec 14 · 10:00 PM',
    title: 'Figma Bootcamp Registration Closes',
    subtitle: 'GDG on Campus KIIT · 8 seats remaining',
    type: 'deadline',
    badge: 'Closing Soon',
  },
  {
    id: 'tl-2',
    time: 'Dec 15 · 03:00 PM',
    title: 'Figma to Production: Design Systems Bootcamp',
    subtitle: 'Lab 402, Campus 15 · Registered',
    type: 'event',
    badge: 'Registered',
  },
  {
    id: 'tl-3',
    time: 'Dec 16 · 11:59 PM',
    title: 'CS3004 Distributed Systems Submission',
    subtitle: 'SAP Academic Portal · Assignment #4',
    type: 'assignment',
    badge: 'Due',
  },
  {
    id: 'tl-4',
    time: 'Dec 18 · 09:00 AM',
    title: 'HackKIIT 2026: National AI & Systems Hackathon',
    subtitle: 'Campus 6 Convention Centre · Registered',
    type: 'event',
    badge: 'Registered',
  },
  {
    id: 'tl-5',
    time: 'Dec 21 · 09:30 AM',
    title: 'Autumn 2026 End-Semester Examinations',
    subtitle: 'Campus 15 & Campus 3 · KIIT ID Card Required',
    type: 'exam',
    badge: 'Exam',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'HackKIIT 2026 Team Check-In Open',
    message: 'Confirm your hardware kit & meal pass at Campus 6 before Dec 16.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Venue Update: Design Systems Bootcamp',
    message: 'Moved to Lab 402, Campus 15 (School of Computer Engineering).',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'New High-Priority KIIT Notice',
    message: 'End-Semester Lab & Project Viva Schedule published on SAP.',
    time: '3h ago',
    unread: false,
  },
];
