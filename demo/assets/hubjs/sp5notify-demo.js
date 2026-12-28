(function () {
    var SPRITE = '../img/sp5notify.svg';
    var TOAST_MS = 3600;
    var toastOffset = 64;
    var toastGap = 8;
    var statusEl = document.getElementById('notify-stand-status');
    var windowWrap = document.getElementById('notify-window');
    var windowTitle = document.getElementById('notify-window-title');
    var windowText = document.getElementById('notify-window-text');
    var windowIcon = document.getElementById('notify-window-icon');
    var windowOkLabel = document.getElementById('notify-window-ok-label');
    var windowCancelLabel = document.getElementById('notify-window-cancel-label');
    var docsExample = document.getElementById('notify-docs-example');
    var docsNote = document.getElementById('notify-docs-note');
    var docsCode = document.getElementById('notify-docs-code');
    var toasts = [];

    var toastPresets = {
        info: {
            modifier: 'sp5ntf--info',
            icon: 'info',
            title: 'Draft saved',
            text: 'Changes were stored locally',
            note: 'Modifier sp5ntf--info marks an info toast. The page inserts this markup and removes it later.'
        },
        warning: {
            modifier: 'sp5ntf--warning',
            icon: 'warning',
            title: 'Check the fields',
            text: 'Some required data is missing',
            note: 'Modifier sp5ntf--warning marks a warning toast. Title and text are plain page content.'
        },
        red: {
            modifier: 'sp5ntf--red',
            icon: 'x',
            title: 'Could not add item',
            text: 'Space Juice is unavailable',
            note: 'Modifier sp5ntf--red is reserved for an error toast. The class is part of the library API.'
        },
        green: {
            modifier: 'sp5ntf--green',
            icon: 'check',
            title: 'Added to cart',
            text: 'Space Juice',
            note: 'Modifier sp5ntf--green is reserved for a success toast. Use sprite id check for the icon.'
        }
    };

    var windowPresets = {
        info: {
            icon: 'info',
            title: 'Order already exists',
            text: 'This order already exists. You can copy it and edit the copy.',
            okLabel: 'Copy',
            cancelLabel: 'Cancel'
        },
        warning: {
            icon: 'warning',
            title: 'Delete this order?',
            text: 'This action cannot be undone. Check the order number before deleting.',
            okLabel: 'OK',
            cancelLabel: 'Cancel'
        }
    };

    function setStatus(text) {
        if (statusEl) {
            statusEl.textContent = text;
        }
    }

    function setDocs(label, note, code) {
        if (docsExample) {
            docsExample.textContent = label;
        }
        if (docsNote) {
            docsNote.textContent = note;
        }
        if (docsCode) {
            docsCode.textContent = code;
        }
    }

    function setActive(selector, attr, value) {
        document.querySelectorAll(selector).forEach(function (button) {
            button.classList.toggle('is-active', button.getAttribute(attr) === value);
        });
    }

    function toastMarkup(preset) {
        return [
            '<link href="css/sp5notify.css" rel="stylesheet">',
            '',
            '<div class="sp5ntf ' + preset.modifier + '">',
            '  <div class="sp5nft__icon">',
            '    <svg><use href="img/sp5notify.svg#' + preset.icon + '"></use></svg>',
            '  </div>',
            '  <div class="sp5ntf-body">',
            '    <div class="sp5ntf__title">' + preset.title + '</div>',
            '    <div class="sp5ntf__text">' + preset.text + '</div>',
            '  </div>',
            '</div>'
        ].join('\n');
    }

    function windowMarkup(preset) {
        return [
            '<link href="css/sp5notify.css" rel="stylesheet">',
            '',
            '<div class="sp5ntf-win-wrapper">',
            '  <div class="sp5ntf-win">',
            '    <div class="sp5ntf-win__header">',
            '      <div class="sp5ntf-win__title">' + preset.title + '</div>',
            '      <a href="#" class="sp5ntf-win__close-btn" title="Close">',
            '        <svg><use href="img/sp5notify.svg#x"></use></svg>',
            '      </a>',
            '    </div>',
            '    <div class="sp5ntf-win__body">',
            '      <div class="sp5ntf-win__img">',
            '        <svg><use href="img/sp5notify.svg#' + preset.icon + '"></use></svg>',
            '      </div>',
            '      <div class="sp5ntf-win__text">' + preset.text + '</div>',
            '    </div>',
            '    <div class="sp5ntf-win__footer">',
            '      <a href="#" class="sp5ntf-btn">',
            '        <svg><use href="img/sp5notify.svg#check"></use></svg>',
            '        ' + preset.okLabel,
            '      </a>',
            '      <a href="#" class="sp5ntf-btn">' + preset.cancelLabel + '</a>',
            '    </div>',
            '  </div>',
            '</div>'
        ].join('\n');
    }

    function restackToasts() {
        var top = toastOffset;
        toasts.forEach(function (toast) {
            toast.style.top = top + 'px';
            top += toast.offsetHeight + toastGap;
        });
    }

    function removeToast(toast) {
        var index = toasts.indexOf(toast);
        if (index !== -1) {
            toasts.splice(index, 1);
        }
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
        restackToasts();
    }

    function showToast(kind) {
        var preset = toastPresets[kind] || toastPresets.info;
        var toast = document.createElement('div');
        toast.className = 'sp5ntf ' + preset.modifier;
        toast.innerHTML =
            '<div class="sp5nft__icon">' +
                '<svg><use href="' + SPRITE + '#' + preset.icon + '"></use></svg>' +
            '</div>' +
            '<div class="sp5ntf-body">' +
                '<div class="sp5ntf__title"></div>' +
                '<div class="sp5ntf__text"></div>' +
            '</div>';
        toast.querySelector('.sp5ntf__title').textContent = preset.title;
        toast.querySelector('.sp5ntf__text').textContent = preset.text;
        toast.addEventListener('click', function () {
            removeToast(toast);
        });
        document.body.appendChild(toast);
        toasts.push(toast);
        restackToasts();
        window.setTimeout(function () {
            removeToast(toast);
        }, TOAST_MS);
        setStatus('Toast: ' + preset.modifier);
        setDocs(kind.charAt(0).toUpperCase() + kind.slice(1) + ' toast', preset.note, toastMarkup(preset));
        setActive('[data-notify-toast]', 'data-notify-toast', kind);
        setActive('[data-notify-window]', 'data-notify-window', '');
        setActive('[data-notify-icon]', 'data-notify-icon', '');
    }

    function showWindow(kind) {
        var preset = windowPresets[kind] || windowPresets.info;
        windowTitle.textContent = preset.title;
        windowText.textContent = preset.text;
        windowIcon.setAttribute('href', SPRITE + '#' + preset.icon);
        if (windowOkLabel) {
            windowOkLabel.textContent = preset.okLabel;
        }
        if (windowCancelLabel) {
            windowCancelLabel.textContent = preset.cancelLabel;
        }
        windowWrap.hidden = false;
        setStatus('Window: ' + preset.title);
        setDocs(
            kind.charAt(0).toUpperCase() + kind.slice(1) + ' window',
            'A window uses sp5ntf-win-wrapper and sp5ntf-win. Show or hide the wrapper from the page script.',
            windowMarkup(preset)
        );
        setActive('[data-notify-window]', 'data-notify-window', kind);
        setActive('[data-notify-toast]', 'data-notify-toast', '');
        setActive('[data-notify-icon]', 'data-notify-icon', '');
    }

    function showIcon(id) {
        setStatus('Sprite: ' + id);
        setDocs(
            'Sprite ' + id,
            'Icons come from img/sp5notify.svg. Use the symbol id in a use href.',
            '<svg>\n  <use href="img/sp5notify.svg#' + id + '"></use>\n</svg>'
        );
        setActive('[data-notify-icon]', 'data-notify-icon', id);
        setActive('[data-notify-toast]', 'data-notify-toast', '');
        setActive('[data-notify-window]', 'data-notify-window', '');
    }

    function closeWindow(reason) {
        windowWrap.hidden = true;
        setStatus(reason);
    }

    document.querySelectorAll('[data-notify-toast]').forEach(function (button) {
        button.addEventListener('click', function () {
            showToast(button.getAttribute('data-notify-toast'));
        });
    });

    document.querySelectorAll('[data-notify-window]').forEach(function (button) {
        button.addEventListener('click', function () {
            showWindow(button.getAttribute('data-notify-window'));
        });
    });

    document.querySelectorAll('[data-notify-icon]').forEach(function (button) {
        button.addEventListener('click', function () {
            showIcon(button.getAttribute('data-notify-icon'));
        });
    });

    document.getElementById('notify-window-close').addEventListener('click', function (event) {
        event.preventDefault();
        closeWindow('Window closed');
    });
    document.getElementById('notify-window-cancel').addEventListener('click', function (event) {
        event.preventDefault();
        closeWindow('Window cancelled');
    });
    document.getElementById('notify-window-ok').addEventListener('click', function (event) {
        event.preventDefault();
        closeWindow('Window confirmed');
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !windowWrap.hidden) {
            closeWindow('Window closed');
        }
    });

    var bgButtons = document.querySelectorAll('[data-notify-bg]');
    var bgPrefix = 'body--notify-bg-';

    function setBackground(name, silent) {
        var nextClass = bgPrefix + name;
        document.body.className = document.body.className
            .split(/\s+/)
            .filter(function (cls) {
                return cls && cls.indexOf(bgPrefix) !== 0;
            })
            .concat(nextClass)
            .join(' ');
        bgButtons.forEach(function (button) {
            button.classList.toggle('is-active', button.getAttribute('data-notify-bg') === name);
        });
        try {
            localStorage.setItem('astrum-notify-demo-bg', name);
        } catch (err) {
            /* private mode / blocked storage */
        }
        if (!silent) {
            setStatus('Background: ' + name);
        }
    }

    bgButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            setBackground(button.getAttribute('data-notify-bg'));
        });
    });

    try {
        var savedBg = localStorage.getItem('astrum-notify-demo-bg');
        if (savedBg && document.querySelector('[data-notify-bg="' + savedBg + '"]')) {
            setBackground(savedBg, true);
        }
    } catch (err) {
        /* private mode / blocked storage */
    }
})();
