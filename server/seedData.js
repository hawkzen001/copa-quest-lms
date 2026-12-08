export const MODULES = [
  {
    id: 'mod-1',
    orderIndex: 1,
    code: 'COPA-M1',
    title: 'Computer Fundamentals, Hardware & OS',
    subtitle: 'PC architecture, motherboard/BIOS, memory hierarchy, Windows CLI, and Linux OS',
    nsqfHours: 150,
    color: 'indigo',
    icon: 'cpu',
    lessons: [
      {
        id: 'les-1-1',
        orderIndex: 1,
        title: '1.1 Hardware Architecture, Motherboard & BIOS',
        durationMinutes: 35,
        xpReward: 45,
        summary: 'Break down the IPO cycle, CPU internals, motherboard connectors, and the 4-step BIOS/UEFI boot sequence.',
        visuals: [
          {
            src: '/images/mod1-hardware-ipo.svg',
            title: 'Computer Hardware Architecture & IPO Cycle',
            alt: 'Block diagram of Input Unit, CPU (Control Unit, ALU, Registers), Primary Memory, Secondary Storage, and Output Unit',
            caption: 'Data flows from Input devices into the CPU and Primary Memory (RAM), then to Output devices and Secondary Storage.'
          },
          {
            src: '/images/mod1-motherboard-bios.svg',
            title: 'Motherboard Layout & 4-Step Boot Sequence',
            alt: 'Labeled desktop motherboard diagram with CPU socket, RAM slots, CMOS battery, BIOS/UEFI chip, M.2 NVMe, SATA ports, and the 4-step boot flow',
            caption: 'Key motherboard slots/connectors and how Power On -> POST -> Bootloader -> OS Kernel execute at startup.'
          }
        ],
        sections: [
          {
            heading: '1. The IPO Cycle & Inside the CPU',
            body: 'Every computer operates on the Input → Process → Output (+ Storage) model. Inside the Central Processing Unit (CPU), three sub-units coordinate every instruction:',
            bullets: [
              'Control Unit (CU): Fetches instructions from memory, decodes them, and directs timing/control signals across components.',
              'Arithmetic Logic Unit (ALU): Performs math (+, -, *, /) and logical comparisons (<, >, ==, AND, OR).',
              'Registers & Cache: Ultra-fast on-chip memory holding the current instruction and operands.'
            ],
            tip: 'NCVT Exam Favorite: The CU does not perform math itself—it acts like a traffic controller, while the ALU does actual arithmetic and logic.'
          },
          {
            heading: '2. Primary Memory vs Secondary Storage & Peripherals',
            body: 'Understanding volatility, speed, and peripheral classification prevents common hardware confusion:',
            bullets: [
              'Input Devices: Keyboard, Optical Mouse, Flatbed Scanner, Barcode Reader, OMR/MICR, Microphone, Webcam.',
              'Output Devices: Monitor (Soft Copy), Inkjet/Laser Printer & Plotter (Hard Copy), Speakers, Projector.',
              'CMOS Battery (CR2032 3V): Powers the Real-Time Clock (RTC) and keeps BIOS settings saved when the PC is unplugged.'
            ],
            table: {
              caption: 'Primary Memory vs Secondary Storage Comparison',
              headers: ['Component', 'Volatility', 'Role in PC', 'Typical Capacity'],
              rows: [
                ['RAM (DDR4 / DDR5)', 'Volatile (clears on power off)', 'Holds running OS & open apps', '8 GB – 64 GB'],
                ['ROM / Flash (BIOS/UEFI)', 'Non-Volatile', 'Stores startup firmware & POST', '16 MB – 64 MB'],
                ['NVMe / SATA SSD', 'Non-Volatile', 'Fast permanent OS & software storage', '256 GB – 2 TB'],
                ['HDD (Magnetic)', 'Non-Volatile', 'High-capacity bulk archive storage', '1 TB – 8 TB']
              ]
            }
          },
          {
            heading: '3. How the Computer Boots (POST -> BIOS/UEFI -> OS)',
            body: 'When you press the power button, the SMPS (Switched-Mode Power Supply) delivers regulated DC power (+3.3V, +5V, +12V).',
            bullets: [
              'Step 1 (Power Good): CPU jumps to the BIOS/UEFI chip on the motherboard.',
              'Step 2 (POST): Power-On Self Test checks RAM, keyboard, and display; beep codes indicate hardware faults.',
              'Step 3 (Bootloader): Firmware reads the configured Boot Order (SSD, USB, Network PXE) and loads the bootloader.',
              'Step 4 (OS Kernel): Windows or Linux kernel loads into RAM and launches the desktop login screen.'
            ]
          }
        ],
        codeSample: {
          language: 'powershell',
          title: 'Inspect Hardware & BIOS Details in Windows',
          code: 'systeminfo | findstr /B /C:"OS Name" /C:"System Model" /C:"BIOS Version"\nwmic memorychip get capacity, speed'
        },
        labChecklist: [
          'Identify CPU socket, RAM slots, CMOS battery, and SATA/M.2 connectors on a lab motherboard.',
          'Enter BIOS/UEFI setup (F2/Del) and check boot order priority.',
          'Run systeminfo in terminal to verify installed physical RAM and BIOS date.'
        ]
      },
      {
        id: 'les-1-2',
        orderIndex: 2,
        title: '1.2 Windows & DOS Command Line Mastery',
        durationMinutes: 30,
        xpReward: 45,
        summary: 'Master hierarchical paths, internal vs external CMD commands, wildcards, and output redirection.',
        visuals: [
          {
            src: '/images/mod1-windows-cli.svg',
            title: 'Windows Directory Tree, CMD Commands & Redirection',
            alt: 'Visual directory tree from C:\\ down to readme.txt alongside internal vs external CMD commands and >, >>, | operators',
            caption: 'Navigate folder hierarchies with absolute/relative paths and chain commands using redirection operators.'
          }
        ],
        sections: [
          {
            heading: '1. Paths, Internal Commands & External Utilities',
            body: 'In Windows Command Prompt (cmd.exe), commands are divided into Internal commands (resident in memory inside cmd.exe) and External commands (separate executable files on disk).',
            bullets: [
              'Absolute Path starts from the drive root (C:\\COPA_Lab\\Notes). Relative Path starts from your current folder (..\\Backup).',
              'Wildcards: * matches zero or more characters (COPY *.txt D:\\Backup); ? matches exactly one character (DIR lab?.docx).',
              'Redirection: > creates/overwrites a file; >> appends to the end of an existing file; | pipes output into another command.'
            ],
            table: {
              caption: 'Essential Windows CMD Command Reference',
              headers: ['Command', 'Type', 'Purpose & Example'],
              rows: [
                ['DIR / MD / CD', 'Internal', 'List files, create folder (md Notes), change directory (cd ..)'],
                ['COPY / DEL / REN', 'Internal', 'Copy files, delete files, rename file (ren old.txt new.txt)'],
                ['TYPE / CLS / VER', 'Internal', 'Display text file contents, clear screen, show OS version'],
                ['ATTRIB', 'External', 'Set/clear Read-Only (+R/-R), Hidden (+H/-H), System (+S)'],
                ['XCOPY', 'External', 'Copy entire folder trees including subfolders (xcopy /S /E)'],
                ['CHKDSK / TREE', 'External', 'Scan disk for errors / print visual folder tree']
              ]
            },
            tip: 'Remember the difference between > and >>: dir > log.txt erases old content in log.txt, whereas dir >> log.txt safely adds new lines at the bottom.'
          }
        ],
        codeSample: {
          language: 'batch',
          title: 'Batch Directory & File Backup Practice',
          code: 'mkdir C:\\COPA_Lab\\Notes\ncd C:\\COPA_Lab\\Notes\necho Welcome to COPA > readme.txt\necho Module 1 Lab >> readme.txt\nattrib +R readme.txt\ndir /a'
        },
        labChecklist: [
          'Create nested folders using MKDIR and navigate with relative/absolute paths.',
          'Use ATTRIB +H and -H to hide and unhide a test file.',
          'Redirect directory listing output to a file using dir > files.txt and append with >>.'
        ]
      },
      {
        id: 'les-1-3',
        orderIndex: 3,
        title: '1.3 Linux OS & File System Administration',
        durationMinutes: 30,
        xpReward: 50,
        summary: 'Understand the Linux single-root tree (/), essential shell commands, and numeric chmod permissions.',
        visuals: [
          {
            src: '/images/mod1-linux-fs.svg',
            title: 'Linux File System Hierarchy & Octal chmod 755 Breakdown',
            alt: 'Diagram of Linux root / branching into /bin, /etc, /home, /var, /tmp and visual calculation of chmod 755 (rwx r-x r-x)',
            caption: 'Linux organizes all drives under one root (/), and controls file access using Owner, Group, and Others permission bits.'
          }
        ],
        sections: [
          {
            heading: '1. Linux Single-Root Hierarchy & Shell Commands',
            body: 'Unlike Windows drive letters (C:\\, D:\\), Linux mounts every disk and device under a single root directory (/). Filenames and commands in Linux are case-sensitive.',
            bullets: [
              '/bin: Essential user binaries (ls, cp, mv, cat, rm). /etc: System configuration files.',
              '/home: Personal directories for trainees/users. /var: Variable logs and print spools. /tmp: Temporary files.',
              'Core Commands: pwd (print working directory), ls -la (long + hidden files), cp, mv, rm, grep (search text), man (manual).'
            ]
          },
          {
            heading: '2. Understanding rwx & Octal Permissions (chmod)',
            body: 'Every file/folder has three permission groups: Owner (u), Group (g), and Others (o). Each group adds Read (4), Write (2), and Execute (1).',
            table: {
              caption: 'Common Linux chmod Octal Presets',
              headers: ['Octal', 'Symbolic', 'Owner', 'Group', 'Others', 'Typical Use'],
              rows: [
                ['755', 'rwxr-xr-x', 'rwx (7)', 'r-x (5)', 'r-x (5)', 'Executable scripts & public folders'],
                ['644', 'rw-r--r--', 'rw- (6)', 'r-- (4)', 'r-- (4)', 'Standard text & HTML/CSS files'],
                ['700', 'rwx------', 'rwx (7)', '--- (0)', '--- (0)', 'Private user scripts / SSH keys'],
                ['777', 'rwxrwxrwx', 'rwx (7)', 'rwx (7)', 'rwx (7)', 'Full access (avoid on production!)']
              ]
            },
            tip: 'To compute any chmod number fast, add 4 (read) + 2 (write) + 1 (execute). For example, rw- = 4+2+0 = 6, and r-x = 4+0+1 = 5.'
          }
        ],
        codeSample: {
          language: 'bash',
          title: 'Common Linux Terminal Commands',
          code: 'pwd && ls -la\nmkdir -p ~/copa/scripts\ntouch ~/copa/scripts/backup.sh\nchmod 755 ~/copa/scripts/backup.sh\ngrep -i "error" /var/log/syslog'
        },
        labChecklist: [
          'List hidden files (starting with .) in a home directory using ls -la.',
          'Change permissions on a shell script using chmod 750 and verify with ls -l.',
          'Search text inside a file using grep with case-insensitive (-i) flag.'
        ]
      },
      {
        id: 'les-1-4',
        orderIndex: 4,
        title: '1.4 Memory Hierarchy, Number Systems & Troubleshooting',
        durationMinutes: 30,
        xpReward: 50,
        summary: 'Master storage units, Binary/Octal/Hex conversions, and safe PC troubleshooting steps.',
        visuals: [
          {
            src: '/images/mod1-memory-hierarchy.svg',
            title: 'Memory Hierarchy Pyramid & Number Systems',
            alt: 'Pyramid comparing speed, cost, and capacity from CPU Registers and Cache down to RAM, SSD, and HDD, plus Binary, Octal, Decimal, and Hexadecimal examples',
            caption: 'As you move up the pyramid, memory gets faster and more expensive per GB; moving down increases capacity and persistence.'
          }
        ],
        sections: [
          {
            heading: '1. Data Storage Units & Memory Speed Pyramid',
            body: 'Computers store everything as binary bits (0 or 1). Understanding unit powers of 2 and memory caching explains why RAM and CPU Cache dramatically affect speed.',
            bullets: [
              '1 Bit = 0 or 1 | 1 Nibble = 4 Bits | 1 Byte = 8 Bits (stores 1 ASCII character).',
              'Binary Prefixes: 1 KB = 1,024 Bytes | 1 MB = 1,024 KB | 1 GB = 1,024 MB | 1 TB = 1,024 GB.',
              'Cache Hit: CPU checks ultra-fast L1/L2/L3 SRAM cache before fetching slower data from DRAM (RAM).'
            ]
          },
          {
            heading: '2. Number System Conversions & Lab Troubleshooting',
            body: 'Binary (Base 2), Octal (Base 8), Decimal (Base 10), and Hexadecimal (Base 16) appear across networking (MAC/IPv6), permissions, and web color codes.',
            table: {
              caption: 'Quick Reference: Decimal, Binary, Octal & Hexadecimal (0–15)',
              headers: ['Decimal (10)', 'Binary (2)', 'Octal (8)', 'Hexadecimal (16)'],
              rows: [
                ['0', '0000', '0', '0'],
                ['5', '0101', '5', '5'],
                ['10', '1010', '12', 'A'],
                ['15', '1111', '17', 'F']
              ]
            },
            tip: 'Always unplug AC power and touch the metal chassis (to discharge static ESD) before reseating RAM sticks or inspecting internal cables.'
          }
        ],
        codeSample: {
          language: 'powershell',
          title: 'Quick Binary & Hex Conversion in PowerShell / Python',
          code: '# Convert Decimal 255 to Binary and Hex in Python:\npython -c "print(bin(255), hex(255))"\n# Output: 0b11111111 0xff'
        },
        labChecklist: [
          'Convert Decimal 42 into 8-bit Binary (00101010) and Hexadecimal (2A) on paper.',
          'Check CPU L1/L2/L3 cache sizes in Windows Task Manager -> Performance -> CPU.',
          'Practice safe hardware fault checks: verify SMPS power cable, monitor input, and RAM seating.'
        ]
      }
    ]
  },
  {
    id: 'mod-2',
    orderIndex: 2,
    code: 'COPA-M2',
    title: 'Office Automation & Accounting',
    subtitle: 'MS Word, Advanced Excel, PowerPoint, and Computerized Accounting (Tally)',
    nsqfHours: 220,
    color: 'emerald',
    icon: 'file-spreadsheet',
    lessons: [
      {
        id: 'les-2-1',
        orderIndex: 1,
        title: '2.1 MS Word: Mail Merge, Styles & Macros',
        durationMinutes: 25,
        xpReward: 40,
        summary: 'Automate bulk letters, format long reports with Styles, and record repetitive editing macros.',
        sections: [
          {
            heading: 'Professional Document Automation',
            body: 'Beyond typing, COPA requires automating formal correspondence and structured multi-page ITI reports.',
            bullets: [
              'Mail Merge: Combines a Main Document (letter/certificate) with a Data Source (Excel/CSV list) using Merge Fields.',
              'Styles & Table of Contents: Apply Heading 1/2/3 styles so Word generates an auto-updating TOC.',
              'Shortcuts: Ctrl+H (Find & Replace), Ctrl+Shift+N (Normal Style), Ctrl+Enter (Page Break).'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'Mail Merge Field Template Example',
          code: 'Dear «Student_Name»,\n\nCongratulations on completing Module «Module_No» with «Percentage»% in ITI COPA.\nRoll No: «Roll_No» | Trade: COPA'
        },
        labChecklist: [
          'Create a student list in Excel and link it to a Word certificate template via Mail Merge.',
          'Insert an automatic Table of Contents using Heading 1 and Heading 2 styles.',
          'Record a formatting macro and assign it to a keyboard shortcut.'
        ]
      },
      {
        id: 'les-2-2',
        orderIndex: 2,
        title: '2.2 MS Excel: Formulas, Pivot Tables & What-If Analysis',
        durationMinutes: 35,
        xpReward: 55,
        summary: 'Master cell referencing, lookup functions, conditional aggregation, and Pivot Tables.',
        sections: [
          {
            heading: 'Formulas, Functions & Data Analysis',
            body: 'Spreadsheets power business reporting. Mastering absolute references ($A$1) and lookup formulas prevents calculation bugs.',
            bullets: [
              'Cell Referencing: Relative (A1), Absolute ($A$1), Mixed ($A1 or A$1).',
              'Conditional Functions: =IF(B2>=33,"Pass","Fail"), =SUMIF(), =COUNTIF().',
              'Lookup & Analysis: VLOOKUP, Pivot Tables for multi-dimensional summaries, Goal Seek for target back-solving.'
            ]
          }
        ],
        codeSample: {
          language: 'excel',
          title: 'Essential COPA Exam Formulas',
          code: '=IF(AND(B2>=40, C2>=40), "PASS", "FAIL")\n=SUMIF(D2:D50, "COPA", E2:E50)\n=VLOOKUP(A2, MarksTable!$A$2:$D$30, 4, FALSE)\n=COUNTIF(F2:F50, ">=75")'
        },
        labChecklist: [
          'Build a student marksheet with total, percentage, grade (nested IF), and Pass/Fail status.',
          'Use VLOOKUP with absolute table array ($A$2:$D$30) to fetch student grades.',
          'Generate a Pivot Table + Bar Chart summarizing module-wise average scores.'
        ]
      },
      {
        id: 'les-2-3',
        orderIndex: 3,
        title: '2.3 PowerPoint & Computerized Accounting (Tally)',
        durationMinutes: 30,
        xpReward: 45,
        summary: 'Design consistent slide decks with Slide Master and understand Tally ledgers, vouchers, and GST.',
        sections: [
          {
            heading: 'Presentations & Double-Entry Accounting',
            body: 'Use Slide Master for unified branding in PowerPoint. In computerized accounting (e.g., TallyPrime), every transaction follows double-entry principles.',
            bullets: [
              'Three Golden Rules: Personal (Debit receiver, Credit giver), Real (Debit what comes in), Nominal (Debit expenses/losses).',
              'Tally Vouchers: F4 Contra, F5 Payment, F6 Receipt, F7 Journal, F8 Sales, F9 Purchase.',
              'Financial Reports: Trial Balance, Profit & Loss A/c, Balance Sheet, and GST returns (GSTR-1, GSTR-3B).'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'Tally Voucher Key Shortcuts',
          code: 'F4 : Contra (Cash <-> Bank)\nF5 : Payment\nF6 : Receipt\nF7 : Journal (Adjustment)\nF8 : Sales | F9 : Purchase'
        },
        labChecklist: [
          'Create a 5-slide presentation using Slide Master with header, footer, and custom animations.',
          'Create a sample company in accounting software with Cash, Bank, Sales, and Purchase ledgers.',
          'Record a Payment (F5) and Sales (F8) entry and inspect the Trial Balance.'
        ]
      }
    ]
  },
  {
    id: 'mod-3',
    orderIndex: 3,
    code: 'COPA-M3',
    title: 'Networking, Internet & Cyber Security',
    subtitle: 'LAN/WAN, IP addressing, protocols, e-commerce, and IT Act 2000',
    nsqfHours: 160,
    color: 'sky',
    icon: 'shield-check',
    lessons: [
      {
        id: 'les-3-1',
        orderIndex: 1,
        title: '3.1 Networking Topologies, Devices & IP Addressing',
        durationMinutes: 30,
        xpReward: 45,
        summary: 'Differentiate LAN/WAN, OSI layers, switches vs routers, and IPv4 subnet basics.',
        sections: [
          {
            heading: 'Building Small Office Networks',
            body: 'A Switch forwards frames inside a LAN using MAC addresses (Layer 2), while a Router connects different networks using IP addresses (Layer 3).',
            bullets: [
              'Topologies: Star (most common in labs via switch), Bus, Ring, Mesh, Tree.',
              'IPv4 Address Classes: Class A (1–126), Class B (128–191), Class C (192–223). Loopback: 127.0.0.1.',
              'Services: DHCP assigns dynamic IPs; DNS translates domain names (e.g., bharatskills.gov.in) to IP addresses.'
            ]
          }
        ],
        codeSample: {
          language: 'bash',
          title: 'Network Diagnostic CLI Commands',
          code: 'ipconfig /all\nping 127.0.0.1\nping -n 4 8.8.8.8\ntracert bharatskills.gov.in\nnslookup ncvt.gov.in'
        },
        labChecklist: [
          'Check your local IPv4 address, Subnet Mask, and Default Gateway using ipconfig /all.',
          'Test loopback adapter with ping 127.0.0.1.',
          'Identify straight-through vs crossover RJ-45 Cat6 cable color codes (T568B).'
        ]
      },
      {
        id: 'les-3-2',
        orderIndex: 2,
        title: '3.2 Internet Protocols, Cloud Email & E-Commerce',
        durationMinutes: 25,
        xpReward: 40,
        summary: 'Understand web/email protocols, e-commerce business models, and digital payment safety.',
        sections: [
          {
            heading: 'Protocols & Digital Commerce',
            body: 'Modern offices rely on standard TCP/IP ports and secure e-commerce workflows.',
            bullets: [
              'HTTP (80) / HTTPS (443, encrypted with TLS), FTP (20/21), SSH (22).',
              'Email Protocols: SMTP (sends mail), POP3 (downloads & often deletes), IMAP (syncs across devices).',
              'E-Commerce Models: B2B (Business-to-Business), B2C (Amazon/Flipkart), C2C (OLX), G2C (e-Governance).'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'Common Well-Known TCP/UDP Ports',
          code: 'Port 21  -> FTP (File Transfer)\nPort 22  -> SSH (Secure Shell)\nPort 25  -> SMTP (Send Email)\nPort 80  -> HTTP | Port 443 -> HTTPS\nPort 110 -> POP3 | Port 143 -> IMAP'
        },
        labChecklist: [
          'Compare HTTP vs HTTPS padlock certificate details in a browser.',
          'Configure an email signature and filter rule in a webmail client.',
          'Classify 5 popular Indian portals into B2B, B2C, C2C, and G2C.'
        ]
      },
      {
        id: 'les-3-3',
        orderIndex: 3,
        title: '3.3 Cyber Security & IT Act 2000',
        durationMinutes: 30,
        xpReward: 50,
        summary: 'Defend against malware/phishing, apply backup strategies, and learn Indian cyber laws.',
        sections: [
          {
            heading: 'Threats, Defenses & Legal Framework',
            body: 'Cyber hygiene protects student and enterprise data from social engineering and technical exploits.',
            bullets: [
              'Threats: Phishing (fake emails/links), Ransomware (encrypts files for ransom), Trojan Horse, Spyware, DDoS.',
              'Defenses: Multi-Factor Authentication (2FA), Firewall rules, Antivirus updates, 3-2-1 Backup rule.',
              'IT Act 2000 (amended 2008): Legal recognition of digital signatures; Section 66 covers computer-related offenses; Section 66C (identity theft).'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'The 3-2-1 Data Backup Rule',
          code: '3 Copies of important data (1 primary + 2 backups)\n2 Different storage media (e.g., SSD + External Drive)\n1 Copy stored Offsite / Cloud (protected from local theft/fire)'
        },
        labChecklist: [
          'Inspect a sample phishing email URL and spot mismatched domains.',
          'Verify Windows Defender Firewall status and enable 2FA on a practice account.',
          'Create a compressed, password-protected archive for a sensitive document.'
        ]
      }
    ]
  },
  {
    id: 'mod-4',
    orderIndex: 4,
    code: 'COPA-M4',
    title: 'Web Designing (HTML, CSS & JS)',
    subtitle: 'Semantic HTML5, responsive CSS3 layouts, and interactive JavaScript',
    nsqfHours: 220,
    color: 'amber',
    icon: 'code-2',
    lessons: [
      {
        id: 'les-4-1',
        orderIndex: 1,
        title: '4.1 Semantic HTML5 & Accessible Forms',
        durationMinutes: 30,
        xpReward: 45,
        summary: 'Build clean, semantic web documents using HTML5 landmarks, tables, and validated forms.',
        sections: [
          {
            heading: 'Structure Before Styling',
            body: 'Semantic HTML gives meaning to content for browsers, search engines, and screen readers.',
            bullets: [
              'Landmarks: <header>, <nav>, <main>, <article>, <section>, <footer>.',
              'Tables: Use <table>, <caption>, <thead>, <tbody>, <th> with scope="col" or scope="row".',
              'Forms: Pair every <input id="..."> with <label for="..."> and use native types like email, number, date, required.'
            ]
          }
        ],
        codeSample: {
          language: 'html',
          title: 'Accessible ITI Registration Form',
          code: '<form action="/register" method="post">\n  <label for="stu-name">Full Name</label>\n  <input id="stu-name" name="name" type="text" required />\n\n  <label for="stu-email">Email</label>\n  <input id="stu-email" name="email" type="email" required />\n\n  <button type="submit">Enroll Student</button>\n</form>'
        },
        labChecklist: [
          'Create an HTML5 page with header, nav, main, and footer landmarks.',
          'Build a 4-column timetable using semantic <thead> and <th scope="col">.',
          'Add a student inquiry form with required email and phone inputs.'
        ]
      },
      {
        id: 'les-4-2',
        orderIndex: 2,
        title: '4.2 CSS3 Box Model, Flexbox & Responsive Design',
        durationMinutes: 35,
        xpReward: 50,
        summary: 'Control spacing, alignment, and multi-device responsiveness with Flexbox and CSS Grid.',
        sections: [
          {
            heading: 'Modern Layout Mechanics',
            body: 'Every HTML element is a rectangular box (Content → Padding → Border → Margin). Setting box-sizing: border-box makes width math predictable.',
            bullets: [
              'Box Model: padding adds inner space; margin adds outer space; border wraps padding.',
              'Flexbox: 1D layout (display: flex; justify-content; align-items; gap).',
              'CSS Grid & Media Queries: 2D layouts with grid-template-columns and @media (max-width: 768px) for mobile adaptation.'
            ]
          }
        ],
        codeSample: {
          language: 'css',
          title: 'Responsive Card Grid with CSS Grid',
          code: '* { box-sizing: border-box; }\n.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1rem;\n}'
        },
        labChecklist: [
          'Style a navigation bar horizontally using display: flex and justify-content: space-between.',
          'Create a responsive 3-card grid that collapses to 1 column on mobile widths.',
          'Inspect the Box Model padding and margin values in Browser DevTools.'
        ]
      },
      {
        id: 'les-4-3',
        orderIndex: 3,
        title: '4.3 JavaScript DOM & Client-Side Validation',
        durationMinutes: 35,
        xpReward: 55,
        summary: 'Add interactivity with variables, functions, events, and DOM manipulation.',
        sections: [
          {
            heading: 'Making Web Pages Interactive',
            body: 'JavaScript runs in the browser to respond to user clicks, validate input before submission, and update the DOM dynamically.',
            bullets: [
              'Variables: Prefer const (unchanging binding) and let (block-scoped); avoid legacy var.',
              'DOM API: document.querySelector(), element.textContent, element.classList.toggle().',
              'Events: element.addEventListener("submit", (e) => { ... e.preventDefault(); }).'
            ]
          }
        ],
        codeSample: {
          language: 'javascript',
          title: 'Interactive Quiz Answer Checker',
          code: 'const btn = document.querySelector("#check-btn");\nbtn.addEventListener("click", () => {\n  const ans = document.querySelector("#answer").value.trim();\n  const feedback = document.querySelector("#feedback");\n  feedback.textContent = ans === "443" ? "Correct! HTTPS uses 443." : "Try again!";\n});'
        },
        labChecklist: [
          'Write a JS function that validates a password is at least 8 characters long.',
          'Toggle a dark/light preview card class when a button is clicked.',
          'Use console.log() in DevTools to inspect array values with .map() and .filter().'
        ]
      }
    ]
  },
  {
    id: 'mod-5',
    orderIndex: 5,
    code: 'COPA-M5',
    title: 'Database Management (DBMS & MySQL)',
    subtitle: 'Relational modeling, normalization, SQL DDL/DML queries, and JOINs',
    nsqfHours: 150,
    color: 'violet',
    icon: 'database',
    lessons: [
      {
        id: 'les-5-1',
        orderIndex: 1,
        title: '5.1 RDBMS Concepts, Keys & Normalization',
        durationMinutes: 25,
        xpReward: 40,
        summary: 'Design clean relational tables using Primary Keys, Foreign Keys, and Normalization rules.',
        sections: [
          {
            heading: 'Relational Integrity',
            body: 'An RDBMS stores data in structured tables (relations) made of rows (tuples) and columns (attributes) linked by keys.',
            bullets: [
              'Primary Key (PK): Uniquely identifies every row; cannot be NULL or duplicate.',
              'Foreign Key (FK): References a Primary Key in another table to enforce referential integrity.',
              'Normalization: 1NF (atomic values), 2NF (no partial dependency), 3NF (no transitive dependency).'
            ]
          }
        ],
        codeSample: {
          language: 'sql',
          title: 'Relational Schema with Primary & Foreign Key',
          code: 'CREATE TABLE trades (\n  trade_id INT PRIMARY KEY,\n  trade_name VARCHAR(60) NOT NULL\n);\n\nCREATE TABLE trainees (\n  roll_no INT PRIMARY KEY,\n  full_name VARCHAR(80) NOT NULL,\n  trade_id INT,\n  FOREIGN KEY (trade_id) REFERENCES trades(trade_id)\n);'
        },
        labChecklist: [
          'Draw an ER diagram linking Students, Modules, and Quiz_Scores.',
          'Identify Primary Key and Foreign Key columns for a library database.',
          'Convert an unnormalized spreadsheet table with comma-separated skills into 1NF.'
        ]
      },
      {
        id: 'les-5-2',
        orderIndex: 2,
        title: '5.2 SQL DDL & DML Commands in MySQL',
        durationMinutes: 30,
        xpReward: 50,
        summary: 'Create schemas and query, insert, update, and filter records using standard SQL.',
        sections: [
          {
            heading: 'SQL Command Categories',
            body: 'SQL commands are grouped by purpose: DDL defines structure, DML manipulates data, and DCL/TCL control access and transactions.',
            bullets: [
              'DDL (Structure): CREATE, ALTER, DROP, TRUNCATE.',
              'DML (Data): SELECT, INSERT, UPDATE, DELETE (always pair UPDATE/DELETE with WHERE!).',
              'Filtering & Sorting: WHERE, LIKE, BETWEEN, IN, ORDER BY ... DESC, LIMIT.'
            ]
          }
        ],
        codeSample: {
          language: 'sql',
          title: 'Querying & Updating Trainee Records',
          code: 'INSERT INTO trainees (roll_no, full_name, trade_id) VALUES (101, "Aarav Sharma", 1);\n\nSELECT roll_no, full_name\nFROM trainees\nWHERE full_name LIKE "A%"\nORDER BY roll_no ASC;\n\nUPDATE trainees SET trade_id = 2 WHERE roll_no = 101;'
        },
        labChecklist: [
          'Create a copa_lms database and students table in MySQL.',
          'Insert 5 trainee rows and retrieve trainees scoring above 75%.',
          'Practice safe UPDATE with a WHERE clause on a single roll_no.'
        ]
      },
      {
        id: 'les-5-3',
        orderIndex: 3,
        title: '5.3 SQL Joins, Aggregates & Constraints',
        durationMinutes: 35,
        xpReward: 55,
        summary: 'Combine multiple tables using JOINs and compute summaries with GROUP BY and HAVING.',
        sections: [
          {
            heading: 'Multi-Table Queries & Aggregation',
            body: 'Real applications combine data across tables and compute summaries using aggregate functions.',
            bullets: [
              'Aggregates: COUNT(), SUM(), AVG(), MAX(), MIN().',
              'GROUP BY & HAVING: WHERE filters rows before grouping; HAVING filters groups after aggregation.',
              'JOINs: INNER JOIN returns matching rows in both tables; LEFT JOIN keeps all rows from the left table.'
            ]
          }
        ],
        codeSample: {
          language: 'sql',
          title: 'INNER JOIN with GROUP BY Summary',
          code: 'SELECT t.trade_name, COUNT(s.roll_no) AS total_students\nFROM trades t\nLEFT JOIN trainees s ON t.trade_id = s.trade_id\nGROUP BY t.trade_name\nHAVING COUNT(s.roll_no) > 0;'
        },
        labChecklist: [
          'Write an INNER JOIN query to show student names alongside their trade names.',
          'Calculate average quiz marks per module using AVG() and GROUP BY.',
          'Add CHECK (marks BETWEEN 0 AND 100) constraint to a scores table.'
        ]
      }
    ]
  },
  {
    id: 'mod-6',
    orderIndex: 6,
    code: 'COPA-M6',
    title: 'Programming & Emerging Tech',
    subtitle: 'Python fundamentals, data structures, Cloud IaaS/PaaS/SaaS, and AI tools',
    nsqfHours: 180,
    color: 'rose',
    icon: 'terminal',
    lessons: [
      {
        id: 'les-6-1',
        orderIndex: 1,
        title: '6.1 Python Fundamentals: Logic, Loops & Functions',
        durationMinutes: 35,
        xpReward: 50,
        summary: 'Write clean Python programs using indentation, conditionals, loops, and reusable functions.',
        sections: [
          {
            heading: 'Algorithmic Thinking in Python',
            body: 'Python uses clean indentation instead of curly braces to define code blocks, making it ideal for learning programming logic.',
            bullets: [
              'Core Types: int, float, str, bool. Convert input with int(input()).',
              'Control Flow: if / elif / else, for i in range(), while loops, break and continue.',
              'Functions: def calculate_grade(marks): promotes modular, reusable code.'
            ]
          }
        ],
        codeSample: {
          language: 'python',
          title: 'COPA Marks Evaluator in Python',
          code: 'def evaluate_result(marks):\n    if marks >= 75:\n        return "Distinction"\n    elif marks >= 40:\n        return "Pass"\n    return "Needs Practice"\n\nfor score in [82, 55, 34]:\n    print(score, "->", evaluate_result(score))'
        },
        labChecklist: [
          'Draw a flowchart and write a Python script to check if a number is prime.',
          'Write a multiplication table generator using a for loop.',
          'Define a function that converts Celsius to Fahrenheit.'
        ]
      },
      {
        id: 'les-6-2',
        orderIndex: 2,
        title: '6.2 Python Data Structures & File Handling',
        durationMinutes: 35,
        xpReward: 55,
        summary: 'Store collections with Lists, Tuples, and Dictionaries, and read/write text files safely.',
        sections: [
          {
            heading: 'Collections & Persistent Files',
            body: 'Choosing the right Python data structure simplifies data processing.',
            bullets: [
              'List [1, 2, 3]: Ordered, mutable collection. Tuple (1, 2): Ordered, immutable.',
              'Dictionary {"roll": 101, "xp": 240}: Key-value mapping for fast lookups.',
              'File Handling: Use with open("log.txt", "r") as f: so Python closes the file automatically.'
            ]
          }
        ],
        codeSample: {
          language: 'python',
          title: 'Reading & Summarizing Student Scores',
          code: 'students = [\n    {"name": "Priya", "score": 88},\n    {"name": "Rohan", "score": 94},\n]\nwith open("report.txt", "w", encoding="utf-8") as f:\n    for s in students:\n        f.write(f"{s[\'name\']}: {s[\'score\']}\\n")'
        },
        labChecklist: [
          'Store 5 COPA modules in a list and iterate over them with enumerate().',
          'Build a dictionary mapping Roll Numbers to Student Names.',
          'Write a script that reads a text file and counts the number of lines and words.'
        ]
      },
      {
        id: 'les-6-3',
        orderIndex: 3,
        title: '6.3 Cloud Computing, OOP Basics & AI Productivity',
        durationMinutes: 25,
        xpReward: 45,
        summary: 'Classify Cloud models (IaaS, PaaS, SaaS), understand Java/OOP concepts, and use AI tools responsibly.',
        sections: [
          {
            heading: 'Modern Cloud & AI Workflows',
            body: 'The updated DGT COPA syllabus bridges desktop computing with cloud platforms and modern AI productivity assistants.',
            bullets: [
              'Service Models: IaaS (virtual servers/storage), PaaS (app runtime & DB hosting), SaaS (ready apps like Gmail/Docs).',
              'Deployment Models: Public, Private, and Hybrid Cloud.',
              'OOP Context (Python/Java): Classes, Objects, Encapsulation, Inheritance; verify AI-generated code/text before trusting it.'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'Cloud Service Model Quick Comparison',
          code: 'IaaS -> AWS EC2, Google Compute Engine (You manage OS & Apps)\nPaaS -> Google App Engine, Firebase Hosting (You manage Code & Data)\nSaaS -> Google Workspace, Microsoft 365 (Ready-to-use Software)'
        },
        labChecklist: [
          'Classify 6 real-world tools into IaaS, PaaS, and SaaS.',
          'Share a read-only document via cloud storage and inspect permission settings.',
          'Draft a structured prompt to summarize a technical topic and verify its facts.'
        ]
      }
    ]
  },
  {
    id: 'mod-7',
    orderIndex: 7,
    code: 'COPA-M7',
    title: 'Employability Skills',
    subtitle: 'Workplace communication, digital fluency, safety, and entrepreneurship',
    nsqfHours: 120,
    color: 'teal',
    icon: 'briefcase',
    lessons: [
      {
        id: 'les-7-1',
        orderIndex: 1,
        title: '7.1 Communication, Resume Building & Interview Prep',
        durationMinutes: 20,
        xpReward: 35,
        summary: 'Write clear workplace emails, structure an ATS-friendly resume, and practice interview etiquette.',
        sections: [
          {
            heading: 'Career Readiness for IT Roles',
            body: 'Technical skills get you shortlisted; clear communication and reliability help you thrive in IT support, office administration, and junior developer roles.',
            bullets: [
              '7 Cs of Communication: Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous.',
              'Email Etiquette: Specific subject line, polite salutation, structured bullet points, clear call to action.',
              'Resume Essentials: Contact info, COPA NTC qualification, technical stack, practical projects, and accuracy.'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: 'Professional Email Structure',
          code: 'Subject: Application for Junior Computer Operator | Roll No. 24-COPA-11\n\nDear Hiring Manager,\nI am writing to apply for the Junior Computer Operator role...\nBest regards,\n[Your Name] | [Phone]'
        },
        labChecklist: [
          'Draft a 1-page COPA resume highlighting Excel, MySQL, HTML/JS, and Python projects.',
          'Write a leave application email with a clear subject line and date range.',
          'Practice a 60-second self-introduction with a peer.'
        ]
      },
      {
        id: 'les-7-2',
        orderIndex: 2,
        title: '7.2 Lab Safety, Ergonomics & Entrepreneurship',
        durationMinutes: 20,
        xpReward: 35,
        summary: 'Apply computer lab safety, ergonomic posture, green IT, and small business basics.',
        sections: [
          {
            heading: 'Safe, Sustainable & Entrepreneurial Work',
            body: 'Preventing injury and electrical hazards is mandatory in every ITI workshop.',
            bullets: [
              'Ergonomics: Eye level at top of monitor, elbows at 90 degrees, 20-20-20 eye rest rule.',
              'Electrical & Fire Safety: Proper earthing, UPS surge protection, Class C/CO2 extinguishers for electrical fires (never water!).',
              'Entrepreneurship: Identifying local digital service opportunities (DTP, Tally bookkeeping, web support) and MSME registration basics.'
            ]
          }
        ],
        codeSample: {
          language: 'text',
          title: '20-20-20 Eye Care & Lab Safety',
          code: 'Every 20 minutes -> Look at something 20 feet away -> For 20 seconds.\nElectrical Fire -> Cut power + Use CO2 / Dry Chemical extinguisher (Never Water).'
        },
        labChecklist: [
          'Check lab workstation posture, cable routing, and UPS earthing.',
          'Locate the nearest CO2 fire extinguisher and emergency exit in the lab.',
          'Outline a 3-point mini business plan for a local computer service center.'
        ]
      }
    ]
  }
];

export const QUESTIONS = [
  // Module 1
  {
    id: 'q-1-1',
    moduleId: 'mod-1',
    difficulty: 'easy',
    prompt: 'What does POST stand for when a computer powers on?',
    options: [
      'Power-On Self Test',
      'Peripheral Operating System Transfer',
      'Primary Output Storage Table',
      'Program Optimization System Tool'
    ],
    correctIndex: 0,
    explanation: 'POST (Power-On Self Test) is run by the BIOS/UEFI firmware immediately after power-on to verify essential hardware like RAM, CPU, and keyboard.'
  },
  {
    id: 'q-1-2',
    moduleId: 'mod-1',
    difficulty: 'easy',
    prompt: 'Which type of memory is volatile and loses its contents when power is turned off?',
    options: ['ROM', 'RAM', 'SSD', 'CMOS Flash'],
    correctIndex: 1,
    explanation: 'RAM (Random Access Memory) is volatile memory used for active programs and data; its contents vanish when power is lost.'
  },
  {
    id: 'q-1-3',
    moduleId: 'mod-1',
    difficulty: 'medium',
    prompt: 'In Windows CMD, which command changes file attributes such as Read-Only (+R) or Hidden (+H)?',
    options: ['CHMOD', 'ATTRIB', 'XCOPY', 'TREE'],
    correctIndex: 1,
    explanation: 'ATTRIB is the Windows/DOS external command used to display or modify file attributes (+R, -R, +H, -H, +S).'
  },
  {
    id: 'q-1-4',
    moduleId: 'mod-1',
    difficulty: 'medium',
    prompt: 'In Linux, what numeric permission does "chmod 755 script.sh" grant?',
    options: [
      'Owner: rwx, Group: r-x, Others: r-x',
      'Owner: rw-, Group: r--, Others: r--',
      'Owner: rwx, Group: rwx, Others: r--',
      'Owner: r-x, Group: rwx, Others: r-x'
    ],
    correctIndex: 0,
    explanation: '7 = 4+2+1 (rwx) for Owner, and 5 = 4+0+1 (r-x) for Group and Others.'
  },
  {
    id: 'q-1-5',
    moduleId: 'mod-1',
    difficulty: 'medium',
    prompt: 'Which Linux directory primarily stores system-wide configuration files?',
    options: ['/bin', '/tmp', '/etc', '/home'],
    correctIndex: 2,
    explanation: '/etc contains host-specific system configuration files, while /home holds user directories and /tmp holds temporary files.'
  },
  {
    id: 'q-1-6',
    moduleId: 'mod-1',
    difficulty: 'hard',
    prompt: 'Which Windows command-line redirection operator appends output to an existing file without overwriting it?',
    options: ['>', '>>', '<', '|'],
    correctIndex: 1,
    explanation: '>> appends standard output to the end of a file, whereas > overwrites the file and | pipes output to another command.'
  },
  {
    id: 'q-1-7',
    moduleId: 'mod-1',
    difficulty: 'easy',
    prompt: 'How many bits make 1 Byte, and how many bits make 1 Nibble?',
    options: [
      '1 Byte = 4 bits, 1 Nibble = 8 bits',
      '1 Byte = 8 bits, 1 Nibble = 4 bits',
      '1 Byte = 16 bits, 1 Nibble = 8 bits',
      '1 Byte = 1024 bits, 1 Nibble = 64 bits'
    ],
    correctIndex: 1,
    explanation: '1 Byte equals 8 bits (enough for one ASCII character), and half a byte (4 bits) is called a Nibble.'
  },
  {
    id: 'q-1-8',
    moduleId: 'mod-1',
    difficulty: 'medium',
    prompt: 'Which hexadecimal digit represents the decimal number 15 (binary 1111)?',
    options: ['D', 'E', 'F', '10'],
    correctIndex: 2,
    explanation: 'In Hexadecimal (Base 16), digits 10 through 15 are written as A (10), B (11), C (12), D (13), E (14), and F (15).'
  },

  // Module 2
  {
    id: 'q-2-1',
    moduleId: 'mod-2',
    difficulty: 'easy',
    prompt: 'In MS Word, which feature combines a template letter with an external recipient list to produce personalized copies?',
    options: ['Track Changes', 'Mail Merge', 'SmartArt', 'Cross-Reference'],
    correctIndex: 1,
    explanation: 'Mail Merge connects a Main Document with a Data Source (like an Excel sheet) to generate personalized letters, labels, or certificates.'
  },
  {
    id: 'q-2-2',
    moduleId: 'mod-2',
    difficulty: 'medium',
    prompt: 'Which MS Excel cell reference remains completely fixed even when copied across both rows and columns?',
    options: ['A1', '$A1', 'A$1', '$A$1'],
    correctIndex: 3,
    explanation: 'Placing $ before both the column letter and row number ($A$1) creates an absolute reference.'
  },
  {
    id: 'q-2-3',
    moduleId: 'mod-2',
    difficulty: 'medium',
    prompt: 'In Excel, which What-If Analysis tool finds the required input value to reach a specific formula target?',
    options: ['Pivot Table', 'Goal Seek', 'Conditional Formatting', 'Data Validation'],
    correctIndex: 1,
    explanation: 'Goal Seek adjusts a single input cell iteratively until a dependent formula reaches your desired target value.'
  },
  {
    id: 'q-2-4',
    moduleId: 'mod-2',
    difficulty: 'easy',
    prompt: 'What is the shortcut key in PowerPoint to start a slideshow from the current slide?',
    options: ['F5', 'Shift + F5', 'Ctrl + P', 'Alt + F4'],
    correctIndex: 1,
    explanation: 'F5 starts the slideshow from the first slide, while Shift + F5 starts it from the currently selected slide.'
  },
  {
    id: 'q-2-5',
    moduleId: 'mod-2',
    difficulty: 'medium',
    prompt: 'In Tally accounting software, which function key opens the Payment Voucher?',
    options: ['F4', 'F5', 'F6', 'F8'],
    correctIndex: 1,
    explanation: 'In Tally, F4 is Contra, F5 is Payment, F6 is Receipt, F7 is Journal, F8 is Sales, and F9 is Purchase.'
  },
  {
    id: 'q-2-6',
    moduleId: 'mod-2',
    difficulty: 'hard',
    prompt: 'What does =COUNTIF(B2:B10, ">=50") return in MS Excel?',
    options: [
      'The sum of numbers greater than or equal to 50',
      'The average of numbers in B2:B10',
      'The count of cells in B2:B10 whose value is 50 or higher',
      'TRUE if any cell equals 50'
    ],
    correctIndex: 2,
    explanation: 'COUNTIF counts how many cells within the specified range satisfy the given condition.'
  },

  // Module 3
  {
    id: 'q-3-1',
    moduleId: 'mod-3',
    difficulty: 'easy',
    prompt: 'Which networking device forwards data within a LAN using MAC addresses?',
    options: ['Repeater', 'Switch', 'Modem', 'Gateway'],
    correctIndex: 1,
    explanation: 'A Switch operates at Layer 2 (Data Link) and uses MAC address tables to forward frames to the intended port.'
  },
  {
    id: 'q-3-2',
    moduleId: 'mod-3',
    difficulty: 'easy',
    prompt: 'What is the standard loopback IPv4 address used to test the local TCP/IP stack?',
    options: ['192.168.1.1', '255.255.255.0', '127.0.0.1', '10.0.0.1'],
    correctIndex: 2,
    explanation: '127.0.0.1 is the standard IPv4 loopback (localhost) address.'
  },
  {
    id: 'q-3-3',
    moduleId: 'mod-3',
    difficulty: 'medium',
    prompt: 'Which TCP port is used by HTTPS for encrypted web traffic?',
    options: ['21', '80', '110', '443'],
    correctIndex: 3,
    explanation: 'HTTPS uses port 443 (with TLS encryption), whereas plain HTTP uses port 80.'
  },
  {
    id: 'q-3-4',
    moduleId: 'mod-3',
    difficulty: 'medium',
    prompt: 'Which protocol automatically assigns IP addresses to client computers on a network?',
    options: ['DNS', 'DHCP', 'SMTP', 'FTP'],
    correctIndex: 1,
    explanation: 'DHCP (Dynamic Host Configuration Protocol) leases IP addresses, subnet masks, and gateway info automatically.'
  },
  {
    id: 'q-3-5',
    moduleId: 'mod-3',
    difficulty: 'medium',
    prompt: 'Which type of malware encrypts a victim\'s files and demands payment for the decryption key?',
    options: ['Adware', 'Ransomware', 'Rootkit', 'Cookie'],
    correctIndex: 1,
    explanation: 'Ransomware locks or encrypts user data and demands a ransom in exchange for restoring access.'
  },
  {
    id: 'q-3-6',
    moduleId: 'mod-3',
    difficulty: 'hard',
    prompt: 'Under India\'s IT Act 2000 (as amended), which section specifically addresses identity theft?',
    options: ['Section 43A', 'Section 66C', 'Section 72', 'Section 25'],
    correctIndex: 1,
    explanation: 'Section 66C of the Information Technology Act penalizes dishonest or fraudulent use of another person\'s electronic signature, password, or unique ID.'
  },

  // Module 4
  {
    id: 'q-4-1',
    moduleId: 'mod-4',
    difficulty: 'easy',
    prompt: 'Which HTML5 element represents the dominant, unique content of a webpage?',
    options: ['<div id="top">', '<main>', '<aside>', '<span>'],
    correctIndex: 1,
    explanation: '<main> defines the primary landmark content of the document, helping assistive technology skip repeated navigation.'
  },
  {
    id: 'q-4-2',
    moduleId: 'mod-4',
    difficulty: 'easy',
    prompt: 'In CSS, which property adds space INSIDE an element\'s border around its content?',
    options: ['margin', 'padding', 'gap', 'outline'],
    correctIndex: 1,
    explanation: 'Padding clears space between the content and the border; margin adds space outside the border.'
  },
  {
    id: 'q-4-3',
    moduleId: 'mod-4',
    difficulty: 'medium',
    prompt: 'Which HTML attribute links a <label> element programmatically to a form <input>?',
    options: ['name', 'for', 'target', 'placeholder'],
    correctIndex: 1,
    explanation: 'Setting <label for="email"> matching <input id="email"> binds the label to the control and enlarges the click target.'
  },
  {
    id: 'q-4-4',
    moduleId: 'mod-4',
    difficulty: 'medium',
    prompt: 'In CSS Flexbox, which property aligns flex items along the main axis?',
    options: ['align-items', 'justify-content', 'flex-wrap', 'order'],
    correctIndex: 1,
    explanation: 'justify-content distributes space along the main axis (horizontal in row direction), while align-items aligns along the cross axis.'
  },
  {
    id: 'q-4-5',
    moduleId: 'mod-4',
    difficulty: 'medium',
    prompt: 'In JavaScript, which method stops a form from reloading the page on submit?',
    options: ['event.stop()', 'event.preventDefault()', 'return false only', 'form.halt()'],
    correctIndex: 1,
    explanation: 'Calling event.preventDefault() inside a submit listener cancels the browser\'s default page navigation so JS can handle validation/submission.'
  },
  {
    id: 'q-4-6',
    moduleId: 'mod-4',
    difficulty: 'hard',
    prompt: 'What is the result of `typeof [1, 2, 3]` in JavaScript?',
    options: ['"array"', '"list"', '"object"', '"tuple"'],
    correctIndex: 2,
    explanation: 'In JavaScript, arrays are specialized objects, so typeof returns "object". Use Array.isArray() to test specifically for arrays.'
  },

  // Module 5
  {
    id: 'q-5-1',
    moduleId: 'mod-5',
    difficulty: 'easy',
    prompt: 'Which key uniquely identifies every row in a database table and cannot contain NULL?',
    options: ['Foreign Key', 'Primary Key', 'Composite Attribute', 'Index Key'],
    correctIndex: 1,
    explanation: 'A Primary Key enforces entity integrity by guaranteeing unique, non-NULL values for every row.'
  },
  {
    id: 'q-5-2',
    moduleId: 'mod-5',
    difficulty: 'easy',
    prompt: 'Which SQL command is a DDL (Data Definition Language) statement?',
    options: ['SELECT', 'INSERT', 'CREATE', 'UPDATE'],
    correctIndex: 2,
    explanation: 'CREATE, ALTER, DROP, and TRUNCATE are DDL statements that define or modify database objects.'
  },
  {
    id: 'q-5-3',
    moduleId: 'mod-5',
    difficulty: 'medium',
    prompt: 'In MySQL, which clause filters grouped results after a GROUP BY operation?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: 'WHERE filters individual rows before grouping, while HAVING filters aggregated groups after GROUP BY.'
  },
  {
    id: 'q-5-4',
    moduleId: 'mod-5',
    difficulty: 'medium',
    prompt: 'Which SQL pattern matches any student name starting with the letter "R"?',
    options: ['WHERE name = "R*"', 'WHERE name LIKE "R%"', 'WHERE name IN "R"', 'WHERE name HAS "R"'],
    correctIndex: 1,
    explanation: 'In SQL, the % wildcard inside LIKE matches zero or more characters, so "R%" matches any string starting with R.'
  },
  {
    id: 'q-5-5',
    moduleId: 'mod-5',
    difficulty: 'hard',
    prompt: 'Which JOIN returns all rows from the left table and matching rows from the right table (or NULL if no match)?',
    options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'],
    correctIndex: 1,
    explanation: 'LEFT (OUTER) JOIN preserves every row from the left table even when no matching row exists in the right table.'
  },
  {
    id: 'q-5-6',
    moduleId: 'mod-5',
    difficulty: 'medium',
    prompt: 'First Normal Form (1NF) requires that every column in a table contains:',
    options: [
      'Foreign keys only',
      'Atomic (indivisible) single values',
      'Auto-increment integers',
      'Encrypted text'
    ],
    correctIndex: 1,
    explanation: '1NF eliminates repeating groups and multi-valued attributes so each cell holds a single atomic value.'
  },

  // Module 6
  {
    id: 'q-6-1',
    moduleId: 'mod-6',
    difficulty: 'easy',
    prompt: 'Which keyword is used to define a function in Python?',
    options: ['func', 'function', 'def', 'define'],
    correctIndex: 2,
    explanation: 'Python functions are declared using the `def` keyword followed by the function name and parentheses.'
  },
  {
    id: 'q-6-2',
    moduleId: 'mod-6',
    difficulty: 'easy',
    prompt: 'Which Python data structure is ordered and immutable (cannot be changed after creation)?',
    options: ['List', 'Dictionary', 'Tuple', 'Set'],
    correctIndex: 2,
    explanation: 'A Tuple `(...)` is ordered and immutable, whereas a List `[...]` is mutable.'
  },
  {
    id: 'q-6-3',
    moduleId: 'mod-6',
    difficulty: 'medium',
    prompt: 'What is the output of `len({"a": 1, "b": 2, "c": 3})` in Python?',
    options: ['2', '3', '6', 'Error'],
    correctIndex: 1,
    explanation: 'len() on a dictionary returns the number of key-value pairs, which is 3.'
  },
  {
    id: 'q-6-4',
    moduleId: 'mod-6',
    difficulty: 'medium',
    prompt: 'Why is `with open("file.txt", "r") as f:` recommended for Python file handling?',
    options: [
      'It compiles the text file into binary',
      'It automatically closes the file even if an error occurs',
      'It doubles read speed',
      'It encrypts the file automatically'
    ],
    correctIndex: 1,
    explanation: 'The `with` context manager guarantees the file handle is cleanly closed as soon as the block exits.'
  },
  {
    id: 'q-6-5',
    moduleId: 'mod-6',
    difficulty: 'easy',
    prompt: 'Gmail, Microsoft 365, and Google Docs are examples of which Cloud Computing model?',
    options: ['IaaS', 'PaaS', 'SaaS', 'BIOS'],
    correctIndex: 2,
    explanation: 'Software as a Service (SaaS) delivers ready-to-use applications directly over the internet.'
  },
  {
    id: 'q-6-6',
    moduleId: 'mod-6',
    difficulty: 'hard',
    prompt: 'What does `print(10 // 3)` output in Python 3?',
    options: ['3.333', '3', '1', '4'],
    correctIndex: 1,
    explanation: '// is the floor division operator in Python, which divides and rounds down to the nearest integer (3).'
  },

  // Module 7
  {
    id: 'q-7-1',
    moduleId: 'mod-7',
    difficulty: 'easy',
    prompt: 'Which type of fire extinguisher should be used for an electrical fire in a computer lab?',
    options: ['Water (Class A)', 'Foam', 'CO2 / Dry Chemical Powder', 'Wet Rag'],
    correctIndex: 2,
    explanation: 'Never use water on live electrical equipment! Use a CO2 or Dry Chemical Powder extinguisher after cutting power.'
  },
  {
    id: 'q-7-2',
    moduleId: 'mod-7',
    difficulty: 'easy',
    prompt: 'What does the 20-20-20 ergonomic rule recommend for computer operators?',
    options: [
      'Work 20 hours, sleep 20 hours',
      'Every 20 minutes, look 20 feet away for 20 seconds',
      'Sit 20 inches below the desk',
      'Drink 20 cups of coffee'
    ],
    correctIndex: 1,
    explanation: 'Looking 20 feet away for 20 seconds every 20 minutes reduces digital eye strain.'
  },
  {
    id: 'q-7-3',
    moduleId: 'mod-7',
    difficulty: 'medium',
    prompt: 'Which of the following is part of the "7 Cs" of effective workplace communication?',
    options: ['Complex', 'Concise', 'Casual', 'Cryptic'],
    correctIndex: 1,
    explanation: 'The 7 Cs are Clear, Concise, Concrete, Correct, Coherent, Complete, and Courteous.'
  },
  {
    id: 'q-7-4',
    moduleId: 'mod-7',
    difficulty: 'medium',
    prompt: 'When sending an official email with multiple recipients who should not see each other\'s addresses, use:',
    options: ['To', 'Cc', 'Bcc', 'Reply All'],
    correctIndex: 2,
    explanation: 'Bcc (Blind Carbon Copy) hides recipient email addresses from one another to protect privacy.'
  },
  {
    id: 'q-7-5',
    moduleId: 'mod-7',
    difficulty: 'easy',
    prompt: 'In an ITI resume, what is the best way to present your COPA training?',
    options: [
      'Write only "I know computers"',
      'List COPA (NCVT/DGT) trade, practical labs, and projects like SQL/Web/Python',
      'Include unrelated personal hobbies only',
      'Use multiple bright neon fonts'
    ],
    correctIndex: 1,
    explanation: 'Employers look for specific verified credentials (NCVT COPA) and concrete practical skills/projects.'
  }
];

export const BADGES = [
  {
    id: 'badge-first-boot',
    name: 'First Boot',
    description: 'Complete your first COPA lesson.',
    icon: 'power',
    xpBonus: 25
  },
  {
    id: 'badge-quiz-spark',
    name: 'Quiz Spark',
    description: 'Finish your first module quiz or mock exam.',
    icon: 'zap',
    xpBonus: 30
  },
  {
    id: 'badge-sharpshooter',
    name: 'Sharpshooter',
    description: 'Score 80% or higher on any quiz.',
    icon: 'target',
    xpBonus: 50
  },
  {
    id: 'badge-combo-king',
    name: 'Combo Streak',
    description: 'Hit a 4x answer streak in a single quiz.',
    icon: 'flame',
    xpBonus: 40
  },
  {
    id: 'badge-halfway',
    name: 'System Builder',
    description: 'Complete at least 10 COPA lessons.',
    icon: 'layers',
    xpBonus: 75
  },
  {
    id: 'badge-sql-wizard',
    name: 'SQL & Code Crafter',
    description: 'Reach 500 total XP across lessons and quizzes.',
    icon: 'terminal',
    xpBonus: 60
  },
  {
    id: 'badge-copa-master',
    name: 'COPA Master',
    description: 'Reach 1,200 XP and complete 15+ lessons.',
    icon: 'trophy',
    xpBonus: 150
  }
];

export const SEED_USERS = [
  {
    id: 'stu-1',
    rollNo: 'COPA-2026-01',
    name: 'Aarav Sharma',
    role: 'student',
    avatarColor: '#4f46e5',
    xp: 640,
    streakDays: 6,
    completedLessons: ['les-1-1', 'les-1-2', 'les-1-3', 'les-2-1', 'les-2-2', 'les-3-1', 'les-4-1'],
    completedLabs: ['les-1-1:0', 'les-1-1:1', 'les-1-2:0', 'les-2-2:0', 'les-4-1:0'],
    badges: ['badge-first-boot', 'badge-quiz-spark', 'badge-sharpshooter', 'badge-sql-wizard'],
    quizAttempts: [
      { moduleId: 'mod-1', score: 5, total: 6, xpEarned: 135, maxCombo: 4 },
      { moduleId: 'mod-2', score: 5, total: 6, xpEarned: 120, maxCombo: 3 }
    ]
  },
  {
    id: 'stu-2',
    rollNo: 'COPA-2026-02',
    name: 'Priya Verma',
    role: 'student',
    avatarColor: '#0d9488',
    xp: 890,
    streakDays: 9,
    completedLessons: ['les-1-1', 'les-1-2', 'les-1-3', 'les-2-1', 'les-2-2', 'les-2-3', 'les-3-1', 'les-3-2', 'les-4-1', 'les-4-2', 'les-5-1'],
    completedLabs: ['les-1-1:0', 'les-2-1:0', 'les-2-2:0', 'les-3-1:0', 'les-4-1:0', 'les-5-1:0'],
    badges: ['badge-first-boot', 'badge-quiz-spark', 'badge-sharpshooter', 'badge-combo-king', 'badge-halfway', 'badge-sql-wizard'],
    quizAttempts: [
      { moduleId: 'mod-1', score: 6, total: 6, xpEarned: 165, maxCombo: 6 },
      { moduleId: 'mod-2', score: 5, total: 6, xpEarned: 130, maxCombo: 4 },
      { moduleId: 'mod-4', score: 5, total: 6, xpEarned: 125, maxCombo: 3 }
    ]
  },
  {
    id: 'stu-3',
    rollNo: 'COPA-2026-03',
    name: 'Rohan Patel',
    role: 'student',
    avatarColor: '#d97706',
    xp: 310,
    streakDays: 3,
    completedLessons: ['les-1-1', 'les-1-2', 'les-2-1'],
    completedLabs: ['les-1-1:0', 'les-1-2:0'],
    badges: ['badge-first-boot', 'badge-quiz-spark'],
    quizAttempts: [
      { moduleId: 'mod-1', score: 4, total: 6, xpEarned: 95, maxCombo: 2 }
    ]
  },
  {
    id: 'stu-4',
    rollNo: 'COPA-2026-04',
    name: 'Ananya Nair',
    role: 'student',
    avatarColor: '#e11d48',
    xp: 485,
    streakDays: 5,
    completedLessons: ['les-1-1', 'les-1-2', 'les-2-1', 'les-3-1', 'les-6-1'],
    completedLabs: ['les-1-1:0', 'les-3-1:0', 'les-6-1:0'],
    badges: ['badge-first-boot', 'badge-quiz-spark', 'badge-sharpshooter'],
    quizAttempts: [
      { moduleId: 'mod-1', score: 5, total: 6, xpEarned: 120, maxCombo: 3 },
      { moduleId: 'mod-6', score: 5, total: 6, xpEarned: 135, maxCombo: 4 }
    ]
  },
  {
    id: 'inst-1',
    rollNo: 'INST-COPA',
    name: 'Instructor (Admin)',
    role: 'instructor',
    avatarColor: '#0f172a',
    xp: 1250,
    streakDays: 14,
    completedLessons: ['les-1-1', 'les-1-2', 'les-1-3', 'les-2-1', 'les-2-2', 'les-2-3', 'les-3-1', 'les-3-2', 'les-3-3', 'les-4-1', 'les-4-2', 'les-4-3', 'les-5-1', 'les-5-2', 'les-5-3'],
    completedLabs: [],
    badges: ['badge-first-boot', 'badge-quiz-spark', 'badge-sharpshooter', 'badge-combo-king', 'badge-halfway', 'badge-sql-wizard', 'badge-copa-master'],
    quizAttempts: []
  }
];
