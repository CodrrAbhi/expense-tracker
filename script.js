
      const STORAGE_KEY = "expense_tracker_v2";
      const TAG_KEY = "expense_tags_v2";
      let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"income":0,"expenses":[]}');
      let tags = JSON.parse(localStorage.getItem(TAG_KEY) || '["Food","Shopping","Bills","Transport","Other"]');

      const tagListEl = document.getElementById("tag-list");
      const newTagInput = document.getElementById("new-tag");
      const incomeEl = document.getElementById("income");
      const amtEl = document.getElementById("amt");
      const dateEl = document.getElementById("date");
      const incomeDisplay = document.getElementById("income-display");
      const spentEl = document.getElementById("spent");
      const balanceEl = document.getElementById("balance");
      const recentListEl = document.getElementById("recent-list");
      const allListEl = document.getElementById("all-list");
      const toggleAll = document.getElementById("toggle-all");
      let selectedTags = [];
      let pieChart;

      // Render Tags
      function renderTags() {
        tagListEl.innerHTML = "";
        tags.forEach((t) => {
          const tagEl = document.createElement("div");
          tagEl.className = "tag" + (selectedTags.includes(t) ? " selected" : "");
          tagEl.textContent = t;

          // Delete icon (on hover)
          const del = document.createElement("span");
          del.textContent = "×";
          del.onclick = (e) => {
            e.stopPropagation();
            tags = tags.filter((x) => x !== t);
            localStorage.setItem(TAG_KEY, JSON.stringify(tags));
            renderTags();
          };
          tagEl.appendChild(del);

          // Select tag
          tagEl.onclick = () => {
            if (selectedTags.includes(t)) {
              selectedTags = selectedTags.filter((x) => x !== t);
            } else {
              selectedTags.push(t);
            }
            renderTags();
          };

          tagListEl.appendChild(tagEl);
        });
      }

      document.getElementById("add-tag").onclick = () => {
        const val = newTagInput.value.trim();
        if (!val) return;
        if (!tags.includes(val)) {
          tags.push(val);
          localStorage.setItem(TAG_KEY, JSON.stringify(tags));
        }
        newTagInput.value = "";
        renderTags();
      };

      document.getElementById("add-income").onclick = () => {
        const val = Number(incomeEl.value);
        if (!val) return alert("Enter valid income");
        data.income += val;
        incomeEl.value = "";
        save();
      };

      document.getElementById("add-expense").onclick = () => {
        const amt = Number(amtEl.value);
        const date = dateEl.value || new Date().toISOString().slice(0, 10);
        if (!amt || selectedTags.length === 0)
          return alert("Enter amount & select at least one tag");
        data.expenses.push({ id: Date.now(), amt, tags: [...selectedTags], date });
        amtEl.value = "";
        selectedTags = [];
        renderTags();
        save();
      };

      document.getElementById("clear-all").onclick = () => {
        if (confirm("Clear all data?")) {
          data = { income: 0, expenses: [] };
          save();
        }
      };

      function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        render();
      }

      function render() {
        incomeDisplay.textContent = "₹" + data.income.toFixed(2);
        const spent = data.expenses.reduce((s, e) => s + e.amt, 0);
        spentEl.textContent = "₹" + spent.toFixed(2);
        const balance = data.income - spent;
        balanceEl.textContent = "₹" + balance.toFixed(2);
        balanceEl.style.color = balance < 0 ? "var(--red)" : "#000";

        const recent = data.expenses.slice(-3).reverse();
        const all = data.expenses.slice().reverse();
        renderList(recent, recentListEl);
        renderList(all, allListEl);
        drawChart();
      }

      function renderList(list, container) {
        container.innerHTML =
          list
            .map(
              (e) => `
          <div class="expense">
            <div class="meta">
              <div>${e.date}</div>
              <div class="tags">${e.tags
                .map((t) => `<div class="tag">${t}</div>`)
                .join("")}</div>
            </div>
            <div class="amount">₹${e.amt.toFixed(2)}</div>
          </div>`
            )
            .join("") || "<div class='small'>No expenses yet</div>";
      }

      toggleAll.onclick = () => {
        const open = allListEl.style.display === "block";
        allListEl.style.display = open ? "none" : "block";
        toggleAll.innerHTML = open ? "▼ Show All Expenses" : "▲ Hide All Expenses";
      };

      function drawChart() {
        const catSum = {};
        data.expenses.forEach((e) => {
          e.tags.forEach((tag) => {
            catSum[tag] = (catSum[tag] || 0) + e.amt;
          });
        });
        const labels = Object.keys(catSum);
        const values = Object.values(catSum);
        const colors = ["#06b6d4", "#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#a855f7"];
        const bal = data.income - values.reduce((a, b) => a + b, 0);
        if (bal > 0) {
          labels.push("Balance");
          values.push(bal);
          colors.push("#22d3ee");
        }

        if (pieChart) pieChart.destroy();
        pieChart = new Chart(document.getElementById("pieChart"), {
          type: "pie",
          data: { labels, datasets: [{ data: values, backgroundColor: colors }] },
          options: { plugins: { legend: { position: "bottom" } } },
        });
      }

      renderTags();
      render();
    