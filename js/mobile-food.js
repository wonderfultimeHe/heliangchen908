// 何良辰 24001010908 · 两页共用图鉴顺序与菜品资料。
const hlc_dishes = [
    { slug: 'mapo-tofu', name: '麻婆豆腐', english: 'Mapo Tofu', origin: '四川 · 成都', cuisine: '川菜', ingredients: '豆腐、牛肉末、青蒜', flavor: '麻辣鲜香', intro: '嫩豆腐在豆瓣与红油中慢煨，牛肉末炒得酥香。临出锅撒一把花椒面，麻香便沿着热气散开。' },
    { slug: 'braised-pork', name: '红烧肉', english: 'Red-braised Pork Belly', origin: '江南 · 上海', cuisine: '本帮菜', ingredients: '五花肉、冰糖、酱油', flavor: '浓油赤酱', intro: '带皮五花肉切成方块，慢火煨到酥软，再用大火把酱汁收亮。夹起一块，甜咸的酱色裹住层层肥瘦。' },
    { slug: 'har-gow', name: '水晶虾饺', english: 'Har Gow', origin: '广东 · 广州', cuisine: '粤式点心', ingredients: '鲜虾、澄粉、竹笋', flavor: '清鲜爽弹', intro: '竹蒸笼揭盖，薄皮透出虾仁的淡粉色。轻轻咬开褶边，鲜虾的弹嫩与笋粒的清脆都藏在这一口里。' },
    { slug: 'belt-noodles', name: '油泼面', english: 'Chili Oil Belt Noodles', origin: '陕西 · 关中', cuisine: '陕菜', ingredients: '手扯宽面、辣椒面、蒜末', flavor: '油香酸辣', intro: '宽面扯开下锅，捞出铺上蒜末、葱花与辣椒面。一勺热油泼下，趁香气正盛拌匀，让每一道面褶都沾上红油。' }
];
const hlc_initial = Math.max(0, hlc_dishes.findIndex(hlc_dish => hlc_dish.slug === new URLSearchParams(location.search).get('dish')));
const hlc_get = hlc_id => document.getElementById('hlc_' + hlc_id);
function hlc_showPhoto(hlc_element, hlc_index) {
    hlc_element.style.backgroundPosition = (hlc_index % 2 ? '100%' : '0%') + ' ' + (hlc_index >= 2 ? '100%' : '0%');
}
