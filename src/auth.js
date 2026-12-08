/* ============================================================
   منطق صفحه ورود / ثبت‌نام — آکادمی کد
   - جابه‌جایی بین دو بخش با انیمیشن
   - اعتبارسنجی و نمایش خطا با قرمز ملایم روی همان ورودی
   ============================================================ */

(function () {
  "use strict";

  /* ---------- حساب‌های نمونه (نسخهٔ نمایشی، فاقد بک‌اند) ----------
     نام کاربری: student  |  رمز: 12345678
     نام کاربری: mojtaba |  رمز: 12345678                        */
  const DEMO_ACCOUNTS = [
    { username: "student", password: "12345678", name: "دانشجوی نمونه" },
    { username: "mojtaba", password: "12345678", name: "مجتبی" },
  ];

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const els = {
    thumb: $("#auth-thumb"),
    tabLogin: $("#tab-login"),
    tabSignup: $("#tab-signup"),
    panelLogin: $("#panel-login"),
    panelSignup: $("#panel-signup"),
    alert: $("#auth-alert"),
    alertText: $("#auth-alert-text"),
    loginForm: $("#login-form"),
    signupForm: $("#signup-form"),
  };

  let currentTab = "login";

  /* ============================================================
     جابه‌جایی تب‌ها
     ============================================================ */
  function setTab(tab, opts) {
    if (tab !== "login" && tab !== "signup") return;
    const animate = !opts || opts.animate !== false;
    currentTab = tab;

    /* --- نشانگر تب --- */
    // در RTL، تب «ورود» سمت راست است: برای ثبت‌نام باید به چپ برود
    els.thumb.style.transform = tab === "signup" ? "translateX(-100%)" : "translateX(0)";

    /* --- ظاهر تب‌ها --- */
    const isLogin = tab === "login";
    els.tabLogin.setAttribute("aria-selected", String(isLogin));
    els.tabSignup.setAttribute("aria-selected", String(!isLogin));
    els.tabLogin.classList.toggle("text-primary", isLogin);
    els.tabLogin.classList.toggle("text-slate-500", !isLogin);
    els.tabLogin.classList.toggle("hover:text-slate-700", !isLogin);
    els.tabSignup.classList.toggle("text-primary", !isLogin);
    els.tabSignup.classList.toggle("text-slate-500", isLogin);
    els.tabSignup.classList.toggle("hover:text-slate-700", isLogin);

    /* --- عنوان‌ها --- */
    $$("[data-title]").forEach((n) => n.classList.toggle("hidden", n.dataset.title !== tab));
    $$("[data-sep], [data-label]").forEach((n) => {
      const key = n.dataset.sep || n.dataset.label;
      n.classList.toggle("hidden", key !== tab);
    });
    $$("[data-subtitle]").forEach((n) => n.classList.toggle("hidden", n.dataset.subtitle !== tab));

    /* --- پنل‌ها (فرم فعال از پایین بالا می‌آید) --- */
    const show = isLogin ? els.panelLogin : els.panelSignup;
    const hide = isLogin ? els.panelSignup : els.panelLogin;

    hide.classList.add("hidden");
    show.classList.remove("hidden", "form-rise");

    if (animate) {
      // ری‌استارت انیمیشن با reflow
      void show.offsetWidth;
      show.classList.add("form-rise");
    }

    clearGlobalError();

    // فوکوس روی اولین فیلد برای دسترس‌پذیری
    const firstField = $("input", show);
    if (firstField && opts && opts.focus) {
      window.setTimeout(() => firstField.focus({ preventScroll: true }), 220);
    }

    // همگام‌سازی آدرس صفحه بدون رفرش
    try {
      history.replaceState(null, "", tab === "signup" ? "#signup" : "#login");
    } catch (err) {
      /* در محیط‌های محدود (file://) نادیده گرفته می‌شود */
    }
  }

  els.tabLogin.addEventListener("click", () => setTab("login", { focus: true }));
  els.tabSignup.addEventListener("click", () => setTab("signup", { focus: true }));
  $$("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.goto, { focus: true }));
  });

  /* اگر از صفحه اصلی با #signup آمدیم، مستقیم فرم ثبت‌نام باز شود */
  if (location.hash === "#signup") setTab("signup", { animate: false });
  else setTab("login", { animate: false });

  /* اگر لینک #login / #signup بعد از باز شدن صفحه عوض شد */
  window.addEventListener("hashchange", () => {
    const target = location.hash === "#signup" ? "signup" : "login";
    if (target !== currentTab) setTab(target, { focus: false });
  });

  /* ============================================================
     کمکی‌های خطا (قرمز ملایم)
     ============================================================ */
  function setFieldError(input, msgEl, message) {
    if (!input) return;
    input.classList.add("field-error");
    input.setAttribute("aria-invalid", "true");
    if (msgEl) {
      if (message) msgEl.textContent = message;
      msgEl.classList.add("is-visible");
    }
    // آیکون فیلد هم قرمز شود
    const icon = input.parentElement ? input.parentElement.querySelector(".field-icon") : null;
    if (icon) {
      icon.classList.remove("text-slate-400");
      icon.classList.add("text-danger");
    }
  }

  function clearFieldError(input, msgEl) {
    if (!input) return;
    input.classList.remove("field-error");
    input.removeAttribute("aria-invalid");
    if (msgEl) msgEl.classList.remove("is-visible");
    const icon = input.parentElement ? input.parentElement.querySelector(".field-icon") : null;
    if (icon) {
      icon.classList.add("text-slate-400");
      icon.classList.remove("text-danger");
    }
  }

  function clearFormErrors(form) {
    $$(".field", form).forEach((input) => {
      clearFieldError(input, document.getElementById(input.id + "-msg"));
    });
    const termsMsg = form.querySelector("#su-terms-msg");
    if (termsMsg) termsMsg.classList.remove("is-visible");
    clearGlobalError();
  }

  function showGlobalError(message) {
    if (!els.alert) return;
    els.alertText.textContent = message;
    els.alert.classList.remove("hidden");
    els.alert.classList.add("flex");
  }

  function clearGlobalError() {
    if (!els.alert) return;
    els.alert.classList.add("hidden");
    els.alert.classList.remove("flex");
  }

  function shake(el) {
    if (!el || typeof el.animate !== "function") return;
    // یک تکان کوچک برای جلب توجه، بدون تغییر layout
    el.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-6px)" },
        { transform: "translateX(6px)" },
        { transform: "translateX(-3px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 320, easing: "ease-out" }
    );
  }

  /* ============================================================
     دکمهٔ نمایش/مخفی‌کردن رمز
     ============================================================ */
  $$("[data-toggle-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.togglePass);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "مخفی‌کردن رمز عبور" : "نمایش رمز عبور");
      btn.classList.toggle("text-primary", show);
      btn.classList.toggle("text-slate-400", !show);
    });
  });

  /* پاک‌شدن خطای هر فیلد به‌محض تایپ کاربر */
  $$(".field").forEach((input) => {
    input.addEventListener("input", () => {
      const msg = document.getElementById(input.id + "-msg");
      if (input.classList.contains("field-error")) clearFieldError(input, msg);
      clearGlobalError();
    });
  });

  const termBox = $("#su-terms");
  if (termBox) {
    termBox.addEventListener("change", () => {
      if (termBox.checked) $("#su-terms-msg").classList.remove("is-visible");
    });
  }

  /* ============================================================
     دکمه‌های ورود اجتماعی (نمایشی — بک‌اند ندارد)
     ============================================================ */
  $$("[data-oauth]").forEach((btn) => {
    const names = { google: "گوگل", telegram: "تلگرام" };
    const provider = names[btn.dataset.oauth] || "این سرویس";
    btn.addEventListener("click", () => {
      const verb = currentTab === "signup" ? "ثبت‌نام" : "ورود";
      const message =
        verb + " با " + provider + " هنوز به بک‌اند وصل نشده است؛ فعلاً با ایمیل و رمز عبور " +
        (currentTab === "signup" ? "ثبت‌نام کنید." : "وارد شوید.");
      clearGlobalError();
      showGlobalError(message);
    });
  });

  /* ============================================================
     ورود
     ============================================================ */
  els.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormErrors(els.loginForm);

    const userInput = $("#login-user");
    const passInput = $("#login-pass");
    const username = userInput.value.trim();
    const password = passInput.value;
    let invalid = false;

    if (!username) {
      setFieldError(userInput, $("#login-user-msg"), "نام کاربری را وارد کنید.");
      invalid = true;
    }
    if (!password) {
      setFieldError(passInput, $("#login-pass-msg"), "رمز عبور را وارد کنید.");
      invalid = true;
    }
    if (invalid) {
      shake($(".bg-white\\/90", document));
      return;
    }

    const account = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === username.toLowerCase() && a.password === password
    );

    if (!account) {
      /* حالت خطا: هر دو ورودی قرمز ملایم می‌شوند */
      setFieldError(userInput, $("#login-user-msg"), "نام کاربری یا رمز عبور اشتباه است.");
      setFieldError(passInput, $("#login-pass-msg"), "نام کاربری یا رمز عبور اشتباه است.");
      showGlobalError("نام کاربری یا رمز عبور اشتباه است. دوباره تلاش کنید.");
      shake(userInput);
      passInput.value = "";
      passInput.focus();
      return;
    }

    /* موفقیت */
    const submit = $("#login-submit");
    submit.disabled = true;
    submit.textContent = "در حال ورود…";
    try {
      sessionStorage.setItem("academyUser", JSON.stringify({ username: account.username, name: account.name }));
    } catch (err) {
      /* اگر sessionStorage در دسترس نبود، ورود همچنان ادامه می‌یابد */
    }
    const alertBox = els.alert;
    els.alertText.textContent = "خوش آمدید " + account.name + "! ورود موفق بود ✔";
    alertBox.classList.remove("hidden");
    alertBox.classList.add("flex", "!border-emerald-300", "!bg-emerald-50", "!text-emerald-700");
    window.setTimeout(() => {
      alertBox.classList.add("hidden");
      alertBox.classList.remove("flex", "!border-emerald-300", "!bg-emerald-50", "!text-emerald-700");
      submit.disabled = false;
      submit.textContent = "ورود به حساب";
    }, 1800);
  });

  /* ============================================================
     ثبت‌نام
     ============================================================ */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const USER_RE = /^[a-zA-Z0-9_.]{3,}$/;

  els.signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormErrors(els.signupForm);

    const name = $("#su-name");
    const user = $("#su-user");
    const email = $("#su-email");
    const pass = $("#su-pass");
    const confirm = $("#su-confirm");
    let firstInvalid = null;
    const fail = (input, msg, text) => {
      setFieldError(input, msg, text);
      if (!firstInvalid) firstInvalid = input;
    };

    if (name.value.trim().length < 3) fail(name, $("#su-name-msg"), "نام و نام خانوادگی را کامل وارد کنید.");
    if (!USER_RE.test(user.value.trim())) fail(user, $("#su-user-msg"), "نام کاربری حداقل ۳ کاراکتر و فقط حروف/اعداد لاتین.");
    if (!EMAIL_RE.test(email.value.trim())) fail(email, $("#su-email-msg"), "ایمیل معتبر وارد کنید.");
    if (pass.value.length < 8) fail(pass, $("#su-pass-msg"), "رمز عبور باید حداقل ۸ کاراکتر باشد.");
    if (confirm.value !== pass.value || !confirm.value) fail(confirm, $("#su-confirm-msg"), "تکرار رمز مطابقت ندارد.");

    if (!termBox.checked) {
      $("#su-terms-msg").classList.add("is-visible");
      firstInvalid = firstInvalid || termBox;
    }

    if (firstInvalid) {
      shake(firstInvalid.closest("form"));
      firstInvalid.focus({ preventScroll: false });
      return;
    }

    /* موفقیت */
    const submit = $("#signup-submit");
    submit.disabled = true;
    submit.textContent = "در حال ساخت حساب…";
    window.setTimeout(() => {
      submit.disabled = false;
      submit.textContent = "ایجاد حساب";
      setTab("login", { focus: true });
      $("#login-user").value = user.value.trim();
      els.alertText.textContent = "حساب شما ساخته شد. حالا وارد شوید.";
      els.alert.classList.remove("hidden");
      els.alert.classList.add("flex", "!border-emerald-300", "!bg-emerald-50", "!text-emerald-700");
      els.signupForm.reset();
      window.setTimeout(() => {
        els.alert.classList.add("hidden");
        els.alert.classList.remove("flex", "!border-emerald-300", "!bg-emerald-50", "!text-emerald-700");
      }, 2600);
    }, 900);
  });
})();
