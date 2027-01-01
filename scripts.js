document.addEventListener("DOMContentLoaded", () => {
    // Load header
    const headerNav = document.querySelector("header .nav");
    if (headerNav) {
        // header.html'nin kök dizinde olduğunu varsayıyoruz.
        fetch('./header.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Network response was not ok: ${response.statusText}`);
                }
                return response.text();
            })
            .then(html => {
                headerNav.innerHTML = html;
                initNavToggle(headerNav);
                
                // Set active class for the current page link
                const currentPage = window.location.pathname.split('/').pop() || 'index.html';
                const navLinks = headerNav.querySelectorAll('.nav__link');
                
                navLinks.forEach(link => {
                    const linkPage = new URL(link.href).pathname.split('/').pop();
                    if (linkPage === currentPage) {
                        link.classList.add('active');
                    }
                });
            })
            .catch(error => console.error('Failed to fetch header:', error));
    }
});

// Dar ekranda menüyü açıp kapatan düğme (görünümü styles.css belirler)
function initNavToggle(nav) {
    const list = nav.querySelector('.nav__list');
    if (!list) return;
    list.id = 'site-menu';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav__toggle';
    toggle.setAttribute('aria-controls', list.id);
    toggle.innerHTML = '<span class="nav__toggle-icon" aria-hidden="true"></span>menü';

    const setOpen = open => {
        nav.classList.toggle('nav--open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('nav--open')));
    document.addEventListener('click', event => {
        if (!nav.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('nav--open')) {
            setOpen(false);
            toggle.focus();
        }
    });

    setOpen(false);
    nav.prepend(toggle);
    nav.classList.add('nav--ready');
}

// Intersection Observer ile bölümlere scroll animasyonu ekle
const sections = document.querySelectorAll('.section');
const observerOptions = {
    // Telefonda uzun bölümler ekrandan çok yüksek olabilir; ilk piksel görününce aç
    threshold: 0
};

const observerCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
};

const observer = new IntersectionObserver(observerCallback, observerOptions);
sections.forEach(section => {
    observer.observe(section);
});

// PDF Download butonları için click event handler'lar
document.getElementById('cvDownload')?.addEventListener('click', () => {
    // Dinamik PDF önizleme veya indirme işlemleri burada uygulanabilir
    alert('CV indiriliyor (Türkçe)...');
});

document.getElementById('cvDownloadEng')?.addEventListener('click', () => {
    alert('Downloading CV (English)...');
});

// Filtre + yıllara göre gruplanmış listeler (yayınlar, blog, günce).
// Liste kapsayıcısı [data-year-list] taşır; her öğe data-tags (boşlukla ayrılmış)
// taşır. Yıl sırasıyla: data-year, <time datetime="YYYY-..">, metindeki "(YYYY".
// Aynı yıl içindeki sıra HTML'deki sırayla aynı kalır (en yeni üstte yazılmalı).
function initYearList(list) {
    const scope = list.closest('main') || document;
    const items = Array.from(list.children).filter(el => el.matches('[data-tags]'));
    const tagButtons = scope.querySelectorAll('.tag[data-tag]');
    const emptyText = list.dataset.emptyText || 'Nothing here yet.';

    items.forEach(item => {
        if (item.dataset.year) return;
        const time = item.querySelector('time[datetime]');
        const match = time
            ? time.getAttribute('datetime').match(/^(\d{4})/)
            : item.textContent.match(/\((\d{4})/);
        item.dataset.year = match ? match[1] : String(new Date().getFullYear());
    });

    // "Posts / Yazı" gibi sayaçları kendiliğinden güncelle
    scope.querySelectorAll('[data-count="items"]').forEach(el => {
        el.textContent = items.length;
    });
    scope.querySelectorAll('[data-count="tags"]').forEach(el => {
        el.textContent = Array.from(tagButtons).filter(b => b.dataset.tag !== 'all').length;
    });
    scope.querySelectorAll('[data-count^="tag:"]').forEach(el => {
        const tag = el.dataset.count.slice(4);
        el.textContent = items.filter(item => item.dataset.tags.split(' ').includes(tag)).length;
    });

    const render = filter => {
        const byYear = new Map();
        items
            .filter(item => filter === 'all' || item.dataset.tags.split(' ').includes(filter))
            .forEach(item => {
                const year = item.dataset.year;
                if (!byYear.has(year)) byYear.set(year, []);
                byYear.get(year).push(item);
            });

        const fragment = document.createDocumentFragment();
        [...byYear.keys()]
            .sort((a, b) => Number(b) - Number(a))
            .forEach(year => {
                const id = `${list.id || 'list'}-year-${year}`;
                const section = document.createElement('section');
                section.className = 'pub-year';
                section.setAttribute('aria-labelledby', id);
                section.innerHTML = `
                    <header class="pub-year__header">
                        <h2 class="pub-year__label" id="${id}">${year}</h2>
                    </header>
                    <div class="pub-year__items"></div>`;
                const group = section.querySelector('.pub-year__items');
                byYear.get(year).forEach(item => group.appendChild(item));
                fragment.appendChild(section);
            });

        if (!byYear.size) {
            const empty = document.createElement('p');
            empty.className = 'listing__empty';
            empty.textContent = emptyText;
            fragment.appendChild(empty);
        }

        list.replaceChildren(fragment);
    };

    tagButtons.forEach(tagBtn => {
        tagBtn.addEventListener('click', () => {
            tagButtons.forEach(btn => {
                btn.classList.toggle('active', btn === tagBtn);
                btn.setAttribute('aria-pressed', btn === tagBtn ? 'true' : 'false');
            });
            render(tagBtn.dataset.tag);
        });
    });

    const activeTag = scope.querySelector('.tag.active[data-tag]');
    render(activeTag ? activeTag.dataset.tag : 'all');
}

document.querySelectorAll('[data-year-list]').forEach(initYearList);

// Günce: tam metin aynı sayfada açılır; adres #yazi-kimligi olarak paylaşılabilir.
const gunceIndex = document.getElementById('gunce-index');

if (gunceIndex) {
    const fullPosts = document.querySelectorAll('.article-view');

    const showFromHash = () => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        const target = id ? document.getElementById(`${id}-full`) : null;

        fullPosts.forEach(post => post.classList.toggle('hidden', post !== target));
        gunceIndex.classList.toggle('hidden', Boolean(target));
        window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', showFromHash);
    showFromHash();
}
