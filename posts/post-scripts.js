document.addEventListener("DOMContentLoaded", () => {
    // Load header for blog posts
    const headerNav = document.querySelector("header .nav");
    if (headerNav) {
        // Use blog post specific header
        fetch('post-header.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Network response was not ok: ${response.statusText}`);
                }
                return response.text();
            })
            .then(html => {
                headerNav.innerHTML = html;
                initNavToggle(headerNav);
                
                // Yazı sayfalarında menüde Audio-blog bağlantısı etkin görünsün
                headerNav.querySelectorAll('.nav__link').forEach(link => {
                    const linkPage = new URL(link.href).pathname.split('/').pop();
                    if (linkPage === 'blog.html') {
                        link.classList.add('active');
                    }
                });
            })
            .catch(error => {
                console.error('Failed to fetch header:', error);
            });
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
