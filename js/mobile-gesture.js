// 何良辰 24001010908 · 单指滑动和页面翻卡。
const hlc_card = hlc_get('card');
let hlc_index = hlc_initial;
let hlc_unlockAt = 0;
let hlc_start = null;
const hlc_tiles = hlc_dishes.map((hlc_dish, hlc_i) => {
    const hlc_button = document.createElement('button');
    hlc_button.type = 'button';
    hlc_button.className = 'hlc_tile';
    hlc_button.innerHTML = '<span class="hlc_thumb"></span><span><strong></strong><small></small></span>';
    hlc_showPhoto(hlc_button.firstElementChild, hlc_i);
    hlc_button.querySelector('strong').textContent = hlc_dish.name;
    hlc_button.querySelector('small').textContent = hlc_dish.origin;
    hlc_button.addEventListener('click', () => hlc_select(hlc_i));
    hlc_get('tiles').append(hlc_button);
    return hlc_button;
});
function hlc_render() {
    const hlc_dish = hlc_dishes[hlc_index];
    for (const hlc_key of ['origin', 'name', 'english', 'intro', 'ingredients', 'flavor']) {
        hlc_get(hlc_key).textContent = hlc_dish[hlc_key];
    }
    hlc_get('origin').textContent += '　/　' + hlc_dish.cuisine;
    hlc_showPhoto(hlc_get('photo'), hlc_index);
    hlc_get('photo').setAttribute('aria-label', hlc_dish.name);
    hlc_get('count').textContent = '第 ' + (hlc_index + 1) + '/4 张';
    for (const hlc_id of ['open', 'nav_zoom']) hlc_get(hlc_id).href = 'mobile-zoom.html?dish=' + hlc_dish.slug;
    hlc_tiles.forEach((hlc_button, hlc_i) => hlc_button.setAttribute('aria-pressed', String(hlc_i === hlc_index)));
}
function hlc_select(hlc_next) {
    if (hlc_next < 0 || hlc_next >= hlc_dishes.length) {
        hlc_get('message').textContent = hlc_next < 0 ? '已经是第一张' : '已经是最后一张';
        return;
    }
    if (hlc_next === hlc_index || performance.now() < hlc_unlockAt) return;
    const hlc_offset = hlc_next > hlc_index ? '14px' : '-14px';
    hlc_unlockAt = performance.now() + 300;
    hlc_index = hlc_next;
    hlc_get('message').textContent = '';
    hlc_render();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const hlc_id of ['photo', 'detail']) {
            hlc_get(hlc_id).animate([{ opacity: 0.65, transform: 'translateX(' + hlc_offset + ')' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
        }
    }
}
hlc_get('prev').onclick = () => hlc_select(hlc_index - 1);
hlc_get('next').onclick = () => hlc_select(hlc_index + 1);
hlc_card.addEventListener('keydown', hlc_event => {
    if (hlc_event.key === 'ArrowLeft' || hlc_event.key === 'ArrowRight') {
        hlc_event.preventDefault();
        hlc_select(hlc_index + (hlc_event.key === 'ArrowLeft' ? -1 : 1));
    }
});
hlc_card.addEventListener('touchstart', hlc_event => {
    hlc_start = hlc_event.touches.length === 1 ? hlc_event.touches[0] : null;
}, { passive: true });
hlc_card.addEventListener('touchcancel', () => { hlc_start = null; });
hlc_card.addEventListener('touchend', hlc_event => {
    if (!hlc_start) return;
    // 抬起的手指已离开 touches，终点必须从 changedTouches 读取。
    const hlc_end = hlc_event.changedTouches[0];
    const hlc_dx = hlc_end.clientX - hlc_start.clientX;
    const hlc_dy = hlc_end.clientY - hlc_start.clientY;
    hlc_start = null;
    if (Math.abs(hlc_dx) >= 40 && Math.abs(hlc_dx) > Math.abs(hlc_dy)) {
        if (hlc_event.cancelable) hlc_event.preventDefault();
        hlc_select(hlc_index + (hlc_dx < 0 ? 1 : -1));
    }
}, { passive: false });
hlc_render();
