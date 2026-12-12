(function () {
    function setSelectValue(selectId, paramName) {
        const params = new URLSearchParams(window.location.search);
        const value = params.get(paramName);
        const select = document.getElementById(selectId);
        if (!select || !value) return;
        const hasOption = Array.from(select.options).some(
            option => option.value === value
        );
        if (hasOption) select.value = value;
    }

    function restoreCharactersFilters() {
        setSelectValue('char-type', 'char-type');
        setSelectValue('ability', 'ability');
    }

    function restoreItemsFilters() {
        setSelectValue('item-type', 'item-type');
        setSelectValue('item-ability', 'item-ability');
    }

    function createCard(item) {
        const article = document.createElement('article');
        article.className = 'character-card';
        article.style.cursor = 'pointer';

        const avatar = document.createElement('div');
        avatar.className = 'character-avatar';

        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.name;
        avatar.appendChild(img);

        const info = document.createElement('div');
        info.className = 'character-info';

        const title = document.createElement('h3');
        title.textContent = item.name;

        const desc = document.createElement('p');

        if (item.entityType === 'character') {
            desc.textContent = 'Здоровье: ' + item.health;
        } else {
            desc.textContent = item.type;
        }

        info.appendChild(title);
        info.appendChild(desc);

        article.appendChild(avatar);
        article.appendChild(info);

        article.addEventListener('click', function () {
            openCharacterModal(item);
        });

        return article;
    }

    function openCharacterModal(item) {
        const modal = document.getElementById('character-modal');
        const body = document.getElementById('modal-body');

        body.innerHTML = '';

        const title = document.createElement('h2');
        title.textContent = item.name;
        body.appendChild(title);

        const image = document.createElement('img');
        image.src = item.image;
        image.alt = item.name;
        image.className = 'modal-image';
        body.appendChild(image);

        function addDetail(label, value) {
            const paragraph = document.createElement('p');
            paragraph.textContent = label + ': ' + value;
            paragraph.style.marginBottom = '0';
            body.appendChild(paragraph);
        }

        if (item.entityType === 'character') {
            addDetail('Здоровье', item.health);
            addDetail('Особая способность', item.feature);
        } else {
            addDetail('Тип', item.type);
            addDetail('Поведение', item.behavior);
        }

        modal.classList.add('active');
    }

    function renderGrid(grid, items) {
        grid.innerHTML = '';

        if (items.length === 0) {
            const empty = document.createElement('p');
            empty.textContent = 'Ничего не найдено';
            grid.appendChild(empty);
            return;
        }

        items.forEach(function (item) {
            grid.appendChild(createCard(item));
        });
    }

    async function loadCharacters(form, grid) {
        const params = new URLSearchParams(new FormData(form));

        const response = await fetch(grid.dataset.endpoint + '?' + params.toString(), {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            console.error('Filter request failed:', response.status);
            return;
        }

        const data = await response.json();

        const items = []
            .concat(data.characters || [])
            .concat(data.monsters || []);

        renderGrid(grid, items);
    }

    function bindCharacters() {
        const form = document.getElementById('characters-filter-form');
        const grid = document.getElementById('characters-grid');
        if (!form || !grid) return;

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            loadCharacters(form, grid).catch(function (error) {
                console.error(error);
            });
        });

        loadCharacters(form, grid).catch(function (error) {
            console.error(error);
        });

        const modal = document.getElementById('character-modal');
        const closeButton = document.getElementById('modal-close');

        closeButton.addEventListener('click', function () {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                modal.classList.remove('active');
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                modal.classList.remove('active');
            }
        });
    }

    function bindItems() {
        const grid = document.getElementById('items-grid');
        const modal = document.getElementById('item-modal');
        const closeButton = document.getElementById('item-modal-close');
        const body = document.getElementById('item-modal-body');

        if (!grid || !modal || !closeButton || !body) return;

        const cards = grid.querySelectorAll('.item-card');

        cards.forEach(function (card) {
            card.style.cursor = 'pointer';

            card.addEventListener('click', function () {
                const name = card.querySelector('h3').textContent;
                const image = card.querySelector('img').src;
                const category = card.querySelector('.character-info p').textContent;
                const effect = card.querySelector('.item-effect').textContent;
                const itemType = card.dataset.itemType;

                body.innerHTML = '';

                const title = document.createElement('h2');
                title.textContent = name;
                body.appendChild(title);

                const picture = document.createElement('img');
                picture.src = image;
                picture.alt = name;
                picture.className = 'modal-image';
                body.appendChild(picture);

                function addDetail(label, value) {
                    const paragraph = document.createElement('p');
                    paragraph.textContent = label + ': ' + value;
                    body.appendChild(paragraph);
                }

                if (itemType === 'weapon') {
                    addDetail('Категория', category);
                } else {
                    addDetail('Назначение', category);
                }

                addDetail('Эффект', effect);

                modal.classList.add('active');
            });
        });

        closeButton.addEventListener('click', function () {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                modal.classList.remove('active');
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                modal.classList.remove('active');
            }
        });
    }

    restoreCharactersFilters();
    restoreItemsFilters();
    bindCharacters();
    bindItems();
})();