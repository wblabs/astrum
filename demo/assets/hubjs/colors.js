(function () {
    var STORAGE_KEY = 'astrum-colors-page';
    var root = document.documentElement;

    var COLOR_GROUPS = [
        {
            id: 'theme',
            title: 'Theme colors',
            tokens: [
                { name: '--color-primary' },
                { name: '--color-primary-light' },
                { name: '--color-primary-dark' },
                { name: '--color-secondary' },
                { name: '--color-secondary-light' },
                { name: '--color-secondary-dark' },
                { name: '--color-accent' },
                { name: '--color-accent-light' },
                { name: '--color-accent-dark' },
                { name: '--color-dark' },
                { name: '--color-white' },
                { name: '--color-bg' }
            ]
        },
        {
            id: 'content',
            title: 'Content',
            tokens: [
                { name: '--color-text', alias: '--color-dark' },
                { name: '--color-text-grey' },
                { name: '--color-text-light-grey' },
                { name: '--color-text-accent', alias: '--color-accent' },
                { name: '--color-text-heading', alias: '--color-primary-dark' },
                { name: '--color-link', alias: '--color-primary' },
                { name: '--color-link-hover', alias: '--color-text' },
                { name: '--color-link-active', alias: '--color-text' },
                { name: '--color-icon-grey', alias: '--color-text-grey' },
                { name: '--color-icon-active', alias: '--color-text' }
            ]
        },
        {
            id: 'support',
            title: 'Support colors',
            tokens: [
                { name: '--color-orange' },
                { name: '--color-red' },
                { name: '--color-green' },
                { name: '--color-blue' },
                { name: '--color-purple' }
            ]
        },
        {
            id: 'ui',
            title: 'UI Colors',
            tokens: [
                { name: '--ui-bg-100' },
                { name: '--ui-bg-200' },
                { name: '--ui-bg-300' },
                { name: '--ui-input-bg' },
                { name: '--ui-input-bg-active' },
                { name: '--ui-input-bg-disabled' },
                { name: '--ui-color-primary' },
                { name: '--ui-color-primary-active', alias: '--ui-color-primary' },
                { name: '--ui-color-primary-hover' },
                { name: '--ui-color-text', alias: '--color-dark' },
                { name: '--ui-color-text-hover', alias: '--ui-color-primary-hover' },
                { name: '--ui-color-text-active', alias: '--ui-color-primary' },
                { name: '--ui-color-text-disabled' },
                { name: '--ui-color-text-grey' },
                { name: '--ui-color-text-light-grey' },
                { name: '--ui-color-placeholder', alias: '--color-text-grey' },
                { name: '--ui-color-border' },
                { name: '--ui-color-border-active' },
                { name: '--ui-color-border-hover' }
            ]
        },
        {
            id: 'buttons',
            title: 'Buttons',
            tokens: [
                { name: '--color-btn', alias: '--ui-color-primary' },
                { name: '--color-btn-hover', alias: '--ui-color-primary-hover' },
                { name: '--color-btn-text', alias: '--color-white' },
                { name: '--color-btn-text-hover', alias: '--color-white' },
                { name: '--color-btn-sec' },
                { name: '--color-btn-sec-hover' },
                { name: '--color-btn-sec-text', alias: '--color-primary' },
                { name: '--color-btn-sec-text-hover', alias: '--color-primary' }
            ]
        },
        {
            id: 'sp5',
            title: 'SP5 DEV',
            tokens: [
                { name: '--sp5-1' },
                { name: '--sp5-2' }
            ]
        }
    ];

    var originals = {};
    var pageOverrides = {};

    function allTokens() {
        var list = [];
        COLOR_GROUPS.forEach(function (group) {
            group.tokens.forEach(function (token) {
                list.push(token);
            });
        });
        return list;
    }

    function readToken(name) {
        return getComputedStyle(root).getPropertyValue(name).trim();
    }

    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(function (channel) {
            var clamped = Math.max(0, Math.min(255, Math.round(channel)));
            return ('0' + clamped.toString(16)).slice(-2);
        }).join('');
    }

    function toHex(value) {
        var v = String(value || '').trim();
        if (!v) {
            return '#000000';
        }
        if (v.charAt(0) === '#') {
            if (v.length === 4) {
                return ('#' + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3)).toLowerCase();
            }
            return v.slice(0, 7).toLowerCase();
        }
        var rgb = v.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (rgb) {
            return rgbToHex(Number(rgb[1]), Number(rgb[2]), Number(rgb[3]));
        }
        var probe = document.createElement('span');
        probe.style.color = v;
        document.body.appendChild(probe);
        var computed = getComputedStyle(probe).color;
        document.body.removeChild(probe);
        if (computed && computed !== v) {
            return toHex(computed);
        }
        return '#000000';
    }

    function parseHexInput(value) {
        var v = String(value || '').trim();
        if (!v) {
            return null;
        }
        if (v.charAt(0) !== '#') {
            v = '#' + v;
        }
        if (/^#[0-9a-fA-F]{3}$/.test(v) || /^#[0-9a-fA-F]{6}$/.test(v)) {
            return toHex(v);
        }
        return null;
    }

    function currentHex(name) {
        return toHex(readToken(name));
    }

    function saveOverrides() {
        try {
            if (Object.keys(pageOverrides).length) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(pageOverrides));
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
        } catch (err) {
            /* private mode / blocked storage */
        }
    }

    function loadOverrides() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return null;
            }
            var parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch (err) {
            return null;
        }
    }

    function clearOverrides() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
            /* ignore */
        }
    }

    function copyText(text, button) {
        function markCopied() {
            if (!button) {
                return;
            }
            var previous = button.title;
            button.title = 'Copied';
            window.setTimeout(function () {
                button.title = previous;
            }, 1200);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(markCopied).catch(function () {
                fallbackCopy(text);
                markCopied();
            });
            return;
        }
        fallbackCopy(text);
        markCopied();
    }

    function fallbackCopy(text) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        try {
            document.execCommand('copy');
        } catch (err) {
            /* ignore */
        }
        document.body.removeChild(area);
    }

    function buildCss() {
        var lines = [':root {'];
        COLOR_GROUPS.forEach(function (group) {
            lines.push('    /* ' + group.title + ' */');
            group.tokens.forEach(function (token) {
                lines.push('    ' + token.name + ': ' + currentHex(token.name) + ';');
            });
            lines.push('');
        });
        if (lines[lines.length - 1] === '') {
            lines.pop();
        }
        lines.push('}');
        return lines.join('\n');
    }

    function tokenRow(name) {
        return document.querySelector('.hub-color-token[data-variable="' + name + '"]');
    }

    function syncTokenUi(name) {
        var row = tokenRow(name);
        if (!row) {
            return;
        }
        var hex = currentHex(name);
        var swatch = row.querySelector('.hub-color-token__swatch');
        var picker = row.querySelector('.hub-color-token__picker');
        var hexField = row.querySelector('.hub-color-token__hex');
        if (swatch) {
            swatch.style.backgroundColor = hex;
        }
        if (picker) {
            picker.value = hex;
        }
        if (hexField && document.activeElement !== hexField) {
            hexField.value = hex;
        }
        row.classList.toggle('is-dirty', hex !== originals[name]);
    }

    function syncAllUi() {
        allTokens().forEach(function (token) {
            syncTokenUi(token.name);
        });
    }

    function syncHubber() {
        if (typeof window.hub_syncUi === 'function') {
            window.hub_syncUi();
        }
    }

    var HUBBER_TOKENS = [
        '--color-primary',
        '--color-primary-light',
        '--color-primary-dark',
        '--color-secondary',
        '--color-secondary-light',
        '--color-secondary-dark',
        '--color-accent',
        '--color-accent-light',
        '--color-accent-dark',
        '--color-text',
        '--ui-color-text',
        '--ui-color-primary',
        '--ui-color-primary-hover',
        '--ui-color-primary-active',
        '--ui-color-border-active',
        '--ui-input-bg-active',
        '--color-btn-sec',
        '--color-btn-sec-hover'
    ];

    function absorbExternalTheme() {
        HUBBER_TOKENS.forEach(function (name) {
            if (!originals.hasOwnProperty(name)) {
                return;
            }
            var hex = currentHex(name);
            if (hex !== originals[name]) {
                pageOverrides[name] = hex;
            } else {
                delete pageOverrides[name];
            }
        });
        saveOverrides();
        syncAllUi();
        syncHubber();
    }

    function applyToken(name, hex) {
        root.style.setProperty(name, hex);
        pageOverrides[name] = hex;
        syncAllUi();
        saveOverrides();
        syncHubber();
    }

    function resetToken(name) {
        delete pageOverrides[name];
        root.style.removeProperty(name);
        if (currentHex(name) !== originals[name]) {
            root.style.setProperty(name, originals[name]);
        }
        syncAllUi();
        saveOverrides();
        syncHubber();
    }

    function resetAll() {
        allTokens().forEach(function (token) {
            root.style.removeProperty(token.name);
        });
        pageOverrides = {};
        clearOverrides();
        if (typeof window.hub_SetOriginalColors === 'function') {
            window.hub_SetOriginalColors();
        }
        allTokens().forEach(function (token) {
            originals[token.name] = currentHex(token.name);
        });
        syncAllUi();
        syncHubber();
    }

    function renderGroups(container) {
        COLOR_GROUPS.forEach(function (group) {
            var details = document.createElement('details');
            details.className = 'sp-details hub-color-group';
            details.open = true;
            details.setAttribute('data-group', group.id);

            var summary = document.createElement('summary');
            summary.className = 'sp-summary hub-color-group__summary';
            summary.innerHTML = '<span class="hub-color-group__title">' + group.title + '</span>' +
                '<span class="hub-color-group__count">' + group.tokens.length + '</span>';

            var body = document.createElement('div');
            body.className = 'hub-color-group__body';

            group.tokens.forEach(function (token) {
                var row = document.createElement('div');
                row.className = 'hub-color-token';
                row.setAttribute('data-variable', token.name);

                var pickerId = 'picker-' + token.name.replace(/[^a-z0-9-]/gi, '');
                var aliasHtml = token.alias
                    ? '<span class="hub-color-token__alias">alias of ' + token.alias + '</span>'
                    : '';

                row.innerHTML =
                    '<label class="hub-color-token__swatch-hit" for="' + pickerId + '" title="Pick color">' +
                        '<span class="hub-color-token__swatch"></span>' +
                        '<input type="color" class="hub-color-token__picker" id="' + pickerId + '" value="#000000">' +
                    '</label>' +
                    '<div class="hub-color-token__meta">' +
                        '<button type="button" class="hub-color-token__name" title="Copy variable">' + token.name + '</button>' +
                        aliasHtml +
                    '</div>' +
                    '<input type="text" class="hub-color-token__hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="' + token.name + ' hex">' +
                    '<button type="button" class="btn btn--micro btn--ui hub-color-token__reset" title="Reset token" aria-label="Reset ' + token.name + '">' +
                        '<svg aria-hidden="true" focusable="false"><use href="../img/sp5sprite.svg#refresh-cw"></use></svg>' +
                    '</button>';

                body.appendChild(row);
            });

            details.appendChild(summary);
            details.appendChild(body);
            container.appendChild(details);
        });
    }

    function bindUi() {
        document.querySelectorAll('.hub-color-token').forEach(function (row) {
            var name = row.getAttribute('data-variable');
            var picker = row.querySelector('.hub-color-token__picker');
            var hexField = row.querySelector('.hub-color-token__hex');
            var nameBtn = row.querySelector('.hub-color-token__name');
            var resetBtn = row.querySelector('.hub-color-token__reset');

            picker.addEventListener('input', function () {
                applyToken(name, toHex(picker.value));
            });

            hexField.addEventListener('input', function () {
                var parsed = parseHexInput(hexField.value);
                if (!parsed) {
                    return;
                }
                applyToken(name, parsed);
            });
            hexField.addEventListener('blur', function () {
                hexField.value = currentHex(name);
            });
            hexField.addEventListener('keydown', function (event) {
                if (event.key === 'Enter') {
                    hexField.blur();
                }
            });

            nameBtn.addEventListener('click', function () {
                copyText(name, nameBtn);
            });

            resetBtn.addEventListener('click', function () {
                resetToken(name);
            });
        });

        var resetAllBtn = document.getElementById('resetColorsBtn');
        if (resetAllBtn) {
            resetAllBtn.addEventListener('click', resetAll);
        }

        var copyCssBtn = document.getElementById('copyColorsBtn');
        if (copyCssBtn) {
            copyCssBtn.addEventListener('click', function () {
                copyText(buildCss(), copyCssBtn);
            });
        }

        var collapseBtn = document.getElementById('collapseColorsBtn');
        if (collapseBtn) {
            collapseBtn.addEventListener('click', function () {
                var groups = document.querySelectorAll('.hub-color-group');
                var shouldOpen = Array.prototype.every.call(groups, function (group) {
                    return !group.open;
                });
                groups.forEach(function (group) {
                    group.open = shouldOpen;
                });
                collapseBtn.textContent = shouldOpen ? 'Collapse all' : 'Expand all';
            });
        }
    }

    function initColorsPage() {
        var container = document.getElementById('hub-colors-groups');
        if (!container) {
            return;
        }

        renderGroups(container);

        allTokens().forEach(function (token) {
            originals[token.name] = currentHex(token.name);
        });

        var saved = loadOverrides();
        if (saved) {
            Object.keys(saved).forEach(function (name) {
                if (originals.hasOwnProperty(name) && saved[name]) {
                    pageOverrides[name] = saved[name];
                    root.style.setProperty(name, saved[name]);
                }
            });
        }

        bindUi();
        syncAllUi();
        syncHubber();
        document.addEventListener('astrum:themechange', absorbExternalTheme);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initColorsPage);
    } else {
        initColorsPage();
    }
})();
