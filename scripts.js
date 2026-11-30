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

// Intersection Observer ile bölümlere scroll animasyonu ekle
const sections = document.querySelectorAll('.section');
const observerOptions = {
    threshold: 0.1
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

// Günce için filtreleme kodu: yalnızca .post--preview öğeleri filtrelensin
const blogTags = document.querySelectorAll('.tag');
const postPreviews = document.querySelectorAll('.post--preview');

if (blogTags.length > 0 && postPreviews.length > 0) {
    blogTags.forEach(tagBtn => {
        tagBtn.addEventListener('click', () => {
            // Sayfa durumunu sıfırla
            resetPageState();

            // Etiket butonlarını güncelle
            blogTags.forEach(btn => btn.classList.remove('active'));
            tagBtn.classList.add('active');

            // Filtrelemeyi uygula
            filterPosts(tagBtn.getAttribute('data-tag'));
        });
    });
}

// Publications: filtre + yıllara göre gruplama.
// Yıl, kaynakçadaki "(YYYY" kısmından okunur; "in press" gibi yılı olmayanlar
// için <article data-year="..."> ile elle verilebilir.
const publicationsList = document.querySelector('.publications__list');

if (publicationsList) {
    const pubItems = Array.from(publicationsList.querySelectorAll('.publication'));
    const pubTags = document.querySelectorAll('.publications .tag');

    pubItems.forEach(item => {
        if (!item.dataset.year) {
            const ref = item.querySelector('.publication__ref');
            const match = ref ? ref.textContent.match(/\((\d{4})/) : null;
            item.dataset.year = match ? match[1] : String(new Date().getFullYear());
        }
    });

    const renderPublications = filter => {
        const byYear = new Map();
        pubItems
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
                const items = byYear.get(year);
                const section = document.createElement('section');
                section.className = 'pub-year';
                section.setAttribute('aria-labelledby', `pub-year-${year}`);
                section.innerHTML = `
                    <header class="pub-year__header">
                        <h2 class="pub-year__label" id="pub-year-${year}">${year}</h2>
                    </header>
                    <div class="pub-year__items"></div>`;
                const list = section.querySelector('.pub-year__items');
                items.forEach(item => list.appendChild(item));
                fragment.appendChild(section);
            });

        publicationsList.replaceChildren(fragment);
    };

    pubTags.forEach(tagBtn => {
        tagBtn.addEventListener('click', () => {
            pubTags.forEach(btn => {
                btn.classList.toggle('active', btn === tagBtn);
                btn.setAttribute('aria-pressed', btn === tagBtn ? 'true' : 'false');
            });
            renderPublications(tagBtn.dataset.tag);
        });
    });

    const activeTag = document.querySelector('.publications .tag.active');
    renderPublications(activeTag ? activeTag.dataset.tag : 'all');
}

// Yardımcı fonksiyonlar: öğeyi gizle/göster
function hideElement(el) {
    el.classList.add('hidden');
}

function showElement(el) {
    el.classList.remove('hidden');
}

// Sayfa durumunu sıfırlama fonksiyonu
function resetPageState() {
    // Tüm tam metinleri gizle
    document.querySelectorAll('.post--full').forEach(post => {
        post.classList.add('hidden');
    });
    
    // Tüm özetleri göster
    document.querySelectorAll('.post--preview').forEach(preview => {
        preview.classList.remove('hidden');
    });
}

// Post filtreleme fonksiyonu
function filterPosts(filter) {
    postPreviews.forEach(item => {
        const itemTag = item.getAttribute('data-tag');
        if (filter === 'all' || itemTag === filter) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
    // Filtre uygulandıktan sonra tüm tam metin öğelerinin gizli olduğundan emin ol
    document.querySelectorAll('.post--full').forEach(post => {
        post.classList.add('hidden');
    });
}

function showFullPost(postId) {
    // Önce tüm özetleri ve tam metinleri gizle
    document.querySelectorAll('.post--preview').forEach(post => {
        post.classList.add('hidden');
    });
    document.querySelectorAll('.post--full').forEach(post => {
        post.classList.add('hidden');
    });

    // Sadece seçilen postun tam metnini göster
    document.getElementById(postId + '-full').classList.remove('hidden');
    window.scrollTo(0, 0);
} 