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
