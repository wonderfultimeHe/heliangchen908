// 何良辰 24001010908 · 运动数据只在本页用于触发抽菜。
const hlc_enable = hlc_get('enable');
const hlc_status = hlc_get('motion_status');
let hlc_selected = -1;
let hlc_lastPeak = -Infinity;
let hlc_waitTimer = 0;

function hlc_drawDish() {
    // 每次从其余菜品中等概率抽取，让重复摇动的结果也清晰可见。
    const hlc_choices = hlc_dishes.map((hlc_dish, hlc_i) => hlc_i).filter(hlc_i => hlc_i !== hlc_selected);
    hlc_selected = hlc_choices[Math.floor(Math.random() * hlc_choices.length)];
    const hlc_dish = hlc_dishes[hlc_selected];
    const hlc_photo = hlc_get('draw_photo');
    hlc_photo.classList.add('hlc_picked');
    hlc_showPhoto(hlc_photo, hlc_selected);
    hlc_photo.setAttribute('aria-label', hlc_dish.name);
    hlc_get('origin').textContent = '今日菜谱 · ' + hlc_dish.origin;
    hlc_get('name').textContent = hlc_dish.name;
    hlc_get('intro').textContent = hlc_dish.intro;
    const hlc_link = hlc_get('dish_link');
    hlc_link.href = 'mobile-gesture.html?dish=' + hlc_dish.slug;
    hlc_link.hidden = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        hlc_get('name').animate([{ opacity: .3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 250);
    }
}

function hlc_motion(hlc_event) {
    const hlc_axes = hlc_event.accelerationIncludingGravity;
    if (!hlc_axes || ![hlc_axes.x, hlc_axes.y, hlc_axes.z].every(Number.isFinite)) return;
    if (hlc_waitTimer) {
        clearTimeout(hlc_waitTimer);
        hlc_waitTimer = 0;
        hlc_status.textContent = '已开启，摇一摇手机即可抽菜。';
    }
    // 含重力读数静置时约为 9.8 m/s²。超过 18 才算摇动峰值。
    if (Math.hypot(hlc_axes.x, hlc_axes.y, hlc_axes.z) <= 18 || document.hidden) return;
    const hlc_now = performance.now();
    const hlc_newShake = hlc_now - hlc_lastPeak >= 1500;
    hlc_lastPeak = hlc_now;
    if (hlc_newShake) hlc_drawDish();
}

async function hlc_startMotion() {
    hlc_enable.disabled = true;
    try {
        // iOS 需在按钮点击的调用链中立即申请权限。
        if (typeof DeviceMotionEvent.requestPermission === 'function' &&
            await DeviceMotionEvent.requestPermission() !== 'granted') {
            hlc_status.textContent = '未获得运动权限，可手动抽菜，或允许访问后重试。';
            hlc_enable.disabled = false;
            return;
        }
        hlc_status.textContent = '正在等候手机的运动数据…';
        hlc_enable.textContent = '摇一摇已开启';
        window.addEventListener('devicemotion', hlc_motion);
        // 一些浏览器提供事件接口，但没有可用的加速度计或只给空值。
        hlc_waitTimer = setTimeout(() => {
            window.removeEventListener('devicemotion', hlc_motion);
            hlc_waitTimer = 0;
            hlc_status.textContent = '未收到运动数据。可用手机浏览器重试，或点按钮抽菜。';
            hlc_enable.textContent = '重新开启';
            hlc_enable.disabled = false;
        }, 4000);
    } catch {
        hlc_status.textContent = '无法访问运动传感器，可手动抽菜或重试。';
        hlc_enable.disabled = false;
    }
}
hlc_get('manual').addEventListener('click', hlc_drawDish);
if (window.isSecureContext && typeof window.DeviceMotionEvent === 'function') {
    hlc_enable.addEventListener('click', hlc_startMotion);
} else {
    hlc_enable.disabled = true;
    hlc_status.textContent = '当前环境不支持摇一摇，请用手机打开 HTTPS 页面，或点按钮抽菜。';
}
