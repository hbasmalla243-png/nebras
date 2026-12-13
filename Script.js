

const buttons = document.querySelectorAll(".problems button");
const workspace = document.getElementById("workspace");
const toolTitle = document.getElementById("tool-title");
const toolContent = document.getElementById("tool-content");
const backButton = document.getElementById("back-button");

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let timerInterval = null;
let secondsLeft = 15 * 60;

function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

function updateProgress() {
    const completed = tasks.filter(task => task.done).length;
    const remaining = tasks.length - completed;

    document.getElementById("completed-count").textContent = completed;
    document.getElementById("remaining-count").textContent = remaining;
}

function openTool(title, content) {
    workspace.hidden = false;
    toolTitle.textContent = title;
    toolContent.innerHTML = content;

    workspace.scrollIntoView({ behavior: "smooth" });
}

buttons.forEach(button => {
    button.addEventListener("click", function() {
        const problem = button.dataset.problem;

        if (problem === "start") {
            openTool("قسّم مهمتك 💜", `
                <p>اكتب المهمة التي تريد البدء فيها:</p>
                <input id="study-task" placeholder="مثلاً: مذاكرة درس الحركة">
                <button class="action-button" id="make-steps">ساعدني أبدأ</button>
                <div id="steps-result"></div>
            `);

            document.getElementById("make-steps").addEventListener("click", function() {
                const task = document.getElementById("study-task").value.trim();

                if (!task) {
                    alert("اكتب اسم المهمة أولاً.");
                    return;
                }

                document.getElementById("steps-result").innerHTML = `
                    <div class="result-box">
                        <h3>أول خطواتك في: ${escapeHTML(task)}</h3>
                        <ol>
                            <li>جهّز الكتاب أو المصدر الذي ستذاكر منه.</li>
                            <li>افتح الجزء المطلوب واطّلع على عناوينه.</li>
                            <li>ابدأ بأول فقرة فقط.</li>
                            <li>اكتب فكرة واحدة فهمتها.</li>
                        </ol>
                        <p>مش مطلوب تخلص كل حاجة دلوقتي. ابدأ بالخطوة الأولى.</p>
                    </div>
                `;
            });
        }

        else if (problem === "phone") {
            openTool("جلسة التركيز 📵", `
                <p>جهّز مكانك، وابعد الموبايل عنك أو اقفل إشعاراته إن أمكن.</p>
                <p>هنبدأ بجلسة تركيز مدتها 15 دقيقة.</p>
                <div class="timer" id="timer">15:00</div>
                <button class="action-button" id="start-timer">ابدأ التركيز</button>
                <button class="small-button" id="pause-timer">إيقاف مؤقت</button>
                <button class="small-button" id="reset-timer">إعادة</button>
                <p id="timer-message"></p>
            `);

            clearInterval(timerInterval);
            secondsLeft = 15 * 60;
            updateTimerDisplay();

            document.getElementById("start-timer").addEventListener("click", function() {
                if (timerInterval) return;

                timerInterval = setInterval(function() {
                    secondsLeft--;
                    updateTimerDisplay();

                    if (secondsLeft <= 0) {
                        clearInterval(timerInterval);
                        timerInterval = null;
                        document.getElementById("timer-message").textContent =
                            "انتهت الجلسة! أحسنت، خذ استراحة قصيرة.";
                    }
                }, 1000);
            });

            document.getElementById("pause-timer").addEventListener("click", function() {
                clearInterval(timerInterval);
                timerInterval = null;
            });

            document.getElementById("reset-timer").addEventListener("click", function() {
                clearInterval(timerInterval);
                timerInterval = null;
                secondsLeft = 15 * 60;
                updateTimerDisplay();
                document.getElementById("timer-message").textContent = "";
            });
        }

        else if (problem === "motivation") {
            openTool("ابدأ بخطوة صغيرة 🌱", `
                <p>مش لازم تستنى الحماس. اختار خطوة صغيرة تقدر تعملها الآن.</p>
                <div class="result-box">
                    <label><input type="radio" name="tiny-step" value="افتح الكتاب فقط"> افتح الكتاب فقط.</label><br>
                    <label><input type="radio" name="tiny-step" value="اقرأ فقرة واحدة"> اقرأ فقرة واحدة.</label><br>
                    <label><input type="radio" name="tiny-step" value="حل سؤال واحد"> حل سؤال واحد.</label>
                </div>
                <button class="action-button" id="choose-step">اختيار خطوتي</button>
                <p id="tiny-message"></p>
            `);

            document.getElementById("choose-step").addEventListener("click", function() {
                const choice = document.querySelector('input[name="tiny-step"]:checked');

                document.getElementById("tiny-message").textContent =
                    choice ? "خطوتك الآن: " + choice.value + ". خذ وقتك وابدأ." :
                    "اختار خطوة أولاً.";
            });
        }

        else if (problem === "time") {
            openTool("رتّب وقتك ⏰", `
                <p>اكتب الوقت المتاح للمذاكرة بالدقائق:</p>
                <input type="number" id="available-time" min="1" placeholder="مثلاً: 60">
                <p>اختار المهمة ذات الأولوية الأعلى وابدأ بها.</p>
                <button class="action-button" id="organize-time">اعرض مهامي</button>
                <div id="time-result"></div>
            `);

            document.getElementById("organize-time").addEventListener("click", function() {
                const available = Number(document.getElementById("available-time").value);

                if (!available || available < 1) {
                    alert("اكتب عدد دقائق صحيح.");
                    return;
                }

                const pending = tasks.filter(task => !task.done);
                const sorted = [...pending].sort((a, b) => {
                    const order = { "عالية": 1, "متوسطة": 2, "منخفضة": 3 };
                    return order[a.priority] - order[b.priority];
                });

                document.getElementById("time-result").innerHTML = `
                    <div class="result-box">
                        <p>وقتك المتاح: ${available} دقيقة.</p>
                        <p>ابدأ بالمهمة الأعلى أولوية:</p>
                        ${sorted.length ? escapeHTML(sorted[0].name) :
                        "لم تضف أي مهام بعد. أضف مهمة من قسم مهامي."}
                    </div>
                `;
            });
        }
    });
});

backButton.addEventListener("click", function() {
    clearInterval(timerInterval);
    timerInterval = null;
    workspace.hidden = true;
});

function updateTimerDisplay() {
    const timer = document.getElementById("timer");

    if (!timer) return;

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    timer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

document.getElementById("add-task").addEventListener("click", function() {
    const input = document.getElementById("task-input");
    const priority = document.getElementById("priority");

    const name = input.value.trim();

    if (!name) {
        alert("اكتب اسم المهمة أولاً.");
        return;
    }

    tasks.push({
        name: name,
        priority: priority.value,
        done: false
    });

    saveTasks();
    input.value = "";
    renderTasks();
});

function renderTasks() {
    const list = document.getElementById("task-list");
    list.innerHTML = "";

    tasks.forEach(function(task, index) {
        const item = document.createElement("li");

        const name = document.createElement("span");
        name.textContent = task.name + " — " + task.priority;
        if (task.done) name.classList.add("task-done");

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const complete = document.createElement("button");
        complete.textContent = task.done ? "تم الإنجاز" : "إنجاز";
        complete.addEventListener("click", function() {
            tasks[index].done = !tasks[index].done;
            saveTasks();
            renderTasks();
        });

        const remove = document.createElement("button");
        remove.textContent = "حذف";
        remove.addEventListener("click", function() {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        });

        actions.append(complete, remove);
        item.append(name, actions);
        list.appendChild(item);
    });

    updateProgress();
}

renderTasks();
