(() => {
  const labels = document.documentElement.lang === 'en' ? {
    coding: 'Editing code · CODING.md',
    git: 'Git workflow · GIT.md',
    showCoding: 'Show the code editing workflow',
    showGit: 'Show the Git workflow',
    copy: 'Copy',
    copied: 'Copied',
    manualCopy: 'Copy manually',
    copiedStatus: 'Copied to clipboard.',
    manualCopyStatus: 'Select the text and copy it manually.',
    expand: count => `+ ${count} more`,
    collapse: '− Show less',
    stars: label => `Themis on GitHub, ${label} ${label === '1' ? 'star' : 'stars'}`,
  } : {
    coding: '代码修改 · CODING.md',
    git: 'Git 交付 · GIT.md',
    showCoding: '切换到代码修改路径',
    showGit: '切换到 Git 交付路径',
    copy: '复制',
    copied: '已复制',
    manualCopy: '手动复制',
    copiedStatus: '已复制。',
    manualCopyStatus: '请选中内容并手动复制。',
    expand: count => `+ ${count} 个`,
    collapse: '− 收起',
    stars: label => `Themis 的 GitHub 仓库，${label} 个星标`,
  };

  const themeKey = 'themis-homepage-theme';
  const modes = ['auto', 'light', 'dark'];
  const themeButton = document.querySelector('.theme-cycle');
  let mode = document.documentElement.dataset.theme || 'auto';

  themeButton.addEventListener('click', () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    if (mode === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = mode;
    themeButton.querySelector('[data-mode]').textContent = mode;
    try {
      if (mode === 'auto') localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, mode);
    } catch {
      // The theme still changes when the browser disables storage.
    }
  });
  themeButton.querySelector('[data-mode]').textContent = mode;

  const menu = document.querySelector('.lab-mobile-menu');
  for (const link of menu.querySelectorAll('a')) {
    link.addEventListener('click', () => { menu.open = false; });
  }
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const flow = document.querySelector('#rule-flow');
  const cycle = document.querySelector('#rule-cycle');
  const ruleCaption = document.querySelector('#rule-caption');
  cycle.addEventListener('click', () => {
    const showGit = flow.dataset.active === 'coding';
    flow.dataset.active = showGit ? 'git' : 'coding';
    ruleCaption.textContent = showGit ? labels.git : labels.coding;
    cycle.setAttribute('aria-label', showGit ? labels.showCoding : labels.showGit);
  });
  cycle.disabled = false;

  const installBox = document.querySelector('[data-install-box]');
  const tabs = [...installBox.querySelectorAll('.pm')];
  const command = installBox.querySelector('.cmd');
  const prompt = installBox.querySelector('.prompt');
  const copyHint = installBox.querySelector('.hint');
  const copyStatus = installBox.querySelector('[role="status"]');
  let copyReset;

  function selectSetup(tab) {
    command.textContent = tab.dataset.cmd;
    prompt.textContent = tab.dataset.prompt || '$';
    clearTimeout(copyReset);
    copyStatus.textContent = '';
    copyHint.textContent = labels.copy;
    for (const item of tabs) {
      const selected = item === tab;
      item.classList.toggle('on', selected);
      item.setAttribute('aria-selected', String(selected));
      if (selected) installBox.querySelector('[role=tabpanel]').setAttribute('aria-labelledby', item.id);
      item.tabIndex = selected ? 0 : -1;
    }
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectSetup(tab));
    tab.addEventListener('keydown', (event) => {
      const nextIndex = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (nextIndex === undefined) return;
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      selectSetup(nextTab);
      nextTab.focus();
    });
  }
  selectSetup(tabs[0]);

  installBox.querySelector('.install').addEventListener('click', async () => {
    const value = command.textContent;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      if (command.textContent !== value) return;
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(command);
        selection.removeAllRanges();
        selection.addRange(range);
        try {
          copied = document.execCommand('copy');
        } catch {
          // Keep the command selected for manual copying.
        }
        if (copied) selection.removeAllRanges();
      }
    }
    if (command.textContent !== value) return;
    copyHint.textContent = copied ? labels.copied : labels.manualCopy;
    copyStatus.textContent = copied ? labels.copiedStatus : labels.manualCopyStatus;
    clearTimeout(copyReset);
    copyReset = setTimeout(() => { copyHint.textContent = labels.copy; }, 1600);
  });

  const grid = document.querySelector('[data-tool-grid]');
  const expand = grid.querySelector('[data-expand]');
  const extraTools = grid.querySelectorAll('.extra, [data-directory]');
  expand.setAttribute('role', 'button');
  expand.setAttribute('aria-expanded', 'false');
  expand.addEventListener('click', (event) => {
    event.preventDefault();
    const expanded = expand.getAttribute('aria-expanded') === 'false';
    extraTools.forEach((item) => { item.hidden = !expanded; });
    expand.textContent = expanded ? labels.collapse : labels.expand(expand.dataset.count);
    expand.setAttribute('aria-expanded', String(expanded));
  });
  expand.addEventListener('keydown', (event) => {
    if (event.key !== ' ') return;
    event.preventDefault();
    expand.click();
  });

  async function updateStars() {
    const key = 'themis-github-stars';
    const valid = (count) => Number.isSafeInteger(count) && count >= 0;
    let count;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) || 'null');
      const age = Date.now() - data?.time;
      if (valid(data?.stars) && age >= 0 && age < 3600000) count = data.stars;
    } catch {
      // The response in the HTML remains available offline.
    }
    if (count === undefined) {
      try {
        const result = await fetch('https://api.github.com/repos/DavidHLP/Themis', {
          headers: { Accept: 'application/vnd.github+json' },
          signal: AbortSignal.timeout(5000)
        });
        if (!result.ok) return;
        count = (await result.json()).stargazers_count;
        if (!valid(count)) return;
      } catch {
        return;
      }
      try {
        sessionStorage.setItem(key, JSON.stringify({ stars: count, time: Date.now() }));
      } catch {
        // Storage is optional for this public count.
      }
    }
    const label = count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
    for (const item of document.querySelectorAll('[data-github-stars]')) {
      item.textContent = label;
    }
    document.querySelector('.github-ref').setAttribute('aria-label', labels.stars(label));
  }
  updateStars();
})();
