"use strict";

/* =====================================
   SMART STUDY SYSTEM
   Main JavaScript
===================================== */

/* عناصر النظام */
const pages = document.querySelectorAll(".page");
const navItems = document.querySelectorAll(".nav-item");

const subjects = [
    "Introduction to Computer Science",
    "Electronics",
    "Physics",
    "Math Zero",
    "Math 1"
];

const defaultChapters = [
    { name: "Chapter 1", progress: 60, status: "studied" },
    { name: "Chapter 2", progress: 70, status: "studied" },
    { name: "Chapter 3", progress: 20, status: "review" },
    { name: "Chapter 4", progress: 100, status: "mastered" },
    { name: "Chapter 5", progress: 0, status: "pending" },
    { name: "Chapter 6", progress: 0, status: "pending" },
    { name: "Chapter 7", progress: 0, status: "pending" },
    { name: "Chapter 8", progress: 0, status: "pending" }
];

const defaultTasks = [
    { id: 1, title: "مذاكرة Chapter 1 - Math 1", completed: true },
    { id: 2, title: "مراجعة محاضرة Physics", completed: false },
    { id: 3, title: "حل تدريبات البرمجة", completed: false }
];

let currentSubject = "Math 1";
let selectedChapter = 0;
let tasks = loadData("sss_tasks", defaultTasks);
let chapters = loadData("sss_chapters", defaultChapters);

/* حفظ واسترجاع البيانات */

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : structuredClone(fallback);
    } catch (error) {
        return structuredClone(fallback);
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

/* التنقل بين الصفحات */

function showPage(pageName) {
    pages.forEach(page => page.classList.remove("active"));

    const target = document.getElementById(pageName + "Page");

    if (target) {
        target.classList.add("active");
    }

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === pageName
        );
    });

    document.querySelector(".sidebar").classList.remove("open");

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageName === "reports") {
        renderReports();
    }

    if (pageName === "tasks") {
        renderTasks();
    }
}

navItems.forEach(item => {
    item.addEventListener("click", () => {
        showPage(item.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

/* القائمة الجانبية على الهاتف */

document.getElementById("menuBtn").addEventListener("click", () => {
    document.querySelector(".sidebar").classList.toggle("open");
});

/* المظهر الليلي */

function toggleTheme() {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");

    localStorage.setItem("sss_theme", dark ? "dark" : "light");

    document.getElementById("themeBtn").textContent =
        dark ? "☀️" : "🌙";
}

if (localStorage.getItem("sss_theme") === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeBtn").textContent = "☀️";
}

document.getElementById("themeBtn").addEventListener("click", toggleTheme);

document.getElementById("settingsThemeBtn").addEventListener("click", toggleTheme);

/* الإشعارات */

document.getElementById("notificationBtn").addEventListener("click", () => {
    openModal("notificationModal");
});

/* النوافذ */

function openModal(id) {
    document.getElementById(id).classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.classList.remove("show");
        }
    });
});

/* المواد الدراسية */

const allSubjects = document.getElementById("allSubjects");

function renderSubjects() {
    allSubjects.innerHTML = "";

    subjects.forEach(subject => {
        const card = document.createElement("button");
        card.className = "subject-card";

        const icon = subject.includes("Math")
            ? "🧮"
            : subject === "Physics" || subject === "Electronics"
                ? "⚛️"
                : "💻";

        const iconElement = document.createElement("span");
        iconElement.textContent = icon;

        const title = document.createElement("strong");
        title.textContent = subject;

        const action = document.createElement("small");
        action.textContent = "فتح المادة ←";

        card.append(iconElement, title, action);

        card.addEventListener("click", () => {
            openSubject(subject);
        });

        allSubjects.appendChild(card);
    });
}

document.querySelectorAll("[data-subject]").forEach(button => {
    button.addEventListener("click", () => {
        openSubject(button.dataset.subject);
    });
});

function openSubject(subject) {
    currentSubject = subject;

    document.getElementById("subjectName").textContent = subject;

    document.getElementById("subjectSubtitle").textContent =
        subject === "Math 1"
            ? "Calculus with Analytic Geometry"
            : "Study Materials and Learning Progress";

    showPage("subjectDetails");

    renderChapters();
    renderSubjectProgress();
    renderActivities();
}

/* الشابترات */

function renderChapters() {
    const container = document.getElementById("chaptersGrid");

    container.innerHTML = "";

    chapters.forEach((chapter, index) => {
        const card = document.createElement("button");

        let statusClass = "";

        if (chapter.status === "mastered") {
            statusClass = "mastered";
        } else if (chapter.status === "review") {
            statusClass = "review";
        }

        card.className = `chapter-card ${statusClass}`;

        const title = document.createElement("h3");
        title.textContent = chapter.name;

        const percent = document.createElement("strong");
        percent.textContent = chapter.progress + "%";

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = chapter.progress + "%";

        track.appendChild(fill);

        card.append(title, percent, track);

        card.addEventListener("click", () => {
            selectedChapter = index;
            showChapterDetails();
        });

        container.appendChild(card);
    });
}

function showChapterDetails() {
    const chapter = chapters[selectedChapter];

    document.getElementById("chapterModalTitle").textContent =
        chapter.name;

    document.getElementById("chapterModalText").textContent =
        `نسبة إنجاز هذا الجزء: ${chapter.progress}%`;

    document.getElementById("markChapterBtn").textContent =
        chapter.status === "mastered"
            ? "إعادة فتح الجزء للمذاكرة"
            : "تحديد الجزء كمتقن";

    openModal("chapterModal");
}

/* تحديث حالة الشابتر */

document.getElementById("markChapterBtn").addEventListener("click", () => {
    const chapter = chapters[selectedChapter];

    if (chapter.status === "mastered") {
        chapter.status = "studied";
        chapter.progress = 70;
    } else {
        chapter.status = "mastered";
        chapter.progress = 100;
    }

    saveData("sss_chapters", chapters);

    renderChapters();
    renderSubjectProgress();
    renderActivities();

    closeModal("chapterModal");
});

/* حساب نسبة الإنجاز */

function calculateProgress() {
    if (!chapters.length) return 0;

    const total = chapters.reduce(
        (sum, chapter) => sum + chapter.progress,
        0
    );

    return Math.round(total / chapters.length);
}

function renderSubjectProgress() {
    const mastered = chapters.filter(
        item => item.status === "mastered"
    ).length;

    const studying = chapters.filter(
        item => item.status === "studied" || item.status === "review"
    ).length;

    const remaining = chapters.length - mastered - studying;

    const percent = calculateProgress();

    document.getElementById("subjectPercent").textContent =
        percent + "%";

    document.getElementById("subjectProgressCircle")
        .style.setProperty("--progress", percent + "%");

    document.getElementById("subjectMastered").textContent = mastered;

    document.getElementById("subjectStudying").textContent = studying;

    document.getElementById("subjectRemaining").textContent = remaining;
}

/* الأنشطة الأخيرة */

function renderActivities() {
    const container = document.getElementById("recentActivities");

    container.innerHTML = "";

    chapters.slice(0, 4).forEach((chapter, index) => {
        const row = document.createElement("div");
        row.className = "activity-row";

        const status = document.createElement("span");
        status.className = "status-label";

        if (chapter.status === "mastered") {
            status.classList.add("status-mastered");
            status.textContent = "تم الإتقان";
        } else if (chapter.status === "studied") {
            status.classList.add("status-studied");
            status.textContent = "تمت المذاكرة";
        } else if (chapter.status === "review") {
            status.classList.add("status-review");
            status.textContent = "يحتاج إلى مراجعة";
        } else {
            status.classList.add("status-pending");
            status.textContent = "لم يبدأ";
        }

        const name = document.createElement("strong");
        name.textContent = `Part ${index + 1} - ${chapter.name}`;

        const time = document.createElement("span");
        time.textContent = chapter.progress + "%";

        row.append(status, name, time);

        container.appendChild(row);
    });
}

/* بدء المذاكرة */

document.getElementById("studyBtn").addEventListener("click", () => {
    const nextChapter = chapters.findIndex(
        item => item.status !== "mastered"
    );

    if (nextChapter === -1) {
        alert("أحسنت! لقد أتقنت جميع الشابترات.");
        return;
    }

    selectedChapter = nextChapter;
    showChapterDetails();
});

/* المهام اليومية */

const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("taskInput");
    const title = input.value.trim();

    if (!title) return;

    tasks.push({
        id: Date.now(),
        title,
        completed: false
    });

    saveData("sss_tasks", tasks);

    input.value = "";

    renderTasks();
});

function renderTasks() {
    const container = document.getElementById("tasksList");

    container.innerHTML = "";

    const completedCount = tasks.filter(
        task => task.completed
    ).length;

    document.getElementById("taskSummary").textContent =
        `أنجزت ${completedCount} من ${tasks.length} مهام`;

    tasks.forEach(task => {
        const row = document.createElement("div");

        row.className = "task-item";

        if (task.completed) {
            row.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;

            saveData("sss_tasks", tasks);
            renderTasks();
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-task";
        deleteButton.textContent = "حذف";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);

            saveData("sss_tasks", tasks);
            renderTasks();
        });

        row.append(checkbox, title, deleteButton);

        container.appendChild(row);
    });
}

/* التقارير */

function renderReports() {
    const mastered = chapters.filter(
        item => item.status === "mastered"
    ).length;

    const studied = chapters.filter(
        item => item.status === "studied"
    ).length;

    const review = chapters.filter(
        item => item.status === "review"
    ).length;

    const pending = chapters.length - mastered - studied - review;

    const percent = calculateProgress();

    document.getElementById("reportPercent").textContent =
        percent + "%";

    document.getElementById("reportCircle")
        .style.setProperty("--progress", percent + "%");

    const details = document.getElementById("reportDetails");

    details.innerHTML = "";

    const statistics = [
        { name: "تم الإتقان", value: mastered },
        { name: "تمت المذاكرة", value: studied },
        { name: "يحتاج إلى مراجعة", value: review },
        { name: "لم يبدأ", value: pending }
    ];

    statistics.forEach(item => {
        const card = document.createElement("div");
        card.className = "report-item";

        const number = document.createElement("strong");
        number.textContent = item.value;

        const label = document.createElement("span");
        label.textContent = item.name;

        card.append(number, label);
        details.appendChild(card);
    });
}

/* الإحصائيات الرئيسية */

function renderHomeStatistics() {
    const mastered = chapters.filter(
        item => item.status === "mastered"
    ).length;

    const studied = chapters.filter(
        item => item.status === "studied"
    ).length;

    const review = chapters.filter(
        item => item.status === "review"
    ).length;

    const pending = chapters.length - mastered - studied - review;

    const percent = calculateProgress();

    document.getElementById("generalPercent").textContent =
        percent + "%";

    document.getElementById("generalProgress")
        .style.setProperty("--progress", percent + "%");

    document.getElementById("masteredCount").textContent = mastered;
    document.getElementById("studiedCount").textContent = studied;
    document.getElementById("reviewCount").textContent = review;
    document.getElementById("notStartedCount").textContent = pending;
}

/* الاختبارات */

function startExam() {
    const area = document.getElementById("examArea");

    area.innerHTML = "";

    const message = document.createElement("div");
    message.className = "empty-state";

    message.textContent =
        "واجهة الاختبارات جاهزة، لكن بنك الأسئلة ونظام التصحيح يحتاجان إلى ربط نظام الامتحانات المعتمد في المشروع.";

    area.appendChild(message);

    area.scrollIntoView({ behavior: "smooth", block: "center" });
}

document.getElementById("startExamBtn").addEventListener("click", () => {
    showPage("exams");
    startExam();
});

document.querySelectorAll(".exam-launch").forEach(button => {
    button.addEventListener("click", startExam);
});

/* تسجيل الخروج */

document.getElementById("logoutBtn").addEventListener("click", () => {
    const confirmed = confirm("هل تريد تسجيل الخروج؟");

    if (confirmed) {
        alert("واجهة تسجيل الخروج تحتاج إلى ربط نظام المصادقة بالـ Backend.");
    }
});

/* إعادة ضبط بيانات التجربة */

document.getElementById("resetBtn").addEventListener("click", () => {
    const confirmed = confirm(
        "هل تريد إعادة المهام والشابترات إلى الوضع الافتراضي؟"
    );

    if (!confirmed) return;

    chapters = structuredClone(defaultChapters);
    tasks = structuredClone(defaultTasks);

    saveData("sss_chapters", chapters);
    saveData("sss_tasks", tasks);

    renderTasks();
    renderChapters();
    renderSubjectProgress();
    renderActivities();
    renderHomeStatistics();
    renderReports();

    alert("تمت إعادة بيانات التجربة إلى الوضع الافتراضي.");
});

/* تشغيل النظام */

function initializeApp() {
    renderSubjects();
    renderTasks();
    renderHomeStatistics();

    renderChapters();
    renderSubjectProgress();
    renderActivities();
}

initializeApp();
