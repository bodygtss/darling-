/* =========================================================
   ABDULLAH & DALIA — MAIN WEBSITE SCRIPT
   Email delivery: EmailJS
   This file replaces the previous script.js completely.
========================================================= */

(() => {
  "use strict";

  // Prevent duplicate event listeners if this file is accidentally loaded twice.
  if (window.__abdullahDaliaMainScriptLoaded) return;
  window.__abdullahDaliaMainScriptLoaded = true;

  /* -------------------- CONFIGURATION -------------------- */

  const EMAILJS_PUBLIC_KEY = "la3QFIYItLkLwJulg";
  const EMAILJS_SERVICE_ID = "service_v8wwtvv";
  const EMAILJS_TEMPLATE_ID = "template_rvg8ff6";

  const EMAILJS_SDK_URL =
    "https://cdn.jsdelivr.net/npm/@emailjs/browser@5/dist/email.min.js";

  /* -------------------- PAGE ELEMENTS -------------------- */

  const $ = (id) => document.getElementById(id);

  const loveGate = $("loveGate");
  const questionText = $("loveQuestion");
  const questionSub = $("loveSubtitle");

  const yesNoButtons = $("yesNoButtons");
  const yesBtn = $("yesBtn");
  const noBtn = $("noBtn");
  const noMessage = $("noMessage");

  const writeAnswerBox = $("writeAnswerBox");
  const loveAnswer = $("loveAnswer");
  const sendAnswerBtn = $("sendAnswerBtn");
  const answerStatus = $("answerStatus");

  const replayExperienceBtn = $("replayExperienceBtn");
  const captionVideo = document.querySelector(".caption-video");
  const backgroundVideo = document.querySelector(".lilly");


  /* -------------------- STATE -------------------- */

  let questionStep = 1;
  let noAttempts = 0;
  let hoverAlreadyCounted = false;
  let enteringGifts = false;
  let sendingAnswer = false;
  let emailJsPromise = null;

  const noMessages = [
    "انتي بتعملي ايه؟؟؟ اختاري تاني يابت ",
    "والله للمرة التانية؟ بتعبطي ولا ايه؟؟؟ ",
    "لو دوستي الجيفت هتتمسح 💀",
    "بجد والله !",
  ];

  /* -------------------- SMALL HELPERS -------------------- */

  function setText(element, value) {
    if (element) element.textContent = value;
  }

  function showQuestion(title, subtitle = "") {
    if (!questionText || !questionSub) return;

    questionText.style.opacity = "0";
    questionSub.style.opacity = "0";

    window.setTimeout(() => {
      questionText.textContent = title;
      questionSub.textContent = subtitle;
      questionText.style.opacity = "1";
      questionSub.style.opacity = "1";
    }, 220);
  }

  function showAnswerStatus(message, isError = false) {
    if (!answerStatus) return;
    answerStatus.textContent = message;
    answerStatus.dataset.status = isError ? "error" : "success";
  }

  /* -------------------- EMAILJS LOADER -------------------- */

  function loadEmailJS() {
    if (window.emailjs && typeof window.emailjs.send === "function") {
      return Promise.resolve(window.emailjs);
    }

    if (emailJsPromise) return emailJsPromise;

    emailJsPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector(
        'script[data-emailjs-sdk="true"]',
      );

      const script = existingScript || document.createElement("script");

      const onLoad = () => {
        if (window.emailjs && typeof window.emailjs.send === "function") {
          resolve(window.emailjs);
        } else {
          emailJsPromise = null;
          reject(new Error("EmailJS SDK loaded, but its API is unavailable."));
        }
      };

      const onError = () => {
        emailJsPromise = null;
        reject(new Error("Could not load the EmailJS SDK."));
      };

      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });

      if (!existingScript) {
        script.src = EMAILJS_SDK_URL;
        script.async = true;
        script.dataset.emailjsSdk = "true";
        document.head.appendChild(script);
      }
    });

    return emailJsPromise;
  }

  async function sendAnswerByEmail(answer) {
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
      throw new Error("EmailJS configuration is incomplete.");
    }

    const emailjs = await loadEmailJS();

    return emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        question: "بتحبيني قد إيه؟",
        answer,
        sent_at: new Date().toLocaleString("ar-EG"),
        page_url: window.location.href,
      },
      { publicKey: EMAILJS_PUBLIC_KEY },
    );
  }

  /* -------------------- QUESTION 1: YES / NO -------------------- */

/* -------------------- QUESTION 1: YES / NO -------------------- */

// Clicking YES hides both buttons and moves to the next question.
if (yesBtn) {
  yesBtn.addEventListener("click", () => {
    if (enteringGifts) return;

    // First YES: continue to the written answer question.
    if (questionStep === 1) {
      questionStep = 2;

      if (yesNoButtons) {
        yesNoButtons.style.display = "none";
      }

      if (noMessage) {
        noMessage.style.display = "none";
      }

      showQuestion("بتحبيني قد ايه؟");

      if (writeAnswerBox) {
        writeAnswerBox.hidden = false;
      }

      if (loveAnswer) {
        loveAnswer.focus();
      }

      return;
    }

    // Final YES: remove the buttons and open the gift.
    if (questionStep === 4) {
      if (yesNoButtons) {
        yesNoButtons.style.display = "none";
      }

      enterGifts();
    }
  });
}

// Show the next No message.
function countNoAttempt() {
  if (questionStep !== 1 || enteringGifts) return;

  if (!noMessage) return;

  const messageIndex = Math.min(
    noAttempts,
    noMessages.length - 1
  );

  noMessage.textContent = noMessages[messageIndex];
  noMessage.style.display = "block";

  noAttempts = Math.min(
    noAttempts + 1,
    noMessages.length - 1
  );
}

if (noBtn) {
  // Show a message when the mouse enters the No button.
  noBtn.addEventListener("mouseenter", () => {
    if (questionStep !== 1 || enteringGifts) return;

    countNoAttempt();
    hoverAlreadyCounted = true;
  });

  noBtn.addEventListener("mouseleave", () => {
    if (noMessage) {
      noMessage.style.display = "none";
    }

    hoverAlreadyCounted = false;
  });

  // Also works when she clicks No on mobile.
  noBtn.addEventListener("click", () => {
    if (questionStep !== 1 || enteringGifts) return;

    // Avoid counting twice if the mouse already triggered the message.
    if (hoverAlreadyCounted) {
      hoverAlreadyCounted = false;
      return;
    }

    countNoAttempt();
  });
}

  /* -------------------- QUESTION 2: EMAIL ANSWER -------------------- */

  if (sendAnswerBtn) {
    sendAnswerBtn.addEventListener("click", async () => {
      if (sendingAnswer) return;

      const answer = loveAnswer ? loveAnswer.value.trim() : "";

      if (!answer) {
        showAnswerStatus("اكتبي إجابتك الأول ", true);
        if (loveAnswer) loveAnswer.focus();
        return;
      }

      // Start the video silently from this user click so the browser allows
      // playback; its sound is enabled only when the photo page appears.
      prepareCaptionVideo();

      sendingAnswer = true;
      sendAnswerBtn.disabled = true;
      sendAnswerBtn.textContent = "بيتبعت... ";
      showAnswerStatus("ثواني، ببعت إجابتك...");

      try {
        await sendAnswerByEmail(answer);

        showAnswerStatus("");
        sendAnswerBtn.textContent = "sent";

        // Once the answer is sent, skip every extra confirmation screen
        // and transition directly to the gift page.
        window.setTimeout(() => {
          if (writeAnswerBox) writeAnswerBox.hidden = true;
          sendingAnswer = false;
          enterGifts();
        }, 800);
      } catch (error) {
        console.error("EmailJS error:", error);
        stopAndResetCaptionVideo();

        const errorCode = error && (error.status || error.code);
        const errorMessage = error && (error.text || error.message);
        const diagnostic = [errorCode, errorMessage]
          .filter(Boolean)
          .join(" — ");

        showAnswerStatus(
          diagnostic
            ? `الإرسال فشل: ${diagnostic}`
            : "الإرسال فشل لسبب غير معروف. افتحي Console لمعرفة التفاصيل.",
          true,
        );

        sendingAnswer = false;
        sendAnswerBtn.disabled = false;
        sendAnswerBtn.textContent = "ابعتي تاني";
      }
    });
  }

  /* -------------------- GIFT PAGE / CAPTION VIDEO AUDIO -------------------- */

  function prepareCaptionVideo() {
    if (!captionVideo) return;

    captionVideo.muted = true;
    captionVideo.defaultMuted = true;
    captionVideo.volume = 0;

    try {
      captionVideo.currentTime = 0;
    } catch (error) {
      console.warn("Could not reset caption video before playback:", error);
    }

    const playPromise = captionVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((error) => {
        console.warn("Caption video preparation was blocked:", error);
      });
    }
  }

  function startCaptionVideoWithSound() {
    if (!captionVideo) return;

    captionVideo.muted = false;
    captionVideo.defaultMuted = false;
    captionVideo.volume = 1;

    try {
      captionVideo.currentTime = 0;
    } catch (error) {
      console.warn("Could not reset caption video before sound playback:", error);
    }

    const playPromise = captionVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((error) => {
        console.warn("Caption video audio playback was blocked:", error);
      });
    }
  }

  function stopAndResetCaptionVideo() {
    if (!captionVideo) return;

    captionVideo.pause();
    captionVideo.muted = false;
    captionVideo.defaultMuted = false;
    captionVideo.volume = 1;

    try {
      captionVideo.currentTime = 0;
    } catch (error) {
      console.warn("Could not reset caption video:", error);
    }
  }

  function enterGifts() {
    if (enteringGifts) return;
    enteringGifts = true;

    if (loveGate) loveGate.classList.add("hide");
    if (replayExperienceBtn) replayExperienceBtn.hidden = false;

    // Turn on the video's original sound only when the photo page appears.
    if (captionVideo) {
      captionVideo.muted = false;
      captionVideo.defaultMuted = false;
      captionVideo.volume = 1;

      try { captionVideo.currentTime = 0; } catch (error) {
        console.warn("Could not restart caption video at page entry:", error);
      }

      if (captionVideo.paused) {
        startCaptionVideoWithSound();
      }
    }
  }

  /* -------------------- REPLAY THE EXPERIENCE -------------------- */

  function restartExperience() {
    // Stop the caption video's sound and reset it.
    // It will play with sound again when the gift/photo page is entered.
    stopAndResetCaptionVideo();

    // Reset the decorative background video silently.
    if (backgroundVideo) {
      backgroundVideo.muted = true;
      backgroundVideo.pause();
      try { backgroundVideo.currentTime = 0; } catch (error) {
        console.warn("Could not reset background video:", error);
      }
      const backgroundPromise = backgroundVideo.play();
      if (backgroundPromise && typeof backgroundPromise.catch === "function") {
        backgroundPromise.catch(() => {});
      }
    }

    // Restore the first question and clear the previous answer.
    questionStep = 1;
    noAttempts = 0;
    hoverAlreadyCounted = false;
    enteringGifts = false;
    sendingAnswer = false;

    if (loveAnswer) loveAnswer.value = "";
    if (writeAnswerBox) writeAnswerBox.hidden = true;
    if (yesNoButtons) yesNoButtons.style.display = "flex";
    if (noMessage) {
      noMessage.textContent = "";
      noMessage.style.display = "none";
    }
    if (sendAnswerBtn) {
      sendAnswerBtn.disabled = false;
      sendAnswerBtn.textContent = "إرسال الإجابة ❤️";
    }
    if (answerStatus) {
      answerStatus.textContent = "";
      delete answerStatus.dataset.status;
    }

    showQuestion("بتحبيني؟");
    if (loveGate) loveGate.classList.remove("hide");
    if (replayExperienceBtn) replayExperienceBtn.hidden = true;
  }

  if (replayExperienceBtn) {
    replayExperienceBtn.addEventListener("click", restartExperience);
  }

  /* -------------------- INITIAL STATE -------------------- */

  // Warn clearly in the browser console if the HTML IDs don't match this script.
  const requiredElements = [
    ["loveGate", loveGate],
    ["loveQuestion", questionText],
    ["loveSubtitle", questionSub],
    ["yesBtn", yesBtn],
    ["noBtn", noBtn],
    ["writeAnswerBox", writeAnswerBox],
    ["loveAnswer", loveAnswer],
    ["sendAnswerBtn", sendAnswerBtn],

  ];

  const missingElements = requiredElements
    .filter(([, element]) => !element)
    .map(([id]) => id);

  if (missingElements.length) {
    console.warn(
      "Abdullah & Dalia: some expected HTML elements were not found:",
      missingElements.join(", "),
    );
  }
})();
