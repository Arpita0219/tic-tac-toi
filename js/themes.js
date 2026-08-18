/* ==========================================================================
   Theme Manager
   ========================================================================== */

const ThemeManager = {
  currentTheme: 'cyberpunk',

  init() {
    const savedTheme = localStorage.getItem('nexus_ttt_theme') || 'cyberpunk';
    this.setTheme(savedTheme);
    this.bindEvents();
  },

  setTheme(themeName) {
    this.currentTheme = themeName;
    document.body.setAttribute('data-theme', themeName);
    localStorage.setItem('nexus_ttt_theme', themeName);

    // Update active dropdown UI
    document.querySelectorAll('.theme-opt').forEach(opt => {
      if (opt.getAttribute('data-set-theme') === themeName) {
        opt.classList.add('active');
      } else {
        opt.classList.remove('active');
      }
    });
  },

  bindEvents() {
    const themeBtn = document.getElementById('themeBtn');
    const themeMenu = document.getElementById('themeMenu');

    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      themeMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', () => {
      themeMenu.classList.add('hidden');
    });

    document.querySelectorAll('.theme-opt').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const theme = e.currentTarget.getAttribute('data-set-theme');
        this.setTheme(theme);
        if (window.AudioEngine) window.AudioEngine.play('theme');
      });
    });
  }
};

window.ThemeManager = ThemeManager;
