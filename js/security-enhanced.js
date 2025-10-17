// ===================================================================
// نظام الأمان المحسن - كامل مع جميع التحسينات
// ===================================================================

document.addEventListener('DOMContentLoaded', function() {
    
    // منع جميع اختصارات العرض
    document.addEventListener('keydown', function(e) {
        const blockedCombinations = [
            { ctrl: true, key: 'u' },      // عرض المصدر
            { ctrl: true, shift: true, key: 'i' }, // أدوات المطور
            { ctrl: true, shift: true, key: 'j' }, // الكونسول
            { ctrl: true, shift: true, key: 'c' }, // أداة الفحص
            { key: 'F12' },                // أدوات المطور
            { ctrl: true, key: 's' },      // حفظ الصفحة
            { ctrl: true, key: 'p' },      // طباعة
            { ctrl: true, shift: true, key: 'p' }, // طباعة
            { alt: true, key: 'F4' }       // إغلاق النافذة
        ];

        const isBlocked = blockedCombinations.some(combo => {
            return (combo.ctrl === undefined || combo.ctrl === e.ctrlKey) &&
                   (combo.shift === undefined || combo.shift === e.shiftKey) &&
                   (combo.alt === undefined || combo.alt === e.altKey) &&
                   e.key.toLowerCase() === combo.key.toLowerCase();
        });

        if (isBlocked) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            // تشويش الصفحة مؤقتاً
            document.body.style.filter = 'blur(5px)';
            setTimeout(() => {
                document.body.style.filter = 'none';
            }, 1000);
            
            // رسالة للمستخدم
            showTempMessage('❌ هذا الإجراء غير مسموح في النظام');
            return false;
        }
    });

    // منع النقر الأيمن
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        showTempMessage('❌ النقر الأيمن غير مسموح');
        return false;
    });

    // منع سحب المحتوى
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG') {
            e.preventDefault();
            return false;
        }
    });

    // منع النسخ (اختياري)
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        showTempMessage('❌ النسخ غير مسموح');
        return false;
    });

    // كشف وإغلاق أدوات المطور
    let devToolsOpen = false;
    const checkDevTools = setInterval(() => {
        const widthThreshold = window.outerWidth - window.innerWidth > 160;
        const heightThreshold = window.outerHeight - window.innerHeight > 160;
        
        if ((widthThreshold || heightThreshold) && !devToolsOpen) {
            devToolsOpen = true;
            showDevToolsWarning();
        } else if (!widthThreshold && !heightThreshold && devToolsOpen) {
            devToolsOpen = false;
        }
    }, 1000);

    // وظيفة عرض الرسائل المؤقتة
    function showTempMessage(msg) {
        // إزالة أي رسالة سابقة
        const existingMsg = document.getElementById('temp-protection-msg');
        if (existingMsg) {
            document.body.removeChild(existingMsg);
        }

        const msgDiv = document.createElement('div');
        msgDiv.id = 'temp-protection-msg';
        msgDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(220, 53, 69, 0.95);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 18px;
            font-weight: bold;
            z-index: 10000;
            box-shadow: 0 0 30px rgba(0,0,0,0.7);
            border: 2px solid white;
            text-align: center;
            min-width: 300px;
        `;
        msgDiv.textContent = msg;
        document.body.appendChild(msgDiv);
        
        setTimeout(() => {
            if (document.body.contains(msgDiv)) {
                document.body.removeChild(msgDiv);
            }
        }, 2000);
    }

    // وظيفة تحذير أدوات المطور
    function showDevToolsWarning() {
        const warningDiv = document.createElement('div');
        warningDiv.id = 'devtools-warning';
        warningDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.95);
            color: white;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            font-family: Arial, sans-serif;
        `;
        warningDiv.innerHTML = `
            <div style="text-align: center; padding: 40px; background: #dc3545; border-radius: 15px; max-width: 500px;">
                <h1 style="font-size: 28px; margin-bottom: 20px;">⚠️ تم اكتشاف أدوات المطور</h1>
                <p style="font-size: 18px; margin-bottom: 30px;">يجب إغلاق أدوات المطور للمتابعة في استخدام النظام</p>
                <button onclick="closeDevToolsWarning()" style="
                    padding: 12px 30px; 
                    font-size: 16px; 
                    background: white; 
                    color: #dc3545; 
                    border: none; 
                    border-radius: 5px; 
                    cursor: pointer;
                    font-weight: bold;
                ">
                    إعادة تحميل الصفحة
                </button>
            </div>
        `;
        document.body.appendChild(warningDiv);
    }

    // وظيفة إغلاق تحذير أدوات المطور
    window.closeDevToolsWarning = function() {
        const warningDiv = document.getElementById('devtools-warning');
        if (warningDiv) {
            document.body.removeChild(warningDiv);
        }
        window.location.reload();
    };
});