(() => {
    const header = document.querySelector('.site-header');
    const menuToggle = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.primary-navigation');
    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = [...document.querySelectorAll('main section[id]')];
    const backToTop = document.querySelector('.back-to-top');
    const form = document.querySelector('#contact-form');
    const formStatus = document.querySelector('#form-status');
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = submitButton.querySelector('.submit-label');
    const fields = [...form.querySelectorAll('.form-field input, .form-field textarea')];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function setMenuOpen(isOpen) {
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        navigation.classList.toggle('is-open', isOpen);
        document.body.classList.toggle('menu-open', isOpen);
    }

    menuToggle.addEventListener('click', () => {
        setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    const desktopNavigation = window.matchMedia('(min-width: 980px)');
    desktopNavigation.addEventListener('change', (event) => {
        if (event.matches) setMenuOpen(false);
    });

    const sectionObserver = new IntersectionObserver((entries) => {
        const visibleSections = entries.filter((entry) => entry.isIntersecting);
        if (!visibleSections.length) return;

        const currentSection = visibleSections.reduce((mostVisible, entry) =>
            entry.intersectionRatio > mostVisible.intersectionRatio ? entry : mostVisible
        );

        navLinks.forEach((link) => {
            const isCurrent = link.hash === `#${currentSection.target.id}`;
            link.classList.toggle('is-active', isCurrent);
            if (isCurrent) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: [0, 0.1, 0.25, 0.5] });

    sections.forEach((section) => sectionObserver.observe(section));

    function updateScrollControls() {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
        backToTop.hidden = window.scrollY < 500;
    }

    window.addEventListener('scroll', updateScrollControls, { passive: true });
    updateScrollControls();

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });

    document.querySelectorAll('.footer-links a[href="#top"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        });
    });

    document.querySelector('#copyright-year').textContent = String(new Date().getFullYear());

    if (window.AOS) {
        window.AOS.init({
            once: true,
            duration: 650,
            offset: 60,
            disable: () => reduceMotion.matches
        });
    }

    function setFieldError(field, message) {
        const errorElement = document.querySelector(`#${field.id}-error`);
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
        errorElement.textContent = message;
        errorElement.classList.toggle('is-visible', Boolean(message));
    }

    function validateField(field) {
        const value = field.value.trim();
        let error = '';

        if (!value) {
            error = 'Este campo es obligatorio.';
        } else if (field.type === 'email' && !field.validity.valid) {
            error = 'Escribe un correo electrónico válido.';
        }

        setFieldError(field, error);
        return !error;
    }

    function clearFormStatus() {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
    }

    fields.forEach((field) => {
        field.addEventListener('input', () => {
            if (field.hasAttribute('aria-invalid')) validateField(field);
            clearFormStatus();
        });
        field.addEventListener('blur', () => {
            if (field.value.trim()) validateField(field);
        });
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFormStatus();

        const invalidFields = fields.filter((field) => !validateField(field));
        if (invalidFields.length) {
            invalidFields[0].focus();
            return;
        }

        const honeypot = form.elements.namedItem('_gotcha');
        if (honeypot.value.trim()) return;

        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitLabel.textContent = 'Enviando…';

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) {
                throw new Error('El servicio de contacto respondió con un error.');
            }

            form.reset();
            fields.forEach((field) => setFieldError(field, ''));
            formStatus.textContent = 'Gracias por tu mensaje. Me pondré en contacto contigo pronto.';
            formStatus.classList.add('is-success');
            window.setTimeout(clearFormStatus, 5000);
        } catch (error) {
            console.error('No se pudo enviar el formulario de contacto.', error);
            formStatus.textContent = 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme directamente por correo.';
            formStatus.classList.add('is-error');
        } finally {
            submitButton.disabled = false;
            submitButton.removeAttribute('aria-busy');
            submitLabel.textContent = 'Enviar mensaje';
        }
    });
})();
