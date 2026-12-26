/* AMRODOR: opt-in analytics. No Google tag before affirmative consent. */
(() => {
  "use strict";
  const ID = "G-RTQM0LNJFK";
  const KEY = "amrodor.analytics.v1";
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const en = document.documentElement.lang === "en";
  const privacy = en ? "/en/privacy/" : "/privacy/";
  const t = en ? {
    title: "Optional analytics", text: "Allow Google Analytics to measure visits and interest in our projects? You can change your choice at any time.",
    accept: "Allow", reject: "Decline", details: "Privacy notice", settings: "Cookie settings"
  } : {
    title: "Аналитика сайта", text: "Разрешить Google Analytics измерять посещаемость и интерес к проектам? Выбор можно изменить в любой момент.",
    accept: "Разрешить", reject: "Отказаться", details: "Конфиденциальность", settings: "Настройки cookies"
  };
  const denied = {ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"};
  let allowed = false, started = false, tag = null;
  let consent = null;
  window["ga-disable-" + ID] = true;
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && ["yes","no"].includes(v.choice) && Number.isFinite(v.at) &&
          v.at <= Date.now() && Date.now() - v.at < MAX_AGE) return v.choice;
    } catch (_) {}
    return null;
  }
  function save(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({choice, at:Date.now()})); } catch (_) {}
  }
  function eraseCookies() {
    const names = document.cookie.split(";").map(x => x.trim().split("=")[0])
      .filter(x => /^_ga(?:_|$)/.test(x) || x === "_gid" || x === "_gat");
    const domains = ["", location.hostname, "." + location.hostname];
    for (const name of names) for (const domain of domains) {
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure" + (domain ? "; Domain=" + domain : "");
    }
  }
  function start() {
    if (allowed) return;
    allowed = true;
    window["ga-disable-" + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    if (!started) {
      window.gtag("consent","default",denied);
      window.gtag("js",new Date());
    }
    window.gtag("consent","update",{...denied,analytics_storage:"granted"});
    const cleanLocation = location.origin + location.pathname;
    let cleanReferrer = "";
    try {
      const r = new URL(document.referrer);
      if (r.protocol === "https:" || r.protocol === "http:") cleanReferrer = r.origin;
    } catch (_) {}
    window.gtag("config",ID,{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      send_page_view:true,cookie_expires:15552000,cookie_update:false,cookie_domain:location.hostname,
      page_location:cleanLocation,page_referrer:cleanReferrer
    });
    if (!started) {
      started = true;
      tag = document.createElement("script");
      tag.async = true;
      tag.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
      tag.referrerPolicy = "no-referrer";
      document.head.appendChild(tag);
    }
  }
  function stop() {
    allowed = false;
    window["ga-disable-" + ID] = true;
    if (started && typeof window.gtag === "function") window.gtag("consent","update",denied);
    eraseCookies();
  }
  function event(name, params) {
    if (allowed && typeof window.gtag === "function") window.gtag("event",name,params || {});
  }
  const banner = document.createElement("aside");
  banner.className = "analytics-banner";
  banner.setAttribute("aria-label",t.title);
  banner.hidden = true;
  const info = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = t.title;
  const description = document.createElement("p");
  description.textContent = t.text;
  const link = document.createElement("a");
  link.href = privacy;
  link.textContent = t.details;
  info.append(heading,description,link);
  const buttons = document.createElement("div");
  buttons.className = "analytics-actions";
  const accept = document.createElement("button"), reject = document.createElement("button");
  accept.type = reject.type = "button";
  accept.textContent = t.accept; reject.textContent = t.reject;
  buttons.append(reject,accept);
  banner.append(info,buttons);
  document.body.appendChild(banner);
  function choose(choice) {
    consent = choice;
    save(choice);
    if (choice === "yes") start(); else stop();
    banner.hidden = true;
  }
  accept.addEventListener("click",()=>choose("yes"));
  reject.addEventListener("click",()=>choose("no"));
  document.querySelectorAll("[data-cookie-settings]").forEach(b=>b.addEventListener("click",()=>{
    banner.hidden = false;
    reject.focus();
  }));
  document.addEventListener("click", e => {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest("[data-telegram-contact]")) event("telegram_contact_click");
    else if (e.target.closest("#briefTop,#briefBottom")) event("project_brief_open");
    else if (e.target.closest("#copyBrief")) event("project_brief_copy_click");
    else {
      const a=e.target.closest("[data-project]");
      if (a && ["civic","coffee","monitor","studio","auto","genetic","health"].includes(a.dataset.project))
        event("project_details_open",{project_id:a.dataset.project});
    }
  },true);
  consent = read();
  if (consent === "yes") start();
  else {
    stop();
    if (consent === null) banner.hidden = false;
  }
  window.addEventListener("storage",e=>{
    if (e.key !== KEY && e.key !== null) return;
    const value=read();
    consent=value;
    if (value === "yes") start(); else stop();
    banner.hidden = value === null;
  });
})();
