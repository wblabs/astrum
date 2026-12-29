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

    function resolveTab(hash) {
        if (hashMap[hash]) {
            return hashMap[hash];
        }
        if (hash.indexOf('ui-') === 0) {
            return 'sp-tab-2';
        }
        if (hash.indexOf('forms-') === 0) {
            return 'sp-tab-5';
        }
        return null;
    }

    function openTabFromHash() {
        let hash = (location.hash || '').replace('#', '');
        let nextTab = resolveTab(hash);
        if (!nextTab) {
            return;
        }
        tabNav.forEach(item => {
            item.classList.toggle('is-active', item.getAttribute('data-sp-tab-name') === nextTab);
        });
        selectTabContent(nextTab);
        if (hash && !hashMap[hash]) {
            let target = document.getElementById(hash);
            if (target) {
                target.scrollIntoView();
            }
        }
    }

    openTabFromHash();
    window.addEventListener('hashchange', openTabFromHash);
};
tab();
// file input
(function () {
    var counter = 0;

    function fileRoot(node) {
        while (node && node !== document) {
            if (node.classList && node.classList.contains('sp-file')) {
                return node;
            }
            node = node.parentNode;
        }
        return null;
    }

    function isDrop(input) {
        var root = fileRoot(input);
        return !!(root && root.classList.contains('sp-file--drop'));
    }

    function createTransfer() {
        try {
            var transfer = new DataTransfer();
            return transfer.items ? transfer : null;
        } catch (error) {
            return null;
        }
    }

    function setFiles(input, files) {
        if (!files.length) {
            input.value = '';
            return true;
        }
        var transfer = createTransfer();
        if (!transfer) {
            return false;
        }
        for (var i = 0; i < files.length; i++) {
            transfer.items.add(files[i]);
        }
        input.files = transfer.files;
        return true;
    }

    function fireChange(input) {
        var change = document.createEvent('Event');
        change.initEvent('change', true, false);
        input.spFileSync = true;
        input.dispatchEvent(change);
        input.spFileSync = false;
    }

    function toArray(fileList) {
        var files = [];
        for (var i = 0; fileList && i < fileList.length; i++) {
            files.push(fileList[i]);
        }
        return files;
    }

    function sameFile(a, b) {
        return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
    }

    function mergeFiles(current, added) {
        var files = current.slice();
        for (var i = 0; i < added.length; i++) {
            var file = added[i];
            var exists = false;
            for (var j = 0; j < files.length; j++) {
                if (sameFile(files[j], file)) {
                    exists = true;
                    break;
                }
            }
            if (!exists) {
                files.push(file);
            }
        }
        return files;
    }

    function acceptsFile(input, file) {
        var accept = input.getAttribute('accept');
        if (!accept) {
            return true;
        }
        var rules = accept.toLowerCase().split(',');
        var name = file.name.toLowerCase();
        var type = (file.type || '').toLowerCase();
        for (var i = 0; i < rules.length; i++) {
            var rule = rules[i].replace(/^\s+|\s+$/g, '');
            if (!rule) {
                continue;
            }
            if (rule.charAt(0) === '.') {
                if (name.slice(-rule.length) === rule) {
                    return true;
                }
            } else if (rule.slice(-2) === '/*') {
                if (type.indexOf(rule.slice(0, -1)) === 0) {
                    return true;
                }
            } else if (type === rule) {
                return true;
            }
        }
        return false;
    }

    function dropParts(input) {
        var root = fileRoot(input);
        var list = root.querySelector('.sp-file__list');
        var error = root.querySelector('.sp-file__error');
        if (!error) {
            error = document.createElement('div');
            error.className = 'sp-file__error';
            var errorId = (input.id || 'sp-file') + '-error';
            if (!input.id || document.getElementById(errorId)) {
                errorId = 'sp-file-' + (++counter) + '-error';
            }
            error.id = errorId;
            error.setAttribute('aria-live', 'polite');
            root.appendChild(error);
            var described = input.getAttribute('aria-describedby');
            input.setAttribute('aria-describedby', described ? described + ' ' + error.id : error.id);
        }
        if (!list) {
            list = document.createElement('ul');
            list.className = 'sp-file__list';
            root.appendChild(list);
        }
        return {list: list, error: error};
    }

    function setError(input, rejected) {
        var root = fileRoot(input);
        if (!root) {
            return;
        }
        var error = dropParts(input).error;
        if (rejected && rejected.length) {
            var message = root.getAttribute('data-sp-file-error') || 'Unsupported file type:';
            error.textContent = message + ' ' + rejected.join(', ');
            if (!root.classList.contains('sp-file--error')) {
                root.classList.add('sp-file--error');
                root.setAttribute('data-auto-error', '');
            }
            input.setAttribute('aria-invalid', 'true');
            return;
        }
        error.textContent = '';
        if (root.hasAttribute('data-auto-error')) {
            root.classList.remove('sp-file--error');
            root.removeAttribute('data-auto-error');
            input.removeAttribute('aria-invalid');
        }
    }

    function renderList(input, files) {
        var list = dropParts(input).list;
        list.textContent = '';
        var canEdit = !!createTransfer();
        for (var i = 0; i < files.length; i++) {
            var item = document.createElement('li');
            item.className = 'sp-file__item';
            var label = document.createElement('span');
            label.className = 'sp-file__item-name';
            label.textContent = files[i];
            item.appendChild(label);
            if (!input.disabled && (canEdit || files.length === 1)) {
                var remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'sp-file__remove';
                remove.setAttribute('data-index', i);
                remove.setAttribute('aria-label', 'Remove ' + files[i]);
                remove.textContent = '\u00d7';
                item.appendChild(remove);
            }
            list.appendChild(item);
        }
    }

    function updateFile(input) {
        var root = fileRoot(input);
        var name = root ? root.querySelector('.sp-file__name') : null;
        if (!name) {
            return;
        }
        if (!name.hasAttribute('data-placeholder')) {
            name.setAttribute('data-placeholder', name.textContent);
        }
        var selected = toArray(input.files);
        var names = [];
        for (var i = 0; i < selected.length; i++) {
            names.push(selected[i].name);
        }
        if (!names.length && input.value) {
            names.push(input.value.split('\\').pop());
        }
        name.textContent = names.length ? names.join(', ') : name.getAttribute('data-placeholder');
        if (names.length) {
            root.classList.add('sp-file--filled');
        } else {
            root.classList.remove('sp-file--filled');
        }
        if (isDrop(input)) {
            input.spFileList = selected;
            renderList(input, names);
        }
    }

    function updateAll(scope) {
        var inputs = scope.querySelectorAll('.sp-file__input');
        for (var i = 0; i < inputs.length; i++) {
            updateFile(inputs[i]);
        }
    }

    function splitFiles(input, fileList) {
        var accepted = [];
        var rejected = [];
        for (var i = 0; i < fileList.length; i++) {
            if (acceptsFile(input, fileList[i])) {
                accepted.push(fileList[i]);
            } else {
                rejected.push(fileList[i].name);
            }
        }
        return {accepted: accepted, rejected: rejected};
    }

    document.addEventListener('change', function (event) {
        var target = event.target;
        if (!target || !target.classList || !target.classList.contains('sp-file__input')) {
            return;
        }
        if (isDrop(target)) {
            var rejected = target.spFileRejected || [];
            target.spFileRejected = null;
            if (!target.spFileSync && target.files && createTransfer()) {
                var parts = splitFiles(target, target.files);
                var previous = target.spFileList || [];
                rejected = parts.rejected;
                if (target.multiple) {
                    setFiles(target, mergeFiles(previous, parts.accepted));
                } else if (rejected.length) {
                    setFiles(target, parts.accepted.length ? parts.accepted : previous);
                }
            }
            updateFile(target);
            setError(target, rejected);
            return;
        }
        updateFile(target);
    });

    document.addEventListener('cancel', function (event) {
        var target = event.target;
        if (target && target.classList && target.classList.contains('sp-file__input') && isDrop(target)) {
            var previous = target.spFileList || [];
            if (previous.length && target.files && !target.files.length && setFiles(target, previous)) {
                updateFile(target);
            }
        }
    }, true);

    document.addEventListener('click', function (event) {
        var button = event.target;
        if (!button || !button.classList || !button.classList.contains('sp-file__remove')) {
            return;
        }
        var root = fileRoot(button);
        var input = root && root.querySelector('.sp-file__input');
        if (!input || !input.files) {
            return;
        }
        var index = parseInt(button.getAttribute('data-index'), 10);
        var rest = [];
        for (var i = 0; i < input.files.length; i++) {
            if (i !== index) {
                rest.push(input.files[i]);
            }
        }
        if (!setFiles(input, rest)) {
            return;
        }
        fireChange(input);
        var buttons = root.querySelectorAll('.sp-file__remove');
        var next = buttons[Math.min(index, buttons.length - 1)];
        (next || input).focus();
    });

    document.addEventListener('reset', function (event) {
        var form = event.target;
        setTimeout(function () {
            updateAll(form);
            var inputs = form.querySelectorAll('.sp-file--drop .sp-file__input');
            for (var i = 0; i < inputs.length; i++) {
                setError(inputs[i], null);
            }
        }, 0);
    }, true);

    function dropInput(event) {
        var root = fileRoot(event.target);
        if (!root || !root.classList.contains('sp-file--drop')) {
            return null;
        }
        var input = root.querySelector('.sp-file__input');
        return input && !input.disabled ? input : null;
    }

    function highlightDrop(event) {
        var input = dropInput(event);
        if (input) {
            event.preventDefault();
            if (event.dataTransfer) {
                event.dataTransfer.dropEffect = 'copy';
            }
            input.parentNode.classList.add('sp-file--drag');
        }
    }

    document.addEventListener('dragenter', highlightDrop);
    document.addEventListener('dragover', highlightDrop);

    document.addEventListener('dragleave', function (event) {
        var input = dropInput(event);
        var next = event.relatedTarget;
        if (input && !(next && next.nodeType && input.parentNode.contains(next))) {
            input.parentNode.classList.remove('sp-file--drag');
        }
    });

    document.addEventListener('drop', function (event) {
        var input = dropInput(event);
        if (!input) {
            return;
        }
        input.parentNode.classList.remove('sp-file--drag');
        var dropped = event.dataTransfer && event.dataTransfer.files;
        if (!dropped || !dropped.length) {
            return;
        }
        event.preventDefault();
        if (!createTransfer()) {
            return;
        }
        var parts = splitFiles(input, dropped);
        if (!parts.accepted.length) {
            setError(input, parts.rejected);
            return;
        }
        setFiles(input, input.multiple ? mergeFiles(toArray(input.files), parts.accepted) : parts.accepted.slice(0, 1));
        input.spFileRejected = parts.rejected;
        fireChange(input);
    }, true);

    window.addEventListener('pageshow', function () {
        updateAll(document);
    });

    updateAll(document);
})();
