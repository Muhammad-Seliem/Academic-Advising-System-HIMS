// ===================================================================
// نظام إدارة المقررات المتكامل - إضافة، تعديل، حذف، إدارة متقدمة
// ===================================================================

// ✅ دوال المقررات الأساسية
function loadAllCourses() {
    UnifiedDatabase.courses = [
        // ============ برنامج إدارة الأعمال ============
        // المستوى الأول - الفصل الأول (إجباري)
        { code: "E11", name: "مبادىء اقتصاد", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },
        { code: "G12", name: "لغة أجنبية (1)", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },
        { code: "A13", name: "مبادئ المحاسبة المالية", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B14", name: "مبادئ إدارة الأعمال", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },
        { code: "L15", name: "مبادئ القانون", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },
        { code: "S16", name: "مقدمة فى الحاسب الالى", level: "1", hours: 3, term: "1", type: "mandatory", program: "إدارة الأعمال" },

        // المستوى الأول - الفصل الثاني
        { code: "G21", name: "التفكير الإبتكارى", level: "1", hours: 3, term: "2", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B22", name: "السلوك التنظيمى", level: "1", hours: 3, term: "2", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B23", name: "مهارات وطرق الأتصال", level: "1", hours: 3, term: "2", type: "mandatory", program: "إدارة الأعمال" },
        { code: "M24", name: "رياضيات الأعمال", level: "1", hours: 3, term: "2", type: "mandatory", program: "إدارة الأعمال" },
        { code: "E25", name: "موارد اقتصادية", level: "1", hours: 3, term: "2", type: "elective", program: "إدارة الأعمال" },
        { code: "G26", name: "مبادىء علم النفس", level: "1", hours: 3, term: "2", type: "elective", program: "إدارة الأعمال" },
        { code: "G27", name: "مبادئ علم الاجتماع", level: "1", hours: 3, term: "2", type: "elective", program: "إدارة الأعمال" },

        // المستوى الثاني - الفصل الثالث
        { code: "E31", name: "مبادئ الاقتصاد الجزئى", level: "2", hours: 3, term: "3", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B32", name: "إدارة اللوجستيات وسلاسل الإمداد", level: "2", hours: 3, term: "3", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B33", name: "مبادئ التسويق", level: "2", hours: 3, term: "3", type: "mandatory", program: "إدارة الأعمال" },
        { code: "A34", name: "مبادئ محاسبة التكاليف", level: "2", hours: 3, term: "3", type: "mandatory", program: "إدارة الأعمال" },
        { code: "L35", name: "قانون الأعمال", level: "2", hours: 3, term: "3", type: "mandatory", program: "إدارة الأعمال" },
        { code: "S36", name: "تطبيقات مكتبية", level: "2", hours: 3, term: "3", type: "elective", program: "إدارة الأعمال" },
        { code: "G37", name: "حقوق الانسان والسكان", level: "2", hours: 3, term: "3", type: "elective", program: "إدارة الأعمال" },

        // المستوى الثاني - الفصل الرابع
        { code: "A41", name: "مبادئ المحاسبة الإدارية", level: "2", hours: 3, term: "4", type: "mandatory", program: "إدارة الأعمال" },
        { code: "G42", name: "لغة أجنبية (2)", level: "2", hours: 3, term: "4", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B43", name: "إدارة الإنتاج والعمليات", level: "2", hours: 3, term: "4", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B44", name: "نظم معلومات إدارية", level: "2", hours: 3, term: "4", type: "mandatory", program: "إدارة الأعمال" },
        { code: "A45", name: "المحاسبة الحكومية", level: "2", hours: 3, term: "4", type: "elective", program: "إدارة الأعمال" },
        { code: "E46", name: "اقتصاديات النقود والبنوك", level: "2", hours: 3, term: "4", type: "elective", program: "إدارة الأعمال" },

        // المستوى الثالث - الفصل الخامس
        { code: "B51", name: "ريادة الأعمال والمشروعات الصغيرة", level: "3", hours: 3, term: "5", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B52", name: "اخلاقيات الأعمال والحوكمة", level: "3", hours: 3, term: "5", type: "mandatory", program: "إدارة الأعمال" },
        { code: "E53", name: "التحليل الاقتصادى الكلى", level: "3", hours: 3, term: "5", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B54", name: "التسويق الدولى", level: "3", hours: 3, term: "5", type: "mandatory", program: "إدارة الأعمال" },
        { code: "S55", name: "أنظمة معلومات المؤسسات", level: "3", hours: 3, term: "5", type: "elective", program: "إدارة الأعمال" },
        { code: "G56", name: "اقتصاديات الخدمات العامة", level: "3", hours: 3, term: "5", type: "elective", program: "إدارة الأعمال" },
        { code: "B57", name: "الاتصالات التسويقية المتكاملة", level: "3", hours: 3, term: "5", type: "elective", program: "إدارة الأعمال" },

        // المستوى الثالث - الفصل السادس
        { code: "B61", name: "مبادئ الاستثمار", level: "3", hours: 3, term: "6", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B62", name: "الإدارة الاستراتيجية", level: "3", hours: 3, term: "6", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B63", name: "إدارة أعمال دولية", level: "3", hours: 3, term: "6", type: "mandatory", program: "إدارة الأعمال" },
        { code: "E64", name: "تمويل دولى", level: "3", hours: 3, term: "6", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B65", name: "إدارة الجودة الشاملة", level: "3", hours: 3, term: "6", type: "elective", program: "إدارة الأعمال" },
        { code: "E66", name: "اقتصاد دولى", level: "3", hours: 3, term: "6", type: "elective", program: "إدارة الأعمال" },
        { code: "B67", name: "إدارة الأزمات", level: "3", hours: 3, term: "6", type: "elective", program: "إدارة الأعمال" },
        { code: "G68", name: "إدارة التفاوض", level: "3", hours: 3, term: "6", type: "elective", program: "إدارة الأعمال" },

        // المستوى الرابع - الفصل السابع
        { code: "E71", name: "مبادئ المالية العامة", level: "4", hours: 3, term: "7", type: "mandatory", program: "إدارة الأعمال" },
        { code: "M72", name: "الاساليب الكمية واتخاذ القرارات", level: "4", hours: 3, term: "7", type: "mandatory", program: "إدارة الأعمال" },
        { code: "E73", name: "دراسة الجدوى الاقتصادية للمشروعات", level: "4", hours: 3, term: "7", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B74", name: "تنمية وتدريب الموارد البشرية", level: "4", hours: 3, term: "7", type: "elective", program: "إدارة الأعمال" },
        { code: "B75", name: "إدارة التغيير", level: "4", hours: 3, term: "7", type: "elective", program: "إدارة الأعمال" },
        { code: "A76", name: "نظم المعلومات المحاسبية", level: "4", hours: 3, term: "7", type: "elective", program: "إدارة الأعمال" },

        // المستوى الرابع - الفصل الثامن
        { code: "B81", name: "بحوث تسويق", level: "4", hours: 3, term: "8", type: "mandatory", program: "إدارة الأعمال" },
        { code: "M82", name: "احصاء تطبيقى", level: "4", hours: 3, term: "8", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B83", name: "إدارة الموارد البشرية", level: "4", hours: 3, term: "8", type: "mandatory", program: "إدارة الأعمال" },
        { code: "S84", name: "أعمال إلكترونية", level: "4", hours: 3, term: "8", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B85", name: "إدارة المحافظ المالية والمشتقات", level: "4", hours: 3, term: "8", type: "mandatory", program: "إدارة الأعمال" },
        { code: "B86", name: "القيادة", level: "4", hours: 3, term: "8", type: "elective", program: "إدارة الأعمال" },
        { code: "B87", name: "نظرية التنظيم", level: "4", hours: 3, term: "8", type: "elective", program: "إدارة الأعمال" },

        // ============ برنامج نظم معلومات الأعمال ============
        // المستوى الأول - الفصل الأول (إجباري)
        { code: "E11", name: "مبادىء اقتصاد", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "G12", name: "لغة أجنبية (1)", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "A13", name: "مبادئ المحاسبة المالية", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B14", name: "مبادئ إدارة الأعمال", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "L15", name: "مبادئ القانون", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S16", name: "مقدمة فى الحاسب الالى", level: "1", hours: 3, term: "1", type: "mandatory", program: "نظم معلومات الأعمال" },

        // المستوى الأول - الفصل الثاني
        { code: "G21", name: "التفكير الإبتكارى", level: "1", hours: 3, term: "2", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B22", name: "السلوك التنظيمى", level: "1", hours: 3, term: "2", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B23", name: "مهارات وطرق الأتصال", level: "1", hours: 3, term: "2", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "M24", name: "رياضيات الأعمال", level: "1", hours: 3, term: "2", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "E25", name: "موارد اقتصادية", level: "1", hours: 3, term: "2", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G26", name: "مبادىء علم النفس", level: "1", hours: 3, term: "2", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G27", name: "مبادئ علم الاجتماع", level: "1", hours: 3, term: "2", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "S28", name: "تطبيقات مكتبية", level: "1", hours: 3, term: "2", type: "elective", program: "نظم معلومات الأعمال" },

        // المستوى الثاني - الفصل الثالث
        { code: "E31", name: "مبادئ الاقتصاد الجزئى", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B32", name: "إدارة اللوجستيات وسلاسل الإمداد", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B33", name: "مبادئ التسويق", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "A34", name: "مبادئ محاسبة التكاليف", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "L35", name: "قانون الأعمال", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "E36", name: "تنمية اقتصادية", level: "2", hours: 3, term: "3", type: "mandatory", program: "نظم معلومات الأعمال" },

        // المستوى الثاني - الفصل الرابع
        { code: "A41", name: "مبادئ المحاسبة الإدارية", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "G42", name: "لغة أجنبية (2)", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B43", name: "إدارة الإنتاج والعمليات", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B44", name: "نظم معلومات إدارية", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "E45", name: "تحليلات الأعمال", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B46", name: "مبادئ الإدارة المالية", level: "2", hours: 3, term: "4", type: "mandatory", program: "نظم معلومات الأعمال" },

        // المستوى الثالث - الفصل الخامس
        { code: "S51", name: "تصميم برامج الحاسب الآلى", level: "3", hours: 3, term: "5", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S52", name: "قواعد البيانات", level: "3", hours: 3, term: "5", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B53", name: "مبادئ الاستثمار", level: "3", hours: 3, term: "5", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "E54", name: "التحليل الاقتصادى الكلى", level: "3", hours: 3, term: "5", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B55", name: "التأمين وإدارة المخاطر", level: "3", hours: 3, term: "5", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G56", name: "اقتصاديات الخدمات العامة", level: "3", hours: 3, term: "5", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G57", name: "حقوق الانسان", level: "3", hours: 3, term: "5", type: "elective", program: "نظم معلومات الأعمال" },

        // المستوى الثالث - الفصل السادس
        { code: "S61", name: "تحليل وتصميم نظم المعلومات", level: "3", hours: 3, term: "6", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B62", name: "الإدارة الاستراتيجية", level: "3", hours: 3, term: "6", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S63", name: "البنية التحتية لتكنولوجيا المعلومات", level: "3", hours: 3, term: "6", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B64", name: "ريادة الأعمال والمشروعات الصغيرة", level: "3", hours: 3, term: "6", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B65", name: "إدارة الجودة الشاملة", level: "3", hours: 3, term: "6", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "E66", name: "اقتصاد دولى", level: "3", hours: 3, term: "6", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "B67", name: "إدارة الأزمات", level: "3", hours: 3, term: "6", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G68", name: "إدارة التفاوض", level: "3", hours: 3, term: "6", type: "elective", program: "نظم معلومات الأعمال" },

        // المستوى الرابع - الفصل السابع
        { code: "E71", name: "مبادئ المالية العامة", level: "4", hours: 3, term: "7", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "M72", name: "الأساليب الكمية واتخاذ القرارات", level: "4", hours: 3, term: "7", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S73", name: "أنظمة معلومات المؤسسات", level: "4", hours: 3, term: "7", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S74", name: "تحليلات الأعمال والتنقيب فى البيانات", level: "4", hours: 3, term: "7", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S75", name: "تطبيقات فى برمجة الحاسب الآلى", level: "4", hours: 3, term: "7", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "A76", name: "نظم المعلومات المحاسبية", level: "4", hours: 3, term: "7", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "E77", name: "دراسة الجدوى الاقتصادية للمشروعات", level: "4", hours: 3, term: "7", type: "elective", program: "نظم معلومات الأعمال" },

        // المستوى الرابع - الفصل الثامن
        { code: "S81", name: "استراتيجية نظم المعلومات", level: "4", hours: 3, term: "8", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "M82", name: "إحصاء تطبيقى", level: "4", hours: 3, term: "8", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "B83", name: "إدارة الموارد البشرية", level: "4", hours: 3, term: "8", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S84", name: "أعمال إلكترونية", level: "4", hours: 3, term: "8", type: "mandatory", program: "نظم معلومات الأعمال" },
        { code: "S85", name: "تكنولوجيا المعلومات والابتكار", level: "4", hours: 3, term: "8", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "S86", name: "إدارة مخاطر وأمن تكنولوجيا المعلومات", level: "4", hours: 3, term: "8", type: "elective", program: "نظم معلومات الأعمال" },
        { code: "G87", name: "مشروع تخرج", level: "4", hours: 3, term: "8", type: "elective", program: "نظم معلومات الأعمال" }
    ];
    
    localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
    updateCoursesList();
    alert('تم تحميل جميع المقررات بنجاح (' + UnifiedDatabase.courses.length + ' مقرر)');
}

function updateCoursesList() {
    const programFilter = document.getElementById('programFilter').value;
    const filteredCourses = programFilter === 'all' 
        ? UnifiedDatabase.courses 
        : UnifiedDatabase.courses.filter(course => course.program === programFilter);
    
    const list = document.getElementById('coursesList');
    if (!list) return;
    
    list.innerHTML = `
        <div class="courses-management-header">
            <h3>قائمة المقررات المتاحة (${filteredCourses.length} مقرر) - ${programFilter === 'all' ? 'جميع البرامج' : programFilter}</h3>
            <div class="courses-management-buttons">
                <button onclick="showAddCourseModal()" class="auto-fill-btn">
                    <i class="fas fa-plus"></i> إضافة مقرر جديد
                </button>
                <button onclick="showBulkImportModal()" class="auto-fill-btn">
                    <i class="fas fa-file-import"></i> استيراد مقررات
                </button>
                <button onclick="exportCoursesToExcel()" class="auto-fill-btn">
                    <i class="fas fa-file-export"></i> تصدير إلى Excel
                </button>
            </div>
        </div>
    `;
    
    const table = document.createElement('table');
    table.innerHTML = `
        <tr>
            <th>الكود</th>
            <th>اسم المقرر</th>
            <th>المستوى</th>
            <th>الفصل</th>
            <th>الساعات</th>
            <th>النوع</th>
            <th>البرنامج</th>
            <th>المتطلب السابق</th>
            <th class="no-print">الإجراءات</th>
        </tr>
    `;
    
    filteredCourses.forEach(course => {
        const row = document.createElement('tr');
        row.className = course.type === 'mandatory' ? 'course-type-mandatory' : 'course-type-elective';
        
        const prerequisites = coursePrerequisites[course.code] || [];
        const prerequisiteText = prerequisites.length > 0 ? prerequisites.join(', ') : 'لا يوجد';
        
        row.innerHTML = `
            <td>${course.code}</td>
            <td>${course.name}</td>
            <td>${course.level}</td>
            <td>${course.term}</td>
            <td>${course.hours}</td>
            <td>${course.type === 'mandatory' ? 'إجباري' : 'اختياري'}</td>
            <td>${course.program}</td>
            <td>${prerequisiteText}</td>
            <td class="no-print">
                <button onclick="editCourse('${course.code}')" class="edit-course-btn" title="تعديل المقرر">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteCourse('${course.code}')" class="clear-db-btn" title="حذف المقرر">
                    <i class="fas fa-trash"></i>
                </button>
                <button onclick="showPrerequisitesModal('${course.code}')" class="auto-fill-btn" title="إدارة المتطلبات">
                    <i class="fas fa-link"></i>
                </button>
            </td>
        `;
        table.appendChild(row);
    });
    
    list.appendChild(table);
}

// ✅ نظام إدارة المقررات المتقدم
function showAddCourseModal() {
    const modalHTML = `
        <div id="addCourseModal" class="modal" style="display: flex;">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>إضافة مقرر جديد</h3>
                    <button class="modal-close" onclick="closeAddCourseModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="addCourseForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label>كود المقرر *</label>
                                <input type="text" id="newCourseCode" required maxlength="10" 
                                       placeholder="مثال: E11, B22, S51">
                            </div>
                            <div class="form-group">
                                <label>اسم المقرر *</label>
                                <input type="text" id="newCourseName" required 
                                       placeholder="أدخل اسم المقرر بالكامل">
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>المستوى *</label>
                                <select id="newCourseLevel" required>
                                    <option value="">اختر المستوى</option>
                                    <option value="1">المستوى الأول</option>
                                    <option value="2">المستوى الثاني</option>
                                    <option value="3">المستوى الثالث</option>
                                    <option value="4">المستوى الرابع</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>الفصل الدراسي *</label>
                                <select id="newCourseTerm" required>
                                    <option value="">اختر الفصل</option>
                                    <option value="1">الفصل الأول</option>
                                    <option value="2">الفصل الثاني</option>
                                    <option value="3">الفصل الثالث</option>
                                    <option value="4">الفصل الرابع</option>
                                    <option value="5">الفصل الخامس</option>
                                    <option value="6">الفصل السادس</option>
                                    <option value="7">الفصل السابع</option>
                                    <option value="8">الفصل الثامن</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>عدد الساعات *</label>
                                <input type="number" id="newCourseHours" required min="1" max="6" value="3">
                            </div>
                            <div class="form-group">
                                <label>نوع المقرر *</label>
                                <select id="newCourseType" required>
                                    <option value="">اختر النوع</option>
                                    <option value="mandatory">إجباري</option>
                                    <option value="elective">اختياري</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group" style="flex: 1;">
                                <label>البرنامج *</label>
                                <select id="newCourseProgram" required>
                                    <option value="">اختر البرنامج</option>
                                    <option value="إدارة الأعمال">إدارة الأعمال</option>
                                    <option value="نظم معلومات الأعمال">نظم معلومات الأعمال</option>
                                    <option value="كلا البرنامجين">كلا البرنامجين</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group" style="flex: 1;">
                                <label>المتطلبات السابقة</label>
                                <select id="newCoursePrerequisites" multiple style="height: 100px;">
                                    ${generatePrerequisitesOptions()}
                                </select>
                                <small>اضغط Ctrl لاختيار أكثر من مقرر</small>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button onclick="closeAddCourseModal()" class="clear-db-btn">إلغاء</button>
                    <button onclick="addNewCourse()" class="auto-fill-btn">حفظ المقرر</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function generatePrerequisitesOptions() {
    let options = '<option value="">اختر المتطلبات السابقة</option>';
    UnifiedDatabase.courses.forEach(course => {
        options += `<option value="${course.code}">${course.code} - ${course.name}</option>`;
    });
    return options;
}

function closeAddCourseModal() {
    const modal = document.getElementById('addCourseModal');
    if (modal) modal.remove();
}

function addNewCourse() {
    const code = document.getElementById('newCourseCode').value.trim().toUpperCase();
    const name = document.getElementById('newCourseName').value.trim();
    const level = document.getElementById('newCourseLevel').value;
    const term = document.getElementById('newCourseTerm').value;
    const hours = document.getElementById('newCourseHours').value;
    const type = document.getElementById('newCourseType').value;
    const program = document.getElementById('newCourseProgram').value;
    const prerequisitesSelect = document.getElementById('newCoursePrerequisites');
    
    // التحقق من البيانات
    if (!code || !name || !level || !term || !hours || !type || !program) {
        alert('يرجى ملء جميع الحقول الإلزامية');
        return;
    }
    
    // التحقق من عدم تكرار الكود
    const existingCourse = UnifiedDatabase.courses.find(course => course.code === code);
    if (existingCourse) {
        alert('كود المقرر موجود مسبقاً. يرجى استخدام كود مختلف.');
        return;
    }
    
    // جمع المتطلبات السابقة
    const selectedPrerequisites = Array.from(prerequisitesSelect.selectedOptions).map(option => option.value);
    
    // إضافة المقرر الجديد
    const newCourse = {
        code: code,
        name: name,
        level: level,
        term: term,
        hours: parseInt(hours),
        type: type,
        program: program
    };
    
    UnifiedDatabase.courses.push(newCourse);
    
    // إضافة المتطلبات السابقة إذا وجدت
    if (selectedPrerequisites.length > 0) {
        coursePrerequisites[code] = selectedPrerequisites;
    }
    
    // حفظ البيانات
    localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
    
    // تحديث العرض
    updateCoursesList();
    closeAddCourseModal();
    
    alert(`تم إضافة المقرر "${name}" بنجاح`);
}

function editCourse(courseCode) {
    const course = UnifiedDatabase.courses.find(c => c.code === courseCode);
    if (!course) {
        alert('المقرر غير موجود');
        return;
    }
    
    const modalHTML = `
        <div id="editCourseModal" class="modal" style="display: flex;">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>تعديل المقرر: ${course.code}</h3>
                    <button class="modal-close" onclick="closeEditCourseModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="editCourseForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label>كود المقرر *</label>
                                <input type="text" id="editCourseCode" value="${course.code}" required 
                                       maxlength="10" readonly style="background: #f0f0f0;">
                            </div>
                            <div class="form-group">
                                <label>اسم المقرر *</label>
                                <input type="text" id="editCourseName" value="${course.name}" required>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>المستوى *</label>
                                <select id="editCourseLevel" required>
                                    <option value="1" ${course.level === '1' ? 'selected' : ''}>المستوى الأول</option>
                                    <option value="2" ${course.level === '2' ? 'selected' : ''}>المستوى الثاني</option>
                                    <option value="3" ${course.level === '3' ? 'selected' : ''}>المستوى الثالث</option>
                                    <option value="4" ${course.level === '4' ? 'selected' : ''}>المستوى الرابع</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>الفصل الدراسي *</label>
                                <select id="editCourseTerm" required>
                                    ${generateTermOptions(course.term)}
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>عدد الساعات *</label>
                                <input type="number" id="editCourseHours" value="${course.hours}" required min="1" max="6">
                            </div>
                            <div class="form-group">
                                <label>نوع المقرر *</label>
                                <select id="editCourseType" required>
                                    <option value="mandatory" ${course.type === 'mandatory' ? 'selected' : ''}>إجباري</option>
                                    <option value="elective" ${course.type === 'elective' ? 'selected' : ''}>اختياري</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group" style="flex: 1;">
                                <label>البرنامج *</label>
                                <select id="editCourseProgram" required>
                                    <option value="إدارة الأعمال" ${course.program === 'إدارة الأعمال' ? 'selected' : ''}>إدارة الأعمال</option>
                                    <option value="نظم معلومات الأعمال" ${course.program === 'نظم معلومات الأعمال' ? 'selected' : ''}>نظم معلومات الأعمال</option>
                                    <option value="كلا البرنامجين" ${course.program === 'كلا البرنامجين' ? 'selected' : ''}>كلا البرنامجين</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group" style="flex: 1;">
                                <label>المتطلبات السابقة</label>
                                <select id="editCoursePrerequisites" multiple style="height: 100px;">
                                    ${generatePrerequisitesOptionsForEdit(courseCode)}
                                </select>
                                <small>اضغط Ctrl لاختيار أكثر من مقرر</small>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button onclick="closeEditCourseModal()" class="clear-db-btn">إلغاء</button>
                    <button onclick="updateCourse('${courseCode}')" class="auto-fill-btn">حفظ التعديلات</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function generateTermOptions(currentTerm) {
    let options = '';
    for (let i = 1; i <= 8; i++) {
        options += `<option value="${i}" ${currentTerm === i.toString() ? 'selected' : ''}>الفصل ${i}</option>`;
    }
    return options;
}

function generatePrerequisitesOptionsForEdit(currentCourseCode) {
    let options = '';
    UnifiedDatabase.courses.forEach(course => {
        if (course.code !== currentCourseCode) {
            const isSelected = coursePrerequisites[currentCourseCode]?.includes(course.code);
            options += `<option value="${course.code}" ${isSelected ? 'selected' : ''}>${course.code} - ${course.name}</option>`;
        }
    });
    return options;
}

function closeEditCourseModal() {
    const modal = document.getElementById('editCourseModal');
    if (modal) modal.remove();
}

function updateCourse(oldCourseCode) {
    const code = document.getElementById('editCourseCode').value.trim().toUpperCase();
    const name = document.getElementById('editCourseName').value.trim();
    const level = document.getElementById('editCourseLevel').value;
    const term = document.getElementById('editCourseTerm').value;
    const hours = document.getElementById('editCourseHours').value;
    const type = document.getElementById('editCourseType').value;
    const program = document.getElementById('editCourseProgram').value;
    const prerequisitesSelect = document.getElementById('editCoursePrerequisites');
    
    // التحقق من البيانات
    if (!code || !name || !level || !term || !hours || !type || !program) {
        alert('يرجى ملء جميع الحقول الإلزامية');
        return;
    }
    
    // العثور على المقرر وتحديثه
    const courseIndex = UnifiedDatabase.courses.findIndex(c => c.code === oldCourseCode);
    if (courseIndex === -1) {
        alert('المقرر غير موجود');
        return;
    }
    
    // تحديث بيانات المقرر
    UnifiedDatabase.courses[courseIndex] = {
        code: code,
        name: name,
        level: level,
        term: term,
        hours: parseInt(hours),
        type: type,
        program: program
    };
    
    // تحديث المتطلبات السابقة
    const selectedPrerequisites = Array.from(prerequisitesSelect.selectedOptions).map(option => option.value);
    if (selectedPrerequisites.length > 0) {
        coursePrerequisites[code] = selectedPrerequisites;
    } else {
        delete coursePrerequisites[code];
    }
    
    // إذا تم تغيير الكود، نحتاج لتحديث المتطلبات في المقررات الأخرى
    if (oldCourseCode !== code) {
        // تحديث المتطلبات في المقررات الأخرى
        Object.keys(coursePrerequisites).forEach(key => {
            if (coursePrerequisites[key].includes(oldCourseCode)) {
                coursePrerequisites[key] = coursePrerequisites[key].map(prereq => 
                    prereq === oldCourseCode ? code : prereq
                );
            }
        });
        
        // حذف الإدخال القديم
        delete coursePrerequisites[oldCourseCode];
    }
    
    // حفظ البيانات
    localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
    
    // تحديث العرض
    updateCoursesList();
    closeEditCourseModal();
    
    alert(`تم تحديث المقرر "${name}" بنجاح`);
}

function deleteCourse(courseCode) {
    if (!confirm(`هل أنت متأكد من رغبتك في حذف المقرر ${courseCode}؟ هذا الإجراء لا يمكن التراجع عنه.`)) {
        return;
    }
    
    // التحقق من وجود المقرر في المتطلبات السابقة لمقررات أخرى
    const usedInPrerequisites = Object.keys(coursePrerequisites).some(key => 
        coursePrerequisites[key].includes(courseCode)
    );
    
    if (usedInPrerequisites) {
        if (!confirm(`هذا المقرر مستخدم كمتطلب سابق لمقررات أخرى. حذفه قد يؤثر على النظام. هل تريد المتابعة؟`)) {
            return;
        }
    }
    
    // حذف المقرر
    UnifiedDatabase.courses = UnifiedDatabase.courses.filter(c => c.code !== courseCode);
    
    // حذف المتطلبات السابقة المرتبطة به
    delete coursePrerequisites[courseCode];
    
    // إزالة المقرر من متطلبات المقررات الأخرى
    Object.keys(coursePrerequisites).forEach(key => {
        coursePrerequisites[key] = coursePrerequisites[key].filter(prereq => prereq !== courseCode);
    });
    
    // حفظ البيانات
    localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
    
    // تحديث العرض
    updateCoursesList();
    
    alert(`تم حذف المقرر ${courseCode} بنجاح`);
}

function showPrerequisitesModal(courseCode) {
    const course = UnifiedDatabase.courses.find(c => c.code === courseCode);
    if (!course) return;
    
    const prerequisites = coursePrerequisites[courseCode] || [];
    
    const modalHTML = `
        <div id="prerequisitesModal" class="modal" style="display: flex;">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>إدارة المتطلبات السابقة - ${course.code}</h3>
                    <button class="modal-close" onclick="closePrerequisitesModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>المقرر:</strong> ${course.name}</p>
                    
                    <div class="prerequisites-list">
                        <h4>المتطلبات السابقة الحالية:</h4>
                        ${prerequisites.length > 0 ? 
                            `<ul>${prerequisites.map(code => `<li>${code} - ${getCourseName(code)}</li>`).join('')}</ul>` :
                            '<p>لا توجد متطلبات سابقة</p>'
                        }
                    </div>
                    
                    <div class="add-prerequisite">
                        <h4>إضافة متطلب سابق:</h4>
                        <select id="newPrerequisite">
                            <option value="">اختر مقرر</option>
                            ${generatePrerequisitesOptionsForCourse(courseCode)}
                        </select>
                        <button onclick="addPrerequisite('${courseCode}')" class="auto-fill-btn" style="margin-top: 10px;">
                            إضافة متطلب
                        </button>
                    </div>
                </div>
                <div class="modal-footer">
                    <button onclick="closePrerequisitesModal()" class="clear-db-btn">إغلاق</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function getCourseName(courseCode) {
    const course = UnifiedDatabase.courses.find(c => c.code === courseCode);
    return course ? course.name : 'غير معروف';
}

function generatePrerequisitesOptionsForCourse(currentCourseCode) {
    let options = '';
    UnifiedDatabase.courses.forEach(course => {
        if (course.code !== currentCourseCode) {
            options += `<option value="${course.code}">${course.code} - ${course.name}</option>`;
        }
    });
    return options;
}

function closePrerequisitesModal() {
    const modal = document.getElementById('prerequisitesModal');
    if (modal) modal.remove();
}

function addPrerequisite(courseCode) {
    const newPrereq = document.getElementById('newPrerequisite').value;
    if (!newPrereq) {
        alert('يرجى اختيار مقرر');
        return;
    }
    
    if (!coursePrerequisites[courseCode]) {
        coursePrerequisites[courseCode] = [];
    }
    
    if (coursePrerequisites[courseCode].includes(newPrereq)) {
        alert('هذا المقرر مضاف مسبقاً كمتطلب سابق');
        return;
    }
    
    coursePrerequisites[courseCode].push(newPrereq);
    
    // إعادة فتح النافذة لتحديث القائمة
    closePrerequisitesModal();
    showPrerequisitesModal(courseCode);
    
    alert('تم إضافة المتطلب السابق بنجاح');
}

function showBulkImportModal() {
    const modalHTML = `
        <div id="bulkImportModal" class="modal" style="display: flex;">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3>استيراد مقررات من Excel</h3>
                    <button class="modal-close" onclick="closeBulkImportModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="import-instructions">
                        <h4>تعليمات الاستيراد:</h4>
                        <p>1. يجب أن يحتوي ملف Excel على الأعمدة التالية بالترتيب:</p>
                        <ul>
                            <li>الكود (مثال: E11, B22)</li>
                            <li>اسم المقرر</li>
                            <li>المستوى (1-4)</li>
                            <li>الفصل (1-8)</li>
                            <li>الساعات (رقم)</li>
                            <li>النوع (إجباري/اختياري)</li>
                            <li>البرنامج (إدارة الأعمال/نظم معلومات الأعمال/كلا البرنامجين)</li>
                        </ul>
                        <p>2. يمكنك استخدام <a href="#" onclick="downloadCoursesTemplate()">هذا القالب</a> للبدء.</p>
                    </div>
                    
                    <div class="file-upload-area">
                        <input type="file" id="bulkCoursesFile" accept=".xlsx, .xls" style="display: none;">
                        <div class="upload-box" onclick="document.getElementById('bulkCoursesFile').click()">
                            <i class="fas fa-cloud-upload-alt" style="font-size: 48px; color: #2c5fa1; margin-bottom: 15px;"></i>
                            <p>انقر لاختيار ملف Excel أو اسحب الملف هنا</p>
                        </div>
                    </div>
                    
                    <div id="importPreview" style="display: none; margin-top: 20px;">
                        <h4>معاينة البيانات:</h4>
                        <div id="previewTable"></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button onclick="closeBulkImportModal()" class="clear-db-btn">إلغاء</button>
                    <button onclick="processBulkImport()" class="auto-fill-btn" id="processImportBtn" style="display: none;">
                        استيراد البيانات
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // إعداد استماع لاختيار الملف
    document.getElementById('bulkCoursesFile').addEventListener('change', function(e) {
        previewBulkImport(e.target.files[0]);
    });
}

function closeBulkImportModal() {
    const modal = document.getElementById('bulkImportModal');
    if (modal) modal.remove();
}

function previewBulkImport(file) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        if (jsonData.length < 2) {
            alert('الملف لا يحتوي على بيانات');
            return;
        }
        
        // عرض معاينة البيانات
        displayImportPreview(jsonData);
    };
    reader.readAsArrayBuffer(file);
}

function displayImportPreview(data) {
    const previewTable = document.getElementById('previewTable');
    const importPreview = document.getElementById('importPreview');
    const processBtn = document.getElementById('processImportBtn');
    
    let html = '<table style="width: 100%; font-size: 12px;"><tr>';
    
    // العناوين
    data[0].forEach(header => {
        html += `<th>${header}</th>`;
    });
    html += '</tr>';
    
    // البيانات (أول 5 صفوف فقط للمعاينة)
    for (let i = 1; i < Math.min(6, data.length); i++) {
        html += '<tr>';
        data[i].forEach(cell => {
            html += `<td>${cell || ''}</td>`;
        });
        html += '</tr>';
    }
    html += '</table>';
    
    if (data.length > 6) {
        html += `<p>... وعرض ${data.length - 6} صف إضافي</p>`;
    }
    
    previewTable.innerHTML = html;
    importPreview.style.display = 'block';
    processBtn.style.display = 'inline-block';
}

function processBulkImport() {
    const fileInput = document.getElementById('bulkCoursesFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('يرجى اختيار ملف أولاً');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        let importedCount = 0;
        let updatedCount = 0;
        let errorCount = 0;
        
        for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (row && row.length >= 7) {
                try {
                    const courseCode = row[0]?.toString().trim().toUpperCase();
                    const courseName = row[1]?.toString().trim();
                    const level = row[2]?.toString().trim();
                    const term = row[3]?.toString().trim();
                    const hours = parseInt(row[4]) || 3;
                    const type = row[5]?.toString().trim() === 'اختياري' ? 'elective' : 'mandatory';
                    const program = row[6]?.toString().trim();
                    
                    if (!courseCode || !courseName) {
                        errorCount++;
                        continue;
                    }
                    
                    // البحث عن المقرر إذا كان موجوداً
                    const existingIndex = UnifiedDatabase.courses.findIndex(c => c.code === courseCode);
                    
                    if (existingIndex !== -1) {
                        // تحديث المقرر الموجود
                        UnifiedDatabase.courses[existingIndex] = {
                            code: courseCode,
                            name: courseName,
                            level: level,
                            term: term,
                            hours: hours,
                            type: type,
                            program: program
                        };
                        updatedCount++;
                    } else {
                        // إضافة مقرر جديد
                        UnifiedDatabase.courses.push({
                            code: courseCode,
                            name: courseName,
                            level: level,
                            term: term,
                            hours: hours,
                            type: type,
                            program: program
                        });
                        importedCount++;
                    }
                } catch (error) {
                    errorCount++;
                    console.error('Error importing row:', row, error);
                }
            }
        }
        
        // حفظ البيانات
        localStorage.setItem('coursesDB', JSON.stringify(UnifiedDatabase.courses));
        
        // تحديث العرض
        updateCoursesList();
        closeBulkImportModal();
        
        alert(`تم استيراد البيانات بنجاح:\n- ${importedCount} مقرر جديد\n- ${updatedCount} مقرر تم تحديثه\n- ${errorCount} صف به خطأ`);
    };
    reader.readAsArrayBuffer(file);
}

function downloadCoursesTemplate() {
    // إنشاء بيانات نموذجية
    const templateData = [
        ['الكود', 'اسم المقرر', 'المستوى', 'الفصل', 'الساعات', 'النوع', 'البرنامج'],
        ['E11', 'مبادىء اقتصاد', '1', '1', '3', 'إجباري', 'كلا البرنامجين'],
        ['B22', 'السلوك التنظيمى', '1', '2', '3', 'إجباري', 'إدارة الأعمال'],
        ['S51', 'تصميم برامج الحاسب الآلى', '3', '5', '3', 'إجباري', 'نظم معلومات الأعمال']
    ];
    
    const worksheet = XLSX.utils.aoa_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'المقررات');
    
    // تحميل الملف
    XLSX.writeFile(workbook, 'قالب_استيراد_المقررات.xlsx');
}

function exportCoursesToExcel() {
    const worksheet = XLSX.utils.json_to_sheet(UnifiedDatabase.courses.map(course => ({
        'الكود': course.code,
        'اسم المقرر': course.name,
        'المستوى': course.level,
        'الفصل': course.term,
        'الساعات': course.hours,
        'النوع': course.type === 'mandatory' ? 'إجباري' : 'اختياري',
        'البرنامج': course.program
    })));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'المقررات');
    
    // تحميل الملف
    XLSX.writeFile(workbook, `قاعدة_بيانات_المقررات_${new Date().toISOString().split('T')[0]}.xlsx`);
}

// ✅ جعل دوال إدارة المقررات متاحة عالمياً
window.loadAllCourses = loadAllCourses;
window.updateCoursesList = updateCoursesList;
window.showAddCourseModal = showAddCourseModal;
window.closeAddCourseModal = closeAddCourseModal;
window.addNewCourse = addNewCourse;
window.editCourse = editCourse;
window.closeEditCourseModal = closeEditCourseModal;
window.updateCourse = updateCourse;
window.deleteCourse = deleteCourse;
window.showPrerequisitesModal = showPrerequisitesModal;
window.closePrerequisitesModal = closePrerequisitesModal;
window.addPrerequisite = addPrerequisite;
window.showBulkImportModal = showBulkImportModal;
window.closeBulkImportModal = closeBulkImportModal;
window.previewBulkImport = previewBulkImport;
window.processBulkImport = processBulkImport;
window.downloadCoursesTemplate = downloadCoursesTemplate;
window.exportCoursesToExcel = exportCoursesToExcel;