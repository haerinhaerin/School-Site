// ============================================================
// 오늘의 급식 · 시간표 — 기본 로직
// NEIS Open API(https://open.neis.go.kr) 사용
// ============================================================

const NEIS_BASE = "https://open.neis.go.kr/hub";

const DAY_LABELS = ["월", "화", "수", "목", "금"];

let selectedDate = new Date();

// ------------------------------------------------------------
// 날짜 유틸
// ------------------------------------------------------------
function toYyyymmdd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function mondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay() || 7; // 일요일(0) -> 7
  d.setDate(d.getDate() - (day - 1));
  return d;
}

// ------------------------------------------------------------
// NEIS API 호출
// ------------------------------------------------------------
async function fetchMeal(date) {
  const params = new URLSearchParams({
    KEY: CONFIG.API_KEY,
    Type: "json",
    ATPT_OFCDC_SC_CODE: CONFIG.OFFICE_CODE,
    SD_SCHUL_CODE: CONFIG.SCHOOL_CODE,
    MLSV_YMD: toYyyymmdd(date),
  });

  const res = await fetch(`${NEIS_BASE}/mealServiceDietInfo?${params}`);
  const data = await res.json();
  const rows = data?.mealServiceDietInfo?.[1]?.row;
  if (!rows || !rows.length) return null;

  const row = rows[0];
  return {
    menu: row.DDISH_NM.split("<br/>").map((item) => item.replace(/\([\d.]+\)/g, "").trim()),
    kcal: row.CAL_INFO,
  };
}

// 시간표는 NEIS가 아니라 config.js의 TIMETABLE 객체에서 직접 가져옵니다.
function getTimetable(date) {
  const dayIndex = date.getDay(); // 0=일, 1=월 ... 6=토
  const label = DAY_LABELS[dayIndex - 1]; // 월~금만 대응
  const subjects = (label && TIMETABLE[label]) || [];
  return subjects.map((subject, i) => ({ period: i + 1, subject }));
}

function getWeekTimetable(date) {
  const monday = mondayOfWeek(date);
  return DAY_LABELS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const subjects = TIMETABLE[label] || [];
    return { date: d, periods: subjects.map((subject, j) => ({ period: j + 1, subject })) };
  });
}

// ------------------------------------------------------------
// 렌더링
// ------------------------------------------------------------
function renderMeal(meal) {
  const list = document.getElementById("mealList");
  const kcal = document.getElementById("mealKcal");

  if (!meal) {
    list.innerHTML = `<p class="placeholder">이 날은 급식 정보가 없어요.</p>`;
    kcal.textContent = "-- kcal";
    return;
  }

  list.innerHTML = meal.menu
    .map((item) => `<span class="menu-chip">${item}</span>`)
    .join("");
  kcal.textContent = meal.kcal || "-- kcal";
}

function renderTimetable(periods) {
  const list = document.getElementById("periodList");

  if (!periods.length) {
    list.innerHTML = `<li class="placeholder">이 날은 시간표 정보가 없어요.</li>`;
    return;
  }

  list.innerHTML = periods
    .map(
      (p) => `
      <li>
        <span class="period-num">${p.period}</span>
        <span class="period-subject">${p.subject}</span>
      </li>`
    )
    .join("");
}

function renderWeek(weekData) {
  const grid = document.getElementById("weekGrid");
  const maxPeriod = Math.max(1, ...weekData.map((d) => d.periods.length));
  const todayStr = toYyyymmdd(new Date());

  let html = `<table class="week-table"><thead><tr><th>교시</th>`;
  weekData.forEach((d, i) => {
    const isToday = toYyyymmdd(d.date) === todayStr;
    html += `<th class="${isToday ? "today-col" : ""}">${DAY_LABELS[i]}</th>`;
  });
  html += `</tr></thead><tbody>`;

  for (let p = 1; p <= maxPeriod; p++) {
    html += `<tr><td>${p}</td>`;
    weekData.forEach((d) => {
      const isToday = toYyyymmdd(d.date) === todayStr;
      const found = d.periods.find((x) => x.period == p);
      html += `<td class="${isToday ? "today-col" : ""}">${found ? found.subject : "-"}</td>`;
    });
    html += `</tr>`;
  }
  html += `</tbody></table>`;
  grid.innerHTML = html;
}

// ------------------------------------------------------------
// 초기화
// ------------------------------------------------------------
function renderDayTabs() {
  const container = document.getElementById("dayTabs");
  const monday = mondayOfWeek(selectedDate);

  container.innerHTML = DAY_LABELS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const isSelected = toYyyymmdd(d) === toYyyymmdd(selectedDate);
    return `<button data-offset="${i}" aria-selected="${isSelected}">${label}</button>`;
  }).join("");

  container.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const offset = Number(btn.dataset.offset);
      const monday = mondayOfWeek(selectedDate);
      const newDate = new Date(monday);
      newDate.setDate(monday.getDate() + offset);
      selectedDate = newDate;
      loadDay();
      renderDayTabs();
    });
  });
}

async function loadDay() {
  document.getElementById("todayDate").textContent = selectedDate.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  const meal = await fetchMeal(selectedDate).catch(() => null);
  const periods = getTimetable(selectedDate);

  renderMeal(meal);
  renderTimetable(periods);
}

function initWeekToggle() {
  const toggle = document.getElementById("weekToggle");
  const grid = document.getElementById("weekGrid");
  let loaded = false;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    grid.hidden = expanded;

    if (!expanded && !loaded) {
      loaded = true;
      renderWeek(getWeekTimetable(selectedDate));
    }
  });
}

function init() {
  document.getElementById("schoolName").textContent = CONFIG.SCHOOL_NAME;
  renderDayTabs();
  loadDay();
  initWeekToggle();
}

document.addEventListener("DOMContentLoaded", init);
