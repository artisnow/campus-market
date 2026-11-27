const API = "/api";
const CAMPUSES = ["广州校区南校园","广州校区北校园","广州校区东校园","珠海校区","深圳校区"];
const CATEGORIES = ["全部","数码电子","书籍教材","运动户外","生活用品","宿舍家具","其他闲置"];
const state = { user:null, category:"全部", campus:"全部校区", sort:"newest", keyword:"", adminTab:"products", orderTab:"buy", profileTab:"listings", mapCampus:"全部校区" };
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

function esc(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function money(value) { return "¥" + Number(value || 0).toLocaleString("zh-CN",{minimumFractionDigits:0,maximumFractionDigits:2}); }
function dateText(value) {
  if(!value) return "";
  const d=new Date(value); if(Number.isNaN(d.getTime())) return "";
  return `${d.getMonth()+1}月${d.getDate()}日`;
}
function toast(message, error=false) {
  const root=$("#toast-root"); if(!root)return;
  const el=document.createElement("div");el.className="toast"+(error?" error":"");el.textContent=message;
  root.appendChild(el);setTimeout(()=>el.remove(),2800);
}
async function api(path, options={}) {
  const headers={...(options.headers||{})};
  let body=options.body;
  if(body && !(body instanceof FormData) && typeof body!=="string"){headers["Content-Type"]="application/json";body=JSON.stringify(body);}
  const res=await fetch(API+path,{...options,body,headers,credentials:"same-origin"});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.message || data.error || `请求失败（${res.status}）`);
  return data;
}
function go(path){location.hash=path.startsWith("#")?path:"#"+path;}
function statusName(status){
  return ({PENDING_PAYMENT:"待支付",PAID:"待交付",DELIVERED:"待确认收货",COMPLETED:"交易完成",CANCELLED:"已取消",
    ACTIVE:"在售",RESERVED:"已预订",SOLD:"已售出",REMOVED:"已下架",BLOCKED:"已限制",USER:"学生用户",ADMIN:"管理员"})[status]||status||"—";
}
function statusPill(status){return `<span class="status-pill ${String(status||"").toLowerCase()}">${esc(statusName(status))}</span>`;}
function imageUrl(product){return product.imageUrl || "/images/headphones.svg";}

// Market 商品图片匹配
// 根据商品名称自动匹配用户提供的真实商品图片
function marketProductPhoto(product) {
    const title = String(product?.title || "");
    const category = String(product?.category || "");
    const text = `${title} ${category}`;

    const rules = [
        {
            test: /台灯|灯具|lamp/i,
            src: "/images/market/lace-lamp.png",
            fit: "contain"
        },
        {
            test: /人体工学|椅|家具|桌椅|户外桌|furniture/i,
            src: "/images/market/outdoor-set.png",
            fit: "cover"
        },
        {
            test: /耳机|耳塞|headphone|earphone/i,
            src: "/images/market/wired-earphones.png",
            fit: "contain"
        },
        {
            test: /教材|书籍|书本|图书|文具|book|stationery/i,
            src: "/images/market/book-stack.png",
            fit: "contain"
        },
        {
            test: /macbook|ipad|平板|笔记本电脑|笔记本|电脑|laptop/i,
            src: "/images/market/macbook.png",
            fit: "cover"
        },
        {
            test: /自行车|单车|公路车|bike|bicycle/i,
            src: "/images/market/road-bike.png",
            fit: "contain"
        },
        {
            test: /计算器|卡西欧|calculator/i,
            src: "/images/market/casio-calculator.png",
            fit: "contain"
        }
    ];

    const matched = rules.find(rule => rule.test.test(text));

    if (matched) {
        return {
            src: matched.src,
            fit: matched.fit
        };
    }

    // 没有匹配的商品继续使用数据库原有图片
    return {
        src: product?.imageUrl || "/images/headphones.svg",
        fit: "cover"
    };
}

function productCard(p){
  return `<article class="product-card" data-action="open-product" data-id="${p.id}">
    <div class="product-image"><img src="${esc(imageUrl(p))}" alt="${esc(p.title)}" loading="lazy" onerror="this.src='/images/headphones.svg'">
      <span class="product-badge">${esc(p.itemCondition||"校园好物")}</span>
      <button class="favorite-btn ${p.favorited?"active":""}" data-action="favorite" data-id="${p.id}" aria-label="收藏">${p.favorited?"♥":"♡"}</button>
    </div>
    <div class="product-info"><h3 class="product-title">${esc(p.title)}</h3>
      <div class="product-price">${money(p.price)} <small>转让价</small></div>
      <div class="product-meta"><span>${esc(p.campus||"中山大学")}</span><span>◉ ${Number(p.views||0)} 浏览</span></div>
      <div class="product-seller"><span class="mini-avatar">${esc((p.seller?.name||"同").slice(0,1))}</span>${esc(p.seller?.name||"中大学生")} · ${esc(p.category||"闲置")}</div>
    </div></article>`;
}
function emptyState(title,desc,buttonText,href){
  return `<div class="empty-state"><div class="empty-icon">✦</div><h3>${esc(title)}</h3><p>${esc(desc)}</p>${buttonText?`<a class="btn btn-primary btn-small" href="#${href||"/home"}">${esc(buttonText)}</a>`:""}</div>`;
}
function renderHeader(){
  const header=$("#site-header");
  const active=(path)=>location.hash.includes(path)?"active":"";
  header.innerHTML=`<div class="header-inner">
    <a class="brand" href="#/home"><span class="brand-mark">拾</span><span class="brand-copy"><strong>拾光集</strong><small>SYSU CAMPUS MARKET</small></span></a>
    <nav class="main-nav">
      <a class="${active("/home")||(!location.hash?"active":"")}" href="#/home">发现好物</a>
      <a class="${active("/map")}" href="#/map">校园地图</a>
      <a class="${active("/orders")}" href="#/orders">我的订单</a>
      ${state.user?.role==="ADMIN"?`<a class="${active("/admin")}" href="#/admin">管理后台</a>`:""}
    </nav>
    <form class="header-search" id="global-search"><input name="keyword" value="${esc(state.keyword)}" placeholder="搜教材、数码、宿舍好物…" aria-label="搜索商品"><button aria-label="搜索">⌕</button></form>
    <div class="header-actions">
      <select class="campus-select" id="header-campus" aria-label="选择校区"><option value="全部校区">全部校区</option>${CAMPUSES.map(c=>`<option ${state.campus===c?"selected":""}>${c}</option>`).join("")}</select>
      ${state.user?`<a class="user-chip" href="#/profile"><span class="avatar">${esc(state.user.name.slice(0,1))}</span>${esc(state.user.name)}</a><button class="btn btn-primary btn-small" data-action="navigate" data-path="/publish">＋ 发布</button>`:
      `<a class="btn btn-ghost btn-small" href="#/login">登录</a><a class="btn btn-primary btn-small" href="#/register">加入拾光集</a>`}
    </div>
  </div>`;
}
function renderFooter(){
  $("#site-footer").innerHTML=`<div class="site-footer"><div class="footer-inner">
    <div class="footer-brand">拾光集 · SYSU MARKET<small>MAKE GOOD THINGS GO AROUND.</small></div>
    <div class="footer-links"><a href="#/home">发现好物</a><a href="#/map">校园地图</a><a href="#/publish">发布闲置</a><a href="#/orders">交易订单</a></div>
    <div class="footer-note">课程项目演示版 · 让校园闲置循环起来</div>
  </div></div>`;
}
async function renderHome(){
  const params=new URLSearchParams();
  if(state.keyword)params.set("keyword",state.keyword);
  if(state.category!=="全部")params.set("category",state.category);
  if(state.campus!=="全部校区")params.set("campus",state.campus);
  params.set("sort",state.sort);params.set("size","40");
  const data=await api("/products?"+params.toString());
  const products=data.items||[];
  return `<div class="container">
    <section class="hero">
      <div class="hero-copy"><span class="eyebrow">A LITTLE MARKET, A LOT OF STORIES</span>
        <h1>让闲置好物<br><em>遇见下一位主人</em></h1>
        <p>在熟悉的校园里，发现值得继续使用的好东西。教材、数码、运动装备、宿舍好物，让每一次转手都更简单、更安心。</p>
        <div class="hero-buttons"><a href="#catalog" class="btn btn-primary" data-action="scroll-catalog">去逛逛　↗</a><a href="#/publish" class="btn btn-ghost">＋ 发布闲置</a></div>
        <div class="hero-note"><span><strong>校园内</strong>面对面交易</span><span><strong>闲置循环</strong>减少浪费</span><span><strong>学生社区</strong>同校更方便</span></div>
      </div>
      <div class="hero-art"><div class="art-orbit"></div><div class="art-product"><span>🎧</span></div>
        <div class="art-tag one">好物循环<strong>从一次转让开始</strong></div><div class="art-tag two">校园限定<strong>离你更近一点</strong></div><div class="art-tag three">低碳生活<strong>让资源继续发光</strong></div>
      </div>
    </section>
    <div class="stats-row">
      <div class="stat-card"><span class="stat-icon">♧</span><div><strong>校园循环</strong><small>让闲置发挥新价值</small></div></div>
      <div class="stat-card"><span class="stat-icon">⌖</span><div><strong>就近交易</strong><small>按校区发现好物</small></div></div>
      <div class="stat-card"><span class="stat-icon">♡</span><div><strong>收藏心动</strong><small>喜欢的好物不漏掉</small></div></div>
      <div class="stat-card"><span class="stat-icon">✦</span><div><strong>学生社区</strong><small>一起分享校园生活</small></div></div>
    </div>
    <section id="catalog">
      <div class="section-heading"><div><span class="eyebrow">FIND YOUR NEXT FAVORITE</span><h2>校园好物集</h2><p>每一件闲置，都可能是另一位同学正在寻找的宝藏。</p></div><a class="text-link" href="#/map">在地图上发现 ↗</a></div>
      <div class="category-row">${CATEGORIES.map(c=>`<button class="category-pill ${state.category===c?"active":""}" data-action="category" data-category="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="toolbar"><span class="result-count">找到 <strong>${data.total}</strong> 件校园好物</span>
        <div style="display:flex;gap:9px;flex-wrap:wrap"><select id="home-campus"><option value="全部校区">全部校区</option>${CAMPUSES.map(c=>`<option ${state.campus===c?"selected":""}>${c}</option>`).join("")}</select>
        <select id="home-sort"><option value="newest" ${state.sort==="newest"?"selected":""}>最新发布</option><option value="popular" ${state.sort==="popular"?"selected":""}>人气优先</option><option value="priceAsc" ${state.sort==="priceAsc"?"selected":""}>价格从低到高</option><option value="priceDesc" ${state.sort==="priceDesc"?"selected":""}>价格从高到低</option></select></div>
      </div>
      ${products.length?`<div class="product-grid">${products.map(productCard).join("")}</div>`:emptyState("暂时没有找到相关好物","试试更换关键词、分类或校区。","查看全部商品","/home")}
    </section>
  </div>`;
}
async function renderProduct(id){
  const p=await api(`/products/${id}`);
  const messages=p.messages||[];
  const isOwner=state.user&&p.seller?.id===state.user.id;
  return `<div class="container">
    <div style="font-size:11px;color:var(--muted);margin-bottom:17px"><a href="#/home">发现好物</a>　/　${esc(p.category)}　/　商品详情</div>
    <div class="detail-layout">
      <div><div class="detail-photo"><img src="${esc(imageUrl(p))}" alt="${esc(p.title)}" onerror="this.src='/images/headphones.svg'"></div>
        <div class="panel" style="margin-top:18px"><h3>商品介绍</h3><p class="detail-description">${esc(p.description)}</p></div>
        <div class="panel" style="margin-top:18px"><h3>同学留言 <span style="color:var(--muted);font-size:11px;font-weight:500">(${messages.length})</span></h3>
          <div class="message-list">${messages.length?messages.map(m=>`<div class="message-item"><span class="mini-avatar">${esc((m.sender?.name||"同").slice(0,1))}</span><div class="message-bubble"><strong>${esc(m.sender?.name||"同学")}</strong><small style="float:right">${dateText(m.createdAt)}</small><p>${esc(m.content)}</p></div></div>`).join(""):`<p style="color:var(--muted);font-size:12px">还没有留言，来做第一个交流的同学吧。</p>`}</div>
          <form class="message-form" data-form="message" data-id="${p.id}"><input name="content" maxlength="500" placeholder="${state.user?"问问卖家商品情况、交易时间…":"登录后可以给卖家留言"}" ${state.user?"":"disabled"} required><button class="btn btn-primary btn-small" ${state.user?"":"disabled"}>发送</button></form>
        </div>
      </div>
      <aside class="detail-panel">
        <span class="eyebrow">${esc(p.category)} · ${esc(p.itemCondition)}</span><h1>${esc(p.title)}</h1>
        <div class="detail-price">${money(p.price)} <small>校园转让价</small></div>
        <div class="detail-meta"><span class="meta-chip">${esc(p.campus)}</span><span class="meta-chip">◉ ${p.views} 次浏览</span><span class="meta-chip">${esc(p.itemCondition)}</span></div>
        <div class="seller-box"><span class="avatar">${esc((p.seller?.name||"同").slice(0,1))}</span><div><strong>${esc(p.seller?.name||"中大学生")}</strong><small>${esc(p.seller?.campus||p.campus)} · 校园用户</small></div><span style="margin-left:auto;color:var(--green);font-size:10px">● 在校社区</span></div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:7px">建议交易地点</div><div style="font-weight:700;font-size:13px">⌖ ${esc(p.meetupLocation)}</div>
        <div class="form-note">建议在校园公共区域当面验货、确认商品状态后完成交接。请勿提前向陌生人转账。</div>
        <div class="detail-actions">
          ${isOwner?`<button class="btn btn-ghost btn-block" data-action="remove-product" data-id="${p.id}" ${p.status!=="ACTIVE"?"disabled":""}>下架我的商品</button>`:
            `<button class="btn btn-primary" data-action="buy" data-id="${p.id}" ${p.status!=="ACTIVE"?"disabled":""}>${p.status==="RESERVED"?"已被预订":p.status==="SOLD"?"已售出":"立即购买"}</button>
             <button class="btn btn-ghost" data-action="favorite" data-id="${p.id}">${p.favorited?"♥ 已收藏":"♡ 收藏"}</button>`}
        </div>
        <p style="font-size:10px;color:#9aa69e;margin-top:15px">商品发布于 ${dateText(p.createdAt)} · 商品编号 #${p.id}</p>
      </aside>
    </div>
  </div>`;
}
function renderLogin(){
 return `<div class="auth-wrap"><aside class="auth-aside"><span class="eyebrow" style="color:#d6eadf">WELCOME BACK</span><h2>好久不见，<br>校园好物等你发现。</h2><p>登录拾光集，继续你的校园闲置循环之旅。让喜欢的东西找到下一位主人。</p><div class="auth-points"><span>✦ 同校交易，沟通更方便</span><span>♡ 收藏心动商品</span><span>⌖ 发现附近的校园好物</span></div></aside>
 <section class="auth-main"><h1>欢迎回来</h1><p>登录你的拾光集账号</p><form data-form="login">
  <div class="field"><label>校园邮箱</label><input type="email" name="email" placeholder="name@school.edu" required></div>
  <div class="field"><label>登录密码</label><input type="password" name="password" placeholder="请输入密码" required></div>
  <button class="btn btn-primary btn-block" type="submit">登录拾光集　→</button>
 </form><div class="form-note">演示账号：student1@demo.sysu.edu.cn<br>密码：Sysu@123456</div>
 <div class="auth-switch">还没有账号？ <a href="#/register">立即注册</a></div></section></div>`;
}
function renderRegister(){
 return `<div class="auth-wrap"><aside class="auth-aside"><span class="eyebrow" style="color:#d6eadf">JOIN THE CAMPUS LOOP</span><h2>让每一件好物，<br>都有下一站。</h2><p>加入中大校园闲置社区，发布你的闲置，也发现同学们正在转让的宝藏。</p><div class="auth-points"><span>✦ 学号唯一，账号专属</span><span>♧ 闲置循环，减少浪费</span><span>⌖ 按校区寻找交易地点</span></div></aside>
 <section class="auth-main"><h1>创建你的账号</h1><p>填写校园信息，加入拾光集</p><form data-form="register">
  <div class="form-grid"><div class="field"><label>昵称</label><input name="name" maxlength="60" placeholder="怎么称呼你？" required></div><div class="field"><label>学号</label><input name="studentNo" maxlength="30" placeholder="请输入学号" required></div></div>
  <div class="field"><label>校园邮箱</label><input type="email" name="email" placeholder="请输入常用邮箱" required></div>
  <div class="field"><label>所属校区</label><select name="campus" required>${CAMPUSES.map(c=>`<option>${c}</option>`).join("")}</select></div>
  <div class="field"><label>设置密码</label><input type="password" name="password" minlength="8" placeholder="至少 8 位字符" required></div>
  <div class="form-note">课程演示版：学号和邮箱唯一性校验已实现，暂未接入学校统一身份认证或真实邮箱验证码。请使用演示账号体验完整功能。</div>
  <button class="btn btn-primary btn-block" type="submit">创建账号　→</button>
 </form><div class="auth-switch">已经有账号？ <a href="#/login">返回登录</a></div></section></div>`;
}
async function renderProfile(tab){
 if(!state.user){go("/login");return "";}
 state.profileTab=tab||state.profileTab;
 const [summary,items]=await Promise.all([api("/users/me/summary"),api(state.profileTab==="favorites"?"/users/me/favorites":"/users/me/products")]);
 const listings=state.profileTab==="listings";
 return `<div class="container"><section class="profile-hero"><div class="profile-identity"><span class="avatar">${esc(state.user.name.slice(0,1))}</span><div><h1>${esc(summary.name)}</h1><p>${esc(summary.studentNo)}　·　${esc(summary.campus)}　·　拾光集校园用户</p></div></div>
 <div style="display:flex;align-items:center;gap:22px"><div class="profile-stats"><div><strong>${items.length}</strong><small>${listings?"我的发布":"我的收藏"}</small></div><div><strong>${dateText(summary.createdAt)}</strong><small>加入时间</small></div></div><button class="btn btn-ghost btn-small" data-action="logout">退出登录</button></div></section>
 <div class="tabs"><button class="tab ${listings?"active":""}" data-action="profile-tab" data-tab="listings">我的发布</button><button class="tab ${!listings?"active":""}" data-action="profile-tab" data-tab="favorites">我的收藏</button><a class="tab" href="#/orders">我的订单 →</a></div>
 ${items.length?`<div class="product-grid">${items.map(p=>productCard(p)+(!listings?"":`<div style="display:none"></div>`)).join("")}</div>`:emptyState(listings?"还没有发布商品":"还没有收藏商品",listings?"把暂时闲置的好物发布出来吧。":"遇到喜欢的商品，可以先收藏起来。",listings?"发布第一件闲置":"去发现好物",listings?"/publish":"/home")}
 </div>`;
}
function renderPublish(){
 if(!state.user){go("/login");return "";}
 return `<div class="container"><div class="section-heading"><div><span class="eyebrow">GIVE GOOD THINGS A SECOND LIFE</span><h2>发布一件闲置</h2><p>认真填写商品信息，让下一位主人更快找到它。</p></div><a class="text-link" href="#/profile?tab=listings">查看我的发布 →</a></div>
 <div class="publish-layout"><section class="panel"><form data-form="publish">
  <div class="field"><label>商品名称 *</label><input name="title" maxlength="100" placeholder="例如：iPad Air 5 64GB / 高等数学教材" required></div>
  <div class="form-grid"><div class="field"><label>商品分类 *</label><select name="category">${CATEGORIES.slice(1).map(c=>`<option>${c}</option>`).join("")}</select></div><div class="field"><label>商品成色 *</label><select name="itemCondition"><option>全新</option><option selected>九成新</option><option>八成新</option><option>七成新</option><option>有明显使用痕迹</option></select></div></div>
  <div class="form-grid"><div class="field"><label>转让价格（元） *</label><input type="number" name="price" min="0.01" step="0.01" placeholder="输入合理价格" required></div><div class="field"><label>所在校区 *</label><select name="campus">${CAMPUSES.map(c=>`<option ${state.user.campus===c?"selected":""}>${c}</option>`).join("")}</select></div></div>
  <div class="field"><label>建议交易地点 *</label><input name="meetupLocation" maxlength="120" placeholder="例如：南校园图书馆门口" required></div>
  <div class="field"><label>商品描述 *</label><textarea name="description" maxlength="3000" placeholder="介绍商品购买时间、使用情况、配件、瑕疵和交易注意事项…" required></textarea></div>
  <div class="field"><label>商品图片</label><label class="upload-box" for="product-image"><span id="upload-preview"><span style="font-size:28px">＋</span><strong>点击上传商品图片</strong><small>支持 JPG、PNG、WEBP，最大 5MB</small></span></label><input id="product-image" type="file" accept="image/*" style="display:none"><input type="hidden" name="imageUrl" id="image-url"></div>
  <button class="btn btn-primary btn-block" type="submit">发布商品　↗</button>
 </form></section><aside><div class="panel"><h3>发布小贴士</h3><div style="display:grid;gap:14px;color:#6f8178;font-size:12px;line-height:1.8"><div><b style="color:var(--ink)">01 · 图片真实</b><br>尽量上传清晰实拍图，瑕疵也请如实展示。</div><div><b style="color:var(--ink)">02 · 描述完整</b><br>写清楚型号、成色、配件和转让原因。</div><div><b style="color:var(--ink)">03 · 安全交易</b><br>优先选择校园公共区域当面验货和交接。</div></div></div><div class="preview-card" style="margin-top:15px"><img id="publish-preview-img" src="/images/tablet.svg" alt="商品预览"><h4>好物预览</h4><p>图片上传后将在这里展示。发布后即可在首页被其他同学发现。</p></div></aside></div></div>`;
}
async function renderMap(){
 const markers=await api("/map/markers");
 const filtered=state.mapCampus==="全部校区"?markers:markers.filter(p=>p.campus===state.mapCampus);
 return `<div class="container"><div class="section-heading"><div><span class="eyebrow">MEET AROUND YOUR CAMPUS</span><h2>校园地图 · 好物就在附近</h2><p>按照校区查看正在转让的商品，优先选择安全、公开的校园交易地点。</p></div><select id="map-campus"><option>全部校区</option>${CAMPUSES.map(c=>`<option ${state.mapCampus===c?"selected":""}>${c}</option>`).join("")}</select></div>
 <div class="map-layout"><div id="campus-map"></div><aside class="map-side"><h3 style="margin:0 0 5px">附近的好物 <span style="color:var(--muted);font-size:11px;font-weight:500">(${filtered.length})</span></h3><p style="font-size:10px;color:var(--muted);margin:0 0 8px">地图点位为校区级示意位置</p>
 ${filtered.length?filtered.map(p=>`<div class="map-list-item" data-action="open-product" data-id="${p.id}"><img src="${esc(imageUrl(p))}" alt=""><div style="min-width:0"><strong>${esc(p.title)}</strong><small>${esc(p.campus)} · ${esc(p.meetupLocation)}</small><br><b>${money(p.price)}</b></div></div>`).join(""):`<p style="font-size:12px;color:var(--muted)">该校区暂时没有在售商品。</p>`}
 </aside></div></div>`;
}
async function renderOrders(){
 if(!state.user){go("/login");return "";}
 const orders=await api("/orders?type="+state.orderTab);
 return `<div class="container"><div class="section-heading"><div><span class="eyebrow">YOUR CAMPUS TRADES</span><h2>我的订单</h2><p>从下单到线下交付，交易进度一目了然。</p></div></div>
 <div class="tabs"><button class="tab ${state.orderTab==="buy"?"active":""}" data-action="order-tab" data-tab="buy">我买到的</button><button class="tab ${state.orderTab==="sell"?"active":""}" data-action="order-tab" data-tab="sell">我卖出的</button></div>
 ${orders.length?orders.map(o=>`<article class="order-card"><div class="order-head"><span>订单编号 #${o.id}　·　${dateText(o.createdAt)}</span>${statusPill(o.status)}</div>
  <div class="order-product"><img src="${esc(o.product.imageUrl||"/images/headphones.svg")}" alt=""><div><strong>${esc(o.product.title)}</strong><small>${esc(o.product.campus)} · ${esc(o.product.meetupLocation)}</small><br><small>${state.orderTab==="buy"?"卖家":"买家"}：${esc(state.orderTab==="buy"?o.seller.name:o.buyer.name)}</small></div></div>
  <div class="order-foot"><div>订单金额　<strong>${money(o.amount)}</strong></div><div style="display:flex;gap:7px;flex-wrap:wrap">
   ${state.orderTab==="buy"&&o.status==="PENDING_PAYMENT"?`<button class="btn btn-primary btn-small" data-action="pay-order" data-id="${o.id}">去支付</button><button class="btn btn-ghost btn-small" data-action="cancel-order" data-id="${o.id}">取消订单</button>`:""}
   ${state.orderTab==="sell"&&o.status==="PAID"?`<button class="btn btn-primary btn-small" data-action="handover-order" data-id="${o.id}">确认已交付</button>`:""}
   ${state.orderTab==="buy"&&o.status==="DELIVERED"?`<button class="btn btn-primary btn-small" data-action="complete-order" data-id="${o.id}">确认收货</button>`:""}
  </div></div></article>`).join(""):emptyState("这里还没有订单","发现喜欢的商品，开启你的第一笔校园交易吧。","去逛逛","/home")}
 </div>`;
}
async function renderCheckout(id){
 if(!state.user){go("/login");return "";}
 const o=await api(`/orders/${id}`);
 return `<div class="container"><div class="section-heading"><div><span class="eyebrow">CHECKOUT</span><h2>确认订单</h2><p>课程演示环境仅模拟支付流程，不会产生真实扣款。</p></div></div>
 <div class="checkout-wrap"><section class="panel"><h3>商品信息</h3><div class="checkout-product"><img src="${esc(o.product.imageUrl||"/images/headphones.svg")}" alt=""><div><strong>${esc(o.product.title)}</strong><small style="display:block;color:var(--muted);margin-top:5px">${esc(o.product.campus)} · ${esc(o.product.meetupLocation)}</small></div></div>
 <div class="payment-method"><span class="payment-mark">✓</span><div><b>校园线下交易</b><small style="display:block;color:var(--muted)">请与卖家约定公共区域，当面验货并交接</small></div></div>
 <div class="form-note">模拟支付成功后，商品会进入“已预订”状态。卖家确认线下交付后，买家再确认收货，订单才会完成。</div></section>
 <aside class="panel"><h3>支付摘要</h3><div style="display:flex;justify-content:space-between;margin:18px 0;color:var(--muted);font-size:12px"><span>商品金额</span><b style="color:var(--ink)">${money(o.amount)}</b></div><div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:15px"><b>应付金额</b><strong style="font-size:24px;color:var(--green)">${money(o.amount)}</strong></div><div class="qr-placeholder"></div><p style="text-align:center;color:var(--muted);font-size:10px">演示二维码占位图 · 不可真实付款</p>
 <button class="btn btn-primary btn-block" data-action="pay-order" data-id="${o.id}" ${o.status!=="PENDING_PAYMENT"?"disabled":""}>模拟支付成功</button><button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="cancel-order" data-id="${o.id}">取消订单</button></aside></div></div>`;
}
async function renderAdmin(){
 if(!state.user){go("/login");return "";}
 if(state.user.role!=="ADMIN")return `<div class="container">${emptyState("没有管理权限","该页面仅对平台管理员开放。","返回首页","/home")}</div>`;
 const overview=await api("/admin/overview");
 let content="";
 if(state.adminTab==="products"){
  const rows=await api("/admin/products");
  content=`<div class="table-wrap"><table><thead><tr><th>商品</th><th>发布者</th><th>价格</th><th>校区</th><th>状态</th><th>操作</th></tr></thead><tbody>${rows.map(p=>`<tr><td><b>${esc(p.title)}</b><br><small>#${p.id}</small></td><td>${esc(p.seller.name)}</td><td>${money(p.price)}</td><td>${esc(p.campus)}</td><td>${statusPill(p.status)}</td><td><button class="btn btn-ghost btn-small" data-action="admin-product" data-id="${p.id}" data-status="${p.status==="REMOVED"?"ACTIVE":"REMOVED"}">${p.status==="REMOVED"?"恢复上架":"下架"}</button></td></tr>`).join("")}</tbody></table></div>`;
 }else if(state.adminTab==="users"){
  const rows=await api("/admin/users");
  content=`<div class="table-wrap"><table><thead><tr><th>用户</th><th>学号</th><th>邮箱</th><th>校区</th><th>角色</th><th>状态</th><th>操作</th></tr></thead><tbody>${rows.map(u=>`<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.studentNo)}</td><td>${esc(u.email)}</td><td>${esc(u.campus)}</td><td>${statusName(u.role)}</td><td>${statusPill(u.status)}</td><td>${u.role==="ADMIN"?"—":`<button class="btn btn-ghost btn-small" data-action="admin-user" data-id="${u.id}" data-status="${u.status==="BLOCKED"?"ACTIVE":"BLOCKED"}">${u.status==="BLOCKED"?"解除限制":"限制账号"}</button>`}</td></tr>`).join("")}</tbody></table></div>`;
 }else{
  const rows=await api("/admin/orders");
  content=`<div class="table-wrap"><table><thead><tr><th>订单编号</th><th>商品</th><th>买家</th><th>卖家</th><th>金额</th><th>状态</th></tr></thead><tbody>${rows.map(o=>`<tr><td>#${o.id}</td><td>${esc(o.product.title)}</td><td>${esc(o.buyer.name)}</td><td>${esc(o.seller.name)}</td><td>${money(o.amount)}</td><td>${statusPill(o.status)}</td></tr>`).join("")}</tbody></table></div>`;
 }
 return `<div class="container"><div class="section-heading"><div><span class="eyebrow">PLATFORM CONTROL CENTER</span><h2>拾光集 · 管理后台</h2><p>平台运行概览与内容管理。</p></div><span class="status-pill">ADMIN MODE</span></div>
 <div class="admin-stats"><div class="admin-stat"><small>注册用户</small><strong>${overview.users}</strong></div><div class="admin-stat"><small>商品总数</small><strong>${overview.products}</strong></div><div class="admin-stat"><small>当前在售</small><strong>${overview.activeProducts}</strong></div><div class="admin-stat"><small>交易订单</small><strong>${overview.orders}</strong></div></div>
 <div class="tabs"><button class="tab ${state.adminTab==="products"?"active":""}" data-action="admin-tab" data-tab="products">商品管理</button><button class="tab ${state.adminTab==="users"?"active":""}" data-action="admin-tab" data-tab="users">用户管理</button><button class="tab ${state.adminTab==="orders"?"active":""}" data-action="admin-tab" data-tab="orders">订单管理</button></div>
 ${content}</div>`;
}
function routeInfo(){
 const raw=location.hash.slice(1)||"/home";const q=raw.indexOf("?");
 return {path:q>=0?raw.slice(0,q):raw,query:new URLSearchParams(q>=0?raw.slice(q+1):"")};
}
async function render(){
 renderHeader();renderFooter();
 const app=$("#app");app.innerHTML=`<div class="loading-state"><div class="loader"></div><p>正在加载…</p></div>`;
 const {path,query}=routeInfo();
 try{
  let html="";
  if(path==="/home"||path==="/")html=await renderHome();
  else if(path==="/login")html=renderLogin();
  else if(path==="/register")html=renderRegister();
  else if(path.startsWith("/product/"))html=await renderProduct(path.split("/")[2]);
  else if(path==="/profile")html=await renderProfile(query.get("tab")||state.profileTab);
  else if(path==="/publish")html=renderPublish();
  else if(path==="/map")html=await renderMap();
  else if(path==="/orders")html=await renderOrders();
  else if(path.startsWith("/checkout/"))html=await renderCheckout(path.split("/")[2]);
  else if(path==="/admin")html=await renderAdmin();
  else html=`<div class="container">${emptyState("页面不存在","请返回首页继续浏览。","返回首页","/home")}</div>`;
  app.innerHTML=html;
  if(path==="/map")initMap();
 }catch(err){
  app.innerHTML=`<div class="container">${emptyState("页面加载遇到问题",err.message||"请稍后重试。","返回首页","/home")}</div>`;
 }
}
function initMap(){
 const el=$("#campus-map");if(!el)return;
 if(!window.L){el.innerHTML="<div style='padding:30px;color:#71847a'>地图服务暂时不可用，请查看右侧商品列表。</div>";return;}
 const center=[23.0983,113.2970];
 const map=L.map(el,{scrollWheelZoom:false}).setView(center,11);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
 api("/map/markers").then(markers=>{
  const visible=state.mapCampus==="全部校区"?markers:markers.filter(p=>p.campus===state.mapCampus);
  visible.forEach(p=>{
   if(!p.latitude||!p.longitude)return;
   const marker=L.marker([p.latitude,p.longitude]).addTo(map);
   marker.bindPopup(`<b>${esc(p.title)}</b><br>${money(p.price)}<br><a href="#/product/${p.id}">查看商品 →</a>`);
  });
  if(visible.length){const group=L.featureGroup(visible.filter(p=>p.latitude&&p.longitude).map(p=>L.marker([p.latitude,p.longitude])));if(group.getLayers().length)map.fitBounds(group.getBounds().pad(.18));}
 }).catch(()=>{});
 setTimeout(()=>map.invalidateSize(),120);
}
async function requireLogin(){if(!state.user){go("/login");toast("请先登录后再操作");return false;}return true;}
document.addEventListener("click",async e=>{
 const el=e.target.closest("[data-action]");if(!el)return;
 const action=el.dataset.action;const id=el.dataset.id;
 try{
  if(action==="navigate"){go(el.dataset.path);return;}
  if(action==="logout"){await api("/auth/logout",{method:"POST"});state.user=null;toast("已退出登录");go("/home");return;}
  if(action==="scroll-catalog"){e.preventDefault();$("#catalog")?.scrollIntoView({behavior:"smooth"});return;}
  if(action==="open-product"){if(e.target.closest("button"))return;go(`/product/${id}`);return;}
  if(action==="category"){state.category=el.dataset.category;go("/home");await render();return;}
  if(action==="favorite"){
   e.stopPropagation();if(!await requireLogin())return;
   const result=await api(`/products/${id}/favorite`,{method:"POST"});toast(result.message);await render();return;
  }
  if(action==="buy"){
   if(!await requireLogin())return;
   const order=await api("/orders",{method:"POST",body:{productId:Number(id)}});
   go(`/checkout/${order.id}`);return;
  }
  if(action==="remove-product"){
   if(!confirm("确定下架这件商品吗？"))return;
   await api(`/products/${id}`,{method:"DELETE"});toast("商品已下架");go("/profile?tab=listings");return;
  }
  if(action==="profile-tab"){state.profileTab=el.dataset.tab;go(`/profile?tab=${state.profileTab}`);return;}
  if(action==="order-tab"){state.orderTab=el.dataset.tab;await render();return;}
  if(action==="admin-tab"){state.adminTab=el.dataset.tab;await render();return;}
  if(action==="pay-order"){await api(`/orders/${id}/pay`,{method:"POST"});toast("模拟支付成功");go("/orders");return;}
  if(action==="handover-order"){await api(`/orders/${id}/handover`,{method:"POST"});toast("已确认线下交付");await render();return;}
  if(action==="complete-order"){await api(`/orders/${id}/complete`,{method:"POST"});toast("交易已完成，感谢使用拾光集");await render();return;}
  if(action==="cancel-order"){if(!confirm("确定取消这笔待支付订单吗？"))return;await api(`/orders/${id}/cancel`,{method:"POST"});toast("订单已取消");go("/orders");return;}
  if(action==="admin-product"){await api(`/admin/products/${id}/status`,{method:"PATCH",body:{status:el.dataset.status}});toast("商品状态已更新");await render();return;}
  if(action==="admin-user"){await api(`/admin/users/${id}/status`,{method:"PATCH",body:{status:el.dataset.status}});toast("用户状态已更新");await render();return;}
 }catch(err){toast(err.message,true);}
});
document.addEventListener("change",async e=>{
 if(e.target.id==="header-campus"){state.campus=e.target.value;go("/home");await render();}
 if(e.target.id==="home-campus"){state.campus=e.target.value;await render();}
 if(e.target.id==="home-sort"){state.sort=e.target.value;await render();}
 if(e.target.id==="map-campus"){state.mapCampus=e.target.value;await render();}
 if(e.target.id==="product-image"){
  const file=e.target.files?.[0];if(!file)return;
  if(file.size>5*1024*1024){toast("图片不能超过 5MB",true);return;}
  const preview=$("#upload-preview");const img=$("#publish-preview-img");
  const local=URL.createObjectURL(file);preview.innerHTML=`<img src="${local}" alt="上传预览"><strong>正在上传图片…</strong>`;
  try{
   const form=new FormData();form.append("file",file);
   const res=await fetch(API+"/uploads",{method:"POST",body:form,credentials:"same-origin"});
   const data=await res.json();if(!res.ok)throw new Error(data.message||"上传失败");
   $("#image-url").value=data.url;img.src=data.url;preview.innerHTML=`<img src="${data.url}" alt="已上传图片"><strong>图片上传成功，可继续填写商品信息</strong>`;
   toast("图片上传成功");
  }catch(err){preview.innerHTML=`<span style="font-size:28px">＋</span><strong>点击重新上传</strong>`;toast(err.message,true);}
 }
});
document.addEventListener("submit",async e=>{
 const form=e.target.closest("form[data-form]");if(!form)return;
 e.preventDefault();const type=form.dataset.form;const fd=new FormData(form);const data=Object.fromEntries(fd.entries());
 try{
  if(type==="login"){
   state.user=await api("/auth/login",{method:"POST",body:data});toast("登录成功，欢迎回来");go("/home");return;
  }
  if(type==="register"){
   state.user=await api("/auth/register",{method:"POST",body:data});toast("注册成功，欢迎加入拾光集");go("/home");return;
  }
  if(type==="publish"){
   data.price=Number(data.price);await api("/products",{method:"POST",body:data});toast("商品发布成功");go("/profile?tab=listings");return;
  }
  if(type==="message"){
   await api(`/products/${form.dataset.id}/messages`,{method:"POST",body:{content:data.content}});toast("留言已发送");await render();return;
  }
  if(type==="global-search"){
   state.keyword=data.keyword.trim();state.category="全部";go("/home");await render();return;
  }
 }catch(err){toast(err.message,true);}
});
document.addEventListener("submit",e=>{
 if(e.target.id==="global-search"){
  e.preventDefault();const fd=new FormData(e.target);state.keyword=String(fd.get("keyword")||"").trim();state.category="全部";go("/home");render().catch(err=>toast(err.message,true));
 }
});
window.addEventListener("hashchange",()=>render());
async function boot(){
 try{state.user=await api("/auth/me");}catch(_){state.user=null;}
 await render();
}
boot();


// ===== Campus Market redesign: welcome / hub / community / market / My World =====
Object.assign(state, {
  marketCategory: "全部", marketSort: "newest", marketCondition: "全部成色", minPrice: "", maxPrice: "",
  marketKeyword: "", marketCampus: "全部校区", myWorldTab: "posts", chatUserId: null,
  storyViewerId: null,
  scheduleEntries: []
});

const COMMUNITY_DEMO_IMAGES = [
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&q=85",
  "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=1200&q=85",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=85"
];
function avatarMarkup(user, extra="") {
  const url = user?.avatarUrl;
  return url ? `<img class="avatar-photo ${extra}" src="${esc(url)}" alt="${esc(user?.name||"用户")}" onerror="this.style.display='none'">` : `<span class="avatar-fallback ${extra}">${esc((user?.name||"同").slice(0,1))}</span>`;
}
function relativeTime(value) {
  if (!value) return "刚刚";
  const diff = Math.max(0, Date.now() - new Date(value).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return `${days} 天前`;
}
function socialSidebar(active="community") {
  return `<aside class="social-sidebar">
    <a class="social-brand" href="#/home"><span class="brand-wave">⌁</span><span>CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></span></a>
    <nav class="social-nav">
      <a href="#/home"><span>⌂</span>Home</a>
      <a class="${active==="community"?"active":""}" href="#/community"><span>◉</span>Community</a>
      <a class="${active==="market"?"active":""}" href="#/market"><span>▢</span>Market</a>
      <a class="${active==="my-world"?"active":""}" href="#/my-world"><span>♙</span>My World</a>
      <div class="social-nav-sep"></div>
      <a href="#/messages"><span>✉</span>Messages</a>
      <a href="#/notifications"><span>♧</span>Notifications</a>
      <a href="#/settings"><span>⚙</span>Settings</a>
    </nav>
    <div class="sidebar-bottom">A LITTLE CAMPUS,<br>A LOT TO SHARE.</div>
  </aside>`;
}
function socialTopActions() {
  return `<div class="social-top-actions"><a href="#/community" aria-label="Search">⌕</a><a href="#/messages" aria-label="Messages">♧</a><a href="#/my-world" class="top-avatar">${avatarMarkup(state.user||{name:"U"})}</a></div>`;
}
function productCard(p) {
  return `<article class="product-card market-product-card" data-action="open-product" data-id="${p.id}">
    <div class="product-image"><img src="${esc(imageUrl(p))}" alt="${esc(p.title)}" loading="lazy" onerror="this.src='/images/headphones.svg'">
      <span class="product-badge">${esc(p.itemCondition||"校园好物")}</span>
      <button class="favorite-btn ${p.favorited?"active":""}" data-action="favorite" data-id="${p.id}" aria-label="收藏">${p.favorited?"♥":"♡"}</button>
    </div>
    <div class="product-info"><h3 class="product-title">${esc(p.title)}</h3>
      <div class="product-price">${money(p.price)}</div>
      <div class="market-seller-line"><span class="mini-avatar">${esc((p.seller?.name||"同").slice(0,1))}</span><span>${esc(p.seller?.name||"中大学生")}</span><span class="seller-campus">⌖ ${esc(p.campus||p.seller?.campus||"")}</span></div>
    </div></article>`;
}

// Market 专用商品卡片
function marketProductCard(p) {
    const photo = marketProductPhoto(p);

    const photoClass =
        photo.fit === "contain"
            ? " market-photo-contain"
            : "";

    return `
    <article
      class="product-card market-product-card"
      data-action="open-product"
      data-id="${p.id}"
    >
      <div class="product-image">

        <img
          class="market-product-photo${photoClass}"
          src="${esc(photo.src)}"
          alt="${esc(p.title)}"
          loading="lazy"
          onerror="this.onerror=null;this.src='/images/headphones.svg'"
        >

        <span class="product-badge">
          ${esc(p.itemCondition || "校园好物")}
        </span>

        <button
          class="favorite-btn ${p.favorited ? "active" : ""}"
          data-action="favorite"
          data-id="${p.id}"
          aria-label="收藏"
        >
          ${p.favorited ? "♥" : "♡"}
        </button>

      </div>

      <div class="product-info">

        <h3 class="product-title">
          ${esc(p.title)}
        </h3>

        <div class="product-price">
          ${money(p.price)}
        </div>

        <div class="market-seller-line">

          <span class="mini-avatar">
            ${esc((p.seller?.name || "同").slice(0, 1))}
          </span>

          <span>
            ${esc(p.seller?.name || "中大学生")}
          </span>

          <span class="seller-campus">
            ⌖ ${esc(p.campus || p.seller?.campus || "")}
          </span>

        </div>

      </div>
    </article>
  `;
}

function renderHeader() {
  const header = $("#site-header");
  const {path} = routeInfo();
  const blank = ["/welcome","/login","/register","/home","/market","/community","/my-world","/messages","/settings","/notifications"].includes(path);
  if (blank) { header.innerHTML = ""; header.className = "header-hidden"; return; }
  header.className = "";
  header.innerHTML = `<div class="header-inner redesigned-header">
    <a class="brand" href="#/home"><span class="brand-wave">⌁</span><span class="brand-copy"><strong>CAMPUS MARKET</strong><small>SUN YET-SEN UNIVERSITY</small></span></a>
    <nav class="main-nav"><a href="#/home">Home</a><a href="#/community">Community</a><a href="#/market">Market</a><a href="#/my-world">My World</a><a href="#/map">Map</a><a href="#/orders">Orders</a>${state.user?.role==="ADMIN"?`<a href="#/admin">Admin</a>`:""}</nav>
    <div class="header-actions"><a class="header-icon" href="#/messages" aria-label="Messages">✉</a><a class="header-icon" href="#/notifications" aria-label="Notifications">♧</a>
      ${state.user?`<a class="user-chip" href="#/my-world">${avatarMarkup(state.user)}<span>${esc(state.user.name)}</span></a>`:`<a class="btn btn-ghost btn-small" href="#/login">Log in</a>`}
    </div></div>`;
}
function renderFooter() {
  const {path} = routeInfo();
  const hidden = ["/welcome","/login","/register","/home","/community","/my-world","/messages","/settings","/notifications","/market","/market/browse"].includes(path);
  $("#site-footer").innerHTML = hidden ? "" : `<div class="site-footer redesigned-footer"><div class="footer-inner"><div class="footer-brand">CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></div><div class="footer-links"><a href="#/community">Community</a><a href="#/market">Market</a><a href="#/my-world">My World</a></div><div class="footer-note">A campus space for sharing and exchange.</div></div></div>`;
}
function animatedLetters(text, lineClass="") {
  return [...text].map((ch,i)=>`<span class="letter ${lineClass}" style="--letter-index:${i}">${ch===" "?"&nbsp;":esc(ch)}</span>`).join("");
}
function renderWelcome() {
  return `<section class="welcome-screen"><canvas id="ascii-ocean" aria-hidden="true"></canvas>
    <a class="welcome-brand" href="#/welcome"><span class="brand-wave">⌁</span><span>CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></span></a>
    <div class="welcome-center"><h1>WELCOME BACK</h1><div class="welcome-kicker">SUN YET-SEN UNIVERSITY</div><p class="welcome-subtitle">A little campus, a lot to share.</p>
      <div class="ocean-mode-caption" id="ocean-mode-caption">SEARCH · A LITTLE OCEAN</div>
      ${state.user?`<div class="welcome-card welcome-signed"><p>Welcome back, ${esc(state.user.name)}.</p><a class="btn btn-dark btn-block" href="#/home">ENTER CAMPUS MARKET　→</a><button class="text-button" data-action="logout">Sign out</button></div>`:
      `<form class="welcome-card" data-form="login"><div class="welcome-card-brand">CAMPUS MARKET</div><div class="field"><label>Email / Username</label><input type="email" name="email" placeholder="name@sysu.edu.cn" required></div><div class="field"><label>Password</label><input type="password" name="password" placeholder="Enter your password" required></div><div class="welcome-form-meta"><label><input type="checkbox" name="remember"> Remember me</label><span>SYSU STUDENT SPACE</span></div><button class="btn btn-dark btn-block" type="submit">LOG IN　→</button><a class="btn btn-outline btn-block" href="#/register">SIGN UP</a><p class="demo-hint">Demo: student1@demo.sysu.edu.cn · Sysu@123456</p></form>`}
    </div>
    <div class="ocean-dock" id="ocean-dock">
      <button class="ocean-dock-toggle" type="button" data-ocean-action="panel" aria-expanded="false" aria-controls="ocean-panel"><span class="ocean-live-dot"></span><span>OCEAN CONTROLS</span><span class="ocean-toggle-mark">⌃</span></button>
      <div class="ocean-panel" id="ocean-panel" hidden>
        <div class="ocean-panel-heading"><span>OCEAN SETTINGS</span><button type="button" data-ocean-action="panel-close" aria-label="Close">×</button></div>
        <div class="ocean-control-row"><label for="ocean-mode">INTERFACE</label><button id="ocean-mode" type="button" data-ocean-action="mode">SEARCH ↻</button></div>
        <div class="ocean-control-row"><label for="ocean-style">TEXTURE</label><select id="ocean-style"><option value="ascii">ASCII</option><option value="type">TYPE</option><option value="dots">DOTS</option><option value="block">BLOCK</option><option value="geo">GEO</option><option value="lines">LINES</option><option value="hanzi">HANZI</option></select></div>
        <div class="ocean-control-row"><label for="ocean-species">SPECIES</label><select id="ocean-species"><option value="0">Manta ray</option><option value="1">Whale shark</option><option value="2">Ocean sunfish</option><option value="3">Grey shark</option><option value="4">Hammerhead</option><option value="5">Great hammerhead</option><option value="6">Tiger shark</option><option value="7">Zebra shark</option><option value="8">Thresher shark</option><option value="9">Mackerel shark</option><option value="10">Nurse shark</option></select></div>
        <div class="ocean-control-row ocean-speed-row"><label for="ocean-speed">SWIM SPEED <output id="ocean-speed-value">0.65×</output></label><input id="ocean-speed" type="range" min="0.25" max="1.5" step="0.05" value="0.65"></div>
        <div class="ocean-control-actions"><button type="button" data-ocean-action="pause">PAUSE</button><button type="button" data-ocean-action="add-fish">＋ ADD FISH</button><button type="button" data-ocean-action="theme">DARK MODE</button></div>
        <p class="ocean-shortcuts">M mode · T texture · Space pause · D theme · click the water for ripples</p>
      </div>
    </div>
    <div class="welcome-foot"><span>ONE THING AT A TIME.</span><span>EST. SUN YAT-SEN UNIVERSITY</span></div></section>`;
}
function renderRegister() {
  return `<section class="register-screen"><a class="welcome-brand" href="#/welcome"><span class="brand-wave">⌁</span><span>CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></span></a><div class="register-card"><span class="eyebrow">JOIN THE CAMPUS</span><h1>Create your account</h1><p>成为校园集市的一员。</p><form data-form="register"><div class="form-grid"><div class="field"><label>昵称</label><input name="name" maxlength="60" placeholder="怎么称呼你？" required></div><div class="field"><label>学号</label><input name="studentNo" maxlength="30" placeholder="请输入学号" required></div></div><div class="field"><label>校园邮箱</label><input type="email" name="email" placeholder="请输入邮箱" required></div><div class="field"><label>所属校区</label><select name="campus">${CAMPUSES.map(c=>`<option>${c}</option>`).join("")}</select></div><div class="field"><label>设置密码</label><input type="password" name="password" minlength="8" placeholder="至少 8 位字符" required></div><button class="btn btn-dark btn-block">CREATE ACCOUNT　→</button></form><div class="auth-switch">已经有账号？ <a href="#/welcome">Log in</a></div></div></section>`;
}
function renderHome() {
  return `<section class="hub-page"><div class="hub-top"><a class="welcome-brand" href="#/home"><span class="brand-wave">⌁</span><span>CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></span></a><div>${state.user?`<span class="hub-greeting">WELCOME, ${esc(state.user.name.toUpperCase())}</span>`:`<a href="#/welcome">LOG IN</a>`}</div></div>
    <div class="hub-intro"><span class="eyebrow">A CAMPUS SPACE FOR EVERYONE</span><h1>Find your people.<br><em>Find your next favorite.</em></h1><p>在中大的校园里，分享生活、交换好物，也遇见新的朋友。</p></div>
    <div class="hub-grid"><a class="hub-card community-hub" href="#/community"><div class="hub-card-top"><span>01 / CONNECT</span><span>↗</span></div><div class="hub-card-visual"><span class="hub-orbit"></span><span class="hub-spark">✳</span><span class="hub-word">COMMUNITY</span></div><div><h2>Community</h2><p>校园动态、灵感分享、求助与交流。<br>让每一个小小的想法都有人回应。</p></div></a>
      <a class="hub-card market-hub" href="#/market"><div class="hub-card-top"><span>02 / EXCHANGE</span><span>↗</span></div><div class="hub-card-visual"><span class="hub-lamp-mini blue"></span><span class="hub-lamp-mini yellow"></span><span class="hub-lamp-mini coral"></span><span class="hub-lamp-mini pink"></span><span class="hub-word">MARKET</span></div><div><h2>Market</h2><p>发现校园好物，给闲置物品一个新归宿。<br>Find something. Give something.</p></div></a>
      <a class="hub-card world-hub" href="#/my-world"><div class="hub-card-top"><span>03 / YOUR SPACE</span><span>↗</span></div><div class="hub-card-visual"><span class="world-circle">MY<br>WORLD</span><span class="world-star">✧</span></div><div><h2>My World</h2><p>整理你的动态、收藏、闲置和私信。<br>一个属于自己的校园小空间。</p></div></a></div>
    <div class="hub-bottom"><span>MAKE ROOM FOR GOOD THINGS.</span><span>中山大学 · SUN YAT-SEN UNIVERSITY</span></div></section>`;
}
function renderMarketLanding() {
  return `<section class="market-landing"><div class="market-landing-top"><a class="welcome-brand" href="#/home"><span class="brand-wave">⌁</span><span>CAMPUS MARKET<small>SUN YET-SEN UNIVERSITY</small></span></a><div class="landing-actions"><a href="#/messages">✉</a><a href="#/my-world">${avatarMarkup(state.user||{name:"U"})}</a></div></div>
    <div class="lamp-stage"><div class="lamp lamp-blue"><i></i><b></b><em></em></div><div class="lamp lamp-yellow"><i></i><b></b><em></em></div><div class="lamp lamp-coral"><i></i><b></b><em></em></div><div class="lamp lamp-pink"><i></i><b></b><em></em></div>
      <div class="market-words"><div class="market-word-line line-one">${animatedLetters("FIND SOMETHING","first-line")}</div><div class="market-word-line line-two">${animatedLetters("GIVE SOMETHING","second-line")}</div></div>
    </div><a class="enter-market" href="#/market/browse">Enter Market <span>→</span></a><div class="market-landing-foot"><span>GOOD THINGS DESERVE ANOTHER LIFE.</span><span>SYSU CAMPUS EXCHANGE</span></div></section>`;
}

async function renderMarketBrowse() {
    const params = new URLSearchParams();

    if (state.marketKeyword) {
        params.set("keyword", state.marketKeyword);
    }

    if (state.marketCategory !== "全部") {
        params.set("category", state.marketCategory);
    }

    if (state.marketCampus !== "全部校区") {
        params.set("campus", state.marketCampus);
    }

    if (state.marketCondition !== "全部成色") {
        params.set("condition", state.marketCondition);
    }

    if (state.minPrice) {
        params.set("minPrice", state.minPrice);
    }

    if (state.maxPrice) {
        params.set("maxPrice", state.maxPrice);
    }

    params.set("sort", state.marketSort);
    params.set("size", "40");

    const data = await api("/products?" + params.toString());
    const products = data.items || [];

    const cats = [
        "全部",
        "数码电子",
        "宿舍家具",
        "生活用品",
        "书籍教材",
        "运动户外",
        "其他闲置"
    ];

    return `
    <div class="market-browse-page">

      <div class="market-browse-heading">
        <div>
          <span class="eyebrow">THE CAMPUS MARKETPLACE</span>
          <h1>Find something you love.</h1>
        </div>

        <a class="btn btn-soft" href="#/publish">
          ＋ Sell an item
        </a>
      </div>

      <form class="market-searchbar" id="market-search">
        <span>⌕</span>

        <input
          name="keyword"
          value="${esc(state.marketKeyword)}"
          placeholder="Search for items, brands, or keywords"
        >

        <button type="submit">Search</button>
      </form>

      <div class="market-category-row">
        ${cats.map(c => `
          <button
            class="market-category ${state.marketCategory === c ? "active" : ""}"
            data-action="market-category"
            data-category="${esc(c)}"
          >
            ${esc(
        c === "数码电子" ? "Electronics" :
            c === "宿舍家具" ? "Furniture" :
                c === "生活用品" ? "Daily essentials" :
                    c === "书籍教材" ? "Books & stationery" :
                        c === "运动户外" ? "Sports & outdoors" :
                            c === "其他闲置" ? "Others" :
                                "All items"
    )}
          </button>
        `).join("")}
      </div>

      <div class="market-filter-row">

        <div class="sort-group">
          <span>Sort by:</span>

          <select id="market-sort">

            <option value="newest"
              ${state.marketSort === "newest" ? "selected" : ""}>
              Newest
            </option>

            <option value="oldest"
              ${state.marketSort === "oldest" ? "selected" : ""}>
              Oldest
            </option>

            <option value="priceAsc"
              ${state.marketSort === "priceAsc" ? "selected" : ""}>
              Price: Low to high
            </option>

            <option value="priceDesc"
              ${state.marketSort === "priceDesc" ? "selected" : ""}>
              Price: High to low
            </option>

            <option value="popular"
              ${state.marketSort === "popular" ? "selected" : ""}>
              Most viewed
            </option>

          </select>
        </div>

        <div class="filter-group">

          <label>
            Condition

            <select id="market-condition">
              <option>全部成色</option>

              ${["全新", "九成新", "八成新", "七成新", "有明显使用痕迹"]
        .map(v => `
                  <option ${state.marketCondition === v ? "selected" : ""}>
                    ${v}
                  </option>
                `).join("")}

            </select>
          </label>

          <label>
            Campus

            <select id="market-campus">
              <option>全部校区</option>

              ${CAMPUSES.map(c => `
                <option ${state.marketCampus === c ? "selected" : ""}>
                  ${c}
                </option>
              `).join("")}

            </select>
          </label>

          <label>
            Price

            <input
              id="market-min"
              type="number"
              min="0"
              placeholder="¥ Min"
              value="${esc(state.minPrice)}"
            >

            <span>—</span>

            <input
              id="market-max"
              type="number"
              min="0"
              placeholder="¥ Max"
              value="${esc(state.maxPrice)}"
            >
          </label>

          <button
            class="filter-apply"
            data-action="apply-market-filter"
          >
            Apply
          </button>

        </div>
      </div>

      <div class="market-result-head">
        <span>${data.total} items found</span>
        <span>校园内见面交易 · 同学之间的闲置循环</span>
      </div>

      ${
        products.length
            ? `
            <div class="product-grid market-product-grid">
              ${products.map(marketProductCard).join("")}
            </div>
          `
            : emptyState(
                "No items found",
                "换一个关键词或调整筛选条件，再看看吧。",
                "Clear filters",
                "/market/browse"
            )
    }

    </div>
  `;
}

async function renderCommunity() {
  if(!state.user){go("/welcome");return "";}
  const [posts,stories,suggestions]=await Promise.all([api("/community/posts"),api("/community/stories"),api("/community/suggestions")]);
  const storyItems=stories.map(s=>`<button class="story-item" data-action="story-open" data-id="${s.id}"><span class="story-ring"><span class="story-avatar">${s.imageUrl?`<img src="${esc(s.imageUrl)}" alt="">`:avatarMarkup(s.user)}</span></span><span>${esc(s.user.name)}</span></button>`).join("");
  const postItems=posts.map(p=>`<article class="post-card"><div class="post-head"><a class="post-user" href="#/community/user/${p.author.id}">${avatarMarkup(p.author)}<span><strong>${esc(p.author.name)}</strong><small>${esc(p.author.campus||"SUN YET-SEN UNIVERSITY")} · ${relativeTime(p.createdAt)}</small></span></a><button class="icon-button" aria-label="More">···</button></div>
    ${p.imageUrl?`<div class="post-image"><img src="${esc(p.imageUrl)}" alt="社区动态图片" loading="lazy"></div>`:""}
    <div class="post-actions"><button class="post-action ${p.liked?"liked":""}" data-action="post-like" data-id="${p.id}">${p.liked?"♥":"♡"}</button><button class="post-action" data-action="focus-comment" data-id="${p.id}">○</button><button class="post-action" data-action="message-user" data-id="${p.author.id}">↗</button><button class="post-action save-action ${p.favorited?"saved":""}" data-action="post-favorite" data-id="${p.id}">${p.favorited?"▣":"♧"}</button></div>
    <div class="post-copy"><strong>${Number(p.likes||0)} likes</strong><p><b>${esc(p.author.name)}</b> ${esc(p.content||"")}</p>${p.commentsCount?`<button class="view-comments" data-action="focus-comment" data-id="${p.id}">View all ${p.commentsCount} comments</button>`:""}
      <div class="post-comments">${(p.comments||[]).map(c=>`<p><b>${esc(c.author.name)}</b> ${esc(c.content)}</p>`).join("")}</div>
      <form class="comment-form" data-form="post-comment" data-id="${p.id}"><input name="content" maxlength="500" placeholder="Add a comment…" required><button>Post</button></form><small class="post-time">${relativeTime(p.createdAt)}</small></div></article>`).join("");
  const suggestionItems=suggestions.map(u=>`<div class="suggestion-row">${avatarMarkup(u)}<span><b>${esc(u.name)}</b><small>${esc(u.campus||"SYSU student")}</small></span><button data-action="follow-user" data-id="${u.id}">${u.following?"Following":"Follow"}</button></div>`).join("");
  return `<div class="social-layout">${socialSidebar("community")}<main class="community-main"><div class="community-topline"><span>Community</span>${socialTopActions()}</div>
    <section class="stories-strip"><button class="story-item your-story" data-action="story-create"><span class="story-ring own-ring"><span class="story-avatar">${avatarMarkup(state.user)}</span><i>＋</i></span><span>Your story</span></button>${storyItems}</section>
    <input id="story-image-file" type="file" accept="image/*" hidden><section class="create-post-card"><div class="create-post-top">${avatarMarkup(state.user)}<button data-action="focus-create-post">Share something with campus…</button></div><form data-form="create-post" class="create-post-form"><textarea name="content" maxlength="2000" placeholder="What's happening on campus?" rows="2"></textarea><div class="create-post-tools"><label class="upload-inline" for="community-image-file">▧ Photo</label><input id="community-image-file" type="file" accept="image/*" hidden><input type="hidden" name="imageUrl" id="community-image-url"><span id="community-upload-status"></span><button class="btn btn-dark btn-small" type="submit">Share</button></div></form></section>
    <div class="feed-heading"><h2>Campus moments</h2><span>Stories from your community</span></div>${postItems||emptyState("No posts yet","Be the first to share something with your campus.","Create a post","/community")}</main>
    <aside class="community-right"><div class="right-profile">${avatarMarkup(state.user)}<span><b>${esc(state.user.name)}</b><small>${esc(state.user.campus||"Sun Yat-sen University")}</small></span><a href="#/my-world">Switch</a></div><div class="suggestions-head"><b>Suggested for you</b><a href="#/community">See all</a></div>${suggestionItems}<div class="community-footer">About · Help · Privacy · Terms<br>© 2026 Campus Market · SYSU</div></aside>
    <a class="floating-messages" href="#/messages"><span>➤</span> Messages</a></div>`;
}
const SCHEDULE_DAYS = [
  {value:1,label:"Mon",zh:"周一"},
  {value:2,label:"Tue",zh:"周二"},
  {value:3,label:"Wed",zh:"周三"},
  {value:4,label:"Thu",zh:"周四"},
  {value:5,label:"Fri",zh:"周五"},
  {value:6,label:"Sat",zh:"周六"},
  {value:7,label:"Sun",zh:"周日"}
];

function scheduleTime(value) {
  return String(value || "").slice(0, 5);
}

function renderSchedulePanel(entries = [], editable = false, visibility = "PUBLIC") {
  const sortedEntries = [...entries].sort((a,b) =>
    Number(a.dayOfWeek)-Number(b.dayOfWeek) ||
    scheduleTime(a.startTime).localeCompare(scheduleTime(b.startTime))
  );
  const isFriendsOnly = visibility === "FRIENDS_ONLY";
  const visibilityHint = isFriendsOnly
    ? "Only your friends can view this timetable."
    : "Everyone can view this timetable.";

  const visibilityControl = editable
    ? `<div class="schedule-visibility-wrap">
         <div class="schedule-visibility-label"><span class="schedule-visibility-icon">♧</span><span><b>Schedule Visibility　课程表可见范围</b><small>${visibilityHint}</small></span></div>
         <div class="schedule-visibility-control" role="group" aria-label="Schedule visibility">
           <button type="button" class="${!isFriendsOnly?"active":""}" data-action="schedule-privacy" data-visibility="PUBLIC">◎　Public</button>
           <button type="button" class="${isFriendsOnly?"active":""}" data-action="schedule-privacy" data-visibility="FRIENDS_ONLY">♧　Friends only</button>
         </div>
       </div>`
    : `<span class="schedule-visibility-readonly">${isFriendsOnly?"♧ Friends only":"◎ Public"}</span>`;

  let timetable;
  if (!sortedEntries.length) {
    timetable = `<div class="schedule-empty">
      <span class="schedule-empty-icon">▦</span>
      <b>Your week is still open.</b>
      <p>添加课程后，这里就会显示你的每周安排。</p>
      ${editable?`<button class="btn btn-dark btn-small" type="button" data-action="schedule-add">＋ Add your first class</button>`:"<small>这位同学暂时还没有添加课程。</small>"}
    </div>`;
  } else {
    const slotMap = new Map();
    sortedEntries.forEach(entry => {
      const key = `${scheduleTime(entry.startTime)}|${scheduleTime(entry.endTime)}`;
      if (!slotMap.has(key)) slotMap.set(key, {startTime:entry.startTime,endTime:entry.endTime});
    });
    const slots = [...slotMap.entries()].sort((a,b)=>scheduleTime(a[1].startTime).localeCompare(scheduleTime(b[1].startTime)));
    timetable = `<div class="schedule-scroll"><div class="schedule-grid">
      <div class="schedule-grid-header"><div class="schedule-time-heading">Time <small>时间</small></div>${SCHEDULE_DAYS.map(day=>`<div><b>${day.label}</b><small>${day.zh}</small></div>`).join("")}</div>
      ${slots.map(([slotKey,slot],rowIndex)=>`<div class="schedule-grid-row">
        <div class="schedule-time-cell">${scheduleTime(slot.startTime)}<span>–</span>${scheduleTime(slot.endTime)}</div>
        ${SCHEDULE_DAYS.map(day=>{
          const dayEntries=sortedEntries.filter(entry=>Number(entry.dayOfWeek)===day.value&&`${scheduleTime(entry.startTime)}|${scheduleTime(entry.endTime)}`===slotKey);
          return `<div class="schedule-day-cell">${dayEntries.map(entry=>`<article class="schedule-course-card schedule-tone-${(day.value+rowIndex)%4+1}">
            <div class="schedule-course-heading"><b>${esc(entry.courseName)}</b>
              ${editable?`<span class="schedule-course-actions"><button type="button" title="Edit" data-action="schedule-edit" data-id="${entry.id}">✎</button><button type="button" title="Delete" data-action="schedule-delete" data-id="${entry.id}">×</button></span>`:""}
            </div>
            ${entry.location?`<small>⌖　${esc(entry.location)}</small>`:""}
            ${entry.note?`<small class="schedule-course-note">${esc(entry.note)}</small>`:""}
          </article>`).join("")}</div>`;
        }).join("")}
      </div>`).join("")}
    </div></div>`;
  }

  return `<section class="schedule-panel">
    <div class="schedule-panel-head">
      <div class="schedule-title-wrap"><span class="schedule-main-icon">▦</span><div><h2>My Schedule <small>课程表</small></h2><p>My Weekly Timetable · 本学期课程安排</p></div></div>
      ${visibilityControl}
    </div>
    ${timetable}
    ${editable&&sortedEntries.length?`<div class="schedule-panel-foot"><span>${sortedEntries.length} ${sortedEntries.length===1?"class":"classes"} this week</span><button class="btn btn-outline btn-small" type="button" data-action="schedule-add">＋ Add a class</button></div>`:""}
  </section>`;
}

function openScheduleModal(entry = null) {
  $("#schedule-modal")?.remove();
  const selectedDay = Number(entry?.dayOfWeek || 1);
  const dayOptions = SCHEDULE_DAYS.map(day=>`<option value="${day.value}" ${selectedDay===day.value?"selected":""}>${day.label} · ${day.zh}</option>`).join("");
  const modal = document.createElement("div");
  modal.className = "schedule-modal";
  modal.id = "schedule-modal";
  modal.innerHTML = `<div class="schedule-modal-backdrop" data-action="schedule-modal-close"></div>
    <section class="schedule-modal-card" role="dialog" aria-modal="true" aria-labelledby="schedule-modal-title">
      <div class="schedule-modal-head"><div><span class="eyebrow">YOUR WEEK</span><h2 id="schedule-modal-title">${entry?"Edit class":"Add a class"}</h2><p>把课程安排添加到你的每周课表中。</p></div><button type="button" class="schedule-modal-close" data-action="schedule-modal-close" aria-label="Close">×</button></div>
      <form data-form="schedule-save" data-id="${entry?.id||""}">
        <div class="field"><label>课程名称 Course name</label><input name="courseName" maxlength="100" required placeholder="例如：Business Analytics" value="${esc(entry?.courseName||"")}"></div>
        <div class="schedule-form-row">
          <div class="field"><label>星期 Day</label><select name="dayOfWeek" required>${dayOptions}</select></div>
          <div class="field"><label>上课地点 Location</label><input name="location" maxlength="120" placeholder="例如：管理学院 C201" value="${esc(entry?.location||"")}"></div>
        </div>
        <div class="schedule-form-row">
          <div class="field"><label>开始时间 Start</label><input type="time" name="startTime" required value="${scheduleTime(entry?.startTime)||"08:00"}"></div>
          <div class="field"><label>结束时间 End</label><input type="time" name="endTime" required value="${scheduleTime(entry?.endTime)||"09:50"}"></div>
        </div>
        <div class="field"><label>备注 Note（可选）</label><input name="note" maxlength="300" placeholder="例如：每周单周上课" value="${esc(entry?.note||"")}"></div>
        <div class="schedule-modal-actions"><button type="button" class="btn btn-outline" data-action="schedule-modal-close">Cancel</button><button type="submit" class="btn btn-dark">${entry?"Save changes":"Add to schedule"}</button></div>
      </form>
    </section>`;
  document.body.appendChild(modal);
  modal.querySelector('input[name="courseName"]')?.focus();
}

async function renderMyWorld(tab) {
  if(!state.user){go("/welcome");return "";}
  state.myWorldTab=tab||state.myWorldTab||"posts";
  const [summary,posts,postFavorites,products,favorites,following,followers,scheduleData]=await Promise.all([
    api("/users/me/summary"),api("/users/me/posts"),api("/users/me/post-favorites"),api("/users/me/products"),api("/users/me/favorites"),api("/users/me/following"),api("/users/me/followers"),api("/users/me/schedule")
  ]);
  state.scheduleEntries=scheduleData.entries||[];
  let content="",count=0;
  if(state.myWorldTab==="posts"){count=posts.length;content=posts.length?`<div class="my-post-grid">${posts.map(p=>`<article class="my-post-tile">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="">`:`<div class="my-post-text">${esc(p.content)}</div>`}<div class="tile-hover">♡ ${p.likes}　○ ${p.commentsCount}</div></article>`).join("")}</div>`:emptyState("No posts yet","Your community posts will appear here.","Visit Community","/community");}
  else if(state.myWorldTab==="following"||state.myWorldTab==="followers"){const people=state.myWorldTab==="following"?following:followers;count=people.length;content=people.length?`<div class="people-grid">${people.map(u=>`<a class="people-card" href="#/community/user/${u.id}">${avatarMarkup(u)}<b>${esc(u.name)}</b><small>${esc(u.campus||"SYSU student")}</small></a>`).join("")}</div>`:emptyState(state.myWorldTab==="following"?"Not following anyone yet":"No followers yet","Your campus connections will appear here.","Explore Community","/community");}
  else if(state.myWorldTab==="favorites"){count=postFavorites.length;content=postFavorites.length?`<div class="my-post-grid">${postFavorites.map(p=>`<article class="my-post-tile">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="">`:`<div class="my-post-text">${esc(p.content)}</div>`}<div class="tile-hover">♡ ${p.likes}　${esc(p.author.name)}</div></article>`).join("")}</div>`:emptyState("No saved posts","Posts you bookmark will be collected here.","Explore Community","/community");}
  else if(state.myWorldTab==="schedule"){count=state.scheduleEntries.length;content=renderSchedulePanel(state.scheduleEntries,true,scheduleData.visibility||"PUBLIC");}
  else {const list=state.myWorldTab==="listings"?products:favorites;count=list.length;content=list.length?`<div class="product-grid market-product-grid">${list.map(productCard).join("")}</div>`:emptyState(state.myWorldTab==="listings"?"No listings yet":"No saved goods",state.myWorldTab==="listings"?"Items you list for sale will appear here.":"Products you save from Market will appear here.",state.myWorldTab==="listings"?"Sell an item":"Explore Market",state.myWorldTab==="listings"?"/publish":"/market/browse");}
  const avatar=summary.avatarUrl||state.user.avatarUrl;
  return `<div class="social-layout my-world-layout">${socialSidebar("my-world")}<main class="my-world-main"><div class="community-topline"><span>My World</span>${socialTopActions()}</div>
    <section class="my-profile-head"><div class="my-profile-avatar">${avatar?`<img src="${esc(avatar)}" alt="Profile">`:avatarMarkup(summary)}</div><div class="my-profile-info"><div class="my-profile-name"><h1>${esc(summary.name)}</h1><a href="#/settings" aria-label="Settings">⚙</a></div><div class="university-label">SUN YET-SEN UNIVERSITY</div><p>${esc(summary.campus)} · ${esc(summary.studentNo)}</p><p class="my-bio">${esc(summary.bio||"one thing at a time.")}</p><div class="my-stats"><span><b>${posts.length}</b> Posts</span><a href="#/my-world?tab=following"><b>${following.length}</b> Following</a><a href="#/my-world?tab=followers"><b>${followers.length}</b> Followers</a></div></div><a class="edit-profile-btn" href="#/settings">Edit Profile</a></section>
    <section class="my-highlights"><div class="highlight"><span class="highlight-circle">☁</span><small>Campus</small></div><div class="highlight"><span class="highlight-circle">✿</span><small>Daily</small></div><div class="highlight"><span class="highlight-circle">⌂</span><small>Study</small></div><div class="highlight"><span class="highlight-circle">♡</span><small>Market</small></div><div class="highlight"><span class="highlight-circle">＋</span><small>New</small></div></section>
    <nav class="my-world-tabs"><button class="${state.myWorldTab==="posts"?"active":""}" data-action="my-world-tab" data-tab="posts">▦　My Posts</button><button class="${state.myWorldTab==="favorites"?"active":""}" data-action="my-world-tab" data-tab="favorites">♧　My Favorites</button><button class="${state.myWorldTab==="listings"?"active":""}" data-action="my-world-tab" data-tab="listings">▢　My Listings</button><button class="${state.myWorldTab==="schedule"?"active":""}" data-action="my-world-tab" data-tab="schedule">▦　My Schedule</button><button class="${state.myWorldTab==="saved-goods"?"active":""}" data-action="my-world-tab" data-tab="saved-goods">♡　Saved Goods</button></nav>
    <div class="my-world-content"><div class="my-content-count">${count} ${state.myWorldTab.replace("-"," ")}</div>${content}</div></main></div>`;
}
async function renderMessages(userId) {
  if(!state.user){go("/welcome");return "";}
  const conversations=await api("/messages/conversations");
  const selected=Number(userId||state.chatUserId||conversations[0]?.id||0)||null;state.chatUserId=selected;
  const partner=conversations.find(c=>c.id===selected)||(selected?await api(`/community/users/${selected}`):null);
  const messages=selected?await api(`/messages/with/${selected}`):[];
  return `<div class="social-layout messages-layout">${socialSidebar("messages")}<main class="messages-main"><div class="community-topline"><span>Messages</span>${socialTopActions()}</div><div class="messages-panel"><aside class="conversation-list"><div class="conversation-title"><h2>Messages</h2><span>✎</span></div>${conversations.map(c=>`<a class="conversation-row ${c.id===selected?"active":""}" href="#/messages?user=${c.id}">${avatarMarkup(c)}<span><b>${esc(c.name)}</b><small>${esc(c.lastMessage||"Start a conversation")}</small></span><time>${relativeTime(c.lastMessageAt)}</time></a>`).join("")||`<p class="empty-conversations">还没有私信，去 Community 认识新朋友吧。</p>`}</aside>
    <section class="chat-window">${partner?`<div class="chat-head">${avatarMarkup(partner)}<span><b>${esc(partner.name)}</b><small>${esc(partner.campus||"SYSU student")}</small></span><a href="#/community/user/${partner.id}">View profile</a></div><div class="chat-messages">${messages.map(m=>`<div class="chat-bubble ${m.mine?"mine":""}">${esc(m.content)}<small>${relativeTime(m.createdAt)}</small></div>`).join("")}</div><form class="chat-compose" data-form="direct-message" data-id="${partner.id}"><input name="content" maxlength="1000" placeholder="Write a message…" required><button>Send　↑</button></form>`:`<div class="no-chat-selected"><span>✉</span><h2>Your messages</h2><p>选择一位同学，开始一段新的对话。</p><a href="#/community">Explore Community</a></div>`}</section></div></main></div>`;
}

async function renderSettings() {
    if(!state.user){go("/welcome");return "";}
    const settings=await api("/users/me/settings");

    return `<div class="social-layout">
    ${socialSidebar("settings")}
    <main class="settings-main">
      <div class="community-topline">
        <span>Settings</span>
        ${socialTopActions()}
      </div>

      <div class="settings-wrap">
        <span class="eyebrow">YOUR ACCOUNT</span>
        <h1>Personal settings</h1>
        <p>管理个人资料和消息隐私。</p>

        <section class="settings-card">
          <h2>Profile</h2>

          <form data-form="update-profile">

            <div class="field">
              <label>昵称</label>
              <input name="name" maxlength="60"
                value="${esc(settings.name)}" required>
            </div>

            <div class="field">
              <label>个人简介</label>
              <textarea name="bio" maxlength="500"
                rows="3" placeholder="写一点关于你…">${esc(settings.bio||"")}</textarea>
            </div>

            <div class="field">
              <label>头像照片</label>

              <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">

                <div id="settings-avatar-preview"
                  style="width:90px;height:90px;border-radius:50%;overflow:hidden;background:#edf1f5;display:flex;align-items:center;justify-content:center;flex-shrink:0;">

                  ${settings.avatarUrl
        ? `<img src="${esc(settings.avatarUrl)}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;">`
        : `<span style="font-size:28px;color:#667788;">${esc((settings.name||"U").slice(0,1))}</span>`
    }

                </div>

                <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;">

                  <label for="settings-avatar-file"
                    class="btn btn-outline"
                    style="cursor:pointer;">
                    Choose photo
                  </label>

                  <input
                    type="file"
                    id="settings-avatar-file"
                    accept="image/*"
                    hidden
                  >

                  <small id="settings-avatar-status"
                    style="color:var(--muted);font-size:12px;">
                    支持 JPG、PNG、WEBP，最大 5MB
                  </small>

                </div>

              </div>

              <input
                type="hidden"
                name="avatarUrl"
                id="settings-avatar-url"
                value="${esc(settings.avatarUrl||"")}"
              >

            </div>

            <button class="btn btn-dark" type="submit">
              Save profile
            </button>

          </form>
        </section>

        <section class="settings-card">
          <h2>Privacy</h2>

          <div class="privacy-row">
            <span>
              <b>Only people I follow can message me</b>
              <small>开启后，只有你主动关注的同学才能给你发送私信。</small>
            </span>

            <label class="switch">
              <input type="checkbox" id="privacy-following-only"
                ${settings.allowMessagesFromFollowing?"checked":""}>
              <span></span>
            </label>
          </div>

          <p class="privacy-note">
            开启后，只有你主动关注的同学可以向你发送私信。
          </p>
        </section>

        <section class="settings-card">
          <h2>Account</h2>
          <p>${esc(state.user.email)} · ${esc(state.user.campus)}</p>
          <button class="btn btn-outline" data-action="logout">
            Log out
          </button>
        </section>

      </div>
    </main>
  </div>`;
}

async function renderNotifications() {
  if(!state.user){go("/welcome");return "";}
  return `<div class="social-layout">${socialSidebar("notifications")}<main class="settings-main"><div class="community-topline"><span>Notifications</span>${socialTopActions()}</div><div class="settings-wrap"><h1>You're all caught up.</h1><p>当有新的评论、点赞和私信时，通知会显示在这里。</p><a class="btn btn-outline" href="#/community">Back to Community</a></div></main></div>`;
}
async function renderPublicUser(id, tab = "posts") {
  if(!state.user){go("/welcome");return "";}
  const profile=await api(`/community/users/${id}`);
  let profileContent="";
  if(tab==="schedule"){
    try{
      const schedule=await api(`/community/users/${id}/schedule`);
      profileContent=renderSchedulePanel(schedule.entries||[],false,schedule.visibility||"PUBLIC");
    }catch(err){
      profileContent=`<section class="schedule-private"><span class="schedule-private-icon">♧</span><h2>课表暂不可见</h2><p>${esc(err.message||"该同学设置了仅好友可查看课表。")}</p><small>如果你们互相关注，就可以查看这份课程安排。</small></section>`;
    }
  }else{
    const posts=(profile.posts||[]);
    profileContent=posts.length?`<div class="my-post-grid">${posts.map(p=>`<article class="my-post-tile">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="">`:`<div class="my-post-text">${esc(p.content)}</div>`}<div class="tile-hover">♡ ${p.likes}　○ ${p.commentsCount}</div></article>`).join("")}</div>`:emptyState("No posts yet","This user hasn't shared any posts.","Back to Community","/community");
  }
  return `<div class="social-layout">${socialSidebar("community")}<main class="my-world-main"><div class="community-topline"><a href="#/community">← Community</a>${socialTopActions()}</div><section class="my-profile-head"><div class="my-profile-avatar">${avatarMarkup(profile,"public-avatar")}</div><div class="my-profile-info"><div class="my-profile-name"><h1>${esc(profile.name)}</h1></div><div class="university-label">SUN YET-SEN UNIVERSITY</div><p>${esc(profile.campus||"")}</p><p class="my-bio">${esc(profile.bio||"A member of Campus Market.")}</p><div class="my-stats"><span><b>${profile.postCount}</b> Posts</span><span><b>${profile.followingCount}</b> Following</span><span><b>${profile.followersCount}</b> Followers</span></div></div><div class="profile-actions"><button class="btn ${profile.following?"btn-outline":"btn-dark"}" data-action="follow-user" data-id="${profile.id}">${profile.following?"Following":"Follow"}</button><button class="btn btn-outline" data-action="message-user" data-id="${profile.id}">Message</button></div></section><nav class="public-profile-tabs"><a class="${tab==="posts"?"active":""}" href="#/community/user/${profile.id}">Posts</a><a class="${tab==="schedule"?"active":""}" href="#/community/user/${profile.id}?tab=schedule">Schedule</a></nav>${profileContent}</main></div>`;
}
function routeInfo() {
  const raw=location.hash.slice(1)||(state.user?"/home":"/welcome");const q=raw.indexOf("?");
  return {path:q>=0?raw.slice(0,q):raw,query:new URLSearchParams(q>=0?raw.slice(q+1):"")};
}
async function render() {
  const {path,query}=routeInfo();
  renderHeader();renderFooter();
  const app=$("#app");app.innerHTML=`<div class="loading-state"><div class="loader"></div><p>Loading Campus Market…</p></div>`;
  try {
    let html="";
    if(path==="/welcome"||path==="/login")html=renderWelcome();
    else if(path==="/register")html=renderRegister();
    else if(path==="/home"||path==="/")html=renderHome();
    else if(path==="/community")html=await renderCommunity();
    else if(path.startsWith("/community/user/"))html=await renderPublicUser(path.split("/")[3],query.get("tab")||"posts");
    else if(path==="/market")html=renderMarketLanding();
    else if(path==="/market/browse")html=await renderMarketBrowse();
    else if(path==="/my-world"||path==="/profile")html=await renderMyWorld(query.get("tab")||state.myWorldTab);
    else if(path==="/messages")html=await renderMessages(query.get("user"));
    else if(path==="/settings")html=await renderSettings();
    else if(path==="/notifications")html=await renderNotifications();
    else if(path.startsWith("/product/"))html=await renderProduct(path.split("/")[2]);
    else if(path==="/publish")html=renderPublish();
    else if(path==="/map")html=await renderMap();
    else if(path==="/orders")html=await renderOrders();
    else if(path.startsWith("/checkout/"))html=await renderCheckout(path.split("/")[2]);
    else if(path==="/admin")html=await renderAdmin();
    else html=`<div class="container">${emptyState("Page not found","请返回校园集市首页。","Go home","/home")}</div>`;
    app.innerHTML=html;
    if(path!=="/welcome"&&path!=="/login")stopAsciiOcean();
    if(path==="/map")initMap();
    if(path==="/welcome"||path==="/login")initAsciiOcean();
    if(path==="/messages")scrollChatToBottom();
  } catch(err) {
    app.innerHTML=`<div class="container">${emptyState("页面加载遇到问题",err.message||"请稍后重试。","返回首页","/home")}</div>`;
  }
}
function scrollChatToBottom(){const box=$(".chat-messages");if(box)box.scrollTop=box.scrollHeight;}
let oceanAnimation=0;
let oceanCleanup=null;
let communityUploadPromise=null;

function stopAsciiOcean(){
  if(oceanAnimation){cancelAnimationFrame(oceanAnimation);oceanAnimation=0;}
  if(oceanCleanup){oceanCleanup();oceanCleanup=null;}
}

function initAsciiOcean(){
  stopAsciiOcean();
  const canvas=$("#ascii-ocean");
  if(!canvas)return;
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  const screen=canvas.closest(".welcome-screen");
  if(!screen)return;

  const controller=new AbortController();
  const signal=controller.signal;
  const reducedMotion=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const readSaved=(key,fallback)=>{try{return localStorage.getItem(key)||fallback;}catch(_){return fallback;}};
  const save=(key,value)=>{try{localStorage.setItem(key,String(value));}catch(_){}};

  const textures={
    ascii:{label:"ASCII",glyphs:[" ",".",":","-","=","+","*","#","%","@"],small:"·><·"},
    type:{label:"TYPE",glyphs:[" ",".","@", "#","%","R","E","A","T","@"],small:"R E"},
    dots:{label:"DOTS",glyphs:[" ","⠁","⠃","⠇","⠧","⠷","⠿","⣿"],small:"⠿⠿"},
    block:{label:"BLOCK",glyphs:[" ","░","▒","▓","█"],small:"░▒░"},
    geo:{label:"GEO",glyphs:[" ","·","○","◌","◇","◆","■"],small:"◇○◇"},
    lines:{label:"LINES",glyphs:[" ","·","/","\\","|","—","╱","╲"],small:"~|~"},
    hanzi:{label:"HANZI",glyphs:[" ","一","十","川","水","魚","鯊"],small:"魚水"}
  };
  const species=[
    {name:"Manta ray",rows:["       ++       ++       ","    +################+   ","  +####################+ ","+########################+","  +####################+ ","    +################+   ","       ++       ++       "]},
    {name:"Whale shark",rows:["          +####+          ","      +############+      ","   +##################+   "," +######################+ ","##########################>","+########################+ ","   +##################+   ","      +############+      "]},
    {name:"Ocean sunfish",rows:["          +####+          ","       +##########+       ","    +##############+      ","  +##################+    "," +####################+   ","  +##################+    ","    +##############+      ","       +##########+       "]},
    {name:"Grey shark",rows:["                 +##       ","       +################+  ","  +########################>","+#########################  ","  +####################+    ","       +########+           "]},
    {name:"Hammerhead",rows:["##################          ","########################    ","  +########################>","########################    ","##################          ","       +########            "]},
    {name:"Great hammerhead",rows:["######################       ","############################ ","  +##########################>","############################ ","######################       ","       +##########           "]},
    {name:"Tiger shark",rows:["                 +##        ","       +################+   ","  +##|#|##|#|##|#|##########> "," +########################+  ","       +################     ","          +######            "]},
    {name:"Zebra shark",rows:["                    +##      ","       +##################+  ","  +##########################>","+##########################+  ","  +######################+    ","       +##############        "]},
    {name:"Thresher shark",rows:["                         +##  ","       +####################  ","  +##########################>","+##########################   ","       +################       ","             +########         "]},
    {name:"Mackerel shark",rows:["             +##              ","     +##################+     "," +###########################>","+##########################+   ","     +##################+      ","          +########            "]},
    {name:"Nurse shark",rows:["              +##             ","       +################+     ","  +########################+  ","+############################>","  +########################+  ","       +################+     ","            +########         "]}
  ];
  const modes=[
    {label:"SEARCH",caption:"SEARCH · A LITTLE OCEAN",speed:.82,brightness:1},
    {label:"PLAY",caption:"PLAY · SOMEWHERE, SLOWLY",speed:1.18,brightness:1.08},
    {label:"FOCUS",caption:"FOCUS · CURRENT FOCUS",speed:.48,brightness:.82}
  ];

  const state={
    texture:readSaved("cm-ocean-texture","ascii"),
    species:Math.max(0,Math.min(10,Number(readSaved("cm-ocean-species","0"))||0)),
    mode:Math.max(0,Math.min(2,Number(readSaved("cm-ocean-mode","0"))||0)),
    theme:readSaved("cm-ocean-theme","light")==="dark"?"dark":"light",
    speed:Math.max(.25,Math.min(1.5,Number(readSaved("cm-ocean-speed","0.65"))||.65)),
    paused:false
  };
  let width=0,height=0,dpr=1,lastTime=0,clock=0;
  const pointer={x:-1000,y:-1000,active:false};
  const ripples=[];
  const fish=[];
  const shoal=[];
  const palette=()=>state.theme==="dark"
    ? {main:"190,215,234",accent:"126,181,216",soft:"150,180,202"}
    : {main:"74,94,109",accent:"105,158,192",soft:"137,158,174"};

  function makeFish(index,x,y,dir,scale){
    return {species:index%species.length,x,y,dir:dir||1,scale:scale||(.62+Math.random()*.45),
      speed:.34+Math.random()*.52,phase:Math.random()*Math.PI*2,alpha:.42+Math.random()*.24};
  }
  function makeShoal(){
    return {x:Math.random()*Math.max(width,1),y:.12+Math.random()*.78,dir:Math.random()>.5?1:-1,
      speed:.35+Math.random()*.7,phase:Math.random()*Math.PI*2,scale:.7+Math.random()*.65};
  }
  function resize(){
    const rect=screen.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    width=Math.max(1,rect.width);
    height=Math.max(1,rect.height);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!fish.length){
      [0,3,5,8,10].forEach((s,i)=>fish.push(makeFish(s,width*(.14+i*.19),.2+(i%3)*.25,i%2? -1:1,.68+Math.random()*.45)));
      for(let i=0;i<30;i++)shoal.push(makeShoal());
    }
    draw();
  }
  function activeTexture(){return textures[state.texture]||textures.ascii;}
  function drawBackground(now){
    const glyphs=activeTexture().glyphs;
    const colors=palette();
    const stepX=21,stepY=20;
    ctx.font="10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    for(let y=18;y<height;y+=stepY){
      for(let x=18;x<width;x+=stepX){
        const phase=(x*.010)+(y*.013)+(now*.00012);
        const wave=Math.sin(phase)*.58+Math.cos(x*.006-now*.00009)*.24;
        const dx=x-pointer.x,dy=y-pointer.y;
        const distance=Math.hypot(dx,dy);
        const mouseLift=pointer.active&&distance<180?(1-distance/180)*.2:0;
        const level=Math.min(1,Math.abs(wave)+mouseLift);
        if(level<.34)continue;
        const idx=Math.max(1,Math.min(glyphs.length-1,Math.floor(level*(glyphs.length-1))));
        const alpha=(.045+level*.075)*modes[state.mode].brightness;
        ctx.fillStyle=`rgba(${colors.soft},${alpha})`;
        ctx.fillText(glyphs[idx]||"·",x,y+Math.sin(phase)*2);
      }
    }
    // Fine, quiet horizontal currents make the background feel like water rather than a moving wallpaper.
    ctx.font="9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    for(let row=0;row<5;row++){
      const y=height*(.18+row*.16);
      let text="";
      for(let col=0;col<Math.ceil(width/8);col++){
        const v=Math.sin(col*.19+row*1.7+now*.00025);
        text+=Math.abs(v)>.78?(v>0?"~":"·"):" ";
      }
      ctx.fillStyle=`rgba(${colors.soft},${state.mode===2 ? 0.025 : 0.04})`;
      ctx.textAlign="left";
      ctx.fillText(text,0,y);
    }
  }
  function drawFish(f,now){
    const data=species[f.species]||species[0];
    const rows=data.rows;
    const cols=Math.max(...rows.map(r=>r.length));
    const cellW=8.2*f.scale;
    const cellH=11.5*f.scale;
    const sway=Math.sin(now*.0011+f.phase)*10;
    let y=f.y*height+sway;
    if(pointer.active){
      const dist=Math.hypot(pointer.x-f.x,pointer.y-y);
      if(dist<160)y+=(y>pointer.y?1:-1)*(160-dist)*.07;
    }
    const colors=palette();
    const glyphs=activeTexture().glyphs;
    ctx.font=`${Math.max(8,10*f.scale)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    const left=f.x-(cols*cellW)/2;
    const top=y-(rows.length*cellH)/2;
    rows.forEach((row,ri)=>{
      for(let ci=0;ci<row.length;ci++){
        const mark=row[ci];
        if(mark===" ")continue;
        const col=f.dir>=0?ci:(row.length-1-ci);
        const px=left+((cols-row.length)/2+col+.5)*cellW;
        const py=top+(ri+.5)*cellH;
        const base=mark==="#" ? 0.72 : mark==="+" ? 0.48 : 0.30;
        const shimmer=(Math.sin(now*.002+ci*.47+ri*.63+f.phase)+1)*.07;
        const level=Math.max(.08,Math.min(1,base+shimmer));
        const idx=Math.max(1,Math.min(glyphs.length-1,Math.round(level*(glyphs.length-1))));
        const alpha=f.alpha*modes[state.mode].brightness*(mark==="." ? 0.55 : 1);
        ctx.fillStyle=`rgba(${mark==="+"?colors.accent:colors.main},${alpha})`;
        ctx.fillText(glyphs[idx]||"·",px,py);
      }
    });
  }
  function drawShoal(s,now){
    const colors=palette();
    const texture=activeTexture();
    const x=s.x;
    const y=s.y*height+Math.sin(now*.0015+s.phase)*8;
    ctx.font=`${Math.max(8,9*s.scale)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillStyle=`rgba(${colors.accent},${state.mode===2 ? 0.18 : 0.26})`;
    ctx.fillText(s.dir>0?texture.small:[...texture.small].reverse().join(""),x,y);
  }
  function drawRipples(){
    const colors=palette();
    ripples.forEach(r=>{
      ctx.beginPath();
      ctx.arc(r.x,r.y,r.radius,0,Math.PI*2);
      ctx.strokeStyle=`rgba(${colors.accent},${Math.max(0,r.life)*.32})`;
      ctx.lineWidth=1;
      ctx.stroke();
      for(let i=0;i<8;i++){
        const a=(Math.PI*2*i)/8;
        const x=r.x+Math.cos(a)*r.radius;
        const y=r.y+Math.sin(a)*r.radius;
        ctx.fillStyle=`rgba(${colors.accent},${Math.max(0,r.life)*.45})`;
        ctx.font="9px ui-monospace, monospace";
        ctx.fillText(activeTexture().glyphs[Math.min(2,activeTexture().glyphs.length-1)]||"·",x,y);
      }
    });
  }
  function draw(now=clock){
    ctx.clearRect(0,0,width,height);
    drawBackground(now);
    shoal.forEach(s=>drawShoal(s,now));
    fish.forEach(f=>drawFish(f,now));
    drawRipples();
  }
  function update(dt,now){
    const multiplier=state.speed*modes[state.mode].speed;
    fish.forEach(f=>{
      f.x+=f.dir*f.speed*multiplier*dt*1.55;
      if(f.dir>0&&f.x>width+180) {f.x=-180;f.y=.12+Math.random()*.76;f.species=(f.species+1)%species.length;}
      if(f.dir<0&&f.x<-180) {f.x=width+180;f.y=.12+Math.random()*.76;f.species=(f.species+1)%species.length;}
    });
    shoal.forEach(s=>{
      s.x+=s.dir*s.speed*multiplier*dt*1.35;
      if(s.dir>0&&s.x>width+40)s.x=-40;
      if(s.dir<0&&s.x<-40)s.x=width+40;
    });
    for(let i=ripples.length-1;i>=0;i--){
      ripples[i].radius+=1.5*dt;
      ripples[i].life-=.014*dt;
      if(ripples[i].life<=0)ripples.splice(i,1);
    }
  }
  function startLoop(){
    if(reducedMotion||state.paused||document.hidden||oceanAnimation)return;
    lastTime=0;
    const loop=now=>{
      if(state.paused||document.hidden){oceanAnimation=0;return;}
      if(!lastTime)lastTime=now;
      const dt=Math.min(2.5,Math.max(.5,(now-lastTime)/16.67));
      lastTime=now;
      if(now-clock>65){clock=now;update(dt,now);draw(now);}
      oceanAnimation=requestAnimationFrame(loop);
    };
    oceanAnimation=requestAnimationFrame(loop);
  }
  function refreshControls(){
    const modeButton=$("#ocean-mode");
    const caption=$("#ocean-mode-caption");
    const speed=$("#ocean-speed-value");
    const pauseButton=$('[data-ocean-action="pause"]');
    const themeButton=$('[data-ocean-action="theme"]');
    const styleSelect=$("#ocean-style");
    const speciesSelect=$("#ocean-species");
    if(modeButton)modeButton.textContent=modes[state.mode].label+" ↻";
    if(caption)caption.textContent=modes[state.mode].caption;
    if(speed)speed.textContent=state.speed.toFixed(2)+"×";
    if(pauseButton)pauseButton.textContent=state.paused?"RESUME":"PAUSE";
    if(themeButton)themeButton.textContent=state.theme==="dark"?"LIGHT MODE":"DARK MODE";
    if(styleSelect)styleSelect.value=state.texture;
    if(speciesSelect)speciesSelect.value=String(state.species);
    screen.classList.toggle("ocean-dark",state.theme==="dark");
    canvas.dataset.texture=state.texture;
    canvas.dataset.mode=modes[state.mode].label.toLowerCase();
  }
  function cycleMode(){
    state.mode=(state.mode+1)%modes.length;
    save("cm-ocean-mode",state.mode);
    refreshControls();
    draw(clock);
  }
  function setPaused(value){
    state.paused=value;
    refreshControls();
    if(state.paused){
      if(oceanAnimation){cancelAnimationFrame(oceanAnimation);oceanAnimation=0;}
      draw(clock);
    }else startLoop();
  }

  // Initial fish distribution includes all eleven species over time.
  resize();
  refreshControls();
  draw(0);

  screen.addEventListener("pointermove",e=>{
    const rect=screen.getBoundingClientRect();
    pointer.x=e.clientX-rect.left;
    pointer.y=e.clientY-rect.top;
    pointer.active=true;
  },{signal});
  screen.addEventListener("pointerleave",()=>{pointer.active=false;pointer.x=-1000;pointer.y=-1000;},{signal});
  screen.addEventListener("pointerdown",e=>{
    if(e.target.closest("button,a,input,select,textarea,form"))return;
    const rect=screen.getBoundingClientRect();
    ripples.push({x:e.clientX-rect.left,y:e.clientY-rect.top,radius:5,life:1});
    if(reducedMotion)draw(clock);
  },{signal});
  window.addEventListener("resize",resize,{signal});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){if(oceanAnimation){cancelAnimationFrame(oceanAnimation);oceanAnimation=0;}}
    else startLoop();
  },{signal});

  document.addEventListener("click",e=>{
    const button=e.target.closest("[data-ocean-action]");
    if(!button)return;
    const action=button.dataset.oceanAction;
    if(action==="panel"||action==="panel-close"){
      const panel=$("#ocean-panel");
      const toggle=$('[data-ocean-action="panel"]');
      if(panel){panel.hidden=action==="panel-close"?true:!panel.hidden;if(toggle)toggle.setAttribute("aria-expanded",String(!panel.hidden));}
      e.preventDefault();
      return;
    }
    if(action==="mode"){cycleMode();e.preventDefault();return;}
    if(action==="pause"){setPaused(!state.paused);e.preventDefault();return;}
    if(action==="theme"){
      state.theme=state.theme==="dark"?"light":"dark";
      save("cm-ocean-theme",state.theme);
      refreshControls();draw(clock);e.preventDefault();return;
    }
    if(action==="add-fish"){
      fish.push(makeFish(state.species,Math.random()*width,.2+Math.random()*.65,Math.random()>.5?1:-1,.7+Math.random()*.45));
      if(fish.length>12)fish.shift();
      e.preventDefault();return;
    }
  },{signal});
  document.addEventListener("change",e=>{
    if(e.target.id==="ocean-style"){
      state.texture=e.target.value;save("cm-ocean-texture",state.texture);refreshControls();draw(clock);
    }
    if(e.target.id==="ocean-species"){
      state.species=Math.max(0,Math.min(10,Number(e.target.value)||0));
      save("cm-ocean-species",state.species);
      if(fish.length)fish[0].species=state.species;
      refreshControls();draw(clock);
    }
  },{signal});
  document.addEventListener("input",e=>{
    if(e.target.id==="ocean-speed"){
      state.speed=Math.max(.25,Math.min(1.5,Number(e.target.value)||.65));
      save("cm-ocean-speed",state.speed);refreshControls();draw(clock);
    }
  },{signal});
  document.addEventListener("keydown",e=>{
    if(document.activeElement&&document.activeElement!==document.body&&document.activeElement!==document.documentElement)return;
    if(e.key.toLowerCase()==="m"){cycleMode();}
    else if(e.key.toLowerCase()==="t"){
      const keys=Object.keys(textures);state.texture=keys[(keys.indexOf(state.texture)+1)%keys.length];
      save("cm-ocean-texture",state.texture);refreshControls();draw(clock);
    }else if(e.key.toLowerCase()==="d"){
      state.theme=state.theme==="dark"?"light":"dark";save("cm-ocean-theme",state.theme);refreshControls();draw(clock);
    }else if(e.code==="Space"){
      e.preventDefault();setPaused(!state.paused);
    }else if(e.key==="+"){
      state.speed=Math.min(1.5,state.speed+.1);save("cm-ocean-speed",state.speed);refreshControls();draw(clock);
    }else if(e.key==="-"){
      state.speed=Math.max(.25,state.speed-.1);save("cm-ocean-speed",state.speed);refreshControls();draw(clock);
    }
  },{signal});

  oceanCleanup=()=>{controller.abort();if(oceanAnimation){cancelAnimationFrame(oceanAnimation);oceanAnimation=0;}};
  startLoop();
}

async function uploadCampusImage(file){
  if(!file)throw new Error("请选择图片");
  if(file.size>5*1024*1024)throw new Error("图片不能超过 5MB");
  if(file.type&&!file.type.startsWith("image/"))throw new Error("请选择图片文件");
  const form=new FormData();
  form.append("file",file,file.name||"campus-image");
  const response=await fetch(API+"/uploads",{method:"POST",body:form,credentials:"same-origin"});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.message||data.error||"图片上传失败");
  if(!data.url)throw new Error("服务器没有返回图片地址");
  const url=new URL(data.url,window.location.origin);
  if(url.origin!==window.location.origin)throw new Error("图片地址无效");
  // Confirm that the saved file is actually served before attaching it to a post/story.
  await new Promise((resolve,reject)=>{
    const probe=new Image();
    probe.onload=()=>resolve();
    probe.onerror=()=>reject(new Error("图片已上传，但服务器暂时无法读取图片；请检查 uploads 静态资源映射"));
    probe.src=url.href;
  });
  return url.pathname+url.search;
}
// New interactive actions are separate from the original marketplace/order handlers.
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-action]");if(!el)return;
  const action=el.dataset.action,id=el.dataset.id;
  try{
    if(action==="market-category"){state.marketCategory=el.dataset.category;await render();return;}
    if(action==="apply-market-filter"){state.minPrice=$("#market-min")?.value||"";state.maxPrice=$("#market-max")?.value||"";await render();return;}
    if(action==="focus-create-post"){const ta=$(".create-post-form textarea");ta?.focus();return;}
    if(action==="story-create"){if(!await requireLogin())return;$("#story-image-file")?.click();return;}
    if(action==="story-open"){const story=await api("/community/stories");const item=story.find(s=>String(s.id)===String(id));if(!item)return;showStory(item);return;}
    if(action==="post-like"){if(!await requireLogin())return;await api(`/community/posts/${id}/like`,{method:"POST"});await render();return;}
    if(action==="post-favorite"){if(!await requireLogin())return;const result=await api(`/community/posts/${id}/favorite`,{method:"POST"});toast(result.message);await render();return;}
    if(action==="focus-comment"){const input=$(`form[data-id="${id}"] input[name="content"]`);input?.focus();return;}
    if(action==="follow-user"){if(!await requireLogin())return;await api(`/community/users/${id}/follow`,{method:"POST"});toast("关注状态已更新");await render();return;}
    if(action==="message-user"){if(!await requireLogin())return;go(`/messages?user=${id}`);return;}
    if(action==="my-world-tab"){state.myWorldTab=el.dataset.tab;go(`/my-world?tab=${state.myWorldTab}`);return;}
    if(action==="schedule-add"){openScheduleModal();return;}
    if(action==="schedule-edit"){const entry=state.scheduleEntries.find(item=>String(item.id)===String(id));if(entry)openScheduleModal(entry);return;}
    if(action==="schedule-delete"){if(!confirm("确定删除这门课程吗？"))return;await api(`/users/me/schedule/${id}`,{method:"DELETE"});toast("课程已删除");await render();return;}
    if(action==="schedule-modal-close"){$("#schedule-modal")?.remove();return;}
    if(action==="schedule-privacy"){const visibility=el.dataset.visibility;if(!["PUBLIC","FRIENDS_ONLY"].includes(visibility))return;await api("/users/me/schedule-privacy",{method:"PATCH",body:{visibility}});toast(visibility==="PUBLIC"?"课表已设为公开":"课表已设为仅好友可见");await render();return;}
    if(action==="open-story-close"){$(".story-viewer")?.remove();return;}
  }catch(err){toast(err.message,true);}
});
function showStory(story){
  const modal=document.createElement("div");modal.className="story-viewer";modal.innerHTML=`<button class="story-close" data-action="open-story-close">×</button><div class="story-viewer-card" style="${story.imageUrl?`background-image:url('${esc(story.imageUrl)}')`:""}"><div class="story-viewer-progress"><i></i></div><div class="story-viewer-user">${avatarMarkup(story.user)}<b>${esc(story.user.name)}</b><small>${relativeTime(story.createdAt)}</small></div><div class="story-viewer-caption">${esc(story.caption||"")}</div><small class="story-expiry">24H STORY</small></div>`;document.body.appendChild(modal);modal.addEventListener("click",e=>{if(e.target===modal)modal.remove();});setTimeout(()=>modal.remove(),8000);
}
document.addEventListener("change",async e=>{
  try{
    if(e.target.id==="market-sort"){state.marketSort=e.target.value;await render();}
    if(e.target.id==="market-condition"){state.marketCondition=e.target.value;await render();}
    if(e.target.id==="market-campus"){state.marketCampus=e.target.value;await render();}
    if(e.target.id==="privacy-following-only"){await api("/users/me/privacy",{method:"PATCH",body:{allowMessagesFromFollowing:e.target.checked}});toast("隐私设置已更新");}

// ===== 本地头像上传 =====
      if(e.target.id==="settings-avatar-file"){

          const input=e.target;
          const file=input.files?.[0];

          if(!file)return;

          const hidden=$("#settings-avatar-url");
          const preview=$("#settings-avatar-preview");
          const status=$("#settings-avatar-status");

          const saveButton=$('form[data-form="update-profile"] button[type="submit"]');

          const oldUrl=hidden?.value||"";
          const localPreview=URL.createObjectURL(file);

          // 立即显示本地图片预览
          if(preview){
              preview.innerHTML=`
      <img src="${localPreview}" alt="Avatar preview"
        style="width:100%;height:100%;object-fit:cover;">
    `;
          }

          if(status)status.textContent="正在上传图片…";

          input.disabled=true;
          if(saveButton)saveButton.disabled=true;

          try{

              // 使用项目现有的图片上传接口
              const imageUrl=await uploadCampusImage(file);

              // 保存服务器返回的图片地址
              if(hidden)hidden.value=imageUrl;

              // 更新头像预览
              if(preview){
                  preview.innerHTML=`
        <img src="${esc(imageUrl)}" alt="Avatar"
          style="width:100%;height:100%;object-fit:cover;">
      `;
              }

              if(status){
                  status.textContent="图片上传成功！点击 Save profile 保存头像。";
              }

              toast("头像上传成功");

          }catch(err){

              // 上传失败时恢复原来的头像
              if(preview){
                  preview.innerHTML=oldUrl
                      ? `<img src="${esc(oldUrl)}" alt="Avatar"
             style="width:100%;height:100%;object-fit:cover;">`
                      : `<span style="font-size:28px;color:#667788;">${esc((state.user?.name||"U").slice(0,1))}</span>`;
              }

              if(status){
                  status.textContent="上传失败，请重新选择图片";
              }

              toast(err.message,true);

          }finally{

              URL.revokeObjectURL(localPreview);

              input.disabled=false;

              if(saveButton)saveButton.disabled=false;

              input.value="";
          }
      }

      if(e.target.id==="story-image-file"){
      const input=e.target;const file=input.files?.[0];if(!file)return;
      input.disabled=true;
      try{
        const imageUrl=await uploadCampusImage(file);
        const caption=prompt("给这条 Story 写一句话（24 小时后自动消失）")||"";
        await api("/community/stories",{method:"POST",body:{caption,imageUrl}});
        toast("Story 已发布，将在 24 小时后消失");
        input.value="";
        await render();
      }finally{input.disabled=false;}
    }
    if(e.target.id==="community-image-file"){
      const input=e.target;const file=input.files?.[0];if(!file)return;
      const hidden=$("#community-image-url");
      const status=$("#community-upload-status");
      const submitButton=$('.create-post-form button[type="submit"]');
      if(hidden)hidden.value="";
      if(status)status.textContent="Uploading photo…";
      if(submitButton)submitButton.disabled=true;
      input.disabled=true;
      const uploadVersion=Date.now()+Math.random();
      input.dataset.uploadVersion=String(uploadVersion);
      communityUploadPromise=uploadCampusImage(file).then(imageUrl=>{
        if(input.dataset.uploadVersion!==String(uploadVersion))return null;
        if(hidden)hidden.value=imageUrl;
        if(status)status.textContent="Photo ready";
        toast("图片上传成功");
        return imageUrl;
      }).catch(err=>{
        if(status)status.textContent="Upload failed — choose again";
        if(hidden)hidden.value="";
        toast(err.message,true);
        return null;
      }).finally(()=>{
        if(input.dataset.uploadVersion===String(uploadVersion)){
          input.disabled=false;
          if(submitButton)submitButton.disabled=false;
          communityUploadPromise=null;
        }
      });
      await communityUploadPromise;
    }
  }catch(err){toast(err.message,true);}
});
document.addEventListener("submit",async e=>{
  const form=e.target.closest("form[data-form]");if(!form)return;
  const type=form.dataset.form;
  try{
    if(type==="create-post"){
      e.preventDefault();
      if(!await requireLogin())return;
      if(communityUploadPromise)await communityUploadPromise;
      const fd=new FormData(form);
      const body={content:String(fd.get("content")||"").trim(),imageUrl:String(fd.get("imageUrl")||"")};
      const selectedImage=$("#community-image-file")?.files?.[0];
      if(selectedImage&&!body.imageUrl)throw new Error("图片尚未成功上传，请重新选择或等待上传完成");
      if(!body.content&&!body.imageUrl)throw new Error("写点内容或添加一张图片吧");
      await api("/community/posts",{method:"POST",body});
      toast("动态已发布");await render();return;
    }
    if(type==="post-comment"){
      e.preventDefault();if(!await requireLogin())return;const fd=new FormData(form);await api(`/community/posts/${form.dataset.id}/comments`,{method:"POST",body:{content:fd.get("content")}});toast("评论已发送");await render();return;
    }
    if(type==="direct-message"){
      e.preventDefault();const fd=new FormData(form);await api(`/messages/with/${form.dataset.id}`,{method:"POST",body:{content:fd.get("content")}});await render();return;
    }
    if(type==="update-profile"){
      e.preventDefault();const fd=new FormData(form);const result=await api("/users/me/profile",{method:"PATCH",body:Object.fromEntries(fd.entries())});state.user={...state.user,...result};toast("个人资料已保存");go("/my-world");return;
    }
    if(type==="schedule-save"){
      e.preventDefault();if(!await requireLogin())return;
      const fd=new FormData(form);
      const body={
        courseName:String(fd.get("courseName")||"").trim(),
        dayOfWeek:Number(fd.get("dayOfWeek")),
        startTime:String(fd.get("startTime")||""),
        endTime:String(fd.get("endTime")||""),
        location:String(fd.get("location")||"").trim(),
        note:String(fd.get("note")||"").trim()
      };
      if(!body.courseName||!body.startTime||!body.endTime)throw new Error("请填写课程名称和上课时间");
      if(body.endTime<=body.startTime)throw new Error("结束时间必须晚于开始时间");
      const entryId=form.dataset.id;
      if(entryId)await api(`/users/me/schedule/${entryId}`,{method:"PUT",body});
      else await api("/users/me/schedule",{method:"POST",body});
      $("#schedule-modal")?.remove();
      toast(entryId?"课程已更新":"课程已添加");
      state.myWorldTab="schedule";go("/my-world?tab=schedule");await render();return;
    }
  }catch(err){e.preventDefault();toast(err.message,true);}
});


document.addEventListener("submit",async e=>{
  if(e.target.id!=="market-search")return;
  e.preventDefault();const fd=new FormData(e.target);state.marketKeyword=String(fd.get("keyword")||"").trim();await render();
});
