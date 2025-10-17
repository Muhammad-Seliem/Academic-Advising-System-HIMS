// ===================================================================
// النظام الأساسي الموحد - دمج جميع الملفات مع منع التعارضات
// ===================================================================

// ✅ قاعدة البيانات الموحدة
const UnifiedDatabase = {
    students: JSON.parse(localStorage.getItem('studentsDB')) || [],
    courses: JSON.parse(localStorage.getItem('coursesDB')) || [],
    transcripts: JSON.parse(localStorage.getItem('studentTranscripts')) || [],
    rescuePlans: JSON.parse(localStorage.getItem('rescuePlansDB')) || [],
    planCounter: parseInt(localStorage.getItem('planCounter')) || 1,
    
    // إعدادات المستخدم
    settings: JSON.parse(localStorage.getItem('userSettings')) || {
        advisorName: "م.م./ محمد المتولى سليم",
        deanName: "أ.د/ وسام النجار", 
        directorName: "أ.د/ عمر صقر",
        instituteName: "المعهد العالي للعلوم الإدارية بالقطامية",
        systemName: "نظام الإرشاد الأكاديمي وخطة الإنقاذ الدراسية"
    },
    
    // روابط التواصل
    socialLinks: JSON.parse(localStorage.getItem('socialLinks')) || {
        whatsapp: "https://wa.me/20123456789",
        facebook: "https://facebook.com/institute",
        linkedin: "https://linkedin.com/school/institute", 
        instagram: "https://instagram.com/institute",
        twitter: "https://twitter.com/institute"
    }
};

// ✅ بيانات المتطلبات السابقة للمقررات
const coursePrerequisites = {
    // ============ برنامج إدارة الأعمال ============
    "E25": ["E11"], "E31": ["E11"], "B32": ["B14"], "B33": ["B14"], 
    "A34": ["A13"], "L35": ["L15"], "S36": ["S16"], "A41": ["A13"],
    "G42": ["G12"], "B43": ["B14"], "B44": ["S16", "B14"], "E46": ["E11"],
    "B51": ["B14", "B33"], "B52": ["B22"], "E53": ["E11"], "B54": ["B33"],
    "E64": ["E53"], "E66": ["E53"], "B67": ["B14", "B22"], "G68": ["B33", "B43"],
    "E71": ["E53"], "E73": ["E31", "A13", "B33"], "B74": ["B62"], "B75": ["B14", "B22"],
    "A76": ["A41"], "B81": ["B33"], "B83": ["B14", "B22"], "S84": ["S16", "B14"],
    "B86": ["B62"], "B87": ["B14", "B22"],

    // ============ برنامج نظم معلومات الأعمال ============
    "E25": ["E11"], "S28": ["S16"], "E31": ["E11"], "B32": ["B14"],
    "B33": ["B14"], "A34": ["A13"], "L35": ["L15"], "E36": ["E11"],
    "A41": ["A13"], "G42": ["G12"], "B43": ["B14"], "B44": ["S16", "B14"],
    "E45": ["E31"], "B46": ["B14"], "S51": ["B44"], "S52": ["B44"],
    "B53": ["E11"], "E54": ["E11"], "B55": ["M24"], "G56": ["E11"],
    "S61": ["B44"], "B62": ["B14"], "S63": ["B44"], "B64": ["B14", "B33"],
    "B65": ["B14"], "E66": ["E54"], "B67": ["B14", "B22"], "G68": ["B33", "B43"],
    "E71": ["E54"], "M72": ["M24"], "S73": ["B44"], "S74": ["S52"],
    "S75": ["S51"], "A76": ["A41"], "E77": ["E31", "B33"], "S81": ["B44"],
    "M82": ["M24"], "B83": ["B14", "B22"], "S84": ["S16", "B14"], "S85": ["S52"],
    "S86": ["S63"]
};

// ✅ تأكد من تحميل Chart.js أولاً
function ensureChartJSLoaded() {
    return new Promise((resolve, reject) => {
        if (typeof Chart !== 'undefined') {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// ✅ دوال إدارة البيانات
function clearDatabase() {
    if (confirm('هل أنت متأكد من رغبتك في مسح قاعدة البيانات بالكامل؟ لا يمكن التراجع عن هذا الإجراء.')) {
        localStorage.clear();
        UnifiedDatabase.students = [];
        UnifiedDatabase.courses = [];
        UnifiedDatabase.transcripts = [];
        UnifiedDatabase.rescuePlans = [];
        UnifiedDatabase.planCounter = 1;
        updateStudentsList();
        updateStudentSelect();
        if (typeof graduationManager !== 'undefined') {
            graduationManager.updateGraduationTables();
        }
        alert('تم مسح قاعدة البيانات بنجاح');
    }
}

function clearCurrentAnalysis() {
    document.getElementById('analysisResults').innerHTML = '';
    document.getElementById('analysisCharts').style.display = 'none';
    document.getElementById('analysisTables').style.display = 'none';
    alert('تم مسح نتائج التحليل الحالية');
}

// ✅ دوال استيراد الطلاب
function importStudentsFromFile() {
    const fileInput = document.getElementById('studentsFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('يرجى اختيار ملف Excel');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

        processStudentData(jsonData);
    };
    reader.readAsArrayBuffer(file);
}

function processStudentData(jsonData) {
    UnifiedDatabase.students = [];
    
    for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (row && row.length >= 7) {
            const student = {
                id: row[0] || i,
                code: row[1]?.toString() || '',
                name: row[2] || '',
                level: row[3]?.toString() || '',
                completedHours: row[4]?.toString() || '',
                remainingHours: row[5]?.toString() || '',
                gpa: row[6]?.toString() || '',
                program: row[7] || 'إدارة الأعمال'
            };
            UnifiedDatabase.students.push(student);
        }
    }
    
    localStorage.setItem('studentsDB', JSON.stringify(UnifiedDatabase.students));
    updateStudentsList();
    updateStudentSelect();
    if (typeof graduationManager !== 'undefined') {
        graduationManager.updateGraduationTables();
    }
    alert(`تم استيراد ${UnifiedDatabase.students.length} طالب بنجاح`);
}

function importStudents() {
    const data = document.getElementById('studentsData').value;
    const lines = data.split('\n').filter(line => line.trim());
    
    const jsonData = lines.map(line => line.split('\t'));
    processStudentData(jsonData);
}

// ✅ دوال البحث والعرض
function searchStudents() {
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const filteredStudents = UnifiedDatabase.students.filter(student => 
        student.code.includes(searchTerm) || 
        student.name.toLowerCase().includes(searchTerm)
    );
    displayFilteredStudents(filteredStudents);
}

function clearStudentSearch() {
    document.getElementById('studentSearch').value = '';
    updateStudentsList();
}

function quickSearchStudent() {
    const searchTerm = document.getElementById('quickStudentSearch').value;
    
    if (searchTerm.length === 7) {
        const student = UnifiedDatabase.students.find(s => s.code === searchTerm);
        if (student) {
            document.getElementById('studentSelect').value = student.code;
            loadStudentData();
        } else {
            alert('لا يوجد طالب بهذا الرقم');
        }
    }
}

function clearQuickSearch() {
    document.getElementById('quickStudentSearch').value = '';
    const rescuePlanForm = document.getElementById('rescuePlanForm');
    if (rescuePlanForm) rescuePlanForm.style.display = 'none';
    document.getElementById('studentSelect').value = '';
}

function displayFilteredStudents(students) {
    const list = document.getElementById('studentsList');
    list.innerHTML = '<h3>نتائج البحث (' + students.length + ' طالب)</h3>';
    
    if (students.length === 0) {
        list.innerHTML += '<p>لا توجد نتائج للبحث</p>';
        return;
    }
    
    students.forEach(student => {
        const div = document.createElement('div');
        div.className = 'student-item';
        div.innerHTML = `
            <strong>${student.code}</strong> - ${student.name} - المستوى: ${student.level} - المعدل: ${student.gpa} - البرنامج: ${student.program}
        `;
        list.appendChild(div);
    });
}

function updateStudentsList() {
    const list = document.getElementById('studentsList');
    list.innerHTML = '<h3>قائمة الطلاب المسجلين (' + UnifiedDatabase.students.length + ' طالب)</h3>';
    
    UnifiedDatabase.students.forEach(student => {
        const div = document.createElement('div');
        div.className = 'student-item';
        div.innerHTML = `
            <strong>${student.code}</strong> - ${student.name} - المستوى: ${student.level} - المعدل: ${student.gpa} - البرنامج: ${student.program}
        `;
        list.appendChild(div);
    });
}

function updateStudentSelect() {
    const select = document.getElementById('studentSelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">اختر الطالب</option>';
    
    UnifiedDatabase.students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.code;
        option.textContent = `${student.code} - ${student.name} - معدل: ${student.gpa} - ${student.program}`;
        select.appendChild(option);
    });
}

// ✅ نظام إدارة التخرج المصحح
class UnifiedGraduationManager {
    constructor() {
        this.requirements = {
            "إدارة الأعمال": { 
                minGPA: 2.3, 
                minHours: 99,
                completedHours:93,
                description: "المعدل التراكمي 2.3 أو أعلى، و 99 ساعة معتمدة أو أكثر"
            },
            "نظم معلومات الأعمال": { 
                minGPA: 2.3, 
                minHours: 102,
                completedHours:96,
                description: "المعدل التراكمي 2.3 أو أعلى، و 102 ساعة معتمدة أو أكثر"
            }
        };
    }

    updateGraduationTables() {
        this.updateBusinessAdminTable();
        this.updateMISTable();
    }

    updateBusinessAdminTable() {
        const table = document.getElementById('businessAdminTable');
        if (!table) return;
        
        const students = UnifiedDatabase.students.filter(s => 
            s.level === '4' && s.program === 'إدارة الأعمال'
        );
        
        const nonGraduating = this.getNonGraduatingStudents(students, 'إدارة الأعمال');
        this.renderTable(table, nonGraduating, 'إدارة الأعمال');
    }

    updateMISTable() {
        const table = document.getElementById('misTable');
        if (!table) return;
        
        const students = UnifiedDatabase.students.filter(s => 
            s.level === '4' && s.program === 'نظم معلومات الأعمال'
        );
        
        const nonGraduating = this.getNonGraduatingStudents(students, 'نظم معلومات الأعمال');
        this.renderTable(table, nonGraduating, 'نظم معلومات الأعمال');
    }

    getNonGraduatingStudents(students, program) {
        const requirements = this.requirements[program];
        if (!requirements) return [];
        
        return students.filter(student => {
            const gpa = parseFloat(student.gpa) || 0;
            const hours = parseFloat(student.completedHours) || 0;
            return gpa < requirements.minGPA || hours < requirements.minHours;
        });
    }

    renderTable(tableElement, students, program) {
        tableElement.innerHTML = '';
        
        if (students.length === 0) {
            tableElement.innerHTML = '<tr><td colspan="7" style="text-align: center;">لا توجد بيانات</td></tr>';
            return;
        }
        
        students.forEach((student, index) => {
            const row = document.createElement('tr');
            const status = this.getGraduationStatus(student, program);
            
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.code}</td>
                <td>${student.name}</td>
                <td>${student.gpa}</td>
                <td>${student.completedHours}</td>
                <td>${student.remainingHours}</td>
                <td>${status}</td>
            `;
            tableElement.appendChild(row);
        });
    }

    getGraduationStatus(student, program) {
        const requirements = this.requirements[program];
        const gpa = parseFloat(student.gpa) || 0;
        const hours = parseFloat(student.completedHours) || 0;
        
        if (gpa < requirements.minGPA && hours < requirements.minHours) {
            return 'المعدل والساعات غير مستوفيين';
        } else if (gpa < requirements.minGPA) {
            return 'المعدل غير مستوفي';
        } else {
            return 'الساعات غير مستوفية';
        }
    }

    checkGraduationEligibility(student) {
        const program = student.program;
        const requirements = this.requirements[program];
        
        if (!requirements) {
            return { eligible: false, reason: 'برنامج غير معروف' };
        }
        
        const gpa = parseFloat(student.gpa) || 0;
        const completedHours = parseFloat(student.completedHours) || 0;
        
        if (gpa < requirements.minGPA && completedHours < requirements.minHours) {
            return { 
                eligible: false, 
                reason: `المعدل التراكمي (${gpa}) والساعات (${completedHours}) أقل من المطلوب` 
            };
        } else if (gpa < requirements.minGPA) {
            return { 
                eligible: false, 
                reason: `المعدل التراكمي (${gpa}) أقل من المطلوب (${requirements.minGPA})` 
            };
        } else if (completedHours < requirements.minHours) {
            return { 
                eligible: false, 
                reason: `الساعات المنجزة (${completedHours}) أقل من المطلوب (${requirements.minHours})` 
            };
        } else {
            return { eligible: true, reason: 'مستوفي لشروط التخرج' };
        }
    }

    generateGraduationReport() {
        const students = UnifiedDatabase.students;
        const level4Students = students.filter(student => student.level === '4');
        
        if (level4Students.length === 0) {
            alert('لا توجد بيانات للطلاب في المستوى الرابع');
            return;
        }

        const report = {
            totalLevel4: level4Students.length,
            eligible: [],
            notEligible: [],
            byProgram: {}
        };

        level4Students.forEach(student => {
            const eligibility = this.checkGraduationEligibility(student);
            const studentReport = {
                ...student,
                eligibility: eligibility
            };

            if (eligibility.eligible) {
                report.eligible.push(studentReport);
            } else {
                report.notEligible.push(studentReport);
            }

            const program = student.program;
            if (!report.byProgram[program]) {
                report.byProgram[program] = {
                    total: 0,
                    eligible: 0,
                    notEligible: 0
                };
            }

            report.byProgram[program].total++;
            if (eligibility.eligible) {
                report.byProgram[program].eligible++;
            } else {
                report.byProgram[program].notEligible++;
            }
        });

        this.displayGraduationReport(report);
    }

    displayGraduationReport(report) {
        const graduationResults = document.getElementById('graduationResults');
        
        let html = `
            <h3>تقرير أهلية التخرج - الطلاب في المستوى الرابع</h3>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">إجمالي الطلاب في المستوى الرابع</div>
                    <div class="stat-value">${report.totalLevel4}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">مستوفون للشروط</div>
                    <div class="stat-value" style="color: #27ae60;">${report.eligible.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">غير مستوفين للشروط</div>
                    <div class="stat-value" style="color: #e74c3c;">${report.notEligible.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">نسبة الاستيفاء</div>
                    <div class="stat-value">${((report.eligible.length / report.totalLevel4) * 100).toFixed(1)}%</div>
                </div>
            </div>

            <h4>توزيع الأهلية حسب البرنامج</h4>
            <table>
                <tr>
                    <th>البرنامج</th>
                    <th>إجمالي الطلاب</th>
                    <th>مستوفون</th>
                    <th>غير مستوفين</th>
                    <th>نسبة الاستيفاء</th>
                </tr>
        `;

        Object.entries(report.byProgram).forEach(([program, data]) => {
            const percentage = ((data.eligible / data.total) * 100).toFixed(1);
            html += `
                <tr>
                    <td>${program}</td>
                    <td>${data.total}</td>
                    <td style="color: #27ae60;">${data.eligible}</td>
                    <td style="color: #e74c3c;">${data.notEligible}</td>
                    <td>${percentage}%</td>
                </tr>
            `;
        });

        html += `</table>`;

        if (report.notEligible.length > 0) {
            html += `
                <h4>الطلاب غير المستوفين لشروط التخرج</h4>
                <table>
                    <tr>
                        <th>م</th>
                        <th>كود الطالب</th>
                        <th>اسم الطالب</th>
                        <th>البرنامج</th>
                        <th>المعدل</th>
                        <th>الساعات</th>
                        <th>سبب عدم الأهلية</th>
                    </tr>
            `;

            report.notEligible.forEach((student, index) => {
                html += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${student.code}</td>
                        <td>${student.name}</td>
                        <td>${student.program}</td>
                        <td>${student.gpa}</td>
                        <td>${student.completedHours}</td>
                        <td style="color: #e74c3c;">${student.eligibility.reason}</td>
                    </tr>
                `;
            });

            html += `</table>`;
        }

        if (report.eligible.length > 0) {
            html += `
                <h4>الطلاب المستوفين لشروط التخرج</h4>
                <table>
                    <tr>
                        <th>م</th>
                        <th>كود الطالب</th>
                        <th>اسم الطالب</th>
                        <th>البرنامج</th>
                        <th>المعدل</th>
                        <th>الساعات</th>
                        <th>الحالة</th>
                    </tr>
            `;

            report.eligible.forEach((student, index) => {
                html += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${student.code}</td>
                        <td>${student.name}</td>
                        <td>${student.program}</td>
                        <td>${student.gpa}</td>
                        <td>${student.completedHours}</td>
                        <td style="color: #27ae60;">${student.eligibility.reason}</td>
                    </tr>
                `;
            });

            html += `</table>`;
        }

        html += `
            <div class="button-container">
                <button onclick="window.print()">طباعة التقرير</button>
            </div>
        `;

        html += `
    <div class="button-container">
        <button onclick="generateDetailedReport()" class="auto-fill-btn">
            <i class="fas fa-chart-bar"></i> تقرير مفصل
        </button>
        <button onclick="window.print()">طباعة التقرير</button>
    </div>
`;

        graduationResults.innerHTML = html;
    }

    printGraduationTables() {
        const businessTable = document.getElementById('businessAdminTable');
        const misTable = document.getElementById('misTable');
        
        if (businessTable.innerHTML.includes('لا توجد بيانات') && misTable.innerHTML.includes('لا توجد بيانات')) {
            alert('لا توجد بيانات للطباعة');
            return;
        }

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>طباعة قوائم الطلاب غير المستوفين لشروط التخرج</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; background: white; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; border: 2px solid #34495e; }
                    th, td { border: 1px solid #95a5a6; padding: 8px; text-align: center; }
                    th { background: #e74c3c; color: white; font-weight: bold; }
                    .logo { max-height: 80px; max-width: 150px; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .section { margin: 30px 0; }
                    .print-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 3px solid #2c5fa1; }
                    .print-logos { display: flex; justify-content: space-between; width: 100%; align-items: center; }
                    .print-title { text-align: center; flex-grow: 1; }
                    .print-title h2 { color: #2c5fa1; margin: 0; font-size: 22px; }
                    .print-title h3 { color: #34495e; margin: 5px 0 0 0; font-size: 16px; }
                </style>
            </head>
            <body>
                <div class="print-header">
                    <div class="print-logos">
                        <img src="${localStorage.getItem('ministryLogo') || ''}" class="logo" style="${localStorage.getItem('ministryLogo') ? '' : 'display:none'}">
                        <div class="print-title">
                            <h2>${UnifiedDatabase.settings.instituteName}</h2>
                            <h3>قوائم الطلاب غير المستوفين لشروط التخرج</h3>
                            <p>${new Date().toLocaleDateString('ar-EG')}</p>
                        </div>
                        <img src="${localStorage.getItem('instituteLogo') || ''}" class="logo" style="${localStorage.getItem('instituteLogo') ? '' : 'display:none'}">
                    </div>
                </div>
                
                ${!document.getElementById('businessAdminTable').innerHTML.includes('لا توجد بيانات') ? `
                    <div class="section">
                        <h3>الطلاب لم يحققوا شروط التخرج - برنامج إدارة الأعمال (المستوى الرابع)</h3>
                        <p>شروط التخرج: المعدل التراكمي 2.3 أو أعلى، و 99 ساعة معتمدة أو أكثر</p>
                        ${document.getElementById('businessAdminSection').querySelector('table').outerHTML}
                    </div>
                ` : ''}
                
                ${!document.getElementById('misTable').innerHTML.includes('لا توجد بيانات') ? `
                    <div class="section">
                        <h3>الطلاب لم يحققوا شروط التخرج - برنامج نظم معلومات الأعمال (المستوى الرابع)</h3>
                        <p>شروط التخرج: المعدل التراكمي 2.3 أو أعلى، و 102 ساعة معتمدة أو أكثر</p>
                        ${document.getElementById('misSection').querySelector('table').outerHTML}
                    </div>
                ` : ''}
                
                <div style="margin-top: 50px; text-align: center;">
                    <div style="display: inline-block; margin: 0 20px;">
                        <div>المرشد الأكاديمي</div>
                        <div style="border-top: 2px solid #000; padding-top: 5px; min-height: 60px; margin-top: 40px;">
                            ${UnifiedDatabase.settings.advisorName}
                            ${localStorage.getItem('advisorSignature') ? `<img src="${localStorage.getItem('advisorSignature')}" style="max-height: 50px; display: block; margin: 5px auto;">` : ''}
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    notifyNonEligibleStudents() {
        const students = UnifiedDatabase.students;
        const level4Students = students.filter(student => student.level === '4');
        
        if (level4Students.length === 0) {
            alert('لا توجد بيانات للطلاب في المستوى الرابع');
            return;
        }

        const nonEligibleStudents = [];
        
        level4Students.forEach(student => {
            const eligibility = this.checkGraduationEligibility(student);
            if (!eligibility.eligible) {
                nonEligibleStudents.push({
                    student: student,
                    reason: eligibility.reason
                });
            }
        });

        if (nonEligibleStudents.length === 0) {
            alert('جميع الطلاب في المستوى الرابع مستوفون لشروط التخرج');
            return;
        }

        let notificationMessage = `الطلاب غير المستوفين لشروط التخرج (${nonEligibleStudents.length} طالب):\n\n`;
        
        nonEligibleStudents.forEach((item, index) => {
            notificationMessage += `${index + 1}. ${item.student.name} (${item.student.code}) - ${item.reason}\n`;
        });

        alert(`تم تحديد ${nonEligibleStudents.length} طالب غير مستوف لشروط التخرج. راجع تقرير التخرج للتفاصيل.`);
    }
}

// ✅ دوال التاريخ والوقت
function updateDateTime() {
    const now = new Date();
    
    // التاريخ الميلادي
    const gregorianDate = now.toLocaleDateString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const gregorianElement = document.getElementById('gregorianDate');
    if (gregorianElement) gregorianElement.textContent = gregorianDate;
    
    // الساعة الحية
    const time = now.toLocaleTimeString('ar-EG');
    const liveClockElement = document.getElementById('liveClock');
    if (liveClockElement) liveClockElement.textContent = time;
    
    // درجة الحرارة (محاكاة)
    const temperature = generateTemperature();
    const temperatureElement = document.getElementById('temperature');
    if (temperatureElement) temperatureElement.textContent = temperature;
}

function generateTemperature() {
    const temp = 20 + Math.floor(Math.random() * 16);
    return `${temp}°C`;
}

// ✅ دوال التمرير
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToBottom() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

// ✅ دوال تسجيل الدخول والإعدادات
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === 'admin' && password === '123456') {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('loginTime', new Date().getTime().toString());
        showMainScreen();
    } else {
        alert('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
}

function showMainScreen() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainScreen').style.display = 'block';
    
    const userWelcome = document.getElementById('userWelcome');
    if (userWelcome) userWelcome.textContent = 'مرحباً، مدير النظام';
    
    loadSavedLogos();
    loadSavedSignatures();
    loadSocialLinks();
    updateSignatureNames();
    
    const settingsAccess = document.getElementById('settingsAccess');
    const settingsLoginForm = document.getElementById('settingsLoginForm');
    if (settingsAccess) settingsAccess.style.display = 'none';
    if (settingsLoginForm) settingsLoginForm.style.display = 'block';
    
    if (typeof graduationManager !== 'undefined') {
        graduationManager.updateGraduationTables();
    }
    
    document.getElementById('password').value = '';
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loginTime');
    
    document.getElementById('loginScreen').style.display = 'block';
    document.getElementById('mainScreen').style.display = 'none';
    document.getElementById('username').value = 'admin';
    document.getElementById('password').value = '';
}

// ✅ استبدال دالة checkLoginStatus بالكامل
function checkLoginStatus() {
    try {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        console.log('حالة التسجيل:', isLoggedIn);
        
        if (isLoggedIn === 'true') {
            // ✅ جلسة دائمة - إزالة التحقق من الوقت
            console.log('المستخدم مسجل دخول، عرض الشاشة الرئيسية');
            showMainScreen();
            return true;
        }
        
        console.log('المستخدم غير مسجل دخول، عرض شاشة التسجيل');
        return false;
        
    } catch (error) {
        console.error('خطأ في التحقق من حالة التسجيل:', error);
        return false;
    }
}

// ✅ تحسين دالة showMainScreen
function showMainScreen() {
    try {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainScreen').style.display = 'block';
        
        const userWelcome = document.getElementById('userWelcome');
        if (userWelcome) userWelcome.textContent = 'مرحباً، مدير النظام';
        
        // تحميل الإعدادات بمعالجة الأخطاء
        try {
            loadSavedLogos();
            loadSavedSignatures();
            loadSocialLinks();
            updateSignatureNames();
        } catch (settingsError) {
            console.warn('خطأ في تحميل الإعدادات:', settingsError);
        }
        
        // إعدادات القسم
        const settingsAccess = document.getElementById('settingsAccess');
        const settingsLoginForm = document.getElementById('settingsLoginForm');
        if (settingsAccess) settingsAccess.style.display = 'none';
        if (settingsLoginForm) settingsLoginForm.style.display = 'block';
        
        // تحديث جداول التخرج إذا كان المدير متاحاً
        if (typeof graduationManager !== 'undefined') {
            try {
                graduationManager.updateGraduationTables();
            } catch (gradError) {
                console.warn('خطأ في تحديث جداول التخرج:', gradError);
            }
        }
        
        document.getElementById('password').value = '';
        
    } catch (error) {
        console.error('خطأ في عرض الشاشة الرئيسية:', error);
    }
}

function accessSettings() {
    const password = document.getElementById('settingsPassword').value;
    
    if (password === '123456') {
        const settingsAccess = document.getElementById('settingsAccess');
        const settingsLoginForm = document.getElementById('settingsLoginForm');
        if (settingsAccess) settingsAccess.style.display = 'block';
        if (settingsLoginForm) settingsLoginForm.style.display = 'none';
        document.getElementById('settingsPassword').value = '';
    } else {
        alert('كلمة المرور غير صحيحة');
    }
}

// ✅ دوال التنقل بين الأقسام
function showTab(tabName) {
    if (tabName === 'settings') {
        const settingsAccess = document.getElementById('settingsAccess');
        const settingsLoginForm = document.getElementById('settingsLoginForm');
        const savedPlansSection = document.getElementById('savedPlansSection');
        if (settingsAccess) settingsAccess.style.display = 'none';
        if (settingsLoginForm) settingsLoginForm.style.display = 'block';
        if (savedPlansSection) savedPlansSection.style.display = 'none';
    }
    
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    if (tabName === 'analysis') {
        updateFilteredStudentsTables();
    }
    
    if (tabName === 'graduation' && typeof graduationManager !== 'undefined') {
        graduationManager.updateGraduationTables();
    }
}

// ✅ التهيئة العالمية
let graduationManager;

function initializeDatabase() {
    updateStudentsList();
    updateStudentSelect();
    if (UnifiedDatabase.courses.length === 0) {
        loadAllCourses();
    } else {
        updateCoursesList();
    }
    initializeSortingSection();
    
    if (typeof graduationManager !== 'undefined') {
        graduationManager.updateGraduationTables();
    }
    
    const advisorName = document.getElementById('advisorName');
    const deanName = document.getElementById('deanName');
    const directorName = document.getElementById('directorName');
    const instituteName = document.getElementById('instituteName');
    const systemName = document.getElementById('systemName');
    const advisorSignatureName = document.getElementById('advisorSignatureName');
    const deanSignatureName = document.getElementById('deanSignatureName');
    const directorSignatureName = document.getElementById('directorSignatureName');
    
    if (advisorName) advisorName.value = UnifiedDatabase.settings.advisorName;
    if (deanName) deanName.value = UnifiedDatabase.settings.deanName;
    if (directorName) directorName.value = UnifiedDatabase.settings.directorName;
    if (instituteName) instituteName.value = UnifiedDatabase.settings.instituteName;
    if (systemName) systemName.value = UnifiedDatabase.settings.systemName;
    if (advisorSignatureName) advisorSignatureName.value = UnifiedDatabase.settings.advisorName;
    if (deanSignatureName) deanSignatureName.value = UnifiedDatabase.settings.deanName;
    if (directorSignatureName) directorSignatureName.value = UnifiedDatabase.settings.directorName;
    
    updateFilteredStudentsTables();
}

function initializeGraduationManager() {
    graduationManager = new UnifiedGraduationManager();
    window.graduationManager = graduationManager;
}

function initializeSystem() {
    if (!checkLoginStatus()) {
        document.getElementById('loginScreen').style.display = 'block';
        document.getElementById('mainScreen').style.display = 'none';
        document.getElementById('username').value = 'admin';
        document.getElementById('password').value = '';
    }
    // ✅ تحميل الشعارات والتوقيعات المخزنة
    loadSavedLogos();
    loadSavedSignatures();
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

// ✅ تهيئة جميع المكونات بعد تحميل المكتبات
// ✅ استبدال دالة initializeAllComponents بالكامل
async function initializeAllComponents() {
    try {
        console.log('بدء تهيئة النظام...');
        
        // تهيئة المديرين أولاً
        initializeGraduationManager();
        initializeDatabase();
        initializeSystem();
        
        // تحميل Chart.js بشكل منفصل مع معالجة الأخطاء
        try {
            await ensureChartJSLoaded();
            console.log('Chart.js loaded successfully');
        } catch (chartError) {
            console.warn('Chart.js فشل التحميل، ولكن النظام سيستمر:', chartError);
            // لا نوقف النظام إذا فشل تحميل Chart.js
        }
        
        console.log('System initialized successfully');
        
    } catch (error) {
        console.error('فشل التهيئة:', error);
        // لا نعرض رسالة تنبيه هنا لتجنب الإزعاج
    }
}


// ✅ دوال مساعدة محسنة للتأكد من التحميل
function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const checkElement = () => {
            const element = document.querySelector(selector);
            if (element) {
                resolve(element);
            } else if (Date.now() - startTime >= timeout) {
                reject(new Error(`انتهى الوقت المنتظر للعنصر: ${selector}`));
            } else {
                setTimeout(checkElement, 100);
            }
        };
        checkElement();
    });
}

// ✅ دالة محسنة لتحميل بيانات الطالب
function loadStudentDataEnhanced() {
    return new Promise((resolve) => {
        const studentCode = document.getElementById('studentSelect').value;
        if (!studentCode) {
            alert('يرجى اختيار طالب أولاً');
            resolve(false);
            return;
        }
        
        const student = UnifiedDatabase.students.find(s => s.code === studentCode);
        if (student) {
            currentStudent = student;
            const rescuePlanForm = document.getElementById('rescuePlanForm');
            if (rescuePlanForm) rescuePlanForm.style.display = 'block';
            generateRescuePlanForm(student);
            resolve(true);
        } else {
            alert('الطالب غير موجود في قاعدة البيانات');
            resolve(false);
        }
    });
}

// ✅ جعل الدوال الأساسية متاحة عالمياً
window.initializeAllComponents = initializeAllComponents;
window.UnifiedDatabase = UnifiedDatabase;
window.graduationManager = graduationManager;
window.clearDatabase = clearDatabase;
window.clearCurrentAnalysis = clearCurrentAnalysis;
window.importStudentsFromFile = importStudentsFromFile;
window.importStudents = importStudents;
window.searchStudents = searchStudents;
window.clearStudentSearch = clearStudentSearch;
window.quickSearchStudent = quickSearchStudent;
window.clearQuickSearch = clearQuickSearch;
window.updateDateTime = updateDateTime;
window.scrollToTop = scrollToTop;
window.scrollToBottom = scrollToBottom;
window.login = login;
window.showMainScreen = showMainScreen;
window.logout = logout;
window.checkLoginStatus = checkLoginStatus;
window.accessSettings = accessSettings;
window.showTab = showTab;