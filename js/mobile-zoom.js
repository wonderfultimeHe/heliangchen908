// 何良辰 24001010908 · 两指缩放、单指平移和双击。
const hlc_stage = hlc_get('stage');
const hlc_layer = hlc_get('layer');
const hlc_dish = hlc_dishes[hlc_initial];
hlc_showPhoto(hlc_layer, hlc_initial);
hlc_layer.setAttribute('aria-label', hlc_dish.name + '大图');
for (const hlc_key of ['origin', 'name', 'intro']) hlc_get(hlc_key).textContent = hlc_dish[hlc_key];
for (const hlc_key of ['back', 'return']) hlc_get(hlc_key).href = 'mobile-gesture.html?dish=' + hlc_dish.slug;

let hlc_scale = 1;
// 偏移以查看区宽高的比例保存，横竖屏切换后仍显示同一处细节。
let hlc_x = 0;
let hlc_y = 0;
let hlc_gesture = null;
let hlc_lastTap = null;
let hlc_mouse = null;
const hlc_limit = (hlc_value, hlc_min, hlc_max) => Math.max(hlc_min, Math.min(hlc_max, hlc_value));

function hlc_point(hlc_touch) {
    const hlc_rect = hlc_stage.getBoundingClientRect();
    return { x: (hlc_touch.clientX - hlc_rect.left) / hlc_rect.width, y: (hlc_touch.clientY - hlc_rect.top) / hlc_rect.height };
}
function hlc_transform(hlc_newScale, hlc_newX, hlc_newY, hlc_animate = false) {
    hlc_scale = hlc_limit(hlc_newScale, 1, 4);
    hlc_x = hlc_limit(hlc_newX, 1 - hlc_scale, 0);
    hlc_y = hlc_limit(hlc_newY, 1 - hlc_scale, 0);
    hlc_layer.classList.toggle('hlc_animated', hlc_animate);
    hlc_layer.style.transform = 'translate(' + hlc_x * 100 + '%, ' + hlc_y * 100 + '%) scale(' + hlc_scale + ')';
    hlc_stage.classList.toggle('hlc_enlarged', hlc_scale > 1);
    hlc_get('scale').value = hlc_scale.toFixed(2) + '×';
    hlc_get('minus').disabled = hlc_scale <= 1;
    hlc_get('plus').disabled = hlc_scale >= 4;
}
// 中点下面的图像坐标保持固定。两指一起移动时，中点也随手移动。
function hlc_anchor(hlc_focus) {
    return { x: (hlc_focus.x - hlc_x) / hlc_scale, y: (hlc_focus.y - hlc_y) / hlc_scale };
}
function hlc_focusZoom(hlc_value, hlc_focus, hlc_anchorPoint, hlc_animate) {
    const hlc_size = hlc_limit(hlc_value, 1, 4);
    hlc_transform(hlc_size, hlc_focus.x - hlc_anchorPoint.x * hlc_size, hlc_focus.y - hlc_anchorPoint.y * hlc_size, hlc_animate);
}
function hlc_zoomTo(hlc_value, hlc_focus = { x: .5, y: .5 }) {
    hlc_focusZoom(hlc_value, hlc_focus, hlc_anchor(hlc_focus), true);
}
function hlc_pair(hlc_touches) {
    const [hlc_a, hlc_b] = hlc_touches;
    return {
        center: hlc_point({ clientX: (hlc_a.clientX + hlc_b.clientX) / 2, clientY: (hlc_a.clientY + hlc_b.clientY) / 2 }),
        distance: Math.hypot(hlc_a.clientX - hlc_b.clientX, hlc_a.clientY - hlc_b.clientY)
    };
}
function hlc_begin(hlc_touches, hlc_canTap) {
    hlc_gesture = null;
    if (hlc_touches.length === 2) {
        const hlc_pairStart = hlc_pair(hlc_touches);
        hlc_lastTap = null;
        hlc_gesture = { pinch: true, distance: hlc_pairStart.distance, scale: hlc_scale, anchor: hlc_anchor(hlc_pairStart.center) };
    } else if (hlc_touches.length === 1) {
        hlc_gesture = { point: hlc_point(hlc_touches[0]), x: hlc_x, y: hlc_y, canTap: hlc_canTap, time: performance.now() };
    } else {
        hlc_lastTap = null;
    }
}
function hlc_pan(hlc_start, hlc_current) {
    hlc_transform(hlc_scale, hlc_start.x + hlc_current.x - hlc_start.point.x, hlc_start.y + hlc_current.y - hlc_start.point.y);
}
function hlc_distance(hlc_a, hlc_b) {
    return Math.hypot((hlc_a.x - hlc_b.x) * hlc_stage.clientWidth, (hlc_a.y - hlc_b.y) * hlc_stage.clientHeight);
}
hlc_stage.addEventListener('touchstart', hlc_event => {
    hlc_begin(hlc_event.targetTouches, true);
}, { passive: true });
hlc_stage.addEventListener('touchmove', hlc_event => {
    hlc_event.preventDefault();
    if (!hlc_gesture) return;
    if (hlc_gesture.pinch && hlc_event.targetTouches.length === 2) {
        const hlc_current = hlc_pair(hlc_event.targetTouches);
        if (hlc_gesture.distance > 0) hlc_focusZoom(hlc_gesture.scale * hlc_current.distance / hlc_gesture.distance, hlc_current.center, hlc_gesture.anchor, false);
    } else if (hlc_event.targetTouches.length === 1 && !hlc_gesture.pinch) {
        const hlc_current = hlc_point(hlc_event.targetTouches[0]);
        if (hlc_distance(hlc_current, hlc_gesture.point) > 9) hlc_gesture.canTap = false;
        if (hlc_scale > 1) hlc_pan(hlc_gesture, hlc_current);
    }
}, { passive: false });
hlc_stage.addEventListener('touchend', hlc_event => {
    if (hlc_event.cancelable) hlc_event.preventDefault();
    if (hlc_event.targetTouches.length) {
        // 一指先抬起时以剩余指头重新取平移起点，避免跳动或误判双击。
        hlc_begin(hlc_event.targetTouches, false);
        return;
    }
    const hlc_now = performance.now();
    const hlc_end = hlc_point(hlc_event.changedTouches[0]);
    if (hlc_gesture?.canTap && hlc_now - hlc_gesture.time < 300 && hlc_distance(hlc_end, hlc_gesture.point) < 10) {
        if (hlc_lastTap && hlc_now - hlc_lastTap.time < 300 && hlc_distance(hlc_end, hlc_lastTap.point) < 32) {
            hlc_zoomTo(hlc_scale > 1 ? 1 : 2, hlc_end);
            hlc_lastTap = null;
        } else {
            hlc_lastTap = { point: hlc_end, time: hlc_now };
        }
    } else {
        hlc_lastTap = null;
    }
    hlc_gesture = null;
}, { passive: false });
hlc_stage.addEventListener('touchcancel', () => { hlc_gesture = null; hlc_lastTap = null; });

hlc_get('minus').onclick = () => hlc_zoomTo(hlc_scale - .5);
hlc_get('plus').onclick = () => hlc_zoomTo(hlc_scale + .5);
hlc_get('reset').onclick = () => hlc_zoomTo(1);
hlc_stage.addEventListener('dblclick', hlc_event => hlc_zoomTo(hlc_scale > 1 ? 1 : 2, hlc_point(hlc_event)));
hlc_stage.addEventListener('pointerdown', hlc_event => {
    if (hlc_event.pointerType !== 'mouse' || hlc_event.button !== 0 || hlc_scale <= 1) return;
    hlc_mouse = { point: hlc_point(hlc_event), x: hlc_x, y: hlc_y };
    hlc_stage.setPointerCapture(hlc_event.pointerId);
});
hlc_stage.addEventListener('pointermove', hlc_event => {
    if (hlc_mouse && hlc_event.pointerType === 'mouse') hlc_pan(hlc_mouse, hlc_point(hlc_event));
});
hlc_stage.addEventListener('lostpointercapture', () => { hlc_mouse = null; });
hlc_stage.addEventListener('keydown', hlc_event => {
    const hlc_steps = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] };
    const hlc_step = hlc_steps[hlc_event.key];
    if (hlc_scale > 1 && hlc_step) {
        hlc_event.preventDefault();
        hlc_transform(hlc_scale, hlc_x + hlc_step[0], hlc_y + hlc_step[1]);
    }
});
hlc_transform(1, 0, 0);
