// ===================================================================
// نظام فرز المواد الناجحة والراسبة المحسن - مصحح للمشكلات المذكورة
// ===================================================================

// ✅ تهيئة قسم الفرز
function initializeSortingSection() {
    const fileInput = document.getElementById('sortingFileInput');
    const uploadArea = document.getElementById('sortingUploadArea');
    const loading = document.getElementById('sortingLoading');
    const error = document.getElementById('sortingError');
    const resultsSection = document.getElementById('sortingResultsSection');

    if (!fileInput || !uploadArea) return;

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.background = '#e3f2fd';
        uploadArea.style.borderColor = '#2c5fa1';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.background = 'white';
        uploadArea.style.borderColor = '#3498db';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'white';
        uploadArea.style.borderColor = '#3498db';
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processSortingFile(files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            processSortingFile(e.target.files[0]);
        }
    });

    function processSortingFile(file) {
        if (!file.name.endsWith('.html')) {
            showSortingError('يرجى اختيار ملف HTML فقط');
            return;
        }

        if (loading) loading.style.display = 'block';
        if (error) error.style.display = 'none';
        if (resultsSection) resultsSection.style.display = 'none';

        const reader = new FileReader();
        
        reader.onload = function(e) {
            setTimeout(() => {
                try {
                    const htmlContent = e.target.result;
                    const analysis = analyzeStudentRecord(htmlContent);
                    displaySortingResults(analysis);
                    if (loading) loading.style.display = 'none';
                    if (resultsSection) resultsSection.style.display = 'block';
                    
                    autoFindStudentInDB(analysis.studentInfo);
                } catch (err) {
                    showSortingError('خطأ في تحليل الملف: ' + err.message);
                    if (loading) loading.style.display = 'none';
                }
            }, 500);
        };
        
        reader.onerror = function() {
            showSortingError('خطأ في قراءة الملف');
            if (loading) loading.style.display = 'none';
        };
        
        reader.readAsText(file);
    }
}

// ✅ تحليل سجل الطالب
function analyzeStudentRecord(htmlContent) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    
    const studentInfo = extractBasicInfo(doc);
    const allCourses = extractAllUniqueCourses(doc);
    const { passedCourses, failedCourses } = classifyCourses(allCourses);
    const totalPassedPoints = calculateTotalPoints(passedCourses);
    const hoursInfo = calculateHours(passedCourses, failedCourses);
    
    return {
        studentInfo: {
            ...studentInfo,
            completedHours: hoursInfo.completedHours,
            remainingHours: hoursInfo.remainingHours,
            registeredHours: hoursInfo.registeredHours
        },
        courses: {
            passed: passedCourses,
            failed: failedCourses
        },
        totalPassedPoints: totalPassedPoints,
        hoursInfo: hoursInfo
    };
}

function extractBasicInfo(doc) {
    let studentName = '', gpa = '', studentCode = '';

    // البحث في النصوص الصفراء
    const yellowSpans = doc.querySelectorAll('span[style*="background:#FFFF00"]');
    yellowSpans.forEach(span => {
        const text = span.textContent.trim();
        if (text.length > 10 && !text.match(/[\d\/]/) && text.includes(' ')) {
            studentName = text;
        }
        if (text.match(/^\d{6,}$/)) {
            studentCode = text;
        }
    });

    // البحث في الجداول
    const tables = doc.querySelectorAll('table');
    tables.forEach(table => {
        const rows = table.querySelectorAll('tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('td, span');
            const rowText = row.textContent;
            
            if (rowText.includes('المعدل التراكمى') || rowText.includes('المعدل التراكمي')) {
                cells.forEach(cell => {
                    const text = cell.textContent.trim();
                    const num = extractNumber(text);
                    if (num !== null && num > 0 && num < 5) {
                        gpa = num.toString();
                    }
                });
            }
            
            // البحث عن كود الطالب في الخلايا
            if (!studentCode) {
                cells.forEach(cell => {
                    const text = cell.textContent.trim();
                    if (text.match(/^\d{6,}$/)) {
                        studentCode = text;
                    }
                });
            }
        });
    });

    return {
        name: studentName || 'غير محدد',
        code: studentCode || 'غير محدد',
        gpa: gpa || 'غير محدد'
    };
}

function extractAllUniqueCourses(doc) {
    const coursesMap = new Map();
    const tables = doc.querySelectorAll('table[border="1"]');
    
    tables.forEach(table => {
        const rows = table.querySelectorAll('tr');
        rows.forEach((row, index) => {
            if (index === 0) return; // تخطي الصف الأول (العناوين)
            
            const cells = row.querySelectorAll('td');
            if (cells.length >= 7) {
                const courseCode = cells[6]?.textContent?.trim();
                const courseName = cells[5]?.textContent?.trim();
                const coursePoints = cells[0]?.textContent?.trim();
                const courseGrade = cells[1]?.textContent?.trim();
                const courseScore = cells[2]?.textContent?.trim();
                
                if (courseCode && courseCode.length >= 2 && 
                    courseName && courseName.length >= 2) {
                    
                    const course = {
                        code: courseCode,
                        name: courseName,
                        points: coursePoints,
                        grade: courseGrade,
                        score: courseScore
                    };
                    coursesMap.set(courseCode, course);
                }
            }
        });
    });
    
    return Array.from(coursesMap.values());
}

function classifyCourses(courses) {
    const passedCourses = [];
    const failedCourses = [];
    
    courses.forEach(course => {
        const score = parseFloat(course.score) || 0;
        const grade = course.grade.toUpperCase();
        
        if (score >= 50 && grade !== 'F' && grade !== 'راسب') {
            passedCourses.push(course);
        } else {
            failedCourses.push(course);
        }
    });
    
    return { passedCourses, failedCourses };
}

function calculateTotalPoints(passedCourses) {
    let total = 0;
    passedCourses.forEach(course => {
        const points = parseFloat(course.points) || 0;
        total += points;
    });
    return total.toFixed(2);
}

function calculateHours(passedCourses, failedCourses) {
    const totalRequiredHours = 132;
    const hoursPerCourse = 3;
    
    const passedCount = passedCourses.length;
    const failedCount = failedCourses.length;
    const totalCourses = passedCount + failedCount;
    
    const completedHours = passedCount * hoursPerCourse;
    const registeredHours = totalCourses * hoursPerCourse;
    const remainingHours = totalRequiredHours - completedHours;
    
    return {
        completedHours: completedHours.toString(),
        remainingHours: remainingHours.toString(),
        registeredHours: registeredHours.toString(),
        passedCount: passedCount,
        failedCount: failedCount,
        totalCourses: totalCourses
    };
}

function extractNumber(text) {
    const match = text.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[1]) : null;
}

// ✅ عرض نتائج الفرز
// ✅ عرض نتائج الفرز - معدلة لتحديث البيانات العالمية
function displaySortingResults(analysis) {
    const { studentInfo, courses, totalPassedPoints, hoursInfo } = analysis;
    
    // حفظ البيانات في المتغيرات العالمية
    lastFailedCourses = courses.failed;
    lastPassedCourses = courses.passed;
    lastTotalPassedPoints = parseFloat(totalPassedPoints);
    lastHoursInfo = hoursInfo;
    currentAnalyzedStudent = studentInfo;
    currentStudentCode = studentInfo.code;
    
    // ✅ حفظ جميع مقررات الطالب (ناجحة + راسبة)
    allStudentCourses = [...courses.passed, ...courses.failed];
    
    console.log('✅ تم تحديث بيانات الطالب:', {
        code: currentStudentCode,
        name: studentInfo.name,
        passedCourses: courses.passed.length,
        failedCourses: courses.failed.length,
        allCourses: allStudentCourses.length
    });


    const resultsSection = document.getElementById('sortingResultsSection');
    if (!resultsSection) return;
    
    let html = `
        <div class="sorting-student-card">
            <h2><i class="fas fa-user-graduate"></i> المعلومات الأساسية للطالب</h2>
            <div class="sorting-info-grid">
                <div class="sorting-info-item">
                    <strong>اسم الطالب:</strong><br>
                    ${studentInfo.name}
                </div>
                <div class="sorting-info-item">
                    <strong>كود الطالب:</strong><br>
                    ${studentInfo.code}
                </div>
                <div class="sorting-info-item">
                    <strong>المعدل التراكمي:</strong><br>
                    ${studentInfo.gpa}
                </div>
                <div class="sorting-info-item">
                    <strong>الساعات المنجزة:</strong><br>
                    ${studentInfo.completedHours} ساعة<br>
                    <small>(${hoursInfo.passedCount} مقرر × 3)</small>
                </div>
                <div class="sorting-info-item">
                    <strong>الساعات المتبقية:</strong><br>
                    ${studentInfo.remainingHours} ساعة<br>
                    <small>(132 - ${studentInfo.completedHours})</small>
                </div>
                <div class="sorting-info-item">
                    <strong>الساعات المسجلة:</strong><br>
                    ${studentInfo.registeredHours} ساعة<br>
                    <small>(${hoursInfo.totalCourses} مقرر × 3)</small>
                </div>
            </div>
        </div>
        
        <div class="sorting-actions">
            <button onclick="printSortingResults()" class="auto-fill-btn">
                <i class="fas fa-print"></i> طباعة مواد النجاح والرسوب
            </button>
            <button class="auto-fill-btn" onclick="transferToRescuePlanSingle()">
                <i class="fas fa-paper-plane"></i> نقل إلى خطة الإنقاذ وتعبئة تلقائية
            </button>
            <button onclick="showAllImprovementCourses()" class="auto-fill-btn" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52);">
                <i class="fas fa-chart-line"></i> عرض المقررات المرشحة للتحسين
            </button>
            <button onclick="exportSortingResults()" class="auto-fill-btn">
                <i class="fas fa-file-export"></i> تصدير النتائج
            </button>
        </div>
    `;
    
    if (courses.passed.length > 0) {
        html += `
            <div class="sorting-section-title">
                <i class="fas fa-check-circle" style="color: #27ae60;"></i>
                المواد الناجحة (${courses.passed.length} مادة) - مجموع النقاط: ${totalPassedPoints}
            </div>
            <table class="sorting-courses-table">
                <thead>
                    <tr>
                        <th>كود المقرر</th>
                        <th>اسم المقرر</th>
                        <th>المستوى</th>
                        <th>الترم</th>
                        <th>نقاط المقرر</th>
                        <th>الدرجة</th>
                        <th>التقدير</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        courses.passed.forEach(course => {
            const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code) || {};
            html += `
                <tr class="sorting-passed-row">
                    <td>${course.code}</td>
                    <td>${course.name}</td>
                    <td>${courseInfo.level || 'غير محدد'}</td>
                    <td>${courseInfo.term || 'غير محدد'}</td>
                    <td>${course.points}</td>
                    <td>${course.score}</td>
                    <td><strong style="color: #27ae60;">${course.grade}</strong></td>
                </tr>
            `;
        });
        
        html += `
                <tr class="sorting-total-row">
                    <td colspan="4"><strong>المجموع</strong></td>
                    <td><strong>${totalPassedPoints}</strong></td>
                    <td colspan="2"><strong>إجمالي نقاط المواد الناجحة</strong></td>
                </tr>
            </tbody>
            </table>`;
    }
    
    if (courses.failed.length > 0) {
        html += `
            <div class="sorting-section-title">
                <i class="fas fa-times-circle" style="color: #e74c3c;"></i>
                المواد الراسبة (${courses.failed.length} مادة) - درجة أقل من 50 أو غياب
            </div>
            <table class="sorting-courses-table">
                <thead>
                    <tr>
                        <th>كود المقرر</th>
                        <th>اسم المقرر</th>
                        <th>المستوى</th>
                        <th>الترم</th>
                        <th>نقاط المقرر</th>
                        <th>الدرجة</th>
                        <th>التقدير</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        courses.failed.forEach(course => {
            const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code) || {};
            html += `
                <tr class="sorting-failed-row">
                    <td>${course.code}</td>
                    <td>${course.name}</td>
                    <td>${courseInfo.level || 'غير محدد'}</td>
                    <td>${courseInfo.term || 'غير محدد'}</td>
                    <td>${course.points}</td>
                    <td>${course.score}</td>
                    <td><strong style="color: #e74c3c;">${course.grade}</strong></td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
    }
    
    resultsSection.innerHTML = html;
}

function showSortingError(message) {
    const error = document.getElementById('sortingError');
    if (error) {
        error.textContent = message;
        error.style.display = 'block';
    }
    
    const loading = document.getElementById('sortingLoading');
    if (loading) loading.style.display = 'none';
}

// ✅ البحث التلقائي عن الطالب في قاعدة البيانات
function autoFindStudentInDB(studentInfo) {
    if (!studentInfo || !studentInfo.code) return;
    
    const student = UnifiedDatabase.students.find(s => s.code === studentInfo.code);
    if (student) {
        // ✅ إزالة الرسائل المتكررة - عرض رسالة واحدة فقط
        console.log(`تم العثور على الطالب ${student.name} في قاعدة البيانات`);
        
        // تحديث بيانات الطالب إذا كانت ناقصة
        if (!student.gpa || student.gpa === 'غير محدد') {
            student.gpa = studentInfo.gpa;
        }
        if (!student.completedHours || student.completedHours === 'غير محدد') {
            student.completedHours = studentInfo.completedHours;
        }
        if (!student.remainingHours || student.remainingHours === 'غير محدد') {
            student.remainingHours = studentInfo.remainingHours;
        }
        
        localStorage.setItem('studentsDB', JSON.stringify(UnifiedDatabase.students));
    } else {
        console.log('الطالب غير موجود في قاعدة البيانات. يرجى استيراد بيانات الطلاب أولاً.');
    }
}

// ✅ نقل إلى خطة الإنقاذ - الدالة المصححة بدون رسائل متكررة
function transferToRescuePlanSingle() {
    console.log('بدء نقل إلى خطة الإنقاذ...');
    
    if (!currentAnalyzedStudent) {
        alert('يرجى تحليل سجل طالب أولاً من قسم فرز المواد الناجحة والراسبة');
        return;
    }

    const student = UnifiedDatabase.students.find(s => s.code === currentAnalyzedStudent.code);
    if (!student) {
        alert('الطالب غير موجود في قاعدة البيانات. يرجى استيراد بيانات الطلاب أولاً.');
        return;
    }

    // حفظ الطالب الحالي الذي تم تحليله
    currentStudent = student;
    console.log('الطالب المحدد:', currentStudent);
    console.log('المواد الراسبة:', lastFailedCourses);

    // الانتقال إلى قسم خطة الإنقاذ
    showTab('rescue');
    
    // تأخير لضمان تحميل الصفحة
    setTimeout(() => {
        // تحديد الطالب في القائمة المنسدلة
        const studentSelect = document.getElementById('studentSelect');
        if (studentSelect) {
            studentSelect.value = student.code;
            console.log('تم تحديد الطالب في القائمة:', student.code);
            
            // تحميل بيانات الطالب
            loadStudentData();
            
            // تأخير إضافي لضمان تحميل النموذج
            setTimeout(() => {
                // التحقق من ظهور نموذج خطة الإنقاذ
                const rescuePlanForm = document.getElementById('rescuePlanForm');
                if (rescuePlanForm && rescuePlanForm.style.display !== 'none') {
                    console.log('نموذج خطة الإنقاذ ظاهر، بدء التعبئة التلقائية...');
                    
                    // ✅ تنفيذ التعبئة التلقائية مرة واحدة فقط
                    autoFillFailedCourses();
                    
                    // ✅ عرض رسالة واحدة فقط بعد اكتمال العملية
                    setTimeout(() => {
                        calculateAllTerms();
                        console.log('تم نقل المواد الراسبة بنجاح:', lastFailedCourses.length, 'مادة');
                        
                        // ✅ عرض رسالة تأكيد واحدة فقط
                        if (!window.transferMessageShown) {
                            alert(`تم نقل ${lastFailedCourses.length} مادة راسبة إلى خطة الإنقاذ بنجاح للطالب ${student.name}`);
                            window.transferMessageShown = true;
                        }
                    }, 1000);
                } else {
                    console.log('نموذج خطة الإنقاذ غير ظاهر، إعادة المحاولة...');
                    // إعادة المحاولة إذا لم يظهر النموذج
                    setTimeout(() => {
                        loadStudentData();
                        setTimeout(() => {
                            // ✅ تنفيذ التعبئة التلقائية مرة واحدة فقط
                            autoFillFailedCourses();
                            calculateAllTerms();
                            console.log('تم نقل المواد الراسبة في المحاولة الثانية');
                            
                            // ✅ عرض رسالة تأكيد واحدة فقط
                            if (!window.transferMessageShown) {
                                alert(`تم نقل ${lastFailedCourses.length} مادة راسبة إلى خطة الإنقاذ بنجاح للطالب ${student.name}`);
                                window.transferMessageShown = true;
                            }
                        }, 500);
                    }, 1000);
                }
            }, 1500);
        } else {
            console.error('لم يتم العثور على عنصر اختيار الطالب');
            alert('حدث خطأ في تحميل بيانات الطالب. يرجى المحاولة مرة أخرى.');
        }
    }, 500);
}

// ✅ دوال الطباعة والتصدير
function printSortingResults() {
    const resultsSection = document.getElementById('sortingResultsSection');
    if (!resultsSection || !resultsSection.innerHTML.trim()) {
        alert('لا توجد نتائج للطباعة');
        return;
    }

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>طباعة المواد الناجحة والراسبة</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; background: white; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; border: 2px solid #34495e; }
                th, td { border: 1px solid #95a5a6; padding: 8px; text-align: center; }
                th { background: #34495e; color: white; font-weight: bold; }
                .sorting-passed-row { background: #d4edda; }
                .sorting-failed-row { background: #f8d7da; }
                .sorting-total-row { background: #2c3e50; color: white; font-weight: bold; }
                .logo { max-height: 80px; max-width: 150px; }
                .header { text-align: center; margin-bottom: 20px; }
                .print-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 3px solid #2c5fa1; }
                .print-logos { display: flex; justify-content: space-between; width: 100%; align-items: center; }
                .print-title { text-align: center; flex-grow: 1; }
                .print-title h2 { color: #2c5fa1; margin: 0; font-size: 22px; }
                .print-title h3 { color: #34495e; margin: 5px 0 0 0; font-size: 16px; }
                .student-info { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="print-header">
                <div class="print-logos">
                    <img src="${localStorage.getItem('ministryLogo') || ''}" class="logo" style="${localStorage.getItem('ministryLogo') ? '' : 'display:none'}">
                    <div class="print-title">
                        <h2>${UnifiedDatabase.settings.instituteName}</h2>
                        <h3>تقرير المواد الناجحة والراسبة</h3>
                        <p>${new Date().toLocaleDateString('ar-EG')}</p>
                    </div>
                    <img src="${localStorage.getItem('instituteLogo') || ''}" class="logo" style="${localStorage.getItem('instituteLogo') ? '' : 'display:none'}">
                </div>
            </div>
            ${resultsSection.innerHTML}
            <div style="margin-top: 30px; text-align: center;">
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

function exportSortingResults() {
    if (!currentAnalyzedStudent) {
        alert('لا توجد نتائج للتصدير');
        return;
    }

    try {
        const exportData = {
            studentInfo: currentAnalyzedStudent,
            passedCourses: lastPassedCourses,
            failedCourses: lastFailedCourses,
            summary: {
                totalPassedPoints: lastTotalPassedPoints,
                completedHours: lastHoursInfo.completedHours,
                remainingHours: lastHoursInfo.remainingHours,
                registeredHours: lastHoursInfo.registeredHours
            }
        };

        // تحويل البيانات إلى تنسيق Excel
        const worksheetData = [
            ['كود الطالب', 'اسم الطالب', 'المعدل التراكمي', 'الساعات المنجزة', 'الساعات المتبقية'],
            [
                exportData.studentInfo.code,
                exportData.studentInfo.name,
                exportData.studentInfo.gpa,
                exportData.summary.completedHours,
                exportData.summary.remainingHours
            ],
            [], // سطر فارغ
            ['المواد الناجحة', '', '', '', ''],
            ['الكود', 'اسم المقرر', 'النقاط', 'الدرجة', 'التقدير']
        ];

        exportData.passedCourses.forEach(course => {
            worksheetData.push([
                course.code,
                course.name,
                course.points,
                course.score,
                course.grade
            ]);
        });

        worksheetData.push([]); // سطر فارغ
        worksheetData.push(['المواد الراسبة', '', '', '', '']);
        worksheetData.push(['الكود', 'اسم المقرر', 'النقاط', 'الدرجة', 'التقدير']);

        exportData.failedCourses.forEach(course => {
            worksheetData.push([
                course.code,
                course.name,
                course.points,
                course.score,
                course.grade
            ]);
        });

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'نتائج الفرز');

        // تحميل الملف
        XLSX.writeFile(workbook, `نتائج_فرز_المواد_${currentAnalyzedStudent.code}_${new Date().toISOString().split('T')[0]}.xlsx`);
        
        alert('تم تصدير النتائج إلى Excel بنجاح');
        
    } catch (error) {
        console.error('Error exporting results:', error);
        alert('حدث خطأ أثناء تصدير النتائج: ' + error.message);
    }
}

// ✅ تحديث المتغيرات العالمية عند تحليل سجل الطالب
function updateGlobalStudentData(studentInfo, passedCourses) {
    // تحديث بيانات الطالب الحالي
    currentStudentCode = studentInfo.code;
    currentAnalyzedStudent = studentInfo;
    lastPassedCourses = passedCourses;
    
    console.log('تم تحديث بيانات الطالب العالمية:', {
        code: currentStudentCode,
        name: studentInfo.name,
        passedCoursesCount: passedCourses.length
    });
}

// ✅ جعل دوال الفرز متاحة عالمياً
window.initializeSortingSection = initializeSortingSection;
window.printSortingResults = printSortingResults;
window.transferToRescuePlan = transferToRescuePlanSingle;
window.exportSortingResults = exportSortingResults;