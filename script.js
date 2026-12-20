const storageKey = "crop-profit-plans-v1";
const form = document.querySelector("#plan-form");
const steps = [...document.querySelectorAll(".flow-step")];
const progressItems = [...document.querySelectorAll(".progress-item")];
const titleInput = document.querySelector("#presentation-title");
const titleError = document.querySelector("#title-error");
const titleField = titleInput.closest(".field");
const titleHelp = document.querySelector("#title-help");
const titleCount = document.querySelector("#title-count");
const nicknameInput = document.querySelector("#nickname");
const nicknameCount = document.querySelector("#nickname-count");
const qnaOption = document.querySelector("#qna-option");
const qnaOptions = document.querySelector("#qna-options");
const planList = document.querySelector("#plan-list");
const emptyState = document.querySelector("#empty-state");
const planCount = document.querySelector("#plan-count");
const archiveStatus = document.querySelector("#archive-status");
const planDialog = document.querySelector("#plan-dialog");

const navLinks = document.querySelectorAll(".main-nav a");

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");

const filterButtons = document.querySelectorAll(".filter-button");
let currentFilter = "all";

const saveButton = document.querySelector("#save-plan");
const submitStatus = document.querySelector("#submit-status");
const completeMessage = document.querySelector("#complete-message");
const completeConditions = document.querySelector("#complete-conditions");
const existingPlanLink = document.querySelector("#existing-plan");
const saveError = document.querySelector("#save-error");

function readPlans() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((plan) => plan && typeof plan.id === "string" && typeof plan.title === "string")
      .map((plan) => ({
        id: plan.id,
        title: plan.title.slice(0, 60),
        nickname: typeof plan.nickname === "string" ? plan.nickname.slice(0, 10) : "",
        duration: ["3", "6", "12"].includes(plan.duration) ? plan.duration : "6",
        qna: plan.qna === true,
        qnaCount: ["1", "2", "3"].includes(plan.qnaCount) ? plan.qnaCount : "2",
        cancelled: plan.cancelled === true,
        createdAt: typeof plan.createdAt === "string" ? plan.createdAt : ""
      }));
  } catch {
    return [];
  }
}

let plans = readPlans();
let currentStep = 1;
let isSubmitting = false;

function savePlans() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plans));
    return true;
  } catch {
    return false;
  }
}

function showStep(number) {
  currentStep = number;
  steps.forEach((step) => { step.hidden = Number(step.dataset.step) !== number; });
  progressItems.forEach((item, index) => {
    const isCurrent = index === number - 1;
    item.classList.toggle("is-current", isCurrent);
    item.classList.toggle("is-done", index < number - 1);
    if (isCurrent && number <= 3) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  const heading = steps[number - 1].querySelector("h3");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  document.querySelector("#planner").scrollIntoView({ block: "start", behavior: "smooth" });
  if (number <= 3) saveDraft();
}

function updateTitleExperience() {
  const length = titleInput.value.length;
  const valid = titleInput.value.trim().length >= 1 && length <= 60;
  const hasError = titleInput.getAttribute("aria-invalid") === "true";

  titleCount.textContent = `${length} / 60자`;
  titleField.classList.toggle("has-error", hasError);
  titleField.classList.toggle("is-valid", valid && !hasError);
  titleHelp.textContent = hasError
    ? "작물 이름 입력 조건을 다시 확인해 주세요."
    : valid
      ? "입력 조건을 충족했습니다."
      : "작물 이름을 1자 이상 60자 이하로 입력해 주세요.";
}

function validateTitle() {
  const title = titleInput.value.trim();
  if (!title) {
    titleError.textContent = "작물 이름을 입력해 주세요. 공백만으로는 저장할 수 없습니다.";
    titleInput.setAttribute("aria-invalid", "true");
    updateTitleExperience();
    titleInput.focus();
    return false;
  }
  if (titleInput.value.length > 60) {
    titleError.textContent = "작물 이름은 60자 이하로 입력해 주세요.";
    titleInput.setAttribute("aria-invalid", "true");
    updateTitleExperience();
    titleInput.focus();
    return false;
  }
  titleError.textContent = "";
  titleInput.removeAttribute("aria-invalid");
  updateTitleExperience();
  return true;
}

function getFormValues() {
  return {
    title: titleInput.value.trim(),
    nickname: nicknameInput.value.trim(),
    duration: form.querySelector('input[name="duration"]:checked').value,
    qna: qnaOption.checked,
    qnaCount: form.querySelector('input[name="qna-count"]:checked').value
  };
}

const draftKey = "rehear-plan-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

function getDraftValues() {
  return {
    ...getFormValues(),
    step: currentStep
  };
}

function hasDraftInput(draft) {
  return Boolean(
    draft.title ||
    draft.nickname ||
    draft.duration !== "6" ||
    draft.qna
  );
}

function planLabel({ title, nickname }) {
  if (!title) return "작성 중인";
  return nickname ? `‘${title}’(${nickname})` : `‘${title}’`;
}

function saveDraft() {
  const draft = getDraftValues();

  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }

  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));

    const label = currentStep === 1 ? "작성 중인" : planLabel(draft);
    const saveMessage = `${label} 재배 계획을 임시 저장했어요.`;
    if (draftStatus.textContent !== saveMessage) {
      draftStatus.textContent = saveMessage;
    }
  } catch {
    draftStatus.textContent =
      "재배 계획을 임시 저장하지 못했어요. 새로고침하면 입력한 내용이 사라질 수 있어요.";
  }
}

form.addEventListener("input", saveDraft);
form.addEventListener("change", saveDraft);

function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (!draft || typeof draft.title !== "string") {
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

function restoreDraft() {
  const draft = readDraft();
  if (!draft) return;

  // 작물 이름과 재배 지역을 복구하고 글자 수를 갱신한다.
  titleInput.value = String(draft.title ?? "").slice(0, 60);
  nicknameInput.value = String(draft.nickname ?? "").slice(0, 10);
  updateTitleExperience();
  nicknameCount.textContent = `${nicknameInput.value.length} / 10자`;

  // 재배 기간을 복구한다. 저장값이 잘못됐으면 기본값인 6개월을 선택한다.
  const duration = ["3", "6", "12"].includes(draft.duration)
    ? draft.duration
    : "6";
  form.elements.namedItem("duration").value = duration;

  // 생산비 포함 여부와 예상 생산비 수준을 복구한다.
  qnaOption.checked = draft.qna === true;

  const costLevel = ["1", "2", "3"].includes(draft.qnaCount)
    ? draft.qnaCount
    : "2";
  form.elements.namedItem("qna-count").value = costLevel;
  syncQnaOptions();

    const validStep =
    Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 3;
  const hasCropName = titleInput.value.trim().length >= 1;
  const step = validStep && hasCropName ? draft.step : 1;

  if (step === 3) {
    updateSummary();
  }

  showStep(step);
  draftStatus.textContent =
    `${planLabel(getFormValues())} 재배 계획을 불러왔어요.\n${step}단계부터 이어서 작성하세요.`;
  draftDiscard.hidden = false;
}
restoreDraft();

function clearDraft() {
  try {
    sessionStorage.removeItem(draftKey);
  } catch {
    draftStatus.textContent =
      "재배 계획 초안을 지우지 못했어요. 브라우저의 사이트 데이터 설정을 확인해 주세요.";
    return false;
  }

  draftDiscard.hidden = true;
  draftStatus.textContent = "";
  return true;
}

draftDiscard.addEventListener("click", () => {
  if (isSubmitting) return;
  if (!clearDraft()) return;

  form.reset();
  syncQnaOptions();

  titleError.textContent = "";
  titleInput.removeAttribute("aria-invalid");
  updateTitleExperience();
  nicknameCount.textContent = "0 / 10자";

  showStep(1);
  draftStatus.textContent = "새 재배 계획을 처음부터 입력할 수 있어요.";
  titleInput.focus();
});

function costLevelText(plan) {
  return plan.qna
    ? ["낮음", "보통", "높음"][Number(plan.qnaCount) - 1]
    : "미반영";
}

function qnaText(plan) {
  return plan.qna
    ? `${costLevelText(plan)} 수준 반영`
    : "미반영";
}

function updateSummary() {
  const values = getFormValues();
  document.querySelector("#summary-title").textContent = values.title;
  document.querySelector("#summary-nickname").textContent = values.nickname || "입력 안 함";
  document.querySelector("#summary-duration").textContent = `${values.duration}개월`;
  document.querySelector("#summary-qna").textContent = qnaText(values);
  saveError.textContent = "";
  clearDuplicateLink();
  setSubmitState("idle", "");
}

function syncQnaOptions() {
  const expanded = qnaOption.checked;
  qnaOption.setAttribute("aria-expanded", String(expanded));
  qnaOptions.hidden = !expanded;
  qnaOptions.disabled = !expanded;
}

function setSubmitState(state, message) {
  isSubmitting = state === "loading";
  form.setAttribute("aria-busy", String(isSubmitting));
  saveButton.disabled = isSubmitting;
  draftDiscard.disabled = isSubmitting;
  saveButton.textContent = isSubmitting ? "저장하는 중..." : "재배 계획 저장하기";
  submitStatus.textContent = message;
  submitStatus.classList.toggle("is-success", state === "success");
  submitStatus.classList.toggle("has-error", state === "error");
  document.querySelector("#edit-info").disabled = isSubmitting;
  document.querySelector("#edit-options").disabled = isSubmitting;
}

titleInput.addEventListener("input", () => {
  if (titleInput.getAttribute("aria-invalid") === "true") {
    validateTitle();
  } else {
    updateTitleExperience();
  }
});
updateTitleExperience();

nicknameInput.addEventListener("input", () => {
  nicknameCount.textContent = `${nicknameInput.value.length} / 10자`;
});

qnaOption.addEventListener("change", syncQnaOptions);
syncQnaOptions();

document.querySelector("#info-next").addEventListener("click", () => {
  if (validateTitle()) showStep(2);
});
document.querySelector("#option-prev").addEventListener("click", () => showStep(1));
document.querySelector("#option-next").addEventListener("click", () => {
  updateSummary();
  showStep(3);
});
document.querySelector("#edit-info").addEventListener("click", () => showStep(1));
document.querySelector("#edit-options").addEventListener("click", () => showStep(2));

function clearDuplicateLink() {
  delete existingPlanLink.dataset.planId;
  existingPlanLink.textContent = "이미 저장한 계획 확인하기";
}

// 같은 조건의 계획이 다른 필터에 가려져 있어도 해당 카드의 상세를 연다.
existingPlanLink.addEventListener("click", (event) => {
  if (!existingPlanLink.dataset.planId || event.ctrlKey || event.metaKey ||
      event.altKey || event.shiftKey) return;
  const match = plans.find((plan) => plan.id === existingPlanLink.dataset.planId);
  if (!match) return;
  event.preventDefault();
  const filter = match.cancelled ? "cancelled" : "active";
  document.querySelector(`[data-filter="${filter}"]`).click();
  const details = [...planList.querySelectorAll('[data-action="open"]')]
    .find((button) => button.dataset.id === match.id);
  if (details) {
    window.location.hash = "archive";
    details.closest(".plan-card").scrollIntoView({ block: "center" });
    details.focus({ preventScroll: true });
    details.click();
  }
});

function saveCurrentPlan() {
  const values = getFormValues();
  saveError.textContent = "";
  clearDuplicateLink();
  const duplicate = plans.find((plan) =>
    plan.title === values.title &&
    plan.nickname === values.nickname &&
    plan.duration === values.duration &&
    plan.qna === values.qna &&
    (!values.qna || plan.qnaCount === values.qnaCount)
  );
  if (duplicate) {
    saveError.textContent = "같은 내용의 재배 계획이 이미 저장되어 있습니다.";
    existingPlanLink.dataset.planId = duplicate.id;
    existingPlanLink.textContent = "같은 계획 바로 보기";
    return false;
  }
  const plan = {
    id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    ...values,
    cancelled: false,
    createdAt: new Date().toISOString()
  };
  plans.unshift(plan);
  if (!savePlans()) {
    plans.shift();
    return false;
  }
  clearDraft();
  currentFilter = "active";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === "active";
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderPlans();
  archiveStatus.textContent = `${planLabel(plan)} 재배 계획을 저장했습니다.`;
  completeMessage.textContent = `${plan.title} · ${plan.nickname || "지역 미입력"}`;
  completeConditions.textContent = `${plan.duration}개월 재배 · 생산비 ${costLevelText(plan)}`;
  return true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (isSubmitting) return;

  if (currentStep === 1) {
    if (validateTitle()) showStep(2);
    return;
  }

  if (currentStep !== 3) return;

  saveError.textContent = "";

  if (!validateTitle()) {
    setSubmitState("idle", "");
    showStep(1);
    titleInput.focus();
    return;
  }

  setSubmitState("loading", "재배 계획을 저장하고 있습니다.");

  // 수업용으로 저장 중 상태를 잠깐 보여 준 뒤 브라우저에 저장합니다.
  window.setTimeout(() => {
    if (saveCurrentPlan()) {
      setSubmitState("success", "재배 계획을 저장했습니다.");
      showStep(4);
    } else {
      setSubmitState(
        "error",
        saveError.textContent
          ? "‘같은 계획 바로 보기’로 기존 계획을 열 수 있어요. 다른 계획을 만들려면 ‘정보 수정’이나 ‘조건 수정’을 눌러 주세요."
          : "브라우저에 재배 계획을 저장하지 못했습니다. 입력한 내용은 유지됩니다. 브라우저의 사이트 데이터 저장 허용 여부와 저장 공간을 확인한 뒤 ‘재배 계획 저장하기’를 다시 눌러 주세요."
      );
      submitStatus.focus();
    }
  }, 600);
});

function startNewPlan() {
  if (isSubmitting || currentStep !== 4) return;

  clearDraft();
  form.reset();
  syncQnaOptions();

  nicknameCount.textContent = "0 / 10자";
  titleError.textContent = "";
  titleInput.removeAttribute("aria-invalid");
  titleField.classList.remove("is-valid", "has-error");
  updateTitleExperience();

  saveError.textContent = "";
  completeMessage.textContent = "";
  completeConditions.textContent = "";
  clearDuplicateLink();
  setSubmitState("idle", "");

  form.querySelectorAll(".summary-list dd").forEach((item) => {
    item.textContent = "";
  });

  showStep(1);
  titleInput.focus();
}

document.querySelector("#restart-button")
  .addEventListener("click", startNewPlan);

document.querySelectorAll('a[href="#planner"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    if (
      link.getAttribute("href") !== "#planner" ||
      currentStep !== 4 ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    event.preventDefault();

    if (window.location.hash !== "#planner") {
      window.location.hash = "planner";
    }

    startNewPlan();
  });
});

function createText(tag, className, content) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = content;
  return element;
}

function updateCurrentNav() {
  const currentHash = window.location.hash;

  navLinks.forEach((link) => {
    const current = link.getAttribute("href") === currentHash;

    link.classList.toggle("is-current", current);

    if (current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const currentLink = document.querySelector('.main-nav a[aria-current="page"]');
  document.title = currentLink
    ? currentLink.textContent.trim() + " | 재배 계획 시뮬레이터"
    : "청년 농부를 위한 작물 수익 예측 서비스 | 재배 계획";
}

window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");

  menuToggle.textContent = isOpen ? "메뉴닫기" : "메뉴열기";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !mainNav.classList.contains("is-open")) return;

  mainNav.classList.remove("is-open");
  menuToggle.textContent = "메뉴열기";
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.focus();
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.textContent = "메뉴열기";
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

function getVisiblePlans() {
  return plans.filter((plan) => {
    if (currentFilter === "all") return true;
    if (currentFilter === "cancelled") return plan.cancelled;
    return !plan.cancelled;
  });
}

function createPlanCard(plan) {
  const card = document.createElement("li");
  card.className = plan.cancelled
    ? "plan-card is-cancelled"
    : "plan-card";

  const top = document.createElement("div");
  top.className = "plan-card-top";

  const state = createText(
    "span",
    "plan-state",
    plan.cancelled ? "취소됨" : "저장됨"
  );
  top.append(state);

  const date = new Date(plan.createdAt);
  if (!Number.isNaN(date.getTime())) {
    const dateText = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date);

    const time = createText("time", "plan-date", dateText);
    time.dateTime = date.toISOString();
    top.append(time);
  }

  const icon = createText("span", "plan-card-icon", "↗");
  icon.setAttribute("aria-hidden", "true");
  card.append(top, icon);
  const heading = createText("h3", "plan-title", plan.title);

  if (plan.nickname) {
    heading.append(
      " ",
      createText("span", "plan-region", plan.nickname)
    );
  }

  card.append(heading);

  card.append(
    createText(
      "p",
      "plan-meta",
      `${plan.duration}개월 재배 · 생산비 ${costLevelText(plan)}`
    )
  );

  const actions = document.createElement("div");
  actions.className = "plan-actions";

  const openButton = createText(
    "button",
    "button button-secondary",
    "내용 보기"
  );
  openButton.type = "button";
  openButton.dataset.action = "open";
  openButton.dataset.id = plan.id;

  const toggleButton = createText(
    "button",
    "button button-text",
    plan.cancelled ? "취소 되돌리기" : "계획 취소하기"
  );
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = plan.id;

  actions.append(openButton, toggleButton);
  card.append(actions);

  return card;
}

function renderPlans() {
  const visiblePlans = getVisiblePlans();

  planList.replaceChildren();
  emptyState.hidden = visiblePlans.length !== 0;
  planList.hidden = visiblePlans.length === 0;

  const emptyTitle = emptyState.querySelector("h3");
  const emptyDescription = emptyState.querySelector("p");
  const emptyAction = emptyState.querySelector("a");

  if (visiblePlans.length === 0) {
    const filtered = plans.length > 0 && currentFilter !== "all";
    emptyTitle.textContent = filtered
      ? "조건에 맞는 계획이 없습니다."
      : "저장한 계획이 없습니다.";
    emptyDescription.textContent = filtered
      ? "조건을 바꾸거나, 새 계획을 만들어 보세요."
      : "재배 계획을 만들어 저장하면 내 계획에서 확인할 수 있습니다.";
    emptyAction.hidden = false;
    emptyAction.textContent = filtered ? "전체 재배 계획 보기" : "재배 계획 만들러 가기";
    emptyAction.href = filtered ? "#archive" : "#planner";
  }

  planCount.textContent = String(visiblePlans.length);
  planCount.setAttribute(
    "aria-label",
    `현재 표시 중인 재배 계획 ${visiblePlans.length}개`
  );

  visiblePlans.forEach((plan) => {
    planList.append(createPlanCard(plan));
  });
}

emptyState.querySelector("a").addEventListener("click", (event) => {
  if (plans.length === 0 || currentFilter === "all") return;
  event.preventDefault();
  const allButton = document.querySelector('[data-filter="all"]');
  allButton.click();
  allButton.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderPlans();

    const count = getVisiblePlans().length;
    const filterName = button.textContent.trim();

   if (count > 0) {
  archiveStatus.textContent = `${filterName}: 재배 계획 ${count}개가 표시됩니다.`;
} else if (plans.length === 0) {
  archiveStatus.textContent = "아직 저장한 재배 계획이 없습니다. ‘계획 만들기’에서 첫 계획을 저장해 보세요.";
} else {
  archiveStatus.textContent = `${filterName}: 해당하는 재배 계획이 없습니다. ‘전체’를 눌러 다른 계획을 확인해 보세요.`;
}
  });
});

planList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const plan = plans.find((item) => item.id === button.dataset.id);
  if (!plan) return;

  if (button.dataset.action === "open") {
    document.querySelector("#dialog-title").textContent = plan.title;
    document.querySelector("#dialog-status").textContent = plan.cancelled ? "취소된 계획입니다." : "저장된 계획입니다.";
    document.querySelector("#dialog-nickname").textContent = plan.nickname || "입력 안 함";
    document.querySelector("#dialog-duration").textContent = `${plan.duration}개월`;
    document.querySelector("#dialog-qna").textContent = qnaText(plan);
    planDialog.showModal();
    return;
  }

  if (button.dataset.action !== "toggle") return;
  const wasCancelled = plan.cancelled;
  plan.cancelled = !wasCancelled;
  const persisted = savePlans();
  renderPlans();
  archiveStatus.textContent = persisted
    ? `${planLabel(plan)} 재배 계획을 ${wasCancelled ? "다시 사용할 수 있습니다" : "취소했습니다"}.`
    : "상태를 현재 화면에서 바꿨지만, 브라우저 저장 공간을 사용할 수 없어 새로고침하면 사라질 수 있습니다.";

  const nextButton = [...planList.querySelectorAll('button[data-action="toggle"]')]
  .find((item) => item.dataset.id === plan.id);

  const selectedFilter = document.querySelector('.filter-button[aria-pressed="true"]');
  (nextButton || selectedFilter)?.focus();
});

document.querySelector("#dialog-close").addEventListener("click", () => planDialog.close());
document.querySelector("#dialog-done").addEventListener("click", () => planDialog.close());

const themeButton = document.querySelector("#theme-button");
themeButton.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  themeButton.textContent = dark ? "라이트 모드" : "다크 모드";
  themeButton.setAttribute("aria-pressed", String(dark));
});

renderPlans();
