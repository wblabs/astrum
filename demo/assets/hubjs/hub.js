(function () {
    var STORAGE_KEY = 'astrum-hubber-theme';
    var root = document.documentElement;
    var TOKEN_NAMES = [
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
        '--color-btn-sec-hover',
        '--ui-shadow-focus'
    ];

    function readToken(name) {
        return getComputedStyle(root).getPropertyValue(name).trim();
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

    function hexToRgb(hex) {
        var normalized = toHex(hex);
        return {
            r: parseInt(normalized.slice(1, 3), 16),
            g: parseInt(normalized.slice(3, 5), 16),
            b: parseInt(normalized.slice(5, 7), 16)
        };
    }

    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(function (channel) {
            var clamped = Math.max(0, Math.min(255, Math.round(channel)));
            return ('0' + clamped.toString(16)).slice(-2);
        }).join('');
    }

    function mix(hex, other, amount) {
        var from = hexToRgb(hex);
        var to = hexToRgb(other);
        return rgbToHex(
            from.r + (to.r - from.r) * amount,
            from.g + (to.g - from.g) * amount,
            from.b + (to.b - from.b) * amount
        );
    }

    function currentPrimary() {
        return toHex(readToken('--color-primary'));
    }

    function currentSecondary() {
        return toHex(readToken('--color-secondary'));
    }

    function currentAccent() {
        return toHex(readToken('--color-accent'));
    }

    function currentText() {
        return toHex(readToken('--color-text'));
    }

    function currentUi() {
        return toHex(readToken('--ui-color-primary'));
    }

    function currentTheme() {
        return {
            primary: currentPrimary(),
            secondary: currentSecondary(),
            accent: currentAccent(),
            text: currentText(),
            ui: currentUi()
        };
    }

    function setToken(name, value) {
        root.style.setProperty(name, value);
    }

    function normalizeTheme(theme) {
        var current = currentTheme();
        var source = theme || {};
        return {
            primary: toHex(source.primary || current.primary),
            secondary: toHex(source.secondary || current.secondary),
            accent: toHex(source.accent || current.accent),
            text: toHex(source.text || current.text),
            ui: toHex(source.ui || current.ui)
        };
    }

    function deriveTheme(theme) {
        var next = normalizeTheme(theme);
        var p = next.primary;
        var s = next.secondary;
        var a = next.accent;
        var ui = next.ui;
        return {
            primary: p,
            secondary: s,
            accent: a,
            text: next.text,
            ui: ui,
            primaryLight: mix(p, '#ffffff', 0.18),
            primaryDark: mix(p, '#000000', 0.16),
            secondaryLight: mix(s, '#ffffff', 0.18),
            secondaryDark: mix(s, '#000000', 0.16),
            accentLight: mix(a, '#ffffff', 0.18),
            accentDark: mix(a, '#000000', 0.16),
            uiHover: mix(ui, '#ffffff', 0.12),
            primarySoft: mix(p, '#ffffff', 0.86),
            primarySoftHover: mix(p, '#ffffff', 0.90),
            uiFocus: mix(ui, '#ffffff', 0.55)
        };
    }

    function buildThemeCss(theme) {
        var tokens = deriveTheme(theme);
        return [
            ':root {',
            '    --color-primary: ' + tokens.primary + ';',
            '    --color-primary-light: ' + tokens.primaryLight + ';',
            '    --color-primary-dark: ' + tokens.primaryDark + ';',
            '    --color-secondary: ' + tokens.secondary + ';',
            '    --color-secondary-light: ' + tokens.secondaryLight + ';',
            '    --color-secondary-dark: ' + tokens.secondaryDark + ';',
            '    --color-accent: ' + tokens.accent + ';',
            '    --color-accent-light: ' + tokens.accentLight + ';',
            '    --color-accent-dark: ' + tokens.accentDark + ';',
            '    --color-text: ' + tokens.text + ';',
            '    --ui-color-text: ' + tokens.text + ';',
            '    --ui-color-primary: ' + tokens.ui + ';',
            '    --ui-color-primary-hover: ' + tokens.uiHover + ';',
            '    --ui-color-primary-active: ' + tokens.ui + ';',
            '    --ui-color-border-active: ' + tokens.ui + ';',
            '    --ui-input-bg-active: ' + tokens.primarySoft + ';',
            '    --color-btn-sec: ' + tokens.primarySoft + ';',
            '    --color-btn-sec-hover: ' + tokens.primarySoftHover + ';',
            '    --ui-shadow-focus: 0 5px 10px rgba(0, 0, 0, 0.1), 0 0 0 2px ' + tokens.uiFocus + ';',
            '}'
        ].join('\n');
    }

    function originTheme() {
        return {
            primary: toHex(originals['--color-primary']),
            secondary: toHex(originals['--color-secondary']),
            accent: toHex(originals['--color-accent']),
            text: toHex(originals['--color-text']),
            ui: toHex(originals['--ui-color-primary'])
        };
    }

    var originals = {};
    TOKEN_NAMES.forEach(function (name) {
        originals[name] = readToken(name);
    });

    function syncPicker(pickerId, hexId, value) {
        var picker = document.getElementById(pickerId);
        var hex = document.getElementById(hexId);
        if (picker) {
            picker.value = value;
        }
        if (hex && document.activeElement !== hex) {
            hex.value = value;
        }
    }

    function bindHexField(hexId, key) {
        var hex = document.getElementById(hexId);
        if (!hex) {
            return;
        }
        hex.addEventListener('input', function () {
            var parsed = parseHexInput(hex.value);
            if (!parsed) {
                return;
            }
            var theme = currentTheme();
            theme[key] = parsed;
            applyTheme(theme);
        });
        hex.addEventListener('blur', function () {
            hex.value = currentTheme()[key];
        });
        hex.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                hex.blur();
            }
        });
        hex.addEventListener('click', function (event) {
            event.stopPropagation();
        });
    }

    function syncHubberUi() {
        var theme = currentTheme();

        syncPicker('hub-picker-p', 'hub-hex-p', theme.primary);
        syncPicker('hub-picker-s', 'hub-hex-s', theme.secondary);
        syncPicker('hub-picker-a', 'hub-hex-a', theme.accent);
        syncPicker('hub-picker-t', 'hub-hex-t', theme.text);
        syncPicker('hub-picker-ui', 'hub-hex-ui', theme.ui);
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeTheme(theme)));
        } catch (err) {
            /* private mode / blocked storage */
        }
    }

    function loadTheme() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return null;
            }
            var parsed = JSON.parse(raw);
            if (!parsed || !parsed.primary || !parsed.secondary) {
                return null;
            }
            return normalizeTheme(parsed);
        } catch (err) {
            return null;
        }
    }

    function clearSavedTheme() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
            /* private mode / blocked storage */
        }
    }

    function applyTheme(theme, persist) {
        var tokens = deriveTheme(theme);

        setToken('--color-primary', tokens.primary);
        setToken('--color-primary-light', tokens.primaryLight);
        setToken('--color-primary-dark', tokens.primaryDark);
        setToken('--color-secondary', tokens.secondary);
        setToken('--color-secondary-light', tokens.secondaryLight);
        setToken('--color-secondary-dark', tokens.secondaryDark);
        setToken('--color-accent', tokens.accent);
        setToken('--color-accent-light', tokens.accentLight);
        setToken('--color-accent-dark', tokens.accentDark);
        setToken('--color-text', tokens.text);
        setToken('--ui-color-text', tokens.text);
        setToken('--ui-color-primary', tokens.ui);
        setToken('--ui-color-primary-hover', tokens.uiHover);
        setToken('--ui-color-primary-active', tokens.ui);
        setToken('--ui-color-border-active', tokens.ui);
        setToken('--ui-input-bg-active', tokens.primarySoft);
        setToken('--color-btn-sec', tokens.primarySoft);
        setToken('--color-btn-sec-hover', tokens.primarySoftHover);
        setToken('--ui-shadow-focus', '0 5px 10px rgba(0, 0, 0, 0.1), 0 0 0 2px ' + tokens.uiFocus);

        syncHubberUi();
        if (persist !== false) {
            saveTheme(tokens);
        }
        notifyThemeChange();
    }

    function notifyThemeChange() {
        document.dispatchEvent(new CustomEvent('astrum:themechange'));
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

    function hub_setCustomColor(name, value) {
        var theme = currentTheme();
        if (name === '--color-primary') {
            theme.primary = value;
            applyTheme(theme);
            return;
        }
        if (name === '--color-secondary') {
            theme.secondary = value;
            applyTheme(theme);
            return;
        }
        if (name === '--color-accent') {
            theme.accent = value;
            applyTheme(theme);
            return;
        }
        if (name === '--color-text') {
            theme.text = value;
            applyTheme(theme);
            return;
        }
        if (name === '--ui-color-primary') {
            theme.ui = value;
            applyTheme(theme);
            return;
        }
        setToken(name, value);
        syncHubberUi();
        notifyThemeChange();
    }

    function hub_setTheme(primary, secondary, accent, text, ui) {
        var theme = currentTheme();
        theme.primary = primary;
        theme.secondary = secondary;
        if (accent) {
            theme.accent = accent;
        }
        if (text) {
            theme.text = text;
        }
        if (ui) {
            theme.ui = ui;
        }
        applyTheme(theme);
    }

    function hub_SetOriginalColors() {
        TOKEN_NAMES.forEach(function (name) {
            root.style.removeProperty(name);
        });
        clearSavedTheme();
        syncHubberUi();
        notifyThemeChange();
    }

    function hub_copyTheme() {
        copyText(buildThemeCss(currentTheme()), document.getElementById('hub-copy-btn'));
    }

    function hub_OriginColors() {
        copyText(buildThemeCss(originTheme()), document.getElementById('hub-origin-btn'));
    }

    function hubPopover() {
        var popover = document.getElementById('hub-popover');
        if (!popover) {
            return;
        }
        popover.classList.toggle('hub-popover--active');
    }

    function setHubberOpen(hubber, face, isOpen) {
        hubber.classList.toggle('hubber--open', isOpen);
        if (face) {
            face.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }
        if (isOpen) {
            var mood = hubber.querySelector('.hubber__mood');
            if (mood) {
                mood.style.transform = 'translate(-5.50px, -4.00px)';
            }
        }
    }

    function initHubberMood(hubber) {
        var mood = hubber.querySelector('.hubber__mood');
        if (!mood) {
            return;
        }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        var phase = 'idle';
        var nextGlanceAt = 0;
        var glanceFrom = {x: 0, y: 0};
        var glanceTo = {x: 0, y: 0};
        var glanceStartedAt = 0;
        var glanceDuration = 120;
        var holdUntil = 0;
        var returnStartedAt = 0;
        var returnDuration = 280;

        function randomUnit() {
            if (window.crypto && window.crypto.getRandomValues) {
                var buffer = new Uint32Array(1);
                window.crypto.getRandomValues(buffer);
                return buffer[0] / 4294967296;
            }
            return Math.random();
        }

        function nextWait() {
            var wait = 3600 + Math.pow(randomUnit(), 1.45) * 11200;
            if (randomUnit() < 0.28) {
                wait += 2200 + randomUnit() * 5400;
            }
            return wait;
        }

        function easeInOut(t) {
            return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        }

        function idleX(now) {
            var cycle = 8000;
            var t = (now % cycle) / cycle;
            if (t < 0.72) {
                return -6 + 12 * easeInOut(t / 0.72);
            }
            return 6 - 12 * easeInOut((t - 0.72) / 0.28);
        }

        function isOpen() {
            return hubber.classList.contains('hubber--open');
        }

        function isResting() {
            return !isOpen() && !hubber.matches(':hover');
        }

        function setMood(x, y) {
            mood.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px)';
        }

        function lookAtPanel() {
            setMood(-5.5, -4);
        }

        function startGlance(now, currentX) {
            var dir = randomUnit() < 0.5 ? -1 : 1;
            phase = 'glance';
            glanceStartedAt = now;
            glanceDuration = 90 + randomUnit() * 70;
            glanceFrom = {x: currentX, y: 0};
            glanceTo = {
                x: dir * (4.4 + randomUnit() * 2.4),
                y: 3.1 + randomUnit() * 2.3
            };
        }

        function tick(now) {
            if (!nextGlanceAt) {
                nextGlanceAt = now + nextWait();
            }

            if (!isResting()) {
                phase = 'idle';
                nextGlanceAt = now + nextWait();
                if (isOpen()) {
                    lookAtPanel();
                } else {
                    setMood(0, 0);
                }
                window.requestAnimationFrame(tick);
                return;
            }

            if (phase === 'idle') {
                var x = idleX(now);
                setMood(x, 0);
                if (now >= nextGlanceAt) {
                    startGlance(now, x);
                }
            } else if (phase === 'glance') {
                var glanceProgress = Math.min(1, (now - glanceStartedAt) / glanceDuration);
                var glanceEase = 1 - Math.pow(1 - glanceProgress, 3);
                setMood(
                    glanceFrom.x + (glanceTo.x - glanceFrom.x) * glanceEase,
                    glanceFrom.y + (glanceTo.y - glanceFrom.y) * glanceEase
                );
                if (glanceProgress >= 1) {
                    phase = 'hold';
                    holdUntil = now + 340 + randomUnit() * 780;
                }
            } else if (phase === 'hold') {
                setMood(glanceTo.x, glanceTo.y);
                if (now >= holdUntil) {
                    phase = 'return';
                    returnStartedAt = now;
                    returnDuration = 240 + randomUnit() * 180;
                    glanceFrom = {x: glanceTo.x, y: glanceTo.y};
                }
            } else if (phase === 'return') {
                var returnProgress = Math.min(1, (now - returnStartedAt) / returnDuration);
                var returnEase = easeInOut(returnProgress);
                var targetX = idleX(now);
                setMood(
                    glanceFrom.x + (targetX - glanceFrom.x) * returnEase,
                    glanceFrom.y * (1 - returnEase)
                );
                if (returnProgress >= 1) {
                    phase = 'idle';
                    nextGlanceAt = now + nextWait();
                }
            }

            window.requestAnimationFrame(tick);
        }

        window.requestAnimationFrame(tick);
    }

    function applyStoredTheme() {
        var saved = loadTheme();
        if (saved) {
            applyTheme(saved, false);
            return true;
        }
        return false;
    }

    function initHubber() {
        var hubber = document.querySelector('.hubber');
        if (!hubber) {
            applyStoredTheme();
            return;
        }

        var face = hubber.querySelector('.hubber__face');
        var pickerP = document.getElementById('hub-picker-p');
        var pickerS = document.getElementById('hub-picker-s');
        var pickerA = document.getElementById('hub-picker-a');
        var pickerT = document.getElementById('hub-picker-t');
        var pickerUi = document.getElementById('hub-picker-ui');

        if (face) {
            face.setAttribute('role', 'button');
            face.setAttribute('tabindex', '0');
            face.setAttribute('aria-expanded', 'false');
            face.setAttribute('aria-label', 'Hubber theme helper');
            face.addEventListener('click', function (event) {
                event.stopPropagation();
                setHubberOpen(hubber, face, !hubber.classList.contains('hubber--open'));
            });
            face.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setHubberOpen(hubber, face, !hubber.classList.contains('hubber--open'));
                }
            });
        }

        if (pickerP) {
            pickerP.addEventListener('input', function () {
                var theme = currentTheme();
                theme.primary = pickerP.value;
                applyTheme(theme);
            });
        }
        if (pickerS) {
            pickerS.addEventListener('input', function () {
                var theme = currentTheme();
                theme.secondary = pickerS.value;
                applyTheme(theme);
            });
        }
        if (pickerA) {
            pickerA.addEventListener('input', function () {
                var theme = currentTheme();
                theme.accent = pickerA.value;
                applyTheme(theme);
            });
        }
        if (pickerT) {
            pickerT.addEventListener('input', function () {
                var theme = currentTheme();
                theme.text = pickerT.value;
                applyTheme(theme);
            });
        }
        if (pickerUi) {
            pickerUi.addEventListener('input', function () {
                var theme = currentTheme();
                theme.ui = pickerUi.value;
                applyTheme(theme);
            });
        }

        bindHexField('hub-hex-p', 'primary');
        bindHexField('hub-hex-s', 'secondary');
        bindHexField('hub-hex-a', 'accent');
        bindHexField('hub-hex-t', 'text');
        bindHexField('hub-hex-ui', 'ui');

        document.addEventListener('click', function (event) {
            var active = document.activeElement;
            if (active && hubber.contains(active) && (active.type === 'color' || active.classList.contains('hubber__hex'))) {
                return;
            }
            if (!hubber.contains(event.target)) {
                setHubberOpen(hubber, face, false);
            }
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                setHubberOpen(hubber, face, false);
            }
        });

        if (!applyStoredTheme()) {
            syncHubberUi();
        }

        initHubberMood(hubber);
        initHubberSquint(hubber);
    }

    function initHubberSquint(hubber) {
        var body = hubber.querySelector('.hubber__body');
        if (!body) {
            return;
        }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        var squintTimer = 0;

        body.addEventListener('click', function () {
            hubber.classList.remove('hubber--squint');
            void hubber.offsetWidth;
            hubber.classList.add('hubber--squint');
            window.clearTimeout(squintTimer);
            squintTimer = window.setTimeout(function () {
                hubber.classList.remove('hubber--squint');
            }, 280);
        });
    }

    window.hub_setCustomColor = hub_setCustomColor;
    window.hub_setTheme = hub_setTheme;
    window.hub_SetOriginalColors = hub_SetOriginalColors;
    window.hub_syncUi = syncHubberUi;
    window.hub_copyTheme = hub_copyTheme;
    window.hub_OriginColors = hub_OriginColors;
    window.hubPopover = hubPopover;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHubber);
    } else {
        initHubber();
    }
})();
