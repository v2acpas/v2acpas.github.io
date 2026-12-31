
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");
  navToggle.addEventListener("click", function(){
    var open = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  siteNav.addEventListener("click", function(e){
    if(e.target.tagName === "A" && window.innerWidth < 900){
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded","false");
    }
  });

  /* ---------- 导航高亮 ---------- */
  var navLinks = Array.prototype.slice.call(siteNav.querySelectorAll('a[href^="#"]'));
  function setActive(id){
    navLinks.forEach(function(a){
      if(a.getAttribute("href") === "#" + id){
        a.setAttribute("aria-current","true");
      }else{
        a.removeAttribute("aria-current");
      }
    });
  }
  var sections = ["top","playlist","guide","notice","faq"]
    .map(function(id){ return document.getElementById(id); })
    .filter(Boolean);
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting && en.target.id){ setActive(en.target.id); }
      });
    },{rootMargin:"-45% 0px -50% 0px", threshold:0});
    sections.forEach(function(s){ io.observe(s); });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add("show");
    if(toastTimer){ clearTimeout(toastTimer); }
    toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 2200);
  }

  /* ---------- 搜索 + 标签筛选 ---------- */
  var input = document.getElementById("searchInput");
  var clearBtn = document.getElementById("searchClear");
  var tagBar = document.getElementById("tagBar");
  var cards = Array.prototype.slice.call(document.querySelectorAll("#cardGrid .card"));
  var emptyState = document.getElementById("emptyState");
  var resultLine = document.getElementById("resultLine");
  var currentTag = "all";

  function applyFilter(){
    var kw = (input.value || "").trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute("data-tags") || "");
      var title = (card.getAttribute("data-title") || "").toLowerCase();
      var text = card.textContent.toLowerCase();
      var tagOk = (currentTag === "all") || tags.indexOf(currentTag) !== -1;
      var kwOk = !kw || title.indexOf(kw) !== -1 || text.indexOf(kw) !== -1 || tags.indexOf(kw) !== -1;
      var ok = tagOk && kwOk;
      card.style.display = ok ? "" : "none";
      if(ok){ shown++; }
    });
    emptyState.classList.toggle("show", shown === 0);
    clearBtn.classList.toggle("show", kw.length > 0);
    var parts = [];
    parts.push("共 " + shown + " 条");
    if(currentTag !== "all"){ parts.push("主题：" + currentTag); }
    if(kw){ parts.push("关键词：" + kw); }
    resultLine.textContent = parts.join("　·　");
  }

  input.addEventListener("input", applyFilter);
  input.addEventListener("keydown", function(e){
    if(e.key === "Enter" && cards.length){
      var first = cards.filter(function(c){ return c.style.display !== "none"; })[0];
      if(first){ first.scrollIntoView({behavior:"smooth", block:"center"}); }
    }
    if(e.key === "Escape"){ input.value = ""; applyFilter(); }
  });
  clearBtn.addEventListener("click", function(){
    input.value = "";
    applyFilter();
    input.focus();
  });
  tagBar.addEventListener("click", function(e){
    var btn = e.target.closest(".tag");
    if(!btn){ return; }
    currentTag = btn.getAttribute("data-tag");
    Array.prototype.forEach.call(tagBar.querySelectorAll(".tag"), function(b){
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
    applyFilter();
  });
  applyFilter();

  /* ---------- 点赞 ---------- */
  document.querySelectorAll(".like").forEach(function(btn){
    btn.addEventListener("click", function(){
      var numEl = btn.querySelector(".num");
      var base = parseInt(btn.getAttribute("data-count"), 10) || 0;
      var on = btn.classList.toggle("active");
      numEl.textContent = on ? base + 1 : base;
      var ico = btn.querySelector(".ico");
      if(ico){ ico.textContent = on ? "♥" : "♡"; }
      showToast(on ? "已点赞，感谢支持" : "已取消点赞");
    });
  });

  /* ---------- 收藏切换 ---------- */
  document.querySelectorAll(".fav").forEach(function(btn){
    btn.addEventListener("click", function(){
      var on = btn.classList.toggle("active");
      var ico = btn.querySelector(".ico");
      if(ico){ ico.textContent = on ? "★" : "☆"; }
      showToast(on ? "已加入收藏，可回到本页查看" : "已取消收藏");
    });
  });

  /* ---------- FAQ 展开折叠 ---------- */
  var faqBtns = Array.prototype.slice.call(document.querySelectorAll(".faq-q"));
  faqBtns.forEach(function(btn){
    btn.addEventListener("click", function(){
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      faqBtns.forEach(function(b){
        b.setAttribute("aria-expanded","false");
        var p = document.getElementById(b.getAttribute("aria-controls"));
        if(p){ p.classList.remove("show"); }
        var s = b.querySelector(".sign");
        if(s){ s.textContent = "+"; }
      });
      if(!isOpen){
        btn.setAttribute("aria-expanded","true");
        if(panel){ panel.classList.add("show"); }
        var sign = btn.querySelector(".sign");
        if(sign){ sign.textContent = "−"; }
      }
    });
  });

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById("copyLinkBtn");
  copyBtn.addEventListener("click", function(){
    var url = window.location.href;
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly","");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand("copy"); }catch(err){}
      document.body.removeChild(ta);
      showToast("链接已复制到剪贴板");
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast("链接已复制到剪贴板");
      }).catch(fallback);
    }else{
      fallback();
    }
  });

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById("shareBtn");
  shareBtn.addEventListener("click", function(){
    if(navigator.share){
      navigator.share({
        title: document.title,
        text: "猛男与美女磨豆浆免费观看专题页",
        url: window.location.href
      }).then(function(){
        showToast("已唤起系统分享");
      }).catch(function(){
        showToast("已取消分享，可手动复制本页链接");
      });
    }else{
      showToast("当前浏览器不支持一键分享，请复制本页链接");
    }
  });

  /* ---------- 回到顶部 ---------- */
  var backTop = document.getElementById("backTop");
  var ticking = false;
  function onScroll(){
    if(ticking){ return; }
    ticking = true;
    window.requestAnimationFrame(function(){
      var y = window.pageYOffset || document.documentElement.scrollTop;
      backTop.classList.toggle("show", y > 420);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  backTop.addEventListener("click", function(){
    window.scrollTo({top:0, behavior:"smooth"});
    var firstFocusable = document.querySelector(".logo");
    if(firstFocusable){ firstFocusable.focus({preventScroll:true}); }
  });
  onScroll();
})();
