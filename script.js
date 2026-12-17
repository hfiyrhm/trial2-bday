/* ==========================================================
   Birthday Game: script.js (free-answer version)
   Shared by hello.html, littlejoys.html, hopesndreams.html, makealittlewish.html
   ========================================================== */

/* ----------------------------------------------------------
   1) EDIT THIS PART
   ----------------------------------------------------------
   type "code": the visitor must type the secret code
   type "free": any answer is accepted (no right or wrong),
                the question is read from <p id="question"> in the page
   ---------------------------------------------------------- */
const STEPS = [
    { page: "index.html", type: "button", next: "intro.html" },
    { page: "intro.html", type: "button", next: "littlejoys.html" },
    { page: "littlejoys.html", type: "free", key: "task1", next: "hopesndreams.html" },
    { page: "hopesndreams.html", type: "free", key: "task2", next: "makealittlewish.html" },
    { page: "makealittlewish.html", type: "free", key: "task3", next: "final.html" }
];

const MESSAGES = {
    emptyCode:   "Please type your code first. 💌",
    wrongCode:   "Hmm, that's not it. Try again, my love. 💭",
    correctCode: "Yes, that's the one! Opening your next surprise... ❤",
    emptyAnswer: "Write a few words first, I want to hear from you. 💌",
    savedAnswer: "Thank you for sharing this with me. ❤"
};

/* Web3Forms: each saved answer is also emailed to you.
   Paste the access key from your email between the quotes.
   Leave it as is (or empty) to switch emailing off. */
const WEB3FORMS_KEY = "a2f49d9f-8e6c-472b-ab9c-20627e092951";

/* Shortest answer allowed (number of characters) */
const MIN_ANSWER_LENGTH = 2;

/* Stop people from skipping ahead by typing a page address directly.
   Set to false while testing, then back to true before sending. */
const BLOCK_SKIPPING = true;

/* Wait time (milliseconds) before the next page opens */
const DELAY = 1400;

/* Background music: put your song in the same folder as the pages.
   Use the exact file name below. Volume goes from 0 (silent) to 1 (full). */
const MUSIC_FILE = "wavetoearth.mp3";
const MUSIC_VOLUME = 0.45;


/* ==========================================================
   You don't need to change anything below this line
   ========================================================== */

(function () {
    // Page name without ".html", so "task1" and "task1.html" both work
    function pageName(path) {
        return path.split("/").pop().toLowerCase().replace(".html", "");
    }

    let currentPage = pageName(window.location.pathname);
    if (currentPage === "") {
        currentPage = pageName(STEPS[0].page);
    }

    const stepIndex = STEPS.findIndex(function (s) {
        return pageName(s.page) === currentPage;
    });
    if (stepIndex === -1) return;

    const step = STEPS[stepIndex];

    /* ----- Progress and answers are saved in the browser ----- */
    const PROGRESS_KEY = "birthdayGameProgress";
    const ANSWERS_KEY  = "birthdayGameAnswers";

    function readStorage(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function writeStorage(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }

    function getProgress() {
        return parseInt(readStorage(PROGRESS_KEY), 10) || 0;
    }

    function getAnswers() {
        try {
            return JSON.parse(readStorage(ANSWERS_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    if (BLOCK_SKIPPING && stepIndex > getProgress()) {
        window.location.replace(STEPS[0].page);
        return;
    }

    /* ----- Page elements ----- */
    const button  = document.getElementById(step.type === "button" ? "nextButton" : "submitCode");
    const message = document.getElementById("message");
    const input   = step.type === "free"
        ? document.getElementById("answerInput")
        : step.type === "code"
            ? document.getElementById("codeInput")
            : null;

    if (!button) return;
    if (step.type !== "button" && (!input || !message)) return;

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "";
        void message.offsetWidth; // lets the shake animation replay
        message.className = type;
    }

    function goNext() {
        saveProgress();
        if (input) input.disabled = true;
        button.disabled = true;
        setTimeout(function () {
            window.location.href = step.next;
        }, DELAY);
    }

    function saveProgress() {
        writeStorage(PROGRESS_KEY, String(Math.max(getProgress(), stepIndex + 1)));
    }

    let done = false;

    /* ----- Secret code page ----- */
    function checkCode() {
        if (done) return;
        const typed = input.value.trim().toLowerCase();

        if (typed === "") {
            showMessage(MESSAGES.emptyCode, "error");
            input.focus();
            return;
        }

        if (typed === step.code.trim().toLowerCase()) {
            done = true;
            showMessage(MESSAGES.correctCode, "success");
            goNext();
        } else {
            showMessage(MESSAGES.wrongCode, "error");
            input.select();
        }
    }

    /* ----- Email the answer to you (Web3Forms) ----- */
    function emailAnswer(item) {
        if (!WEB3FORMS_KEY || WEB3FORMS_KEY === "PASTE_YOUR_ACCESS_KEY_HERE") return;

        try {
            fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    access_key: WEB3FORMS_KEY,
                    subject: "Birthday game: answer for " + step.key,
                    from_name: "Birthday Game",
                    question: item.question,
                    message: item.answer
                }),
                keepalive: true // lets the request finish while the next page opens
            }).catch(function () { /* if it fails, the game simply carries on */ });
        } catch (e) { /* ignore */ }
    }

    /* ----- Free-answer page ----- */
    function saveAnswer() {
        if (done) return;
        const text = input.value.trim();

        if (text.length < MIN_ANSWER_LENGTH) {
            showMessage(MESSAGES.emptyAnswer, "error");
            input.focus();
            return;
        }

        const questionEl = document.getElementById("question");
        const answers = getAnswers();
        answers[step.key] = {
            question: questionEl ? questionEl.textContent.trim() : "",
            answer: text
        };
        writeStorage(ANSWERS_KEY, JSON.stringify(answers));

        emailAnswer(answers[step.key]);

        done = true;
        showMessage(MESSAGES.savedAnswer, "success");
        goNext();
    }

    /* ----- Simple "Next" / "Start" button pages ----- */
    if (step.type === "button") {
        button.addEventListener("click", function () {
            if (done) return;
            done = true;
            button.disabled = true;
            saveProgress();
            document.body.classList.add("leaving"); // soft fade-out
            setTimeout(function () {
                window.location.href = step.next;
            }, 600);
        });
        return;
    }

    if (step.type === "free") {
        // Bring back an earlier answer if he comes back to this page
        const earlier = getAnswers()[step.key];
        if (earlier) input.value = earlier.answer;

        button.addEventListener("click", saveAnswer);

        // Enter = new line. Ctrl+Enter (or Cmd+Enter) = send.
        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                saveAnswer();
            }
        });
    } else {
        button.addEventListener("click", checkCode);

        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter") checkCode();
        });
    }
})();


/* ==========================================================
   Background music (runs on every page)
   - starts after the first tap on the opening page
   - keeps its position when moving to the next page
   - a small round button (bottom right) turns it on or off
   ========================================================== */
(function () {
    const ON_KEY   = "birthdayMusicOn";
    const TIME_KEY = "birthdayMusicTime";

    function get(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function set(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }

    const audio = new Audio(MUSIC_FILE);
    audio.loop = true;
    audio.volume = MUSIC_VOLUME;
    audio.preload = "auto";

    // Continue from where the previous page stopped
    const savedTime = parseFloat(get(TIME_KEY)) || 0;
    audio.addEventListener("loadedmetadata", function () {
        if (savedTime > 0 && savedTime < audio.duration) {
            audio.currentTime = savedTime;
        }
    });

    // Remember the position when leaving the page
    function rememberTime() {
        set(TIME_KEY, String(audio.currentTime || 0));
    }
    window.addEventListener("pagehide", rememberTime);
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") rememberTime();
    });

    /* ----- Small on/off button ----- */
    const toggle = document.createElement("button");
    toggle.id = "musicToggle";
    toggle.type = "button";
    toggle.textContent = "\u266A";
    document.body.appendChild(toggle);

    function refreshButton() {
        const playing = !audio.paused;
        toggle.classList.toggle("off", !playing);
        toggle.setAttribute("aria-label", playing ? "Turn the music off" : "Turn the music on");
    }

    audio.addEventListener("play", refreshButton);
    audio.addEventListener("pause", refreshButton);
    refreshButton();

    // If the song file can't be loaded, show "!" and explain it in the Console (F12)
    let broken = false;
    audio.addEventListener("error", function () {
        broken = true;
        toggle.textContent = "!";
        toggle.title = "Music file not found: " + MUSIC_FILE;
        console.error("Music file could not be loaded: " + MUSIC_FILE +
            " (check the file name and that it is in the same folder as the pages)");
    });

    /* ----- Start / stop ----- */
    function start() {
        if (broken) return;
        set(ON_KEY, "1");
        const attempt = audio.play();
        if (attempt && attempt.catch) {
            attempt.catch(function (err) {
                if (err && err.name === "NotAllowedError") {
                    waitForTap(); // the browser wants a tap first
                } else {
                    console.warn("Music could not play:", err);
                }
            });
        }
    }

    function stop() {
        set(ON_KEY, "0");
        audio.pause();
    }

    // Phones only allow sound after a tap, so wait for the next tap if needed
    let waiting = false;
    function waitForTap() {
        if (waiting) return;
        waiting = true;

        function onTap(event) {
            if (event.target && event.target.closest && event.target.closest("#musicToggle")) {
                return; // the round button handles its own tap
            }
            document.removeEventListener("pointerup", onTap, true);
            document.removeEventListener("click", onTap, true);
            document.removeEventListener("keydown", onTap, true);
            waiting = false;
            if (get(ON_KEY) === "1") start();
        }

        // pointerup/click count as a real tap on phones (pointerdown does not)
        document.addEventListener("pointerup", onTap, true);
        document.addEventListener("click", onTap, true);
        document.addEventListener("keydown", onTap, true);
    }

    toggle.addEventListener("click", function () {
        if (broken) return;
        if (audio.paused) start(); else stop();
    });

    // Used by the "Tap to begin" screen on index.html
    window.birthdayMusic = { start: start };

    // On later pages: carry on automatically if he already started the music
    if (get(ON_KEY) === "1") {
        start();
    }
})();