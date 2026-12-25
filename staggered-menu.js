/* Staggered menu interaction adapted from the supplied React Bits component for this static site. */
(() => {
    const monthItems = [
        '01 месяц', '02 месяца', '03 месяца', '04 месяца', '05 месяцев',
        '06 месяцев', '07 месяцев', '08 месяцев', '09 месяцев', '10 месяцев'
    ];
    const colors = ['#c74f70', '#6d233c'];
    const wrapper = document.createElement('div');
    wrapper.className = 'staggered-menu-wrapper fixed-wrapper';
    wrapper.dataset.position = 'right';
    wrapper.setAttribute('aria-label', 'Навигация по месяцам');
    wrapper.innerHTML = `
        <div class="sm-prelayers" aria-hidden="true">
            ${colors.map(color => `<div class="sm-prelayer" style="background:${color}"></div>`).join('')}
        </div>
        <header class="staggered-menu-header">
            <span class="sm-brand">НАША ИСТОРИЯ</span>
            <button class="sm-toggle" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="staggered-menu-panel">
                <span class="sm-toggle-textWrap" aria-hidden="true"><span class="sm-toggle-textInner"><span class="sm-toggle-line">Месяцы</span><span class="sm-toggle-line">Закрыть</span></span></span>
                <span class="sm-icon" aria-hidden="true"><span class="sm-icon-line"></span><span class="sm-icon-line sm-icon-line-v"></span></span>
            </button>
        </header>
        <aside id="staggered-menu-panel" class="staggered-menu-panel" aria-hidden="true">
            <div class="sm-panel-inner">
                <ul class="sm-panel-list" role="list" data-numbering="true">
                    ${monthItems.map((label, index) => `<li class="sm-panel-itemWrap"><a class="sm-panel-item" href="#month${index + 1}-view" data-month="${index + 1}" aria-label="Открыть ${index + 1}-й месяц: ${label}"><span class="sm-panel-itemLabel">${label}</span></a></li>`).join('')}
                </ul>
            </div>
        </aside>`;
    document.body.appendChild(wrapper);

    const panel = wrapper.querySelector('.staggered-menu-panel');
    const prelayers = [...wrapper.querySelectorAll('.sm-prelayer')];
    const toggle = wrapper.querySelector('.sm-toggle');
    const icon = wrapper.querySelector('.sm-icon');
    const labels = [...wrapper.querySelectorAll('.sm-panel-itemLabel')];
    const numbers = [...wrapper.querySelectorAll('.sm-panel-item')];
    let isOpen = false;
    let busy = false;

    const gsapAvailable = Boolean(window.gsap);
    if (gsapAvailable) {
        wrapper.classList.add('has-gsap');
        gsap.set([panel, ...prelayers], { xPercent: 100, opacity: 1 });
        gsap.set(panel, { visibility: 'hidden' });
        gsap.set(prelayers, { visibility: 'hidden' });
        gsap.set(labels, { yPercent: 140, rotate: 10 });
        gsap.set(numbers, { '--sm-num-opacity': 0 });
    }

    function openMenu() {
        if (isOpen || busy) return;
        isOpen = true;
        busy = true;
        wrapper.dataset.open = 'true';
        panel.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Закрыть меню');
        document.body.classList.add('staggered-menu-open');

        if (gsapAvailable) {
            gsap.set([panel, ...prelayers], { visibility: 'visible' });
            const timeline = gsap.timeline({ onComplete: () => { busy = false; } });
            prelayers.forEach((layer, index) => {
                timeline.fromTo(layer, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, index * 0.07);
            });
            const panelStart = Math.max(0, (prelayers.length - 1) * 0.07) + 0.08;
            timeline.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, panelStart);
            timeline.to(labels, { yPercent: 0, rotate: 0, duration: 0.8, ease: 'power4.out', stagger: 0.07 }, panelStart + 0.12);
            timeline.to(numbers, { '--sm-num-opacity': 1, duration: 0.5, ease: 'power2.out', stagger: 0.055 }, panelStart + 0.2);
            gsap.to(icon, { rotate: 225, duration: 0.65, ease: 'power4.out' });
        } else {
            requestAnimationFrame(() => wrapper.classList.add('is-open'));
            window.setTimeout(() => { busy = false; }, 700);
        }
    }

    function closeMenu(force = false) {
        if (!isOpen || (busy && !force)) return;
        isOpen = false;
        busy = true;
        delete wrapper.dataset.open;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
        document.body.classList.remove('staggered-menu-open');

        if (gsapAvailable) {
            if (force) gsap.killTweensOf([panel, ...prelayers, ...labels, ...numbers, icon]);
            gsap.to([panel, ...prelayers], {
                xPercent: 100,
                duration: 0.38,
                ease: 'power3.in',
                stagger: 0.035,
                onComplete: () => {
                    gsap.set([panel, ...prelayers], { visibility: 'hidden' });
                    gsap.set(labels, { yPercent: 140, rotate: 10 });
                    gsap.set(numbers, { '--sm-num-opacity': 0 });
                    panel.setAttribute('aria-hidden', 'true');
                    busy = false;
                }
            });
            gsap.to(icon, { rotate: 0, duration: 0.35, ease: 'power3.inOut' });
        } else {
            wrapper.classList.remove('is-open');
            window.setTimeout(() => {
                panel.setAttribute('aria-hidden', 'true');
                busy = false;
            }, 450);
        }
    }

    toggle.addEventListener('click', () => isOpen ? closeMenu() : openMenu());

    wrapper.querySelectorAll('.sm-panel-item').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            const month = link.dataset.month;
            closeMenu(true);
            window.setTimeout(() => {
                if (month !== '10' && document.body.classList.contains('month10-mode')) {
                    document.body.classList.remove('month10-mode');
                    document.querySelector('#month10-view')?.classList.remove('month10-revealed');
                    document.querySelector('.month10-title-card')?.setAttribute('aria-hidden', 'true');
                }
                document.querySelector(`.month-picker-card[data-month="${month}"]`)?.click();
            }, gsapAvailable ? 420 : 470);
        });
    });

    document.addEventListener('mousedown', event => {
        if (isOpen && !panel.contains(event.target) && !toggle.contains(event.target)) closeMenu(true);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu(true);
    });
})();
