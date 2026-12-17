const toast = document.querySelector("#toast");
const navButtons = [...document.querySelectorAll(".nav-link")];
let toastTimer;
let credits = 128;
let challengeJoined = false;
const completedActions = new Set();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function setView(view) {
  const target = document.querySelector(`#view-${view}`);
  if (!target) return;
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.hidden = panel !== target;
  });
  navButtons.forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const label = navButtons.find((button) => button.dataset.view === view)?.textContent.trim();
  document.querySelector("#page-breadcrumb").textContent = label || "Overview";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.go));
});
document.querySelector(".header-brand").addEventListener("click", (event) => {
  event.preventDefault();
  setView("overview");
});

document.querySelector("#current-date").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date()).toUpperCase();

const periodSelect = document.querySelector("#period-select");
periodSelect.addEventListener("change", () => {
  const monthly = periodSelect.value === "month";
  const categoryValues = monthly
    ? { home: "155.6", transport: "108.5", food: "65.1", other: "32.6" }
    : { home: "36.2", transport: "25.3", food: "15.2", other: "7.5" };
  document.querySelector("#period-title").textContent = monthly ? "This month" : "This week";
  document.querySelector("#period-range").textContent = monthly ? "(sample data)" : "(sample data)";
  document.querySelector(".footprint-number strong").textContent = monthly ? "361.8" : "84.2";
  document.querySelector(".saved-number").innerHTML = monthly ? '74.4 <span>kg</span>' : '18.6 <span>kg</span>';
  document.querySelector("#breakdown-total").textContent = monthly ? "361.8" : "84.2";
  Object.entries(categoryValues).forEach(([category, value]) => {
    document.querySelector(`[data-category="${category}"]`).textContent = value;
  });
  document.querySelector(".footprint-pie").setAttribute(
    "aria-label",
    `Estimated ${monthly ? "monthly" : "weekly"} footprint: Home energy ${categoryValues.home} kilograms, transportation ${categoryValues.transport} kilograms, food ${categoryValues.food} kilograms, and other ${categoryValues.other} kilograms of carbon dioxide equivalent.`,
  );
  document.querySelector(".footprint-number .trend i").textContent = monthly ? "vs. last month" : "vs. last week";
  document.querySelector("#neighborhood-average").textContent = monthly ? "408 kg" : "102 kg";
  document.querySelector(".saved-description").innerHTML = monthly
    ? 'That’s like growing <b>3.2 trees</b> for a year.'
    : 'That’s like growing <b>0.8 trees</b> for a year.';
  document.querySelector(".chart-y-labels").innerHTML = monthly
    ? "<span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>"
    : "<span>20</span><span>15</span><span>10</span><span>5</span><span>0</span>";
  document.querySelector(".chart-x-labels").innerHTML = monthly
    ? "<span>1</span><span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>31</span>"
    : "<span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>";
  showToast(`Showing ${monthly ? "monthly" : "weekly"} sample estimates.`);
});

const connectDialog = document.querySelector("#connect-dialog");
document.querySelectorAll("[data-connect]").forEach((button) => {
  button.addEventListener("click", () => connectDialog.showModal());
});
document.querySelector("#cancel-connect").addEventListener("click", () => connectDialog.close());
document.querySelector("#save-connect").addEventListener("click", () => {
  const selected = ["consent-utility", "consent-transit"]
    .filter((id) => document.querySelector(`#${id}`).checked).length;
  connectDialog.close();
  showToast(selected
    ? "Preferences noted for this demo. No provider was connected."
    : "No data sources selected. You can connect them whenever you like.");
});
connectDialog.addEventListener("click", (event) => {
  if (event.target === connectDialog) connectDialog.close();
});

function joinChallenge(button) {
  if (challengeJoined) {
    showToast("You’re already part of this community challenge.");
    return;
  }
  challengeJoined = true;
  document.querySelectorAll("[data-join]").forEach((joinButton) => {
    joinButton.dataset.joined = "true";
    joinButton.innerHTML = "You’re in! <span>✓</span>";
    joinButton.classList.add("joined");
  });
  showToast("You joined Ride more, emit less. Let’s do this!");
}
document.querySelectorAll("[data-join]").forEach((button) => {
  button.addEventListener("click", () => joinChallenge(button));
});

function updateCredits(amount) {
  credits += amount;
  document.querySelector(".credit-count").textContent = credits;
  document.querySelector(".credit-total").innerHTML = `<span>✳</span>${credits}`;
  const nextReward = [100, 150, 250].find((threshold) => threshold > credits);
  const creditsToNext = nextReward ? nextReward - credits : 0;
  document.querySelector(".credit-hero > div:first-child > p").textContent = nextReward
    ? "Keep showing up for your community. Your next reward is within reach."
    : "You’ve unlocked every demo reward. Keep earning credits for your community.";
  document.querySelector(".credit-hero .progress-track i").style.width =
    `${nextReward ? Math.min(100, Math.round((credits / nextReward) * 100)) : 100}%`;
  document.querySelector(".credit-hero > div:first-child > small").textContent = nextReward
    ? `${creditsToNext} credits to your next reward`
    : "All demo rewards unlocked";
  document.querySelectorAll("[data-claim]").forEach((button) => {
    const cost = Number(button.dataset.claim);
    button.disabled = cost > credits || button.dataset.claimed === "true";
    if (button.dataset.claimed === "true") button.textContent = "Claimed ✓";
    else if (button.disabled) button.textContent = `${cost - credits} more credits needed`;
    else if (!button.dataset.claimed) button.innerHTML = "Claim reward <span>→</span>";
  });
}

function logAction(key, button, message, amount = 10) {
  if (completedActions.has(key)) {
    showToast("You’ve already logged this action in the demo.");
    return;
  }
  completedActions.add(key);
  updateCredits(amount);
  if (button) {
    button.textContent = "Logged ✓";
    button.disabled = true;
  }
  showToast(`${message} +${amount} green credits.`);
}

document.querySelector("#log-trip").addEventListener("click", (event) => {
  logAction("trip", event.currentTarget, "Greener trip logged");
});
document.querySelectorAll("[data-log-quick]").forEach((button, index) => {
  button.addEventListener("click", () => {
    logAction(`quick-${index}`, button, "Good habit logged", index === 1 ? 15 : 10);
  });
});
document.querySelectorAll("[data-claim]").forEach((button) => {
  button.addEventListener("click", () => {
    const cost = Number(button.dataset.claim);
    if (button.disabled || button.dataset.claimed) return;
    credits -= cost;
    button.dataset.claimed = "true";
    button.disabled = true;
    button.textContent = "Claimed ✓";
    updateCredits(0);
    button.textContent = "Claimed ✓";
    showToast(`Reward claimed for ${cost} credits. This is a demo—no real voucher was issued.`);
  });
});

document.querySelector(".notification-button").addEventListener("click", () => {
  showToast("You’re all caught up. New community updates will show here.");
});
document.querySelector(".icon-more").addEventListener("click", () => {
  showToast("Leaderboard rankings use sample community data.");
});
document.querySelector(".profile-button").addEventListener("click", () => {
  showToast("Profile settings are coming soon.");
});
document.querySelector(".mobile-profile").addEventListener("click", () => {
  showToast("Profile settings are coming soon.");
});
document.querySelector(".select-button").addEventListener("keydown", (event) => {
  if (event.key === "Escape") periodSelect.blur();
});

updateCredits(0);
