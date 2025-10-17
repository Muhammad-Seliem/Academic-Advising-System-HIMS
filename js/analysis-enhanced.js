// ===================================================================
// نظام التحليل المحسن - كامل مع جميع التحسينات
// ===================================================================

// ===================================================================
// المتغيرات العالمية
// ===================================================================
let currentStudentCode = '';
let currentAnalyzedStudent = null;
let lastPassedCourses = [];
let lastFailedCourses = [];
let lastTotalPassedPoints = 0;
let lastHoursInfo = {};
let allStudentCourses = [];

// ===================================================================
// دوال نظام النقاط والتقديرات
// ===================================================================

// ✅ دالة حساب النقاط من الدرجة - حسب النظام الرسمي
function calculatePointsFromScore(score) {
    if (score >= 95) return 4.0;      // ممتاز A+
    if (score >= 90) return 3.7;      // ممتاز A
    if (score >= 85) return 3.3;      // جيد جداً B+
    if (score >= 80) return 3.0;      // جيد جداً B
    if (score >= 72) return 2.7;      // جيد C+
    if (score >= 65) return 2.3;      // جيد C
    if (score >= 55) return 2.2;      // مقبول D+
    if (score >= 50) return 2.0;      // مقبول D
    return 0.0;                       // راسب F
}

// ✅ دالة الحصول على التقدير من الدرجة
function getGradeFromScore(score) {
    if (score >= 95) return { grade: 'ممتاز', symbol: 'A+', points: 4.0 };
    if (score >= 90) return { grade: 'ممتاز', symbol: 'A', points: 3.7 };
    if (score >= 85) return { grade: 'جيد جداً', symbol: 'B+', points: 3.3 };
    if (score >= 80) return { grade: 'جيد جداً', symbol: 'B', points: 3.0 };
    if (score >= 72) return { grade: 'جيد', symbol: 'C+', points: 2.7 };
    if (score >= 65) return { grade: 'جيد', symbol: 'C', points: 2.3 };
    if (score >= 55) return { grade: 'مقبول', symbol: 'D+', points: 2.2 };
    if (score >= 50) return { grade: 'مقبول', symbol: 'D', points: 2.0 };
    return { grade: 'راسب', symbol: 'F', points: 0.0 };
}

// ✅ دالة حساب المعدل الحالي الحقيقي من جميع المقررات
function calculateCurrentGPA(allCourses) {
    if (!allCourses || allCourses.length === 0) return 0;
    
    let totalPoints = 0;
    let totalHours = 0;
    const hoursPerCourse = 3;
    
    allCourses.forEach(course => {
        const score = parseFloat(course.score) || 0;
        const points = calculatePointsFromScore(score);
        totalPoints += points * hoursPerCourse;
        totalHours += hoursPerCourse;
    });
    
    return totalHours > 0 ? (totalPoints / totalHours) : 0;
}

// ✅ دالة حساب المعدل بعد التحسين
function calculateImprovedGPA(allCourses, improvementCourses, targetScores) {
    if (!allCourses || allCourses.length === 0) return 0;
    
    let totalPoints = 0;
    let totalHours = 0;
    const hoursPerCourse = 3;
    
    allCourses.forEach(course => {
        let points;
        
        // التحقق إذا كان هذا المقرر يحتاج تحسين
        const improvementCourse = improvementCourses.find(ic => ic.code === course.code);
        if (improvementCourse && targetScores[course.code]) {
            // تأكيد: استبدال النقاط بالجديدة للمقررات المحسنة، ونقاط الراسب=0، مع قسمة على ساعات الجميع
            // استخدام الدرجة المستهدفة للمقرر المحسن
            points = calculatePointsFromScore(targetScores[course.code]);
        } else {
            // استخدام الدرجة الحالية
            const score = parseFloat(course.score) || 0;
            points = calculatePointsFromScore(score);
        }
        
        totalPoints += points * hoursPerCourse;
        totalHours += hoursPerCourse;
    });
    
    return totalHours > 0 ? (totalPoints / totalHours) : 0;
}

// ✅ دالة حساب تأثير التحسين المحسنة
function calculateGPAImprovement(improvementCourses, allCourses, currentGPA) {
    if (!improvementCourses || improvementCourses.length === 0) {
        return {
            afterAllImprovement: currentGPA,
            afterUrgentImprovement: currentGPA,
            totalImprovement: 0,
            urgentImprovement: 0,
            targetScoresAll: {},
            targetScoresUrgent: {}
        };
    }

    const hoursPerCourse = 3;
    const totalHours = allCourses.length * hoursPerCourse;
    
    // تحديد الدرجات المستهدفة لكل مقرر
    const targetScoresAll = {};
    const targetScoresUrgent = {};
    let totalImprovementAll = 0;
    let totalImprovementUrgent = 0;

    improvementCourses.forEach(course => {
        const currentScore = parseFloat(course.score) || 0;
        const currentPoints = calculatePointsFromScore(currentScore);
        
        // تحديد الهدف بناءً على الدرجة الحالية
        let targetScore;
        if (currentScore < 55) targetScore = 65;  // من مقبول إلى جيد
        else if (currentScore < 65) targetScore = 72; // من مقبول إلى جيد+
        else if (currentScore < 72) targetScore = 80; // من جيد إلى جيد جداً
        else targetScore = 85; // من جيد+ إلى جيد جداً+
        
        const targetPoints = calculatePointsFromScore(targetScore);
        const improvement = (targetPoints - currentPoints) * hoursPerCourse;
        
        // للتحسين الكامل
        targetScoresAll[course.code] = targetScore;
        totalImprovementAll += improvement;
        
        // للتحسين العاجل فقط (المقررات أقل من 55)
        if (currentScore < 55) {
            targetScoresUrgent[course.code] = targetScore;
            totalImprovementUrgent += improvement;
        } else {
            targetScoresUrgent[course.code] = currentScore; // تبقي كما هي
        }
    });

    // حساب المعدل بعد التحسين
    const afterAllImprovement = calculateImprovedGPA(allCourses, improvementCourses, targetScoresAll);
    const afterUrgentImprovement = calculateImprovedGPA(allCourses, improvementCourses, targetScoresUrgent);

    return {
        afterAllImprovement: Math.min(afterAllImprovement, 4.0),
        afterUrgentImprovement: Math.min(afterUrgentImprovement, 4.0),
        totalImprovement: totalImprovementAll,
        urgentImprovement: totalImprovementUrgent,
        targetScoresAll: targetScoresAll,
        targetScoresUrgent: targetScoresUrgent
    };
}

// ===================================================================
// دوال التحليل الأساسية
// ===================================================================

async function generateAnalysisReport() {
    try {
        // التأكد من تحميل Chart.js
        await ensureChartJSLoaded();
        
        if (UnifiedDatabase.students.length === 0) {
            alert('لا توجد بيانات طلاب متاحة للتحليل');
            return;
        }

        const analysisCharts = document.getElementById('analysisCharts');
        const analysisTables = document.getElementById('analysisTables');
        
        if (analysisCharts) analysisCharts.style.display = 'block';
        if (analysisTables) analysisTables.style.display = 'block';

        // إحصائيات أساسية
        const totalStudents = UnifiedDatabase.students.length;
        const averageGPA = UnifiedDatabase.students.reduce((sum, student) => sum + parseFloat(student.gpa || 0), 0) / totalStudents;
        const maxGPA = Math.max(...UnifiedDatabase.students.map(student => parseFloat(student.gpa || 0)));
        const minGPA = Math.min(...UnifiedDatabase.students.map(student => parseFloat(student.gpa || 0)));
        
        // توزيع الطلاب حسب المستوى والبرنامج
        const levelDistribution = {};
        const programDistribution = {};
        const gpaDistribution = {
            'ممتاز (3.5+)': 0,
            'جيد جدا (3.0-3.49)': 0,
            'جيد (2.5-2.99)': 0,
            'مقبول (2.0-2.49)': 0,
            'ضعيف (أقل من 2.0)': 0
        };
        
        UnifiedDatabase.students.forEach(student => {
            const level = student.level || 'غير محدد';
            const program = student.program || 'غير محدد';
            const gpa = parseFloat(student.gpa || 0);
            
            levelDistribution[level] = (levelDistribution[level] || 0) + 1;
            programDistribution[program] = (programDistribution[program] || 0) + 1;
            
            if (gpa >= 3.5) gpaDistribution['ممتاز (3.5+)']++;
            else if (gpa >= 3.0) gpaDistribution['جيد جدا (3.0-3.49)']++;
            else if (gpa >= 2.5) gpaDistribution['جيد (2.5-2.99)']++;
            else if (gpa >= 2.0) gpaDistribution['مقبول (2.0-2.49)']++;
            else gpaDistribution['ضعيف (أقل من 2.0)']++;
        });

        // عرض النتائج
        const analysisResults = document.getElementById('analysisResults');
        if (analysisResults) {
            analysisResults.innerHTML = `
                <h3>تحليل سجل الطلاب - تقرير شامل</h3>
                
                <!-- الإحصائيات -->
                <div class="stats-grid">
                    <div class="stat-card" style="background: linear-gradient(135deg, #3498db, #2980b9);">
                        <div class="stat-label">إجمالي عدد الطلاب</div>
                        <div class="stat-value">${totalStudents}</div>
                    </div>
                    <div class="stat-card" style="background: linear-gradient(135deg, #2ecc71, #27ae60);">
                        <div class="stat-label">متوسط المعدل التراكمي</div>
                        <div class="stat-value">${averageGPA.toFixed(2)}</div>
                    </div>
                    <div class="stat-card" style="background: linear-gradient(135deg, #e74c3c, #c0392b);">
                        <div class="stat-label">أعلى معدل تراكمي</div>
                        <div class="stat-value">${maxGPA.toFixed(2)}</div>
                    </div>
                    <div class="stat-card" style="background: linear-gradient(135deg, #f39c12, #e67e22);">
                        <div class="stat-label">أقل معدل تراكمي</div>
                        <div class="stat-value">${minGPA.toFixed(2)}</div>
                    </div>
                </div>

                <!-- جداول التوزيع -->
                <div class="analysis-tables-section">
                    <div class="analysis-table-container">
                        <h4>توزيع الطلاب حسب البرنامج</h4>
                        <table>
                            <tr><th>البرنامج</th><th>عدد الطلاب</th><th>النسبة المئوية</th></tr>
                            ${Object.entries(programDistribution).map(([program, count]) => `
                                <tr>
                                    <td>${program}</td>
                                    <td>${count}</td>
                                    <td>${((count / totalStudents) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                    
                    <div class="analysis-table-container">
                        <h4>توزيع الطلاب حسب المستوى الأكاديمي</h4>
                        <table>
                            <tr><th>المستوى</th><th>عدد الطلاب</th><th>النسبة المئوية</th></tr>
                            ${Object.entries(levelDistribution).map(([level, count]) => `
                                <tr>
                                    <td>${level}</td>
                                    <td>${count}</td>
                                    <td>${((count / totalStudents) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                    
                    <div class="analysis-table-container">
                        <h4>توزيع الطلاب حسب المعدل التراكمي</h4>
                        <table>
                            <tr><th>الفئة</th><th>عدد الطلاب</th><th>النسبة المئوية</th></tr>
                            ${Object.entries(gpaDistribution).map(([category, count]) => `
                                <tr>
                                    <td>${category}</td>
                                    <td>${count}</td>
                                    <td>${((count / totalStudents) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                </div>

                <!-- الرسومات البيانية -->
                <div class="chart-container">
                    <div class="chart-card"><div class="chart-title">توزيع الطلاب حسب البرنامج</div><canvas id="programChart"></canvas></div>
                    <div class="chart-card"><div class="chart-title">توزيع المعدلات التراكمية</div><canvas id="gpaChart"></canvas></div>
                    <div class="chart-card"><div class="chart-title">توزيع الطلاب حسب المستوى</div><canvas id="levelChart"></canvas></div>
                    <div class="chart-card"><div class="chart-title">المدرج التكراري للمعدلات</div><canvas id="histogramChart"></canvas></div>
                </div>
                
                <!-- الطلاب المتميزين -->
                <div class="analysis-tables-section">
                    <div class="analysis-table-container">
                        <h4>الطلاب المتميزون (المعدل التراكمي أعلى من 3.5)</h4>
                        <table class="excellent-students-table">
                            <thead>
                                <tr>
                                    <th>م</th><th>كود الطالب</th><th>اسم الطالب</th><th>المستوى</th><th>البرنامج</th><th>المعدل التراكمي</th>
                                </tr>
                            </thead>
                            <tbody id="excellentStudentsTableBody"></tbody>
                        </table>
                    </div>
                </div>

                <!-- الطلاب المحتاجون للدعم -->
                <div class="analysis-tables-section">
                    <div class="analysis-table-container">
                        <h4>طلاب إدارة الأعمال المحتاجون للدعم (المعدل أقل من 2.0)</h4>
                        <p style="color: #e74c3c; margin-bottom: 15px; font-size: 14px;">
                            <strong>ملاحظة:</strong> مرتب حسب المستوى (من الأدنى إلى الأعلى) ثم المعدل التراكمي
                        </p>
                        <table class="weak-students-table">
                            <thead>
                                <tr>
                                    <th>م</th><th>كود الطالب</th><th>اسم الطالب</th><th>المستوى</th><th>المعدل التراكمي</th><th>الساعات المنجزة</th>
                                </tr>
                            </thead>
                            <tbody id="weakBusinessStudentsTableBody"></tbody>
                        </table>
                    </div>
                    
                    <div class="analysis-table-container">
                        <h4>طلاب نظم المعلومات المحتاجون للدعم (المعدل أقل من 2.0)</h4>
                        <p style="color: #e74c3c; margin-bottom: 15px; font-size: 14px;">
                            <strong>ملاحظة:</strong> مرتب حسب المستوى (من الأدنى إلى الأعلى) ثم المعدل التراكمي
                        </p>
                        <table class="weak-students-table">
                            <thead>
                                <tr>
                                    <th>م</th><th>كود الطالب</th><th>اسم الطالب</th><th>المستوى</th><th>المعدل التراكمي</th><th>الساعات المنجزة</th>
                                </tr>
                            </thead>
                            <tbody id="weakMisStudentsTableBody"></tbody>
                        </table>
                    </div>
                </div>

                <!-- طلاب المستوى الرابع -->
                <div class="analysis-tables-section">
                    <div class="analysis-table-container">
                        <h4>طلاب المستوى الرابع - إدارة الأعمال (93 ساعة فأكثر) - لم يحققوا شروط التخرج- خطة تخرج</h4>
                        <p style="color: #e74c3c; margin-bottom: 15px;">
                            <strong>شروط التخرج المطلوبة:</strong> معدل تراكمي 2.3 فما فوق + 99 ساعة منجزة فما فوق
                        </p>
                        <table class="level4-business-table">
                            <thead>
                                <tr>
                                    <th>م</th><th>كود الطالب</th><th>اسم الطالب</th><th>المعدل التراكمي</th><th>الساعات المنجزة</th><th>الحالة</th>
                                </tr>
                            </thead>
                            <tbody id="level4BusinessTableBody"></tbody>
                        </table>
                    </div>
                    
                    <div class="analysis-table-container">
                        <h4>طلاب المستوى الرابع - نظم معلومات الأعمال (96 ساعة فأكثر) - لم يحققوا شروط التخرج- خطة تخرج</h4>
                        <p style="color: #e74c3c; margin-bottom: 15px;">
                            <strong>شروط التخرج المطلوبة:</strong> معدل تراكمي 2.3 فما فوق + 102 ساعة منجزة فما فوق
                        </p>
                        <table class="level4-mis-table">
                            <thead>
                                <tr>
                                    <th>م</th><th>كود الطالب</th><th>اسم الطالب</th><th>المعدل التراكمي</th><th>الساعات المنجزة</th><th>الحالة</th>
                                </tr>
                            </thead>
                            <tbody id="level4MisTableBody"></tbody>
                        </table>
                    </div>
                </div>
            `;

            // إنشاء المخططات البيانية وتحديث الجداول
            createCharts(programDistribution, gpaDistribution, levelDistribution);
            updateExcellentStudentsTable();
            updateWeakStudentsTable();
            updateLevel4BusinessTable();
            updateLevel4MisTable();
        }
        
    } catch (error) {
        console.error('Error generating analysis report:', error);
        alert('حدث خطأ أثناء توليد التقرير: ' + error.message);
    }
}

// ✅ إنشاء المخططات البيانية
function createCharts(programDistribution, gpaDistribution, levelDistribution) {
    try {
        // مخطط البرامج (دائري)
        const programCtx = document.getElementById('programChart');
        if (programCtx) {
            new Chart(programCtx.getContext('2d'), {
                type: 'pie',
                data: {
                    labels: Object.keys(programDistribution),
                    datasets: [{
                        data: Object.values(programDistribution),
                        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            rtl: true,
                            labels: {
                                font: {
                                    family: 'Arial',
                                    size: 12
                                }
                            }
                        },
                        title: {
                            display: true,
                            text: 'توزيع الطلاب حسب البرنامج',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                    }
                }
            });
        }

        // مخطط المعدلات (أعمدة)
        const gpaCtx = document.getElementById('gpaChart');
        if (gpaCtx) {
            new Chart(gpaCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: Object.keys(gpaDistribution),
                    datasets: [{
                        label: 'عدد الطلاب',
                        data: Object.values(gpaDistribution),
                        backgroundColor: '#2c5fa1',
                        borderColor: '#1e4a87',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'عدد الطلاب'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'فئات المعدل التراكمي'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'توزيع المعدلات التراكمية',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                    }
                }
            });
        }

        // مخطط المستويات (دائري)
        const levelCtx = document.getElementById('levelChart');
        if (levelCtx) {
            new Chart(levelCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: Object.keys(levelDistribution),
                    datasets: [{
                        data: Object.values(levelDistribution),
                        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            rtl: true
                        },
                        title: {
                            display: true,
                            text: 'توزيع الطلاب حسب المستوى',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                    }
                }
            });
        }

        // المدرج التكراري (هيستوجرام)
        const histogramCtx = document.getElementById('histogramChart');
        if (histogramCtx) {
            // تجميع المعدلات في فئات
            const gpaRanges = ['0-1', '1-1.5', '1.5-2', '2-2.5', '2.5-3', '3-3.5', '3.5-4'];
            const gpaCounts = [0, 0, 0, 0, 0, 0, 0];
            
            UnifiedDatabase.students.forEach(student => {
                const gpa = parseFloat(student.gpa || 0);
                if (gpa <= 1) gpaCounts[0]++;
                else if (gpa <= 1.5) gpaCounts[1]++;
                else if (gpa <= 2) gpaCounts[2]++;
                else if (gpa <= 2.5) gpaCounts[3]++;
                else if (gpa <= 3) gpaCounts[4]++;
                else if (gpa <= 3.5) gpaCounts[5]++;
                else gpaCounts[6]++;
            });

            new Chart(histogramCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: gpaRanges,
                    datasets: [{
                        label: 'عدد الطلاب',
                        data: gpaCounts,
                        backgroundColor: '#27ae60',
                        borderColor: '#219a52',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'عدد الطلاب'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'نطاق المعدل التراكمي'
                            }
                        }
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: 'المدرج التكراري للمعدلات',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                    }
                }
            });
        }
        
    } catch (error) {
        console.error('Error creating charts:', error);
    }
}

// ✅ تحديث جدول الطلاب المتميزين
function updateExcellentStudentsTable() {
    const excellentStudents = UnifiedDatabase.students.filter(student => {
        const gpa = parseFloat(student.gpa || 0);
        return gpa > 3.5;
    }).sort((a, b) => parseFloat(b.gpa) - parseFloat(a.gpa));
    
    const excellentTable = document.getElementById('excellentStudentsTableBody');
    if (!excellentTable) return;
    
    excellentTable.innerHTML = '';
    
    if (excellentStudents.length === 0) {
        excellentTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد بيانات للطلاب المتميزين</td></tr>';
    } else {
        excellentStudents.forEach((student, index) => {
            const row = document.createElement('tr');
            row.className = 'student-highlight';
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.code}</td>
                <td>${student.name}</td>
                <td>${student.level}</td>
                <td>${student.program}</td>
                <td><strong>${student.gpa}</strong></td>
            `;
            excellentTable.appendChild(row);
        });
    }
}

// ✅ تحديث جدول الطلاب المحتاجين للدعم
function updateWeakStudentsTable() {
    // تصفية طلاب إدارة الأعمال المحتاجين للدعم
    const weakBusinessStudents = UnifiedDatabase.students.filter(student => {
        const gpa = parseFloat(student.gpa || 0);
        const program = student.program || '';
        const level = student.level || '';
        const completedHours = parseFloat(student.completedHours) || 0;
        
        if (program !== 'إدارة الأعمال') return false;
        if (gpa >= 2.0) return false;
        
        // استبعاد طلاب المستوى الرابع الذين يظهرون في جداول المستوى الرابع
        if (level === '4' && completedHours >= 93) {
            return false;
        }
        
        return true;
    }).sort((a, b) => {
        const levelA = parseInt(a.level) || 0;
        const levelB = parseInt(b.level) || 0;
        const gpaA = parseFloat(a.gpa) || 0;
        const gpaB = parseFloat(b.gpa) || 0;
        
        if (levelA !== levelB) return levelA - levelB;
        return gpaA - gpaB;
    });
    
    // تصفية طلاب نظم المعلومات المحتاجين للدعم
    const weakMisStudents = UnifiedDatabase.students.filter(student => {
        const gpa = parseFloat(student.gpa || 0);
        const program = student.program || '';
        const level = student.level || '';
        const completedHours = parseFloat(student.completedHours) || 0;
        
        if (program !== 'نظم معلومات الأعمال') return false;
        if (gpa >= 2.0) return false;
        
        // استبعاد طلاب المستوى الرابع الذين يظهرون في جداول المستوى الرابع
        if (level === '4' && completedHours >= 96) {
            return false;
        }
        
        return true;
    }).sort((a, b) => {
        const levelA = parseInt(a.level) || 0;
        const levelB = parseInt(b.level) || 0;
        const gpaA = parseFloat(a.gpa) || 0;
        const gpaB = parseFloat(b.gpa) || 0;
        
        if (levelA !== levelB) return levelA - levelB;
        return gpaA - gpaB;
    });
    
    // تحديث جدول إدارة الأعمال
    const weakBusinessTable = document.getElementById('weakBusinessStudentsTableBody');
    if (weakBusinessTable) {
        weakBusinessTable.innerHTML = '';
        
        if (weakBusinessStudents.length === 0) {
            weakBusinessTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد بيانات لطلاب إدارة الأعمال المحتاجين للدعم</td></tr>';
        } else {
            weakBusinessStudents.forEach((student, index) => {
                const row = document.createElement('tr');
                row.className = 'student-warning';
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${student.code}</td>
                    <td>${student.name}</td>
                    <td>${student.level}</td>
                    <td><strong style="color: #e74c3c;">${student.gpa}</strong></td>
                    <td>${student.completedHours || 0}</td>
                `;
                weakBusinessTable.appendChild(row);
            });
        }
    }
    
    // تحديث جدول نظم المعلومات
    const weakMisTable = document.getElementById('weakMisStudentsTableBody');
    if (weakMisTable) {
        weakMisTable.innerHTML = '';
        
        if (weakMisStudents.length === 0) {
            weakMisTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد بيانات لطلاب نظم المعلومات المحتاجين للدعم</td></tr>';
        } else {
            weakMisStudents.forEach((student, index) => {
                const row = document.createElement('tr');
                row.className = 'student-warning';
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${student.code}</td>
                    <td>${student.name}</td>
                    <td>${student.level}</td>
                    <td><strong style="color: #e74c3c;">${student.gpa}</strong></td>
                    <td>${student.completedHours || 0}</td>
                `;
                weakMisTable.appendChild(row);
            });
        }
    }
}

// ✅ تحديث جدول طلاب المستوى الرابع - إدارة الأعمال
function updateLevel4BusinessTable() {
    const level4BusinessStudents = UnifiedDatabase.students.filter(student => {
        const level = student.level || '';
        const program = student.program || '';
        const completedHours = parseFloat(student.completedHours) || 0;
        const gpa = parseFloat(student.gpa) || 0;
        
        const meetsGraduationRequirements = (gpa >= 2.3 && completedHours >= 99);
        
        return level === '4' && 
               program === 'إدارة الأعمال' && 
               !meetsGraduationRequirements && 
               completedHours >= 93;
    }).sort((a, b) => parseFloat(b.completedHours) - parseFloat(a.completedHours));
    
    const level4BusinessTable = document.getElementById('level4BusinessTableBody');
    if (!level4BusinessTable) return;
    
    level4BusinessTable.innerHTML = '';
    
    if (level4BusinessStudents.length === 0) {
        level4BusinessTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد بيانات لطلاب المستوى الرابع في إدارة الأعمال الذين لم يحققوا شروط التخرج (93 ساعة فأكثر)</td></tr>';
    } else {
        level4BusinessStudents.forEach((student, index) => {
            const gpa = parseFloat(student.gpa) || 0;
            const completedHours = parseFloat(student.completedHours) || 0;
            
            let status = '';
            let statusColor = '';
            
            if (gpa < 2.3 && completedHours < 99) {
                status = 'يحتاج تحسين المعدل والساعات';
                statusColor = '#e74c3c';
            } else if (gpa < 2.3) {
                status = 'يحتاج تحسين المعدل فقط';
                statusColor = '#f39c12';
            } else if (completedHours < 99) {
                status = 'يحتاج إكمال الساعات فقط';
                statusColor = '#3498db';
            }
            
            const row = document.createElement('tr');
            row.className = 'student-warning';
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.code}</td>
                <td>${student.name}</td>
                <td><strong>${student.gpa}</strong></td>
                <td><strong>${student.completedHours || 0}</strong></td>
                <td style="color: ${statusColor}; font-weight: bold;">${status}</td>
            `;
            level4BusinessTable.appendChild(row);
        });
    }
}

// ✅ تحديث جدول طلاب المستوى الرابع - نظم معلومات الأعمال
function updateLevel4MisTable() {
    const level4MisStudents = UnifiedDatabase.students.filter(student => {
        const level = student.level || '';
        const program = student.program || '';
        const completedHours = parseFloat(student.completedHours) || 0;
        const gpa = parseFloat(student.gpa) || 0;
        
        const meetsGraduationRequirements = (gpa >= 2.3 && completedHours >= 102);
        
        return level === '4' && 
               program === 'نظم معلومات الأعمال' && 
               !meetsGraduationRequirements && 
               completedHours >= 96;
    }).sort((a, b) => parseFloat(b.completedHours) - parseFloat(a.completedHours));
    
    const level4MisTable = document.getElementById('level4MisTableBody');
    if (!level4MisTable) return;
    
    level4MisTable.innerHTML = '';
    
    if (level4MisStudents.length === 0) {
        level4MisTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد بيانات لطلاب المستوى الرابع في نظم معلومات الأعمال الذين لم يحققوا شروط التخرج (96 ساعة فأكثر)</td></tr>';
    } else {
        level4MisStudents.forEach((student, index) => {
            const gpa = parseFloat(student.gpa) || 0;
            const completedHours = parseFloat(student.completedHours) || 0;
            
            let status = '';
            let statusColor = '';
            
            if (gpa < 2.3 && completedHours < 102) {
                status = 'يحتاج تحسين المعدل والساعات';
                statusColor = '#e74c3c';
            } else if (gpa < 2.3) {
                status = 'يحتاج تحسين المعدل فقط';
                statusColor = '#f39c12';
            } else if (completedHours < 102) {
                status = 'يحتاج إكمال الساعات فقط';
                statusColor = '#3498db';
            }
            
            const row = document.createElement('tr');
            row.className = 'student-warning';
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.code}</td>
                <td>${student.name}</td>
                <td><strong>${student.gpa}</strong></td>
                <td><strong>${student.completedHours || 0}</strong></td>
                <td style="color: ${statusColor}; font-weight: bold;">${status}</td>
            `;
            level4MisTable.appendChild(row);
        });
    }
}

// ===================================================================
// دوال المقررات المرشحة للتحسين
// ===================================================================

// ✅ دالة عرض جميع المقررات المرشحة للتحسين
function showAllImprovementCourses() {
    if (!currentAnalyzedStudent || !lastPassedCourses || lastPassedCourses.length === 0) {
        alert('يرجى تحليل سجل طالب أولاً من قسم "اختر سجل الطالب"');
        return;
    }

    const improvementCourses = lastPassedCourses.filter(course => {
        const score = parseFloat(course.score) || 0;
        return score < 60 && score >= 50;
    });

    if (improvementCourses.length === 0) {
        alert('🎉 لا توجد مقررات ناجحة بدرجات أقل من 60 تحتاج للتحسين');
        return;
    }

    const dbStudent = UnifiedDatabase.students.find(s => s.code === currentAnalyzedStudent.code);
    const currentStudent = dbStudent || currentAnalyzedStudent;
    
    const currentGPA = calculateCurrentGPA(allStudentCourses);
    const completedHours = allStudentCourses.length * 3;

    const improvementImpact = calculateGPAImprovement(improvementCourses, allStudentCourses, currentGPA);

    let modalHTML = `
        <div id="allImprovementModal" class="modal" style="display: flex;">
            <div class="modal-content" style="max-width: 95%; max-height: 85vh; overflow: auto;">
                <div class="modal-header">
                    <h2>📊 جميع المقررات المرشحة للتحسين - تحليل مفصل</h2>
                    <button class="modal-close" onclick="closeAllImprovementModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <!-- معلومات الطالب - تصميم محسن -->
                    <div class="student-info-section-improved">
                        <h3 style="text-align: center; margin-bottom: 15px; color: #2c3e50;">معلومات الطالب</h3>
                        <div class="student-info-grid-improved">
                            <div class="info-card" style="background: linear-gradient(135deg, #FF6B6B, #EE5A52);">
                                <div class="info-icon">👤</div>
                                <div class="info-content">
                                    <div class="info-label">اسم الطالب</div>
                                    <div class="info-value">${currentStudent.name || 'غير محدد'}</div>
                                </div>
                            </div>
                            <div class="info-card" style="background: linear-gradient(135deg, #48DBFB, #00BBE5);">
                                <div class="info-icon">🆔</div>
                                <div class="info-content">
                                    <div class="info-label">كود الطالب</div>
                                    <div class="info-value">${currentStudent.code || 'غير محدد'}</div>
                                </div>
                            </div>
                            <div class="info-card" style="background: linear-gradient(135deg, #2ECC71, #27AE60);">
                                <div class="info-icon">📊</div>
                                <div class="info-content">
                                    <div class="info-label">المعدل الحالي</div>
                                    <div class="info-value">${currentGPA.toFixed(2)}</div>
                                </div>
                            </div>
                            <div class="info-card" style="background: linear-gradient(135deg, #9B59B6, #8E44AD);">
                                <div class="info-icon">⏱️</div>
                                <div class="info-content">
                                    <div class="info-label">إجمالي الساعات</div>
                                    <div class="info-value">${completedHours}</div>
                                </div>
                            </div>
                            <div class="info-card" style="background: linear-gradient(135deg, #F39C12, #E67E22);">
                                <div class="info-icon">📚</div>
                                <div class="info-content">
                                    <div class="info-label">عدد المقررات</div>
                                    <div class="info-value">${allStudentCourses.length}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- تأثير التحسين -->
                    <div class="improvement-impact" style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-right: 4px solid #27ae60;">
                        <h3 style="color: #2c3e50; margin-bottom: 15px;">📈 تأثير التحسين على المعدل التراكمي</h3>
                        
                          <div class="impact-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">
                            <div class="impact-card" style="background: white; padding: 15px; border-radius: 8px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border: 2px solid #e74c3c;">
                                <div style="font-size: 14px; color: #666;">المعدل الحالي</div>
                                <div style="font-size: 24px; font-weight: bold; color: #e74c3c;">${currentGPA.toFixed(2)}</div>
                                <div style="font-size: 12px; color: #666;">من ${allStudentCourses.length} مقرر</div>
                            </div>
                            <div class="impact-card" style="background: white; padding: 15px; border-radius: 8px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border: 2px solid #27ae60;">
                                <div style="font-size: 14px; color: #666;">بعد تحسين ${improvementCourses.length} مقرر</div>
                                <div style="font-size: 24px; font-weight: bold; color: #27ae60;">${improvementImpact.afterAllImprovement.toFixed(2)}</div>
                                <div style="font-size: 12px; color: #27ae60;">(+${(improvementImpact.afterAllImprovement - currentGPA).toFixed(2)})</div>
                            </div>
                            <div class="impact-card" style="background: white; padding: 15px; border-radius: 8px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border: 2px solid #f39c12;">
                                <div style="font-size: 14px; color: #666;">بعد تحسين ${improvementCourses.filter(c => parseFloat(c.score) < 55).length} مقرر عاجل</div>
                                <div style="font-size: 24px; font-weight: bold; color: #f39c12;">${improvementImpact.afterUrgentImprovement.toFixed(2)}</div>
                                <div style="font-size: 12px; color: #f39c12;">(+${(improvementImpact.afterUrgentImprovement - currentGPA).toFixed(2)})</div>
                            </div>
                        </div>
                    </div>

                    <!-- إحصائيات سريعة -->
                    <div class="improvement-stats">
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 20px;">
                            <div class="stat-card" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52); color: white; padding: 15px; border-radius: 8px; text-align: center;">
                                <div class="stat-label">إجمالي المقررات</div>
                                <div class="stat-value">${improvementCourses.length}</div>
                            </div>
                            <div class="stat-card" style="background: linear-gradient(135deg, #e74c3c, #c0392b); color: white; padding: 15px; border-radius: 8px; text-align: center;">
                                <div class="stat-label">تحسين عاجل</div>
                                <div class="stat-value">${improvementCourses.filter(c => parseFloat(c.score) < 55).length}</div>
                            </div>
                            <div class="stat-card" style="background: linear-gradient(135deg, #f39c12, #e67e22); color: white; padding: 15px; border-radius: 8px; text-align: center;">
                                <div class="stat-label">تحسين مهم</div>
                                <div class="stat-value">${improvementCourses.filter(c => parseFloat(c.score) >= 55 && parseFloat(c.score) < 65).length}</div>
                            </div>
                            <div class="stat-card" style="background: linear-gradient(135deg, #27ae60, #219a52); color: white; padding: 15px; border-radius: 8px; text-align: center;">
                                <div class="stat-label">تحسين مستحب</div>
                                <div class="stat-value">${improvementCourses.filter(c => parseFloat(c.score) >= 65).length}</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- جدول المقررات التفصيلي -->
                    <table class="detailed-improvement-table" style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                        <thead>
                            <tr style="background: #2c3e50; color: white;">
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">م</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">كود المقرر</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">اسم المقرر</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">الدرجة الحالية</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">الدرجة المستهدفة</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">التقدير الحالي</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">التقدير المستهدف</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">النقاط الحالية</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">النقاط المستهدفة</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">التحسين المتوقع</th>
                                <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">أولوية التحسين</th>
                            </tr>
                        </thead>
                        <tbody>
    `;

    improvementCourses.sort((a, b) => parseFloat(a.score) - parseFloat(b.score)).forEach((course, index) => {
        const currentScore = parseFloat(course.score) || 0;
        const currentPoints = calculatePointsFromScore(currentScore);
        const targetScore = improvementImpact.targetScoresAll[course.code];
        const targetPoints = calculatePointsFromScore(targetScore);
        const hoursPerCourse = 3;
        const improvement = (targetPoints - currentPoints) * hoursPerCourse;
        
        let status, priority, priorityColor;
        
        if (currentScore < 55) {
            status = 'تحسين عاجل';
            priority = 'عالية';
            priorityColor = '#e74c3c';
        } else if (currentScore < 65) {
            status = 'تحسين مهم';
            priority = 'متوسطة';
            priorityColor = '#f39c12';
        } else {
            status = 'تحسين مستحب';
            priority = 'منخفضة';
            priorityColor = '#27ae60';
        }

        modalHTML += `
            <tr class="improvement-detail-row" style="background: ${index % 2 === 0 ? '#f8f9fa' : 'white'};">
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${index + 1}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-weight: bold;">${course.code}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${course.name}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: ${priorityColor}; font-weight: bold;">${course.score}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: #27ae60; font-weight: bold;">${targetScore}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${course.grade}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: #27ae60;">${getGradeFromScore(targetScore).grade}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${(currentPoints * 3).toFixed(1)}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: #27ae60;">${(targetPoints * 3).toFixed(1)}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: #27ae60; font-weight: bold;">
                    +${improvement.toFixed(1)}<br>
                    <small style="font-size: 10px; color: #666;">(فرق ${(targetPoints - currentPoints).toFixed(1)} × 3 ساعات)</small>
                </td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: ${priorityColor}; font-weight: bold;">${priority}</td>
            </tr>
        `;
    });

    modalHTML += `
                        </tbody>
                    </table>
                    
                    <!-- توصيات التحسين -->
                    <div class="improvement-recommendations" style="background: #f0f8ff; padding: 20px; border-radius: 10px; margin-top: 20px; border-right: 4px solid #3498db;">
                        <h3 style="color: #2c3e50; margin-bottom: 15px;">🎯 خطة التحسين الموصى بها</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 15px;">
                            <div class="recommendation-card" style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #e74c3c;">
                                <h4 style="color: #e74c3c; margin-bottom: 10px;">🔴 المقررات ذات الأولوية العالية (أقل من 55)</h4>
                                <p style="margin: 5px 0;">• مراجعة مكثفة وجلسات تقوية أسبوعية</p>
                                <p style="margin: 5px 0;">• متابعة مباشرة مع أعضاء هيئة التدريس</p>
                            </div>
                            <div class="recommendation-card" style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #f39c12;">
                                <h4 style="color: #f39c12; margin-bottom: 10px;">🟡 المقررات ذات الأولوية المتوسطة (55-65)</h4>
                                <p style="margin: 5px 0;">• مراجعة إضافية وحل تمارين</p>
                                <p style="margin: 5px 0;">• تدريبات عملية وجلسات مراجعة</p>
                            </div>
                            <div class="recommendation-card" style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #27ae60;">
                                <h4 style="color: #27ae60; margin-bottom: 10px;">🟢 المقررات ذات الأولوية المنخفضة (65+)</h4>
                                <p style="margin: 5px 0;">• مراجعة سريعة قبل الامتحانات</p>
                                <p style="margin: 5px 0;">• تحسين مستحب لرفع المعدل التراكمي</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
                    <div class="impact-summary" style="color: #666; font-size: 14px;">
                        <strong>ملخص التأثير:</strong> تحسين ${improvementCourses.length} مقرر سيرفع المعدل من ${currentGPA.toFixed(2)} إلى ${improvementImpact.afterAllImprovement.toFixed(2)} (+${(improvementImpact.afterAllImprovement - currentGPA).toFixed(2)})
                    </div>
                    <div class="modal-actions" style="display: flex; gap: 10px;">
                        <button onclick="closeAllImprovementModal()" class="clear-db-btn">إغلاق</button>
                        <button onclick="exportImprovementCourses()" class="auto-fill-btn" style="background: linear-gradient(135deg, #667eea, #764ba2);">
                            <i class="fas fa-file-export"></i> تصدير التقرير
                        </button>
                        <button onclick="printImprovementCourses()" class="auto-fill-btn">
                            <i class="fas fa-print"></i> طباعة التقرير
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// ✅ دالة إغلاق المودال
function closeAllImprovementModal() {
    const modal = document.getElementById('allImprovementModal');
    if (modal) modal.remove();
}

// ===================================================================
// دوال التصدير والطباعة
// ===================================================================

// ✅ دالة التصدير
function exportImprovementCourses() {
    if (!currentAnalyzedStudent || !lastPassedCourses) {
        alert('لا توجد بيانات للمقررات المرشحة للتحسين. يرجى تحليل سجل طالب أولاً.');
        return;
    }

    const improvementCourses = lastPassedCourses.filter(course => {
        const score = parseFloat(course.score) || 0;
        return score < 60 && score >= 50;
    });

    if (improvementCourses.length === 0) {
        alert('لا توجد مقررات للتصدير');
        return;
    }

    const currentGPA = calculateCurrentGPA(allStudentCourses);
    const improvementImpact = calculateGPAImprovement(improvementCourses, allStudentCourses, currentGPA);

    try {
        // بيانات الطالب
        const studentExportData = [{
            'اسم الطالب': currentAnalyzedStudent.name || 'غير محدد',
            'كود الطالب': currentAnalyzedStudent.code || 'غير محدد',
            'المعدل التراكمي الحالي': currentGPA.toFixed(2),
            'المعدل المتوقع بعد التحسين': improvementImpact.afterAllImprovement.toFixed(2),
            'التحسين المتوقع': (improvementImpact.afterAllImprovement - currentGPA).toFixed(2),
            'عدد المقررات المرشحة': improvementCourses.length,
            'إجمالي الساعات': (allStudentCourses.length * 3),
            'تاريخ التحليل': new Date().toLocaleDateString('ar-EG')
        }];

        // بيانات المقررات
        const coursesData = improvementCourses.map((course, index) => {
            const currentScore = parseFloat(course.score) || 0;
            const currentPoints = calculatePointsFromScore(currentScore);
            const targetScore = improvementImpact.targetScoresAll[course.code];
            const targetPoints = calculatePointsFromScore(targetScore);
            const improvement = (targetPoints - currentPoints) * 3;
            
            let priority;
            if (currentScore < 55) priority = 'عالية';
            else if (currentScore < 65) priority = 'متوسطة';
            else priority = 'منخفضة';

            return {
                'م': index + 1,
                'كود المقرر': course.code,
                'اسم المقرر': course.name,
                'الدرجة الحالية': course.score,
                'الدرجة المستهدفة': targetScore,
                'التقدير الحالي': course.grade,
                'التقدير المستهدف': getGradeFromScore(targetScore).grade,
                'النقاط الحالية': currentPoints.toFixed(1),
                'النقاط المستهدفة': targetPoints.toFixed(1),
                'التحسين المتوقع': `+${improvement.toFixed(1)}`,
                'أولوية التحسين': priority
            };
        });

        const workbook = XLSX.utils.book_new();
        
        // ورقة بيانات الطالب
        const studentWorksheet = XLSX.utils.json_to_sheet(studentExportData);
        XLSX.utils.book_append_sheet(workbook, studentWorksheet, 'بيانات الطالب');
        
        // ورقة المقررات
        const coursesWorksheet = XLSX.utils.json_to_sheet(coursesData);
        XLSX.utils.book_append_sheet(workbook, coursesWorksheet, 'المقررات المرشحة');

        XLSX.writeFile(workbook, `تقرير_التحسين_${currentAnalyzedStudent.code}_${new Date().toISOString().split('T')[0]}.xlsx`);
        
        alert('تم تصدير التقرير المفصل بنجاح');
        
    } catch (error) {
        console.error('Error exporting improvement courses:', error);
        alert('حدث خطأ أثناء التصدير: ' + error.message);
    }
}

// ✅ دالة الطباعة المحسنة بشكل كامل
// ✅ دالة الطباعة المحسنة بشكل كامل
// ✅ دالة الطباعة المحسنة بشكل كامل
function printImprovementCourses() {
    const modal = document.getElementById('allImprovementModal');
    if (!modal) {
        alert('لا توجد بيانات للطباعة');
        return;
    }

    try {
        // نسخ محتوى المودال بالكامل مع الاحتفاظ بالألوان والتنسيق
        const modalContent = modal.querySelector('.modal-content').cloneNode(true);
        
        // إزالة أزرار الإجراءات من النسخة المطبوعة
        const modalFooter = modalContent.querySelector('.modal-footer');
        if (modalFooter) {
            modalFooter.remove();
        }

        // إزالة زر الإغلاق من النسخة المطبوعة
        const modalClose = modalContent.querySelector('.modal-close');
        if (modalClose) {
            modalClose.remove();
        }

        // الحصول على الشعارات واسم المعهد من localStorage أو استخدام القيم الافتراضية
        const instituteName = UnifiedDatabase.settings.instituteName || 'المعهد العالي للدراسات التكنولوجية بقابس';
        const ministryLogo = localStorage.getItem('ministryLogo') || '';
        const instituteLogo = localStorage.getItem('instituteLogo') || '';

        // إنشاء محتوى طباعة جديد بدون أي عناصر متحركة
        const printContent = document.createElement('div');
        printContent.className = 'print-content';
        
        // نسخ الأقسام الأساسية
        const studentInfo = modalContent.querySelector('.student-info-section-improved');
        const improvementImpact = modalContent.querySelector('.improvement-impact');
        const improvementStats = modalContent.querySelector('.improvement-stats');
        const coursesTable = modalContent.querySelector('.detailed-improvement-table');
        const recommendations = modalContent.querySelector('.improvement-recommendations');
        const impactSummary = modalContent.querySelector('.impact-summary');

        if (studentInfo) printContent.appendChild(studentInfo.cloneNode(true));
        if (improvementImpact) printContent.appendChild(improvementImpact.cloneNode(true));
        if (improvementStats) printContent.appendChild(improvementStats.cloneNode(true));
        
        // إصلاح الجدول - إزالة أي خصائص تمنع الطباعة الكاملة
        if (coursesTable) {
            const tableClone = coursesTable.cloneNode(true);
            // إزالة أي أنماط تسبب التمرير أو التثبيت
            tableClone.style.position = 'static';
            tableClone.style.overflow = 'visible';
            tableClone.style.height = 'auto';
            tableClone.style.maxHeight = 'none';
            tableClone.style.display = 'table';
            
            // إزالة أي خصائص sticky من الرأس
            const thead = tableClone.querySelector('thead');
            if (thead) {
                const thElements = thead.querySelectorAll('th');
                thElements.forEach(th => {
                    th.style.position = 'static';
                    th.style.top = 'auto';
                    th.style.zIndex = 'auto';
                });
            }
            
            printContent.appendChild(tableClone);
        }
        
        if (recommendations) printContent.appendChild(recommendations.cloneNode(true));
        if (impactSummary) {
            const summaryClone = impactSummary.cloneNode(true);
            printContent.appendChild(summaryClone);
        }

        let printHTML = `
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>تقرير المقررات المرشحة للتحسين</title>
                <style>
                    /* أنماط الطباعة - إزالة الهوامش فقط */
                    @media print {
                        @page {
                            size: A4 landscape;
                            margin: 0;
                            padding: 0;
                        }
                        
                        body {
                            font-family: 'Arial', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                            margin: 0;
                            padding: 0;
                            background: white;
                            color: black;
                            direction: rtl;
                            font-size: 12px;
                            line-height: 1.4;
                            width: 100%;
                            height: auto;
                        }
                        
                        /* ترويسة الطباعة */
                        .print-header {
                            background: linear-gradient(135deg, #2c3e50, #34495e);
                            color: white;
                            padding: 15px 20px;
                            margin: 0;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            border-bottom: 3px solid #3498db;
                        }
                        
                        .print-logos {
                            display: flex;
                            align-items: center;
                            gap: 20px;
                        }
                        
                        .print-logo {
                            max-height: 60px;
                            max-width: 120px;
                        }
                        
                        .print-title {
                            text-align: center;
                            flex: 1;
                        }
                        
                        .print-title h1 {
                            margin: 0;
                            font-size: 22px;
                            font-weight: bold;
                            color: white;
                        }
                        
                        .print-title h2 {
                            margin: 5px 0 0 0;
                            font-size: 16px;
                            color: #ecf0f1;
                        }
                        
                        /* محتوى الطباعة */
                        .print-content {
                            padding: 20px;
                            margin: 0;
                            width: 100%;
                            height: auto;
                        }
                        
                        /* الاحتفاظ بجميع الألوان والتنسيقات الأصلية */
                        .student-info-section-improved {
                            background: #f8f9fa !important;
                            padding: 20px !important;
                            border-radius: 15px !important;
                            margin-bottom: 20px !important;
                            border: 2px solid #e9ecef !important;
                            width: 100% !important;
                        }
                        
                        .student-info-grid-improved {
                            display: grid !important;
                            grid-template-columns: repeat(5, 1fr) !important;
                            gap: 15px !important;
                            margin-top: 15px !important;
                            width: 100% !important;
                        }
                        
                        .info-card {
                            color: white !important;
                            padding: 15px !important;
                            border-radius: 12px !important;
                            text-align: center !important;
                            display: flex !important;
                            align-items: center !important;
                            gap: 12px !important;
                            box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
                            min-height: 80px !important;
                        }
                        
                        .info-icon {
                            font-size: 24px !important;
                            flex-shrink: 0 !important;
                        }
                        
                        .info-content {
                            flex: 1 !important;
                            text-align: right !important;
                        }
                        
                        .info-label {
                            font-size: 12px !important;
                            margin-bottom: 6px !important;
                            opacity: 0.9 !important;
                            font-weight: 500 !important;
                        }
                        
                        .info-value {
                            font-size: 16px !important;
                            font-weight: bold !important;
                            line-height: 1.2 !important;
                        }
                        
                        /* الاحتفاظ بألوان البطاقات */
                        .info-card:nth-child(1) {
                            background: linear-gradient(135deg, #FF6B6B, #EE5A52) !important;
                        }
                        
                        .info-card:nth-child(2) {
                            background: linear-gradient(135deg, #48DBFB, #00BBE5) !important;
                        }
                        
                        .info-card:nth-child(3) {
                            background: linear-gradient(135deg, #2ECC71, #27AE60) !important;
                        }
                        
                        .info-card:nth-child(4) {
                            background: linear-gradient(135deg, #9B59B6, #8E44AD) !important;
                        }
                        
                        .info-card:nth-child(5) {
                            background: linear-gradient(135deg, #F39C12, #E67E22) !important;
                        }
                        
                        /* الاحتفاظ بتنسيق تأثير التحسين */
                        .improvement-impact {
                            background: #f8f9fa !important;
                            padding: 20px !important;
                            border-radius: 10px !important;
                            margin-bottom: 20px !important;
                            border-right: 4px solid #27ae60 !important;
                            width: 100% !important;
                        }
                        
                        .impact-grid {
                            display: grid !important;
                            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)) !important;
                            gap: 15px !important;
                        }
                        
                        .impact-card {
                            background: white !important;
                            padding: 15px !important;
                            border-radius: 8px !important;
                            text-align: center !important;
                            box-shadow: 0 2px 10px rgba(0,0,0,0.1) !important;
                        }
                        
                        .impact-card:nth-child(1) {
                            border: 2px solid #e74c3c !important;
                        }
                        
                        .impact-card:nth-child(2) {
                            border: 2px solid #27ae60 !important;
                        }
                        
                        .impact-card:nth-child(3) {
                            border: 2px solid #f39c12 !important;
                        }
                        
                        /* الاحتفاظ بتنسيق الإحصائيات */
                        .improvement-stats .stat-card:nth-child(1) {
                            background: linear-gradient(135deg, #ff6b6b, #ee5a52) !important;
                        }
                        
                        .improvement-stats .stat-card:nth-child(2) {
                            background: linear-gradient(135deg, #e74c3c, #c0392b) !important;
                        }
                        
                        .improvement-stats .stat-card:nth-child(3) {
                            background: linear-gradient(135deg, #f39c12, #e67e22) !important;
                        }
                        
                        .improvement-stats .stat-card:nth-child(4) {
                            background: linear-gradient(135deg, #27ae60, #219a52) !important;
                        }
                        
                        /* جدول ثابت بدون أي حركة أو تمرير */
                        .detailed-improvement-table {
                            width: 100% !important;
                            border-collapse: collapse !important;
                            margin: 20px 0 !important;
                            font-size: 10px !important;
                            box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
                            border: 1px solid #ddd !important;
                            display: table !important;
                            position: static !important;
                            overflow: visible !important;
                            height: auto !important;
                            max-height: none !important;
                        }
                        
                        .detailed-improvement-table thead {
                            display: table-header-group !important;
                            background: #2c3e50 !important;
                        }
                        
                        .detailed-improvement-table th {
                            background: #2c3e50 !important;
                            color: white !important;
                            padding: 8px 4px !important;
                            border: 1px solid #1a252f !important;
                            text-align: center !important;
                            font-weight: bold !important;
                            font-size: 9px !important;
                            position: static !important;
                            top: auto !important;
                            z-index: auto !important;
                        }
                        
                        .detailed-improvement-table td {
                            padding: 6px 3px !important;
                            border: 1px solid #ddd !important;
                            text-align: center !important;
                            font-size: 8px !important;
                        }
                        
                        .detailed-improvement-table tr {
                            page-break-inside: avoid !important;
                        }
                        
                        .detailed-improvement-table tbody tr:nth-child(even) {
                            background: #f8f9fa !important;
                        }
                        
                        /* الاحتفاظ بتلوين الأولويات */
                        .priority-high {
                            color: #e74c3c !important;
                            font-weight: bold !important;
                        }
                        
                        .priority-medium {
                            color: #f39c12 !important;
                            font-weight: bold !important;
                        }
                        
                        .priority-low {
                            color: #27ae60 !important;
                            font-weight: bold !important;
                        }
                        
                        /* الاحتفاظ بتنسيق التوصيات */
                        .improvement-recommendations {
                            background: #f0f8ff !important;
                            padding: 20px !important;
                            border-radius: 10px !important;
                            margin-top: 20px !important;
                            border-right: 4px solid #3498db !important;
                            width: 100% !important;
                        }
                        
                        .recommendation-card:nth-child(1) {
                            border-left: 4px solid #e74c3c !important;
                        }
                        
                        .recommendation-card:nth-child(2) {
                            border-left: 4px solid #f39c12 !important;
                        }
                        
                        .recommendation-card:nth-child(3) {
                            border-left: 4px solid #27ae60 !important;
                        }
                        
                        /* إخفاء العناصر غير المرغوبة في الطباعة */
                        .modal-close, .modal-footer, .no-print {
                            display: none !important;
                        }
                        
                        /* تحسينات للطباعة */
                        * {
                            -webkit-print-color-adjust: exact !important;
                            color-adjust: exact !important;
                        }
                        
                        /* السماح بقطع المحتوى بين الصفحات بشكل طبيعي */
                        .print-content {
                            page-break-inside: auto;
                        }
                        
                        .detailed-improvement-table {
                            page-break-inside: auto;
                        }
                        
                        .detailed-improvement-table tr {
                            page-break-inside: auto;
                            page-break-after: auto;
                        }
                    }
                    
                    /* أنماط الشاشة للعرض */
                    body {
                        margin: 0;
                        padding: 0;
                        background: white;
                        width: 100%;
                        height: auto;
                    }
                    
                    .print-container {
                        width: 100%;
                        height: auto;
                        min-height: 100vh;
                    }
                </style>
            </head>
            <body>
                <div class="print-container">
                    <!-- ترويسة الطباعة -->
                    <div class="print-header">
                        <div class="print-logos">
                            ${ministryLogo ? `<img src="${ministryLogo}" class="print-logo" alt="شعار الوزارة">` : ''}
                        </div>
                        <div class="print-title">
                            <h1>${instituteName}</h1>
                            <h2>تقرير المقررات المرشحة للتحسين - تحليل مفصل</h2>
                        </div>
                        <div class="print-logos">
                            ${instituteLogo ? `<img src="${instituteLogo}" class="print-logo" alt="شعار المعهد">` : ''}
                        </div>
                    </div>
                    ${printContent.outerHTML}
                </div>
            </body>
            </html>
        `;

        // إنشاء نافذة طباعة
        const printWindow = window.open('', '_blank', 'width=1200,height=800');
        if (!printWindow) {
            alert('يرجى السماح بالنوافذ المنبثقة للطباعة');
            return;
        }
        
        printWindow.document.write(printHTML);
        printWindow.document.close();

        // الانتظار لتحميل المحتوى ثم الطباعة
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            
            // إغلاق النافذة بعد الطباعة
            setTimeout(() => {
                printWindow.close();
            }, 1000);
        }, 1000);

    } catch (error) {
        console.error('Error in printImprovementCourses:', error);
        alert('حدث خطأ أثناء الطباعة: ' + error.message);
    }
}


// ===================================================================
// دوال مساعدة
// ===================================================================

// ✅ دالة التأكد من تحميل Chart.js
// ✅ تحسين دالة تحميل Chart.js
function ensureChartJSLoaded() {
    return new Promise((resolve, reject) => {
        if (typeof Chart !== 'undefined') {
            console.log('Chart.js محمل مسبقاً');
            resolve();
            return;
        }

        // إذا كان Chart.js محمل بالفعل في الصفحة
        if (window.Chart) {
            console.log('Chart.js موجود في النافذة العالمية');
            resolve();
            return;
        }

        console.log('جاري تحميل Chart.js...');
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = () => {
            console.log('✅ Chart.js تم تحميله بنجاح');
            // تأخير بسيط للتأكد من التهيئة
            setTimeout(resolve, 100);
        };
        script.onerror = (error) => {
            console.error('❌ فشل تحميل Chart.js:', error);
            // نحل الوعد حتى مع الفشل لنستمر في العمل
            resolve();
        };
        document.head.appendChild(script);
    });
}

// ✅ نظام استعادة الجلسة المحسّن
function initializeSystemState() {
    console.log('بدء استعادة حالة النظام...');
    
    // التحقق من حالة التسجيل أولاً
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    console.log('حالة التسجيل في الاستعادة:', isLoggedIn);
    
    if (isLoggedIn === 'true') {
        console.log('✅ استعادة الجلسة النشطة');
        // عرض الشاشة الرئيسية فوراً
        setTimeout(() => {
            showMainScreen();
            
            // محاولة استعادة البيانات المحفوظة
            try {
                const stateRestored = restoreSystemState();
                if (stateRestored) {
                    console.log('✅ تم استعادة حالة النظام');
                }
            } catch (stateError) {
                console.warn('⚠️ فشل استعادة حالة النظام:', stateError);
            }
            
        }, 100);
    } else {
        console.log('❌ لا توجد جلسة نشطة');
    }
}

// ✅ استبدال event listener الحالي
document.addEventListener('DOMContentLoaded', function() {
    console.log('🏁 الصفحة محملة بالكامل - بدء التهيئة');
    
    // بدء استعادة الجلسة أولاً
    initializeSystemState();
    
    // ثم تهيئة المكونات الأخرى
    setTimeout(() => {
        initializeAllComponents().then(() => {
            console.log('✅ جميع المكونات مهيأة بنجاح');
        }).catch(error => {
            console.warn('⚠️ بعض المكونات لم تهيأ بشكل كامل:', error);
        });
    }, 500);
});

// ✅ دالة مسح التحليل الحالي
function clearCurrentAnalysis() {
    const analysisCharts = document.getElementById('analysisCharts');
    const analysisTables = document.getElementById('analysisTables');
    const analysisResults = document.getElementById('analysisResults');
    
    if (analysisCharts) analysisCharts.style.display = 'none';
    if (analysisTables) analysisTables.style.display = 'none';
    if (analysisResults) analysisResults.innerHTML = '';
    
    alert('تم مسح نتائج التحليل الحالية بنجاح');
}

// ===================================================================
// إصلاح مشكلة الريفرش بشكل كامل
// ===================================================================

// ✅ حفظ حالة النظام في localStorage
function saveSystemState() {
    const state = {
        currentStudentCode,
        currentAnalyzedStudent,
        lastPassedCourses,
        lastFailedCourses,
        lastTotalPassedPoints,
        lastHoursInfo,
        allStudentCourses,
        currentSection: getCurrentSection(),
        timestamp: new Date().getTime(),
        // حفظ إعدادات النظام أيضاً
        instituteName: UnifiedDatabase.settings.instituteName,
        instituteLogo: localStorage.getItem('instituteLogo'),
        ministryLogo: localStorage.getItem('ministryLogo')
    };
    localStorage.setItem('analysisSystemState', JSON.stringify(state));
    console.log('تم حفظ حالة النظام');
}

// ✅ استعادة حالة النظام من localStorage
function restoreSystemState() {
    try {
        const savedState = localStorage.getItem('analysisSystemState');
        if (savedState) {
            const state = JSON.parse(savedState);
            
            // التحقق من أن البيانات ليست قديمة جداً (أقل من 2 ساعة)
            const now = new Date().getTime();
            if (now - state.timestamp < 2 * 60 * 60 * 1000) {
                currentStudentCode = state.currentStudentCode || '';
                currentAnalyzedStudent = state.currentAnalyzedStudent || null;
                lastPassedCourses = state.lastPassedCourses || [];
                lastFailedCourses = state.lastFailedCourses || [];
                lastTotalPassedPoints = state.lastTotalPassedPoints || 0;
                lastHoursInfo = state.lastHoursInfo || {};
                allStudentCourses = state.allStudentCourses || [];
                
                console.log('تم استعادة حالة النظام بنجاح');
                return true;
            } else {
                console.log('حالة النظام قديمة، سيتم تجاهلها');
                localStorage.removeItem('analysisSystemState');
            }
        }
    } catch (error) {
        console.error('Error restoring system state:', error);
        localStorage.removeItem('analysisSystemState');
    }
    return false;
}

// ✅ الحصول على القسم الحالي النشط
function getCurrentSection() {
    // البحث عن القسم النشط في الواجهة
    const sections = ['studentAnalysisSection', 'analysisReportsSection', 'settingsSection', 'aboutSection'];
    
    for (let sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (section && section.style.display !== 'none' && section.style.display !== '') {
            return sectionId;
        }
    }
    
    // إذا لم يتم العثور على قسم نشط، نعود للقسم الافتراضي
    return 'studentAnalysisSection';
}

// ✅ إظهار القسم المحدد مع الحفاظ على الحالة
function showSection(sectionId) {
    console.log('محاولة إظهار القسم:', sectionId);
    
    // إخفاء جميع الأقسام
    const sections = document.querySelectorAll('.main-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // إظهار القسم المطلوب
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
        console.log('تم إظهار القسم:', sectionId);
        
        // إذا كان قسم التحليل، نقوم بتحميل البيانات إذا كانت موجودة
        if (sectionId === 'studentAnalysisSection' && currentAnalyzedStudent) {
            setTimeout(() => {
                loadStudentAnalysisData();
            }, 100);
        }
        
        // إذا كان قسم التقارير، نقوم بتحميل التقرير إذا كانت البيانات موجودة
        if (sectionId === 'analysisReportsSection' && UnifiedDatabase.students.length > 0) {
            setTimeout(() => {
                generateAnalysisReport();
            }, 100);
        }
    }
    
    // حفظ الحالة بعد تغيير القسم
    saveSystemState();
}

// ✅ تحميل بيانات تحليل الطالب إذا كانت محفوظة
function loadStudentAnalysisData() {
    if (currentAnalyzedStudent && allStudentCourses.length > 0) {
        console.log('تحميل بيانات الطالب المحفوظة:', currentAnalyzedStudent.name);
        
        // تحديث واجهة تحليل الطالب
        const studentInfoDiv = document.getElementById('studentInfo');
        if (studentInfoDiv) {
            studentInfoDiv.innerHTML = `
                <h3>تحليل السجل الأكاديمي للطالب</h3>
                <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 15px; border-radius: 10px; margin: 10px 0;">
                    <strong>الطالب:</strong> ${currentAnalyzedStudent.name} | 
                    <strong>الكود:</strong> ${currentAnalyzedStudent.code} | 
                    <strong>المستوى:</strong> ${currentAnalyzedStudent.level} | 
                    <strong>البرنامج:</strong> ${currentAnalyzedStudent.program}
                </div>
            `;
        }
        
        // عرض النتائج إذا كانت موجودة
        displayStudentAnalysisResults();
    }
}

// ✅ عرض نتائج تحليل الطالب
function displayStudentAnalysisResults() {
    const resultsDiv = document.getElementById('studentAnalysisResults');
    if (!resultsDiv) return;
    
    if (currentAnalyzedStudent && allStudentCourses.length > 0) {
        const currentGPA = calculateCurrentGPA(allStudentCourses);
        const improvementCourses = lastPassedCourses.filter(course => {
            const score = parseFloat(course.score) || 0;
            return score < 60 && score >= 50;
        });
        
        resultsDiv.innerHTML = `
            <div class="analysis-results">
                <h4>نتائج التحليل</h4>
                <div class="results-grid">
                    <div class="result-card">
                        <div class="result-label">المعدل الحالي</div>
                        <div class="result-value">${currentGPA.toFixed(2)}</div>
                    </div>
                    <div class="result-card">
                        <div class="result-label">المقررات الناجحة</div>
                        <div class="result-value">${lastPassedCourses.length}</div>
                    </div>
                    <div class="result-card">
                        <div class="result-label">المقررات الراسبة</div>
                        <div class="result-value">${lastFailedCourses.length}</div>
                    </div>
                    <div class="result-card">
                        <div class="result-label">مقررات قابلة للتحسين</div>
                        <div class="result-value">${improvementCourses.length}</div>
                    </div>
                </div>
                <button onclick="showAllImprovementCourses()" class="auto-fill-btn" style="margin-top: 15px;">
                    عرض جميع المقررات المرشحة للتحسين
                </button>
            </div>
        `;
    }
}

// ✅ تهيئة النظام عند التحميل
function initializeSystem() {
    console.log('تهيئة النظام...');
    
    // استعادة الحالة المحفوظة
    const stateRestored = restoreSystemState();
    
    if (stateRestored) {
        // إذا كانت هناك حالة محفوظة، ننتقل للقسم الذي كان نشطاً
        const savedSection = getCurrentSectionFromStorage();
        setTimeout(() => {
            showSection(savedSection);
            console.log('تم استعادة الحالة والانتقال للقسم:', savedSection);
        }, 500);
    } else {
        // إذا لم تكن هناك حالة محفوظة، نبدأ من قسم تحليل الطالب
        setTimeout(() => {
            showSection('studentAnalysisSection');
            console.log('بدء جديد من قسم تحليل الطالب');
        }, 500);
    }
}

// ✅ الحصول على القسم المحفوظ من التخزين
function getCurrentSectionFromStorage() {
    try {
        const savedState = localStorage.getItem('analysisSystemState');
        if (savedState) {
            const state = JSON.parse(savedState);
            return state.currentSection || 'studentAnalysisSection';
        }
    } catch (error) {
        console.error('Error getting saved section:', error);
    }
    return 'studentAnalysisSection';
}

// ✅ منع الريفرش من العودة للصفحة الرئيسية
function preventRefreshNavigation() {
    // حفظ الحالة قبل إغلاق الصفحة
    window.addEventListener('beforeunload', function(e) {
        saveSystemState();
        console.log('تم حفظ الحالة قبل إغلاق الصفحة');
    });

    // استعادة الحالة عند تحميل الصفحة
    window.addEventListener('load', function() {
        console.log('تم تحميل الصفحة، بدء استعادة الحالة...');
        initializeSystem();
    });

    // حفظ الحالة أيضاً عند تغيير المسار (للتأكد)
    window.addEventListener('popstate', function() {
        saveSystemState();
    });
}

// ✅ إضافة دالة لمسح الحالة المحفوظة (للاستخدام عند الخروج)
function clearSystemState() {
    localStorage.removeItem('analysisSystemState');
    console.log('تم مسح حالة النظام');
}

// ===================================================================
// تعديل دوال التنقل الأصلية للحفاظ على الحالة
// ===================================================================

// ✅ دالة عرض قسم تحليل الطالب (معدلة)
function showStudentAnalysisSection() {
    showSection('studentAnalysisSection');
}

// ✅ دالة عرض قسم التقارير (معدلة)
function showAnalysisReportsSection() {
    showSection('analysisReportsSection');
}

// ✅ دالة عرض قسم الإعدادات (معدلة)
function showSettingsSection() {
    showSection('settingsSection');
}

// ✅ دالة عرض قسم حول النظام (معدلة)
function showAboutSection() {
    showSection('aboutSection');
}

// ===================================================================
// جعل الدوال متاحة عالمياً
// ===================================================================
window.showAllImprovementCourses = showAllImprovementCourses;
window.closeAllImprovementModal = closeAllImprovementModal;
window.calculatePointsFromScore = calculatePointsFromScore;
window.getGradeFromScore = getGradeFromScore;
window.calculateCurrentGPA = calculateCurrentGPA;
window.calculateImprovedGPA = calculateImprovedGPA;
window.calculateGPAImprovement = calculateGPAImprovement;
window.exportImprovementCourses = exportImprovementCourses;
window.printImprovementCourses = printImprovementCourses;
window.clearCurrentAnalysis = clearCurrentAnalysis;
window.generateAnalysisReport = generateAnalysisReport;

// إضافة الدوال الجديدة
window.showStudentAnalysisSection = showStudentAnalysisSection;
window.showAnalysisReportsSection = showAnalysisReportsSection;
window.showSettingsSection = showSettingsSection;
window.showAboutSection = showAboutSection;
window.showSection = showSection;
window.clearSystemState = clearSystemState;

// ===================================================================
// تهيئة النظام عند التحميل
// ===================================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('نظام التحليل المحسن جاهز للعمل');
    
    // منع مشكلة الريفرش
    preventRefreshNavigation();
    
    // إضافة أنماط CSS الإضافية
    const styles = `
        <style>
            .results-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 15px;
                margin: 15px 0;
            }
            
            .result-card {
                background: white;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                border: 2px solid #3498db;
            }
            
            .result-label {
                font-size: 12px;
                color: #666;
                margin-bottom: 8px;
            }
            
            .result-value {
                font-size: 20px;
                font-weight: bold;
                color: #2c3e50;
            }
            
            .analysis-results {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 10px;
                margin: 15px 0;
                border-right: 4px solid #27ae60;
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', styles);
});


// ===================================================================
// إصلاح مشكلة الريفرش بشكل كامل
// ===================================================================

// ✅ حفظ حالة النظام في localStorage
function saveSystemState() {
    const state = {
        currentStudentCode,
        currentAnalyzedStudent,
        lastPassedCourses,
        lastFailedCourses,
        lastTotalPassedPoints,
        lastHoursInfo,
        allStudentCourses,
        currentSection: getCurrentSection(),
        timestamp: new Date().getTime()
    };
    localStorage.setItem('analysisSystemState', JSON.stringify(state));
}

// ✅ استعادة حالة النظام من localStorage
function restoreSystemState() {
    try {
        const savedState = localStorage.getItem('analysisSystemState');
        if (savedState) {
            const state = JSON.parse(savedState);
            
            // التحقق من أن البيانات ليست قديمة جداً (أقل من 24 ساعة)
            const now = new Date().getTime();
            if (now - state.timestamp < 24 * 60 * 60 * 1000) {
                currentStudentCode = state.currentStudentCode || '';
                currentAnalyzedStudent = state.currentAnalyzedStudent || null;
                lastPassedCourses = state.lastPassedCourses || [];
                lastFailedCourses = state.lastFailedCourses || [];
                lastTotalPassedPoints = state.lastTotalPassedPoints || 0;
                lastHoursInfo = state.lastHoursInfo || {};
                allStudentCourses = state.allStudentCourses || [];
                
                return true;
            }
        }
    } catch (error) {
        console.error('Error restoring system state:', error);
    }
    return false;
}

// ✅ الحصول على القسم الحالي
function getCurrentSection() {
    const sections = document.querySelectorAll('.main-section');
    for (let section of sections) {
        if (section.style.display !== 'none') {
            return section.id;
        }
    }
    return 'studentAnalysisSection';
}

// ✅ إظهار القسم المحدد
function showSection(sectionId) {
    // إخفاء جميع الأقسام
    const sections = document.querySelectorAll('.main-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // إظهار القسم المطلوب
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // حفظ الحالة
    saveSystemState();
}

// ✅ منع الريفرش من العودة للصفحة الرئيسية
function preventRefreshNavigation() {
    // حفظ الحالة قبل التنقل
    window.addEventListener('beforeunload', function() {
        saveSystemState();
    });

    // استعادة الحالة عند التحميل
    window.addEventListener('load', function() {
        const stateRestored = restoreSystemState();
        
        if (stateRestored && currentAnalyzedStudent) {
            // الانتظار قليلاً لتحميل الصفحة بالكامل
            setTimeout(() => {
                // الانتقال إلى قسم التحليل
                showSection('studentAnalysisSection');
                
                // إعادة إنشاء الرسوم البيانية إذا لزم الأمر
                if (document.getElementById('analysisResults') && allStudentCourses.length > 0) {
                    setTimeout(() => {
                        generateAnalysisReport();
                    }, 1000);
                }
            }, 500);
        }
    });
}

// ===================================================================
// جعل الدوال متاحة عالمياً
// ===================================================================
window.showAllImprovementCourses = showAllImprovementCourses;
window.closeAllImprovementModal = closeAllImprovementModal;
window.calculatePointsFromScore = calculatePointsFromScore;
window.getGradeFromScore = getGradeFromScore;
window.calculateCurrentGPA = calculateCurrentGPA;
window.calculateImprovedGPA = calculateImprovedGPA;
window.calculateGPAImprovement = calculateGPAImprovement;
window.exportImprovementCourses = exportImprovementCourses;
window.printImprovementCourses = printImprovementCourses;
window.clearCurrentAnalysis = clearCurrentAnalysis;
window.generateAnalysisReport = generateAnalysisReport;
window.showSection = showSection;

// ===================================================================
// تهيئة النظام عند التحميل
// ===================================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('نظام التحليل المحسن جاهز للعمل');
    
    // منع مشكلة الريفرش
    preventRefreshNavigation();
    
    // إضافة أنماط CSS الإضافية
    const styles = `
        <style>
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin: 20px 0;
            }
            
            .stat-card {
                color: white;
                padding: 20px;
                border-radius: 10px;
                text-align: center;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            
            .stat-label {
                font-size: 14px;
                margin-bottom: 8px;
                opacity: 0.9;
            }
            
            .stat-value {
                font-size: 24px;
                font-weight: bold;
            }
            
            .chart-container {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
                margin: 30px 0;
            }
            
            .chart-card {
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                border: 1px solid #e0e0e0;
            }
            
            .chart-title {
                text-align: center;
                font-weight: bold;
                margin-bottom: 15px;
                color: #2c3e50;
            }
            
            .analysis-tables-section {
                display: grid;
                grid-template-columns: 1fr;
                gap: 20px;
                margin: 30px 0;
            }
            
            .analysis-table-container {
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                margin-bottom: 20px;
            }
            
            .student-highlight {
                background-color: #e8f5e8 !important;
            }
            
            .student-warning {
                background-color: #ffeaea !important;
            }
            
            /* تحسين تنسيق الجدول في قائمة المقررات المرشحة */
            .detailed-improvement-table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
                font-size: 12px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            
            .detailed-improvement-table th {
                background: #2c3e50;
                color: white;
                padding: 12px 8px;
                border: 1px solid #1a252f;
                text-align: center;
                font-weight: bold;
                position: sticky;
                top: 0;
            }
            
            .detailed-improvement-table td {
                padding: 10px 6px;
                border: 1px solid #ddd;
                text-align: center;
            }
            
            .detailed-improvement-table tr:nth-child(even) {
                background: #f8f9fa;
            }
            
            .detailed-improvement-table tr:hover {
                background: #e3f2fd;
            }
            
            /* تلوين الخطوط حسب الأولوية */
            .priority-high {
                color: #e74c3c !important;
                font-weight: bold;
            }
            
            .priority-medium {
                color: #f39c12 !important;
                font-weight: bold;
            }
            
            .priority-low {
                color: #27ae60 !important;
                font-weight: bold;
            }
            
            /* تصميم محسن لمعلومات الطالب */
            .student-info-section-improved {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 15px;
                margin-bottom: 20px;
                border: 2px solid #e9ecef;
            }
            
            .student-info-grid-improved {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 15px;
                margin-top: 15px;
            }
            
            .info-card {
                color: white;
                padding: 15px;
                border-radius: 12px;
                text-align: center;
                display: flex;
                align-items: center;
                gap: 12px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                transition: transform 0.3s ease, box-shadow 0.3s ease;
                min-height: 80px;
            }
            
            .info-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            }
            
            .info-icon {
                font-size: 24px;
                flex-shrink: 0;
            }
            
            .info-content {
                flex: 1;
                text-align: right;
            }
            
            .info-label {
                font-size: 12px;
                margin-bottom: 6px;
                opacity: 0.9;
                font-weight: 500;
            }
            
            .info-value {
                font-size: 16px;
                font-weight: bold;
                line-height: 1.2;
            }
            
            @media (max-width: 1200px) {
                .student-info-grid-improved {
                    grid-template-columns: repeat(3, 1fr);
                }
            }
            
            @media (max-width: 768px) {
                .analysis-tables-section {
                    grid-template-columns: 1fr;
                }
                
                .stats-grid {
                    grid-template-columns: 1fr;
                }
                
                .student-info-grid-improved {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .detailed-improvement-table {
                    font-size: 10px;
                }
                
                .detailed-improvement-table th,
                .detailed-improvement-table td {
                    padding: 6px 4px;
                }
                
                .info-card {
                    flex-direction: column;
                    text-align: center;
                    gap: 8px;
                    padding: 12px;
                }
                
                .info-content {
                    text-align: center;
                }
            }
            
            @media (max-width: 480px) {
                .student-info-grid-improved {
                    grid-template-columns: 1fr;
                }
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', styles);
});