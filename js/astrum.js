function toggleCompactHeader() {
    document.body.classList.toggle(
        'compact-header',
        window.scrollY > 50);
}

// toggle  Mobile menu
function mobilemenu() {
    document.getElementById("mobnav").classList.toggle("mobnav--active");
    document.getElementById("main-nav").classList.toggle("main-nav--active");
}

function onReady() {
    toggleCompactHeader()
}

window.onLoad = onReady;
window.addEventListener('scroll', toggleCompactHeader);


//tabs

let tab = function() {
    let tabNav = document.querySelectorAll(".header-center-nav__item"),
        tabContent = document.querySelectorAll(".sp-tab"),
        tabName;
    let hashMap = {
        intro: 'sp-tab-1',
        ui: 'sp-tab-2',
        forms: 'sp-tab-5',
        sizes: 'sp-tab-7',
        tokens: 'sp-tab-6',
        sprites: 'sp-tab-3',
        layout: 'sp-tab-4'
    };
    let tabHash = {
        'sp-tab-1': 'intro',
        'sp-tab-2': 'ui',
        'sp-tab-5': 'forms',
        'sp-tab-7': 'sizes',
        'sp-tab-6': 'tokens',
        'sp-tab-3': 'sprites',
        'sp-tab-4': 'layout'
    };

    tabNav.forEach(item => {
        item.addEventListener('click', selectTabNav)
    });
    function selectTabNav() {
        tabName = this.getAttribute('data-sp-tab-name');
        if (!tabName) {
            return;
        }
        tabNav.forEach(item => {
            item.classList.remove('is-active');
        });
        this.classList.add('is-active');
        selectTabContent(tabName);
        if (tabHash[tabName]) {
            history.replaceState(null, '', '#' + tabHash[tabName]);
        }
    };

    function selectTabContent(tabName) {
        tabContent.forEach(item => {
            item.classList.contains(tabName) ? item.classList.add('is-active') : item.classList.remove('is-active');
        });
    };

    function openTabFromHash() {
        let hash = (location.hash || '').replace('#', '');
        let nextTab = hashMap[hash];
        if (!nextTab) {
            return;
        }
        tabNav.forEach(item => {
            item.classList.toggle('is-active', item.getAttribute('data-sp-tab-name') === nextTab);
        });
        selectTabContent(nextTab);
    }

    openTabFromHash();
    window.addEventListener('hashchange', openTabFromHash);
};
tab();