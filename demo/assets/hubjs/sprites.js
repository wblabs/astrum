(function () {
    var SVG_NS = 'http://www.w3.org/2000/svg';

    function iconPaintClass(symbol) {
        if (symbol.querySelector('[stroke-width], [stroke]')) {
            return 'spis';
        }
        var styled = symbol.querySelectorAll('[style]');
        for (var i = 0; i < styled.length; i += 1) {
            var style = styled[i].getAttribute('style') || '';
            if (/stroke-width\s*:/.test(style) || /(?:^|;)\s*stroke\s*:/.test(style)) {
                return 'spis';
            }
        }
        return 'spif';
    }

    function createIconItem(src, id, paintClass, sizeClass) {
        var item = document.createElement('li');
        var wrap = document.createElement('div');
        var svg = document.createElementNS(SVG_NS, 'svg');
        var use = document.createElementNS(SVG_NS, 'use');

        wrap.className = sizeClass;
        svg.setAttribute('class', paintClass);
        use.setAttribute('href', src + '#' + id);
        svg.appendChild(use);
        wrap.appendChild(svg);
        wrap.appendChild(document.createTextNode(id));
        item.appendChild(wrap);
        return item;
    }

    function renderSpriteList(container, src, symbols) {
        var sizeClass = container.getAttribute('data-sprite-size') || 'itext-16';
        var list = document.createElement('ol');
        list.className = 'hub__ol hub__ol--sprites';

        symbols.forEach(function (symbol) {
            var id = symbol.getAttribute('id');
            if (!id) {
                return;
            }
            list.appendChild(createIconItem(src, id, iconPaintClass(symbol), sizeClass));
        });

        container.replaceChildren(list);

        var heading = container.parentElement && container.parentElement.querySelector('h4');
        if (heading) {
            var fileName = src.split('/').pop();
            heading.textContent = fileName + ' · ' + list.children.length;
        }
    }

    function renderError(container, src, error) {
        var note = document.createElement('p');
        note.className = 'hub-layout-note';
        note.textContent = 'Не удалось прочитать ' + src + ': ' + error.message;
        container.replaceChildren(note);
    }

    function loadSprite(container) {
        var src = container.getAttribute('data-sprite-src');
        if (!src) {
            return Promise.resolve();
        }

        return fetch(src)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error(response.status + ' ' + response.statusText);
                }
                return response.text();
            })
            .then(function (markup) {
                var doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
                if (doc.querySelector('parsererror')) {
                    throw new Error('ошибка разбора SVG');
                }
                var symbols = Array.prototype.slice.call(doc.querySelectorAll('symbol[id]'));
                renderSpriteList(container, src, symbols);
            })
            .catch(function (error) {
                renderError(container, src, error);
            });
    }

    function initSpriteDemo() {
        var containers = document.querySelectorAll('[data-sprite-src]');
        Array.prototype.forEach.call(containers, loadSprite);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSpriteDemo);
    } else {
        initSpriteDemo();
    }
})();
