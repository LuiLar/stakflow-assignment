(function () {
  const positions = window.stakflowData.positions;
  const activity = window.stakflowData.activity;
  const body = document.getElementById("positions-body");
  const networkFilter = document.getElementById("network-filter");
  const searchInput = document.getElementById("position-search");
  const toast = document.getElementById("toast");

  const money = (value) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2
  }).format(value);

  function renderSummary() {
    const totalStaked = positions.reduce((sum, position) => sum + position.amount * position.priceUsd, 0);
    const totalRewards = positions.reduce((sum, position) => sum + position.rewardsUsd, 0);
    const averageApy = positions.reduce((sum, position) => sum + position.apy, 0) / positions.length;

    document.getElementById("total-staked").textContent = money(totalStaked);
    document.getElementById("total-rewards").textContent = money(totalRewards);
    document.getElementById("average-apy").textContent = `${averageApy.toFixed(2)}%`;
  }

  function renderPositions() {
    const network = networkFilter.value;
    const query = searchInput.value.trim();
    const filtered = positions.filter((position) => {
      const matchesNetwork = network === "all" || position.network === network;
      const matchesSearch = position.asset.includes(query) || position.symbol.includes(query);
      return matchesNetwork && matchesSearch;
    });

    body.innerHTML = filtered.map((position) => `
      <tr>
        <td><div class="asset-cell"><span class="coin-icon">${position.symbol.slice(0, 1)}</span><div><strong>${position.asset}</strong><small>${position.amount} ${position.symbol}</small></div></div></td>
        <td>${position.network}</td>
        <td>${money(position.amount * position.priceUsd)}</td>
        <td>${position.apy.toFixed(2)}%</td>
        <td class="positive">${money(position.rewardsUsd)}</td>
        <td><span class="status status-${position.status.toLowerCase()}">${position.status}</span></td>
        <td><button class="text-button" data-action="unstake" data-id="${position.id}">Unstake</button></td>
      </tr>
    `).join("");

    document.getElementById("empty-state").hidden = filtered.length > 0;
  }

  function renderActivity() {
    document.getElementById("activity-list").innerHTML = activity.map((item) => `
      <div class="activity-item"><span class="activity-icon">${item.type === "reward" ? "↗" : item.type === "unstake" ? "↘" : "+"}</span>
        <div class="activity-copy"><strong>${item.title}</strong><small>${item.detail} · ${new Date(item.date).toLocaleDateString()}</small></div>
        <span class="activity-amount">${item.amount}</span>
      </div>
    `).join("");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const position = positions.find((item) => item.id === button.dataset.id);
    if (!position) return;
    position.status = "Unstaking";
    showToast(`Unstaking requested for ${position.asset}.`);
    renderPositions();
  });

  networkFilter.addEventListener("change", renderPositions);
  searchInput.addEventListener("input", renderPositions);
  document.getElementById("stake-button").addEventListener("click", () => showToast("Stake flow is not part of this demo."));
  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.getElementById("main-nav").classList.toggle("open");
  });

  renderSummary();
  renderPositions();
  renderActivity();
})();
