/**
 * ============================================================================
 * RAJAB ALI — CENTRAL SITE CONFIGURATION
 * ============================================================================
 * Apne saare links, WhatsApp number, email, aur download URLs sirf IS EK FILE
 * mein update karein — poori website aur Invoice Tool automatically update
 * ho jayenge!
 * ============================================================================
 */

window.SITE_CONFIG = {
  brand: {
    name: "Rajab Ali",
      initials: "RA",
      photo: "images/rajab-profile.jpg",
      role: "Full-Stack Software Engineer & Product Builder",
    tagline:
      "BS Computer Engineering student building production B2B Web ERPs, Windows Desktop Utilities, and AI Automations — engineered to solve real business problems.",
    availabilityText: "Available for Freelance & Custom Software Projects",
    location: "Pakistan · Serving Global & Gulf Clients",
    degree: "BS Computer Engineering (3rd Semester)",
  },

  // Apna real contact aur social links yahan paste karein:
  contact: {
    // WhatsApp number international format mein bina '+' ya spaces ke (e.g. "923001234567")
    whatsappNumber: "923336021081",
    whatsappDisplay: "+92 333 6021081",
    email: "rehankhan14082005@gmail.com",
  },

  // Jo accounts abhi nahi bane unko khali ("") chhor dein — buttons khud hide rahenge.
  // Exams ke baad jab account banao, bas link paste karna — buttons automatically show ho jayenge!
  socials: {
    linkedin: "https://www.linkedin.com/in/rajab-ali-47b96039a",
    github: "https://github.com/rajabali580",
    fiverr: "",
    upwork: "",
    youtube: "",
    tiktok: "",
  },

  // Products ke links (baad mein apna live demo, Gumroad, ya Google Drive/GitHub Release link lagayein)
  productLinks: {
    workforceDemo: "#contact", // Ya apna live hosted demo URL lagayein
    tempCleanerDownload: "#contact", // Ya apna Gumroad / GitHub Release .exe installer link lagayein
    invoiceTool: "invoice-tool.html",
    imageCompressor: "image-compressor.html",
    qrStudio: "qr-studio.html",
    pdfStudio: "pdf-studio.html",
  },

  // Detailed product data (Product Detail Modal ke liye)
  products: {
    workforce: {
      id: "workforce",
      badge: "FLAGSHIP B2B ERP",
      title: "WorkForce Pro",
      subtitle: "Workforce, Attendance, Payroll & Financial Management System",
      category: "Web ERP / SaaS",
      idealFor: "Contracting, Technical Services, Manpower & SME Companies (UAE / Gulf / Pakistan)",
      summary:
        "A production-grade full-stack ERP built to replace error-prone spreadsheets. Combines daily site attendance, automated payroll, hybrid salary advances & visa loans, employee document expiry tracking, and a live-reconciled Cash & Bank accounting ledger.",
      techStack: [
        "Node.js",
        "Express.js",
        "PostgreSQL",
        "Prisma ORM (26 Models)",
        "ExcelJS (.xlsx)",
        "PDFKit (.pdf)",
        "JWT HttpOnly RBAC",
        "Pure-Node .zip Backup",
      ],
      highlights: [
        "Permanent never-reused Employee IDs (E001...) with dynamic Sites, Trades & Hourly Rate History",
        "Daily site-wise attendance with automatic payroll lock once marked PAID",
        "Automated Passport (7-month) & Emirates ID / National ID (1-month) expiry alerts",
        "Live Reconciled Cash & Bank Ledger with zero hardcoded balances & negative cash hard-block",
        "Hybrid Advance & Visa Loan engine with custom monthly installment adjustments",
        "Separate Employee PF/Savings Liability tracking + Partner Capital & Profit Drawings",
        "1-click branded PDF payslips, Excel reports, and full database + uploads ZIP backup",
      ],
      ctaLabel: "Request Live Demo / Custom Setup",
      ctaService: "Custom Business Web App / ERP",
    },

    tempcleaner: {
      id: "tempcleaner",
      badge: "WINDOWS DESKTOP VIP",
      title: "Temp Cleaner Pro VIP v2.5",
      subtitle: "High-Speed Windows Junk Cleaner, Large File Finder & System Telemetry Suite",
      category: "Windows Desktop Utility",
      idealFor: "Students, Gamers, Office PCs & Slow Windows 10/11 Laptops",
      summary:
        "A sleek, native C# / WPF Windows desktop utility engineered for speed and safety. Clears hidden system temp files, cleans custom user folders, hunts down space-hogging large files, and tracks live RAM & drive health in real time.",
      techStack: [
        "C#",
        ".NET 10 Windows",
        "WPF Custom Dark UI",
        "Live Telemetry Timer",
        "Windows Admin Elevation",
        "Standalone Installer (.exe)",
      ],
      highlights: [
        "1-Click Dashboard & Quick Clean with real-time Lifetime Space Freed counter",
        "Default Windows Temp, Prefetch & Cache Cleaner with safe skip for locked system files",
        "Custom Folder & File Browser to build your own repeatable cleanup targets",
        "Built-in Large File Finder to instantly locate heavy forgotten files in Downloads & Drives",
        "Live Drive Health & Memory/RAM Telemetry monitor updating every 4 seconds",
        "One-click Run as Administrator elevation & clean standalone Windows Installer",
      ],
      ctaLabel: "Get Temp Cleaner Pro VIP",
      ctaService: "Windows Desktop App / Utility",
    },

    smartcomplaint: {
      id: "smartcomplaint",
      badge: "POSTGRESQL · .NET 10",
      title: "Smart Complaint Management System",
      subtitle: "Enterprise Campus & Organization Ticketing Suite on PostgreSQL 18",
      category: "Windows Desktop + PostgreSQL",
      idealFor: "Universities, Institutes, Housing Societies & Corporate Admin Portals",
      summary:
        "A full-featured enterprise desktop system built in C# .NET 10 WinForms backed by a normalized 9-table PostgreSQL 18 relational database via Npgsql. Features multi-role RBAC (Admin, Staff, Student/Citizen), automated SLA escalation tracking, salted SHA-256 authentication, PDF reports, and full audit logging.",
      techStack: [
        "C#",
        ".NET 10 WinForms",
        "PostgreSQL 18",
        "Npgsql",
        "9 Relational Tables",
        "SHA-256 Salted Auth",
        "Clean Repository Pattern",
        "PDF & JSON Export",
      ],
      highlights: [
        "3-Role Access Control (Admin, Staff, Student) with First-Run Setup Wizard & Admin Approval queue",
        "9 normalized PostgreSQL tables with foreign keys, cascade deletes, audit trail & live notifications",
        "Smart auto-categorization, SLA deadline tracking, staff assignment, replies & file attachments",
        "Salted SHA-256 password hashing + parameterized SQL queries preventing SQL injection",
        "Built-in PDF report generator, 1-click JSON database backup, and automated end-to-end self-test suite",
      ],
      ctaLabel: "Request Demo / Source Walkthrough",
      ctaService: "Windows Desktop App / Utility",
    },

    smartpos: {
      id: "smartpos",
      badge: "IN DEVELOPMENT · 2026",
      title: "SmartPOS + AI WhatsApp Billing",
      subtitle: "Modern Retail POS, Udhaar/Khata Ledger & 1-Click WhatsApp Receipt Sender",
      category: "Upcoming Product",
      idealFor: "Mobile Shops, Pharmacies, Clothing Stores, Gyms & Retail Businesses",
      summary:
        "Next flagship product currently in development — an ultra-fast point-of-sale and inventory system with customer credit (khata) tracking, profit analytics, and instant WhatsApp PDF invoice delivery.",
      techStack: [
        "Node.js",
        "PostgreSQL",
        "Offline-First Sync",
        "WhatsApp Integration",
        "Thermal & A4 PDF Print",
        "AI Sales Insights",
      ],
      highlights: [
        "Fast barcode / search billing screen designed for busy retail counters",
        "Automatic low-stock alerts, supplier ledger & customer credit (khata) reminders",
        "1-click WhatsApp invoice & monthly balance summary sharing",
        "Daily profit/loss dashboard with expense tracking and CSV/PDF export",
      ],
      ctaLabel: "Join Early Access Waitlist",
      ctaService: "Custom Business Web App / ERP",
    },
  },
};
