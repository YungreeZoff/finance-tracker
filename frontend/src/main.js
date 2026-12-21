import './style.css';
import { api, getServerUrl, setServerUrl, clearServerUrl, formatMoney } from './api.js';

const app = document.getElementById('app');

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function renderServerForm() {
  app.innerHTML = `
    <div class="container">
      <h1>Трекер личных финансов</h1>
      <p>Укажите адрес сервера:</p>
      <input id="server-url" type="text" placeholder="http://localhost:3000" value="${getServerUrl()}" />
      <button id="save-server">Сохранить</button>
      <div id="error" class="error"></div>
    </div>
  `;
  document.getElementById('save-server').onclick = async () => {
    const url = document.getElementById('server-url').value.trim();
    const err = document.getElementById('error');
    if (!url) { err.textContent = 'Введите адрес'; return; }
    setServerUrl(url);
    try {
      await api.health();
      renderMain();
    } catch (e) {
      err.textContent = 'Не удалось подключиться: ' + e.message;
    }
  };
}

async function renderMain() {
  app.innerHTML = `
    <div class="container">
      <h1>Трекер личных финансов</h1>
      <div class="row">
        <span>Сервер: <b>${getServerUrl()}</b></span>
        <button id="change-server">Сменить сервер</button>
      </div>
      <h2>Цели накоплений за ${currentMonth()}</h2>
      <div id="stats"></div>
      <h2>Добавить цель</h2>
      <div class="row">
        <div class="field"><label>Название</label><input id="cat-name" /></div>
        <div class="field"><label>Цель (сумма накопления)</label><input id="cat-limit" type="number" /></div>
        <button id="add-cat">Добавить</button>
      </div>
      <h2>Добавить транзакцию</h2>
      <div class="row">
        <div class="field"><label>Категория</label><select id="tx-cat"></select></div>
        <div class="field"><label>Сумма</label><input id="tx-amount" type="number" /></div>
        <div class="field"><label>Тип</label>
          <select id="tx-type"><option value="expense">Расход</option><option value="income">Доход</option></select>
        </div>
        <div class="field"><label>Дата</label><input id="tx-date" type="date" value="${currentMonth()}-01" /></div>
        <div class="field"><label>Заметка</label><input id="tx-note" /></div>
        <button id="add-tx">Добавить</button>
      </div>
      <h2>Транзакции за ${currentMonth()}</h2>
      <div id="tx-list"></div>
      <div id="error" class="error"></div>
    </div>
  `;
  document.getElementById('change-server').onclick = () => {
    clearServerUrl();
    renderServerForm();
  };
  document.getElementById('add-cat').onclick = async () => {
    const name = document.getElementById('cat-name').value.trim();
    const limit = Number(document.getElementById('cat-limit').value) || 0;
    if (!name) return;
    try {
      await api.createCategory({ name, budget_limit: limit });
      await refresh();
    } catch (e) {
      document.getElementById('error').textContent = e.message;
    }
  };
  document.getElementById('add-tx').onclick = async () => {
    const category_id = Number(document.getElementById('tx-cat').value);
    const amount = Number(document.getElementById('tx-amount').value);
    const type = document.getElementById('tx-type').value;
    const date = document.getElementById('tx-date').value;
    const note = document.getElementById('tx-note').value;
    if (!category_id || !amount || !date) return;
    try {
      await api.createTransaction({ category_id, amount, type, date, note });
      await refresh();
    } catch (e) {
      document.getElementById('error').textContent = e.message;
    }
  };
  await refresh();
}

async function refresh() {
  const month = currentMonth();
  const stats = await api.stats(month);
  const cats = await api.listCategories();
  const txs = await api.listTransactions(month);

  const select = document.getElementById('tx-cat');
  if (select) {
    select.innerHTML = cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }

  const el = document.getElementById('stats');
  if (el) {
    el.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Цель</th>
            <th>Доходы</th>
            <th>Расходы</th>
            <th>Накоплено</th>
            <th>Осталось до цели</th>
            <th>Прогресс</th>
          </tr>
        </thead>
        <tbody>
          ${stats.categories.map(c => `
            <tr>
              <td>${c.name} (${formatMoney(c.target)})</td>
              <td>${formatMoney(c.income)}</td>
              <td>${formatMoney(c.spent)}</td>
              <td class="${c.balance < 0 ? 'over' : 'ok'}">${formatMoney(c.balance)}</td>
              <td>${formatMoney(c.remaining)}</td>
              <td>${c.reached ? '✅ Цель достигнута' : c.progress + '%'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  const txList = document.getElementById('tx-list');
  if (txList) {
    txList.innerHTML = `
      <table>
        <thead><tr><th>Дата</th><th>Категория</th><th>Тип</th><th>Сумма</th><th>Заметка</th><th></th></tr></thead>
        <tbody>
          ${txs.map(t => {
            const cat = cats.find(c => c.id === t.category_id);
            return `
              <tr>
                <td>${t.date}</td>
                <td>${cat ? cat.name : t.category_id}</td>
                <td>${t.type === 'expense' ? 'Расход' : 'Доход'}</td>
                <td>${formatMoney(t.amount)}</td>
                <td>${t.note || ''}</td>
                <td><button data-del="${t.id}">Удалить</button></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
    txList.querySelectorAll('button[data-del]').forEach(btn => {
      btn.onclick = async () => {
        try {
          await api.deleteTransaction(Number(btn.dataset.del));
          await refresh();
        } catch (e) {
          document.getElementById('error').textContent = e.message;
        }
      };
    });
  }
}

if (getServerUrl()) {
  renderMain().catch(e => {
    app.innerHTML = `<div class="container"><div class="error">Ошибка: ${e.message}</div></div>`;
  });
} else {
  renderServerForm();
}
