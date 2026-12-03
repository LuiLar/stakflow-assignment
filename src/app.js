(function () {
  const positions = window.stakflowData.positions;
  const activity = window.stakflowData.activity;
  const body = document.getElementById("positions-body");
  const networkFilter = document.getElementById("network-filter");
  const searchInput = document.getElementById("position-search");
  const toast = document.getElementById("toast");
  const nav = document.getElementById("main-nav");
  const menuToggle = document.getElementById("menu-toggle");
  let toastTimer;

  const money = (value) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2
  }).format(value);

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const positionValue = (position) => position.amount * position.priceUsd;

  function renderSummary() {
    const totalStaked = positions.reduce((sum, position) => sum + positionValue(position), 0);
    const totalRewards = positions.reduce((sum, position) => sum + position.rewardsUsd, 0);
    const weightedApy = positions.reduce((sum, position) => sum + positionValue(position) * position.apy, 0);
    const averageApy = totalStaked > 0 ? weightedApy / totalStaked : 0;

    document.getElementById("total-staked").textContent = money(totalStaked);
    document.getElementById("total-rewards").textContent = money(totalRewards);
    document.getElementById("average-apy").textContent = `${averageApy.toFixed(2)}%`;
  }

  function renderPositions() {
    const network = networkFilter.value;
    const query = searchInput.value.trim().toLowerCase();
    const filtered = positions.filter((position) => {
      const matchesNetwork = network === "all" || position.network === network;
      const matchesSearch = position.asset.toLowerCase().includes(query) || position.symbol.toLowerCase().includes(query);
      return matchesNetwork && matchesSearch;
    });

    body.innerHTML = filtered.map((position) => {
      const asset = escapeHtml(position.asset);
      const symbol = escapeHtml(position.symbol);
      const network = escapeHtml(position.network);
      const status = escapeHtml(position.status);
      return `
      <tr>
        <td><div class="asset-cell"><span class="coin-icon" aria-hidden="true">${escapeHtml(position.symbol.slice(0, 1))}</span><div><strong>${asset}</strong><small>${position.amount} ${symbol}</small></div></div></td>
        <td>${network}</td>
        <td>${money(positionValue(position))}</td>
        <td>${position.apy.toFixed(2)}%</td>
        <td class="positive">${money(position.rewardsUsd)}</td>
        <td><span class="status status-${status.toLowerCase()}">${status}</span></td>
        <td><button type="button" class="text-button" data-action="unstake" data-id="${escapeHtml(position.id)}"
          aria-label="Unstake ${position.amount} ${symbol} on ${network}"${position.status === "Active" ? "" : " disabled"}>Unstake</button></td>
      </tr>
    `;
    }).join("");

    document.getElementById("empty-state").hidden = filtered.length > 0;
  }

  function renderActivity() {
    document.getElementById("activity-list").innerHTML = activity.map((item) => `
      <li class="activity-item"><span class="activity-icon" aria-hidden="true">${item.type === "reward" ? "↗" : item.type === "unstake" ? "↘" : "+"}</span>
        <div class="activity-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)} · ${new Date(item.date).toLocaleDateString(undefined, { timeZone: "UTC" })}</small></div>
        <span class="activity-amount">${escapeHtml(item.amount)}</span>
      </li>
    `).join("");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const position = positions.find((item) => item.id === button.dataset.id);
    if (!position || position.status !== "Active") return;
    position.status = "Unstaking";
    activity.unshift({
      id: `tx-${Date.now()}`,
      title: "Unstaking requested",
      detail: `${position.amount} ${position.symbol} · ${position.network}`,
      date: new Date().toLocaleDateString("en-CA"), // local YYYY-MM-DD
      amount: `${position.amount} ${position.symbol}`,
      type: "unstake"
    });
    showToast(`Unstaking requested for ${position.amount} ${position.symbol} (${position.asset}).`);
    renderPositions();
    renderActivity();
  });

  networkFilter.addEventListener("change", renderPositions);
  searchInput.addEventListener("input", renderPositions);
  document.getElementById("stake-button").addEventListener("click", () => showToast("Stake flow is not part of this demo."));

  function setMenuOpen(open) {
    nav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }

  menuToggle.addEventListener("click", () => setMenuOpen(!nav.classList.contains("open")));

  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    nav.querySelectorAll("a").forEach((item) => {
      item.classList.toggle("active", item === link);
      if (item === link) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    });
    setMenuOpen(false);
  });

  renderSummary();
  renderPositions();
  renderActivity();
})();
