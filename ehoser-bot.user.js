// ==UserScript==
// @name         Moodle Teilnehmerliste - Ehoser Bot (GitHub)
// @namespace    https://lms-pws-puettlingen.online-schule.saarland/
// @version      1.0
// @description  Fügt "Ehoser Bot" mit Initialen "EB" in die Moodle-Teilnehmerliste ein
// @match        https://lms-pws-puettlingen.online-schule.saarland/user/index.php*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const BOT_CONFIG = {
        userId: '1167',
        courseId: new URLSearchParams(window.location.search).get('id') || '853',
        displayName: 'Ehoser Bot',
        ariaName: 'Ehoser bot ',
        labelName: 'Jeamylee-Marie Sutter',
        initials: 'EB',
        roleText: 'Keine Rollen',
        insertPosition: 3
    };

    function createBotRow(tablePrefix) {
        const tr = document.createElement('tr');
        tr.className = '';
        tr.id = `${tablePrefix}_r_ehoser_bot`;
        tr.dataset.customBotRow = 'true';

        const td0 = document.createElement('td');
        td0.className = 'cell c0';
        td0.id = `${tr.id}_c0`;

        const checkbox = document.createElement('input');
        checkbox.id = `user${BOT_CONFIG.userId}`;
        checkbox.name = `user${BOT_CONFIG.userId}`;
        checkbox.type = 'checkbox';
        checkbox.className = 'usercheckbox m-1';
        checkbox.value = '';
        checkbox.dataset.action = 'toggle';
        checkbox.dataset.toggle = 'slave';
        checkbox.dataset.togglegroup = 'participants-table';

        const label = document.createElement('label');
        label.htmlFor = `user${BOT_CONFIG.userId}`;
        label.className = 'accesshide';
        label.textContent = `'${BOT_CONFIG.labelName}' auswählen`;

        td0.append(checkbox, '\n    ', label);

        const th1 = document.createElement('th');
        th1.className = 'cell c1';
        th1.id = `${tr.id}_c1`;
        th1.scope = 'row';

        const link = document.createElement('a');
        link.href = `https://lms-pws-puettlingen.online-schule.saarland/user/view.php?id=${BOT_CONFIG.userId}&course=${BOT_CONFIG.courseId}`;
        link.className = 'd-inline-block aabtn';

        const initialsSpan = document.createElement('span');
        initialsSpan.className = 'userinitials size-35';
        initialsSpan.title = BOT_CONFIG.displayName;
        initialsSpan.setAttribute('aria-label', BOT_CONFIG.ariaName);
        initialsSpan.setAttribute('role', 'img');
        initialsSpan.textContent = BOT_CONFIG.initials;

        link.append(initialsSpan, document.createTextNode(BOT_CONFIG.displayName));
        th1.appendChild(link);

        const td2 = document.createElement('td');
        td2.className = 'cell c2';
        td2.id = `${tr.id}_c2`;
        td2.textContent = BOT_CONFIG.roleText;

        tr.append(td0, th1, td2);
        return tr;
    }

    function injectBotRow() {
        const tbody = document.querySelector('#participants tbody');
        if (!tbody) return;

        if (tbody.querySelector('tr[data-custom-bot-row="true"]')) return;
        if (tbody.querySelector(`input#user${BOT_CONFIG.userId}`)) return;

        const existingRow = tbody.querySelector('tr[id^="user-index-participants-"]');
        const tablePrefix = existingRow
            ? existingRow.id.replace(/_r\d+$/, '')
            : `user-index-participants-${BOT_CONFIG.courseId}`;

        const botRow = createBotRow(tablePrefix);

        const headerCount = document.querySelectorAll('#participants thead th').length;
        while (botRow.children.length < headerCount) {
            const extraTd = document.createElement('td');
            extraTd.className = `cell c${botRow.children.length}`;
            extraTd.textContent = '-';
            botRow.appendChild(extraTd);
        }

        const rows = Array.from(tbody.querySelectorAll('tr:not(.emptyrow)'));

        if (BOT_CONFIG.insertPosition === 'top' || rows.length === 0) {
            tbody.prepend(botRow);
        } else if (
            typeof BOT_CONFIG.insertPosition === 'number' &&
            BOT_CONFIG.insertPosition < rows.length
        ) {
            tbody.insertBefore(botRow, rows[BOT_CONFIG.insertPosition]);
        } else {
            tbody.appendChild(botRow);
        }
    }

    injectBotRow();

    const observer = new MutationObserver(() => {
        injectBotRow();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
