let deleteConfirmEnabled = true;

function loadStudentData() {
    const studentCode = document.getElementById('studentSelect').value;
    if (!studentCode) {
        alert('يرجى اختيار طالب أولاً');
        return;
    }
    
    const student = UnifiedDatabase.students.find(s => s.code === studentCode);
    if (student) {
        currentStudent = student;
        const rescuePlanForm = document.getElementById('rescuePlanForm');
        if (rescuePlanForm) {
            rescuePlanForm.style.display = 'block';
            showAllTermRows();
            generateRescuePlanForm(student);
        }
    } else {
        alert('الطالب غير موجود في قاعدة البيانات');
    }
}

function showAllTermRows() {
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    const defaultRows = {
        'firstTerm': 6,
        'secondTerm': 6,
        'summerTerm': 2
    };

    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (!container) return;

        const table = container.querySelector('table');
        if (!table) return;

        const existingRows = table.querySelectorAll('tr:not(:first-child)');
        const neededRows = defaultRows[term] - existingRows.length;
        
        for (let i = 0; i < neededRows; i++) {
            addCourseRow(term);
        }
    });
}

function transferToRescuePlan() {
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

    currentStudent = student;
    
    showTab('rescue');
    
    setTimeout(() => {
        const studentSelect = document.getElementById('studentSelect');
        if (studentSelect) {
            studentSelect.value = student.code;
            
            loadStudentData();
            
            setTimeout(() => {
                const rescuePlanForm = document.getElementById('rescuePlanForm');
                if (rescuePlanForm && rescuePlanForm.style.display !== 'none') {
                    console.log('نموذج خطة الإنقاذ ظاهر، بدء التعبئة التلقائية...');
                    
                    autoFillFailedCourses();
                    
                    setTimeout(() => {
                        calculateAllTerms();
                        console.log('تم نقل المواد الراسبة بنجاح:', lastFailedCourses.length, 'مادة');
                        
                        showSingleSuccessMessage(`تم نقل ${lastFailedCourses.length} مادة راسبة إلى خطة الإنقاذ بنجاح للطالب ${student.name}`);
                    }, 1000);
                } else {
                    console.log('نموذج خطة الإنقاذ غير ظاهر، إعادة المحاولة...');
                    setTimeout(() => {
                        loadStudentData();
                        setTimeout(() => {
                            autoFillFailedCourses();
                            calculateAllTerms();
                            console.log('تم نقل المواد الراسبة في المحاولة الثانية');
                            
                            showSingleSuccessMessage(`تم نقل ${lastFailedCourses.length} مادة راسبة إلى خطة الإنقاذ بنجاح للطالب ${student.name}`);
                        }, 500);
                    }, 1000);
                }
            }, 800);
        }
    }, 500);
}

function showSingleSuccessMessage(message) {
    const existingMessage = document.getElementById('singleSuccessMessage');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.id = 'singleSuccessMessage';
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #27ae60, #219a52);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        border: 2px solid #2ecc71;
        text-align: center;
        max-width: 400px;
    `;
    messageDiv.innerHTML = `
        <div style="font-size: 18px; margin-bottom: 5px;">✅ تم بنجاح</div>
        <div style="font-size: 14px;">${message}</div>
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        if (document.body.contains(messageDiv)) {
            messageDiv.remove();
        }
    }, 5000);
}

function autoFillFailedCourses() {
    if (!lastFailedCourses || lastFailedCourses.length === 0) {
        alert('لا توجد مواد راسبة مكتشفة. يرجى تحليل السجل الأكاديمي أولاً.');
        return;
    }

    console.log('بدء تعبئة المواد الراسبة:', lastFailedCourses.length, 'مادة');

    clearAllTermsGently();

    const sortedFailedCourses = [...lastFailedCourses].sort((a, b) => {
        const courseA = UnifiedDatabase.courses.find(c => c.code === a.code);
        const courseB = UnifiedDatabase.courses.find(c => c.code === b.code);
        if (!courseA || !courseB) return 0;
        if (courseA.level !== courseB.level) return courseA.level - courseB.level;
        return courseA.term - courseB.term;
    });

    const firstTermCourses = [];
    const secondTermCourses = [];
    const summerTermCourses = [];
    const electiveCounts = {};

    sortedFailedCourses.forEach(course => {
        const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code);
        if (!courseInfo) return;

        const prerequisites = coursePrerequisites[course.code] || [];
        const hasUnsatisfiedPrerequisites = prerequisites.some(prereq => 
            lastFailedCourses.some(fc => fc.code === prereq) && 
            !firstTermCourses.some(ft => ft.code === prereq) &&
            !secondTermCourses.some(st => st.code === prereq)
        );

        // التحقق من حدود المواد الاختيارية
        let canAdd = true;
        if (courseInfo.type === 'elective') {
            const key = `${courseInfo.level}-${courseInfo.term}`;
            const maxAllowed = maxElectives[currentStudent.program]?.[courseInfo.level]?.[courseInfo.term] || 0;
            const currentCount = electiveCounts[key] || 0;
            if (currentCount >= maxAllowed) {
                console.warn(`تم تجاوز الحد الأقصى للمواد الاختيارية في ${key}`);
                canAdd = false;
            }
        }

        if (!hasUnsatisfiedPrerequisites && canAdd) {
            if (firstTermCourses.length < 6) {
                firstTermCourses.push(course);
                if (courseInfo.type === 'elective') {
                    const key = `${courseInfo.level}-${courseInfo.term}`;
                    electiveCounts[key] = (electiveCounts[key] || 0) + 1;
                }
            } else if (secondTermCourses.length < 6) {
                secondTermCourses.push(course);
                if (courseInfo.type === 'elective') {
                    const key = `${courseInfo.level}-${courseInfo.term}`;
                    electiveCounts[key] = (electiveCounts[key] || 0) + 1;
                }
            } else if (summerTermCourses.length < 2) {
                summerTermCourses.push(course);
                if (courseInfo.type === 'elective') {
                    const key = `${courseInfo.level}-${courseInfo.term}`;
                    electiveCounts[key] = (electiveCounts[key] || 0) + 1;
                }
            }
        }
    });

    fillTermWithCourses('firstTermCourses', firstTermCourses);
    fillTermWithCourses('secondTermCourses', secondTermCourses); 
    fillTermWithCourses('summerTermCourses', summerTermCourses);

    console.log('تم تعبئة المواد:', {
        firstTerm: firstTermCourses.length,
        secondTerm: secondTermCourses.length,
        summerTerm: summerTermCourses.length
    });

    calculateAllTerms();
    validateRescuePlan(); // تشغيل التحقق بعد التوزيع
}

function clearAllTermsGently() {
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    
    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (!container) return;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        
        rows.forEach(row => {
            const select = row.querySelector('select');
            const hoursInput = row.querySelector('.hours');
            const statusSelect = row.querySelector('.status');
            const pointsSlider = row.querySelector('.points');
            const pointsValue = row.querySelector('.points-value');
            const noteCell = row.querySelector('.prerequisite-warning');
            
            if (select) select.value = '';
            if (hoursInput) hoursInput.value = '0';
            if (statusSelect) statusSelect.value = '0';
            if (pointsSlider) {
                pointsSlider.value = '6';
                if (pointsValue) pointsValue.textContent = '6';
            }
            if (noteCell) noteCell.innerHTML = '';
            
            row.classList.remove('course-new', 'course-failed', 'warning-cell');
        });
    });
}

function fillTermWithCourses(termId, courses) {
    const container = document.getElementById(termId);
    if (!container) {
        console.error('الحاوية غير موجودة:', termId);
        return;
    }

    const table = container.querySelector('table');
    if (!table) {
        console.error('الجداول غير موجودة في:', termId);
        return;
    }

    const existingRows = table.querySelectorAll('tr:not(:first-child)');
    const neededRows = courses.length - existingRows.length;
    
    for (let i = 0; i < neededRows; i++) {
        addCourseRow(termId.replace('Courses', ''));
    }

    const rows = table.querySelectorAll('tr:not(:first-child)');
    console.log(`عدد الصفوف المتاحة في ${termId}:`, rows.length);
    console.log(`عدد المقررات المراد تعبئتها:`, courses.length);

    courses.forEach((course, index) => {
        if (index < rows.length) {
            const row = rows[index];
            const select = row.querySelector('select');
            const hoursInput = row.querySelector('.hours');
            const statusSelect = row.querySelector('.status');
            const pointsSlider = row.querySelector('.points');
            const pointsValue = row.querySelector('.points-value');

            if (select) {
                select.value = course.code;
                console.log(`تم تعيين المقرر ${course.code} في الصف ${index + 1}`);
            }
            if (hoursInput) hoursInput.value = '3';
            if (statusSelect) statusSelect.value = '0';
            if (pointsSlider) {
                pointsSlider.value = '6';
                if (pointsValue) pointsValue.textContent = '6';
            }

            row.classList.remove('course-new', 'course-failed');
            row.classList.add('course-failed');
            
            updateCourseDataSilent(select, termId.replace('Courses', ''));
        } else {
            console.warn(`لا يوجد صف كافٍ للمقرر ${course.code} في ${termId}`);
        }
    });
}

const maxElectives = {
  'إدارة الأعمال': {
    '1': {'1': 0, '2': 1},
    '2': {'3': 1, '4': 1},
    '3': {'5': 1, '6': 2},
    '4': {'7': 2, '8': 1}
  },
  'نظم معلومات الأعمال': {
    '1': {'1': 0, '2': 1},
    '2': {'3': 0, '4': 0},
    '3': {'5': 1, '6': 2},
    '4': {'7': 1, '8': 1}
  }
};

function checkElectiveLimit(courseCode, term, row) {
    const courseInfo = UnifiedDatabase.courses.find(c => c.code === courseCode);
    if (!courseInfo || courseInfo.type !== 'elective') return true;

    const program = currentStudent.program;
    const level = courseInfo.level;
    const courseTerm = courseInfo.term;

    const maxAllowed = maxElectives[program]?.[level]?.[courseTerm] || 0;
    if (maxAllowed === 0) {
        alert(`لا يسمح باختيار مواد اختيارية في هذا المستوى والترم: ${level}-${courseTerm}`);
        return false;
    }

    // Count ALL electives (failed and new) in the same level and term across all plan terms
    let count = 0;
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    terms.forEach(t => {
        const container = document.getElementById(t + 'Courses');
        if (!container) return;
        const rows = container.querySelectorAll('tr:not(:first-child)');
        rows.forEach(r => {
            if (r === row) return; // Skip current row
            const select = r.querySelector('select');
            if (select.value) {
                const cInfo = UnifiedDatabase.courses.find(c => c.code === select.value);
                if (cInfo && cInfo.type === 'elective' && cInfo.level === level && cInfo.term === courseTerm) {
                    count++;
                }
            }
        });
    });

    if (count >= maxAllowed) {
        alert(`تم تجاوز الحد الأقصى للمواد الاختيارية في المستوى ${level} الترم ${courseTerm}: مسموح بـ ${maxAllowed} فقط`);
        return false;
    }

    return true;
}

function updateCourseDataSilent(select, term) {
    const selectedOption = select.options[select.selectedIndex];
    const courseCode = selectedOption.value;
    
    if (!courseCode) {
        const row = select.closest('tr');
        if (row) {
            row.querySelector('.prerequisite-warning').innerHTML = '';
            row.classList.remove('warning-cell');
        }
        return;
    }
    
    const hours = selectedOption.getAttribute('data-hours') || 0;
    
    const row = select.closest('tr');
    if (!row) return;
    
    const hoursInput = row.querySelector('.hours');
    if (hoursInput) hoursInput.value = hours;

    if (checkDuplicateCourseSilent(courseCode, term, row)) {
        return;
    }

    if (!checkElectiveLimit(courseCode, term, row)) {
        select.value = '';
        const noteCell = row.querySelector('.prerequisite-warning');
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
        return;
    }

    checkPrerequisitesSilent(courseCode, term, row);
}

function checkDuplicateCourseSilent(courseCode, term, currentRow) {
    const container = document.getElementById(term + 'Courses');
    if (!container) return false;

    const selects = container.querySelectorAll('select');
    let duplicateFound = false;

    selects.forEach(select => {
        if (select !== currentRow.querySelector('select') && select.value === courseCode) {
            duplicateFound = true;
        }
    });

    if (duplicateFound) {
        currentRow.querySelector('select').value = '';
        const noteCell = currentRow.querySelector('.prerequisite-warning');
        if (noteCell) noteCell.innerHTML = '';
        currentRow.classList.remove('warning-cell');
        return true;
    }

    return false;
}

function checkPrerequisitesSilent(courseCode, term, row) {
    const prerequisites = coursePrerequisites[courseCode];
    const noteCell = row.querySelector('.prerequisite-warning');
    
    if (!prerequisites || prerequisites.length === 0) {
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
        return;
    }

    const currentTermCourses = document.getElementById(term + 'Courses');
    if (!currentTermCourses) return;

    const selectedCourses = Array.from(currentTermCourses.querySelectorAll('select'))
        .map(select => select.value)
        .filter(value => value && value !== courseCode);

    const hasPrerequisiteInSameTerm = prerequisites.some(prereq => 
        selectedCourses.includes(prereq)
    );

    if (hasPrerequisiteInSameTerm) {
        row.querySelector('select').value = '';
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
    } else {
        if (noteCell) noteCell.innerHTML = `تحذير: يحتاج المتطلبات: ${prerequisites.join(', ')}`;
        row.classList.add('warning-cell');
    }
}

function generateRescuePlanForm(student) {
    const initialHours = parseFloat(student.completedHours) || 0;
    const initialPoints = lastTotalPassedPoints || (parseFloat(student.gpa) * initialHours) || 0;
    const oldRegisteredHours = lastHoursInfo.totalCourses ? lastHoursInfo.totalCourses * 3 : 0;
    
    cumulativeData = {
        hours: initialHours,
        points: initialPoints
    };

    const form = document.getElementById('rescuePlanForm');
    if (!form) return;
    
    // ✅ استرجاع التوقيعات من localStorage
    const advisorSignature = localStorage.getItem('advisorSignature');
    const deanSignature = localStorage.getItem('deanSignature');
    const directorSignature = localStorage.getItem('directorSignature');
    
    form.innerHTML = `
        
        <table>
            <tr>
                <th>كود الطالب</th>
                <th>اسم الطالب</th>
                <th>المستوى الأكاديمي</th>
                <th>عدد الساعات المنجزة</th>
                <th>عدد الساعات المتبقية</th>
                <th>المعدل التراكمي</th>
                <th>النقاط الكلية</th>
                <th>عدد الساعات في البرنامج</th>
                <th>عدد الساعات المسجلة القديمة</th>
                <th>عدد الساعات المسجلة الجديدة</th>
            </tr>
            <tr>
                <td>${student.code}</td>
                <td>${student.name}</td>
                <td>${student.level}</td>
                <td>${student.completedHours}</td>
                <td>${student.remainingHours}</td>
                <td>${student.gpa}</td>
                <td id="initialTotalPoints" class="result-cell">${initialPoints.toFixed(1)}</td>
                <td id="programHours">${parseInt(student.completedHours) + parseInt(student.remainingHours)}</td>
                <td id="oldRegisteredHours" class="result-cell">${oldRegisteredHours}</td>
                <td id="totalRegisteredHours" class="result-cell">0</td>
            </tr>
        </table>

        <div class="button-container">
            <button class="auto-fill-btn" onclick="autoFillFailedCourses()">
                <i class="fas fa-magic"></i> تعبئة تلقائية من المواد الراسبة
            </button>
            <button class="remaining-courses-btn" onclick="showRemainingCoursesModal()">
                <i class="fas fa-list"></i> عرض المقررات المتبقية
            </button>
            <button class="improvement-courses-btn" onclick="showImprovementCoursesModal()" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52);">
                <i class="fas fa-chart-line"></i> عرض المقررات المرشحة للتحسين
            </button>
            <button onclick="saveRescuePlan()" class="auto-fill-btn">
                <i class="fas fa-save"></i> حفظ الخطة الدراسية
            </button>
            <button onclick="printRescuePlan()" class="auto-fill-btn">
                <i class="fas fa-print"></i> طباعة الخطة الدراسية
            </button>
        </div>

        <div class="section">
            <div class="term-header">
                <h3>📚 الترم الاول (6 مقررات)</h3>
                <div class="term-actions">
                    <button class="add-course-btn" onclick="addCourseRow('firstTerm')" title="إضافة مقرر جديد">
                        <i class="fas fa-plus"></i> إضافة مقرر
                    </button>
                    <button class="delete-row-btn" onclick="deleteLastCourseRow('firstTermCourses')" title="مسح صف من الخطة">
                        <i class="fas fa-minus-circle"></i> مسح صف
                    </button>
                    <button class="clear-term-btn" onclick="clearTermCourses('firstTermCourses')" title="مسح جميع مقررات الترم">
                        <i class="fas fa-eraser"></i> مسح الترم
                    </button>
                </div>
            </div>
            <div id="firstTermCourses">
                ${generateTermCourses('firstTerm', 6)}
            </div>
            <div class="term-summary" id="firstTermSummary">
                ${generateTermSummary('firstTerm')}
            </div>
        </div>

        <div class="section">
            <div class="term-header">
                <h3>📚 الترم الثانى (6 مقررات)</h3>
                <div class="term-actions">
                    <button class="add-course-btn" onclick="addCourseRow('secondTerm')" title="إضافة مقرر جديد">
                        <i class="fas fa-plus"></i> إضافة مقرر
                    </button>
                    <button class="delete-row-btn" onclick="deleteLastCourseRow('secondTermCourses')" title="مسح صف من الخطة">
                        <i class="fas fa-minus-circle"></i> مسح صف
                    </button>
                    <button class="clear-term-btn" onclick="clearTermCourses('secondTermCourses')" title="مسح جميع مقررات الترم">
                        <i class="fas fa-eraser"></i> مسح الترم
                    </button>
                </div>
            </div>
            <div id="secondTermCourses">
                ${generateTermCourses('secondTerm', 6)}
            </div>
            <div class="term-summary" id="secondTermSummary">
                ${generateTermSummary('secondTerm')}
            </div>
        </div>

        <div class="section">
            <div class="term-header">
                <h3>📚 الترم الصيفي (2 مقررات)</h3>
                <div class="term-actions">
                    <button class="add-course-btn" onclick="addCourseRow('summerTerm')" title="إضافة مقرر جديد">
                        <i class="fas fa-plus"></i> إضافة مقرر
                    </button>
                    <button class="delete-row-btn" onclick="deleteLastCourseRow('summerTermCourses')" title="مسح صف من الخطة">
                        <i class="fas fa-minus-circle"></i> مسح صف
                    </button>
                    <button class="clear-term-btn" onclick="clearTermCourses('summerTermCourses')" title="مسح جميع مقررات الترم">
                        <i class="fas fa-eraser"></i> مسح الترم
                    </button>
                </div>
            </div>
            <div id="summerTermCourses">
                ${generateTermCourses('summerTerm', 2)}
            </div>
            <div class="term-summary" id="summerTermSummary">
                ${generateTermSummary('summerTerm')}
            </div>
        </div>

        <!-- ✅ قسم التوقيعات المحدث - مع التوقيعات المخزنة -->
        <div class="signature-section" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; padding: 10px; direction: rtl;">
            <div class="signature-box" style="padding: 8px; background-color: #f0f8ff; text-align: center;">
                <div style="font-weight: bold;">الطالب</div>
                <div class="signature-line" id="studentSignature">
                    <div class="signature-name">${student.name}</div>
                </div>
            </div>
            <div class="signature-box" style="padding: 8px; background-color: #e6e6fa; text-align: center;">
                <div style="font-weight: bold;">المرشد الأكاديمي</div>
                <div class="signature-line" id="advisorSignatureLine">
                    <div class="signature-name">${UnifiedDatabase.settings.advisorName}</div>
                    ${advisorSignature ? `<img src="${advisorSignature}" class="signature-image" style="max-height: 60px; max-width: 150px; display: block; margin: 5px auto;">` : '<div style="height: 60px;"></div>'}
                </div>
            </div>
            <div class="signature-box" style="padding: 8px; background-color: #fffacd; text-align: center;">
                <div style="font-weight: bold;">وكيل الكلية للتعليم</div>
                <div class="signature-line" id="deanSignatureLine">
                    <div class="signature-name">${UnifiedDatabase.settings.deanName}</div>
                    ${deanSignature ? `<img src="${deanSignature}" class="signature-image" style="max-height: 60px; max-width: 150px; display: block; margin: 5px auto;">` : '<div style="height: 60px;"></div>'}
                </div>
            </div>
            <div class="signature-box" style="padding: 8px; background-color: #f0fff0; text-align: center;">
                <div style="font-weight: bold;">عميد المعهد</div>
                <div class="signature-line" id="directorSignatureLine">
                    <div class="signature-name">${UnifiedDatabase.settings.directorName}</div>
                    ${directorSignature ? `<img src="${directorSignature}" class="signature-image" style="max-height: 60px; max-width: 150px; display: block; margin: 5px auto;">` : '<div style="height: 60px;"></div>'}
                </div>
            </div>
        </div>

        <div class="button-container">
            <button onclick="calculateAllTerms()" class="auto-fill-btn">
                <i class="fas fa-calculator"></i> حساب جميع النتائج
            </button>
            <button onclick="validateRescuePlan()" class="auto-fill-btn">
                <i class="fas fa-check-circle"></i> التحقق من صحة الخطة
            </button>
        </div>
    `;

    calculateAllTerms();
    updateAllDropdowns();
}

function generateTermCourses(term, count) {
    let html = `
        <table class="rescue-plan-table">
            <tr>
                <th>م</th>
                <th>المقرر</th>
                <th>النقاط</th>
                <th>الساعات</th>
                <th>الحالة</th>
                <th>الساعه المسجلة</th>
                <th>ملاحظات</th>
                <th class="no-print">إجراءات</th>
            </tr>
    `;

    for (let i = 1; i <= count; i++) {
        html += `
            <tr id="${term}_row_${i}">
                <td>${i}</td>
                <td>
                    <select onchange="updateCourseData(this, '${term}')" class="course-select">
                        <option value="">اختر المقرر</option>
                        ${generateRemainingCourseOptions(term, i)}
                    </select>
                </td>
                <td>
                    <div class="points-container">
                        <input type="range" min="6" max="12" step="0.1" value="6" class="points points-slider" onchange="updatePointsValue(this)" oninput="updatePointsValue(this)">
                        <span class="points-value">6</span>
                    </div>
                </td>
                <td><input type="number" value="0" class="hours" onchange="calculateAllTerms()" min="0" max="6"></td>
                <td>
                    <select class="status" onchange="updateCourseStatus(this)">
                        <option value="0">مادة رسوب</option>
                        <option value="1">مادة جديدة</option>
                    </select>
                </td>
                <td class="result-cell registered-hours">0</td>
                <td class="prerequisite-warning" id="${term}_note_${i}"></td>
                <td class="no-print">
                    <button class="clear-course-btn" onclick="clearCourseRow('${term}_row_${i}')" title="مسح هذا المقرر">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
    }

    html += `</table>`;
    return html;
}

function generateRemainingCourseOptions(currentTerm, currentRowIndex) {
    if (!currentStudent) return '<option value="">اختر المقرر</option>';
    
    const studentProgram = currentStudent.program;
    
    const allProgramCourses = UnifiedDatabase.courses.filter(course => 
        course.program === studentProgram || course.program === 'كلا البرنامجين'
    );
    
    const passedCourseCodes = lastPassedCourses ? lastPassedCourses.map(course => course.code) : [];
    
    const selectedCourseCodes = getSelectedCourses(currentTerm, currentRowIndex);
    
    const remainingCourses = allProgramCourses.filter(course => 
        !passedCourseCodes.includes(course.code) && !selectedCourseCodes.includes(course.code)
    );
    
    if (remainingCourses.length === 0) {
        return '<option value="">لا توجد مقررات متبقية</option>';
    }
    
    let options = '<option value="">اختر المقرر</option>';
    remainingCourses.forEach(course => {
        options += `<option value="${course.code}" data-hours="${course.hours}">${course.code} - ${course.name}</option>`;
    });
    
    return options;
}

function getSelectedCourses(currentTerm, currentRowIndex) {
    const selected = [];
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    
    terms.forEach(t => {
        const container = document.getElementById(t + 'Courses');
        if (container) {
            const selects = container.querySelectorAll('select');
            selects.forEach((select, index) => {
                if (t === currentTerm && index + 1 === currentRowIndex) return;
                if (select.value) selected.push(select.value);
            });
        }
    });
    
    return selected;
}

function updateCourseData(select, term) {
    const selectedOption = select.options[select.selectedIndex];
    const courseCode = selectedOption.value;
    
    if (!courseCode) {
        const row = select.closest('tr');
        if (row) {
            row.querySelector('.prerequisite-warning').innerHTML = '';
            row.classList.remove('warning-cell');
        }
        return;
    }
    
    const hours = selectedOption.getAttribute('data-hours') || 0;
    
    const row = select.closest('tr');
    if (!row) return;
    
    const hoursInput = row.querySelector('.hours');
    if (hoursInput) hoursInput.value = hours;

    if (checkDuplicateCourse(courseCode, term, row)) {
        return;
    }

    if (!checkElectiveLimit(courseCode, term, row)) {
        select.value = '';
        const noteCell = row.querySelector('.prerequisite-warning');
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
        return;
    }

    checkPrerequisites(courseCode, term, row);
}

function checkDuplicateCourse(courseCode, term, currentRow) {
    const container = document.getElementById(term + 'Courses');
    if (!container) return false;

    const selects = container.querySelectorAll('select');
    let duplicateFound = false;

    selects.forEach(select => {
        if (select !== currentRow.querySelector('select') && select.value === courseCode) {
            duplicateFound = true;
        }
    });

    if (duplicateFound) {
        alert('هذا المقرر مضاف بالفعل في نفس الترم');
        currentRow.querySelector('select').value = '';
        const noteCell = currentRow.querySelector('.prerequisite-warning');
        if (noteCell) noteCell.innerHTML = '';
        currentRow.classList.remove('warning-cell');
        return true;
    }

    return false;
}

function checkPrerequisites(courseCode, term, row) {
    const prerequisites = coursePrerequisites[courseCode];
    const noteCell = row.querySelector('.prerequisite-warning');
    
    if (!prerequisites || prerequisites.length === 0) {
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
        return;
    }

    const currentTermCourses = document.getElementById(term + 'Courses');
    if (!currentTermCourses) return;

    const selectedCourses = Array.from(currentTermCourses.querySelectorAll('select'))
        .map(select => select.value)
        .filter(value => value && value !== courseCode);

    const hasPrerequisiteInSameTerm = prerequisites.some(prereq => 
        selectedCourses.includes(prereq)
    );

    if (hasPrerequisiteInSameTerm) {
        alert('لا يمكن تسجيل المتطلب السابق في نفس الترم');
        row.querySelector('select').value = '';
        if (noteCell) noteCell.innerHTML = '';
        row.classList.remove('warning-cell');
    } else {
        if (noteCell) noteCell.innerHTML = `تحذير: يحتاج المتطلبات: ${prerequisites.join(', ')}`;
        row.classList.add('warning-cell');
    }
}

function updatePointsValue(slider) {
    const valueSpan = slider.nextElementSibling;
    if (valueSpan) valueSpan.textContent = slider.value;
    calculateAllTerms();
}

function updateCourseStatus(select) {
    const row = select.closest('tr');
    if (!row) return;

    const status = parseInt(select.value);
    const hoursInput = row.querySelector('.hours');
    const registeredHours = row.querySelector('.registered-hours');

    if (hoursInput && registeredHours) {
        registeredHours.textContent = status === 1 ? hoursInput.value : '0';
    }

    row.classList.remove('course-new', 'course-failed');
    if (status === 1) {
        row.classList.add('course-new');
    } else {
        row.classList.add('course-failed');
    }

    calculateAllTerms();
}

function addCourseRow(term) {
    const container = document.getElementById(term + 'Courses');
    if (!container) return;

    const table = container.querySelector('table');
    if (!table) return;

    const rowCount = table.querySelectorAll('tr:not(:first-child)').length + 1;

    const newRow = document.createElement('tr');
    newRow.id = `${term}_row_${rowCount}`;
    newRow.innerHTML = `
        <td>${rowCount}</td>
        <td>
            <select onchange="updateCourseData(this, '${term}')" class="course-select">
                <option value="">اختر المقرر</option>
                ${generateRemainingCourseOptions(term, rowCount)}
            </select>
        </td>
        <td>
            <div class="points-container">
                <input type="range" min="6" max="10" step="0.1" value="6" class="points points-slider" onchange="updatePointsValue(this)" oninput="updatePointsValue(this)">
                <span class="points-value">6</span>
            </div>
        </td>
        <td><input type="number" value="0" class="hours" onchange="calculateAllTerms()" min="0" max="6"></td>
        <td>
            <select class="status" onchange="updateCourseStatus(this)">
                <option value="0">مادة رسوب</option>
                <option value="1">مادة جديدة</option>
            </select>
        </td>
        <td class="result-cell registered-hours">0</td>
        <td class="prerequisite-warning"></td>
        <td class="no-print">
            <button class="clear-course-btn" onclick="clearCourseRow('${newRow.id}')" title="مسح هذا المقرر">
                <i class="fas fa-trash"></i> حذف
            </button>
        </td>
    `;

    table.appendChild(newRow);
}

function deleteLastCourseRow(termId) {
    const container = document.getElementById(termId);
    if (!container) return;

    const rows = container.querySelectorAll('table tr:not(:first-child)');
    if (rows.length > 0) {
        rows[rows.length - 1].remove();
        calculateAllTerms();
    }
}

function clearCourseRow(rowId) {
    const row = document.getElementById(rowId);
    if (!row) return;

    const select = row.querySelector('select');
    const hoursInput = row.querySelector('.hours');
    const statusSelect = row.querySelector('.status');
    const pointsSlider = row.querySelector('.points');
    const pointsValue = row.querySelector('.points-value');
    const noteCell = row.querySelector('.prerequisite-warning');

    if (select) select.value = '';
    if (hoursInput) hoursInput.value = '0';
    if (statusSelect) statusSelect.value = '0';
    if (pointsSlider) {
        pointsSlider.value = '6';
        if (pointsValue) pointsValue.textContent = '6';
    }
    if (noteCell) noteCell.innerHTML = '';

    row.classList.remove('course-new', 'course-failed', 'warning-cell');

    calculateAllTerms();
}

function clearTermCourses(termId) {
    const container = document.getElementById(termId);
    if (!container) return;

    const rows = container.querySelectorAll('table tr:not(:first-child)');
    rows.forEach(row => clearCourseRow(row.id));

    calculateAllTerms();
}

function updateAllDropdowns() {
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (container) {
            const selects = container.querySelectorAll('select.course-select');
            selects.forEach((select, index) => {
                const currentValue = select.value;
                select.innerHTML = generateRemainingCourseOptions(term, index + 1);
                select.value = currentValue;
            });
        }
    });
}

function calculateAllTerms() {
    let cumulativeHours = cumulativeData.hours;
    let cumulativePoints = cumulativeData.points;
    let totalRegisteredHours = 0;

    const terms = [
        { id: 'firstTerm', resultId: 'firstTermSummary' },
        { id: 'secondTerm', resultId: 'secondTermSummary' },
        { id: 'summerTerm', resultId: 'summerTermSummary' }
    ];

    terms.forEach(term => {
        const container = document.getElementById(term.id + 'Courses');
        if (!container) return;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        const result = calculateTermResult(rows);
        
        cumulativePoints += result.totalPoints;
        cumulativeHours += result.totalHours;
        totalRegisteredHours += result.registeredHours;

        updateTermSummary(term.id, result, cumulativePoints, cumulativeHours);
    });

    const totalRegisteredElement = document.getElementById('totalRegisteredHours');
    if (totalRegisteredElement) totalRegisteredElement.textContent = totalRegisteredHours;
}

function generateTermSummary(term) {
    return `
        <table class="term-summary-table">
            <tr>
                <th>إجمالى النقاط</th>
                <th>إجمالى الساعات</th>
                <th>ساعات مسجلة</th>
                <th>معدل الترم</th>
                <th>إجمالى النقاط بعد</th>
                <th>إجمالى الساعات بعد</th>
                <th>المعدل التراكمي</th>
            </tr>
            <tr>
                <td id="${term}TotalPoints" class="result-cell">0</td>
                <td id="${term}TotalHours" class="result-cell">0</td>
                <td id="${term}RegisteredHours" class="result-cell">0</td>
                <td id="${term}GPA" class="result-cell">0</td>
                <td id="${term}TotalPointsAfter" class="result-cell">0</td>
                <td id="${term}TotalHoursAfter" class="result-cell">0</td>
                <td id="${term}OverallGPA" class="result-cell">0</td>
            </tr>
        </table>
    `;
}

function calculateTermResult(rows) {
    let totalPoints = 0;
    let totalHours = 0;
    let registeredHours = 0;

    rows.forEach(row => {
        const pointsInput = row.querySelector('.points');
        const hoursInput = row.querySelector('.hours');
        const statusSelect = row.querySelector('.status');
        const registeredHoursCell = row.querySelector('.registered-hours');
        
        if (!pointsInput || !hoursInput || !statusSelect || !registeredHoursCell) return;

        const points = parseFloat(pointsInput.value) || 0;
        const hours = parseFloat(hoursInput.value) || 0;
        const status = parseInt(statusSelect.value) || 0;
        
        const calculatedHours = status === 1 ? hours : 0;
        
        registeredHoursCell.textContent = calculatedHours;
        
        totalPoints += points;
        totalHours += hours;
        registeredHours += calculatedHours;
    });

    const termGPA = totalHours > 0 ? (totalPoints / totalHours) : 0;

    return {
        totalPoints,
        totalHours,
        registeredHours,
        termGPA
    };
}

function updateTermSummary(term, result, cumulativePoints, cumulativeHours) {
    const elements = {
        totalPoints: document.getElementById(term + 'TotalPoints'),
        totalHours: document.getElementById(term + 'TotalHours'),
        registeredHours: document.getElementById(term + 'RegisteredHours'),
        gpa: document.getElementById(term + 'GPA'),
        totalPointsAfter: document.getElementById(term + 'TotalPointsAfter'),
        totalHoursAfter: document.getElementById(term + 'TotalHoursAfter'),
        overallGPA: document.getElementById(term + 'OverallGPA')
    };

    if (elements.totalPoints) elements.totalPoints.textContent = result.totalPoints.toFixed(1);
    if (elements.totalHours) elements.totalHours.textContent = result.totalHours;
    if (elements.registeredHours) elements.registeredHours.textContent = result.registeredHours;
    if (elements.gpa) elements.gpa.textContent = result.termGPA.toFixed(2);
    
    const totalPointsAfter = cumulativePoints;
    const totalHoursAfter = cumulativeHours;
    const overallGPA = totalHoursAfter > 0 ? (totalPointsAfter / totalHoursAfter) : 0;
    
    if (elements.totalPointsAfter) elements.totalPointsAfter.textContent = totalPointsAfter.toFixed(1);
    if (elements.totalHoursAfter) elements.totalHoursAfter.textContent = totalHoursAfter;
    if (elements.overallGPA) elements.overallGPA.textContent = overallGPA.toFixed(2);
}

function saveRescuePlan() {
    if (!currentStudent) {
        alert('يرجى اختيار طالب أولاً');
        return;
    }
    
    if (!validateRescuePlan()) {
        return;
    }
    
    const planData = {
        planId: UnifiedDatabase.planCounter,
        studentCode: currentStudent.code,
        studentName: currentStudent.name,
        timestamp: new Date().toISOString(),
        terms: {}
    };
    
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (!container) return;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        const courses = [];
        
        rows.forEach(row => {
            const select = row.querySelector('select');
            const points = row.querySelector('.points');
            const hours = row.querySelector('.hours');
            const status = row.querySelector('.status');
            
            if (select && select.value) {
                courses.push({
                    code: select.value,
                    points: points ? points.value : '6',
                    hours: hours ? hours.value : '0',
                    status: status ? status.value : '0'
                });
            }
        });
        
        planData.terms[term] = courses;
    });
    
    UnifiedDatabase.rescuePlans.push(planData);
    localStorage.setItem('rescuePlansDB', JSON.stringify(UnifiedDatabase.rescuePlans));
    
    UnifiedDatabase.planCounter++;
    localStorage.setItem('planCounter', UnifiedDatabase.planCounter.toString());
    
    showSingleSuccessMessage(`تم حفظ الخطة الدراسية بنجاح برقم: ${planData.planId}`);
}


function printRescuePlan() {
    // إنشاء عنصر style لإعدادات الطباعة
    const printStyle = document.createElement('style');
    printStyle.id = 'print-style';
    printStyle.innerHTML = `
        @media print {
            @page {
                margin: 10mm;
                margin-top: 0;
                @top-left {
                    content: none;
                }
                @top-right {
                    content: none;
                }
                @top-center {
                    content: none;
                }
                @bottom-center {
                    content: "صفحة " counter(page) " من " counter(pages);
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    font-size: 12px;
                    color: #34495e;
                }
            }
            header, footer, .print-footer, .no-print, #userWelcome, .title-container, .logo-section {
                display: none !important;
            }
            .no-print, .button-container, .scroll-buttons {
                display: none !important;
            }
            .rescue-plan-table, .term-summary-table {
                page-break-inside: auto;
                page-break-after: auto;
                break-inside: auto;
                margin-top: 5px;
                margin-bottom: 5px;
                orphans: 3;
                widows: 3;
            }
            .rescue-plan-table tr, .term-summary-table tr {
                page-break-inside: avoid;
                page-break-after: auto;
            }
            .header.institute-info {
                display: none !important;
            }
            .print-header {
                display: flex !important;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
                padding-bottom: 5px;
                border-bottom: 3px solid #2c5fa1;
            }
            .print-header .logo {
                max-height: 70px;
                max-width: 120px;
                object-fit: contain;
            }
            .print-title {
                text-align: center;
                flex-grow: 1;
            }
            .print-title .institute-name {
                font-size: 20px;
                color: #2c5fa1;
                font-weight: bold;
                margin-bottom: 5px;
            }
            .print-title .plan-title {
                font-size: 18px;
                color: #34495e;
                margin-bottom: 5px;
            }
            .print-title .ministerial-decree {
                font-size: 16px;
                color: #34495e;
                margin-bottom: 5px;
            }
            .plan-subtitle {
                text-align: center;
                font-size: 16px;
                color: #34495e;
                font-weight: bold;
                margin: 5px 0;
                padding: 5px 0;
                border-top: 3px solid #2c5fa1;
                border-bottom: 3px solid #2c5fa1;
            }
            .container {
                padding: 10mm;
            }
        }
    `;
    document.head.appendChild(printStyle);

    // إنشاء print-header لاحتواء الشعارات والنصوص
    let printHeader = document.createElement('div');
    printHeader.className = 'print-header';
    const header = document.querySelector('.header');
    header.insertBefore(printHeader, header.firstChild);

    // إضافة الشعارات والنصوص إلى print-header
    const ministryLogoSrc = document.querySelector('#ministryLogo').src;
    const instituteLogoSrc = document.querySelector('#instituteLogo').src;
    printHeader.innerHTML = `
        <img class="logo" src="${ministryLogoSrc}" alt="شعار الوزارة" style="display: ${ministryLogoSrc ? 'block' : 'none'};">
        <div class="print-title">
            <div class="institute-name">المعهد العالي للعلوم الإدارية بالقطامية</div>
            <div class="plan-title">نظام الإرشاد الأكاديمي وخطة الإنقاذ الدراسية</div>
            <div class="ministerial-decree">بناءً على القرار الوزاري رقم (4) بتاريخ 2025/9/2</div>
        </div>
        <img class="logo" src="${instituteLogoSrc}" alt="شعار المعهد" style="display: ${instituteLogoSrc ? 'block' : 'none'};">
    `;

    // إضافة plan-subtitle بعد print-header
    let planSubtitle = document.createElement('div');
    planSubtitle.className = 'plan-subtitle';
    planSubtitle.textContent = 'الخطة الدراسية';
    header.insertBefore(planSubtitle, printHeader.nextSibling);

    // إخفاء العناصر غير المرغوب فيها أثناء الطباعة
    const elementsToHide = document.querySelectorAll('.no-print, .button-container, .scroll-buttons, #userWelcome, .title-container, .logo-section');
    elementsToHide.forEach(element => {
        element.style.display = 'none';
    });

    const originalHeader = document.querySelector('.header.institute-info');
    if (originalHeader) originalHeader.style.display = 'none';

    // تنفيذ الطباعة
    window.print();

    // استعادة العناصر بعد الطباعة وإزالة العناصر الديناميكية
    elementsToHide.forEach(element => {
        element.style.display = '';
    });
    if (originalHeader) originalHeader.style.display = 'block';

    // إزالة العناصر الديناميكية لمنع التكرار
    printHeader.remove();
    planSubtitle.remove();

    // إزالة قواعد CSS الخاصة بالطباعة
    printStyle.remove();
}

function optimizeRescuePlan() {
    if (!currentStudent) {
        alert('يرجى اختيار طالب أولاً');
        return;
    }

    clearTermCourses('firstTermCourses');
    clearTermCourses('secondTermCourses');
    clearTermCourses('summerTermCourses');

    const studentProgram = currentStudent.program;
    const allProgramCourses = UnifiedDatabase.courses.filter(course => 
        course.program === studentProgram || course.program === 'كلا البرنامجين'
    );

    const passedCourseCodes = lastPassedCourses.map(course => course.code);
    const failedCourseCodes = lastFailedCourses.map(course => course.code);
    
    let remainingCourses = allProgramCourses.filter(course => 
        !passedCourseCodes.includes(course.code) && !failedCourseCodes.includes(course.code)
    );
    
    remainingCourses.sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.term - b.term;
    });

    const allCoursesToPlan = [...lastFailedCourses.map(course => ({
        ...course,
        isFailed: true
    })), ...remainingCourses.map(course => ({
        ...course,
        isFailed: false
    }))];

    const optimizedPlan = optimizeCourseDistribution(allCoursesToPlan);
    
    fillTermWithCourses('firstTermCourses', optimizedPlan.firstTerm);
    fillTermWithCourses('secondTermCourses', optimizedPlan.secondTerm);
    fillTermWithCourses('summerTermCourses', optimizedPlan.summerTerm);

    calculateAllTerms();
    updateAllDropdowns();
    showSingleSuccessMessage('تم تحسين خطة الإنقاذ تلقائياً مع مراعاة المتطلبات والمستويات الدراسية');
}

function optimizeCourseDistribution(courses) {
    const firstTerm = [];
    const secondTerm = [];
    const summerTerm = [];

    const sortedCourses = courses.sort((a, b) => {
        const courseA = UnifiedDatabase.courses.find(c => c.code === a.code);
        const courseB = UnifiedDatabase.courses.find(c => c.code === b.code);
        
        if (!courseA || !courseB) return 0;
        if (courseA.level !== courseB.level) return courseA.level - courseB.level;
        return courseA.term - courseB.term;
    });

    const electiveCounts = {};
    const program = currentStudent.program;

    sortedCourses.forEach(course => {
        const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code);
        if (!courseInfo) return;

        const prerequisites = coursePrerequisites[course.code] || [];
        const hasUnsatisfiedPrerequisites = prerequisites.some(prereq => 
            lastFailedCourses.some(fc => fc.code === prereq) && 
            !firstTerm.some(c => c.code === prereq) &&
            !secondTerm.some(c => c.code === prereq) &&
            !summerTerm.some(c => c.code === prereq)
        );

        let canAdd = true;
        if (!course.isFailed && courseInfo.type === 'elective') {
            const key = `${courseInfo.level}-${courseInfo.term}`;
            const maxAllowed = maxElectives[program]?.[courseInfo.level]?.[courseInfo.term] || 0;
            const currentCount = electiveCounts[key] || 0;
            if (currentCount >= maxAllowed) {
                canAdd = false;
            }
        }

        if (!hasUnsatisfiedPrerequisites && canAdd) {
            let added = false;
            if (firstTerm.length < 6) {
                firstTerm.push(course);
                added = true;
            } else if (secondTerm.length < 6) {
                secondTerm.push(course);
                added = true;
            } else if (summerTerm.length < 2) {
                summerTerm.push(course);
                added = true;
            }

            if (added && !course.isFailed && courseInfo.type === 'elective') {
                const key = `${courseInfo.level}-${courseInfo.term}`;
                if (!electiveCounts[key]) electiveCounts[key] = 0;
                electiveCounts[key]++;
            }
        }
    });

    return { firstTerm, secondTerm, summerTerm };
}

function validateRescuePlan() {
    if (!currentStudent) {
        alert('يرجى اختيار طالب أولاً');
        return false;
    }

    let isValid = true;
    let warnings = [];
    const electiveCounts = {};

    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    let totalCourses = 0;

    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (!container) return;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        const coursesInTerm = [];
        
        rows.forEach(row => {
            const select = row.querySelector('select');
            if (select && select.value) {
                coursesInTerm.push(select.value);
                totalCourses++;

                // التحقق من حدود المواد الاختيارية
                const courseInfo = UnifiedDatabase.courses.find(c => c.code === select.value);
                if (courseInfo && courseInfo.type === 'elective') {
                    const key = `${courseInfo.level}-${courseInfo.term}`;
                    const maxAllowed = maxElectives[currentStudent.program]?.[courseInfo.level]?.[courseInfo.term] || 0;
                    electiveCounts[key] = (electiveCounts[key] || 0) + 1;
                    if (electiveCounts[key] > maxAllowed) {
                        isValid = false;
                        warnings.push(`❌ تم تجاوز الحد الأقصى للمواد الاختيارية في المستوى ${courseInfo.level} الترم ${courseInfo.term}: مسموح بـ ${maxAllowed} فقط`);
                    }
                }
            }
        });

        // التحقق من التكرارات
        const duplicates = coursesInTerm.filter((course, index) => coursesInTerm.indexOf(course) !== index);
        if (duplicates.length > 0) {
            isValid = false;
            warnings.push(`❌ يوجد تكرار في المقررات بالترم ${getTermName(term)}: ${duplicates.join(', ')}`);
        }

        // التحقق من المتطلبات السابقة
        coursesInTerm.forEach(courseCode => {
            const prerequisites = coursePrerequisites[courseCode] || [];
            prerequisites.forEach(prereq => {
                if (coursesInTerm.includes(prereq)) {
                    isValid = false;
                    warnings.push(`❌ المقرر ${courseCode} يحتاج ${prereq} ولا يمكن وجودهما في نفس الترم`);
                }
            });
        });
    });

    if (totalCourses === 0) {
        isValid = false;
        warnings.push('❌ لم يتم إضافة أي مقررات إلى الخطة');
    }

    if (totalCourses > 14) {
        warnings.push(`⚠️ عدد المقررات المسجلة (${totalCourses}) يتجاوز الحد المسموح (14 مقرر)`);
    }

    if (isValid) {
        showSingleSuccessMessage('✅ الخطة الدراسية صحيحة وجاهزة للحفظ');
        return true;
    } else {
        alert('تحذيرات الخطة:\n\n' + warnings.join('\n'));
        return false;
    }
}

function showRemainingCoursesModal() {
    if (!currentStudent) {
        alert('يرجى اختيار طالب أولاً');
        return;
    }

    const studentProgram = currentStudent.program;
    const allProgramCourses = UnifiedDatabase.courses.filter(course => 
        course.program === studentProgram || course.program === 'كلا البرنامجين'
    );
    const passedCourseCodes = lastPassedCourses.map(course => course.code);
    const failedCourseCodes = lastFailedCourses.map(course => course.code);
    
    let remainingCourses = allProgramCourses.filter(course => 
        !passedCourseCodes.includes(course.code) && !failedCourseCodes.includes(course.code)
    );
    
    remainingCourses.sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.term - b.term;
    });

    let coursesHtml = `
        <h3>المقررات المتبقية للطالب ${currentStudent.name}</h3>
        <p>البرنامج: ${studentProgram} - عدد المقررات: ${remainingCourses.length}</p>
        <p>انقر على أي مقرر لإضافته تلقائياً إلى أول خلية فارغة في الترمات</p>
        <div class="remaining-courses-actions">
            <button class="auto-fill-btn" onclick="selectAllRemainingCourses()">
                <i class="fas fa-check-square"></i> تظليل جميع المقررات
            </button>
            <button class="auto-fill-btn" onclick="addSelectedCourses()">
                <i class="fas fa-plus-circle"></i> إضافة المقررات المظللة
            </button>
            <button class="auto-fill-btn" onclick="addAllRemainingCourses()">
                <i class="fas fa-bolt"></i> إضافة جميع المقررات
            </button>
        </div>
        <table class="remaining-courses-table">
            <tr>
                <th>تحديد</th>
                <th>الكود</th>
                <th>اسم المقرر</th>
                <th>المستوى</th>
                <th>الترم</th>
                <th>الساعات</th>
                <th>النوع</th>
                <th>المتطلب السابق</th>
            </tr>
    `;

    remainingCourses.forEach(course => {
        const prerequisites = coursePrerequisites[course.code] || [];
        const prerequisiteText = prerequisites.length > 0 ? prerequisites.join(', ') : 'لا يوجد';
        
        coursesHtml += `
            <tr class="clickable-course">
                <td><input type="checkbox" class="course-checkbox" value="${course.code}"></td>
                <td onclick="addCourseToPlan('${course.code}')">${course.code}</td>
                <td onclick="addCourseToPlan('${course.code}')">${course.name}</td>
                <td onclick="addCourseToPlan('${course.code}')">${course.level}</td>
                <td onclick="addCourseToPlan('${course.code}')">${course.term}</td>
                <td onclick="addCourseToPlan('${course.code}')">${course.hours}</td>
                <td onclick="addCourseToPlan('${course.code}')">${course.type === 'mandatory' ? 'إجباري' : 'اختياري'}</td>
                <td onclick="addCourseToPlan('${course.code}')">${prerequisiteText}</td>
            </tr>
        `;
    });

    coursesHtml += `</table>`;

    const content = document.getElementById('remainingCoursesContent');
    if (content) {
        content.innerHTML = coursesHtml;
    }

    const modal = document.getElementById('remainingCoursesModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function showImprovementCoursesModal() {
    if (!currentStudent) {
        alert('يرجى اختيار طالب أولاً');
        return;
    }

    const improvementCourses = lastPassedCourses.filter(course => {
        const score = parseFloat(course.score) || 0;
        return score < 60 && score >= 50;
    });

    if (improvementCourses.length === 0) {
        alert('لا توجد مواد ناجحة بدرجات أقل من 60 تحتاج للتحسين');
        return;
    }

    let coursesHtml = `
        <h3>المقررات المرشحة للتحسين - ${currentStudent.name}</h3>
        <p>المواد الناجحة التي درجتها أقل من 60 درجة - عدد المقررات: ${improvementCourses.length}</p>
        <p>انقر على أي مقرر لإضافته تلقائياً لتحسين درجته</p>
        <div class="improvement-courses-actions">
            <button class="auto-fill-btn" onclick="selectAllImprovementCourses()" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52);">
                <i class="fas fa-check-square"></i> تظليل جميع المقررات
            </button>
            <button class="auto-fill-btn" onclick="addSelectedImprovementCourses()" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52);">
                <i class="fas fa-plus-circle"></i> إضافة المقررات المظللة
            </button>
            <button class="auto-fill-btn" onclick="addAllImprovementCourses()" style="background: linear-gradient(135deg, #ff6b6b, #ee5a52);">
                <i class="fas fa-bolt"></i> إضافة جميع المقررات
            </button>
        </div>
        <table class="improvement-courses-table">
            <tr>
                <th>تحديد</th>
                <th>الكود</th>
                <th>اسم المقرر</th>
                <th>الدرجة الحالية</th>
                <th>التقدير</th>
                <th>المستوى</th>
                <th>الترم</th>
                <th>النوع</th>
            </tr>
    `;

    improvementCourses.forEach(course => {
        const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code) || {};
        
        coursesHtml += `
            <tr class="clickable-course improvement-course">
                <td><input type="checkbox" class="improvement-checkbox" value="${course.code}"></td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${course.code}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${course.name}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')" style="color: #e74c3c; font-weight: bold;">${course.score}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${course.grade}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${courseInfo.level || 'غير محدد'}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${courseInfo.term || 'غير محدد'}</td>
                <td onclick="addImprovementCourseToPlan('${course.code}')">${courseInfo.type === 'mandatory' ? 'إجباري' : 'اختياري'}</td>
            </tr>
        `;
    });

    coursesHtml += `</table>`;

    let modal = document.getElementById('improvementCoursesModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'improvementCoursesModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 90%; max-height: 80vh; overflow: auto;">
                <div class="modal-header">
                    <h2>المقررات المرشحة للتحسين</h2>
                    <button class="modal-close" onclick="closeImprovementCoursesModal()">&times;</button>
                </div>
                <div id="improvementCoursesContent"></div>
                <div class="modal-footer">
                    <button onclick="closeImprovementCoursesModal()" class="clear-db-btn">إغلاق</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const content = document.getElementById('improvementCoursesContent');
    if (content) {
        content.innerHTML = coursesHtml;
    }

    modal.style.display = 'block';
}

function selectAllImprovementCourses() {
    const checkboxes = document.querySelectorAll('.improvement-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
}

function addSelectedImprovementCourses() {
    const checkboxes = document.querySelectorAll('.improvement-checkbox:checked');
    if (checkboxes.length === 0) {
        alert('يرجى تحديد مقررات للتحسين');
        return;
    }

    let addedCount = 0;
    checkboxes.forEach(checkbox => {
        const courseCode = checkbox.value;
        if (addImprovementCourseToPlanSilent(courseCode)) {
            addedCount++;
        }
    });

    if (addedCount > 0) {
        showSingleSuccessMessage(`تم إضافة ${addedCount} مقرر للتحسين في الخطة الدراسية`);
        closeImprovementCoursesModal();
        calculateAllTerms();
        updateAllDropdowns();
    } else {
        alert('لا توجد خلايا فارغة كافية في الترمات. يرجى إضافة صفوف جديدة أولاً.');
    }
}

function addAllImprovementCourses() {
    const checkboxes = document.querySelectorAll('.improvement-checkbox');
    if (checkboxes.length === 0) {
        alert('لا توجد مقررات متاحة للتحسين');
        return;
    }

    let addedCount = 0;
    checkboxes.forEach(checkbox => {
        const courseCode = checkbox.value;
        if (addImprovementCourseToPlanSilent(courseCode)) {
            addedCount++;
        }
    });

    if (addedCount > 0) {
        showSingleSuccessMessage(`تم إضافة ${addedCount} مقرر للتحسين في الخطة الدراسية`);
        closeImprovementCoursesModal();
        calculateAllTerms();
        updateAllDropdowns();
    } else {
        alert('لا توجد خلايا فارغة كافية في الترمات. يرجى إضافة صفوف جديدة أولاً.');
    }
}

function addImprovementCourseToPlanSilent(courseCode) {
    const course = UnifiedDatabase.courses.find(c => c.code === courseCode);
    if (!course) return false;
    
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    
    for (const term of terms) {
        const container = document.getElementById(term + 'Courses');
        if (!container) continue;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        
        for (const row of rows) {
            const select = row.querySelector('select');
            if (select && !select.value) {
                select.value = course.code;
                
                const hoursInput = row.querySelector('.hours');
                if (hoursInput) hoursInput.value = course.hours;
                
                const statusSelect = row.querySelector('.status');
                if (statusSelect) statusSelect.value = '1';
                
                const pointsSlider = row.querySelector('.points');
                const pointsValue = row.querySelector('.points-value');
                if (pointsSlider) {
                    pointsSlider.value = '7';
                    if (pointsValue) pointsValue.textContent = '7';
                }
                
                updateCourseData(select, term);
                
                row.classList.add('course-new');
                row.classList.add('improvement-course');
                
                return true;
            }
        }
    }
    
    return false;
}

function addImprovementCourseToPlan(courseCode) {
    if (addImprovementCourseToPlanSilent(courseCode)) {
        calculateAllTerms();
        updateAllDropdowns();
        showQuickMessage('تم إضافة المقرر للتحسين بنجاح');
    }
}

function closeImprovementCoursesModal() {
    const modal = document.getElementById('improvementCoursesModal');
    if (modal) modal.style.display = 'none';
}

function selectAllRemainingCourses() {
    const checkboxes = document.querySelectorAll('.course-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
}

function addSelectedCourses() {
    const checkboxes = document.querySelectorAll('.course-checkbox:checked');
    if (checkboxes.length === 0) {
        alert('يرجى تحديد مقررات لإضافتها');
        return;
    }

    let addedCount = 0;
    checkboxes.forEach(checkbox => {
        const courseCode = checkbox.value;
        if (addCourseToPlanSilent(courseCode)) {
            addedCount++;
        }
    });

    if (addedCount > 0) {
        showSingleSuccessMessage(`تم إضافة ${addedCount} مقرر إلى الخطة الدراسية`);
        closeRemainingCoursesModal();
        calculateAllTerms();
        updateAllDropdowns();
    } else {
        alert('لا توجد خلايا فارغة كافية في الترمات. يرجى إضافة صفوف جديدة أولاً.');
    }
}

function addAllRemainingCourses() {
    const checkboxes = document.querySelectorAll('.course-checkbox');
    if (checkboxes.length === 0) {
        alert('لا توجد مقررات متاحة للإضافة');
        return;
    }

    let addedCount = 0;
    checkboxes.forEach(checkbox => {
        const courseCode = checkbox.value;
        if (addCourseToPlanSilent(courseCode)) {
            addedCount++;
        }
    });

    if (addedCount > 0) {
        showSingleSuccessMessage(`تم إضافة ${addedCount} مقرر إلى الخطة الدراسية`);
        closeRemainingCoursesModal();
        calculateAllTerms();
        updateAllDropdowns();
    } else {
        alert('لا توجد خلايا فارغة كافية في الترمات. يرجى إضافة صفوف جديدة أولاً.');
    }
}

function addCourseToPlanSilent(courseCode) {
    const course = UnifiedDatabase.courses.find(c => c.code === courseCode);
    if (!course) return false;
    
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    
    for (const term of terms) {
        const container = document.getElementById(term + 'Courses');
        if (!container) continue;

        const rows = container.querySelectorAll('table tr:not(:first-child)');
        
        for (const row of rows) {
            const select = row.querySelector('select');
            if (select && !select.value) {
                select.value = course.code;
                
                const hoursInput = row.querySelector('.hours');
                if (hoursInput) hoursInput.value = course.hours;
                
                const statusSelect = row.querySelector('.status');
                if (statusSelect) statusSelect.value = '1';
                
                updateCourseData(select, term);
                
                row.classList.add('course-new');
                
                return true;
            }
        }
    }
    
    return false;
}

function addCourseToPlan(courseCode) {
    if (addCourseToPlanSilent(courseCode)) {
        calculateAllTerms();
        updateAllDropdowns();
        showQuickMessage('تم إضافة المقرر بنجاح');
    }
}

function closeRemainingCoursesModal() {
    const modal = document.getElementById('remainingCoursesModal');
    if (modal) modal.style.display = 'none';
}

function getTermName(term) {
    const names = {
        'firstTerm': 'الأول',
        'secondTerm': 'الثاني',
        'summerTerm': 'الصيفي'
    };
    return names[term] || term;
}

function showQuickMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #27ae60, #219a52);
        color: white;
        padding: 10px 20px;
        border-radius: 4px;
        z-index: 10000;
    `;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    setTimeout(() => messageDiv.remove(), 3000);
}

window.loadStudentData = loadStudentData;
window.generateRescuePlanForm = generateRescuePlanForm;
window.updatePointsValue = updatePointsValue;
window.updateCourseStatus = updateCourseStatus;
window.updateCourseData = updateCourseData;
window.deleteCourseRow = deleteCourseRow;
window.clearTermCourses = clearTermCourses;
window.addCourseRow = addCourseRow;
window.calculateAllTerms = calculateAllTerms;
window.saveRescuePlan = saveRescuePlan;
window.printRescuePlan = printRescuePlan;
window.autoFillFailedCourses = autoFillFailedCourses;
window.optimizeRescuePlan = optimizeRescuePlan;
window.validateRescuePlan = validateRescuePlan;
window.showRemainingCoursesModal = showRemainingCoursesModal;
window.selectAllRemainingCourses = selectAllRemainingCourses;
window.addSelectedCourses = addSelectedCourses;
window.addAllRemainingCourses = addAllRemainingCourses;
window.addCourseToPlan = addCourseToPlan;
window.closeRemainingCoursesModal = closeRemainingCoursesModal;
window.closePrerequisiteModal = closePrerequisiteModal;
window.closeDuplicateModal = closeDuplicateModal;
window.showImprovementCoursesModal = showImprovementCoursesModal;
window.selectAllImprovementCourses = selectAllImprovementCourses;
window.addSelectedImprovementCourses = addSelectedImprovementCourses;
window.addAllImprovementCourses = addAllImprovementCourses;
window.addImprovementCourseToPlan = addImprovementCourseToPlan;
window.closeImprovementCoursesModal = closeImprovementCoursesModal;