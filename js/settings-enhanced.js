// ===================================================================
// نظام الإعدادات المحسن - كامل مع جميع التحسينات
// ===================================================================

// ✅ دوال إدارة الإعدادات
function saveUserSettings() {
    const advisorName = document.getElementById('advisorName').value;
    const deanName = document.getElementById('deanName').value;
    const directorName = document.getElementById('directorName').value;

    if (!advisorName || !deanName || !directorName) {
        alert('يرجى ملء جميع الحقول الإلزامية');
        return;
    }

    UnifiedDatabase.settings.advisorName = advisorName;
    UnifiedDatabase.settings.deanName = deanName;
    UnifiedDatabase.settings.directorName = directorName;

    localStorage.setItem('userSettings', JSON.stringify(UnifiedDatabase.settings));
    
    // تحديث التوقيعات في الواجهة
    updateSignatureNames();
    
    alert('تم حفظ إعدادات المستخدمين بنجاح');
}

function saveSystemSettings() {
    const instituteName = document.getElementById('instituteName').value;
    const systemName = document.getElementById('systemName').value;

    if (!instituteName || !systemName) {
        alert('يرجى ملء جميع الحقول الإلزامية');
        return;
    }

    UnifiedDatabase.settings.instituteName = instituteName;
    UnifiedDatabase.settings.systemName = systemName;

    localStorage.setItem('userSettings', JSON.stringify(UnifiedDatabase.settings));
    
    // تحديث الواجهة
    const instituteNameHeader = document.getElementById('instituteNameHeader');
    if (instituteNameHeader) instituteNameHeader.textContent = instituteName;
    
    alert('تم حفظ إعدادات النظام بنجاح');
}

function saveSocialLinks() {
    const whatsappUrl = document.getElementById('whatsappUrl').value;
    const facebookUrl = document.getElementById('facebookUrl').value;
    const linkedinUrl = document.getElementById('linkedinUrl').value;
    const instagramUrl = document.getElementById('instagramUrl').value;
    const twitterUrl = document.getElementById('twitterUrl').value;

    UnifiedDatabase.socialLinks.whatsapp = whatsappUrl || "https://wa.me/20123456789";
    UnifiedDatabase.socialLinks.facebook = facebookUrl || "https://facebook.com/institute";
    UnifiedDatabase.socialLinks.linkedin = linkedinUrl || "https://linkedin.com/school/institute";
    UnifiedDatabase.socialLinks.instagram = instagramUrl || "https://instagram.com/institute";
    UnifiedDatabase.socialLinks.twitter = twitterUrl || "https://twitter.com/institute";

    localStorage.setItem('socialLinks', JSON.stringify(UnifiedDatabase.socialLinks));
    loadSocialLinks();
    
    alert('تم حفظ روابط التواصل الاجتماعي بنجاح');
}

// ✅ دوال رفع الشعارات
function previewLogo(input, logoType) {
    const file = input.files[0];
    if (!file) return;

    // ✅ التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
        alert('يرجى اختيار ملف صورة فقط');
        return;
    }

    const reader = new FileReader();
    
    reader.onload = function(e) {
        // ✅ حفظ الصورة كـ Base64 في localStorage
        localStorage.setItem(logoType, e.target.result);
        
        // ✅ عرض المعاينة
        const preview = document.getElementById(logoType + 'Preview');
        if (preview) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        
        // ✅ تحديث الشعار في الواجهة الرئيسية
        updateLogoInHeader(logoType, e.target.result);
        
        alert('✅ تم رفع الشعار بنجاح');
    };
    
    reader.onerror = function() {
        alert('❌ حدث خطأ في قراءة الملف');
    };
    
    reader.readAsDataURL(file); // ✅ هذا هو الحل الأساسي
}

// ✅ دالة مساعدة لتحديث الشعار في الهيدر
function updateLogoInHeader(logoType, base64Image) {
    const logoElement = document.getElementById(logoType);
    if (logoElement) {
        logoElement.src = base64Image;
        logoElement.style.display = 'block';
    }
}

function saveLogos() {
    const ministryLogoUpload = document.getElementById('ministryLogoUpload');
    const instituteLogoUpload = document.getElementById('instituteLogoUpload');

    if (ministryLogoUpload.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem('ministryLogo', e.target.result);
            loadSavedLogos();
        };
        reader.readAsDataURL(ministryLogoUpload.files[0]);
    }

    if (instituteLogoUpload.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem('instituteLogo', e.target.result);
            loadSavedLogos();
        };
        reader.readAsDataURL(instituteLogoUpload.files[0]);
    }

    alert('تم حفظ الشعارات بنجاح');
}

function loadSavedLogos() {
    const ministryLogo = localStorage.getItem('ministryLogo');
    const instituteLogo = localStorage.getItem('instituteLogo');

    const ministryElements = [
        document.getElementById('ministryLogo'),
        document.getElementById('printMinistryLogo')
    ];
    
    const instituteElements = [
        document.getElementById('instituteLogo'),
        document.getElementById('printInstituteLogo')
    ];

    ministryElements.forEach(element => {
        if (element && ministryLogo) {
            element.src = ministryLogo;
            element.style.display = 'block';
        }
    });

    instituteElements.forEach(element => {
        if (element && instituteLogo) {
            element.src = instituteLogo;
            element.style.display = 'block';
        }
    });

    // تحديث المعاينات
    const ministryPreview = document.getElementById('ministryLogoPreview');
    const institutePreview = document.getElementById('instituteLogoPreview');
    
    if (ministryPreview && ministryLogo) {
        ministryPreview.src = ministryLogo;
        ministryPreview.style.display = 'block';
    }
    
    if (institutePreview && instituteLogo) {
        institutePreview.src = instituteLogo;
        institutePreview.style.display = 'block';
    }
}

// ✅ دوال رفع التوقيعات
function previewSignature(input, signatureType) {
    const file = input.files[0];
    if (!file) return;

    // ✅ التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
        alert('يرجى اختيار ملف صورة فقط');
        return;
    }

    // ✅ التحقق من حجم الملف (500KB حد أقصى)
    if (file.size > 500 * 1024) {
        alert('حجم الملف كبير جداً. الحد الأقصى 500KB');
        return;
    }

    const reader = new FileReader();
    
    reader.onload = function(e) {
        // ✅ حفظ التوقيع كـ Base64 في localStorage
        localStorage.setItem(signatureType, e.target.result);
        
        // ✅ عرض المعاينة
        const preview = document.getElementById(signatureType + 'Preview');
        if (preview) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        
        alert('✅ تم رفع التوقيع بنجاح');
    };
    
    reader.onerror = function() {
        alert('❌ حدث خطأ في قراءة ملف التوقيع');
    };
    
    reader.readAsDataURL(file); // ✅ هذا هو الحل الأساسي
}

function saveSignatures() {
    const advisorSignatureUpload = document.getElementById('advisorSignatureUpload');
    const deanSignatureUpload = document.getElementById('deanSignatureUpload');
    const directorSignatureUpload = document.getElementById('directorSignatureUpload');

    // حفظ أسماء الموقعين
    const advisorSignatureName = document.getElementById('advisorSignatureName').value;
    const deanSignatureName = document.getElementById('deanSignatureName').value;
    const directorSignatureName = document.getElementById('directorSignatureName').value;

    if (advisorSignatureName) UnifiedDatabase.settings.advisorName = advisorSignatureName;
    if (deanSignatureName) UnifiedDatabase.settings.deanName = deanSignatureName;
    if (directorSignatureName) UnifiedDatabase.settings.directorName = directorSignatureName;

    localStorage.setItem('userSettings', JSON.stringify(UnifiedDatabase.settings));

    // حفظ صور التوقيعات
    if (advisorSignatureUpload.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem('advisorSignature', e.target.result);
        };
        reader.readAsDataURL(advisorSignatureUpload.files[0]);
    }

    if (deanSignatureUpload.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem('deanSignature', e.target.result);
        };
        reader.readAsDataURL(deanSignatureUpload.files[0]);
    }

    if (directorSignatureUpload.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem('directorSignature', e.target.result);
        };
        reader.readAsDataURL(directorSignatureUpload.files[0]);
    }

    loadSavedSignatures();
    updateSignatureNames();
    
    alert('تم حفظ التوقيعات بنجاح');
}

function loadSavedSignatures() {
    const advisorSignature = localStorage.getItem('advisorSignature');
    const deanSignature = localStorage.getItem('deanSignature');
    const directorSignature = localStorage.getItem('directorSignature');

    // تحديث المعاينات
    const advisorPreview = document.getElementById('advisorSignaturePreview');
    const deanPreview = document.getElementById('deanSignaturePreview');
    const directorPreview = document.getElementById('directorSignaturePreview');
    
    if (advisorPreview && advisorSignature) {
        advisorPreview.src = advisorSignature;
        advisorPreview.style.display = 'block';
    }
    
    if (deanPreview && deanSignature) {
        deanPreview.src = deanSignature;
        deanPreview.style.display = 'block';
    }
    
    if (directorPreview && directorSignature) {
        directorPreview.src = directorSignature;
        directorPreview.style.display = 'block';
    }
}

function updateSignatureNames() {
    // تحديث أسماء الموقعين في النماذج
    const advisorElements = document.querySelectorAll('.signature-name');
    advisorElements.forEach(element => {
        if (element.textContent.includes('المرشد') || element.closest('.signature-box')?.querySelector('div')?.textContent === 'المرشد الأكاديمي') {
            element.textContent = UnifiedDatabase.settings.advisorName;
        }
    });

    // تحديث الحقول في نموذج الإعدادات
    const advisorNameField = document.getElementById('advisorName');
    const deanNameField = document.getElementById('deanName');
    const directorNameField = document.getElementById('directorName');
    
    if (advisorNameField) advisorNameField.value = UnifiedDatabase.settings.advisorName;
    if (deanNameField) deanNameField.value = UnifiedDatabase.settings.deanName;
    if (directorNameField) directorNameField.value = UnifiedDatabase.settings.directorName;
}

// ✅ دوال روابط التواصل الاجتماعي
function loadSocialLinks() {
    const links = [
        { id: 'whatsappLink', url: UnifiedDatabase.socialLinks.whatsapp },
        { id: 'facebookLink', url: UnifiedDatabase.socialLinks.facebook },
        { id: 'linkedinLink', url: UnifiedDatabase.socialLinks.linkedin },
        { id: 'instagramLink', url: UnifiedDatabase.socialLinks.instagram },
        { id: 'twitterLink', url: UnifiedDatabase.socialLinks.twitter },
        { id: 'whatsappLinkMain', url: UnifiedDatabase.socialLinks.whatsapp },
        { id: 'facebookLinkMain', url: UnifiedDatabase.socialLinks.facebook },
        { id: 'linkedinLinkMain', url: UnifiedDatabase.socialLinks.linkedin },
        { id: 'instagramLinkMain', url: UnifiedDatabase.socialLinks.instagram },
        { id: 'twitterLinkMain', url: UnifiedDatabase.socialLinks.twitter },
        { id: 'whatsappLinkFooter', url: UnifiedDatabase.socialLinks.whatsapp },
        { id: 'facebookLinkFooter', url: UnifiedDatabase.socialLinks.facebook },
        { id: 'linkedinLinkFooter', url: UnifiedDatabase.socialLinks.linkedin },
        { id: 'instagramLinkFooter', url: UnifiedDatabase.socialLinks.instagram }
    ];

    links.forEach(link => {
        const element = document.getElementById(link.id);
        if (element) {
            element.href = link.url;
            element.target = '_blank';
        }
    });

    // تحديث الحقول في نموذج الإعدادات
    const whatsappUrlField = document.getElementById('whatsappUrl');
    const facebookUrlField = document.getElementById('facebookUrl');
    const linkedinUrlField = document.getElementById('linkedinUrl');
    const instagramUrlField = document.getElementById('instagramUrl');
    const twitterUrlField = document.getElementById('twitterUrl');
    
    if (whatsappUrlField) whatsappUrlField.value = UnifiedDatabase.socialLinks.whatsapp;
    if (facebookUrlField) facebookUrlField.value = UnifiedDatabase.socialLinks.facebook;
    if (linkedinUrlField) linkedinUrlField.value = UnifiedDatabase.socialLinks.linkedin;
    if (instagramUrlField) instagramUrlField.value = UnifiedDatabase.socialLinks.instagram;
    if (twitterUrlField) twitterUrlField.value = UnifiedDatabase.socialLinks.twitter;
}

// ✅ دوال النسخ الاحتياطي والاستعادة
function backupData() {
    const backupData = {
        students: UnifiedDatabase.students,
        courses: UnifiedDatabase.courses,
        rescuePlans: UnifiedDatabase.rescuePlans,
        settings: UnifiedDatabase.settings,
        socialLinks: UnifiedDatabase.socialLinks,
        timestamp: new Date().toISOString(),
        version: '1.0'
    };

    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `نسخة_احتياطية_نظام_الإرشاد_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    alert('تم إنشاء نسخة احتياطية بنجاح');
}

function restoreData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const backupData = JSON.parse(e.target.result);
                
                if (!confirm(`هل أنت متأكد من استعادة البيانات؟ هذا سيحذف جميع البيانات الحالية.`)) {
                    return;
                }

                // التحقق من صحة البيانات
                if (!backupData.students || !backupData.courses) {
                    alert('ملف النسخة الاحتياطية غير صالح');
                    return;
                }

                // استعادة البيانات
                UnifiedDatabase.students = backupData.students || [];
                UnifiedDatabase.courses = backupData.courses || [];
                UnifiedDatabase.rescuePlans = backupData.rescuePlans || [];
                UnifiedDatabase.settings = backupData.settings || UnifiedDatabase.settings;
                UnifiedDatabase.socialLinks = backupData.socialLinks || UnifiedDatabase.socialLinks;

                // حفظ في localStorage
                localStorage.setItem('studentsDB', JSON.stringify(UnifiedDatabase.students));
                localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
                localStorage.setItem('rescuePlansDB', JSON.stringify(UnifiedDatabase.rescuePlans));
                localStorage.setItem('userSettings', JSON.stringify(UnifiedDatabase.settings));
                localStorage.setItem('socialLinks', JSON.stringify(UnifiedDatabase.socialLinks));

                // تحديث الواجهة
                updateStudentsList();
                updateStudentSelect();
                updateCoursesList();
                loadSocialLinks();
                loadSavedLogos();
                loadSavedSignatures();
                
                if (typeof graduationManager !== 'undefined') {
                    graduationManager.updateGraduationTables();
                }

                alert('تم استعادة البيانات بنجاح');
                
            } catch (error) {
                console.error('Error restoring data:', error);
                alert('خطأ في استعادة البيانات: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// ✅ دوال إدارة الخطط الدراسية المخزنة
function showSavedPlans() {
    const savedPlansSection = document.getElementById('savedPlansSection');
    const savedPlansTable = document.getElementById('savedPlansTable');
    
    if (!savedPlansSection || !savedPlansTable) return;

    if (UnifiedDatabase.rescuePlans.length === 0) {
        savedPlansTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد خطط مخزنة</td></tr>';
    } else {
        savedPlansTable.innerHTML = '';
        
        UnifiedDatabase.rescuePlans.forEach((plan, index) => {
            const row = document.createElement('tr');
            const date = new Date(plan.timestamp).toLocaleDateString('ar-EG');
            
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${plan.planId}</td>
                <td>${plan.studentCode}</td>
                <td>${plan.studentName}</td>
                <td>${date}</td>
                <td class="no-print">
                    <button onclick="viewPlan(${plan.planId})" class="auto-fill-btn" title="عرض الخطة">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="loadPlan(${plan.planId})" class="auto-fill-btn" title="تحميل الخطة">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="deletePlan(${plan.planId})" class="clear-db-btn" title="حذف الخطة">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button onclick="printPlan(${plan.planId})" class="auto-fill-btn" title="طباعة الخطة">
                        <i class="fas fa-print"></i>
                    </button>
                </td>
            `;
            savedPlansTable.appendChild(row);
        });
    }
    
    savedPlansSection.style.display = 'block';
}

function hideSavedPlans() {
    const savedPlansSection = document.getElementById('savedPlansSection');
    if (savedPlansSection) savedPlansSection.style.display = 'none';
}

function viewPlan(planId) {
    const plan = UnifiedDatabase.rescuePlans.find(p => p.planId === planId);
    if (!plan) {
        alert('الخطة غير موجودة');
        return;
    }

    const planDetails = `
        <div class="plan-details-modal">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h3>تفاصيل الخطة الدراسية - ${plan.studentName}</h3>
                    <button class="modal-close" onclick="closePlanDetails()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="plan-info">
                        <p><strong>كود الطالب:</strong> ${plan.studentCode}</p>
                        <p><strong>اسم الطالب:</strong> ${plan.studentName}</p>
                        <p><strong>رقم الخطة:</strong> ${plan.planId}</p>
                        <p><strong>تاريخ الحفظ:</strong> ${new Date(plan.timestamp).toLocaleString('ar-EG')}</p>
                    </div>
                    
                    ${generatePlanDetailsHTML(plan)}
                </div>
                <div class="modal-footer">
                    <button onclick="closePlanDetails()" class="clear-db-btn">إغلاق</button>
                    <button onclick="loadPlan(${planId})" class="auto-fill-btn">تحميل الخطة</button>
                    <button onclick="printPlan(${planId})" class="auto-fill-btn">طباعة الخطة</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', planDetails);
}

function generatePlanDetailsHTML(plan) {
    let html = '';
    const terms = {
        'firstTerm': 'الترم الأول',
        'secondTerm': 'الترم الثاني',
        'summerTerm': 'الترم الصيفي'
    };

    Object.entries(terms).forEach(([termKey, termName]) => {
        const termCourses = plan.terms[termKey] || [];
        if (termCourses.length > 0) {
            html += `
                <div class="term-section">
                    <h4>${termName}</h4>
                    <table>
                        <tr>
                            <th>المقرر</th>
                            <th>النقاط</th>
                            <th>الساعات</th>
                            <th>الحالة</th>
                        </tr>
            `;
            
            termCourses.forEach(course => {
                const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code);
                const courseName = courseInfo ? courseInfo.name : 'غير معروف';
                const status = course.status === '1' ? 'مادة جديدة' : 'مادة رسوب';
                
                html += `
                    <tr>
                        <td>${course.code} - ${courseName}</td>
                        <td>${course.points}</td>
                        <td>${course.hours}</td>
                        <td>${status}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        }
    });
    
    return html;
}

function closePlanDetails() {
    const modal = document.querySelector('.plan-details-modal');
    if (modal) modal.remove();
}

function loadPlan(planId) {
    const plan = UnifiedDatabase.rescuePlans.find(p => p.planId === planId);
    if (!plan) {
        alert('الخطة غير موجودة');
        return;
    }

    // البحث عن الطالب
    const student = UnifiedDatabase.students.find(s => s.code === plan.studentCode);
    if (!student) {
        alert('الطالب غير موجود في قاعدة البيانات');
        return;
    }

    // تعيين الطالب الحالي
    currentStudent = student;
    
    // الانتقال إلى قسم خطة الإنقاذ
    showTab('rescue');
    
    // تأخير لضمان تحميل النموذج
    setTimeout(() => {
        // تحديد الطالب في القائمة
        const studentSelect = document.getElementById('studentSelect');
        if (studentSelect) {
            studentSelect.value = student.code;
            loadStudentData();
            
            // تأخير إضافي لتحميل الخطة
            setTimeout(() => {
                applyPlanToForm(plan);
                alert(`تم تحميل الخطة الدراسية للطالب ${student.name}`);
            }, 1000);
        }
    }, 500);
}

function applyPlanToForm(plan) {
    const terms = ['firstTerm', 'secondTerm', 'summerTerm'];
    
    terms.forEach(term => {
        const container = document.getElementById(term + 'Courses');
        if (!container) return;

        const termCourses = plan.terms[term] || [];
        const rows = container.querySelectorAll('table tr:not(:first-child)');
        
        // تنظيف الترم أولاً
        rows.forEach(row => {
            const select = row.querySelector('select');
            const hoursInput = row.querySelector('.hours');
            const statusSelect = row.querySelector('.status');
            const pointsSlider = row.querySelector('.points');
            const pointsValue = row.querySelector('.points-value');
            
            if (select) select.value = '';
            if (hoursInput) hoursInput.value = '0';
            if (statusSelect) statusSelect.value = '0';
            if (pointsSlider) pointsSlider.value = '6';
            if (pointsValue) pointsValue.textContent = '6';
        });

        // تطبيق البيانات
        termCourses.forEach((course, index) => {
            if (index < rows.length) {
                const row = rows[index];
                const select = row.querySelector('select');
                const hoursInput = row.querySelector('.hours');
                const statusSelect = row.querySelector('.status');
                const pointsSlider = row.querySelector('.points');
                const pointsValue = row.querySelector('.points-value');
                
                if (select) select.value = course.code;
                if (hoursInput) hoursInput.value = course.hours;
                if (statusSelect) statusSelect.value = course.status;
                if (pointsSlider) {
                    pointsSlider.value = course.points;
                    if (pointsValue) pointsValue.textContent = course.points;
                }
                
                // تحديث حالة الصف
                row.classList.remove('course-new', 'course-failed');
                if (course.status === '1') {
                    row.classList.add('course-new');
                } else {
                    row.classList.add('course-failed');
                }
                
                // تحديث بيانات المقرر
                updateCourseData(select, term.replace('Courses', ''));
            }
        });
    });
    
    calculateAllTerms();
}

function deletePlan(planId) {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذه الخطة؟ لا يمكن التراجع عن هذا الإجراء.')) {
        return;
    }

    UnifiedDatabase.rescuePlans = UnifiedDatabase.rescuePlans.filter(p => p.planId !== planId);
    localStorage.setItem('rescuePlansDB', JSON.stringify(UnifiedDatabase.rescuePlans));
    
    showSavedPlans();
    alert('تم حذف الخطة بنجاح');
}

function printPlan(planId) {
    const plan = UnifiedDatabase.rescuePlans.find(p => p.planId === planId);
    if (!plan) {
        alert('الخطة غير موجودة');
        return;
    }

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>طباعة الخطة الدراسية - ${plan.studentName}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; background: white; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; border: 2px solid #34495e; }
                th, td { border: 1px solid #95a5a6; padding: 8px; text-align: center; }
                th { background: #34495e; color: white; font-weight: bold; }
                .logo { max-height: 80px; max-width: 150px; }
                .header { text-align: center; margin-bottom: 20px; }
                .print-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 3px solid #2c5fa1; }
                .print-logos { display: flex; justify-content: space-between; width: 100%; align-items: center; }
                .print-title { text-align: center; flex-grow: 1; }
                .print-title h2 { color: #2c5fa1; margin: 0; font-size: 22px; }
                .print-title h3 { color: #34495e; margin: 5px 0 0 0; font-size: 16px; }
                .student-info { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
                .term-section { margin: 20px 0; }
                .term-title { background: #2c5fa1; color: white; padding: 10px; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="print-header">
                <div class="print-logos">
                    <img src="${localStorage.getItem('ministryLogo') || ''}" class="logo" style="${localStorage.getItem('ministryLogo') ? '' : 'display:none'}">
                    <div class="print-title">
                        <h2>${UnifiedDatabase.settings.instituteName}</h2>
                        <h3>الخطة الدراسية - ${UnifiedDatabase.settings.systemName}</h3>
                        <p>${new Date().toLocaleDateString('ar-EG')}</p>
                    </div>
                    <img src="${localStorage.getItem('instituteLogo') || ''}" class="logo" style="${localStorage.getItem('instituteLogo') ? '' : 'display:none'}">
                </div>
            </div>
            
            <div class="student-info">
                <h3>بيانات الطالب</h3>
                <p><strong>كود الطالب:</strong> ${plan.studentCode}</p>
                <p><strong>اسم الطالب:</strong> ${plan.studentName}</p>
                <p><strong>رقم الخطة:</strong> ${plan.planId}</p>
                <p><strong>تاريخ الإنشاء:</strong> ${new Date(plan.timestamp).toLocaleDateString('ar-EG')}</p>
            </div>
            
            ${generatePrintablePlanHTML(plan)}
            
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

function generatePrintablePlanHTML(plan) {
    let html = '';
    const terms = {
        'firstTerm': 'الترم الأول',
        'secondTerm': 'الترم الثاني', 
        'summerTerm': 'الترم الصيفي'
    };

    Object.entries(terms).forEach(([termKey, termName]) => {
        const termCourses = plan.terms[termKey] || [];
        if (termCourses.length > 0) {
            html += `
                <div class="term-section">
                    <div class="term-title">
                        <h4>${termName}</h4>
                    </div>
                    <table>
                        <tr>
                            <th>م</th>
                            <th>المقرر</th>
                            <th>النقاط</th>
                            <th>الساعات</th>
                            <th>الحالة</th>
                        </tr>
            `;
            
            termCourses.forEach((course, index) => {
                const courseInfo = UnifiedDatabase.courses.find(c => c.code === course.code);
                const courseName = courseInfo ? courseInfo.name : 'غير معروف';
                const status = course.status === '1' ? 'مادة جديدة' : 'مادة رسوب';
                
                html += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${course.code} - ${courseName}</td>
                        <td>${course.points}</td>
                        <td>${course.hours}</td>
                        <td>${status}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        }
    });
    
    return html;
}

function printAllPlans() {
    if (UnifiedDatabase.rescuePlans.length === 0) {
        alert('لا توجد خطط مخزنة للطباعة');
        return;
    }

    const printWindow = window.open('', '_blank');
    let plansHTML = '';

    UnifiedDatabase.rescuePlans.forEach(plan => {
        plansHTML += `
            <div style="page-break-after: always;">
                <div class="print-header">
                    <div class="print-logos">
                        <img src="${localStorage.getItem('ministryLogo') || ''}" class="logo" style="${localStorage.getItem('ministryLogo') ? '' : 'display:none'}">
                        <div class="print-title">
                            <h2>${UnifiedDatabase.settings.instituteName}</h2>
                            <h3>الخطة الدراسية - ${plan.studentName}</h3>
                            <p>${new Date().toLocaleDateString('ar-EG')}</p>
                        </div>
                        <img src="${localStorage.getItem('instituteLogo') || ''}" class="logo" style="${localStorage.getItem('instituteLogo') ? '' : 'display:none'}">
                    </div>
                </div>
                
                <div class="student-info">
                    <p><strong>كود الطالب:</strong> ${plan.studentCode}</p>
                    <p><strong>اسم الطالب:</strong> ${plan.studentName}</p>
                    <p><strong>رقم الخطة:</strong> ${plan.planId}</p>
                </div>
                
                ${generatePrintablePlanHTML(plan)}
            </div>
        `;
    });

    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>جميع الخطط الدراسية</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; background: white; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; border: 2px solid #34495e; }
                th, td { border: 1px solid #95a5a6; padding: 8px; text-align: center; }
                th { background: #34495e; color: white; font-weight: bold; }
                .logo { max-height: 80px; max-width: 150px; }
                .print-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 3px solid #2c5fa1; }
                .print-logos { display: flex; justify-content: space-between; width: 100%; align-items: center; }
                .print-title { text-align: center; flex-grow: 1; }
                .print-title h2 { color: #2c5fa1; margin: 0; font-size: 22px; }
                .print-title h3 { color: #34495e; margin: 5px 0 0 0; font-size: 16px; }
                .student-info { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
                .term-section { margin: 20px 0; }
                .term-title { background: #2c5fa1; color: white; padding: 10px; border-radius: 5px; }
            </style>
        </head>
        <body>
            ${plansHTML}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// ✅ جعل دوال الإعدادات متاحة عالمياً
window.saveUserSettings = saveUserSettings;
window.saveSystemSettings = saveSystemSettings;
window.saveSocialLinks = saveSocialLinks;
window.previewLogo = previewLogo;
window.saveLogos = saveLogos;
window.previewSignature = previewSignature;
window.saveSignatures = saveSignatures;
window.backupData = backupData;
window.restoreData = restoreData;
window.showSavedPlans = showSavedPlans;
window.hideSavedPlans = hideSavedPlans;
window.viewPlan = viewPlan;
window.closePlanDetails = closePlanDetails;
window.loadPlan = loadPlan;
window.deletePlan = deletePlan;
window.printPlan = printPlan;
window.printAllPlans = printAllPlans;