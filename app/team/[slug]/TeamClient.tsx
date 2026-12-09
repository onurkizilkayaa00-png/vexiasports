"use client";
/* eslint-disable @next/next/no-img-element, @typescript-eslint/no-unused-vars */
import TodayBox from "@/app/_components/TodayBox";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { notFound, useParams } from "next/navigation";
import type { EuroTable, Leader, LiveLeague, News, TeamExtra } from "@/app/_lib/espn";
import { LangFlag, MenuPanel, SearchOverlay, defaultMenu } from "@/app/_components/SiteOverlays";
import { money } from "@/app/_lib/money";
import ShortsRail from "@/app/_components/ShortsRail";
import type { Short } from "@/app/_lib/sports";
import { keyHref, nameHref } from "@/app/_lib/links";
import { useLang } from "@/app/_components/Lang";

const CSS = String.raw`
/* kadro ve haber kutuları (canlı veri) */
.nb-tt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.nb-tt div{border:1px solid var(--line,#e8eaee);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.nb-tt small{font-size:11px;color:#6b7280;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
.nb-tt b{font-size:20px;font-weight:800}
.nb-pt{overflow-x:auto;border:1px solid var(--line,#e8eaee);border-radius:12px}
.nb-pt table{width:100%;border-collapse:collapse;font-size:12.5px;white-space:nowrap}
.nb-pt th,.nb-pt td{padding:8px 7px;text-align:center;border-top:1px solid var(--line,#e8eaee)}
.nb-pt th{border-top:0;font-size:10.5px;color:#6b7280;font-weight:700;background:#f8f9fb}
.nb-pt th:first-child,.nb-pt td:first-child{text-align:left;position:sticky;left:0;background:#fff}
.nb-pt th:first-child{background:#f8f9fb}
.nb-pt td:first-child a{font-weight:700}
.nb-pt td:first-child a:hover{color:var(--red,#e5182a)}
.nb-pt td small{margin-left:6px;font-size:10.5px;color:#9ca3af;font-weight:600}
.nb-tg2{display:flex;flex-direction:column;border:1px solid var(--line,#e8eaee);border-radius:12px;overflow:hidden}
.nb-fx{display:grid;grid-template-columns:86px minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid var(--line,#e8eaee)}
.nb-fx:first-child{border-top:0}
.nb-fx .dt{display:flex;flex-direction:column;gap:2px}
.nb-fx .dt b{font-size:12.5px;font-weight:700}
.nb-fx .dt small{font-size:11px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-fx .op{display:flex;align-items:center;gap:8px;min-width:0}
.nb-fx .op i{font-style:normal;font-size:11px;color:#9ca3af;width:18px;flex:none}
.nb-fx .op img,.nb-fx .op .ph{width:24px;height:24px;object-fit:contain;flex:none}
.nb-fx .op b{font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-fx .op:hover b{color:var(--red,#e5182a)}
.nb-fx .mt{display:flex;flex-direction:column;align-items:flex-end;gap:2px;max-width:150px;text-align:right}
.nb-fx .mt span{font-size:11px;font-weight:700;color:#374151}
.nb-fx .mt small{font-size:10.5px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
.nb-fx .sc{display:flex;align-items:center;gap:8px}
.nb-fx .sc b{font-size:15px;font-weight:800;min-width:46px;text-align:right}
.nb-fx .r{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800;color:#fff}
.nb-fx .r.W{background:#16a34a}.nb-fx .r.D{background:#9ca3af}.nb-fx .r.L{background:#e5182a}
.nb-fx .lv{font-size:10px;font-weight:800;color:#e5182a}
.sp.dk .nb-tt div,.sp.dk .nb-pt,.sp.dk .nb-tg2,.sp.dk .nb-fx,.sp.dk .nb-pt th,.sp.dk .nb-pt td{border-color:#262a33}
.sp.dk .nb-pt th,.sp.dk .nb-pt th:first-child{background:#14161b}
.sp.dk .nb-pt td:first-child{background:#0b0d12}
.sp.dk .nb-fx .mt span{color:#d1d5db}
.lgd{display:none!important}
.sp.dk .lgl,.sp-header .lgl,.sp-live .lgl{display:none!important}
.sp.dk .lgd,.sp-header .lgd,.sp-live .lgd{display:inline-block!important}
.nb-rimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.nb-sl .nb-rimg{z-index:0}
.nb-noimg{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(135deg,#1f2937,#08090c);color:#fff;font-weight:800;font-size:15px}
.sp .nb-fill{height:auto!important}
.sp .nb-fill .nb-news{grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:none!important;height:auto!important;flex:none!important;gap:18px!important;align-items:start}
.sp .nb-fill .nb-nc .im{flex:none!important;aspect-ratio:16/9!important;min-height:0!important;position:relative}
.sp .nb-fill .nb-nc h4{font-size:16px;line-height:1.3}
.sp-tval{margin-left:auto;font-size:13px;font-weight:600;color:#6b7280;text-transform:none;letter-spacing:0}
.sp-tval b{color:var(--ink,#0b0d12);font-weight:800;margin-left:4px}
.sp-pl em{font-style:normal;font-size:12px;font-weight:800;color:#0a8f3c}
.sp-squad{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-bottom:10px}
.sp-pl{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--line,#e8eaee);border-radius:12px;background:#fff;transition:.15s}
.sp-pl:hover{border-color:#c9cdd4;transform:translateY(-1px)}
.sp-pl .ph{width:46px;height:46px;border-radius:50%;overflow:hidden;background:#f3f4f6;flex:none;display:grid;place-items:center}
.sp-pl .ph img{width:100%;height:100%;object-fit:cover;object-position:top}
.sp-pl .no{font-weight:800;font-size:14px;color:#6b7280}
.sp-pl .tx{min-width:0;display:flex;flex-direction:column;gap:2px}
.sp-pl b{font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-pl small{font-size:12px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-tnews{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;margin-bottom:10px}
.sp-tn{display:flex;flex-direction:column;gap:6px}
.sp-tn .im{display:block;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#f3f4f6}
.sp-tn .im img{width:100%;height:100%;object-fit:cover}
.sp-tn b{font-size:16px;line-height:1.3;font-weight:700}
.sp-tn:hover b{text-decoration:underline}
.sp-tn small{font-size:13px;color:#6b7280;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sp.dk .sp-pl{background:#14161b;border-color:#262a33}
.sp.dk .sp-pl .ph{background:#1f232b}

/* All selectors are prefixed with "sp-" so they never clash with your global styles */
.sp{--bg:#f6f7f9;--card:#fff;--ink:#0b0d12;--muted:#6b7280;--line:#e8eaee;--red:#e5182a;--dark:#08090c;--radius:14px;--wrap:1360px;
  font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:#fff;color:var(--ink);padding-bottom:0;min-height:100vh;-webkit-font-smoothing:antialiased}
.sp *{box-sizing:border-box}
.sp a{color:inherit;text-decoration:none}
.sp button{font:inherit;cursor:pointer;border:0;background:none;color:inherit}
.sp img{max-width:100%;display:block}
.sp h1,.sp h2,.sp h3,.sp h4,.sp h5,.sp p{margin:0}
.sp-wrap{max-width:var(--wrap);margin:0 auto;padding:0 28px}

/* ---------- art / photos ---------- */
.sp-photo{position:absolute;inset:0;overflow:hidden;background:#0b0d12}
.sp-photo .sp-art{position:absolute;inset:0;width:100%;height:100%}
.sp-photo img.sp-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sp-photo img.sp-img.wk{object-position:center top}
.sp-logo{object-fit:contain;flex:none}
.sp-badge{display:inline-grid;place-items:center;border-radius:50%;color:#fff;font-weight:800;flex:none;letter-spacing:-.02em}

/* ---------- header (white) ---------- */
.sp-header{position:sticky;top:0;z-index:40;background:#fff;border-bottom:1px solid var(--line)}
.sp-bar{display:flex;align-items:center;justify-content:space-between;height:60px}
.sp-logo-t{display:flex;align-items:center;gap:12px;font-weight:800;letter-spacing:.2em;font-size:14px;color:#000}
.sp-logo-img{height:36px;width:auto;max-width:none}
.sp-slash{width:2px;height:22px;background:#000;transform:rotate(22deg);display:block;border-radius:1px}
.sp-navw{flex:0 1 760px;min-width:0;display:flex;align-items:center;gap:8px;margin:0 auto}
.sp-nav{flex:1;min-width:0;display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none}
.sp-nav::-webkit-scrollbar{display:none}
.sp .sp-nav a{flex:none;display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border-radius:999px;font-size:11.5px;font-weight:600;color:#4b5563;white-space:nowrap;transition:.2s}
.sp .sp-nav a:hover{color:#000;background:#f3f4f6}
.sp .sp-narr{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#f3f4f6;transition:.2s}
.sp .sp-narr:hover{background:#e5e7eb}
.sp-narr svg{width:14px;height:14px;stroke:#111;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sp-tools{display:flex;gap:18px;align-items:center}
.sp-mi{margin-left:18px}
.sp-tools svg{width:17px;height:17px;stroke:#111;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

/* ---------- hero ---------- */
.sp-hero{position:relative;height:400px;background:var(--dark);color:#fff;overflow:hidden}
.sp-slide{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .8s ease,visibility .8s}
.sp-slide.on{opacity:1;visibility:visible}
.sp-in{position:relative;z-index:2;height:100%;display:flex;align-items:flex-end;justify-content:space-between;padding-bottom:52px}
.sp-hlink{display:block}
.sp-tag{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.05em;margin-bottom:14px;text-transform:uppercase}
.sp-tag::before{content:"";width:10px;height:13px;background:var(--red);transform:skewX(-20deg);display:block}
.sp-hero h1{font-size:40px;line-height:1.08;font-weight:700;max-width:520px;letter-spacing:-.02em}
.sp-hero .d{font-size:13px;color:#ffffffd0;max-width:330px;margin:14px 0 0;line-height:1.55}
.sp-btn{display:inline-flex;align-items:center;gap:14px;background:#fff;color:#000!important;font-weight:600;font-size:12px;padding:10px 18px;border-radius:8px}
.sp-score{width:310px;margin-right:6px}
.sp-score .t{font-size:13px;font-weight:600;margin-bottom:14px}
.sp-score .row{display:flex;align-items:center;gap:16px}
.sp-score .n{font-size:38px;font-weight:700;display:flex;align-items:center;gap:12px}
.sp-score .n small{font-size:11px;font-weight:500;color:#ffffffaa}
.sp-score .m{font-size:11px;color:#ffffffbb;margin-top:12px;padding-left:76px;line-height:1.7}
/* ---- hero photo: sharp centre + mirrored, softened sides ---- */
.sp-hp{position:absolute;inset:0;overflow:hidden;background:#000;--fw:min(100%,1150px)}
.sp-hstage{position:absolute;top:0;bottom:0;left:50%;width:var(--fw);transform:translateX(-50%)}
.sp-hmain,.sp-hmir{position:absolute;top:0;height:100%;width:100%}
.sp-hmain img,.sp-hmir img{display:block;width:100%;height:100%;object-fit:cover;object-position:center top}
.sp-hmir{z-index:0}.sp-hmain{position:absolute;z-index:1}
.sp-hmir.l{right:calc(100% - 10px);transform:scaleX(-1)}
.sp-hmir.r{left:calc(100% - 10px);transform:scaleX(-1)}
.sp-hmir img{filter:blur(3px) saturate(1.05)}
.sp-hshade{position:absolute;inset:0;z-index:1;pointer-events:none;background:
 linear-gradient(0deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 30%),
 linear-gradient(90deg,rgba(0,0,0,.7) 0%,rgba(0,0,0,0) 52%),
 linear-gradient(270deg,rgba(0,0,0,.7) 0%,rgba(0,0,0,0) 52%),
 linear-gradient(90deg,rgba(0,0,0,.97) 0%,rgba(0,0,0,.82) calc(50% - var(--fw)/2),rgba(0,0,0,0) calc(50% - var(--fw)/2 + 300px),rgba(0,0,0,0) calc(50% + var(--fw)/2 - 300px),rgba(0,0,0,.82) calc(50% + var(--fw)/2),rgba(0,0,0,.97) 100%)}
.sp-hlogo{display:flex;flex-direction:column;align-items:center;gap:12px;margin-right:56px;align-self:center;margin-bottom:-52px;filter:drop-shadow(0 6px 24px rgba(0,0,0,.6))}
.sp-hlogo span{font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.sp .sp-harr{position:absolute;z-index:6;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:0;display:grid;place-items:center;background:none;border:0;color:#fff;transition:.2s;filter:drop-shadow(0 2px 6px rgba(0,0,0,.7))}
.sp .sp-harr:hover{background:none;color:#fff;transform:translateY(-50%) scale(1.18)}
.sp .sp-harr.l{left:18px}.sp .sp-harr.r{right:18px}
.sp .sp-harr svg{width:30px;height:30px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-dots{position:absolute;z-index:5;left:max(28px,calc((100% - var(--wrap))/2 + 28px));bottom:22px;display:flex;gap:8px}
.sp-dots button{width:34px;height:3px;background:#ffffff55;border-radius:3px;overflow:hidden;position:relative}
.sp-dots button.on::after{content:"";position:absolute;inset:0;background:#fff;animation:spfill 6s linear forwards}
@keyframes spfill{from{transform:translateX(-100%)}to{transform:none}}

/* ---------- leagues ---------- */
.sp-leagues{background:#fff;border-bottom:1px solid var(--line)}
.sp-leagues .row{display:flex;gap:12px;padding:16px 28px;overflow-x:auto;scrollbar-width:none}
.sp-lg{flex:1 0 98px;display:flex;flex-direction:column;align-items:center;gap:9px;padding:13px 6px;border:1px solid var(--line);border-radius:12px;font-size:10px;font-weight:600;text-align:center;background:#fff;transition:.2s;line-height:1.25}
.sp-lg:hover{box-shadow:0 8px 22px #0001;transform:translateY(-2px)}

/* ---------- section titles ---------- */
.sp-sec{margin:64px 0 18px;font-size:22px;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;justify-content:space-between}
.sp-sec a{font-size:11px;font-weight:600;color:var(--muted)}

/* ---------- top stories ---------- */
.sp-divider{height:1px;background:var(--line);margin-top:44px}
.sp-ts{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,.8fr) minmax(0,.95fr);gap:24px;align-items:stretch;margin-top:28px}
.sp-feat{position:relative;height:370px;border-radius:0;overflow:hidden;color:#fff}
.sp-fs{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s,visibility .6s}
.sp-fs.on{opacity:1;visibility:visible;pointer-events:auto}
.sp-fs::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0006 45%,#0000 75%)}
.sp-feat .cap{position:absolute;z-index:2;left:26px;right:80px;bottom:38px}
.sp-feat .cap .sp-tag{margin-bottom:10px}
.sp-feat h3{font-size:30px;line-height:1.1;margin:10px 0;font-weight:700}
.sp-feat .cap p{font-size:12px;color:#ffffffcc;max-width:380px;line-height:1.5}
.sp-feat .meta{position:absolute;z-index:2;left:26px;bottom:20px;font-size:11px;color:#ffffffcc;display:flex;gap:18px}
.sp-fdots{position:absolute;z-index:4;left:26px;bottom:16px;display:flex;gap:8px}
.sp-fdots button{width:34px;height:3px;background:#ffffff55;border-radius:3px;overflow:hidden;position:relative}
.sp-fdots button.on::after{content:"";position:absolute;inset:0;background:#fff;animation:spfill 7s linear forwards}
.sp .sp-arr{position:absolute;z-index:3;top:160px;transform:translateY(-50%);width:38px;height:38px;border-radius:0;border:0;display:grid;place-items:center;background:none;transition:.2s;filter:drop-shadow(0 2px 6px rgba(0,0,0,.7))}
.sp .sp-arr.l{left:22px}.sp .sp-arr.r{right:22px}
.sp .sp-arr:hover{transform:translateY(-50%) scale(1.18)}
.sp .sp-arr svg{width:28px;height:28px;stroke:#fff;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-list{display:flex;flex-direction:column;gap:14px;height:370px}
.sp-li{flex:1;min-height:0;display:flex;gap:16px;background:none;border:0;padding:0;border-radius:0;align-items:stretch}
.sp-li .tx{display:flex;flex-direction:column;justify-content:center;min-width:0}
.sp-li .th{position:relative;width:122px;height:100%;flex:none;overflow:hidden;border-radius:0}
.sp-li small{font-size:9px;font-weight:700;color:var(--red);letter-spacing:.05em;text-transform:uppercase}
.sp-li h4{font-size:15px;line-height:1.25;font-weight:600;margin:3px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sp-li span{font-size:11px;color:var(--muted)}

/* standings */
.sp-st{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:16px 16px 12px;box-shadow:0 6px 24px #0000000a;display:flex;flex-direction:column;height:370px}
.sp-st .top{position:relative}
.sp-dd{font-weight:700;font-size:14px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.sp-dd svg{width:12px;height:12px;stroke:#000;fill:none;stroke-width:2.5}
.sp-menu{position:absolute;top:30px;left:0;background:#fff;border:1px solid var(--line);border-radius:10px;box-shadow:0 14px 32px #0002;padding:6px;z-index:10;min-width:190px}
.sp-menu button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:8px 10px;font-size:12px;font-weight:500;border-radius:7px}
.sp-menu button:hover{background:var(--bg)}
.sp-tabwrap{display:flex;align-items:stretch;gap:6px;margin:2px 0 6px}
.sp .sp-tarr{flex:none;width:18px;display:grid;place-items:center;border-bottom:1px solid var(--line);color:#111;transition:.2s}
.sp .sp-tarr:hover{color:var(--red)}
.sp .sp-tarr:disabled{opacity:.2;cursor:default;color:#111}
.sp .sp-tarr svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;margin-bottom:6px}
.sp-tabs{flex:1;min-width:0;display:flex;gap:16px;margin:0;border-bottom:1px solid var(--line);font-size:11px;color:var(--muted);font-weight:500;overflow-x:auto;scrollbar-width:none}
.sp-tabs button{display:inline-flex;align-items:center;gap:6px;padding-bottom:8px;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.sp-tabs button.on{color:var(--red);border-color:var(--red);font-weight:700}
.sp-tbl{flex:1;min-height:0;display:flex}
.sp-st table{width:100%;height:100%;font-size:12px;display:flex;flex-direction:column;border-collapse:collapse}
.sp-st thead{display:block}
.sp-st tbody{display:flex;flex-direction:column;flex:1;min-height:0}
.sp-st tr{display:grid;grid-template-columns:20px minmax(0,1fr) 22px 22px 22px 22px 34px 32px;align-items:center}
.sp-st tbody tr{flex:1;border-top:1px solid #f1f2f4}
.sp-st th{font-weight:500;color:var(--muted);text-align:center;padding:8px 0;font-size:11px}
.sp-st td{padding:0;text-align:center}
.sp-st td,.sp-st th{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-st th:nth-child(2),.sp-st td:nth-child(2){text-align:left}
.sp-st .club{display:flex;align-items:center;gap:8px;font-weight:600}
.sp-st .pts{font-weight:800}
.sp .sp-full{display:block;margin:8px 0 0;text-align:center;font-size:12px;font-weight:700;color:#111}
.sp .sp-full:hover{color:var(--red)}

/* ---------- shorts ---------- */
.sp-shwrap{position:relative}
.sp-shorts{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:6px 0 10px;-webkit-overflow-scrolling:touch}
.sp-shorts::-webkit-scrollbar{display:none}
.sp .sp-sarr{position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:28px;height:46px;border-radius:0;background:none;color:#000;border:0;box-shadow:none;display:grid;place-items:center;transition:.2s}
.sp .sp-sarr:hover{background:none;color:var(--red)}
.sp .sp-sarr.l{left:-28px}.sp .sp-sarr.r{right:-28px}
.sp .sp-sarr svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-sh{position:relative;flex:0 0 calc((100% - 60px)/4);scroll-snap-align:start;aspect-ratio:9/14;border-radius:var(--radius);overflow:hidden;color:#fff;display:block;transition:.3s}
.sp .sp-sh{color:#fff}
.sp-sh:hover{transform:translateY(-4px)}
.sp-sh::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000f 0%,#000a 30%,#0000 62%)}
.sp-sh .play{position:absolute;z-index:2;top:16px;right:16px;width:36px;height:36px;border-radius:50%;background:#0007;backdrop-filter:blur(6px);display:grid;place-items:center;border:1px solid #fff5}
.sp-sh .play svg{width:12px;height:12px;fill:#fff}
.sp-sh .dur{position:absolute;z-index:2;top:22px;left:16px;font-size:10px;font-weight:700;background:var(--red);padding:3px 8px;border-radius:5px}
.sp-sh .cap{position:absolute;z-index:2;left:20px;right:20px;bottom:20px}
.sp-sh small{font-size:12px;font-weight:700;letter-spacing:.08em;color:#ffffffdd}
.sp-sh h4{font-size:22px;line-height:1.25;font-weight:600;margin:8px 0}
.sp-sh p{font-size:14px;color:#ffffffdd;line-height:1.45}

/* ---------- middle ---------- */
.sp-mid{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:20px;margin-top:44px;align-items:stretch}
.sp-left{display:flex;flex-direction:column}
.sp-f1{position:relative;border-radius:var(--radius);overflow:hidden;color:#fff;min-height:170px;display:flex;align-items:center;padding:0 30px;background:#0b0d12}
.sp-f1::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#000 0%,#000c 40%,#0000 85%)}
.sp-f1 .tx{position:relative;z-index:2}
.sp-f1 h3{font-size:28px;line-height:1.25;margin:8px 0 6px;font-weight:600}
.sp-f1 p{font-size:14px;color:#ffffffcc;margin-bottom:14px}
.sp-f1 .sp-btn{padding:8px 14px;font-size:11px}
.sp-cd{position:absolute;z-index:2;right:30px;top:50%;transform:translateY(-50%);display:flex;gap:10px;text-align:center}
.sp-cd div{background:#ffffff18;backdrop-filter:blur(8px);border:1px solid #ffffff30;border-radius:10px;padding:10px 12px;min-width:58px}
.sp-cd b{font-size:22px;display:block}
.sp-cd span{font-size:9px;color:#ffffffaa;text-transform:uppercase;letter-spacing:.06em}
.sp-world{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 16px;flex:1;align-content:start}
.sp-wc{background:none;border:0;border-radius:0;overflow:visible;display:flex;flex-direction:column;gap:10px;transition:.25s}
.sp-wc:hover{transform:translateY(-3px)}
.sp-wc .im{position:relative;aspect-ratio:16/10;border-radius:10px;overflow:hidden;flex:none}
.sp-wc .tx{padding:0}
.sp-wc h5{font-size:15px;line-height:1.25;margin:0;font-weight:600}

/* today's matches */
.sp-match{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:18px 18px 6px;display:flex;flex-direction:column}
.sp-match .mh{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px}
.sp-match h4{font-size:17px;font-weight:700}
.sp-match .mh a{font-size:11px;font-weight:600;color:var(--muted)}
.sp-cats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:4px}
.sp-cats button{display:flex;align-items:center;justify-content:center;gap:5px;padding:9px 2px;border-radius:8px;border:1px solid var(--line);font-size:11px;font-weight:600;color:#4b5563;white-space:nowrap;min-width:0}
.sp-cats button.on{background:#0b0d12;color:#fff;border-color:#0b0d12}
.sp-cats .ic{font-size:13px;line-height:1}
.sp-mrows{display:flex;flex-direction:column;flex:1}
.sp-mr{flex:1;min-height:52px;display:grid;grid-template-columns:44px minmax(0,1fr) 84px;gap:8px;align-items:center;border-top:1px solid #eef0f2;padding:6px 0}
.sp-mr:first-child{border-top:0}
.sp-mr .tm{display:flex;flex-direction:column;align-items:center;gap:4px}
.sp-mr .tm b{font-size:12px;font-weight:700}
.sp-mr .tt{display:flex;flex-direction:column;gap:6px;min-width:0;width:150px;max-width:100%;margin:0 auto}
.sp-mr .tt div{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;min-width:0}
.sp-mr .tt span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-mr .tv{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;font-weight:600;color:#6b7280;text-align:center;line-height:1.2}
.sp-mr .tv svg{width:12px;height:12px;stroke:#9ca3af;fill:none;stroke-width:2;flex:none}

/* ---------- footer ---------- */
.sp-foot{margin-top:64px;background:#08090c;color:#9ca3af;padding-top:56px;font-size:13px}
.sp-ft{display:grid;grid-template-columns:1.4fr 2fr 1fr 1fr;gap:36px;padding-bottom:44px}
.sp-flogo{height:76px;width:auto;max-width:none;display:block}
.sp-fabout p{margin:16px 0 20px;line-height:1.7;max-width:300px}
.sp-soc{display:flex;gap:10px}
.sp-soc a{width:36px;height:36px;border-radius:50%;border:1px solid #ffffff26;display:grid;place-items:center;transition:.2s}
.sp .sp-soc a:hover{background:#e5182a;border-color:#e5182a}
.sp-soc svg{width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sp-foot h5{display:flex;align-items:center;gap:9px;color:#fff;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}
.sp-foot h5::before{content:"";width:8px;height:12px;background:var(--red);transform:skewX(-20deg);display:block}
.sp-foot ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.sp-foot ul.sp-f2{display:grid;grid-template-columns:repeat(2,minmax(0,max-content));gap:11px 28px;align-content:start}
.sp .sp-foot li a{transition:.2s}
.sp .sp-foot li a:hover{color:#fff;padding-left:4px}
.sp-fnl p{line-height:1.6;margin:0 0 14px}
.sp-fnl form{display:flex;gap:8px}
.sp-foot input{flex:1;min-width:0;height:40px;padding:0 14px;border-radius:10px;border:1px solid #ffffff26;background:#ffffff0f;color:#fff;font:inherit;font-size:13px;outline:none}
.sp-foot input::placeholder{color:#6b7280}
.sp-foot input:focus{border-color:#ffffff66}
.sp .sp-foot form button{height:40px;padding:0 16px;border-radius:10px;background:var(--red);color:#fff;font-size:12.5px;font-weight:700;transition:.2s}
.sp .sp-foot form button:hover{background:#c8101f}
.sp-fbar{border-top:1px solid #ffffff1a;padding:20px 0 76px;display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#6b7280}

/* ---------- live ticker ---------- */
.sp-live{position:fixed;left:0;right:0;bottom:0;z-index:50;height:56px;background:#262e40;color:#fff;display:flex;align-items:center;border-top:1px solid #ffffff26}
.sp-live .lb{flex:none;height:100%;display:flex;align-items:center;gap:10px;padding:0 24px;font-size:11px;font-weight:800;letter-spacing:.08em;background:#262e40;position:relative;z-index:2;box-shadow:12px 0 16px #262e40}
.sp-live .lb::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--red);animation:spblink 1.2s infinite}
@keyframes spblink{50%{opacity:.25}}
.sp-mq{flex:1;overflow:hidden}
.sp-track{display:flex;gap:14px;width:max-content;animation:sprun 55s linear infinite}
.sp-mq:hover .sp-track{animation-play-state:paused}
@keyframes sprun{to{transform:translateX(-50%)}}
.sp-lm{display:flex;align-items:center;gap:10px;padding:7px 16px;border:1px solid #ffffff3a;border-radius:10px;font-size:11px;font-weight:600;white-space:nowrap}
.sp-lm b{font-size:13px;margin:0 2px}
.sp-lm s{text-decoration:none;color:#ff4d5d;font-size:10px}

/* ---------- today's matches ---------- */
.sp-tmwrap{margin-top:22px}
.sp-tmbox{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 8px 28px #0000000f}
.sp-tmh{position:relative;display:flex;align-items:center;gap:18px;padding:12px 20px 2px}
.sp-tmt{display:flex;align-items:center;gap:10px;flex:none;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:.01em;white-space:nowrap}
.sp-tmt svg{width:24px;height:24px;stroke:var(--red);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sp-pills{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
.sp-pills::-webkit-scrollbar{display:none}
.sp .sp-pills button,.sp .sp-tmh>button{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:#f3f4f6;font-size:12.5px;font-weight:600;color:#111;white-space:nowrap;transition:.2s}
.sp .sp-pills button:hover,.sp .sp-tmh>button:hover{background:#e5e7eb}
.sp .sp-pills button.on,.sp .sp-tmh>button.on{background:#0b0d12;color:#fff}
.sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
.sp-pills svg,.sp-tmh>button svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sp-tmmenu{position:absolute;z-index:30;right:20px;top:calc(100% - 2px);min-width:230px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 32px #0002;padding:6px;display:flex;flex-direction:column}
.sp .sp-tmmenu button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;font-size:12.5px;font-weight:600;border-radius:8px}
.sp .sp-tmmenu button:hover{background:var(--bg)}
.sp .sp-tmmenu button.on{background:#0b0d12;color:#fff}
.sp-tmrow{display:flex;align-items:center;padding:2px 0 10px}
.sp-tmpad{flex:none;width:52px;display:grid;place-items:center}
.sp .sp-tmarr{width:34px;height:34px;border-radius:50%;background:#f1f2f4;display:grid;place-items:center;transition:.2s}
.sp .sp-tmarr:hover{background:#e5e7eb}
.sp-tmarr svg{width:16px;height:16px;stroke:#111;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-tmtrack{flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.sp-tmtrack::-webkit-scrollbar{display:none}
.sp-tmcard{flex:0 0 33.3333%;scroll-snap-align:start;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px;padding:8px 20px;border-left:1px solid var(--line);transition:.2s}
.sp-tmcard:first-child{border-left:0}
.sp-tmcard:hover{background:#fafbfc}
.sp-tmcard .side{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;font-weight:600;line-height:1.2;min-width:0}
.sp-tmcard .time{display:flex;flex-direction:column;align-items:center;gap:2px}
.sp-tmcard .time small{font-size:10px;color:var(--muted);font-weight:600;max-width:96px;text-align:center;line-height:1.2}
.sp-tmcard .time .tv{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:#6b7280;max-width:112px;line-height:1.2}
.sp-tmcard .time .tv svg{width:14px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sp-tmcard .time .tv span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-tmcard .time b{font-size:15px;font-weight:700}

/* ---------- sports blocks ---------- */
.sp-blks{margin-top:14px}
.sp-blk{margin-top:30px;border:1px solid var(--line);border-radius:20px;padding:26px 26px 28px;background:#fff}
.sp-bh{display:flex;align-items:center;justify-content:space-between;gap:16px}
.sp-blk h2{display:flex;align-items:center;gap:12px;font-size:28px;line-height:1;font-weight:800;letter-spacing:.01em;text-transform:uppercase}
.sp-blk h2::before{content:"";width:11px;height:24px;background:var(--red);transform:skewX(-20deg);display:block;flex:none}
.sp-bh>a{font-size:12px;font-weight:600;color:var(--muted);white-space:nowrap}
.sp-bh>a:hover{color:var(--red)}
.sp-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:16px 0 20px}
.sp-chips::-webkit-scrollbar{display:none}
.sp-chips a{flex:none;padding:6px 13px;border:1px solid var(--line);border-radius:999px;font-size:11px;font-weight:600;color:#4b5563;background:#fff;transition:.2s}
.sp-chips a:hover{border-color:#111;color:#111}
.sp-bg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;align-items:stretch}
.sp-mg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 16px;align-content:start}
.sp-mt{display:flex;flex-direction:column;gap:8px;transition:.25s}
.sp-mt:hover{transform:translateY(-3px)}
.sp-mt .im{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;flex:none}
.sp-mt small,.sp-bigt .sp-lbl{font-size:10px;font-weight:700;color:var(--red);letter-spacing:.05em;text-transform:uppercase}
.sp-mt h4{font-size:18px;line-height:1.25;font-weight:600}
.sp-mt span{font-size:11px;color:var(--muted)}
.sp-bigt{display:flex;flex-direction:column;gap:12px;transition:.25s}
.sp-bigt:hover{transform:translateY(-3px)}
.sp-bigt .im{position:relative;flex:none;height:365px;min-height:0;border-radius:14px;overflow:hidden}
.sp-bigt .tx{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0}
.sp-bigt h3{font-size:clamp(28px,3.3vw,44px);line-height:1.25;font-weight:600;letter-spacing:0}
.sp-bigt .tx span{font-size:11px;color:var(--muted);margin-top:auto}

/* ---------- responsive ---------- */
@media(max-width:1100px){
  .sp-ts{grid-template-columns:1fr 1fr}.sp-feat{grid-column:1/-1}.sp-list,.sp-st{height:auto}.sp-li{min-height:84px}.sp-st tbody tr{min-height:40px}
  .sp-sh{flex-basis:calc((100% - 20px)/2)}.sp-mid{grid-template-columns:1fr}.sp-world{grid-template-columns:repeat(2,1fr)}
  .sp-score{display:none}.sp-hlogo{display:none}
}
@media(max-width:640px){
  .sp-sh{flex-basis:72%}
  .sp-hero h1{font-size:28px}.sp .sp-harr{width:36px;height:36px}.sp .sp-harr.l{left:8px}.sp .sp-harr.r{right:8px}.sp-ts{grid-template-columns:1fr}
    .sp-cd{display:none}.sp-wrap{padding:0 16px}.sp .sp-sarr{display:none}
}

@media(max-width:768px){
  .sp{overflow-x:clip}
  .sp .sp-wrap{padding-left:16px;padding-right:16px}
  .sp-ts>*,.sp-mid>*,.sp-left,.sp-match,.sp-st{min-width:0}

  /* header */
  .sp .sp-bar{height:auto}
  .sp .sp-logo-img{height:30px}
  .sp .sp-tools{gap:14px}

  /* HERO: ince, yatay; sagdan sola kaydirilabilir */
  .sp .sp-hero{height:260px;touch-action:pan-y}
  .sp .sp-hp{--fw:100%}
  .sp .sp-hstage{width:100%;left:0;transform:none}
  .sp .sp-hmir{display:none}
  .sp .sp-hmain img{object-position:center 25%}
  .sp .sp-hshade{background:linear-gradient(0deg,rgba(0,0,0,.92) 0%,rgba(0,0,0,.55) 42%,rgba(0,0,0,.05) 75%),linear-gradient(180deg,rgba(0,0,0,.3) 0%,rgba(0,0,0,0) 25%)}
  .sp .sp-in{align-items:flex-end;justify-content:flex-start;padding:0 16px 36px}
  .sp .sp-in>div:first-child{width:100%;max-width:100%}
  .sp .sp-hero h1{font-size:22px;line-height:1.15;max-width:100%}
  .sp .sp-hero .d{max-width:100%;font-size:12px;margin:6px 0 0;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
  .sp .sp-hero .sp-btn{padding:8px 14px;font-size:11px;gap:10px}
  .sp .sp-tag{margin-bottom:8px;font-size:10.5px}
  .sp .sp-hlogo{display:none}
  .sp .sp-hlogo img,.sp .sp-hlogo .sp-badge{width:38px!important;height:38px!important}
  .sp .sp-dots{left:16px;bottom:16px}
  .sp .sp-dots button{width:16px}
  /* oklar: alttaki manset gibi dikey ortada, iki yanda */
  .sp .sp-harr{top:110px;bottom:auto;transform:translateY(-50%);width:32px;height:32px}
  .sp .sp-harr:hover{transform:translateY(-50%)}
  .sp .sp-harr.l{left:4px;right:auto}
  .sp .sp-harr.r{right:4px;left:auto}
  .sp .sp-harr svg{width:24px;height:24px}

  /* leagues */
  .sp .sp-leagues .row{gap:10px}
  .sp .sp-lg{flex:0 0 84px;padding:11px 4px}

  /* section titles */
  .sp .sp-sec{margin:34px 0 14px;font-size:20px}
  .sp .sp-divider{margin-top:30px}

  /* TOP STORIES: alttaki buyuk slider mobilde kalkti (haberler ustteki slidera tasindi) */
  .sp .sp-ts{grid-template-columns:minmax(0,1fr);gap:20px;margin-top:22px}
  .sp .sp-ts .sp-feat{display:none}
  .sp .sp-list{height:auto;gap:14px}
  .sp .sp-li{flex:none;height:108px;min-height:0;gap:12px}
  .sp .sp-li .th{width:150px;border-radius:8px}
  .sp .sp-li h4{font-size:14.5px}

  /* standings */
  .sp .sp-st{height:auto;padding:14px 12px 12px}
  .sp .sp-tbl{display:block;flex:none}
  .sp .sp-st table{height:auto;display:table;width:100%}
  .sp .sp-st thead,.sp .sp-st tbody{display:block}
  .sp .sp-st tbody{flex:none}
  .sp .sp-st tr{grid-template-columns:18px minmax(0,1fr) 20px 20px 20px 20px 30px 28px}
  .sp .sp-st tbody tr{flex:none;min-height:40px}
  .sp .sp-st th,.sp .sp-st td{font-size:11px}
  .sp .sp-st .club{gap:6px;font-size:11.5px;min-width:0}
  .sp .sp-st .club span,.sp .sp-st .club{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  /* SHORTS */
  .sp .sp-shorts{gap:12px;margin-right:-16px;padding-right:16px}
  .sp .sp-sh{flex:0 0 66%;border-radius:12px}
  .sp .sp-sh .cap{left:14px;right:14px;bottom:14px}
  .sp .sp-sh small{font-size:10.5px}
  .sp .sp-sh h4{font-size:17px;margin:6px 0}
  .sp .sp-sh p{font-size:12px}
  .sp .sp-sh .play{top:12px;right:12px;width:32px;height:32px}
  .sp .sp-sh .dur{top:17px;left:12px}
  .sp .sp-sarr{display:none}

  /* MIDDLE */
  .sp .sp-mid{grid-template-columns:minmax(0,1fr);gap:28px;margin-top:30px}
  .sp .sp-f1{flex-direction:column;align-items:flex-start;justify-content:center;gap:16px;padding:22px 18px;min-height:0}
  .sp .sp-f1::after{background:linear-gradient(0deg,#000d 0%,#0009 55%,#0004 100%)}
  .sp .sp-f1 h3{font-size:22px}
  .sp .sp-f1 p{font-size:13px;margin-bottom:12px}
  .sp .sp-cd{display:flex;position:static;transform:none;gap:8px}
  .sp .sp-cd div{padding:8px 10px;min-width:52px}
  .sp .sp-cd b{font-size:18px}
  .sp .sp-world{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}
  .sp .sp-wc h5{font-size:13.5px}

  /* today's matches */
  .sp .sp-match{padding:16px 14px 4px}
  .sp .sp-cats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sp .sp-cats button{padding:10px 4px;font-size:12px}
  .sp .sp-mr{grid-template-columns:42px minmax(0,1fr) 72px;gap:8px}
  .sp .sp-mr .tt{width:100%;margin:0}
  .sp .sp-mr .tv{font-size:9.5px}

  /* live ticker */
  .sp .sp-live{height:46px}
  .sp .sp-live .lb{padding:0 12px;font-size:9.5px;gap:7px}
  .sp .sp-lm{padding:5px 12px;font-size:10px;gap:8px}
  .sp .sp-lm b{font-size:12px}
}

@media(max-width:1100px){
  .sp .sp-bar{flex-wrap:wrap}
  .sp .sp-logo-t,.sp .sp-tools{height:54px}
  .sp .sp-navw{order:3;flex:0 0 100%;margin:0;padding:0 0 10px}
  .sp .sp-tmcard{flex-basis:50%}
}

@media(max-width:768px){
  .sp .sp-narr{display:none}
  .sp .sp-tmwrap{margin-top:16px}
  .sp .sp-tmh{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px 8px;padding:10px 12px 0}
  .sp .sp-tmt{font-size:13px;grid-column:1/-1;gap:8px}
  .sp .sp-tmt svg{width:18px;height:18px}
  .sp .sp-tmh>button{padding:6px 12px;font-size:11.5px}
  .sp .sp-pills button{padding:6px 12px;font-size:11.5px}
  .sp .sp-tmmenu{left:14px;right:14px;min-width:0}
  .sp .sp-tmpad{display:none}
  .sp .sp-tmrow{padding:2px 0 8px}
  .sp .sp-tmcard{flex-basis:46%;padding:8px 6px;gap:6px 4px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"t t" "a b";align-items:start}
  .sp .sp-tmcard .time{grid-area:t;flex-direction:column;justify-content:center;gap:2px}
  .sp .sp-tmcard .time b{font-size:13px}
  .sp .sp-tmcard .time .tv{font-size:9.5px;max-width:100%}
  .sp .sp-tmcard .side:first-child{grid-area:a}
  .sp .sp-tmcard .side:last-child{grid-area:b}
  .sp .sp-tmcard .side{gap:4px;font-size:10.5px}
  .sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:28px!important;height:28px!important}
  .sp .sp-tmcard .side span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
  .sp .sp-blk{padding:18px 14px 20px;margin-top:22px;border-radius:16px}
  .sp .sp-blk h2{font-size:21px;gap:10px}
  .sp .sp-blk h2::before{height:20px;width:9px}
  .sp .sp-chips{margin:12px 0 14px}
  .sp .sp-bg{grid-template-columns:minmax(0,1fr);gap:16px}
  .sp .sp-bg .sp-bigt{order:-1}
  .sp .sp-bigt .im{flex:none;height:auto;min-height:0;aspect-ratio:16/10}
  .sp .sp-bigt h3{font-size:21px}
  .sp .sp-bigt .tx span{margin-top:0}
  .sp .sp-mg{gap:16px 12px}
  .sp .sp-mt h4{font-size:15px}
}

@media(max-width:1100px){
  .sp .sp-ft{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}
  .sp .sp-fabout,.sp .sp-fnl,.sp .sp-fsp{grid-column:1/-1}
  .sp .sp-foot ul.sp-f2{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px;align-items:start}
  .sp .sp-foot ul.sp-f2 li a{display:block;line-height:1.35}
  .sp .sp-fabout p{max-width:480px}
}
@media(max-width:640px){
  .sp .sp-foot{margin-top:40px;padding-top:40px}
  .sp .sp-fbar{flex-direction:column;padding-bottom:70px}
}

@media(max-width:768px){
  /* header: menu left, logo center, tools right */
  .sp .sp-bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}
  .sp .sp-tools{order:3;justify-self:end}
  .sp .sp-mi{order:1;justify-self:start;margin-left:0}
  .sp .sp-logo-t{order:2;justify-self:center}
  .sp .sp-navw{order:4;grid-column:1/-1}
  .sp .sp-narr{display:grid;width:26px;height:26px}
  /* today's matches: scroll arrows */
  .sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
  .sp .sp-tmrow{position:relative}
  .sp .sp-tmpad:first-child{display:block;position:absolute;left:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
  .sp .sp-tmpad:first-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
  .sp .sp-tmpad:last-child{display:block;position:absolute;right:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
  .sp .sp-tmpad:last-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
  /* 4 cards under today's matches */
  .sp .sp-world{grid-template-columns:minmax(0,1fr);gap:24px}
  .sp .sp-wc .im{aspect-ratio:16/10}
  .sp .sp-wc h5{font-size:17px}
  /* news list under today's matches: bigger titles, text starts at the top next to the thumbnail */
  .sp .sp-li{height:116px}
  .sp .sp-li .th{width:150px}
  .sp .sp-li .tx{justify-content:flex-start}
  .sp .sp-li small{font-size:12px;letter-spacing:.06em}
  .sp .sp-li h4{font-size:17px;line-height:1.25;margin:4px 0 0;-webkit-line-clamp:4}
  /* shorts arrows */
  .sp .sp-sarr{display:grid;width:34px;height:34px;border-radius:50%;background:#000b;color:#fff;border:1px solid #fff4}
  .sp .sp-sarr:hover{background:#000b;color:#fff}
  .sp .sp-sarr.l{left:6px}.sp .sp-sarr.r{right:2px}
  .sp .sp-sarr svg{width:18px;height:18px}
}

/* ===== NBA category page ===== */
.nb-main{display:grid;grid-template-columns:minmax(0,790px) minmax(420px,1fr);grid-template-areas:"head tabs" "slider panel" "news panel";grid-template-rows:auto auto 1fr;gap:18px 28px;margin:30px 0 6px;align-items:start}
.nb-cond{font-family:"Barlow Condensed","Oswald","Arial Narrow",Inter,sans-serif}
.nb-head{grid-area:head;display:flex;align-items:center;gap:14px}
.nb-head h1{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:54px;line-height:1;font-weight:700;letter-spacing:.01em;text-transform:uppercase}
.nb-tabs{grid-area:tabs;align-self:end;display:flex;gap:18px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.nb-tabs::-webkit-scrollbar{display:none}
.nb-tabs button{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:19px;font-weight:600;line-height:1;letter-spacing:.02em;text-transform:uppercase;color:#8d9099;padding:0 0 13px;flex:none;border-bottom:3px solid transparent;white-space:nowrap;transition:color .15s}
.nb-tabs button:hover{color:var(--ink)}
.nb-tabs button.on{color:var(--ink);border-color:var(--ink)}
.nb-slider{grid-area:slider;position:relative;width:100%;aspect-ratio:790/430;border-radius:16px;overflow:hidden;background:#12151c}
.nb-sl{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s,visibility .6s;color:#fff}
.nb-sl.on{opacity:1;z-index:1;visibility:visible;pointer-events:auto}
.nb-sl::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0006 42%,#0000 72%)}
.nb-sl .cap{position:absolute;z-index:2;left:28px;right:90px;bottom:44px}
.nb-sl h3{font-size:30px;line-height:1.15;font-weight:700;margin:10px 0}
.nb-sl p{font-size:14px;color:#ffffffdd;line-height:1.45;max-width:520px}
.nb-sl .sp-tag{margin-bottom:0}
.nb-slider .nb-arr{position:absolute;z-index:5;top:calc(34% + 50px);transform:translateY(-50%);width:38px;height:38px;display:grid;place-items:center;filter:drop-shadow(0 2px 6px #0008);color:#fff}
.nb-slider .nb-arr.l{left:12px}.nb-slider .nb-arr.r{right:12px}
.nb-slider .nb-arr svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.nb-slider .sp-fdots{z-index:6}
.nb-news{grid-area:news;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.nb-nc .im{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;margin-bottom:9px;background:#e8eaee}
.nb-nc small{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;color:var(--red);text-transform:uppercase;margin-bottom:3px}
.nb-nc h4{font-size:15px;line-height:1.25;font-weight:600}
.nb-nc:hover h4{color:var(--red)}
.nb-panel{grid-area:panel;min-width:0}
.nb-ph{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:32px;line-height:1.05;font-weight:700;text-transform:uppercase;margin:2px 0 14px}
.nb-sub{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:15px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;padding:0 0 9px;border-bottom:1px solid var(--ink);margin:18px 0 0}
.nb-sub a{font-size:13px;color:var(--muted);font-weight:600}
.nb-seg{display:inline-flex;background:#f1f2f4;border-radius:999px;padding:3px;margin-bottom:12px}
.nb-seg button{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:15px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:7px 18px;border-radius:999px;color:#6b7280}
.nb-seg button.on{background:var(--ink);color:#fff}
.nb-scroll{overflow-x:auto;scrollbar-width:thin}
.nb-tbl{min-width:470px}
.nb-tr{display:grid;grid-template-columns:20px minmax(0,1fr) 46px 44px 38px 42px 42px 40px 38px;gap:6px;align-items:center;padding:0 2px;height:46px;border-bottom:1px solid var(--line);font-size:13px;font-variant-numeric:tabular-nums}
.nb-tr.h>span:nth-child(2){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-tr.h{height:34px;color:#8d9099;font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.nb-tr>*:not(:nth-child(2)){text-align:center}
.nb-tr>:first-child{color:#8d9099;font-size:12px}
.nb-tr .tm{display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px;min-width:0;overflow:hidden;white-space:nowrap}
.nb-tr .tm a:hover{text-decoration:underline}
.nb-tr b{font-weight:700}
.nb-tr .w{color:#0a8f3c;font-weight:700}.nb-tr .l{color:var(--red);font-weight:700}
.nb-tr.cut{border-bottom:1px dashed #8d9099}
.nb-sg{display:grid;grid-template-columns:1fr 1fr;gap:0 26px}
.nb-si{padding:16px 0 18px;border-bottom:1px solid var(--line)}
.nb-si .lb{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:14px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:10px}
.nb-si .bd{display:flex;align-items:center;gap:12px}
.nb-ring{flex:none;width:54px;height:54px;border-radius:50%;border:1px solid #d9dce2;display:grid;place-items:center;background:#fff}
.nb-si .nm{font-size:12.5px;font-weight:600;line-height:1.2;color:#222}
.nb-si .v{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:46px;line-height:1;font-weight:700;margin-top:2px}
.nb-si .v small{font-size:11px;font-weight:600;color:#8d9099;margin-left:5px;letter-spacing:.04em}
.nb-day{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:21px;font-weight:700;text-transform:uppercase;margin:18px 0 4px;display:flex;justify-content:space-between;align-items:baseline}
.nb-day:first-child{margin-top:0}
.nb-day small{font-size:13px;color:#8d9099;font-weight:600}
.nb-tg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 10px}
.nb-tg a{display:flex;align-items:center;gap:10px;padding:10px 6px;border-radius:10px;font-weight:600;font-size:14px;min-width:0}
.nb-tg a:hover{background:#f3f4f6}
.nb-tg a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nb-empty{padding:26px 0;color:var(--muted);font-size:14px}
.nb-tmempty{padding:26px 22px 30px;color:var(--muted);font-size:14px}
.nb-nbc{margin-top:46px}
.nb-fsp{display:flex;flex-wrap:wrap;gap:22px 26px;padding:0 0 34px;margin-bottom:38px;border-bottom:1px solid #ffffff1f}
.nb-fsp a{display:flex;flex-direction:column;align-items:center;gap:8px;width:74px;font-size:11px;font-weight:600;color:#cbd0da;text-align:center;line-height:1.2}
.nb-fsp a span.c{width:48px;height:48px;border-radius:50%;background:#fff;display:grid;place-items:center}
.nb-fsp a:hover{color:#fff}
.nb-fh{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#fff;margin-bottom:16px;display:flex;align-items:center;gap:9px}
.nb-fh::before{content:"";width:8px;height:12px;background:var(--red);transform:skewX(-20deg);display:block}
@media(max-width:1100px){
  .nb-main{grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "slider" "tabs" "panel" "news";grid-template-rows:auto;gap:16px}
  .nb-news{grid-template-columns:repeat(2,minmax(0,1fr))}
  .nb-sl h3{font-size:24px}
}
@media(max-width:768px){
  .nb-main{margin-top:18px}
  .nb-head h1{font-size:40px}
  .nb-slider{aspect-ratio:16/11;border-radius:12px}
  .nb-sl .cap{left:16px;right:16px;bottom:34px}
  .nb-sl h3{font-size:19px;margin:7px 0}
  .nb-sl p{display:none}
  .nb-slider .nb-arr{top:calc(22% + 50px);width:32px;height:32px}
  .nb-slider .sp-fdots{left:16px;bottom:14px}
  .nb-tabs{gap:18px}
  .nb-ph{font-size:27px}
  .nb-sg{gap:0 16px}
  .nb-si .v{font-size:38px}
  .nb-ring{width:46px;height:46px}
  .nb-tg{grid-template-columns:repeat(2,minmax(0,1fr))}
  .nb-nc h4{font-size:14.5px}
  .nb-fsp{gap:18px 12px;justify-content:center}
}

/* ===== NBA page v2: mavi bant, boşluk çözümü, scores, videolar, footer ===== */
.nb-main{display:grid;grid-template-columns:minmax(0,790px) minmax(420px,1fr);grid-template-areas:"bar bar" "slider panel" "news panel";grid-template-rows:auto auto 1fr;gap:18px 28px;margin:30px 0 6px;align-items:start}
.nb-bar{grid-area:bar;display:flex;align-items:center;justify-content:space-between;gap:24px;background:#17408b;color:#fff;border-radius:18px;padding:16px 30px 16px 22px}
.nb-head{display:flex;align-items:center;gap:20px}
.nb-lg{flex:none;width:92px;height:92px;border-radius:18px;background:#fff;display:grid;place-items:center}
.nb-head h1{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:72px;line-height:1;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:#fff}
.nb-tabs{display:flex;gap:30px;border:0;align-self:center;overflow-x:auto;scrollbar-width:none;padding-top:4px}
.nb-tabs button{font-size:22px;color:#ffffffa6;padding:0 0 9px;border-bottom:3px solid transparent;flex:none}
.nb-tabs button:hover{color:#fff}
.nb-tabs button.on{color:#fff;border-color:#fff}
.nb-panel{scroll-margin-top:70px}
.nb-news{align-items:stretch;gap:14px}
.nb-nc{display:flex;flex-direction:column;min-height:0}
.nb-nc .im{flex:1;min-height:70px;aspect-ratio:auto}
.nb-nc .tx{flex:none}
.nb-si .nm{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;line-height:1.2;color:#222}
.nb-si .nm:hover{text-decoration:underline}
.nb-ring{overflow:hidden}
.nb-face{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}
.nb-vs{position:relative}
.nb-vs .sp-shorts{gap:14px;padding-top:2px}
.nb-vs .sp-sh{flex:0 0 calc((100% - 14px)/2);aspect-ratio:9/15}
.nb-vs .sp-sh h4{font-size:17px;margin:6px 0 0}
.nb-vs .sp-sh .cap{left:14px;right:14px;bottom:14px}
.nb-vs .sp-sh p{display:none}
.nb-vs .sp-sarr.l{left:6px}.nb-vs .sp-sarr.r{right:6px}
/* footer (Fox Sports düzenine yakın) */
.nbf .nbf-top{display:flex;align-items:center;justify-content:space-between;gap:30px;padding-bottom:34px;border-bottom:1px solid #ffffff1f;margin-bottom:34px}
.nbf .nbf-top p{max-width:420px;margin-top:10px}
.nbf .nbf-cols{display:grid;grid-template-columns:1.1fr 1.2fr .9fr 1.3fr;gap:40px;padding-bottom:36px}
.nbf h5{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:17px;font-weight:700;letter-spacing:.03em;margin-bottom:16px}
.nbf h5::before{display:none}
.nbf ul{gap:14px}
.nbf li a{display:flex;align-items:center;gap:10px;color:#cbd0da;font-size:13.5px}
.nbf li a:hover{color:#fff}
.nbf .lgc{flex:none;width:24px;height:24px;border-radius:6px;background:#fff;display:grid;place-items:center}
.nbf .ico{flex:none;width:24px;height:24px;border-radius:6px;background:#ffffff1a;display:grid;place-items:center}
.nbf .ico svg{width:13px;height:13px;fill:#fff}
.nbf .nbf-bot{display:flex;justify-content:space-between;gap:40px;padding:6px 0 34px;border-top:1px solid #ffffff1f;padding-top:28px}
.nbf .nbf-legal{max-width:560px;font-size:12px;line-height:1.6;color:#8b93a3}
.nbf .nbf-legal a{color:#cbd0da}
.nbf .nbf-soc{display:flex;gap:26px;margin-top:22px}
.nbf .nbf-soc a{width:28px;height:28px;display:grid;place-items:center;color:#fff}
.nbf .nbf-soc svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nbf .nbf-lk{display:flex;flex-direction:column;align-items:flex-end;gap:12px;font-size:12px;color:#cbd0da}
.nbf .nbf-lk div{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px 18px}
.nbf .nbf-lk a:hover{color:#fff}
@media(max-width:1100px){
  .nb-main{grid-template-columns:minmax(0,1fr);grid-template-areas:"bar" "slider" "panel" "news";grid-template-rows:auto;gap:16px}
  .nb-news{grid-template-columns:repeat(2,minmax(0,1fr))}
  .nb-nc .im{flex:none;aspect-ratio:16/10}
  .nbf .nbf-cols{grid-template-columns:1fr 1fr}
  .nbf .nbf-bot,.nbf .nbf-top{flex-direction:column;align-items:flex-start}
  .nbf .nbf-lk{align-items:flex-start}.nbf .nbf-lk div{justify-content:flex-start}
}
@media(max-width:768px){
  .nb-bar{flex-wrap:wrap;gap:12px;padding:14px 16px 0}
  .nb-lg{width:64px;height:64px;border-radius:14px}
  .nb-head{gap:14px}
  .nb-head h1{font-size:48px}
  .nb-tabs{width:100%;gap:22px}
  .nb-tabs button{font-size:19px}
  .nb-sc{grid-template-columns:1fr}
  .nb-vs .sp-sh{flex-basis:calc((100% - 14px)/2)}
  .nbf .nbf-cols{grid-template-columns:1fr;gap:28px}
  .nbf .nbf-soc{gap:20px}
}


/* ===== NBA page v3 ===== */
/* mavi bant: tam genişlik */
.nb-band{margin-top:22px;background:#1d428a;color:#fff}
.nb-band .nb-bi{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;padding-top:18px;padding-bottom:0}
.nb-band .nb-head{display:flex;align-items:center;gap:22px;padding-bottom:18px}
.nb-band .nb-lg{flex:none;width:116px;height:116px;border-radius:24px;background:#fff;display:grid;place-items:center}
.nb-band .nb-head h1{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:92px;line-height:.9;font-weight:700;letter-spacing:.01em;text-transform:uppercase;color:#fff}
.nb-band .nb-tabs{display:flex;gap:30px;border:0;padding:0;align-self:flex-end;overflow-x:auto;scrollbar-width:none}
.nb-band .nb-tabs::-webkit-scrollbar{display:none}
.nb-band .nb-tabs button{font-size:22px;color:#ffffffb3;padding:0 0 16px;border-bottom:4px solid transparent;flex:none}
.nb-band .nb-tabs button:hover{color:#fff}
.nb-band .nb-tabs button.on{color:#fff;border-color:#fff}

/* ana grid: panel biraz daha dar, manşetten daha uzak */
.nb-main{grid-template-columns:minmax(0,790px) minmax(380px,460px);grid-template-areas:"slider panel" "news panel";grid-template-rows:auto 1fr;justify-content:space-between;gap:18px 28px;margin:26px 0 6px}
.nb-fill{grid-area:news;display:flex;flex-direction:column;gap:14px;min-width:0}
.nb-fill .nb-news{grid-area:auto}
.nb-port{display:grid;gap:14px;min-height:0}
.nb-pc{position:relative;display:block;min-height:0;border-radius:14px;overflow:hidden;color:#fff;background:#12151c}
.nb-pc::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0007 38%,#0000 70%)}
.nb-pc .sp-photo img.sp-img{transition:transform .5s}
.nb-pc:hover .sp-photo img.sp-img{transform:scale(1.05)}
.nb-pc .cap{position:absolute;z-index:2;left:14px;right:14px;bottom:14px}
.nb-pc small{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.08em;background:var(--red);color:#fff;padding:3px 7px;border-radius:4px;margin-bottom:7px}
.nb-pc h4{font-size:15px;line-height:1.22;font-weight:700}

/* sağ panel: bir tık küçük */
.nb-ph{font-size:26px;margin:0 0 12px}
.nb-sub{font-size:14px;padding-bottom:7px}
.nb-seg{margin-bottom:10px}
.nb-seg button{font-size:14px;padding:5px 16px}
.nb-tbl{min-width:420px}
.nb-tr{grid-template-columns:18px minmax(0,1fr) 42px 40px 34px 38px 38px 36px 34px;gap:4px;height:40px;font-size:12px}
.nb-tr.h{height:30px;font-size:12px}
.nb-tr .tm{font-size:13.5px;gap:8px}
.nb-sg{gap:0 22px}
.nb-si{padding:12px 0 14px}
.nb-si .lb{font-size:13px;margin-bottom:8px}
.nb-si .bd{gap:10px}
.nb-ring{width:46px;height:46px}
.nb-si .nm{font-size:12px;gap:6px}
.nb-si .nm a:hover{text-decoration:underline}
.nb-si .nm .tl{display:inline-flex;flex:none}
.nb-si .v{font-size:38px}
.nb-si .v small{font-size:10px}
.nb-tg{gap:2px 8px}
.nb-tg a{padding:8px 6px;font-size:13px;gap:8px}

/* videolar: dikey */
.nb-vs .sp-sh{aspect-ratio:9/16}

/* SCORES (Fox Sports düzeni) */
.nb-ds{display:flex;gap:8px;margin:0 0 12px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.nb-ds::-webkit-scrollbar{display:none}
.nb-ds button{flex:none;display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;background:#fff;border:1px solid #d9dce2;color:#111;font-size:12px;font-weight:600;white-space:nowrap;transition:.15s}
.nb-ds button:hover{background:#f3f4f6}
.nb-ds button.on{background:#e3e5e9;border-color:#d1d4da}
.nb-ds button.cal{padding:7px 10px;gap:3px}
.nb-ds button svg{width:14px;height:14px;stroke:#444;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.nb-ds button.cal svg+svg{width:10px;height:10px}
.nb-dh{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:19px;font-weight:700;text-transform:uppercase;padding:2px 0 10px;margin-bottom:10px;border-bottom:1px solid var(--line)}
.nb-sc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.nb-gc{display:flex;flex-direction:column;gap:7px;border:1px solid var(--line);border-radius:10px;padding:10px 10px 8px;background:#fff;transition:box-shadow .15s}
.nb-gc:hover{box-shadow:0 4px 14px #0000001a}
.nb-gc .mn{display:grid;grid-template-columns:minmax(0,1fr) 54px;align-items:stretch}
.nb-gc .tl{display:flex;flex-direction:column;gap:8px;min-width:0;padding-right:8px}
.nb-gc .tr{display:flex;align-items:center;gap:6px;min-width:0}
.nb-gc .tm{flex:1;min-width:0;display:flex;align-items:center;gap:6px}
.nb-gc .n{min-width:0;font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-gc .n sup{font-size:8.5px;font-weight:600;color:#8d9099;margin-left:3px;vertical-align:top;position:relative;top:-1px}
.nb-gc .tm:hover .n{text-decoration:underline}
.nb-gc .tr b{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:21px;line-height:1;font-weight:700;min-width:24px;text-align:right}
.nb-gc .tr.lose .n,.nb-gc .tr.lose b{color:#8d9099;font-weight:600}
.nb-gc .st{border-left:1px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-left:6px;font-size:9.5px;font-weight:700;letter-spacing:.03em;color:#6b7280;line-height:1.25}
.nb-gc .st.live{color:var(--red)}
.nb-gc .st small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:8.5px;font-weight:600;color:#9aa0ab;margin-top:2px;letter-spacing:0}
.nb-gc .od{display:flex;gap:10px;font-size:9.5px;font-weight:600;color:#8d9099;letter-spacing:.02em}

/* SCHEDULE (Fox Sports düzeni) */
.nb-sd{margin-bottom:4px}
.nb-day{font-size:19px;margin:14px 0 8px}
.nb-str{display:grid;grid-template-columns:136px 62px minmax(0,1fr);gap:8px;align-items:center;padding:8px;border-bottom:1px solid var(--line);font-size:12px}
.nb-str.h{background:#f1f2f4;padding:6px 8px;border-bottom:0;color:#6b7280;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.nb-str .mu{display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:800;min-width:0}
.nb-str .mu i{font-style:normal;font-weight:600;color:#8d9099;margin:0 2px}
.nb-str .mu:hover b{text-decoration:underline}
.nb-str .stt{font-size:12px;font-weight:700;line-height:1.25}
.nb-str .stt small,.nb-str .loc small{display:block;font-size:10px;font-weight:600;color:#8d9099}
.nb-str .loc{font-size:11.5px;font-weight:600;line-height:1.3;min-width:0}

/* FOOTER (Fox Sports düzeni: açık renk) */
.sp .sp-foot.nbf{background:#fff;color:#111;margin-top:56px;padding-top:0;border-top:1px solid var(--line)}
.sp .sp-foot.nbf .nbf-cols{grid-template-columns:1fr 1.2fr .9fr 1.2fr;gap:36px;padding:30px 0 26px}
.sp .sp-foot.nbf h5{font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:15px;font-weight:700;letter-spacing:.01em;color:#111;text-transform:uppercase;margin-bottom:14px}
.sp .sp-foot.nbf ul{gap:12px}
.sp .sp-foot.nbf li a{display:flex;align-items:center;gap:10px;color:#111;font-size:13px;font-weight:500}
.sp .sp-foot.nbf li a:hover{color:var(--red);padding-left:0}
.sp .sp-foot.nbf .lgc{width:22px;height:22px;background:none;border-radius:0}
.sp .sp-foot.nbf .ico{width:22px;height:22px;border-radius:5px;background:#111}
.sp .sp-foot.nbf .ico svg{width:12px;height:12px;fill:#fff}
.sp .sp-foot.nbf .nbf-bot{border-top:0;padding:0 0 28px;gap:40px}
.sp .sp-foot.nbf .nbf-legal{max-width:600px;font-size:11.5px;line-height:1.5;color:#6b7280}
.sp .sp-foot.nbf .nbf-legal a{color:#111}
.sp .sp-foot.nbf .nbf-legal a:hover{text-decoration:underline}
.sp .sp-foot.nbf .nbf-soc{gap:30px;margin-top:20px}
.sp .sp-foot.nbf .nbf-soc a{width:26px;height:26px;border-radius:6px;background:#6b7280;color:#fff}
.sp .sp-foot.nbf .nbf-soc a:hover{background:#111}
.sp .sp-foot.nbf .nbf-soc svg{width:15px;height:15px}
.sp .sp-foot.nbf .nbf-lk{gap:12px;font-size:11.5px;color:#111}
.sp .sp-foot.nbf .nbf-lk a:hover{color:var(--red)}

@media(max-width:1100px){
  .nb-main{grid-template-columns:minmax(0,1fr);grid-template-areas:"slider" "panel" "news";grid-template-rows:auto;justify-content:normal;gap:16px}
  .nb-fill{display:block}
  .nb-band .nb-head h1{font-size:72px}
  .nb-band .nb-lg{width:96px;height:96px}
}
@media(max-width:768px){
  .nb-band .nb-bi{flex-wrap:wrap;gap:6px;padding-top:14px}
  .nb-band .nb-head{gap:14px;padding-bottom:10px}
  .nb-band .nb-lg{width:68px;height:68px;border-radius:16px}
  .nb-band .nb-head h1{font-size:52px}
  .nb-band .nb-tabs{width:100%;gap:22px}
  .nb-band .nb-tabs button{font-size:19px;padding-bottom:12px}
  .nb-sc{grid-template-columns:1fr}
  .sp .sp-foot.nbf .nbf-cols{grid-template-columns:1fr 1fr;gap:26px}
}
@media(max-width:520px){
  .sp .sp-foot.nbf .nbf-cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px}
  .sp .sp-foot.nbf li a{font-size:12.5px;gap:8px;align-items:flex-start;line-height:1.3}
  .sp .sp-foot.nbf li a>span{flex:none}
  .sp .sp-foot.nbf ul{gap:11px}
  .nb-str{grid-template-columns:118px 56px minmax(0,1fr)}
}


/* ===== NBA page v4 ===== */
.sp .sp-logo-img{height:32px}
.nb-band{background:#0d72b9}
.nb-band .nb-bi{align-items:flex-end}
.nb-band .nb-head{flex-direction:column;align-items:center;gap:8px;padding:16px 0 14px}
.nb-band .nb-lgi{height:124px;width:auto;display:block;filter:drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff)}
.nb-band .nb-head h1{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:36px;line-height:1;font-weight:800;letter-spacing:.01em;text-transform:uppercase;color:#fff}

/* büyük 2 kutu */
.nb-bigs{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.nb-bg{position:relative;display:block;min-height:0;border-radius:14px;overflow:hidden;color:#fff;background:#12151c}
.nb-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0006 45%,#0000 75%)}
.nb-bg .sp-photo img.sp-img{transition:transform .5s}
.nb-bg:hover .sp-photo img.sp-img{transform:scale(1.04)}
.nb-bg .cap{position:absolute;z-index:2;left:18px;right:18px;bottom:18px}
.nb-bg small{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:var(--red);color:#fff;padding:3px 8px;border-radius:4px;margin-bottom:9px}
.nb-bg h3{font-size:21px;line-height:1.2;font-weight:700}

/* dikey kartlar = shorts kartlarının küçük hali */
.nb-port .sp-sh{flex:none;aspect-ratio:auto;height:100%;border-radius:12px}
.nb-port .sp-sh .cap{left:12px;right:12px;bottom:12px}
.nb-port .sp-sh small{font-size:10px}
.nb-port .sp-sh h4{font-size:14px;line-height:1.25;margin:5px 0 0}
.nb-port .sp-sh .play{top:10px;right:10px;width:28px;height:28px}
.nb-port .sp-sh .play svg{width:10px;height:10px}
.nb-port .sp-sh .dur{top:12px;left:12px;font-size:9px;padding:2px 6px}

/* panel: sağa yaslı, daha dar */
@media(min-width:1101px){
  .nb-main{grid-template-columns:minmax(0,790px) minmax(0,430px);justify-content:space-between}
}
.nb-tbl{min-width:360px}
.nb-tr{grid-template-columns:16px minmax(0,1fr) 38px 36px 30px 34px 34px 32px 30px;gap:3px;height:38px;font-size:11.5px}
.nb-tr.h{font-size:11.5px}
.nb-tr .tm{font-size:13px;gap:7px}

/* stats: büyük fotoğraflar */
.nb-ring{width:66px;height:66px}
.nb-si .bd{gap:12px}
.nb-si .nm{flex-wrap:wrap;row-gap:2px}
.nb-si .v{font-size:36px}
.nb-si{padding:14px 0 16px}

/* schedule: daha ferah */
.nb-str{grid-template-columns:150px 72px minmax(0,1fr);gap:16px;padding:10px 8px}
.nb-str.h{padding:6px 8px}

/* videos: 3 görünür, her zaman görünen oklar */
.nb-vs .sp-sh{flex:0 0 calc((100% - 28px)/3);aspect-ratio:9/16}
.nb-vs .sp-sh h4{font-size:13.5px;line-height:1.25}
.nb-vs .sp-sh small{font-size:10px}
.nb-vs .sp-sh .play{top:10px;right:10px;width:28px;height:28px}
.nb-vs .sp-sh .dur{top:12px;left:12px;font-size:9px;padding:2px 6px}
.nb-vs .sp-sh .cap{left:12px;right:12px;bottom:12px}
.sp .nb-vs .sp-sarr{display:grid;width:34px;height:34px;border-radius:50%;background:#000c;color:#fff;border:1px solid #fff5}
.sp .nb-vs .sp-sarr:hover{background:var(--red);color:#fff}
.sp .nb-vs .sp-sarr svg{width:18px;height:18px}
.nb-vs .sp-sarr.l{left:6px}.nb-vs .sp-sarr.r{right:6px}

@media(max-width:1100px){
  .nb-band .nb-lgi{height:104px}
}
@media(max-width:768px){
  .nb-band .nb-lgi{height:80px}
  .nb-band .nb-head h1{font-size:28px}
  .nb-band .nb-head{padding:12px 0 10px}
  .nb-vs .sp-sh{flex-basis:calc((100% - 14px)/2)}
}


/* ===== NBA page v5 ===== */
.nb-band .nb-bi{align-items:flex-end}
.nb-band .nb-head{flex-direction:row;align-items:flex-end;gap:0;padding:18px 0 18px}
.nb-band .nb-lgi{height:92px;width:auto;filter:none;display:block}
.nb-band .nb-vl{align-self:flex-end;width:2px;height:92px;background:#fff;margin:0 20px;flex:none;border-radius:1px}
.nb-band .nb-head h1{font-size:42px;line-height:.74;font-weight:800;letter-spacing:.01em;align-self:flex-end;margin:0}

/* panel: sabit genişlikli sütun – manşetin üstüne asla binmez */
@media(min-width:1101px){
  .nb-main{grid-template-columns:minmax(0,790px) 420px;justify-content:space-between;column-gap:40px}
}
.nb-panel{min-width:0}
.nb-seg{margin-top:0}
.nb-scroll{overflow-x:auto}

/* videolar: 2 satır x 3 sütun, oklarla yana kayar */
.nb-vs .sp-shorts{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-auto-columns:calc((100% - 28px)/3);gap:14px}
.nb-vs .sp-sh{flex:none;width:100%}

@media(max-width:1100px){
  .nb-band .nb-lgi,.nb-band .nb-vl{height:80px}
  .nb-band .nb-head h1{font-size:36px}
}
@media(max-width:768px){
  .nb-band .nb-lgi,.nb-band .nb-vl{height:60px}
  .nb-band .nb-vl{margin:0 14px}
  .nb-band .nb-head h1{font-size:28px}
  .nb-band .nb-head{padding:12px 0 10px}
  .nb-vs .sp-shorts{grid-auto-columns:calc((100% - 14px)/2)}
}


/* ===== NBA page v6 ===== */
/* daha alçak mavi bant */
.nb-band .nb-bi{align-items:flex-end}
.nb-band .nb-head{padding:8px 0 8px}
.nb-band .nb-lgi{height:78px}
.nb-band .nb-vl{height:78px;margin:0 18px}
.nb-band .nb-head h1{font-size:27px;font-weight:600;line-height:.74;transform:translateY(-2px)}
.nb-band .nb-tabs button{padding-bottom:12px}

/* kare büyük kutular: başlıklar beyaz (".sp a{color:inherit}" kuralını ezer) */
.sp .nb-bg,.sp .nb-pc{color:#fff}
.nb-bg h3{color:#fff}

/* sekmeler: panelle aynı genişlikte, sağa yaslı, daha küçük */
@media(min-width:1101px){
  .nb-main{grid-template-columns:minmax(0,790px) 410px}
  .nb-band .nb-tabs{width:410px;flex:none;justify-content:space-between;gap:10px;overflow:visible}
  .nb-band .nb-tabs button{font-size:20px}
}

/* videolar: alt alta 2 satır x 2 sütun = 4 video, daha geniş kartlar */
.nb-vs .sp-shorts{grid-template-rows:repeat(2,auto);grid-auto-columns:calc((100% - 14px)/2)}
.nb-vs .sp-sh{aspect-ratio:9/15}
.nb-vs .sp-sh h4{font-size:15px}
.nb-vs .sp-sh small{font-size:10.5px}
.nb-vs .sp-sh .cap{left:14px;right:14px;bottom:14px}
.nb-vs .sp-sh .play{width:32px;height:32px;top:12px;right:12px}
.nb-vs .sp-sh .dur{top:14px;left:14px;font-size:10px}

@media(max-width:1100px){
  .nb-band .nb-lgi,.nb-band .nb-vl{height:68px}
}
@media(max-width:768px){
  .nb-band .nb-lgi,.nb-band .nb-vl{height:56px}
  .nb-band .nb-head h1{font-size:28px}
}

/* v7: sekmeler bir tık büyük, band daha alçak, standings tablosu bir tık büyük */
.nb-band .nb-tabs button{padding-bottom:9px}
.nb-tr{grid-template-columns:18px minmax(0,1fr) 42px 40px 34px 38px 38px 36px 34px;gap:4px;height:42px;font-size:12.5px}
.nb-tr.h{height:32px;font-size:12px}
.nb-tr .tm{font-size:14px}
.nb-tbl{min-width:390px}
.nb-ph{font-size:28px}
@media(max-width:768px){.nb-band .nb-head h1{font-size:20px}.nb-band .nb-head{padding:8px 0 6px}}

/* ===== v9: mavi menü (NBA | VEXIA SPORTS + takımlar + ikonlar), sekmeler tablonun üstünde ===== */
.sp .sp-header,.sp .sp-hb{background:
    radial-gradient(60% 160% at 72% -30%,rgba(130,180,255,.22) 0%,rgba(130,180,255,0) 62%),
    conic-gradient(rgba(255,255,255,.035) 25%,transparent 0 50%,rgba(255,255,255,.035) 0 75%,transparent 0) 0 0/8px 8px,
    linear-gradient(90deg,#00508f 0%,#006bb7 50%,#0a7ccc 100%)}
/* masaüstü: bant tam genişlikte, içerik Today's Matches kutusuyla aynı hizada */
.sp .sp-header{position:sticky;top:0;z-index:60;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;column-gap:22px;height:88px;
  padding:0 max(28px,calc((100% - var(--wrap))/2 + 28px));border:0;color:#fff;box-shadow:0 4px 18px #00508f40}
.sp .sp-header .sp-hb{display:contents}
.sp .sp-header .sp-brand{grid-column:1;grid-row:1;order:0;display:flex;align-items:center;flex:none}
.sp .sp-header .sp-bnba{height:66px;width:auto;max-width:none;display:block;filter:drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff)}
.sp .sp-header .sp-bvl{flex:none;width:1px;height:54px;background:#ffffff59;margin:0 24px}
.sp .sp-header .sp-bvex{height:46px;width:auto;max-width:none;display:block;filter:brightness(0) invert(1)}
.sp .sp-header .sp-navw{grid-column:2;grid-row:1;order:0;flex:none;width:100%;max-width:640px;justify-self:center;min-width:0;margin:0;padding:0;display:flex;align-items:center;gap:8px}
.sp .sp-header .sp-nav a{color:#fff;font-size:12px;padding:6px 10px 6px 7px}
.sp .sp-header .sp-nav a:hover{color:#fff;background:#ffffff24}
.sp .sp-header .sp-nav a img.sp-logo{filter:drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff)}
.sp .sp-header .sp-nav a .sp-badge{box-shadow:0 0 0 1px #fff}
.sp .sp-header .sp-narr{background:#ffffff26}
.sp .sp-header .sp-narr:hover{background:#ffffff40}
.sp .sp-header .sp-narr svg{stroke:#fff}
.sp .sp-header .sp-tools{grid-column:3;grid-row:1;order:0;display:flex;align-items:center;gap:18px;margin:0;justify-self:auto}
.sp .sp-header .sp-mi{grid-column:4;grid-row:1;order:0;display:flex;align-items:center;margin:0 0 0 -4px;justify-self:auto}
.sp .sp-header .sp-tools svg,.sp .sp-header .sp-mi svg{width:21px;height:21px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;cursor:pointer}

/* Fox Sports tarzı sekmeler: tablonun hemen üstünde */
.nbp-tabs{display:flex;gap:20px;border-bottom:1px solid #d9dce2;margin:0 0 16px;overflow-x:auto;scrollbar-width:none}
.nbp-tabs::-webkit-scrollbar{display:none}
.sp .nbp-tabs button{flex:none;font-family:"Barlow Condensed","Oswald","Arial Narrow",sans-serif;font-size:20px;font-weight:700;letter-spacing:.01em;text-transform:uppercase;color:#8d9099;padding:2px 0 11px;border-bottom:3px solid transparent;margin-bottom:-1px;transition:color .15s}
.sp .nbp-tabs button:hover{color:#111}
.sp .nbp-tabs button.on{color:#000;border-bottom-color:#000}

/* Today's Matches: masaüstünde daha alçak */
@media(min-width:769px){
  .sp .sp-tmwrap{margin-top:14px}
  .sp .sp-tmh{padding:8px 18px 0;gap:14px}
  .sp .sp-tmt{font-size:13px;gap:8px}
  .sp .sp-tmt svg{width:20px;height:20px}
  .sp .sp-pills{padding:0}
  .sp .sp-pills button{padding:6px 14px;font-size:12px}
  .sp .sp-tmrow{padding:0 0 6px}
  .sp .sp-tmpad{width:44px}
  .sp .sp-tmarr{width:30px;height:30px}
  .sp .sp-tmcard{padding:3px 16px;gap:8px}
  .sp .sp-tmcard .side{gap:2px;font-size:11.5px}
  .sp .sp-tmcard .time{gap:1px}
  .sp .sp-tmcard .time b{font-size:14px}
  .sp .nb-tmempty{padding:14px 20px 16px}
}

/* Mobil / tablet: sabit mavi çubuk (menü | logolar ortada | arama, güneş), altında beyaz zeminde takım logoları */
@media(max-width:900px){
  .sp .sp-header{display:contents}
  .sp .sp-header .sp-hb{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;position:sticky;top:0;z-index:60;height:88px;padding:0 14px;box-shadow:0 4px 14px #00508f40}
  .sp .sp-header .sp-mi{grid-column:1;grid-row:1;justify-self:start;margin:0}
  .sp .sp-header .sp-brand{grid-column:2;grid-row:1;justify-self:center}
  .sp .sp-header .sp-tools{grid-column:3;grid-row:1;justify-self:end;gap:14px}
  .sp .sp-header .sp-bnba{height:54px}
  .sp .sp-header .sp-bvl{height:42px;margin:0 11px}
  .sp .sp-header .sp-bvex{height:30px}
  .sp .sp-header .sp-tools svg,.sp .sp-header .sp-mi svg{width:23px;height:23px}
  .sp .sp-header .sp-navw{grid-column:auto;grid-row:auto;max-width:none;justify-self:stretch;height:46px;padding:0 8px;background:#fff;border-bottom:1px solid var(--line)}
  .sp .sp-header .sp-nav a{color:#4b5563;padding:7px 10px}
  .sp .sp-header .sp-nav a:hover{color:#000;background:#f3f4f6}
  .sp .sp-header .sp-nav a img.sp-logo{filter:none}
  .sp .sp-header .sp-nav a .sp-badge{box-shadow:none}
  .sp .sp-header .sp-narr{background:#f3f4f6}
  .sp .sp-header .sp-narr:hover{background:#e5e7eb}
  .sp .sp-header .sp-narr svg{stroke:#111}
}
@media(max-width:768px){
  .sp .nbp-tabs{gap:20px}
  .sp .nbp-tabs button{font-size:19px}
  /* Today's Matches: başlık yok, sadece Today / Tomorrow; kartlar tek satır */
  .sp .sp-tmwrap{margin-top:10px}
  .sp .sp-tmt{display:none}
  .sp .sp-tmh{display:flex;padding:8px 12px 0;gap:0}
  .sp .sp-pills{padding:0;gap:8px}
  .sp .sp-pills button{padding:6px 12px;font-size:11.5px}
  .sp .sp-tmrow{padding:2px 0 4px}
  .sp .sp-tmcard{flex-basis:58%;padding:4px 6px;gap:4px;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);grid-template-areas:none;align-items:center}
  .sp .sp-tmcard .time,.sp .sp-tmcard .side:first-child,.sp .sp-tmcard .side:last-child{grid-area:auto}
  .sp .sp-tmcard .time{gap:0}
  .sp .sp-tmcard .time b{font-size:13px}
  .sp .sp-tmcard .time .tv{font-size:9px;max-width:68px}
  .sp .sp-tmcard .side{gap:2px;font-size:9.5px}
  .sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:24px!important;height:24px!important}
  .sp .sp-tmcard .side span{-webkit-line-clamp:1}
  .sp .nb-tmempty{padding:12px 14px 14px}
}

/* ===== CHAMPIONS LEAGUE: lacivert ışıklı menü, puan durumu ===== */
.sp .sp-header,.sp .sp-hb{background:
    radial-gradient(46% 150% at 16% -45%,rgba(90,150,255,.42) 0%,rgba(90,150,255,0) 66%),
    radial-gradient(42% 160% at 88% 150%,rgba(60,110,255,.34) 0%,rgba(60,110,255,0) 66%),
    radial-gradient(1.2px 1.2px at 22px 16px,rgba(255,255,255,.9),transparent 100%),
    radial-gradient(1px 1px at 71px 49px,rgba(255,255,255,.6),transparent 100%),
    radial-gradient(1.5px 1.5px at 118px 28px,rgba(255,255,255,.8),transparent 100%),
    linear-gradient(90deg,#030a2b 0%,#09175a 48%,#050f42 100%);
  background-size:auto,auto,140px 70px,140px 70px,140px 70px,auto}
.sp .sp-header{border-bottom:1px solid rgba(130,170,255,.5);box-shadow:0 4px 26px rgba(30,80,255,.38),0 1px 0 rgba(255,255,255,.1) inset}
.sp .sp-header .sp-clchip,.sp .sp-hb .sp-clchip{flex:none;display:grid;place-items:center;width:66px;height:66px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35),0 0 26px rgba(100,150,255,.75)}
.sp .sp-header .sp-clchip img{width:48px!important;height:48px!important}
.sp .sp-header .sp-bvl{background:#ffffff59}
@keyframes clsweep{0%{background-position:130% 0}100%{background-position:-30% 0}}
@keyframes clglow{0%,100%{opacity:.55}50%{opacity:1}}
@media(min-width:901px){
  .sp .sp-header::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(100deg,transparent 35%,rgba(150,190,255,.24) 50%,transparent 65%);background-size:250% 100%;animation:clsweep 8s ease-in-out infinite}
  .sp .sp-header::before{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;z-index:1;pointer-events:none;background:linear-gradient(90deg,transparent,#7fa8ff 30%,#ffffff 50%,#7fa8ff 70%,transparent);box-shadow:0 0 14px #5b8cff;animation:clglow 3.4s ease-in-out infinite}
  .sp .sp-header .sp-navw{max-width:900px}
  .sp .sp-header .sp-nav a{font-size:12px;padding:5px 9px 5px 5px}
  .sp .sp-header .sp-nav a img.sp-logo{filter:none;background:#fff;border-radius:50%;padding:3px;object-fit:contain}
  .sp .sp-header .sp-nav a .sp-badge{box-shadow:0 0 0 2px #fff}
}
@media(max-width:900px){
  .sp .sp-hb::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(100deg,transparent 35%,rgba(150,190,255,.24) 50%,transparent 65%);background-size:250% 100%;animation:clsweep 8s ease-in-out infinite}
  .sp .sp-hb{border-bottom:1px solid rgba(130,170,255,.5)}
  .sp .sp-header .sp-clchip{width:54px;height:54px}
  .sp .sp-header .sp-clchip img{width:38px!important;height:38px!important}
}

/* puan durumu: 8 sütun + bölge işaretleri */
.nb-tr{grid-template-columns:20px minmax(0,1fr) 30px 26px 26px 26px 36px 38px;gap:4px;height:38px;padding:0 4px 0 8px}
.nb-tr.h{height:32px}
.nb-tr .tm{font-size:13.5px}
.nb-tr.z1{box-shadow:inset 3px 0 0 #0a8f3c}
.nb-tr.z2{box-shadow:inset 3px 0 0 #1d6bff}
.nb-tr.z3{box-shadow:inset 3px 0 0 #e5182a}
.nb-tr.cut{border-bottom:1px dashed #8d9099}
.nb-tr b{font-size:14px}
.nb-lgd{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:11.5px;font-weight:600;color:#6b7280}
.nb-lgd i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}

/* ===== CL v2: Champions League görselindeki renkler (lacivert + camgöbeği + mor/pembe ışıltı) ===== */
.sp .sp-header,.sp .sp-hb{background:
    radial-gradient(44% 170% at 14% -50%,rgba(60,225,255,.42) 0%,rgba(60,225,255,0) 66%),
    radial-gradient(46% 190% at 90% 165%,rgba(205,60,255,.42) 0%,rgba(205,60,255,0) 66%),
    radial-gradient(40% 150% at 55% 160%,rgba(50,90,255,.30) 0%,rgba(50,90,255,0) 66%),
    radial-gradient(1.2px 1.2px at 22px 16px,rgba(255,255,255,.9),transparent 100%),
    radial-gradient(1px 1px at 71px 49px,rgba(255,255,255,.6),transparent 100%),
    radial-gradient(1.5px 1.5px at 118px 28px,rgba(255,255,255,.8),transparent 100%),
    linear-gradient(90deg,#020726 0%,#071258 50%,#030a34 100%);
  background-size:auto,auto,auto,140px 70px,140px 70px,140px 70px,auto}
.sp .sp-header{border-bottom:1px solid rgba(90,200,255,.45);box-shadow:0 4px 26px rgba(40,90,255,.38),0 6px 34px rgba(190,60,255,.22),0 1px 0 rgba(255,255,255,.1) inset}
/* Champions League logosu: beyaz, arkasında zemin yok */
.sp .sp-header .sp-clchip,.sp .sp-hb .sp-clchip{width:auto;height:auto;border-radius:0;background:transparent;box-shadow:none}
.sp .sp-header .sp-clchip img{width:58px!important;height:58px!important;filter:brightness(0) invert(1) drop-shadow(0 0 10px rgba(110,190,255,.8))}
.sp .sp-header .sp-bvl{background:linear-gradient(180deg,transparent,rgba(120,220,255,.75),transparent)}
/* takım logoları: beyaz zemin yok, biraz daha küçük */
.sp .sp-header .sp-nav{gap:2px}
.sp .sp-header .sp-nav a{font-size:11px;gap:5px;padding:5px 8px 5px 5px}
.sp .sp-header .sp-nav a:hover{color:#fff;background:rgba(120,200,255,.16);box-shadow:0 0 14px rgba(110,170,255,.35) inset}
.sp .sp-header .sp-nav a img.sp-logo{background:transparent;padding:0;border-radius:0;filter:drop-shadow(0 0 4px rgba(150,210,255,.45))}
.sp .sp-header .sp-nav a .sp-badge{box-shadow:none}
.sp .sp-header .sp-narr{background:rgba(120,200,255,.16)}
.sp .sp-header .sp-narr:hover{background:rgba(120,200,255,.32)}
@media(min-width:901px){
  /* ışıltı efekti aynı kalıyor, renkleri camgöbeği -> mor */
  .sp .sp-header::after{background:linear-gradient(100deg,transparent 32%,rgba(90,225,255,.22) 44%,rgba(210,90,255,.26) 56%,transparent 68%);background-size:250% 100%}
  .sp .sp-header::before{background:linear-gradient(90deg,transparent,#3de0ff 25%,#ffffff 50%,#d23cff 75%,transparent);box-shadow:0 0 14px rgba(120,120,255,.9),0 0 26px rgba(200,60,255,.45)}
  /* sağdaki ok (>) ile arama butonu arasında tam 85px: 22px grid boşluğu + 63px */
  .sp .sp-header .sp-navw{justify-self:end;width:auto;max-width:calc(100% - 63px);margin-right:63px}
  .sp .sp-header .sp-bvex{height:36px}
}
@media(max-width:900px){
  .sp .sp-hb{border-bottom-color:rgba(90,200,255,.45);box-shadow:0 4px 18px rgba(40,90,255,.4)}
  .sp .sp-hb::after{background:linear-gradient(100deg,transparent 32%,rgba(90,225,255,.22) 44%,rgba(210,90,255,.26) 56%,transparent 68%);background-size:250% 100%}
  .sp .sp-header .sp-clchip img{width:44px!important;height:44px!important}
  /* alttaki takım şeridi: beyaz zemin, koyu yazı (eski haline) */
  .sp .sp-header .sp-navw{background:#fff;border-bottom:1px solid var(--line)}
  .sp .sp-header .sp-nav a{color:#4b5563}
  .sp .sp-header .sp-nav a:hover{color:#000;background:#f3f4f6;box-shadow:none}
  .sp .sp-header .sp-nav a img.sp-logo{filter:none}
  .sp .sp-header .sp-narr{background:#f3f4f6}
  .sp .sp-header .sp-narr:hover{background:#e5e7eb}
  .sp .sp-header .sp-narr svg{stroke:#111}
  /* arama / güneş / menü ikonları daha küçük, logolar biraz sola */
  .sp .sp-header .sp-tools svg,.sp .sp-header .sp-mi svg{width:19px;height:19px}
  .sp .sp-header .sp-brand{transform:translateX(-8px)}
}
/* manşet altı haber kutuları: büyük yatay kutuların yazısı biraz büyük */
.sp .nb-fill .nb-nc h4{font-size:16px;line-height:1.28}

/* ---------- dark mode ---------- */
.sp .sp-theme{display:grid;place-items:center;width:auto;height:auto;padding:0;border:0;background:none;box-shadow:none;border-radius:0;outline:none;color:#fff}
.sp .sp-theme:focus-visible{outline:2px solid #fff;outline-offset:3px}
.sp.dk{--bg:#14171d;--card:#161920;--ink:#f3f4f6;--muted:#9ca3af;--line:#272c37;background:#0b0d12;color:#f3f4f6}
.sp.dk .sp-leagues{background:#0b0d12}
.sp.dk .sp-st,.sp.dk .sp-menu,.sp.dk .sp-match,.sp.dk .sp-tmbox,.sp.dk .sp-tmmenu,.sp.dk .sp-blk,.sp.dk .sp-lg,.sp.dk .nb-gc{background:#12151b}
.sp.dk .sp-st,.sp.dk .sp-tmbox{box-shadow:none}
.sp.dk .sp-chips a{background:#12151b;color:#c4c9d4}
.sp.dk .sp-chips a:hover{border-color:#fff;color:#fff}
.sp.dk .sp-narr svg,.sp.dk .sp-tmarr svg,.sp.dk .sp-dd svg{stroke:#fff}
.sp.dk .sp-tmarr,.sp.dk .sp-pills button,.sp.dk .sp-tmh>button{background:#1c2029;color:#f3f4f6}
.sp.dk .sp-tmarr:hover,.sp.dk .sp-pills button:hover,.sp.dk .sp-tmh>button:hover{background:#262c38}
.sp.dk .sp-pills button.on,.sp.dk .sp-tmh>button.on,.sp.dk .sp-cats button.on,.sp.dk .sp-tmmenu button.on{background:#fff;color:#0b0d12;border-color:#fff}
.sp.dk .sp-tarr,.sp.dk .sp-tarr:disabled,.sp.dk .sp-full,.sp.dk .sp-sarr{color:#f3f4f6}
.sp.dk .sp-cats button{color:#c4c9d4}
.sp.dk .sp-menu button:hover,.sp.dk .sp-tmmenu button:hover{background:#1c2029}
.sp.dk .sp-st tbody tr,.sp.dk .sp-mr{border-top-color:#262b36}
.sp.dk .sp-tmcard:hover{background:#171b22}
.sp.dk .nb-seg{background:#1c2029}
.sp.dk .nb-seg button.on{background:#fff;color:#0b0d12}
.sp.dk .nb-ring{background:#12151b;border-color:#2c313d}
.sp.dk .nb-si .nm,.sp.dk .nb-si .nm a{color:#e5e7eb}
.sp.dk .nb-tg a:hover{background:#1c2029}
.sp.dk .nb-ds button{background:#12151b;border-color:#2c313d;color:#f3f4f6}
.sp.dk .nb-ds button:hover{background:#1c2029}
.sp.dk .nb-ds button.on{background:#262c38;border-color:#3a4150}
.sp.dk .nb-ds button svg{stroke:#c4c9d4}
.sp.dk .nb-gc:hover{box-shadow:0 4px 14px #0008}
.sp.dk .nb-str.h{background:#1c2029;color:#9ca3af}
.sp.dk .nbp-tabs{border-bottom-color:#2c313d}
.sp.dk .nbp-tabs button:hover{color:#fff}
.sp.dk .nbp-tabs button.on{color:#fff;border-bottom-color:#fff}
@media (max-width:768px){
  .sp.dk .sp-header .sp-navw{background:#0b0d12;border-bottom-color:#272c37}
  .sp.dk .sp-header .sp-nav a{color:#c4c9d4}
  .sp.dk .sp-header .sp-nav a:hover{color:#fff;background:#1c2029}
  .sp.dk .sp-header .sp-narr{background:#1c2029}
  .sp.dk .sp-header .sp-narr svg{stroke:#fff}
  .sp.dk .sp-tmpad .sp-tmarr,.sp.dk .sp-tmh>button.sp-parr{background:#1c2029!important;color:#fff}
}

/* ===== MENÜ: açık modda SİYAH + DARK_LOGO, dark modda BEYAZ + SITE_LOGO ===== */
.sp .sp-header,.sp .sp-hb{background:#0b0d12!important;background-size:auto!important}
.sp .sp-header{border-bottom:1px solid #272c37;box-shadow:none}
.sp .sp-header .sp-bvl{background:#ffffff40}
.sp .sp-header .sp-nav a{color:#c4c9d4}
.sp .sp-header .sp-nav a:hover{color:#fff;background:#1c2029;box-shadow:none}
.sp .sp-header .sp-narr{background:#1c2029}
.sp .sp-header .sp-narr:hover{background:#262c38}
.sp .sp-header .sp-narr svg,.sp .sp-header .sp-tools svg,.sp .sp-header .sp-mi svg{stroke:#fff}
.sp.dk .sp-header,.sp.dk .sp-hb{background:#fff!important;background-size:auto!important}
.sp.dk .sp-header{border-bottom:1px solid #e8eaee;box-shadow:none}
.sp.dk .sp-header .sp-bvl{background:#d9dce3}
.sp.dk .sp-header .sp-nav a{color:#4b5563}
.sp.dk .sp-header .sp-nav a:hover{color:#000;background:#f3f4f6;box-shadow:none}
.sp.dk .sp-header .sp-narr{background:#f3f4f6}
.sp.dk .sp-header .sp-narr:hover{background:#e5e7eb}
.sp.dk .sp-header .sp-narr svg,.sp.dk .sp-header .sp-tools svg,.sp.dk .sp-header .sp-mi svg{stroke:#111}
.sp .sp-header::before,.sp .sp-header::after,.sp .sp-hb::after{display:none!important;content:none!important}
.sp .sp-header .sp-bvex{filter:none}
.sp .sp-header .sp-clchip,.sp .sp-hb .sp-clchip{width:auto;height:auto;border-radius:0;background:none!important;box-shadow:none!important;padding:0;display:flex;align-items:center;flex:none}
.sp .sp-header .sp-clchip img,.sp .sp-header .sp-clchip .sp-badge{width:56px!important;height:56px!important;background:none!important;filter:none!important;box-shadow:none!important;border-radius:0;padding:0}
.sp .sp-header .sp-nav a img.sp-logo{filter:none;background:transparent;padding:0;border-radius:0}
.sp .sp-header .sp-nav a .sp-badge{box-shadow:none}
@media(min-width:901px){
  .sp .sp-header .sp-navw{position:relative;justify-self:center;width:100%;max-width:640px;margin:0;gap:0}
  .sp .sp-header .sp-navw .sp-nav{width:100%}
  .sp .sp-header .sp-navw .sp-narr:first-child{position:absolute;left:0;top:50%;transform:translateY(-50%);z-index:3}
  .sp .sp-header .sp-navw .sp-narr:last-child{position:absolute;right:0;top:50%;transform:translateY(-50%);z-index:3}
  .sp .sp-header .sp-bvex{height:36px}
}
@media(max-width:900px){
  .sp .sp-hb{box-shadow:none}
  .sp .sp-header .sp-clchip img,.sp .sp-header .sp-clchip .sp-badge{width:44px!important;height:44px!important}
  .sp .sp-hb{border-bottom:1px solid #272c37}
  .sp .sp-header .sp-navw{background:#0b0d12!important;border-bottom:1px solid #272c37}
  .sp .sp-header .sp-nav a{color:#c4c9d4}
  .sp .sp-header .sp-narr{background:#1c2029!important}
  .sp .sp-header .sp-narr svg{stroke:#fff}
  .sp.dk .sp-hb{border-bottom:1px solid #e8eaee}
  .sp.dk .sp-header .sp-navw{background:#fff!important;border-bottom:1px solid #e8eaee}
  .sp.dk .sp-header .sp-nav a{color:#4b5563}
  .sp.dk .sp-header .sp-narr{background:#f3f4f6!important}
  .sp.dk .sp-header .sp-narr svg{stroke:#111}
}
/* ===== TAKIM SAYFASI: puan tablosunda bu takım ayrı işaretlenir ===== */
.nb-tr.me{background:color-mix(in srgb,var(--me) 14%,transparent);outline:2px solid var(--me);outline-offset:-2px;border-radius:6px;position:relative}
.nb-tr.me .tm a,.nb-tr.me b{font-weight:800;color:var(--me)}
.nb-tr.me .tm a::after{content:"★";margin-left:6px;font-size:11px;color:var(--me)}
.sp.dk .nb-tr.me{background:color-mix(in srgb,var(--me) 26%,transparent)}
.sp.dk .nb-tr.me .tm a,.sp.dk .nb-tr.me b{color:#fff}

/* ===== TAKIM SAYFASI v2: lig menüsü (seçili takım) + NBA puan tablosu ===== */
.sp .sp-header .sp-nav a.on{background:#ffffff24;color:#fff;font-weight:700}
.sp.dk .sp-header .sp-nav a.on{background:#eceef2;color:#000}
.nb-tg a.on{background:#f3f4f6;font-weight:800}
.sp.dk .nb-tg a.on{background:#1c2029}
.nb-tbl.bk{min-width:400px}
.nb-tbl.bk .nb-tr{grid-template-columns:20px minmax(0,1fr) 44px 40px 32px 38px 38px 40px 34px;font-size:12px}
.nb-tbl.bk .nb-tr.h{font-size:11.5px}
.nb-tbl.bk .nb-tr .tm{font-size:13px}

/* ===== Today's Matches: ana sayfayla aynı görünüm; az maç varsa ortalanır ===== */
/* ---------- today's matches ---------- */
.sp-tmwrap{margin-top:22px}
.sp-tmbox{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 8px 28px #0000000f}
.sp-tmh{position:relative;display:flex;align-items:center;gap:18px;padding:12px 20px 2px}
.sp-tmt{display:flex;align-items:center;gap:10px;flex:none;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:.01em;white-space:nowrap}
.sp-tmt svg{width:24px;height:24px;stroke:var(--red);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sp-pills{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
.sp-pills::-webkit-scrollbar{display:none}
.sp .sp-pills button,.sp .sp-tmh>button{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:#f3f4f6;font-size:12.5px;font-weight:600;color:#111;white-space:nowrap;transition:.2s}
.sp .sp-pills button:hover,.sp .sp-tmh>button:hover{background:#e5e7eb}
.sp .sp-pills button.on,.sp .sp-tmh>button.on{background:#0b0d12;color:#fff}
.sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
.sp-pills svg,.sp-tmh>button svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sp-tmmenu{position:absolute;z-index:30;right:20px;top:calc(100% - 2px);min-width:230px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 32px #0002;padding:6px;display:flex;flex-direction:column}
.sp .sp-tmmenu button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;font-size:12.5px;font-weight:600;border-radius:8px}
.sp .sp-tmmenu button:hover{background:var(--bg)}
.sp .sp-tmmenu button.on{background:#0b0d12;color:#fff}
.sp-tmrow{display:flex;align-items:center;padding:2px 0 10px}
.sp-tmpad{flex:none;width:52px;display:grid;place-items:center}
.sp .sp-tmarr{width:34px;height:34px;border-radius:50%;background:#f1f2f4;display:grid;place-items:center;transition:.2s}
.sp .sp-tmarr:hover{background:#e5e7eb}
.sp-tmarr svg{width:16px;height:16px;stroke:#111;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-tmtrack{flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.sp-tmtrack::-webkit-scrollbar{display:none}
.sp-tmcard{flex:0 0 33.3333%;scroll-snap-align:start;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px;padding:8px 20px;border-left:1px solid var(--line);transition:.2s}
.sp-tmcard:first-child{border-left:0}
.sp-tmcard:hover{background:#fafbfc}
.sp-tmcard .side{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;font-weight:600;line-height:1.2;min-width:0}
.sp-tmcard .time{display:flex;flex-direction:column;align-items:center;gap:2px}
.sp-tmcard .time small{font-size:10px;color:var(--muted);font-weight:600;max-width:96px;text-align:center;line-height:1.2}
.sp-tmcard .time .tv{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:#6b7280;max-width:112px;line-height:1.2}
.sp-tmcard .time .tv svg{width:14px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sp-tmcard .time .tv span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-tmcard .time b{font-size:15px;font-weight:700}
.sp .sp-tmcard a.side:hover span{text-decoration:underline}
@media(max-width:1100px){
.sp .sp-tmcard{flex-basis:50%}
}
@media(max-width:768px){
.sp .sp-tmwrap{margin-top:16px}
.sp .sp-tmh{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px 8px;padding:10px 12px 0}
.sp .sp-tmt{font-size:13px;grid-column:1/-1;gap:8px}
.sp .sp-tmt svg{width:18px;height:18px}
.sp .sp-tmh>button{padding:6px 12px;font-size:11.5px}
.sp .sp-pills button{padding:6px 12px;font-size:11.5px}
.sp .sp-tmmenu{left:14px;right:14px;min-width:0}
.sp .sp-tmpad{display:none}
.sp .sp-tmrow{padding:2px 0 8px}
.sp .sp-tmcard{flex-basis:46%;padding:8px 6px;gap:6px 4px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"t t" "a b";align-items:start}
.sp .sp-tmcard .time{grid-area:t;flex-direction:column;justify-content:center;gap:2px}
.sp .sp-tmcard .time b{font-size:13px}
.sp .sp-tmcard .time .tv{font-size:9.5px;max-width:100%}
.sp .sp-tmcard .side:first-child{grid-area:a}
.sp .sp-tmcard .side:last-child{grid-area:b}
.sp .sp-tmcard .side{gap:4px;font-size:10.5px}
.sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:28px!important;height:28px!important}
.sp .sp-tmcard .side span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
}
@media(max-width:768px){
/* today's matches: scroll arrows */
  .sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
.sp .sp-tmrow{position:relative}
.sp .sp-tmpad:first-child{display:block;position:absolute;left:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
.sp .sp-tmpad:first-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
.sp .sp-tmpad:last-child{display:block;position:absolute;right:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
.sp .sp-tmpad:last-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
}
@media(max-width:768px){
.sp .sp-tmh{position:relative!important}
.sp .sp-tmh>.sp-pills{grid-column:1/-1!important}
.sp .sp-tmh>button.sp-parr{position:absolute!important;bottom:3px!important;z-index:3!important;background:#fff!important;box-shadow:0 2px 8px #0002!important}
.sp .sp-tmh>button.sp-parr:first-of-type{left:12px!important}
.sp .sp-tmh>button.sp-parr:last-of-type{right:12px!important}
.sp .sp-tmh>button.sp-parr[style*="hidden"]{display:none!important}
}
@media(max-width:768px){
/* Today's Matches: ikonlu başlık Champions League pill'i ile aynı boyutta, kartlar tek satır, küçük */
  .sp .sp-tmwrap{margin-top:10px}
.sp .sp-tmt{display:flex;align-items:center;flex:none;gap:4px;margin-right:8px;padding:4px 0;font-size:10px;line-height:normal}
.sp .sp-tmt svg{width:14px;height:14px}
.sp .sp-tmh{display:flex;padding:9px 12px 6px;gap:0}
.sp .sp-pills{padding:0;gap:6px}
.sp .sp-pills button{padding:4px 9px;font-size:10px}
.sp .sp-tmh>button.sp-parr{width:24px!important;height:24px!important;bottom:8px!important}
/* sol ok: başlığın değil, kategori pill'lerinin (Champions League) başladığı yerde, pill'lerin üstünde dursun */
  .sp .sp-tmh>button.sp-parr:first-of-type{position:relative!important;left:auto!important;bottom:auto!important;align-self:center;margin-right:-24px}
.sp .sp-tmrow{padding:4px 26px 6px 0}
.sp .sp-tmcard{flex-basis:50%;padding:4px 3px;gap:2px;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);grid-template-areas:none;align-items:center}
.sp .sp-tmcard .time,.sp .sp-tmcard .side:first-child,.sp .sp-tmcard .side:last-child{grid-area:auto}
.sp .sp-tmcard .time{gap:0}
.sp .sp-tmcard .time b{font-size:12.5px}
.sp .sp-tmcard .time .tv{font-size:8.5px;max-width:52px;gap:2px}
.sp .sp-tmcard .time .tv svg{width:11px;height:11px}
.sp .sp-tmcard .side{gap:2px;font-size:9px}
.sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:22px!important;height:22px!important}
.sp .sp-tmpad:first-child{left:2px}
.sp .sp-tmpad:last-child{right:2px}
.sp .sp-tmpad:first-child .sp-tmarr,.sp .sp-tmpad:last-child .sp-tmarr{width:22px;height:22px}
.sp .sp-tmarr svg{width:12px;height:12px}
.sp .sp-tmcard .side span{-webkit-line-clamp:1}
}
.sp.dk .sp-st,.sp.dk .sp-menu,.sp.dk .sp-match,.sp.dk .sp-tmbox,.sp.dk .sp-tmmenu,.sp.dk .sp-blk,.sp.dk .sp-lg{background:#12151b}
.sp.dk .sp-narr,.sp.dk .sp-tmarr,.sp.dk .sp-pills button,.sp.dk .sp-tmh>button{background:#1c2029;color:#f3f4f6}
.sp.dk .sp-narr:hover,.sp.dk .sp-tmarr:hover,.sp.dk .sp-pills button:hover,.sp.dk .sp-tmh>button:hover{background:#262c38}
.sp.dk .sp-pills button.on,.sp.dk .sp-tmh>button.on,.sp.dk .sp-cats button.on,.sp.dk .sp-tmmenu button.on{background:#fff;color:#0b0d12;border-color:#fff}
.sp.dk .sp-narr svg,.sp.dk .sp-tools svg,.sp.dk .sp-tmarr svg,.sp.dk .sp-dd svg{stroke:#fff}
.sp.dk .sp-menu button:hover,.sp.dk .sp-tmmenu button:hover{background:#1c2029}
.sp.dk .sp-tmcard:hover{background:#171b22}
.sp.dk .sp-st,.sp.dk .sp-tmbox{box-shadow:none}
@media (max-width:768px){
.sp.dk .sp-narr,.sp.dk .sp-tmpad .sp-tmarr,.sp.dk .sp-tmh>button.sp-parr{background:#1c2029!important;color:#fff}
}
.sp-tmtrack>:first-child{margin-left:auto}
.sp-tmtrack>:last-child{margin-right:auto}
.nb-tmempty{text-align:center}
/* ===== manşet başlıkları her zaman beyaz ===== */
.sp .nb-sl,.sp .nb-sl .cap,.sp .nb-sl .cap h3,.sp .nb-sl .cap p,.sp a.nb-sl:hover h3{color:#fff!important}
.sp .nb-sl .cap h3{text-shadow:0 2px 12px #0006}
/* ===== haber kutuları: 3 sütun x 2 sıra, yatay görsel ===== */
.sp .nb-fill .nb-news{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.sp .nb-fill .nb-nc .im{aspect-ratio:16/10!important}
.sp .nb-fill .nb-nc h4{font-size:15px;line-height:1.3}
.sp .nb-main{grid-template-rows:auto auto auto!important;align-items:start}
.sp .nb-main>.nb-fill{align-self:start}
.sp .nb-port .sp-sh{position:relative;overflow:hidden;display:block}
.sp .nb-port .sp-sh::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000d 0%,#0000 60%)}
.sp .nb-port .sp-sh .cap{z-index:2}
.sp .nb-port .sp-sh h4{color:#fff;font-size:16px}
.sp .nb-port .sp-sh small{color:#fff}
@media(max-width:700px){.sp .nb-fill .nb-news{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
/* ===== kadro ===== */
.sq-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:6px}
.sq-hd .sp-sec{margin-bottom:0}
.sq-val{background:linear-gradient(135deg,#1d6bff,#0b4fd6);color:#fff;border-radius:14px;padding:12px 22px;display:flex;flex-direction:column;align-items:flex-end;box-shadow:0 8px 22px #1d6bff40}
.sq-val small{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.85}
.sq-val b{font-family:var(--font-sport),Inter,sans-serif;font-size:34px;font-weight:700;line-height:1.05}
.sq-g{margin-top:22px}
.sq-g h4{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#374151;margin:0 0 10px}
.sq-g h4 span{font-size:11px;background:#f3f4f6;color:#6b7280;border-radius:999px;padding:2px 8px;letter-spacing:0}
.sp .sp-pl{position:relative;padding-right:12px}
.sp .sp-pl .tx{flex:1}
.sp .sp-pl .mv{flex:none;font-style:normal;font-family:var(--font-sport),Inter,sans-serif;font-size:17px;font-weight:700;color:#0b4fd6;background:#eef4ff;border-radius:10px;padding:6px 10px;white-space:nowrap}
.sp .sp-pl .mv i{font-style:normal;font-size:11px;margin-left:2px;color:#6b7280}
.sp.dk .sq-g h4{color:#d1d5db}.sp.dk .sq-g h4 span{background:#1f232b}
.sp.dk .sp-pl .mv{background:#15203a;color:#8fb4ff}

/* ===== istatistik: 2. ve 3. sıradakiler ===== */
.nb-rest{display:flex;flex-direction:column;gap:2px;margin-top:6px;border-top:1px dashed var(--line,#e8eaee);padding-top:6px}
.nb-rest a{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#4b5563;min-width:0}
.nb-rest a:hover{color:var(--red,#e5182a)}
.nb-rest i{font-style:normal;font-weight:800;color:#9ca3af;width:10px}
.nb-rest span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-rest b{font-weight:800;color:#111}
.sp.dk .nb-rest a{color:#9ca3af}.sp.dk .nb-rest b{color:#e5e7eb}
/* ===== kadro başlığı: başlık ve değer yan yana ===== */
.sp .sq-hd{justify-content:flex-start;align-items:center;gap:18px}
.sp .sq-hd .sp-sec{margin:0;display:flex;align-items:baseline;gap:10px}
.sp .sq-n{font-size:13px;font-weight:600;color:#6b7280}
.sp .sq-val{flex-direction:row;align-items:baseline;gap:10px;padding:8px 18px;border-radius:999px}
.sp .sq-val b{font-size:24px}
/* ===== canlı bant: az maçta kaymaz ===== */
.sp-track.st{animation:none!important;width:auto;margin:0 auto}
/* ===== logolar koyu zeminde kaybolmasın ===== */
.sp.dk img.sp-logo:not(.lgd),.sp-header img.sp-logo:not(.lgd),.sp-live img.sp-logo:not(.lgd){filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 .5px #fff)}

/* sol sütun: dikey kutular kalan boşluğu tamamen doldurur */
.sp .nb-fill{display:flex!important;flex-direction:column;gap:14px}
.sp .nb-fill>.nb-port{flex:1 1 auto;min-height:220px;height:auto!important}
.sp .nb-fill>.nb-port .sp-sh{height:100%!important;min-height:220px}
.sp .nb-port .sp-sh .cap{left:20px;right:20px;bottom:20px;top:auto;height:156px;display:flex;flex-direction:column;justify-content:flex-start}
.sp .nb-port .sp-sh h4{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.sp .nb-port .sp-sh small{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;display:inline-flex;align-items:center;gap:7px}
.sp .nb-port .sp-sh small::before{content:"";width:8px;height:12px;background:var(--red,#e5182a);transform:skewX(-20deg)}
.sp .nb-port .sp-sh h4{font-family:var(--font-sport),Inter,sans-serif!important;font-size:24px!important;line-height:1.18!important;font-weight:600!important;margin-top:8px!important;text-shadow:0 2px 12px #0006}
@media(max-width:1100px){.sp .nb-fill>.nb-port{display:none}}

/* telefonda puan tablosu ekrana sığsın (yana kaydırma yok) */
@media(max-width:520px){
  .sp .nb-tbl:not(.bk){min-width:0!important}
  .sp .nb-tbl:not(.bk) .nb-tr{grid-template-columns:16px minmax(0,1fr) 24px 22px 22px 22px 32px 28px!important;gap:3px!important;font-size:12px}
  .sp .nb-tbl:not(.bk) .nb-tr .tm{font-size:13px;gap:6px}
}

/* telefonda puan tablosunun ilk 6 sırası görünür, kalanı kutu içinde kaydırılır */
@media(max-width:700px){
  .sp .nb-scroll{max-height:300px;overflow-y:auto;overscroll-behavior:contain}
  .sp .nb-scroll .nb-tr.h{position:sticky;top:0;z-index:2;background:#fff}
  .sp.dk .nb-scroll .nb-tr.h{background:#0b0d12}
}

/* telefonda puan durumundan sonra haber kutuları yok; doğrudan kadro gelir */
@media(max-width:1100px){.sp .nb-main>.nb-fill{display:none!important}}

/* telefonda STATS liderleri: iki sütun ekrana sığar */
@media(max-width:600px){
  .sp .nb-sg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:0 12px!important}
  .sp .nb-si .bd{gap:8px!important;min-width:0}
  .sp .nb-si .nb-ring{width:46px!important;height:46px!important}
  .sp .nb-si .nbx{min-width:0;flex:1}
  .sp .nb-si .nm{min-width:0}
  .sp .nb-si .nm>a:first-child,.sp .nb-rest span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .sp .nb-rest a{min-width:0}
}

/* başlık: masaüstünde eskisi gibi; telefona özel parçalar gizli */
.sp .sp-msr,.sp .sp-header .sp-bvexl{display:none!important}
.sp .sp-mlf{display:inline-flex;align-items:center}
/* TELEFON: ana sayfadaki gibi beyaz başlık (karanlık modda siyah), solda menü + arama, sağda bayrak + tema; ikonlar ana sayfa boyutunda */
@media(max-width:900px){
  .sp .sp-hb .sp-mi{display:flex!important;align-items:center;gap:14px}
  .sp .sp-hb .sp-msr{display:block!important}
  .sp .sp-hb .sp-tsr{display:none!important}
  .sp .sp-hb .sp-mlf{display:inline-flex!important}
  .sp .sp-hb .sp-tools{gap:14px!important}
  .sp .sp-hb svg,.sp .sp-hb .sp-theme svg{width:15px!important;height:15px!important}
  .sp .sp-hb{height:68px!important}
  .sp .sp-header .sp-bvex{height:26px!important}
  .sp .sp-header .sp-bvl{height:28px!important;margin:0 10px!important}
  .sp .sp-header .sp-clchip img,.sp .sp-header .sp-clchip .sp-badge{width:34px!important;height:34px!important}
  .sp .sp-nav a{font-size:11.5px!important;height:30px!important;gap:6px!important}
  .sp .sp-nav a img{width:16px!important;height:16px!important}
  .sp:not(.dk) .sp-header,.sp:not(.dk) .sp-header .sp-hb,.sp:not(.dk) .sp-header .sp-navw{background:#fff!important;background-image:none!important;box-shadow:none!important;color:#111!important}
  .sp:not(.dk) .sp-header{border-bottom:1px solid #e8eaee}
  .sp:not(.dk) .sp-header::before{display:none!important}
  .sp:not(.dk) .sp-header .sp-hb svg,.sp:not(.dk) .sp-header .sp-navw svg{stroke:#111!important}
  .sp:not(.dk) .sp-header .sp-bvl{background:#d9dce3!important}
  .sp:not(.dk) .sp-header .sp-bvex:not(.sp-bvexl){display:none!important}
  .sp:not(.dk) .sp-header .sp-bvexl{display:block!important;filter:none!important}
  .sp:not(.dk) .sp-header .lgl{display:inline-block!important}
  .sp:not(.dk) .sp-header .lgd{display:none!important}
  .sp:not(.dk) .sp-header img.sp-logo{filter:none!important}
  .sp:not(.dk) .sp-header .sp-nav a{color:#111!important;background:#f1f3f6}
  .sp:not(.dk) .sp-header .sp-nav a.on{background:#0b0c10!important;color:#fff!important}
  .sp:not(.dk) .sp-header .sp-narr{background:#f1f3f6!important}
}

/* karanlık modda başlık da siyah kalır (masaüstü ve telefon) */
.sp.dk .sp-header,.sp.dk .sp-hb,.sp.dk .sp-header .sp-navw{background:#0b0c10!important;border-bottom-color:#272c37!important;box-shadow:none}
.sp.dk .sp-header .sp-bvl{background:#ffffff40!important}
.sp.dk .sp-header .sp-nav a{color:#c4c9d4!important;background:transparent}
.sp.dk .sp-header .sp-nav a:hover{color:#fff!important;background:#1c2029!important}
.sp.dk .sp-header .sp-nav a.on{color:#0b0c10!important;background:#fff!important}
.sp.dk .sp-header .sp-narr{background:#1c2029!important}
.sp.dk .sp-header .sp-narr svg,.sp.dk .sp-header .sp-tools svg,.sp.dk .sp-header .sp-mi svg{stroke:#fff!important}
.sp.dk .sp-header .sp-theme{color:#fff}

/* maç programı: masaüstünde manşetin altında (haberlerin üstünde), telefonda manşetin hemen altında */
.sp .nb-tmm{display:none}
.sp .nb-tmd .sp-tmbox,.sp .nb-tmm .sp-tmbox{margin:0}
@media(max-width:1100px){
  .sp .nb-main{grid-template-areas:"slider" "tm" "panel" "news"!important}
  .sp .nb-tmm{display:block;grid-area:tm;min-width:0}
}

/* lig sayfası başlığı: lig logosu site logosundan büyük olmasın */
.sp .sp-header .sp-clchip.lgc img,.sp .sp-header .sp-clchip.lgc .sp-badge{width:38px!important;height:38px!important}
.sp .sp-header .sp-clchip.lgc img{width:auto!important;max-width:96px;object-fit:contain}
@media(max-width:900px){
  .sp .sp-header .sp-clchip.lgc img,.sp .sp-header .sp-clchip.lgc .sp-badge{width:28px!important;height:28px!important}
  .sp .sp-header .sp-clchip.lgc img{width:auto!important;max-width:74px}
  .sp .sp-header .sp-clchip.lgn{margin-left:-7px}
  .sp .sp-header .sp-bvl{margin:0 8px!important}
}

/* sağ panel taşmasın (masaüstü): sekmeler sığmazsa kayar, istatistik kutuları sütuna sığar */
.sp .nb-panel{min-width:0;max-width:100%;overflow-x:clip}
.sp .nbp-tabs{overflow-x:auto;scrollbar-width:none;gap:16px!important}
.sp .nbp-tabs::-webkit-scrollbar{display:none}
.sp .nbp-tabs button{font-size:17px!important}
.sp .nb-sg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}
.sp .nb-si,.sp .nb-si .bd,.sp .nb-si .nbx,.sp .nb-si .nm{min-width:0}
.sp .nb-si .nm>a:first-child,.sp .nb-rest span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
@media(min-width:1101px){
  /* sağ panel soldaki boşluğu kullanır (daha soldan başlar, daha geniş) */
  .sp .nb-main{grid-template-columns:minmax(0,790px) minmax(410px,1fr)!important;justify-content:normal!important;column-gap:32px!important}
  /* istatistik fotoğrafları biraz küçük: kutular sütuna sığar */
  .sp .nb-si .nb-ring{width:50px!important;height:50px!important;flex:none}
  .sp .nb-si .bd{gap:10px!important}
}
/* telefon: oyuncu fotoğrafı adın hemen solunda (küçük), iki sütun arasında çizgi */
@media(max-width:600px){
  .sp .nb-sg{column-gap:0!important}
  .sp .nb-si:nth-child(odd){padding-right:12px;border-right:1px solid var(--line,#e8eaee)}
  .sp .nb-si:nth-child(even){padding-left:12px}
  .sp .nb-si .bd{display:grid!important;grid-template-columns:28px minmax(0,1fr);column-gap:7px;row-gap:4px;align-items:center}
  .sp .nb-si .nb-ring{width:28px!important;height:28px!important;grid-column:1;grid-row:1;border-width:1px}
  .sp .nb-si .nbx{display:contents}
  .sp .nb-si .nm{grid-column:2;grid-row:1}
  .sp .nb-si .v,.sp .nb-si .nb-rest{grid-column:1/-1}
}

.sp .nb-tbl.bk .nb-tr>span{white-space:nowrap}
.sp .nb-tbl.bk .nb-tr{grid-template-columns:18px minmax(0,1fr) 48px 38px 30px 36px 36px 36px 30px!important;column-gap:4px}

/* telefonda takım/lig sayfası: başlığın altında takım şeridi yok, başlıktan sonra manşet gelir */
@media(max-width:900px){.sp .sp-header .sp-navw{display:none!important}}

@media(max-width:900px){.sp .sp-header .sp-brand{transform:translateX(10px)}}

/* İSTATİSTİK: sıralı liste (1. 2. 3.), iki sütun arasında çizgi (masaüstü ve telefon) */
.sp .nb-sg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;column-gap:0!important}
.sp .nb-si{padding:14px 0 12px!important;border-bottom:1px solid var(--line,#e8eaee)}
.sp .nb-si:nth-child(odd){padding-right:16px!important;border-right:1px solid var(--line,#e8eaee)}
.sp .nb-si:nth-child(even){padding-left:16px!important}
.sp .nb-rk{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column}
.sp .nb-rk li{display:grid;grid-template-columns:20px minmax(0,1fr) auto;align-items:center;column-gap:8px;padding:7px 0;border-top:1px solid var(--line,#eef0f3)}
.sp .nb-rk li:first-child{border-top:0}
.sp .nb-rk li.r1{grid-template-columns:20px 40px minmax(0,1fr) auto;padding:6px 0 9px}
.sp .nb-rk i{font-style:normal;font-family:var(--font-sport),Inter,sans-serif;font-weight:700;font-size:15px;color:#9ca3af}
.sp .nb-rk .nb-ring{width:40px!important;height:40px!important;margin:0!important;flex:none}
.sp .nb-rk .nb-ring{grid-column:auto!important;grid-row:auto!important}
.sp .nb-rk .who{display:flex;flex-direction:column;min-width:0;gap:2px}
.sp .nb-rk .who>a:first-child{font-weight:700;font-size:13.5px;color:inherit;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp .nb-rk li:not(.r1) .who>a:first-child{font-weight:600;font-size:13px}
.sp .nb-rk .tm{display:flex;align-items:center;gap:5px;font-size:11.5px;color:#6b7280;text-decoration:none;min-width:0}
.sp .nb-rk .tm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp .nb-rk .tm img{width:14px!important;height:14px!important}
.sp .nb-rk b{display:flex;flex-direction:column;align-items:flex-end;font-family:var(--font-sport),Inter,sans-serif;font-weight:700;font-size:17px;line-height:1}
.sp .nb-rk li.r1 b{font-size:30px}
.sp .nb-rk b small{font-family:Inter,system-ui,sans-serif;font-size:9.5px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:.04em;margin-top:3px}
.sp.dk .nb-si,.sp.dk .nb-si:nth-child(odd),.sp.dk .nb-rk li{border-color:#262a33}
@media(max-width:600px){
  .sp .nb-si:nth-child(odd){padding-right:10px!important}
  .sp .nb-si:nth-child(even){padding-left:10px!important}
  .sp .nb-rk li{grid-template-columns:16px minmax(0,1fr) auto;column-gap:6px}
  .sp .nb-rk li.r1{grid-template-columns:16px 30px minmax(0,1fr) auto}
  .sp .nb-rk .nb-ring{width:30px!important;height:30px!important}
  .sp .nb-rk i{font-size:13px}
  .sp .nb-rk .who>a:first-child{font-size:12.5px}
  .sp .nb-rk li:not(.r1) .who>a:first-child{font-size:12px}
  .sp .nb-rk .tm{font-size:10.5px}
  .sp .nb-rk li.r1 b{font-size:24px}
  .sp .nb-rk b{font-size:15px}
  .sp .nb-rk b small{font-size:8.5px}
}

/* telefonda fikstür: rakip adı görünsün, turnuva adı dar sütunda alt satıra geçebilir */
@media(max-width:600px){
  .sp .nb-fx .op{min-width:0;flex:1}
  .sp .nb-fx .op b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp .nb-fx .mt{flex:0 0 108px;max-width:108px;min-width:0}
  .sp .nb-fx .mt span{white-space:normal;text-align:right;line-height:1.2}
  .sp .nb-fx .mt small{max-width:108px}
}

/* MASAÜSTÜ lig sayfası başlığı: ortada dar (≈470px), kaydırmalı takım şeridi (logolu) */
@media(min-width:901px){
  .sp .sp-header .sp-navw.lgnav{max-width:470px!important;width:470px;justify-self:center!important;margin:0 auto!important}
  .sp .sp-header .sp-navw.lgnav .sp-nav a{font-size:11.5px!important;height:30px!important;padding:0 10px 0 7px!important;gap:6px!important}
  .sp .sp-header .sp-navw.lgnav .sp-nav a img{width:16px!important;height:16px!important}
}

`;

/* =========================================================
   >>> ONUR <<<
   Kodda "ONUR" yazan her yer bir görsel/logo adresi bekliyor.
   Ctrl+F ile "ONUR" aratıp her birinin yerine kendi URL'ni yaz:
     - "https://site.com/gorsel.jpg"   (internetteki adres)
     - "/images/hero-1.jpg"            (projedeki public/images klasörü)
   "ONUR" olarak kalan yerlerde çizilmiş arka plan görünür.
   Fotoğraf bölümleri: SLIDES, FEATURED, NEWS, SHORTS, WORLD ve F1 bandı.

   LOGOLAR hazır: T (takımlar) ve L (ligler) listelerinde.
   u = hazır logo adresi, w = Wikipedia sayfa adı (u açılmazsa logo
   Wikipedia'dan otomatik çekilir). Bir logoyu değiştirmek istersen
   o satırdaki u'nun yerine kendi adresini yaz.
   ========================================================= */

/* Üst bardaki SPORTS logosu (dosya içine gömülü, ayrıca bir yere yüklemen gerekmez).
   Değiştirmek istersen tırnak içindeki adresi kendi logo adresinle değiştir. */
const SITE_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAABICAYAAAAu7CaiAACS70lEQVR42u29d5wUVdY+fs69t6rTRHKOghJEYDAsooCCIqJimDG9axbMOazurjOjrtk16zJm17Qza8SACRiCoBKUHCQKM0NOE7q76t7z+6NCV3X3QA/qvvv9vXM/tj3MdFfdunXrhOec8xyA5tE8mkfzaB7No3n8xwc2L0Hz+LX7h4j+4ycuKSlB+53+k+fz/Pv3Oo/3Z2rs/I18l5zPlpSUQEVFRUbPd2FhYcoa/prvNvZ972czPX7yaN26dbPMOsCYPn168yL8l9+fESNGQElJiXQ387Rp08SqVav+6zf3/Pnzm+/gftYiKyuLAABqa2vR+XdlZSUUFBQ0em8LCgoyPufKlSupsrISAMARpskCmGzFTEm/8yrt30tpsjRzgd/xfM2jeTSP5tHsATeP//DGQQTOOTDGgDHm/g4RQSnl/uz8zTv27dvHPIqRpVOQOTk5yvl57969zP4cAwAOAMJ+AQBIAIgDQDwSiSivN+7MERFhz5493mMwe++zJGWtkp4N72fRPid6zu+dh/M55ZkXt9+d6xRJx1f2SwKA6fm3Yf9Oej7PPfNlSefzfh8BIAwAIQAI2Ofkns871+q8THv9nOsnANA818Y9797hfC9qz9d7zc53Nc+cTftFnmvwrmHAMAwGAKBpmrI/694Ho8EQiBKjMVNIkEzGJIuruAAANAzDXVfDMDgRCcNQDKQECRJk3FpKeaBNrQCUffuklPaic8+VM+tDUoKU1hGdz/mu3jN8f0830nyn8c/a12DPU1qTsK9Lpp5POm8y+TC+raWUSj9n6fmu91jJuzLtVKX/55Q5J96dz3q/wzlPcwKZdv2Sr897PVJK/zmT72nSXLzf486HeOJiOYeU+Sql0l6D9zvu9TCAffvqaOCAAXDMMcdMxeLiYlZaWqpeffX1hxSoznu376SYNNA0zLRqmnlklgIFQPbEVWPuCHM/S0SAgEBAoJy/KP8XlLI+Z90wACAFZP3gHsN5WExlgpQSSNp/kwSSFChlyRKvYmh0UNL1MW790/bTCMiak30O//Ux70okDun5rHczMOdyiVwppJTynAcASKZqI6VA2tft3GBERFDACa0/2EoPEZEBIChlfZDZ20cSKSIiREQppWSIzP4iKLJ2HgEAomd+yn9lSinknAu0FpRz5AIQGKDvKUEiUoiIRMQYInNvgHWd5Gxpez7Mvdfge3BkQpEyzph1PEQmEK1zEygkANM0zbiU0jBNM+rsD6Ws+4+IgiFjBMQQkTFgDBgwIABrrQiICAlAESkFQAjAnO8zBGQECq0VR4GIiIACGQpmzUWQraARkSmllL3+JiJyctYdEBljQpFC5wYjoAKQSgEqUmQqAqWUlFKaplLKlFJKj0HBGWMMrFuIBMAQEK05o5JKmta5AYUQISFEGJEFEFFwzri1dohAAIoUIaGyd64hTRkHBJBSKlKKgDHBGROIKABQMIbCvhb3mVGkDCmVIaXZoEzTVNbtVJbs5MJeK+d7pJSSSimDyHqSGTLG7HNwzgVjLGDvKyBrmEBAYN0jxpBxQGCccYYMAa1/ACAAZ9wVVIyhc989soKAnJ3XmOthP4Puu8/YZABI1tYgZf3V/px3TQBTT+A7VoY4DDrfRfLhSS50RFbYh6zFBOXaUvZpkkNCzhQxMVfvZ9yfMRU3cuef9pC0X7nqfNeZp3e9Gv2dx3h21yITN5ESM0p3Du98vMekxM20P0e2HERgligFS4Q5DoZ7KuseKAJFEqS0bFdSKbsHmPNdxkEIDnv37YPxZ5wOZ5wx/lRRWlpKRNRuwIAB19Tuq802pZlQgo25zM7iNKLYUjayb486NxvTeFXJC5J6XPTcDSJKu8Ep+cvJGwsTm7wxPDRxbf4H11kX/7UTNLJPfd/HlAcfU+e63/1Fvs3vPa77nBJ5zoFOkNa33q5w8twLyzCyjrs/jFiRSlyrK9iokTknrZX7wKk0MilxZ4ko8R3HIPAIDfec5BhNCMgYMM81kvfWeB5Iy2VMfNfSSfb50tznxLqT58FT9t6DxANH5N39vn3qrjd61gTQ56EjYtrNSMoyKC0DzRa0mDg65xyQWcLCOo+yrX613+fYmQOzpINvK0tSABnG9dPJgN8oJ0Dfj8m8v/f/KyGHplwj7ic8dLBI6f8za9yUC0bH2GGW8mXIgLGEjHQNA48iVsp+1pQllxQlnlGPfEcAACE4maaUu3ft4S1atKkT9tzyt2zdWrd1y5YgFxxIUaMPGWLCgiBKvTUJi5B8QjDZUvHdVkTPPxPmHvosyWQxnc4Wc9SI3/rENKdONqyIYL9GhUcfN3IzPRYlOh4vusd2dKBP1nnWDxvd1eixfMk9PlJ6u9Dy6RJgJEOWVkCiZweRo3sVAoGy5+hsNEcRYcZhC98aol+xpl6l7fUkbQfy3Dx0PWvnGtF3GFMqACkp7Rr6bQz/DfIo4AOJFPTsAbTW1Jo3S33QbZXuWy2f4QrogewT71670/Xk0fLBSUmwHGByFbYD8bvftyEvIQQoIuUo71SwJyGSEoYOArNdOAJCr7GTWBv0PQdeW9hr3KbdI5SReMeUhzr1b8mgVRpbgZj/SqnRqaQTzgjpDo4pl3rQ6hL9FiJlojYPrBQpoxMnhE7alaX9uLh0YK2MaeBFTHfZ/lhIOjPcMwlK/RslXQFmvN/Iq8jSfC6BOlgyGwEYgCNyEkY+AjrAi0JgilmGMilLUJG982zDW9d1YIyBlKZs2aKlHgqGJvfp02uhAACIx+OCC6FxzjWNC1KM0PESXes8BRoAS9On85DSbtxU79S1+tPeTP/qHFABk+cWIuxfAac5Z8YKGBpzDmh/yPYB5RFCpvqNABoVPphQWGz/M0j7V0ZAxNNaeT6vJslj8ol2TL9uCSfcq56wUXTDdxzbC7Y8PJ+D79srmOxJe00zTHfjyW/iYOL+uwYHJowG9BhU7u/sOYF7VQTketMJXAGSUIAERIp+jz8ZF3C+hjxxLBdeI5BehQyWZSZJQTgU5gyZ5c2qZAjGY0V67jWzUQRk6EMcGoVoybvvKAWySbGg0u6RhNmC3s9hGglLCZHugyY9ho1rrrsHY75tgkkywCtQnZOQI/eS1IdjRGHK9WAKsuU9rPs77/zRxSB833UOhb4DJD2t6DGgHCQNkzIQPfvN3fu+hzF1rqmyD32GY2OGNiY9wz61SwTAmHvtiXvtvKPf+E5juFIa+UZJUHKydYbIEnLG6+g4zyZD8gBT/rVJrAq6y2btB7KiP+h6JowhKQJgoEARAEmFZF0UEhAyQNhXWwvr1q6FaEMU4oahIuEIBwY/IeJeAQCg6zopKd3ZoHuhXpcbG1UDPuweEoIlnU5NbML0ELD3BpBrRfjuUJIOSvoFNmY4O0EUTLohCZgxGeNvDGZDTIXZEoIb/MoAUxVlehTe659gmjhUUmyJ/HNBL5yNB9a22BgomXQeREpYgs6NoGQ8H9N72Omw/6Rz+zGL9PfU2jPoWz/0RnQwzbokeZ1+pdnYKqB7ral2O6bsCyuym6TckwVQinBIs1Zp7nfyU8EYASlM42OQC7NzzsEwTOrWrSueMX7899mRnFpDmajIAsyFe08IpAPf2xKaMQQuBHDGQTDuKpoUrwM88FzK+rGEFlDS0XAWFmSjMeh83/lTIzvRDVJIcoIGvtNw4C4sgYxZSQVJRowC9BmJvn2GaE3VeXeTBa31YYgphhvZCBOCf/6uLHOvC9OE7RJ7w92fzEIsrONYa5e8NZkCRUAKGSMEiANjcY6oFGKcoePtMABFWsJgTDHmOBEoRCSy4xSIaAKARERCAAmIyvocWaoJFCciYetvbkVvyKuITHIuXFn4FDIWZ4zFGUCMiBTn3ACAGGNMKgDJESUASM65VKAkESpQSgMAToiaUgoFYyZYx1dKKYWIGgCY9r+RMWYi59LONwCOqAgpjkyoJHmsGFGcGCOBKIlIGYiMA5hCqRgxFuecxxljijEm7bwTRkTchpUDjDFmmqYAO4GKEcU553GlVFzTNIMxJomITMaksPIvNKUUl4gRlFI3TTMUyclhc2fPurZsUtmJS5YslYAAoXAEunbuGiQitLIH47YR5wk4+5QUYFqYOV3w3O+Vki+RISFIya8tXbPFq+G81hImebpk7wVMUhyU3rNJSouAFG8WfQo0fZw3eU0cRZOssHxwrWcNkq3WJNvRq1CRUj198hvDjuJ170ESJu3E28mL6uP+YeN0KIAvaIQJgwgb8+UJUuL0CRjaYyCg12qGNEID/Z6UL15NabEQL6BNSQ5yesiSklR+wjNN7IckL5cojRImX6wXUwwzB4piSfeefHH1xrzgVI878Xy5SU02FG2apurUqRPvdUivwokTJ26E5tE8msf/6ij5y1+OUkqdKDShzKgJnTt3gkMOOYQjIlkKWIc6IjI5F4Dokf6U3stNVb6UHpZtLI6L/vgiJsEr5BE2yXArgteSpEZgGvR7HGmgJ0jydJMFbrqswlRlm7RMlN6nbyxGnPDwEkI8XRyEvMIZ/XP2zjv5PMoNVKZBjDOC1dMo4QNB7D53j3z3gTzwEPj8xcY99rTw0wGMiRS/LZOgXTroI6OI94EiY5iELKSuqgOLUcqTkslQvgQ9AADDNGHbtm2tiouLq8CTfP//yzFihPWWwUenO1/5/8mlT/cuw8F8d3+EHSNG/Kpj9uvX7z+WpNUYGYyrAH8H0pz9EQA5pDnLli0T5eXldPU1V3fetWsX6LoOpmHwYCAo23Vot8qVFkTUuW27dnP37d3bgXOuAK3UkkQ4l3zeVmOecHpvJNmrwgOLcfTDdZjWG0hWlqnH9XoyiMmCu5EMbmpczWBKEg/5Q2n7lfW0H5HtT4pJqwfcGB/sZ94ez8h7LZSqbJNjophkVPg8Ld/CpzO2GlNClAQR+6Hd1PQrb+yQPF7nfuJPmFnM3ItEeDOc08esMQ0kn2Ye6UJzafbW/uZI+1tXJF+c1Y0ye9aFlAICC34WQoP6+jo57Ljj+GnjTjvijjvuWOSUGTb7Ic2jefznRnl5OS8qKpLr1q3+wxNPPDvjpbIyFgiHiJTkp449dcWbb73VFxFdYgADCJQFYzG31s2BOZ1yhnSK1p+9mk6gN66A09eioUdhUCPeGaUVYMmfceFI8ioATBKyyV4u+uE9+7r9EG26BLNEajKlc8wpDfDsyTR1lkcp8s0Fk4KJ/oQ47zpYWXiW1eQpKnKvI/Wu+ZIP0KPkG7GHEp64f/1T4+F+BefNAPcfwyHq8HjxiEBu7bTy3IOEseJkQTshTeaLN6cquP0aiG7dX5KBl+Rte/eNU/9HkAT7OzFhSIqXkh1T9KEVlOK5+va7u+ieBDNMk5zqSfgCSBtmbh7No3n8h8fSpUsRAGDhwsXZm6uqRNSIx3WlC10PQPeePeKISIWFhdxlEyJSbvTKSxLh9X69wizZA/GWRviz7igpFpuaIeT1RLxxVb+C3p930zgUCd6sQvTP0zcHZSfCuIIXfSQaaeOGnkQy7zWjLQUxPQKdUOpwoIJ2TKuInZ+dQvGEsiNQhIBKJTzgFNfcE990Mj0BG1W+XjnvT3aiRut8ky0N775AO2nGMQCS618dBW29s0Saoie7yl+CA5CaiEU+coGUmHSSAkuN5ycjLJiEhCAgdzKFVUIRe/aAo3AxTRYeY96Ycrq4L/lQlmR70VdIQmnQlGbizebRPP5Xh8PHvX79etiypRoYIhqGCS1btILOHTu7xEUi8Y6olLSALluAuYX8VnExSSlVsnfmCFCHCAAZuqQxNpINDAEYZwzB4m1K6AJ/pm0KQE1+GDO5JCbZg0hiDvIpQWd+jDO70Bp9nhNjjDFkKJVUppTkXr9KrEVjmsnKaLQVGEswZCFjKYLSJQ8h8BElNOapOeUQjDEQmsZdSjMiMFz6Fav425mnUsoqETsAIQJjHAK6ztCL03uyahPZ4akJb0QJKFdKRYYRzwzmZAAMuc00Y+0Xu/yFW7SWCMo2hoy4SaZpUnq7CtEhoXAIJQiAGGMguGCp7jukqW8HX8Z+4kfylBF5z8kAQJFhmFatrLL3SJJRhsCseSG6zGqMMSUEY5SSQW6fi1QaCN+CoZ086WQMBR2YGpJSrhEhwQ7ZPJpH8/hPj8rKSpOI2LPPPn9R1eYqCGgal6aJrVq1gpatWj4MAFBRUaEcBcyJCKVpAHDhz661hTrnHLOysngyRZjj2TDGwYGwLaGYqLkypQl1dXU25JhIBFKoUupYU5mhEpm3lMyIlKSAI1kRrgktxfO1WJIs4c45d5Wx5SxY4q2urh4aovUQiYRZOBS2FJotYB0mpkR5YlLVGiYKxhyl4iVJSIcYuI4O+RW8SorluuuLDLZu22ZxlHIOXAhokZfLhNCA2zRnzIZmnTlLpUAqaSv7xHGd48Xjcdi2bTtougZekgqH8pOSCqddLxaYZWABQNw0ARlg9+7dObM9VjeLGxO1mZjEQuKslyIF0jAhHo9BQ7QBDMNw7YCWLVtiJBJBx1DxIgFeqjgHFmaIGI1FYdeuXcDQlznglrRZqjuVftoXegBPmp+3Hp4IuNAwLzcPwJq6gwCTtTTM2Zbk4OdKKcWFCESjDay+rh6EJnwwvIMOKcKk0IBTYoSpLBfot2h8IRU3C11rloLNo3n8745gbd2+s3fs2AFMcBarj0ObNq3hsMMO+8CRNY4CDgOCJpUChgrJy2Jl536MPWXshlA4tE4ppSxly23eVQTOLcXLObe8EWTAOLMFh8Laugb65uuvB+/ZsyePMU6kVCNFxX7I2YveNQ5BW8oxGAwZJ580Znbrlq2UAqusDxkDbjcL4FwDzhMKmCEDRQpMaTAlydi9Z8+AefO+b3v8sON+btGq1UZpSoYIKplsxPJyE16pI7w5ctu7s67dVRa2R+z+3akVdJSzS+soQSpKC0kjQ5CK4I3XXz1uxbIVmlJKHTHgCHbuuefOl0ru0jRNaJqmhBDArJJwy3NXBKYyk7x3i1pN0zTYvHkzvP3OuyesX7+OAroOUklfDCIdN6t7FGv9lKZpeMYZZ8hTx46bgUhMWTyNljrgAAy4a7TYBloc0SL/V0TheCymBYMhWLF8xdCnnn5aNwyDFBF17tCZXXHFFT8dPqD/T7V1dYJzLoEx4IgxYGwfR6xFpAbGRD0iyng8nouIndeuXTvs+eee77dx40YKBAIolcOtrTxeb5IyI0qTt+5Jw+bWc2CYpjr88MO3X3n5VU917tbxh2g0ajLGDLTqGwXnnAAgyhiL19bW7otGo3LXrl2xAQMGDHzn7bdffO311zuSzRmdcHAxhfbJ64gnngf05R7slziGNUu+5tE8/gsGW7liBdbV1UEoGARkCF26dIF27drlAkCtF4IOMoZCSWV7pRZ7iV1QTowxzMrKWf/mW2+MPNiZXHvttQvffPOfh0uL8IP7GhI4SJoXcvbj0JCo1VV2bFDZJCsMDMNUY046mX3wwfsjD9h9JM3Iy8uD0aNHz+nSqWvbM8ad+fcTx5z4wn/j3TzqqCNrCKAtQ6Y2b96ES5YsrX7xpbLTfg337v333//g62+88af169fLcCjETdNMYj1StvBPwLSMIwAoJZXEs888G6+88srTR4wY8fnBzuGbb6YXfv3110fv3btbhfUAxuMNZof2bfUWeS0+OGXs2NKmHOv1118f16FDh8k//7zG1INBLV0JkJ/sxZMpBqkldQ4BiRE3zA7tOvLjjhvx/WVXXvJgpvOxmyB8+dU339z1408/vfXdd9/LSFaElJLYaOQ/DZGKT/lCakjAaULAGLNtjWYIunk0j/08lweVqlhSUoKlpaUEmWVaxKtrqskJCQYDQejYsZPZsmVL9+G0qCghjt6STYfEQVmwHzOlac76dsbwJ//+5CM33XLTHTfffHNowYIFxgi7Bm9/Y9myZaxv376qc+fOV06bPv2Hn1evAk3TQNpema/UBZISejxWfhIPLwBwYAwgFouZhxzSU3Tv3v2K7777Tnv99ddZixYtDqiFq6urMRKJiDFjxrBvvpl20xtvvH7MIT17wq69u3KLi4sFWGTw8f+WDVNSUgIDBw9kppQQ1DSxceNG+uTTyeMuveyyhZddeunxw4YNqy8vL+dLly5VyffF36B7BIwYAZCdnY3z58+HCRMmlADAyc8///ygHTt2Sl0XXEony1e5SUtS2p4+Y0BKkSQFo04YrUYOH33WiBEjPr/++qcCLVrslJnsCQCARYsW8Ztvvjn2ySefnHPvfaXvzJgxnYeCQVKmgWD3CFJghqdNmyamT5/uuxfpagyXLl2qAYDZ0NCQZ0jTk7hFkNy1gjBtWNktlvWGQawuU4yISPTr1w8uu/CSG4ccOZgXFhaSU19YUlJCTu2fUx/o8Uxp0qRJ2qgTTvjo4w8//GHx4sUFyuqugI3H6NPD46klXN7MbP8RjN9B/06bNk04++a3HPn5+aqoqEg2JijLysrE7/FM9e7dm0aOHGn+GiGePLfE0iTWqAAKADJouT1hwgQTETOypouLi1mHDh24/9yN3xd3Dp6PzIf0n3f6g0+YMEGixZC13+tvyn5I7ic+HIYjDLf6l2fal7ygoOCAc3P62yfPzT4/2d/NuEcD+NUjs0Niab/vlCBN/vzTP+3evSdABCoeN6hjh/acAXsTAHbYz7Uba+zXunXr7QBAuqYpoWkkhEaaZr0CwaAZDAbNESNGLJw5c2aPwsJCXlxczJoweSQiceaZZ07nnFM4HJaBQIB0Xfe9AoEABYNBCgaDFAgEKRAI2L8LUCgUtF8h+xWmcCQsdV03x546bumcOXO6AQDLdF7257By7tzuY04eQwDQMGrkifTum+/eYf9d/2+y2DjnMOCIAVuRMdIDARUKhQgAYh07dqS77rrrWyLKBQBWXl6eaXdRsD/LN2zYMKS0pGRHbl6uCgQCZjAUJE3XSAhBQnDi3HoJISgQDCghRHzYsOPq77///jMAAC6++OJgU66lsLCQAwB8/fX0kSeNPmk3IJIe0GUgEKBwMEicYWzYscdSWVnZg5neiwkTJmgAAC+88ML5w4YNI85FPDc3l7KysigrK4sikQiFw2EKhUMUDAXdVyho7adgMEh6QLeuWxPWtWsa6bpOnDOzc5fO9PDDj76f9EBCE/YazJs3b+RJJ51EnDOVk5trz8nZz0F37weD1p4P2vs/ELB/7z4DQQqHQxQOhygSCduvCOXkZBPn3Dz++OPpb3/72wDvuQ9y4P8VQDvTdbI9p9+70IsdrIf2Owz8L5pLRrrmgB9ChHA4DESkEVGIiCJElENE2UQUtn8XICJORCwUCjmfF0SUeyDugeJp0wQR4aQXX5zT+7DDSNN1EwHiw44dRo8//vjZ9n4TXgg6qpQy7QbrnlYi6PTb5PF4PLZ169aBr7/+5omFhYWvVFRUiAw9RCouLhaIaN56550lffr2mbpk8RIzGAzqid62Cc/WS+Xnt/iTe/syiMYajEN79xZDjjyq/A9/+MP666+/PlBaWhrL5E4tW7YMGWNq0lPPPjRt+lRABGiINoCvD/J/2+5idj9SpcCUEgLBoL5582azvLz8D/n5Lb8houMRsd5u+3tA666oqEiWl5fzrl27zps1bdqJ1TXVlf98440cUynFOWcmmWAlGiVa50WjUTlwwEDttNPOuP3OO2/7aMKECVpZWVm0CYJOlJaWmp9++unhjz/+6LvTpk/P1TUhSRFXpAA4B2UnKTHWdNkv3T1EKf1ava0AvY+st7eqk+SHdo0yZ0hKCnbiiBO333HHbVfceeftWFhYyCoqKjKOdZSWlqri4mJ25JFHTvvT3Xe/9tNPP16yZ/ceyTjnVoJZOh+YUmvpG2l4AU5ttH2fLJrcXwfeOFY8ABDnHEzT1D7//POSaEO0277aWmWa0sG6k1LEGHhvm9XjWrlJ3ookGKa0Q0hI4XAY27Zt+9G4caeUe/et/TNs3Lixw9SplfcAgywpTSCpAJQEaScWKrsnuJQEZEowpH18aYIC8vFVo11yjojUIq8FduvR7ccxY8Y8xjknm6xkv53rysvLuR3vByEEVFVVtf/ii68eW7v6ZzClBEOa1tq7/csdrA4BuN23GJ0cEASOAMSRcrNzsWfPnnsLhhY82bVd15VSSmUT4aQ8xw6xyrx58w7/5JPPb4vHowIBQCrpNr4HsFpKIgAwbrW/tvaH/+qcJFOnYYckK7yX3yKPDjnkEBw0cGBZ3759K1MZCa15fTVvXu7Kb+c+v2zFCtA0Dkoq63mSBJKkLxlUSQWKFGOMC4uSGRgiklKmQkC7yEZKhjYntuf5d9aRWT3gZb/+/fnh/fu/M2bMmE+IiKPF9ezdO6HPv/ji7p9XreqxcsVKZcQNpkCBaRIyhgEApTEmQhMmTAwAoUAkRGTcbleuwKpAVQhkIgBdeOH/mESEV155pYbIsu6++6+rr732pj916NBiQ1pZO3064MiR9Nd77qmP1tVDUA9ArWFA586doU/vPkEAgBEjRkBpaamrgOsBwOBCAOPcR1juQFyRSDiwctVK2aZ1m4deLP3HW4WFhQ2WPjywoC8tLTULCgq0O265Zd7MadM+DYfD4+LxuAF2qqY3mxkxlZzQeaB91IugVCQc0nt061F16cV/fApJikyVr6ME3n23ovC+e0uL4vE4EQGTSoGh/ntjZ5w5RoottKWEcDgs1qxZI9/85xsFOXnZ04hoFCLWNlUJDxs58sfPPvtsxN49e6e99/77uYCgOBfMJMsg0YSA+oYGs3evXuLSSy7//Iabr3u6vn6fKC0tNZqgfFlpaalZXl7e7tnnX/hi6rSpbRhDxRjjhmH6ssGJ4CAJFKXdk3M/JV4uJSamkojY5yab4CMajZl9+/RT/fsf8SAA7J00YZKYWDaxyZtk+vTpjIjo/HPPfW7xT4vGf/LJ5EgkEmGOvZlKZgKNKNtkBzzRytBlkFUE8V+hf4uLi1lRUZHUdR1eeumls7/6+quHeh16aDYRtRWMgSmV62o42e1uUiI6ndKsParsZEAppc15TZ5G7QCRSBhOGzvuFEQs9wr6iRMnCgAwHnzw4RvnL5g3YefOncA5t5i/bLIZN49E2UJeKasPMilPvXdS8ZZdAaDpGgDABaZSN1911TX7CgoGnXLVVVetNQwjrRJ21oSI2kya9OKlP/206IZBgwcLPRBsE62vs6Md1GhzQUt2MU8Nu61gEEEIAbquQywWvaCwsHDH5Zdcfteok0eVIyKleY4FERmPPv74rZ9M/vii6poqYIyDctfX39nLW43hbU3q5XVwyH+kksAYgqbpoIcC0L1Lt7NKSko+vPnm4usWLJi+Z+TIkRIAnHAL1VVtuu7Djz+8YOGPP0I4FAJSibp56fYKV0BK2uey22N6+AJ8ze4B3QRW5unv7SZxCg71dfXAGYd+hx22DAA+KSkp4cXFxVRUVIRExN94481/X3nlhCOXLF3abteevVBXV2f3MSVrn0gJUkkwDMNaM7uM0DG6vRUu3Klm4dzWOAoMw4BTx57an3N8GAA2VFRUMNvud2/1smXLiIiCF116SVY0HgMhOAX0gJaXm2sUHFWwAQBg27ZtlOQBk7Q8YA7JZBOIAFIqiEQiuGTZkhYX3HLBle/8652nbNgmIxx93Lhx1LZt29pHH330/fXr14/etm270HXNw96ULgaGKSiYczOUUpiXl4/HHz/ihe7du+9uAoTEioqKaNOmTb1vvfX2e1atXmUIoTHDMKzNaP73esCCC7BKuSxBhAAgTQmhUJgvWrwo/spLrxylcfEaEZ1XVlYGRGRmqoSLi4v1sWPHLnzp9ZdG7d69e8oXX36ZxwWXjHHOGEJ9NGq0b99eu2rC1T/fcPN11xYVFbHy8nJVWppZjtSECRO00tJS44MPPu9W8e+3v545Y3p704ibQmjCNGWC9MLLFnWQuWXKaWIvPQQy3naHSeQovuYTnn7W8XhchkIhPnDQEb/cevtNzyBajYUmlk1s8pwqKyvNCRMmaEccccS8Bx548PNFixadv3nzJkMP6JqdmGivAfMYnBmgIj7qULts8FcwcTge1saNGw+/5Zbb7njsscf/Z8WK5aAJAfF4XElSEgFtO9lSKk5XIMa8BrKVQ+LU0icbGZwzkFJRu7ZtsVevXt+m8bAMIsq98oorRi5ZulgyZAZayofcGL2bQJcol5S2kvcm/qOv8QcDZAwZQ2KIQgjR/p//fK39uvVrfywrKzv+0ksv/XH48OGisrLS9IZMSktL5VdffTXs9tvufPm999/rvXnTL8A5A8MwTGRIZHUQSq3nSNOD3LrHzOIJQI7W9CVqnOW8//57Obt27Xp3c031mUR0KQDEbEXsGHIKEenqa68W1TVV5s4dOwwC1KRpktsKNtFML3EusLpXoYd5TtmQD9kGi5XvYM2QSMGaVauDS5YsPm/79h19n3vu2SOS79Hzzz93+Y8//Wjs3rVL1dbusxprgeVxk91nW4FyYBAgTzuvtN3kEMgp+XNbYzoEOcgAOSdkjO2r3ffziD+c8IatGMzS0lIiIn7jTTe9P2Pm7FOXL1tqARCcS8Y4MkBCUABASEpZP1lGAXrzPSg9lzA5hD9SKhUKh3hefs6Ctm3zfywsLOTJuQvz5s0TQ4YMMb6f//0fTcM4au/evTIUCEBubg6Y0pzepk2b+fb3lFcBx4hIWiU7sL+wDzbUN9CatWse27Vr10f5+fnr7SzPA/oqpaWlJgCwu+6669WRI0f++euvv+nOGVMAkpFK04eysVZlNhRaV19Hxw07Lnb7nbc+fMefbsOSkhLKRBmUlJSwO++8E8vKXh25ZOnS/qZpGIFAgBuGIZVSYP5GCtgbN3ESdJLm0djPVFJSgkmJPQAAOHr0KIuQg3NQLrejtZnDkSx93rx5Ugh+Fuf8mokTJz5VVVUlACCjCyotLY0XFxeLKy6+Yt4rr/zzzPqGhm8qKyu1nJxcqKuvl21at9YuveSy9SeedOJIRNyU6X33wJnGTz+t6vT8C09Mn/L5Z13jUUPqekAoKV1426tQSBEoaHpGO0gLjgMblnM8akRMYekiTyME5zOJ0jKAeNxgvQ/phcccc8zliGgUFxezTJNk0o327dtLImInn3xS8bezZ4/55ZeNOVIqpaRiCbpTBd4wY2MtMr0GQ8KTt71AooOCoB3YuaGhoeeEKyd+WDl9eo99tftkOBJh0jQhGAwyRE9zV0xtV+qiDnbttkyisXWMIc4YmKZU7du3x327d/6ZiKC4uBhLS0vJ8SpWLVs1oKEhOqihroFysnOCUim7JtuCVpN71SrbO3bDCcn82h5KWEeoIjICIDVz5szsli1bfDjt44+HjDz99J2O52nnu/Abb7xx6BtvvPHZW2++laVImZGsCJemBM7sPniOsZFkxBH695Z1Tp5gcXPZ6DgAEGVFsuDLr76knJzcczu2anH36HHj1jozt++PuXnr1sF333HHmO3btwshBDNNkyXaqWKC5MbhQPB4wOiFVmzk0UIMLPTAQReIEDRNg+rqavPrr74a8Pe/P/nSzTffeIVtjFBpaSlde+018Vg0poUCQUVOV0eXYwE994BA2c+ivySSfKiA98UZ8zMAWk6XzMvN5W3btt0Qbhn+ZcKECVq/fv0UEYkbb775488+++zk9Rs2yKxIFgcipogYc4/BALwkU5K5XcikkvY+UR7SQD/hFGcMpJIyLzePHXZY3zARYUVFBVRUVPieocmTJyMAwJpVazpt37odTMM044yzVm3aQJv27X9BxAY7p0V6FbAPqPG3kPPGDAABwPx5zWq49eZb/05El02cOLHOxkkyEkymaeKoUSfftnLFqg+qa6qkEAIkSU9WJ+43HsYYg7q6OuOoIUdqfQ7rc61ttXO7v+UBlSIiypKSEr249N4nly5ZpLJzsjUzbrhnUr/Cc1i2bBlWVFRYDL7+9aA0Cq8xRQgA4BgT5P3sJRdfQpxZJByglL+rEVpEJPPmzyfxyiuPPfvsswuvu+66GYWFhTzTeGVpaalZXFwsLrvsjzPLy8uvIKVenDFzJuvQoYM4t+jcDbdcffOwVl1abfbGwjIV6osXL+781tuvzfzwg/e71u6rlQFN56aSVr04peO/plRgJBPv13MHnQfeUb4I/oYWjTW44JyDAkXBYBCOHHL0/FtvuXW6vXd+VVMDJxY8ePDg1c+/8PyX8xfMP7e6ukYJwWH/pWSYvmtUstfuWvGqyeqXiHDixIls586dWbfccnvpV19/1aO+vi4aDoWDpmnY9JmMYrGYIpKQzCWOtnIjcKBnG4Ugf7WDQ84iGQOllOp1SC+t+6HdfNN1hNo3s2bmr123jhORYZhWPbtDNmPNg8hloIM0jS1cmNVOXWUInAvUdY0lPq+QIePSMNT6deu7rqqu7gkA251a7YqKCvn+Bx/IO++489/vvPNuFhdM6lwXjqFOjJERi5FpGE0qBkTGQBMCAwEdARkqS7iilBKys7Lp+++/M4858qhyABji5By0bt0aAQCWL13ad++evS1jsZghhNAcxa8sBC81u9dm/bOIa5L7PFvPGQGBEIJxztBSxJZBEQgGcMvWLWrVyhV/AADo27cvB4D4wsULR9zzl+KW+/btM2ztJhMhQ+aT44oIhBA8EUJL3CsrbJA6Z4fMyHlGkSEYhiHbtW2L/Q7r25GIsKSkRCsqKqp/5plnnlnww7yT161bH83OzgmaRtx14hriMSVNSQ5/vCNUyReqyPwxycvLw27denxjoxIpX965cycCAKxdu7Z227ZtoEhhLBaF3Jxc6Na1ez4iQr9+/RKoZmKNEvRSCOk76tgeg9i5c5e5Zt2aM19//a0n27dvP6ukpIRn4mnZihruuOPWL7/66ssZ1TVVxyOi5BaDR6NcxEjgsmspqWQwFGC9evVedOXFV1YWFRVReXl5Rt5vUVERAwB5w0033Vk5fVpQ13Uy4qZL/k908H3bvB1nhBBgGIYAgAgAhO115vZG5QAAMYgJAIAABEw72mnam1jan5H25wP79u0LZGdn59xyyy0BQADOGTbWgSigB2jBwoUYCYc/fPyhh8be+qc/zS0uLtZLS0szksn33nuvWVxcLC644II33nrnn70C4eBf2rVp9/PZ51w4qlWXVpsnTZqkFRUVGRkKdY6IsoGo+wtPPPnVG2+83nX79u1GKBTSTLtUyO9BkZv4J5WC+MGiEUmxXwKyWj6yBHsbeBiuHMvdjQUJBtG9tcYZp4/XTxp9ym0vvlKGTkzy1yIjdpkSu/qqqy+ev2D+Ca+89HJrxjSXZw1dOJd8/Ng+kUmpth06zCfO35uogSsqKlhZWZlx7LHHDly7ds2FW7dujefn5wdNw7Bq7U1DERHr1KkjD4fDbj6P43UmmogQKKnAVNIll3HjtS7MbntKDHmPHj2NkSPHRJPmIomIPfb4E+euWLkCGGNcSmsvSEv3U+fOnVk4HLbKGZPoPRm6WK/VE9uhEUWA3bt3w9atW0nXNHSVAChAhrB92zYViWQ9BAAji4uLYdmyZayiokK9/dZbdzzwwANtDCMuQ6EgNwwTkCGYhkkAgN27d8NwOAJOKMGL1qEnbObz8DiH2tpa+OWXXwBAAncNUev+xWIxsWHTxlBSHgEAACxauHDflppqcmKkjHGQ0gTBORzatx/Lz88HKaWHe906H2fchr09xpMdq5dKwqqVq2Dbtm0guHANJ5vilm3ZsmUfAEC3bt0YAMD2rdtHd+/WtdUfhh4DwUDIFUGccRBcABcchOBAgKCkhFWrV8OG9estCFxZnq9SCoLBAA0ceDTLy8uzGRdt1kLOLYIn24MXXIBSinfq1AlatW79iI1OxH755Zde991//0kLFy5U4XBIN+IxD9qioM9hh7H+A44ATXDXOCBIdBFz805s5kNp/wwAVj4UAnAuQAiLIbJT505G584dH0vnWCEi1NTUmEQkbr/zzn5bttQAEKEpJc/Ly4v37NHzCyKCpUuXqlQFnK43i0eAkR08V6QgFArxGTNmqAH9Bzz/j7J/9DcMgw6UQWhPkIYPHy4Qsf72P/3p+bVrfx6yYf0GEY6EudNdJv333I40ZJgG69WjN5429rT72nZtu8bOsD6gN2bHtiQR5R111NE319XWkhCCTNNAn/cgVZO8BtsSypo4ceKre/fsPTRuxElKqY0fP14QKQ0RNbSCh76ANrMlv21GETkZKgCKMWBEjOxAGwcirglNX7NubS7XhE0rmWa5iYABMgWgZs2ela9p2hcvvfTSiVdcccU8T1brga4JSkpKZGlpKSs657x7s4NZ6xYvWzbl2GMLqoqLi9nEiRONJqyNJKK8J5546pOnnnqqZ1XVZhkORzTDNNJ4Lc69Jpv/mADUQbnAvhZ+jbUtTDH2bGHFgEHciJtdunTVDz20d8WoMSN+nDBhgigrK/tNYhOISMXFxRwA5AknnFD8w3c/PL1o0SIKh8NaAi73BAzBy1ed2r7Tg3aCQxOOBFYVexOGnWCEDz/88G1z536rsrOzNNOIAzIGUkrKy81j55133t5AMHDy9j176gAAmJRkJXvFIe7J+orH42DYhchxiCeMgXg8YRfEAbKydOjWo1s0Ly9vQ7IRCwCBnTu2nb5r1y6Hr9xKVolGjfPPPV87duix1yxZvmomUYwbhiGd8wLooHuvXddBt9adxYgUl7LH0qVLP5o7dy6Fw2GUUgKzrhGQISOp9tkWNWwdPhwBgH5atPCSqurNpAc0N1FJKUlZWVl48cWXyK5dO5+/du3aFdFoFIkax230xMQY55zy8/O7f//d929/PmVKKBIOsoT3TqCkBMOI+5J7bPkVuO+++y5ds3YtBoNBjkDAOUI8bqoBAwaxUaNOKGyd225FHOJuH2gddADdYr9LbIw4gK4DxOMgpeScc7mk25J7vv7668Ka6mpD14Sm7D4oQgjIzslGAIDXXnvNBAA4tNeh9y/t3vOdrl06IudB8l6jcz7nelu1asW++OKLaWX/mNQCEIkYIEMG9fG4MXrUaK3w7MK7RUBMllEpeJCbzves+SaOwxjDQCAgR40atcyRZ9ffdNOQhoaGnnX1dWZWdpZwDLV4PCYLBg+Byy+7/IND+xxaCgBC1/X9PMPxRhIXrf2kaRroug4tWrSIdu3atdp5lpNyTxgiyp21tf0i4fDFNTU1SgghAABDodCO0aNPmGTfRzNZAfsaA/gzR708zA68JBER4bMpn/d74dkXT79i4iUf2wrugP58ZWWl2bdvX/3xRx791/Djj79u185dwwzTMBFRpMS2IClcYVl7OGjgoFnnXnjuv+14RCaCEe0sVG3CVVf/Y+XKFdmMMUlEIpF40PRhF+Eby5cvP7uqquqcL7/8CrKzs8CwNrWd+UkpXaV8SsC21JkT32Ys0aCAMX9LRGZlTJJK35MXEUBapRdMKlLfTJ2aI4Q+fdKkSccXFRUtcLK/M1ESNoyuAOAVb3JOpsp3xIgRnIi0v//9ibefe+65vhs2rDcjkbAw7QeE0lB8ktPFw75mC007CAfYF/NL5d/25WJ5W2daUBchIOvXt6+66OKLns7Pz99dXl7Oy8rKfrMeQyUlJdK23P45fXrltWvW/NxPKTIZYyK5K5OfkhUh0WYzwZHu2wO/bmralm1bRsViMRYMBUlJBaCUIqXoqCOPXj/+zMKzjzvumJ9+y8TCDz79FK688sp0f2Jr1q7RwBvjJiDOOWvVutXma2+49ktEXHMQuRlrb73l1tXff/99L7u5DLNyPwwMh8Lw8/KfbwIA6FdejqVFRSYR5Z867lTW0BBFxhBJATDLWVUnjzl510UXXXzlgAH9PjzIy198332lj6xatbJ0zZo1RjAc0myOOdADOrRq1ZonxfoJAFpGo9EztmzdAnk5ucw0TWA2wNChQ0cYOvS4xePHj195MJOZPXv27JqamsKNGzeiHtABlQIkBeFwELp27eoz6bp06dIAAEsyPfZFF10UI7QqOZRSNm8+Y126dDWOH3nCd4cc0i3jY9mEQ2jPObp+7TqFDMlJ9pNSUiSSxU888cQ9191wXaH5H0qsdXJ5Vq5cHNiwYYNGRBIRkHMO7dq1k+ngbrcdofWceZWRN4MUbKHvWOgMdF1XmzdvZh9+9N7fiGjyxIkTOWSI4BYWFpqlpaUwYuSIv6xevfrr3bt3c+BISE60jnwJE4oIGEOoq6tXAw4fwMeMGnPn62+8Dn379qUMz8cKCwvpgw8+OWLRjz+etXfvXghHwsKIG/5A/0Fn3RqolJQAJAFAMG4rUcHsOjgLliOnYWxjxNaIwOxUfKdMwakHdFTj/nozu3lIVj0fk9KUn0/5LCQ0/Zu33iofe+GFRXOaAkfbXqxTC5Gx8p04caKYPXu28eijj9/78ssvnrJ+/Toz27ZOmQ1BEaaiLI5yVHZ9oqkO4sFh3naNaCWreZOEIMG47M26duBo0zShc6fO7Nihxz7Sv3//WekyHX8LL7i8vJwhYu3Hn3181/x58z5c/NMiHggGnShNgokLvPFx8ili7/oxZL6e0wc5zOXLl0eRYdA6LoIhDdm6dRtNSnPycccd89Pw4cODlZWV8eLi4v2FY5qSO+HzfB1Db+qMqQXLli/XvPBeLB4z27Rpo1VVb65AxDWFhYV63759zcx3BigAyJdK6rYyQ2f9pFTQqnUbandoN7d8FxHlrFmzLo7HjV51tXVmdna2ICIwDVO1adOGd+vSbeOAAf0+LCws1CsqKsz9rUnyWL9+vf76669Ho9GGei44SKVISQWIAIZpQCQSgV69eu30Xj8AwJ49e6Jr1q61mMFttAgAgSODw3r1hu7du0fsihAGmUfUdACI79y5M9DQ0GA1W7GfB6UUtsxvCYf2OnQlAMC1115LlZWVYMdgMZM1P7Oo6Mjbbr4pj4iA2UF80zTNli1bilg8/mXPnl3nTJgwQRs1apRaunRpRlUbDpmPGavvsHPXTia4phwUSylF+fn52Lt37yWGYWQyz4MON6Ybq1atim3cuJGcZNKcnFw45JBDAuk+KwAAI5GIVE5KmDedw81o9Gsn+9c8Ho/GFy9d1OPPf/7rpWVlZa/YGzGe6QUUFxdXnnrqqUu++uqrI0JayFJS3mQwt20fgWEYRn5+C61nj55l/3Pp/3w7fPhwkaH3CxUVFeq9996j666/4b0ffvhBC4XCJKVKpLszBpYlaTVSaOrQQyGjIdrA4/G4uXfvXiWl6en3+ututhACgsGg8DemoDQhCPS1a1SW8uKmadJHH72fFwho30ydOvW4E044YX6mcLTHE26KFcjLysqMu/7ylwvefOufd61du1ZmZ2VxqaSV8ehpdduYEeH2tD0oB5il9CFOtnOcmKoCAEY+CJqUVHR4/wGbLvzjhU/0Pqw3LywsVJlcvy2QuO3dZiREiAgZ55NvveXmBUsWLxnMGEPlkogkYcyQ5NanXlWjIZxMQylLliw5tLq6OugQ7jntGgOaBu07tg/biYYKAFRTlOwBZEFaob1j265rd+/ew9DNibC84FatWtNhh/VBAMC+fftCpqiMo+jPPPPMyLYdO7oahqE0XWfgQf569OiJRx5+OAcAmDlzJhIRzJg1K6+6uhrJ6nYqEBEUEWZn58AhPXuus9nkZEVFRcZrYq93lIha3HHH7YUbN/4CmqZxJwYsDclycnKBotHLHfnlZIhXzqw8d9WqlYgMSUmrfCQejxudu3TW9uzd98CAAQMWP/fcc7ysrCzjfIXrr7+ennnmGfW3v/0tvH37dmDcai5i846zlq1bUdfuXW+x963yyob9HXfSpEl84sSJ6rA+fW7ZsWNXSFpCSTAr/kut27ShHj26bUXEBju3RDZh/SQR5T7w4IN3VFVXQyAQ4I4hKqWk/Px8qG+of9IxtODg03uaspctySLxtJqaGkRElEpRm3ZtsW3rNmXpWtoK2xoBRKYQIZEmbkNzDiTmhDCJnFR1AqHpvKamRp8xY8a5M2YsmPzXv968K1MCCMeCyc/Pv6Zbt67fbli/wQwEA0JKfxar/XCQNCVr1arV5pEnjnzlvQ/eY23atMmYM7W0tFS9+uobF5TeW9LR9uSYA20xt1sSAyF4k9iXqqqqZHl5OW/dofXsw/r2rerevWcHBynwZZLbCWxKWcIVkrwx9JQMoN02kXEGAU2Hbdu2wYcffuiW6fgVF6UVysrTwxgR0TQN+f7774Xy8/OmTZ0xY/QJxx//3aRJk7RM47mZDqfW98477zx16ldfvbVi+QoVDoeZUgqZVeRng6QeBiVfGU0yjqwORv26hAOMMV/iTzp95pyXMYTa2tr40KFDA4MLhtzTvXv3msLCQj1ToWDvebOJiglJKTj55DETVq5ateCTjyebLfLzRdwwPb2KIWnulKKC3UxRBDgYKGf69OkcAMxFixbdUbt3X5BIKSUlQ8ZASQVt2rSFwQMHy4lXT6Sbb76Zu9lemUcEsLCwEAoLC+GA6zliBFBJCT782KPt47EoCDd5BgEAWJvWrfGYo47ZCgDUoUOHJlscM+fObblq5UpCxhKJRkqRrmvQtnWb7QUFBbUA4CTTBK6/4fpDq6qrQHDOlZLArXatLDs3h5hgF9vX01QPCwGAtm7d2iUaix9VV1cnQ+Ewl1K6FV5t2rQFDAZ3O19YtmwZEhGWvfzytVXV1cAASUorFChNk1q0aEEtW7bchYhGYWFhkzIA7GtlV06c2Hrnrl0gNMHAk3zbtk1bjEQi9QcrF5YuXUI7dmwDYT+PDqrXvn17POKIQczmlD6YQweqN1d32bdnH2RnZ6FpmkB2tnP7Du3BQGOpJzPkoMCq8vJyZhvhmew1EkJA7b66q3Zs3w7BYBAbGhpUmzZtYGd0pxPKQ2+oVgAAmqZJgjEFHiHvpb1TKiEIvJSQyJCbcVNWb6466R/PPtansrJyBiI6GbwH8krtJGtaNmLEiG82bNh4olJKApBLz+fU80klZTAcgkGDBs697rrrvrPpDzNSHtXV1ZyItLPOPOvOrTU1GAjoCgB8daeWAubAOAcrZp45FGEz5KyfPn36qKy8vPa1u3eTlBLTuLKQfGTTG4T3fsZaQYxEIjR58uSOH3744RtKSodmplHWpIT36485M855Q0ODevXVVyPZ2TlTli1bdkrfvn3nTps2TfwaMvokKzrwzDPPxP72t7+d9cUXX5QvXLjACAZDXCmFDmMR2Q3oE3SP1n5Kbmh/IIh9v2iErluUf0kKisABeNAH3TrerZRK5uXn6T179px/6qljvtq4cZ02adIk44C8r3buAxG1v+qqqx4dO3bs8wsWLJhTUlJywNI8xpiyobefK6dNe/WnhT9dumP7DlNoQljNhhMEGwBJpUZp771tJAM0KQv6nXfeQQCA1atXd2yobwBEVEophmQzWCkFObl5mhCCnnzyyYYmQO1ugpNTM1lQUKCNGzdONua5Ti8pAayspDPPOStuxg0QmuY4AioSCXMtwNeNO33c88XFxWzChAnmxIkTM31Wqby8nO/YtePsjRs3oqZpLumDlNLs1q2nqK3f97AQYosbponDEcDY2bt27JTBYEiQUkDMIhZp16Ytde7cOQQAdQcbK5w7f75au26tuysdBjFNaNDnsMNozJgx3NmrRUVFgIj0p7vuMupq6yz2K0XAOQOlCDp16oQDBw4MAgD07du3KSEAZs+nVSCgj9m6bStoXPBEGVIIDjusjxw4cCDzxKIz9VJNItKuuPKyNvv27gFgVgiNMUaapnHB+Y4uXTrdY0e5Mr6XzvlnzpxJG3/ZQBwZgkemMMZw967d0LZl+7FEtL6JcLx7CYgYdQysTB1LwzDwT3++K9wQbQBd1yEajULLFi2pa9te4UYhaKUUmMiUlnKh4GkenizwLZgwEAqy9b+sk+07dniXiLpkWh8KAGrChAkaIu6568/3vLNu3drjqqqqUNcDXNkp4VbBPae4afBDehyCxcXFlx566KEsU/pDR1F37tz18uUrlh/WEGuIRcLhgONl+zNkMTPqoTRK2L45ywFg+W8NawwbNqw3WcSkVu9YzwOQTH6Q+DnRBYjAMoeEJlh9QwO98PzzeZxp07Zu3Tq0TZs2C5uSXLU/NOOZZ56JvfDCC2d8+NHH782ZM4cCgQBTvr7P3jz7JGYk8nh1rmKGg+KC9islTHI6INGC0K8IIW7EoUePnjR+/Ph/Dxo0aHNx8TSRodXLGGPmI488csXPP6+5YPLkT9lLL5XNXrZs2QG7aRERjBo1SiHivg0bqp6fv2DheVOnfRPUmKZAAnOESqI1ZOPsYIjJiEjTR1VVVdwwDYtUwkZxNCG0777/ziwvf/eSyy6+eM2UKVO+57rOpZRSggSQdv2hnehimiaYpglZWXmBNi1zQ3l5eVkrVq+uOfvsc83HH39iZyCAP9odalKwdIeqlIg6jTl1TLdoLGZ5nECABBAMBqF1q7Z7EXG3XU2RsfdZWFjIioqK5BNPPHFGQ0M9aEKgIrLoLYlUr0N6Y8+evfdIKSEnJ4cDAHwz8xuxccMGDQBMu5IKlCJgnEHv3r3ZiBEjDuq5cVCSzb+sP2L92nXodQZM0zQ7tO8guOD3tm7dusZKZUBVXFxMRMSKzj03YBqG3RLU8t4DwYDONbHnkN6HzB4+fLjwIowHcoKqq6s5IhqrVq0auHvXrh6xhqipZWUJpQhisZjZvV17YcSN2wFglzOXpqAqK3/+eWwsLkfs2rlbRiIR5jgHQghs265t/aBBg9Z7EKRMjQYsLS2lvbW1hdXVNbbNbuFrigj0gM4WLVoELzzz7GNffv7FfQ4MabW9tZ1JT/24TykpReFwGLt27Vr/7LPPP9Onz6HTTj755BmNcXOnCRlS4blFRAQgBAdd07HXIYfg4MEFsjEFnHiAvdyb4ATr/P1UETGJNIMwGAriqtUr2t92y223A8CDmXqoZWVlZmFhIX/g/tJ/zpj2zW011VsOVaaSihS3A/aW5RuK8N69+jzZv3//fVLKjLuWFBUVqXnzVrS6887rLl6/YYOWnZWt3ESgZIsKE2TyTRf4SMXFxaxfv36/WbB/6dKl2K9fP/riiy9az5k7x8UkHA8xLWFJopQ7gXN5kugCuo579+01yyY9H+SMviGiowHg55KSEnawJBNOZvUrr7x+xseTP/rwm2++kQFdR0WK+Yjf3baAmOLtuvvOge1dBp+md6HjnAPY1Htp7SmCFOIPRYqCeoAfN+z4lePHj3/Isd4z9B5kSUlJ+3POKbx46tSp0eHD1ZB//vPdI//4x/MyKv2yaUBF164d5j3xxBNlS5YuvXHHju3EkVtsYKTsO+8ltMCU59H/fnDbcG/tHmFxKdt84zbBA2NMfPDhB5AViTyoB4PAYjFf5MPhCyCVIDfYvXsH7Nq5DRQp4JzDtOnfwFlnnR6bOPHqZ//xj+efQsRNxUSs1LPv7PZ6qrKy8lwwoGc0GjVzcnKEUgqkaUI4HIZevXoLAKuaoimeeEVFhVy4aNGp9xaXtq2vi6tAKMSATAAE0nVN5Oblbj399FNXXH01wNy5cyUAwI/Ll7TZsGEDOVuJAMAwDdm2TVseCAaeBYB9B2nAKov6QBRu27YddD3AkDHgVrkHtWjZknbu3LnYKVkbMWIEGzlypHnaaWdcUVdf3yMej8tgMMjtdVG5eXk8FAx9N2TIkGn22mQ8kbKyMjVz5syLnn766T99MvkTqWmaBYXbsdR27dqBArXamUum17pq1SoEAFixdEXu1i1bEQAkEXEntBgOh6HXIb0iTWHU8yAIVFpaCoqoinMOUkmUSnpY1wBMkDDr21kwc/asEHiyGl1kl6FFS4rgNjJhkAiFhcLhUIf2HUoOP7x/yXPPPffvCRMmXDJ9+vSYldmcqoSdZ33WnDnnFd/z1zylFClTyfz8FiKgB77p1q39L+lyHnxMWMmVkpScGIN+BeywqjDGaM/ePfTDvB/uoAaqwBD+nGGij9M7Nf7E40+/sGz58qf27N7NnEQoRAbRaFQdO7Sg9tyzzn6+4r13oLCwEJPpvxp56BAAZG5u7oBNv/xynG0tc+cW0H4U10Fatb91kJ8BgLr6+usFeTxEj2Hi84LThZnIQ3QBFtQGuq6J7Tt3yFdffz3fkOaj991333lgUZFiU2kWbStbvf7668O/+OKL8k8/mWzqmsYUKUZJpOuJudJ+XVeX3B8BDsoB5nb3GfCHxxEwJUnJWUMjbqgjhx4Jxw8ddt3jjz/qQHKZNBmh0tJSeuSRRy6eP39+DwCIVlVVHTJ9+jenrlq1atFjjz2mMgnH2PWdCAD3f/fd95e8++472VlZWSDJ5ohOQs+8pUl+ylY8KOfX6cM6YMAR9Z9/OsVUUgIy7kJgRATBYBCkUrKhrp4cliKLWcmTya5Uiszg3GoUsHTJYlq6ZHGgdes2t0Yi4fOJ6GhE3JRGTuDylctxT+0e4pwpDxKHoXAY2rZtu2DChAnt0WrSrAAA6urqoL7eCVHWg/sj1AOGIzy+J05nnXXWsZNeeOGfn3/+mSY0HZS06DCVNGXr1m0EIizr3LnzTMd54JwDV3hadVU1arpuZfIwBDNmqhb5LfjPK37+GBEN2+Ns8rPPGINtW7cMqY82gNBEIjYKAIcf3h/HjRuX9eKLL8KIESNg+vTpDBFh5crlA2uqawJKKQMAOAIAZ4xHGxpg3fr1w4rOPXeJsFqHgiklKCnBNCWY0gBlk0yQTTRhywWMx+P057v/3H/hjz9Cbe0+0jSBFiGG9Qz26dt332ljTzPvv/9+t4NPhmgKISIsWv6TXrOl2ve8xQ2DWrVqhR06dvqHrXwRDqIG5bSxY6f/+1/lcu7cOaSRFG6TGtsqDIXCPvnoPUmCcjaxj70U8UopWr9+rVq+fBlt3rz5HKlU62uuvnpEY4jLrl27GBGpt99+u2jH9h26lNJUUqqu3bpBzDAmI2JtujJQkV50Jz/IqZmY3hIOUMA5cnPlqpV5N//p5j8R0Q1FRUUZdSaqqKiQiAg33XL9C1O+/OzOL76Y0iGkBwkAMRqPxTp16hI49LA+ryhNrR0zZkygoqIiluH9UUQUPnHUiRXr16+XkawwM00JmETE7whlh7ZQ/f7Jck1JXoF9sV3RdJ4u+nh4PUo3BaL2860SAWRlZfH169fFF8xfcMakSZP6X3XVVfOa0ljDGfn5+ay0tNS45JLLO3733fe6YRhRXQ8EpWnYcV7lh/ih8fhR6u8PzovjwK164pSUF/DFfsESXmCYptGqZUttSMGQT844+4xpRUVFmEmTCQ8JS4fx488q3rBhA+Xm5gRXrVph9u51SPHmzZufLSsr25Ghh0QlJSWstLR0+3PP/eOvSxYvfnrpsqVGIBjQlCcpMYE8eWF9P2+6S7fZhOHEUi+5YsKff1q46Mx//etd0DRQ3Kk5txoqIOMMkSEiQ7fFHXnoushN0iRQSiERoZWZihAMBIELTtu2bY39+98VHYLB0OVEdJ/NDAYAAF9//bXinNMP3/2QU1VVhZxbDE9EAIxz3FJTAw8//PCFoVDoj84+V9IE06m5Vwq8jS0IrDaIRAQLFy6EPXv2gtA0ElyhJbQ4SEmQl5cXKygomPzOO+/AqFGjVFlZGZmmKR566OHz9uzeC7oeQCVNd4+2atUKCgoKst98900YMWJEkzxOZ8TjcTzznHO4kgo0TdjMVUjhSIiFw+HNAwcOXAoA6HTNISJYtmzZ7r17dvuQI+SW8lj000/hZUuX9XMeYqs7lPTxN/gpS+17RgCGEQfGmOKcM6UIdI1BfUN9rF/ffoGunbu+d/TQo6dcf/31gZEjR2Ykez3x3/y/PfDAn1avWg2aTZnJOQdpmtSmTVvavn3ra+kSkzJBNGx5tXfkiBPKqquqrv7q669MBGRCE3aNMYLDOeBcsFcuKrv7ESICMSfshYgIaLdDxUAgyIOhEP0wf57Rrm27wfPnz+9TUFCworFnGhGp9N5767dv3wFECuJxA9p3aAf9+vRhAIAdOnTAdF6WbRFYNGXgktZTmpSPJO+BCNAO1muaEFu3bqFly5ddPmXK9DaFhYUZS9FzzjmHa5pmHH30Mfd07NiJ4vG4GQwFVUAP8G7dulZdeOHFry9dupSOPvrojGO/RIQ333zL3YsXL84TmgDDMDEhHMjXsk65rczM/7puSDVra+otgnPmI1ZP1TCJjG7vizNh/WzXJgvBYc+e3bEjBhyh/+GYP7zbr1+/NbZl1mQLdNKkSWZxcbEYO/bkyuOHHz+9ZYsWwWhDnWHNkXxr6+244vzswEXJitGpBlcHaQuRBxZ1FBKi31CxqRCJc8779j18+/mF59+JiLKwsDCjeJRNwgKPPvr34u+++y6oaZoyTRN0XWdz5s6FDz/8+MGmGDS2182uuWbiO4MGDVwQCgY10zBlYv3IR8oCPnrKxPOaQBkyT3B3Sr07tGq1/LLLLr3xrMKz4rquMyklk0qxuGEw0zRQSpMREXNa3hAQs4ksmCklM6XBDMNgcSPODMNA0zRNxrkrU5RSGMmKBGpqatT27VtLAEBzBBkRsYqKCmmaZrdQKDRh06ZNxIXQTNNuGacUmIaEmppqtn7dWti4YQOsX78ONmzcCJs2bYKqqiqoqqqC6upqqK6uhpqaGqip3gpbt1qvPXv2kBCcEAgVSeCCg2EaZjgcEieeOCp62223/d0JCTgG/M9rVktSKtHYwKZu6XNYHxg+YrgEsPq6Nm1vEgMAWLBgwWlbNlfnK2kCWK2UwLBqY/nOXTu/6dq167yCggJhz8ckouC2bTv679mzB4LBILrPODLgjIOua8QQFDBQiKAYgmKIilnVdgqs6ntFRDblg1JKWXEGTdOIc84456DrOtQ3NMRys3MDI4aP2HnciOOeAAB8+umnD6ZiImvnzh09G+rriQuBXqehbZu2eFiPHqFf45yUlJTAmFNOKrlywpXPnl14lujSrTPTAzrThGBCCKbpGtN1nQX0AAsEA0zXdabrGtM0jQnBmRCccc4ZZ9a7lBINUyqXi96SU4gEuGv3ruw1a9bcZp87mTQKq6qqJBG12bhpU59t27aCUoRKKda6VWvo3bt3fWOyQCRnriSgzsZzkrwdWKzPKpBxCaFwmL75Zqo6tNdhbz7z3NPDwGlBcYBRXl6uEJGXlha/Omv2jD/W1dcONwwj3qpVS/3ss875/MQTj/sp09pVW5kYE6+7bshPPy66e+eOnRQKh5iUZoqQ9l6Lkpb1fFDkD7/j4Jwrb8y60dpZdAyppE46NprhdKCpq6sze/c+NDD2lFP/9Zd7/nKBI3wPRgHb35WIuJmIxpxXt2/Oxx9/OkhKUzLGuDduiW5Gn5fRKcHm5PPi3Xhx0zWwBJlmjRKK3kUFGANFUuXnt6Bhw4Z9eszxxyzLdI85XWmiRH1OP/mU07du3aKCwSBKKYFzhvv27aUFC+df8t3MmU8efdxxSzPxghFRTZo0SUPE7e++/e7b8+bN67NixUpN00XSXk1IIB9S5dC1uh6w1uR7CQB48sknP71mzZp/DRk06PmPP/609+rVq5Wu6y0Rma6UjEopDbQUgnTIqRjjGiJwm82OKWWQrgd0RNFy06ZfIBQK+Yj1GWNswYIFu72kC05m8JIlS3Jr6/e1VVJJpZQdj0y0qNM0zVI8/nQ+l7zFaQLh5y1IlLMzxkAIAfX19UZ2VrZ2+umn1Z5yyqjT+vXrq1VVVUknnLRo0aKBPy1aHLYhdgQAMKRptGzZUttcvfmtQUMGTSkoKNBGjhzZJMVUVlbGiYjefPvt/9m9d7cmlTSJlAAAkKYJ+Xkt6Mgjj8LD+x/OOnToAPn5+byoqEjecMMNBQR0+rZt22RuXq6QUnpyABAQGSqSmMi/JFeOgy8v00cw7u1SRYZhmADA+vfrFxg9evTWPwwdOmr48OGL7S5gTX4YZ82apS1fsYIcyNc2wEnTBHbp3Ll20NHHH3Rpkyf5dSsAXL9oxaLnKr+u/Pu8H+Z13rt3rzJNkzn32tovzAZrlYvOOQ0sQClERGWYRtdlS5fm1NRsIU3XnP6eAAC0Y+dOWr92vWrMGC8tLTXGjx9/Eik1uL6uzhC6xrKzs0Q8Fp/dtn3b1wGApyv7dBUwcyHKZJjQD2h5la+XOUspBaAAiRR8+vln/V955Y0TLrvsoqmZCDWbIxoRUd59991PrFmzfmDV5k1ZJ48+uuamm2+4eveencwpAD8QNGE3Qw5fe+11ty1YOB+54NI0TJHSKSWN9pJSghFrOunRwcRPM7Xyvvvpu1orU9MSLGlrZj2XkcjotmEXlugiFW2Imt26dRcnnjD6vYceefC8Bx9+AH/t3J2WbYgYqyc689Lzz698//33u5qm6TSVSKp7Rl/2tpNUlLAxyIY9D5IL2k44A9sw9FPzJhKVOGcQq4+x44cdj3974L4rHnjwfsxkj9lhE9A0jUrvuef81WtWtWMMDcZQs9qdcgQwzVUrV/LX3n77SSI6Y8SIEfFMOoZNnDjRKCws5OddcN7jN95y402r1/zckTGuAIA5PZPThYi8reaQOT1fD27piouLWc+ePbcAwNme/d0RAHIAYAcA1AJAQyAQIACAWCyGAJAFAAEACNkyhQAg68477yp57dWXz967Z68SAZ053AKMM8jJyWHerjDOmPL11/kLF/xoJe/b3q+jfE1TKiklOT2Tnb3uJdUnpZIIfbzJaogAitXW1kKPHj21M8efNe/kMaNvHj169CzbcFfTpk0TpaWlqqam5uy6ffsCUppEJNCSDwoi4TDk5+fvRcRYYWGhbmd0N/mZueHmm+M7d+4EIADTtPilDWlCfl4L7NWzd+45hWepefPm8bVr1wIAwE9Ll4rt27a5GQ2uXHabjYDdTc+rWClBpE8EnPEEt78n7wURIBgMYufOnbX+/Q+HIYOP/Pv1N97yj2AQV8+bN08bMmRIk4wMm3mKtmzZMmHj+o2IjLlkPrFYzOzYsaNmSOPp7t07/mzRCd8rD1b22PILBhw2YAUAjP01AveHH3446qmnnnzzww8/6iFNiYjIGLNyZ1rk5mOHTh1CAADp9i0AwPqN60XV5ioHNqZIVhZ06dGltnv37lE7t0DuxwNORJFSQOdGYmiu4k28I2PM3LlzR+4777w94bPPPpv99NNPQyaJKHZWI3vggQc+OuOss1YFdO3IgYML7gEAc9myZRnVcRERFhYWwieffNJx0aJF5+7Zs5vC4bAwDCOpb2r6+CP9CiVkZ/gFfsVh/NBzTQ1r166deurZp8bf/ae7ASQDROXLGvZeU6Je1KYsJE+nH6vMxmjfrr024vgR7z73/DMXTK+cqhcWFpq/tsWeE8cvLy/nYcQNq9etvpRIfVD+r/IcXdfdlF1vvJo83cqtraVcXesYDBYV5a+dmj+10OtJxWMxs+9hfUT//v3uBosogmXStrG4uJjde++9UinVuvDcwuvWr1urcnJzNNOQFpEKIAhdFzt27DBXrfr5+H+99a8hlZWVM0pKSjLqzVxRUaGICD+cPPmauXPmfvzdnO8oGAwCoqffKzCwOssl9UyFX5+E73gWJSUlWFpa6ty7zQCwOV2Q3jYq9tkv31i8eMHf165Zefa/3/tABsMh5pQWakzAgMOPyE5OaGOMQVDoZ2/c8Asyu2bUUcCGaVBWJMKczjuM2w3bPV2sLG+G0i4DQwZCaKAH9LqTR5+Eh/TuXXrrrTe/hIg7nfInADd7F1euXDGwdt8+YIxJpZQgIpCmCS1atIR+ffpFAJpWb+vsnYkTJ5pE1OO8C84fsmPHDmCMMStWiyQ4EwRyR4+eve+yk+NMp7/sgvnz263fsM6tq3biuoGADscNGxbr1fswFY1FrXx5K2ZvEd8QgSY0WLF8OZ81a5bgnDHyIIDRaFQNHjyYnXfuuYtXrFxx64UXXhw/4YTjK2+/81bHsTgosh4iwhcmTTpt247toGkaOfkAUkpqmd+SssJZVVKakJ+fz2wK34OWvc75SkpKcNmyZU1/CCoAFh6yUBx55JHfX3L5JcsDgUCv2tpak3PO7GY5IhgMxvr36f8JAEDr1q19gskxwhb/tNisqbESzpSU0DK/JfQ+pLfmTXRsVAG70LPHgkqXMIMe70olmGTs/twIAU3Tdu/eFd+8aeP4WdNnDZoyZcrc4cOHiwzLBqi8vJx/8MEH1500+uQP7777zg89XMQH/LJT63fppVe8NefbOdLudoJJUEujChjtWHhTNllJSQmePP7k9tdff/2/a2trDzdMg6QpuZIKTNPwxe8c3ewkADhxHKddWKLHqmX9c85h167dIcvz9aSlJzStp68mJJWLJRIPDMNQuTm52qgTR8186ZWXLraTGMzfMnPbKafp1b3XtPnz519uGua/3n//fYxEIug0ZwdMRlKYTZCRuA7mRSnoV+jd5MQuv8eoGOM09Nhjqy75n0s+QkSzvLycZZJd7yRnPfHEE9d8N/f7/FAkrJQdJ3QAYCKEYDCIS5ct0afPqLyAiL5tApc2AACMP+20T+fO/vbbxT8tHmoYhkS0NqYNN/pKjryZ7vgbKOFkmkEPWQN51tUtOnbm7HDudujQgVdVVck5c+a22LZthws9k1WnSTk5Wdgyv8W3tlHtih4pJf7tkYcL99XuA841BKtHLcTjcTjqyKPwzDPOXILItprKQERGXCRK1ZhDLWrvH0n+69F1gW1atd6UlZN162mnnVaHiA233XYLJCN0b7/9NgEAzZo1W9XV1VlZ3InsbszLz5ODCgatta+zSTvULrMyFi1adLwy1aGmYcSDoZCupAQABZxxbNmyRf3gwf2Xee8DEWmPPfb4n1esWAmapnFpGMA4h2g0avTt21cbOGjwOSUlJd9s375dtGrVykzJSwSQL7/88lkN0fo358yZa2ZlZQkLbbZEiBE3oH27jt/dfsftX7388sswYcIEbdKkSfLXGOeISNffcAPW19clGjDYo3fv3njsscdm7U8x/do928RcFq1iYkVszpw5lz73wvOn79ixwwiFQhopApNMEFwgEVQPLBj4LgBgMnlRWVmZQUTagw89eEZNTQ1wLrgixXNycmTvnr2ft/OSZDqiEZEuMOory7G50dx0DySfQCMiq+GzffmmISEYDIpVq1exOT/MvY2Izi0qKqJMF7GoqEh+9NHXG8JhuggRt2Xa/N2GkORDDz166jPPPHUIIYGUEp2kH7/yRZvY3q4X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";



const DARK_LOGO = "data:image/png;base64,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";  
const FOOT_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAggAAAF3CAYAAADAYLPqAAD3sklEQVR42uz9e9xlWVUdDI+x9jlPVfWdS9Nd3Q2KkjeJYvwiRtRcRJM3N43va/KCX/Ll+unrF2L8vN+4dTcICCJEiERUNBrRpDuaRI0aifESo3JRJCoYRYGmrjTQNH2pquecvcb7x15rzrn2OdV01/WpqjX5NVX1POeyzz57rzXnmGOOQfToUUIA698J6EK+39m+7/y1Hu3rnMtj6NGjR4/LKRb9FJzXDTCdwdP4SwCf1bzMFLOfN787i+Bpjv3RvIfCa+gM39OedzdATf/WOTj3/DgHoEdKBgSwJwpXzD2a6jVX7rG99L0T5/6eP58HO/arqkePHnttoeeZbhACBgGLtwPLu4DhbF+zx+V9zfTocaVEv0HOU9yLJ1w7YPjEJZgBDTHzJ5aJyIslVCoXChDX4P4lxn1A2gdwB9CQoWEAME7FbgLSUL636b+khDwQEMvjEstjDb5IYM4apucqTc9NSMjISAkA81RG5QQoAwPAJdLIae/Ma+QhI2mhrOsTcSAD+xO4k6BFBgZJi0QMABfTezBnaASoBAgQ81SuCcwEWCo3DgBSdiyCCVB5FBPI6XEaslA/U86ABDGBQyaWqaIY4ghAmRLBDE3HgPJLIlHMiQAJLgAsMrBIYJpQA+0CA7P43H2457c0nc/cr+jLLzkgoF3c+kwk/ZUMnEgZTMg5JwrZKuE03b+J/lTllKDpokgJWXZflQtFCcwZebr2E5AylKfrcPovTX+mTOUklhtmqI/PubyM3bOMyJoyICAjITFDQwKIhHqlOsqQQGSUex6q90451LpIEHnaCzJEv2cdIczQIiUukDFoOh8J4CIj74BgElcZfN9+fPL3Er+87ldYTxB6PEJVchi3PP6JSb+4EP5EhrI0VaYFtyaERJCgBDFPdy8XCUpD3f8r4G7fllpQPwLkrF9l3gT+42MZvnaFK0CP4gpRfR9tXjpSexzawgqw5ym8RPmLQpdi3rDYOAZ4gyDWgc1h0ZdSzo8fm+exOXZil/lXd/KhLwAw9gThsrxHCdx41Zo7b18o/Unbf5t7RKdvQNk1g9PfRAqPtctf7b2o8DxuuS9xmmuf2+7fLcdV78P6K9aruaZI2rxF6z+SpvtS8vWoacrVn01/31V+8T4cvl3A0FsNPUHocfoFaCAwPpRufu5VGl6/i7xLcFESA9itS4Gi5wKl9Nf0F0kCS92r8kSW6pqcHseYPEx/SIgN9K07PKbnqs0boLDPsywvsjVAcRWzhWk6eF+nSiE/gQG+4jTrZNidJZQj8WOeEQB8XZIdJkGApJrXJ1J9iekElc+kul5yI0lgKRLhn4HkOCDt28X4Ffvy4e/rC97leX+eTLc+b1/mS3eRT5IYNN9QIcuHaz7KkA+T3NijGZbWev3VS89/qXIhJ2SJtBusVACkJzJ2f4TX8TuhHEf8cGExiQn3xpKvjfw+zT6PQXrlBsoQOS1HflsTeUAa1tD7PqrVZ9yEex/s/J2eIPT4OOdVAI7g4IEnEL+xAJ+epbXAxC0FNcsdles+VhICW6uaqiEuOGULLxs0y6JU90aBYS8UU+FMKhYzdTOPACrCpu8PtEVxvlq2m34LDrSpA8vKIdutZQugv6f/f11k4/GVFaqcFNbFtFQ5KbGAr/U8KRRcnra0eUW4DaYDzEkYRL130MOfAdz3sRle0+PSTQ4SAD2MJx/cYX4HgSfm6aahVcrla1a5Bg2MskSTW6r8WUnfIGTtjVHfzjf0LWiC3erleqW2vMYMWFCbALDcU0IBKuMBh2Sd5cpWSU6oLTBeWB8YzwcxLpCWDyl/+TU4+saeTF9ekfopOF/rENKtOPrwSnxpsgJWRP0fQCayLg+5rhl18VEp4gmy/h0lK6ibbIHPbTMu5YQ0PZMUIXEqhMr6h5pMqNm049Jk65rYwPk1cZleQNOKJEV0AxX1iBdYafiHxcyxBZIBIaGvkQKyJSLlaEtyYKgu2a6phCcUAUwmgKxaVc0QUjpyIgHKU2t4TY0D0ietedXXlm+k3yuXSfJOQDvIX7sQnjRKI6b7JFwP5dplgt9r5Xqz5IBb6isDuCYwoCJyXm0bYtZk6SoXu+bJwUQOsAoirC4tYkeGu7J8DnpGGxINzrNj1fuq3JcRtmMsdzxRV73niXGhtDwF/I+34egPleSrt+M6gtDjUWQItoLs8uB/3RE/f0WtAAxzmNvWnBYZJJp2/ryXWfdltSuf2B5BqPYpryjic2vPoimAFFuxarkFwPZ+qbVJpr+IJCVrJKAuZSFRiCtixS6tddKgGmpaw34MpQVCzs5/+w4VYYiQcbPmWlXHupgrTVXXQ6P0mftw+D0IHdwely56cAq3/IkEvJXANQ0Iv8E9iGhCRc9CNtr03rhlNXUUkBXWK/dhDpeRo2ChLUcjDZQkHO0hhnalNld1WYOQMurShEaWu3F+vyigJarLCz2BCXCh3cIEkpIeQn7WdTj6Pzp60BGEHo8+86p7UM5K3zYSo4S0Uaa0hYH/nWh4xIqZf8MCYFt1ND0MtpBnA4V6CkNwO+8wbLSbBCyVTujUJvDFTzVRYF3YVEuTSHKSLYO1v1D7BpwyGYV2rsOpjJBJXcLs1SsSoFAdzVATa3HM/5unFmAG8gLpukTc0dsLlw96kIgXLonrBYxq7qbNa6HeJE76IQv3pbmRaRebmgq95pw5/EwUyFReanZw5ZUlbhw4eZoSj2xu+9qaq6iAyvE3Lwa/n2i/9zs+e2YeORF2SjKRF0rDinjTdTj6P+7qyUFHEHqcWdVCIJ/iLf9+R/g7K2gFcjDGnJqtEAEXZNv7ZNjcIguaImproe3VWzXg1b4hiFMtJc0PVgE1sIKJcxqWaO0HO1iED6La1TASZj2klDgdphSSmlgKlYVN8wVNm4gF5hTM+b8q7pIVGKBowQn65w2JlVdsyonEOPCv7KwP/XIfe7xk78OBwHgCB//agulnNDWTUoTra4tPoYKeUfrYIHq+0Wq+qJ4usVZznfm9ZgC+gXxboDyF0r3ydMXSznBwMA5fcKvMEqGGHRR5TV6RqCB+kThc0DyV7uhHH1D+jMfh2D0dXesIQo+ziF3xxSP1EIkUKEENuc8hxFnKwAD9CdbHLPwBw80LtdFaAuVlpt6k8yDiBhphhlq7tMmFPUc0xkBdMWTJCktCYOWIkSYYUobZdi9ykzG+lf+8mRyw0DnU8Mbjf4WwqbrMOSEr0jlQT04p0cSAWFDI0zssNI4vE7DsV/IlmRwQgI7jxmtIvHLQtO7Z9WlIPq2DoLbibggH07/SVrlRbiauzcVGY/9M8L/C2BAZYT754VWorVyjZCALm/aoT+y0Dc4tNaBPHdVbhY5mxN8EDkWb6+SFUloJr308jr0fPWnuCUKPM4ZosoB0LQ7/zzX07xbgMIn3yGBAY8ihzDhugfsZMEsyhQ265Auye99TACPsqyH2gSpyCdpY3UgnRMqw1cAGjCNfEdqcEbIQqxN5dVLbEZWZGbBV/x3ZLq0z+BQgNrsiXrepJkpknPUO8xyoqdBGUhJTrdpmXSGvdpQ+dzfd+o/r99mv7EtrnSOQH5eWX7FP6c9MXKDCQIxtOAZ0KXQJ5kCbJ7+0saMUYPiwX09AgwIUV1sCJZ82arLq6HEk6pZ53jrVFJJ7hMGLusvD73u/5+b3JcPaEFuM4SGCFyGJ4fXLgNAALnaZ/2gX6XWdmNgThB7nqIrZFb5zDT1EYphaAyHJ5wZG2TxZCOWOcvNL2mrFWr3X6YWmpImLDLeKLNWNOnCk1JZatZ/Z6srEPmbUPwjzWzUpKBW7GrTD66v41ClhaLVcsrInVDZIwQ081RnZ8qQorJDe4ihJS1gcVXTqnBIBjlSmdOdDePytZf3v984lELeXDexjOPjEJH51JnJqa+Wwwc578/Ham00ZVL5L2Uw1UXIZJwqal6SRDf1GbTr/M90i4xawYg3TJStP0iVh/h4++uTEx2YdikoLiveDH27CfDqIzRMTEkfl592AQx9B1zzoCUKPs0cRAPA6HHtXBn5kmORTs4scOJlODeUYTWXL0FVX0/7cQrabkRUjcc8qe8bq31sU3MKIYiiLIhvSUoKwSUvGUrRKK+y+G8dYZ7Stqmo+ePu5OINA7VDllZIJy0QMucAGavVqAvrr58eW7vpUMGVgvUQ6OHDft/YF8dKJO8oGth/Dcwelp2RgXQrjzV1Ts0FFkm0F3U7yaNZjqPA+pTY/iJon9palHVCQANLvwagFojCPU+kJ0z3ajhPr41muRZmzMv3ccHswu+1sGsmnLEXkpdJiF/q5q3D8rsLH6cTEy3vv6nGBEIQEQPfjSU+9hsPbJN5Q/AJozOaJcMS62W6IJKG2EJxABLj+wabgiROc6iC/9zyxVc64Qvw0oSVZlVQXIrYkyVKIlMbunPoUOVazN2VYjtvxMs0kkaPYA5oWhLUryCb3cM5DHBObzqzi6FYrjTd9B5ip19HfPIkn11g/cz+O/17uvdc9j9oBwMO49dYl8ZsJeCKALCYnEDh65NtlVUCfLZIbCuYzpeIoXuRCXk6erSJh0bKUzQgxS6/BiYetVHrBLWj4QEMipv9g0guxFmaEDGjTRc5lqKgkZzxf2VgkyGIcw1OntPu51+Ded3bCbkcQepxbFCHdgA/+8Yj0ugXTZAkzn9gPq1Ce666HiYcWm0SzmNTitzKyo+SwgrxyWFUCu396TrbqvaIDoV4xo+Sir1CTm5ga1KxhQ7i1TSGkGZOAW8ZAU5gpiNVXDjLQmm8NUy0mU4akYl5TEQLHCsoTgp+Ot1VQ0grlBFxNDt+qnmBfEusbAe1Q37AEn5SnscYUegOYYUgB0dqSGMykwqVWhbNyGeNorZxM7K278lpJmxwIwZODOmHDwBgm2QwqlcJAnCmhl75b6OpNw5WNjkkRBlMtHxj4N9qgFecBw7AGX1eSg6EnBx1B6HEeKhrgtsetE96Rsm4bkbNQOE5eTbApVaJSIGhVh1Ug8CpDGyIoCloKmh3MTEpB0ZXBC5dGStkwepc4toM1j6m5vmGpylV15KeKxcGBUrknWQXv+zw3BJPs1Gguh8sWvyhJSpR3tnV0SoKc+qCAZtC5o5wZ0oBSEsZReNYOjvx6r6L2LmJHID+A256+n/gNSPvzxBMAI42HZp/mmmBheZy++dzqczXgfhidra+tDRkw5yD4OFGB+dXYP6SqKhqN0QKqFkXTJol1tg0/Xw+IioaxPc74sRvJMsttomiYICgncchM739YeMb1OPRROM+3R0cQepyjbGxaA3DoI4JenRISE0VulMCbEwHRuLAuQgpM/eA64Bw+2Z+mzb6BCATZ17pKpqDuFtTgfBX1XqxX/FOBPlG+KS9HaEoJqnBrSQ5qYsBAlJqjFGrOhUK9xa2THgFoMRrlNO4Yq0AW4+ewelJRxqHAvfBRLz+unMSdRL5ceMZyK0zSY8/EPuoFC+LqnJTDlYbJSzVswFmNqun0X27umxbFml15xCyFiOiDb9w0ZItQdV7dEEurEwO5EUpzGXMzeFMd0GnJjWhICWGUcovgEmsu4URiJidfltMzIHEt3tGJiT1B6HF+IwtIy7z+/lH5dxfCgkBma5Kopj9YN/bUSrLachfZywlOYAp0apk4iiORkx5c2Bi3WMcmpECa8iSFjeGMQMZpMIU63U2T4qgl6VZRpsloYwubY2fRFy/qR9h5U5TCU9TAsySKEpTDrLut6lTBLiZrPaMc0ObBVNXpxGENrQbx81Y4+uWFpNXvoz2IHjyMm/9SIv72GnlNYDDZZM0aRMHXQzkARtgyumg3QWwzeH6Qs4l6mEZznJRRuIKjvonYko1jUgxEoTQYcdGpBTOl0XLvkJ4Q+9WeLH1mkxzU7YBNkkJq3FFa7FK/8hZ84E0dMesJQo/zjyKQOP7QqPQKRACbM261FeMRTlDDsK8a71tEEX2TDbOUPqugZrFq56zr6qM2Xzid9ns91iBijMB38A8+m0gglMoEePgAYlsKxX1/hjDMqiY0gxmWW3Gj0msEqu0Ua84ILZmHOWO7IHTKVE7E7Q/jlieXpK+jCHsrSeCC6fmDuAx+YvBRQW31JAAjz4eB3Bf8SiYYMFyIuanQS1LQXnZsrrh2kqbqhUcjpOrpTpdZZ5yelNr2G9ggj40IW0UUNrUQrAHYmDuF9ENgGqFxV7jj84H13Vt113v0BKHHOUcRdnD9XSPw1qWwKNKvroE+AwF90551QKV2UinLmdj0ypfIZSP0KQXTNVDyEUOFCkvBpMaofK6/aG0OcGPbdTSCojvWmHJTM3UptA50dYSxgXdpVrR1MY0ropSRlZFNltrHO6sgle//oQZrFtOKGihIINhzwlJMjtA4YLhpQd6x3cmix0VKDAYC+dRw699ZIv3vK0MPHCWATftM2Pw8SYg9e2l2F7KxZrTfxTYeg2YC2VqOIyTS0RCqjjczGqzNy4qqDxLHLQ09UKNZwplxi8MJkaSoLe9Vr3BC0rhEGlbk3dfi8C8KGJ7TxxqvtIK2x0VcyMaTuPULl9RPCRoFJLUjCTPG4CN/faFMKiKIrVZQ5Gb7mJRLJ2pTBrEkGdj4PZuFkWGYsGEUlsWmjjRw7p5rkwwMo2DBhBlRdinOTbpKnOpIl1qUoCY8uVkDK6MrBaxiklSGjWnKxylZUZY4RlknyVJpS5xSftZVk5tdh18vMmoAgPfjthuuZn5LAj95hMZJNbHQY8WZeuDMGwEhg7VLcXOmgTZUqJm7YhyQjciWX4AKhGSZG2k0So0TTTOobN78l0TP2OtYJbfd89tcKo2PIakd41QZa0wPPqz8WdfhyB+i+y10BKHHBcvMRgFpHw7/zCj8/IC0EDhu3fxnQwlxyYldUhdUY3Atjl5LyTsWoDnKSSoKhWgIi2QjxYI5WSG2HqQJKPB2R6vmVoe+siZ/g8oLcxnm2boVOAsGezKwq6XAxfAKqQrBlIPZwEJZpiymUc5cer809ThVK8oGFiBynr0GwKyshLQYyJfcVarU3mq4uOsZgXyA+poFhqetgTVkjDvXAt2qLqgwQost9omaXfvFSpnN9AuEbK4l0TdE5dpvbyEZeTdeON5r876WarvBFUknUKwZZSayAlNBrTRzHOp1l0qYXoo7TkyTC9NYo157PY78AXry2xGEHhcHRdjFLZ+biF/KUCqEODbYn9pKZM43iCzqMpstAxKqVnAZ/54U22pVH0YVeTrUIOAEAeJs9AfC3DYb8LX1nyY09VHAxjkhah9w6ubP6IkhUwjiUIwtiwBrlAW5mV1rxiE1O21BYIo+LlpyDbZqePY4O3fjEsPiBNZ//yocfZO67e3FupdMiOwqLn+TwHWNV2qps6frJzXXZyvttUXnPGqU+NivmrHZIinmY4ztaII4bxp4m6FeY820wcxxcYvTqafSrffCbIJxJpKi8MnND6K+tUmZ5UEaRvJ/fUwHnvkEvOdB9LHGjiD0uDgowg6O/FqG/sMSaRCZm0pF8+Uqai/P5V+9ug5zT7Kf2chea3lMtoZ1wqZNbB0NbJIDe5G5ZdL8XxFyddtqRvKWgrFD/BwmwRzZV4p1XJCeDVlCmQNjQCiqe16EhTNAKVNUoH5WgxxuWkCbgn6x4SGZKS2YXvJRXP84zEfpe1yw24mA9nPnm5ZINwgYvVsfRYpdzdAUDahtEJ1dO4w/iHbhEbmPpMctxMcUkwy1/mzc6ujqomVqLJ/Dg+Y28XNoZE7QDWeKiQ5iSH61s/KUEleJz3si3vMx9LHGniD0uLixK758JE5Sk/oboUb0bGNxCNs56SIqJpwe6ppa0SQjGLKVP8A03iW4AJMewXI5UrPYVmKK7EPFkcVAIzcDxeqPIIbXJtqpDs2mNGaJxWw+PRC26X+XDXPMxkk3d3JhVgXSpjU33ain0YdReVwiPXV/uvqrqmJmv6IvLHowJdu3fdoC+Adr5MwiDWiTKUEYLNqV19FGKW/IJufaElNG+63LtL0VRmWYUrNzKxqCRW+RZEdRLn3KW2rtc2PW2mz4xVRNZLRtbU2k7HVySMA58y7LTr+UmDPygsNiDfzkVeOh/9j9FnqC0OPioghZwHANjvz2WnjTAmlQGZtj1IDdmHWm4eoVGEwUUhgo4ExWUKH6YTA2hru3CWVSulmAqyaTAutA9pOQDqjRXHIZ56kOy5p7KghiDuIvc1mk8GmbcUmWOTKaHaQviDk8vjRLGtMm542jCihVVCSMjrblXmi2SPYqxvwguEbOi8yvOYEbn4ZuCX1RYkXcPgBXYULmOGsBNB4bMqkC778z4Pm2MRObUw713hNJVkNmYqbqhWqqGsXLqlAZ7SZm9AnDnOXTDAlFMTPaqEEpENxoTa3V6sSwIRAtWN3BNHl/jlRiSiNwf9bwzR016NEXsT1SBE277fqlK+SPEhjo4Hjj186okDbHKkVHQBlGATn3ko6O0T49YBU7XFwpOkmDdA8ZtqqH03bNpuqvKomRbxBHFh3ADSNX3kGZoFer3myRLA7PnEhf3pRl1dEV1BhStM0TuH59XUxlA2+KLnrtoBhdKSLaWhc/BxHjwPQ4cuelV9jY40X9nHWs8YHh4P8+AF+ymqaBhnrtOPNAzUitJ9btfE5MobcBaPW+4/y2qvfN7F5jFCwiGxTOpJnNAo2hfdaeXDW26+HyDlJIhZ8kNp3IbYNQmn2WaseuvCDTmnzNfrz/97vfQo+eIOwRFAFAOoDj7x2B712QSSygf3F2Y90HrSrP01qRQpWPZsdutYfizHUtgKOxQVCGq4/x6ru1aJ7b3CMkFgpQflVINCGYsDhGRRc2njWBtyDMphii3lvcotvpiVTJFk1XQ42ehCoYO51c2TlVNiV9RoU9LzbDdETEcjGslNcL8P86MRz8q4VfMlz2ma3/yYvw3oWC+ik7OzndQSgByLbfRQHt0mJzrD6SAeKHkZmbbSe0NtfPhnhYRmsstiWFCGhXTbUZNEcTZvYqW+p4urU0A8fHUwXO/VjIaBhPOIRRALKEnMBhlN53MufXFQSsJwc9Qeixl1CEUbuvWSkfS5qyd24tJ+az0hMJanJVLKZIMs1G1s0uysTQuAqmJDQ5yc7nDbPzE1ox2LjItdAssMVykjM2OKLMYWwmCK3jnPd1zZZGlljYMGfsQLjYlOIxEbFv4367AW4l8rx2DMI2MVeIcyahMlUCEnN62XvxCftxmRMW5XI7F4vElgjk3fThv7cDfO5KWkkaKuEkMHGKQ2PY/OM9VS8HqrlsFQdhrKs2S+0bLkw7x8NZ3W4IASN3IXkSzZJgBMkE0xSjjWNgq0/7PGuz5NoT9yYxb+6PKeNJTFyRL+1+Cz16grBHUYRrcO+xzPE1w3TbZi+dzXZYZYwxKJs4+Up0u9iGuBTVBUHmPJuAMgKT2qq8aC1yPvogBdcDJw7OVRbpf0x4AjeLomyPiz5PFfVvffFU3CCr/LGrOybTlecMIZZbXZPzVocibCtw5vVQu8uJG25aRFXg8fMyrJV394HPuDntfvnlTli8mMmBowdPuJZK35onaJ1ucY4NFoJdrzMvk2j/HF+cYZKI2mw7xLZV08Zi/InhUQh56iRtAKmKhNV7mq5abndLc5s2OihOwFScAmKTlZfXLTIK3MwjBOQFuNhV/u/78z3/ugt+9egJwt6MLCDty6vvWSn/0QAsAOXJzF2qHUo3KgotccqLBhvrc0WDKP8aS79Zz4CmwVAFXDgbgLYeQkEMWt9b5CwfFiACgcvGFSddhuCJFE1obPkLtMdms44SsUETYRJ7ApQrvTsu5AlkApiQVdQTqsFVMXHihqh9+EzS3HXbjiGrDkTaaUkjcl4oveAhPPkWXOaExYtYZSYC+URaPHcJ/m8jtQbreWY7/RtEjRKL+ZiyWZAbwiYXDRJbbqBiy8E4DO1+HFVQzTDNUtRGysx2eJpMeGs+Zs9Qu5uT/p7ReZ0xaZanRg7QOfe3sIUUgZORWI/i8wis0WCTPXqC0GMvLbYkPvIxIb80VXIVZ3VTe/sWhJw+Z1D4hI30i0kI1L4lzfd5GoOWqRXHMQLvv9N6/E2TtJ0iY9AIaAhStlAWhqFqf7gmENRG2wSWnzAUSDVRqBaQaHiPDLOMagicntyUCQY2WvvaXBENQSGcjt6gy2qY7+X/0wiMC6WbFszf2n0azgt6kADkh3HwKcvMbxyBDDBVCD3agUcKn8J3Gi3ShebiQvuNckPWoMWmmtFcvw/lzgwu6BUdz9wRPRoqNmRENcocBWUIOYBaK/I0KaK5AWzgG5hqYhzBnA5hXCANo/DGq/CBX+3ExB49QdjbX0gRTzr+plPK71yKA4qR07QAFo96tkBv7JeylrycCQ4BSInBNInuMc+26vIRy8ow1Kwqa9BZmp6BbcqzSQC2rxvdbSs67K9N+4yUzZ2HgQMEsznMPR+CIl2alHabVozi1KOt4KX6osnnGkWCdtzJnS/DLpLbjGpa2Ic18pikLzuFmz61CmL1q/vc5dJT24fPW3DxxBEY6y3BmDkGLk6doDX54vrvmZOhXD0oJLWzjLWZ5cUsnfZE2FKIefJZ76Ps3JtsmF+4NGfjjQpJrzUcwyvn4jsydfgy5oyhSoqsiXnhzAwjdWwtvljdqbFHTxD2fHVUF8DdjPSy4Bg0s1yO2KMNOaGOZwPReI5RBmAiHp7mneP4VTMrALbcQTWWDbF6R9gqrYpzOefyQZJPZBSIg6b1wDJDMeOSadYyVqAT1Jewo9ZcSKqSIaasIgMbfC+SSEgbDnf18+YmqQkIi007+PsLygukA8Dw0n5Vn1v0YJInP/iMBfCP1shjCkKFmF1nIlqnRYe6bFTQ9UEaxyTv628DgB7BPE3ykeFp426f4+QVNnRehknfwDWgostqkTrPwdhJdu84UkHOlBuDn2Q99DwlWWmN/PKr8YEj6NyDHj1BuATKo1JxHsCRf7+L8VcX4ILII4MnvRR0EAKxL75KJOx5G1LByElKjcyyNzFz9s3VxrE4XxbJxLnLkhlJwtQMNLOWEoMdbtBCYATtZ5PbgWE+IyGq5S9E/RkhzruXSlG1bREfv21GfEZxa0iQEcHZAKWnBw9rjOsl0v/x0HDLF1dBrH51n5MkgSJeMoD7M5SzgzuIuE90CKnkXRu/nXuXBt2A6GK+6aEQN381PQEp6HEg2kJ7kiJVC/Joxx5aZ3CZcHiCy9gncbqyYkuFG7lxRTwC2jDpKgoAxh1wsRbedjTvfG8fa+zRE4RLD0bNWXyxql0yJxixLoFm9la6oEEd0VgJNtJNlrIlyqw5dLm5OdZ8gmhZ/166cCIl2oLqdsi1+i+dWKvgYTMZVWZ58xh8cWbUNs6Fntl4WBWHR5N4zo3pNDfssGe1HhnmQ0KfujHJCQlH/R5sMtRfrio+pCBnU50AliNfpitg7PECJAYDgfwQbvrCJdLfWCGvJ1ExgIklEM0L1JTM2iTDmtdH3fTp8uHGGyAmkmvA2YySkoLhWXOluUw34zSFtcFyUf3cnAOJr6XYWogTQjat65blPnXkZAgbmRCidkcFEseTys9/Kt5/8u4+1tijJwiXIopw9M2noP+0QFpAGhkWBJ+2DhtmgdBtXmpGGGAUSPGmROMbX9sBbBXaQsFMFwtiVIsLBsllRlGOgLaaBzMVOnJWjcsZ6G5UU9ooahOFiI9U5mXc6Bvog4zcxkmfuo6AzEUeZrUmm652cPgVkFQlqquSHUEwrZhXS6RPfSjtfnX3aTg71ACA3gvsH5juQKPy1ex7cydFNXbHmNpINPOtZrZHaHl/YHGLjlLJ7ufYcmxaPXC1qFoDec3utUAO3vrJMfdkqD0+zsway9XPoMjISQYMwaAKQF6KixH57mtx9M0Chud0v4UePUG4FPMEYCU8bwQeSmTiXLIwiCLOReJqEet91mn/0uSqHID6OceAG715h1WrKGHkhofWAWDqbnWym8WNodlwlTfGFJ1ZPa/F2OzO86QCJvHMipFG08robOn/lmYLv3zjZ8M5LKzEssxKYUSygAQBXMkb45lMa2pcKn3LcTz5k9F9Gs54rSKQb0w3/b/3g89YQSuIyWn9attYwZ2w2dcDAJ+qVKgodxJhgA/mSWzLS2l7bsH4RK7i5c/JLmkc53vJBtGYUx6IuSZDMHXi5jRR+PBNckW/iZHINFL3Z/F24hFykx79puunYM+jCMN1OPauEfiRARwE5FoHVfdGze2Wi2Mck49yNStPhB0bWdcttrec4NDw6g0zW43A/cx5sRGaUyPyojB9kYoLXnSarI1+Bkm8qAjHuLAyJjK2Pk6CUuWAHF7NG6NnNAp8KbkEpSJIJbj2wgRlp22VbQSs7bPUHG2tnHeUbriG62/rMO4Zowf5I3jc9Qul549yWgtDQtfoaDQiRa0DeVQEqNdm5fTbmLDaCYINwybOByKDmVrcnAM+4YqfamGyyo+Yfeg4PaFtltB2Q9RrTj5+2yBhDeE3L5SSxNfux5E/yJfeWOMWo4wePUG4gtfHqeJPr1pBHxvA1IKUoWUQxvmCiqKJokiaJqtsD26hzbmKLGZCAdYGYGtC0zjV0REIBRhDYlBbnEH+aiWam66IgSXz+rAufHN7XVeBEqKy5HSUjYaSw7B+NkvHIddCLKANzcFJYcYTzkngNEqXQ+aQgLTGuNqH9OyP4ea/xI4inAl6oH3c/7X7kJ6WqRVViIkB5UIk/MG1Amyap5p7aZ7cGc5Gc/yq9w+3SG9XXZC6syrcf2EMQdqURPb2luuEME4QhdRm6+4YRpSN8RJcR8tnbDzQwlBHHsBhxfzHD+LBV19CxMRWz7on2T1B6GF3RDFyOvSeUfi+BA6ZyAgEpUbQRW7UVNMI02NnbMHPZhbnrjMzC5tmAz5tIq+Nf0qazJWoqOBiDXxqS3XEzcmAeb+X7WiGIxa2iUemeazWKps8t8RITwlCIqDGMqKt6IKGLUID2xb6CZlIlelBaZCGJdNLfhFY9Cv7saIHB5+yAL5qDWSJQ7DxIBDMk8qfGUX4i0GymD7900zQNq2tkDSzSDOKGzdlZfmxkVaeJSyzeWBLzOWkV2+TYWYVXZ++eZ+1aUdC0CY3BC0qrrquYkYCKfGOx+H+j+LSIibyNH/v0ROEKzvuqCgCTr3mFMaPJGFA2G7ZookNtOmiK9qk9NWNbOut16q4GVYhzqojGkGxIRoWVDYx+DAGERoGJTsjGGy78+W6CYWDkAVmSZlQ5kQ7yNOegCwhc2r45tIbyYL/fcoElEFMz2X5PWiP05QtZILl9ZUR3ovldwD99YnMknlwUrPKnLKQ+jyukE/sCH/p03Hz3+1jj49+YyCg/eQLdpAePyqP2OC40pUyK2ZVLn+FBDHeBw4RhOSadQIn2JYzjNiGnpm35Pw6jhYMklpwIgwAqSTyVGyZtVbR/vQgOBZz4RR1PqJlOoNRVRQ/U94hh13kX9rB4R+tehKXQFLQxZv2SFbWY29XUgOB8WHc/KIDSHfuUiuWSqquKGylBQM1gNjolis2Wn1jb6orYe5QENF9tsSsuiDVuXMF8JJhMZ3JMJJBWMYLNG2pmSRhyZQYntu+Flo5GM5rLs6cItG6TDbQB2bPfxQFTOMJDV/5y7nJmNCUk9SRB7T6zBvxoWOxIO2x8S2kMtb4WUsMvwoqFVJIo3kQ+/+N6FEYCbRRX7UOog0PIfB12Fyz/q23CBED6jS7vuP1aW+lIGe2eWlxjghue5y1CGnHIc3uk/CRTM5BEMl1VvpLOzj01m7I1OPRRIc6L53IAng/dl43cPfLBvHJmRgnFEju3LRhl+yLH4P+uyYikykvxfkuX9dczChyrUjOMX+SCpKwpSavVlHBWtkJU5qkkG0d3cqE8PcWlMA0Kr9kAf4uoOUorIS0u4BWALFOSiPSAIwYRmmRgPUIYoAwLjAO4jCSwJqjBtsgBq/jUxaXQ8YA5CzpJDCcAggMGqbXBgaMGjFwmEwel2NOAxIAZQ1gHpVHgbvT3zVkcB+QhxFKI5gHKu1qXLDrIjyqGMiXLMHlGlgJWNjIYq3yG3numdcAQ+9fmhg8OVznzE2hahMCbapdZJrpo8Ik2vYVgmroHOOQ+S1MBIGqkVF0F8QoiNyoMHo+75+HgRuhMOroo70+VsyJRpSXTIsV8htLcjCwjzX26AjC5YkinMBNX7kfi3+5olYEh7bA0Gns4lvGkrwCYpSGjWaNYls5tbiCZwzRNTJW4L5wNSV1IY0p2BuxLJLTz5IYqi1763EpLtfIP7LEkX/Qr4YrAz04gYN/bQf8uRFaA0wqqBcDQtRIGwcpcge56IRTcn4FzzgEmuFpiHnwDN5SCziRbUXPBimLnYVweyp8jjbJmd99Cm6OCgRbtUfryf10XnKSksgPP6D8mY/DsXtK+tLRgx49QbjMFs2yd9+27yTGt+wgPV3UWsCgDaQ8crnZLBoxaah6gIw+ApqTmxqUs1lXo9Irm/zAZ75l/gahwoM/uSQDVmYV4qKXfrVxLOUluFhLX7TA4Z/9PWDxqZduJZR7a+GREwQA6RQP/soO0ueslVciFpYYBGPR6FI4JaxbpgcQZYkTIjewRa/CDWJ6BtpABaQtY4cMiTgw4wMVamLIvFUr/NKai2iAv25JnOUJD0OC37xGODZDHIBxibQ4gfEbrsKx7+zoQY+eIFwBKMLD6ZYvPaD0b0fkVRaGuQJ9NYNpqh0jMClOPjASDht/6DmrkZV6jQKNFoeGrM2rSRsFkI8/1nlt0KYtiKToe6CqmjtRJeovxkFYrjC+dUdH/wKAsVdCjznBbPCkvZik+DV+6z88IP7QrvKKU6PIctmKGijWzzYOG2WwZ9YeJXlNnJFqjC8yS2LDJdyM4yoajc3QgvC+G9yIMILL5gFwZ0n4/TJPRCK6gZYGVI6PEZvLS2EYwXccwuHP/URgFz5406PHx40+xXABF+VzlNFlAelAPvLjp5DfNgBLcJrZU+NEh0ZauYEqTT9A1MyxRjxd6riNSVVW6oQNIZkN/nFlOlDNglYIYYqGUwqDa3FxljSslVc7SJ81poP/pOsJnNH106R7e/F+uQPQR/BJ1yfphWOVAws9/ohpmY2jZo6lM16B4ftsyYYKtl1278wGYOt4L+eTCJhxdWeJgVN1nLcQlThFutQIsSFepoDZbcu9Td0jtwl41A8TqTX4vKcCJ9H9Fnr0BGFvLsjndg0FCKyl/KKx1NdsVAXD+FWoVmRzikGlxZc0uyC4YdqkwO6OvK1cnItCzzeMLJrRTKxZXXZIUpUxDF6MobCj6FmCuyhyFEZlvvTEJF2sniQ8tmuRW6rIeSKrbc6AF2hNuhPI+9PJr9qn9LRRWiP0BKIgF9ROCcyMxl3QqDT+66Y8Ef2iLoZX9iEHrq6foYUxk0YOZMb5yVLz/5xd32xnjRF8QywRUfN6eTPrlmmamJ9TEFCT1kukYQR+7AAO/dwlMtbYoycIl/L6umcOZEIRcOznVtDPLpgWIkbGbaAo+zEsLFGe1TTcGmXBxjfepiDduKnCo85lkDlEt+0MNitiuzURSf5v72YEMxkwuhnUKnBKLVKm8oLpiUOXLj4vKFdMDi7k+a3Kfg/htlsXmV8zTtoTyY6iTuHIrz9TBq2S4wyWzAzKnpVGm6sTJ4MWR3vdm9RSFRyrP4uOjYqth5AQUEHugxuiX1LLB0optSqi9WMyNW0HRqXPcJ/bVJEreklETmBaKX/kIa2f3ydlevQE4YKsX3svYZH08jUwEkxKbhDjhku2vAX8wNUTi4ttETqapglydS6wyt5xhVxrKbpwUnWStsf7WuWSzgxSxJrp1dFHMG25jpLMxcHa7KHEYY28JtKzd3Hz5/VWw7lNFC5i0jWxXLj+xiX5BBHr6fJpdQ4YLZDr9aJWqkM5m6Kmmhf3yl/SlixJ5tNA2mxig25NaIRsctcS6JSm0V1LTPxObUcSQ5tBatsCwU+kSpQb0FZ4RIz+j8F6fPJeESDlgWlYp+HVj8Px96FrHvS41KviS+Rc7akkoY6CneLB/7SD9MW7yCuCQwVIfT4huhO3TGxuyMR6T9SAVngSodjU1cyfGa0nQyhx/O1Y+wu5HhxC3mA+EoFTRtfZr10JABM7e7nL/N93dOQLUBQO+2V6bhKDC50s1Gv5I7j1z1xD/FoC9mXWHTJICKvSV+c6V/JNvZlEqM8NI4Sl769KtC2fNskdQV3Xo0UX/OKkJQv1L9F+2m+LbVbOM06C3LOkoU7O7JwDAVEMhGIF4zFBeQCHDPzRQgeeAbznQextYmJXSuwIQkcQzmecVH7ZWlonTQKsMlWW2cSCKQvId2vFSYI5+gDv/Rs8SlJe0DPI0JIJKSVUw0PXr1HpapSlWDL8d3Kl5DQNUdKH2hqWyMa1rljplPJsWFPrHfAvrnHwb3086eIOsz7iCr2xgVysDWU/xzuWwtWjOSsB7hIKFwHaqG5af+PWpClmCoF0qNoIgBIokMqTklHDc3T7Jucr2H1ER85aLwc5gkEilf8m+fHpBsk5byBuMx5Eg61UzEJBCEmRT1EzLSSuiBcT7/kY9h4xkZfKutqjJwiX+sKeBaTrcfwtI/JdC3AANDJ4xUnWz2eu5X+sXuBy8VmCsoKPPQ1KVWBi5aIG5yp2ipMGDv0qSN0GBroYFlkoyNUTYnjr2o6oxym1xRmEPDVpXyAcvAqPoEx4tovkXkowLtSxXED0YJhEkW75yztKX7yiViRTs39MZAS7Xh0FcE7ClOVkFxOK7EEFWKo2x6wPQLvOGIiHPhk0NxB0U68qucyAaLBOV5CFkyDjMDQpe+hBxE2//qxyD5oxzuJvwjhWaR+P45LDYhf5F346H/7RPap5oNMkCj16gtDjfKXkp5DuXCF/LImpQvFi+YbNoyFaIseFhr6Bc6ZVb4sTo319Y2wjM8NpletTHd2qy2Id+bLXSvDJ9TKfXl+qPs/IZGE2w1Xz0oi8XgCfsUr48up8eSlvlo8mObiciJmV6/d2PGNJ6CVDUQademTFrbBUz7noIVZRLRY7EbJKh0+baI4OoaEF4MiZpOQJrWmBWzWOhglpY8FFlAiVExDMous2D++KNDdLFVryjd3vG8uhbVLDk2zF+wYA8nRouX4W2ViwkpTWwImV8PXP2fsTCx056AlCjwuBImRguB5H/mAk3jAkDiRGc1ZUnMVund+c6AVEjwRHLOvCRDC5uFF7fweWtREManEzs5JGyViCT680M99tCGinW1ecREmSI5CT8M3CjTfjMicsXoZTG4lA/rR09Ev2MX3OLrSWNHjdHgb8TNVQszK0bMI1mQxJrvFajLDg+QJmVs2UQ/65WJTSPJtCX8O8z2I7zn3BE1slUn+c30/1XmKRDvUBRYaWBpvP57eWT2dU3TIBeWAaMviGa3D4nXtcMbGjBz1B6HEhs3EBfEjptSvowwQXtZxqZZPpa6ctRnHd48Z9LEZ/BxlyUB0aY7qg7JWYVfxGrI7mOtlWaQcr6E53NtbFBvFgkx/UxzNlYD0g3XKKixdw03rxcqq0P+7PLkX0QLjtgKTnZ2e5GEHPi3l3JNU8XZTpbFmK2ciBoJojsRTkLp3MxsQsbOhhI2sICYWxACdNNsmAUw8U2nhB76CQhycEolzXiijZzO0UrENEsAfbZ59+nyENwLDCeOSUVi8tpyLv7a++R08QelwwFAFAeiIOH1pDrxugBClH02RWiFYqVZk3ZedVWXMfh9ZC7UOk2IJwElchdwVxpjrowFSqKpW2Bk3FLkrUZrXHA4TH2vgjnPXtaozDSloPwJcJt/xZAuO5RhEu9mZ8MScMzjd6cCqt/+k+8M+spbWo5DQ/+eZZq2x5Ymmdf9ZRRyHQX1D8D1yqYNOutCBpNG6OZkalMUswQ6SK6xdrhSA7jpjgaH6d1hHGXK9movVWc95QRT7sGJuRDQVaaRlrBNOKuvM6HP1QOa+61K/5Hj1B6HHuIgvgbn7wdWvqfQlpEUzriQ3HN+ck5LIYke0aqiBOY//OimBC6YvmqTfaMMnrEkg7uFpB1RELm4xo2OLloBOsSptewPwiC/7QyOZShBYY9q+Il56Pha0LMp3buL2IIj2AJ91E4RvWUJ7UgaaKnrFOrpBVEcagqi6HM/6FoJvRDDQUqeIwu6vooGj8hfAcFt2Qehyc1/ZyBKGiAqV9oGidbuBB0HGggiSy7Lp3gbMWzavmZQyf1HomUzKTl0jLk9BvvTsf/cEqNtWv+R49Qegxv5nTDfjYRwS8MsVSPhb8ak0Siq5h+0qQtwSSM6knDgNCFTYtzLmq1imOgbXFGhuVOheKodk6M6g8Gj3dRtvKwDoEMtG53fY64LBCXi2R/sY43Pp/fbyxx0s1IknxUq7w7iifY4fDN+9guEXAmnKhwKiWWCv4ZNobFdYKLTC4j4ejXd4aE4OschQlMqCsJiKsA4n2WsQ0mli5BPXtW8UDhrw4JCqcCZfr9G0+I0o67DClQcYmdrJwbY4kEOPkTvWNnwms+sbe4xzvKz0up80DxQ56Tf3aQvj0XeQMIE1TY8GrfmYq04wkmskNo/HCxngkWgcdJyQy+vHGiqulXdlGMDd6mg26NyOZE5lyo8lcCI95SQ5r6PcX0mcCR0/iDEVidIUZ21zIz2sCX7jpU1Ma3oKM/ZVWEtn/NVGUTQQG8yUVJ8coGDoTTJouCaER7iptC5kTJKbEgE4YjLh/47oYrlUpTNOEMUd/P4WxSTT1/3wcyMi6RDOe7MqiLvTkAIIAcr2Y0IMfOaBD/+ASICb2xKUjCD0uMopA4tCJTH27iRFF+9oqqRwWTJmaXKBnidb3jy8+EcJki6Y/RnBHRgW7O7m3sCUkMilZNAsoGt35djSzLtg5jEyyzSmItILWC/BPr6B/ejZjj1daFXYhP+/dltUtbl+IV4vITNbOhyt1svBq4ygtQz8+0geDzSJbcaQqH1Yncac5SU1ohapgl9oEmt62QPFFiPbpPpUAR8aUTacgju9GTQVLCehtNjQDEkGuXE4Ippul1XtPBIcR+T5p8QLt/Q24Jwc9QeixBxb6UUDayUd+Ypf5LTvgICi7ClwK8L+PPNLJgWrzfQYhIxPLh9Os2BroqTWnga+3ttl7f9ZHHR1LzqUH7C2EQEasiAXjZ3DLXYIkM5HJ9HXCwSeicDP6lbE34i5geA4wnsAtfzkp/+1daC1wyNkv4NrOMgJA0A6oMptSm9YoYGhhoyUkKouKEwlVkXHqFwRJcZqn6aTxSRvVrZu6T9eEO45qzMyyoq4CkOdGUCHhzeL0e26ia47uRY+TKruEPIBpV3rNVXjf+9H9Fnr0BKHHo80TCKzWCS/NdUBsGgUrrdYCAzhwMPVoJ3hhWnZDdV8fyblKIurz4tRBZFyHPKFtbSi2bhNdKc68HJKsF+s1VCWCZaASEdT4T0JiWgvjAunWNdJXV25GvyT2Rjwb0F3AQOL2BTnYpec4RhEjJJ3oWv2ey/xNGHlEUCisG7RNOhh/oFwbdA0CzdQRxQa+cFkmOLfB1UPL7ZHY1O1s+3UmpsRAxFVMaCYYQzbUU4WZwvhw6/DMerJyGWv845M48dpzSUzs0aMnCFcIivCfxyM/s0b+b0sMA8ixVj6M1QolH7cKo4vBZEZzrgFQyIth4guOENioVjS7CWPs0yI9XXrKM+RR4XWdWVkSicpej+NfIpSZ/YeglNbKI4h/Jjzlk9DdHvdEVEnlv51u+Ts74l9cASuSA8pmW8V/WEiDsBxQxv6vcgZmumR2zmqkkuuOHtn/CWniH4Trx4CHRji00P9KeyKFqUhv2UnKCj0JBUtoFw1TyImjwBFFQ982kmiFBCYHpMw5CkpIXCu96PG4735cYXyZHj1B6HEO8oTnAONuGl8+QmPZWhW5BEEHITKhWK0WonRy6dv6i2umqhiqqIoqMJAMgwqNDYYTFKttnsnexjlwuF4CgOiXxzAWWZnfXnWRmcwL8fErrO/si+eeSA5MFCkLLzTWisJeHTZtegKIhuwaevsIiaSMe6AZNyZAAAIyBRYei+ekCpM3UYVhbhsgoD0aVpwjlw8SHBfRdraCkVMdhwxtN7B9LoPp2ix3GBdYLHahN78Ch36sowc9znOx2eMyXpSLHfSt/2lH+OIVtQtgUauyMEJGU2wzgiEbSxrE8cRS+TfDC3WhNQjC0YHIExBMeMEsfG2VLXp3DvQaylE2AHm1l9i+tzPMFZbiPCBR0l9Z4vAvqfdpLzZ6MK5x6/9vIL9nF1oTSI2PR9OC50wSUzP57dAyUGgNBInxhrZHRwm0ZQV0MmFVGjhtcoDWrImN7wNnZkxG7I1GzoXIaHSKai6lwr7hhqKpHfIw5e/rkzk/s0gq92u6R0cQepx5rMVvW1OniqqBbBFi6ZLSXfGq0UyLfAY72+xoQQ5thLpYmgmN5strIUBmNKY1BJCzV2a5LtIimmnKyBgnp+FNOHqQXHyGQRtPgzRk6I7eYrjo6EEWnvK4THzj6FmoE2CLxKbMWdG/c9dEYJVMbmQlVf9NNs6KJkSUXKNDgftiUL+8pQbTS+BsusB9TYwDUe+Mud2Im1QXHoInut42qW9jkzokgJTS3O9EgV05JqZhJX1P8FvoyUGPniD0OCN4KAtIV+PQ20bgRxbgAtBYK+7IM+AMUDK/hLrQytsGCuqKzXhDWHi9vRsSDgUEwv7nRjbZ2GBqxydr9iBntTMQHYJ9U1HLNab5sCLWS6bPOzXc+n9eruJJl8I6Q0Cnkp67BD85I6/pHsuTsbfCHs0wXuhTt00FH7IAvy7hduNV5ttsyE2wyGVBzSiMQBwHDq2q5kqNRuOlxVYZu+EOiXLOkbwQCQaNzgItH2G0TJ8gOddIUE5Iw67ysfu1+/JLwG+hx+Wxh/S4zKu3BED347ZPvprj2yhcm0mQqQL+cbjbRtBrtVRhUkYHvfIgMeoyoxGS8U09NwQwBec7UmrmystWoKA2p7C4GjMiTC7IWOK2GQhoDiMP4DAy/84yp88GDp3CGYon9Tjz6w+48aYVd96RhCeNlimKxBZdyPL9IySwVpOX79s0PVDllEO5H1GtkgxEVk1NDBjVCQOhUZvuCLMFU+UyDUhDaBM0UpdsJcgZxZYIMMN1oKO0R00OYMn4uNCwfJj5n16dD79hj4si9egIQo9LBUUAkG7AofeswTcM5CAgW5XSqK8EQ5xG59YXS8sF6JUQG0e7tlJibFkEXNg6uDYcYTZ4paRyYXo19DH4gHiwmQ7jcGw1F5TW0Hqp9GdG5H9+NuJJe3QD3utJPgloFztftxRvztRImmYinFTClr9SnqmAUFkDgSFJDeKfbDwY4hmargwVZMwmH4LqYuDOuoz3rIUWUlXjOrS/aN0mN0YLjEBZjrfMIOdmKDiQMvzKHxfi8hTyr787H/6BTkzs0RGEHue8insIN960Ly3fzoxbxsnynq4GG7Xrg7WTfG6cW6oqq+TF2YIcEg5EP4WyDaTgI013tZsqMNdFaCYgjAXODXXmZn1ls2SDUE5gEvXRVdafPYCjHyjrd77Ev9cNX4bHgoycb3nlIKn89ITh1wRc1fSyFHbiIEAUD4rY3KFFhie3aqBNwti4hQb78eb1uN1Iu17T1IYNOv2dVI2Z/OS3R+d5AVuEYuMDtlMQtHdR8SKDdqXPvwpH/0dHD3p0BKHHOUcRrsG9x0bwuweQpaDibPg6LJHRWjaIDMCVmacFtxkwdOtnKwKDeAzg0svVcRpsRsrmw2YTPDxngbXyyzOmpP/hP06jNC5yevyA9I0x5bjUkYNLAUEA00sX5LVlqr/V1g6sPgVNAYbvNagIbXhwtF8ztgoOu4xHcCKNJmDhHiCj+qc2XtBTEk8Gmq7axJFtBxwZbZ1NREnRWLIBJAKIkIG8EBa70BtLcpB6ctCjIwg9zsuGcgQHn/BE4rcW4G3rZl6rVFxx4TZdAiGVlbPpEnBe2U2KdyaEK7pR7vZKzhX2i21jrZwa3yh73hw5aOxvwgXtmnd1hxCgIr54YhQ/ex8+8HuX+oiYWguhjT8v8rENBMaTuPULF9RPjdOmlthu3HR0Ke6NwfAIrqzswIBzDipplmCUZKybtSW71fCLTP5cbAoZtZ+BH2eBNMdJ2XVrVVdxHFFA3KJTY5V6NETEeT6mhyDkgUgjcOTDGp9xM47f+1hRoh49OoLQ49FkggKQbsXRD62F70gCKeXK7XMZwsjG9gVuUmom5+pvjS1vgHk55w1sq/ZQx9zKhmDEBszaGe482UZuiZPwPrJaphpIUmQemK4h80svhwT5TJKBC4E8uCjS0/YR+YUpjLJolt0QaCZWas+r6mcRJa0gTZ/DBwWEOSMVBZB356ctbSpuXwplo5DcerUqSI0zXJuauZ6qXJkCN6Z86s1Wfdd9MEdRpdEOdmqNpTsP4vgHy5noyUGPniD0OC+RBfAq4I0r6neX4AApm0CMW91OogWcuctByHUusS5sRTJ5VoBREDNd8bDuAYk2cTYVixlmsytWoxtfVNVAA2oW60g2UCPH1yJkdWyOwrBWXi/Bv7XCbX+9SFJfFmOPceMP5pkfL2E8b+sKgXwCJ569g/TMFbCqMlyMSoVBKllh+s+GXKODaBg1ZDRvsso7+iyEQcRwbSbMHBib7lhBF8pwsJER0bavyCiA5EmOSyk7cTJxo59iyUUlKxKFrIio4QgAGJdMyzX46zv5ph/qrYUePUHocd4rzruBRBx9eK38kly6AApNUDWSyO4aI8XiK1ZQCLZzdFShXXtrpTf/jcGpCiQtzJOC5qAmPZ0KGTf/2SoecgwEB0mvAhOolwqfsB+PYjO9VJKDx4I6nG/04Chuujohf9NobEF5xV+r+i2FOuf23/BWAIONMx1+gDYywjIk6HICzQ5/WoIrooV0FTtGQA1a9U6f0IyQGusEp5TlDpSbR9mibKJNOxa5MY5kXqf0QuI3V3316tEThB7nPZ5TjJwO4Pjda+LNO+CC4Bi9a+b1TjB2DHK0beag+UzYTAbfGd91Dt3lnGXukGqfl7dJOJkogpiSDB2A6yLMUYTZJpPW1GoBfMYqrZ97KY89PtJG/0gIwYVAD56Qdr5iH4dPW0NrCEmmp8FmE0Y0ZuKMYahiPao5JXGT5+jiXJ6FiEA28yW4MmOj8uWvFA3G0Oh1BCtGbVxfM8WwgnZE55JCkGwGFuTyS/b/yW6yccFhMUo/fmC85xe6nHKPi1hU9rjSohLITuDWL1gSb86TbGKaw6llEWe7Ls+Yiba4Bre92n9t5N4mLVnlQueameM09jfw0bAZgzwUb2w3yVhZzmYiCvwclnYpTV3uY6e0+4yrce/xC7Bxbmzs5+L95knCxexR12N5EJ904z7uvj1Jt66nlJAV8bENs1IMmNBacUXPBJl/eJ04sCnY0LaqLEYbDSwK4sGBvG0lNNTWOJIb9vuQMJMfF4/ZEBa3DKWoPtGmejfHLFhFlwrjclKWSg+f0PqZ1+LY7+MyGMnt0RGEHpdOVjgKSN+Ow780Aj+zJBcARrOBLoQw156fZQ1SU3UBQEpVu0BBRz8KL9EV8qIoUyjCGIYp+XGyV6klt1WxHXN/DNDu5rgFOELjArxlyX3fXAmclyqCsIeIa4mAdnjqq5bAk9fMa//SEVmJAEmSrc6BHOYJIgIEyVw8F83uuxqB2B7MjevD21O+01sdL7S+DVuuuHliICdJtKJdDb4V/M+rAFRDsNicjbAG2vTZ84DFIOKV1+HYu+/u6EGPjiD0uAibSyKQH8LNf26H+BWBy6ISa1LLZcQxSBO2q6Yp1csrOs7kdzRbssktK2Oj2Ezb6hsUwXUXYvHHSmAziFqbykGQWetOcxL1h9NzTizy+pnAsXdfyErtfGzuFzNhqGJcJ/Gkpw4c3grxBhkENavXhaKU5b4eFe9p2kxNnlBHGaPVuNuIufIgo6mXoicoZleugwBqZcI1k/Wu79nQYyJStQV6A0KSgKBXHpKZcqHKibx5QFqMwDsX0ucAh07N3J579OgIQo8LkhkWI6djbxuhu5fAAE4saUNwaxkmNGgsqWCo5GZLvrIGshfR6OAjFIaIJEfb4RRE6YMmHa3em+YdGBoe04SCkNGq2jFyIArD3BXtKCgvhGvWHF54oTfV8/V+W5wNLthHIiBy8a1LDE8o1xKbo4qujMouayw6B2Vb9eKCCd6OiK6LZe+dTycw2pU3mslhW88qY5GxZdE+bsMm2jgEj1RoyWkLRRKRZbmd21YXJM6mg8eEFxGHTmAj+ejRoyMIPS5w1Xdq5+Y/PazSb0C4Sl4exVYC0Wy0W9oOVg2yIZSZNEyjfNS2KNyLISghScFNj2Ghnr2OpqoyqXr4uS/DFvVntaxzgGQmmKTxbyxx9OcvB0LYhRZKko013vr5S+rnynU1JXJy34T6aOPqM0h0hzLfrpWoSxDbCUF0yCZm6IRHBr9lNQiVV+9lg2cQO2pUwut10moocAsmZh0Rm7XJCtTaKF/OYOBMz2bKz/OSw2IX+tmd/IEvROcd9OgIQo+LjSIASPt3j71rlN60AAZx8nmu/QA2xkhT5AxHDpoSknO5AmsVz6uy6J2HZv5shipYdTgjJsjn3ieLh8QW3Q0eehFGNjIlbcQySQlML3vvNPZ4OXyvF7zq/F18yk5iftkA7hhftA4LBn1jt2Xa9DeIcBUb74/2v3ldzQYpQrBydiWioOkZTcaEbWZMcaRHszpqPsBgvJepC2G+CwxHX9CsrNjs8AkJkQW+46lV5gu6GFKPniD02DMFpwDuQq9dQw8lYVDo+W/CTG0FFefZXY9ARhacGtDasuTZZs2gkAMoo9W35+YInGJLojXCATW1t1NqNhDaetzCzUQde0zPuDnlf1JaL3taPOl07YOLoedQJmLyn0gfec4O+Nm7yGtMppqtouUWfYuqOFyRBDVjA+E/ufKGiRN6C6whxUYogg3+5ciUGyCE15tlWCQnmm5ppUWuLSJlgS58FF3JhdY/pKXexORHoDQmDIu18P3X4J7f6mONPXqC0GMvoQi8DsfenanvXzAlCiOLFl0GwvK4OeKo0FeuY44kMDex2ViBKzgQVvNWpS7I725x22v1oSPfgVYlNk6TpVKrm49icxhII7IWyt90P255Ava4eFIF3C92olBB/+O48RqK3xJNm2VaytxAm6qCootzyTf9QGgUWy5LxPQ1m0GsiaK7N0yMQBnBIfYbZiJNQYApAAiEIQIxMwh5y0w3weUSFHTEggPplpOXgbwAhzXG9+/q1J217ddXph49Qeixp1CEtZavXCF/cCCHarWUQj8XgIqK4eYCNvUdoslthXpZROKiulJTSdpLqGEcNMlEm1/Mxy1dutd7GuGwlSfRJTseOeBQtq9p7BGfeBX5NZeKeBI3daW17efnc/0gkB+Xlv9wqfSpK2gNMPleq6IOKChnkAmJqRATg5Ei2UwyePEdJa48o6zmSzObAyM9+mWS4ssSzLTkMySgnqMGdIlh/FGOFMQx2pr/SDHTAFoCTDkPjByKlpsAMGXpRdfh2L3YA0ZbPXr0BKHHfGNJV+MDR7LwnQlMIPN8P2//TsVdu+271t23VTkMQnO2PivaQ9aKMmQtCPYQTW5Br/fY6CHMnqwZNF2gh2hTXTYZZnIk9FUncfBPVa2ISyU5uOAZZSmAD+GWJ0j6htFqZJdBlttwlX9rhhD496eZpXKTC9Kvj6i6qWC04N4J0LZTFIdwtmXHMpXkOMbrqoiV10ACbX7syFnbSYv9lNO4QhLjEmmxi/G/7eDwm8r11lsLPXqC0GPPRRaQ7kP+7hX0e0tgQSjHap9hE65WdIzwsU0xbNa2k1lSo37ImkA4V2w25kZuoAxxuWdgpzWiN1ZJcpbLMHLOGGF6AhyV84B0/YJ8yQXaYM/4uXugBUICupH82h2kp47EWlByTwG06A7Y9vFpxNMKzNPaPrXdpBkLRjXhDB18c00qOkg2LrhFQaCIfxFxKtdNyc1nJExPqIxhzhPgFteqhmYyJwVs/D7ohExnTyDSCJ1aK31rNWLq6EGPniD02KsVKQ/i+ENr8hUAmbeBB3KZXLOEztqQqW9d7ur6XOvJOG5WR9TYvlfTJtgyox7EbcSq2MjglJdbWX8Wc2i6jXVw9quOVcMKeQ2mv7PCbX+takVcjgjA2cTtpU9+Ajc+jdA/X0+TLwnBTbFmYEUxkVZHB0NvTh7cljXYxIxV9AwmYWFOldWrUdasILa0vRquARszr8QZDwbBC6TqaEWfEU91gwBHS4wM8zjlhbXBtw1WpnmBNIzg912NQ2+tZM++EvXoCUKPPY0iHM+Lu1fQby3BRYayV2PacEqslb53iyPRy/u7arGDhmHu0G1q0QOgGVXcWjPPeQgB2I4M9G2mBROCISM01hgEZuoFe3WaIWhAXZS4w/a6nRcsxeuzMML0NmeTg1GTmE3hTYP1Y1ahBvhp7Z2t5++SyfK2FIWYSSpwAehEQ9aRRG0QHGmKoHUEljNhBMwQjZgJR+BCrUPYrOmRAQ3AsFI+cr/4ssaypEePniD02MsowlPx/pNZ/DaVSQZYvzeMkCMuxWpcbRVXc5sYgJVmZKmtysgZt5AOK4qgUsm12k0+m8ZATPcRtEh684NiMzqnssmyqNxVcgTSSnm9BP/Cerj1S/bi2KO8fr0YY41Fovu2zxqgv7tiHgENyNpQGqyJnuTEwOq0RJfQCtA8ZhQ9tpSSWZbIiUJLBfipyUAQUwZNk68hx50uLTboQE0yq1gTBSQmSxxiO8wJj+F6zX5zVB8nkY28ZSKUlNJIveRJuOcoiofF3lsOevQEoUePdlXIAtI+HPpPa+i/7YALSGNCywmYGzuSnPQH5huzmzL5elrGFTRrNwAzGdpAU2+70d6qiJtSI/Yfxy/D6F01nI4CPnGhj6Q4ZLzoMA5ehT029hinFS7WcS04Pn8B7kDM1MyMmZER4qTF6hXO8F1tiCZVE6Xot4W2ZeUCTEIUQWJDWAyFOzdPnhX/dKumSeCwJa9Wka3qxeBXHcPryu4JBnhnes3p0yTHzPJSaTECv74/3/ADe5iY2LkQPXqC0GPrwkACmRpePE6a+mkmZS/bUA0XULNdRV+naLhkm4Xm+gaaadS3WouKcrmzDUVhoVbgyoubLrw8rQBUo5iTVtJqQX7aTSl9+V4ee7wYksonccsXDUhftAutMalvlmo7JGIte7VwEhnsjhUcOeFuSNGAqZXgRFb75TUeYqHl4KSCtj3QcB4b8+8g1MnAY5EbkQWqRCPdnMI0TBiajI2uQMtJUzZArFfKzyPetYs+1tijJwg9LjEUYRSQdnDolzPwU0umAcColijYFO82bBBqIWWHARSmH8LS3CjiISzMkKQ44kgHduvDc3hNmYICXaipYU2aOl4QV1LTIo+EOBIcJzz5m4Sn3oQosX/FXhbAcdx4DYiXJylteh9ri3oFG5sNo/w1Cpx57srsWgfR6IsAmFrXcc3tomW8hEhgSUyGLKUADzCQIwUGieYtYl/hWmm39cC1UeXUyNEH/30eOCxG4scO4PAvFWLi2FecHj1B6HFJxkr89hU0gkhNAUizWArDAGo2CR+NrItxXdhrnZUakZmpepN1FEgrPdsKrcHW5y6+pui0UT0qzLRXRrk/xt33SpKQMrQekG5dc/cbqlbEFQwrJQL5Oiz/4T6kp6+IFYAU6R9o90tDhabLxVUxLSlU8N0wrQM2m/1sC26q/mjlpaC5YUmlNEtC2WgZebqy6cuoOfQUcxAU52Zs5Ahg8uRDlhyjzsmkUfkjDy14u+YKUD169AShxyVULhY76MNvAfQTS3EANEJx6ZS1CuoiHfkCLVLA6nmLwvmyMUkjtXHzytzYgGzj0Kx689qVanCNJnmox2Lky7lAD4uh9PRKaUQeCT73Qdz66TiPY497PDkggPwhPP66RHztWGmgciOvKp+s2kfQPC3E5n7IqJAotCoD3Ng9KQUzJzT8FIbWEssYpIrrqCYoq/FdakS9TI15i2R3vNoV05SWtdueLDYW1eW5OQlpzfyqx5265713d7+FHj1B6HHp5wmANH7biPEEhYF19kAZzUhZSBqq+6L3nEMllhWGD4Jef8FnjdpgazULC1ybCnthskEzdzxrY9fWwWy3qkgIRWOtz+V9ADFDeYCu3k/dzk1DiitmnSCg69LOl+2IT8sT9yAxiGJV8p5trqHPT+vJp8ZnY6IdlM285BtqFAuDL4eEzPBdM7SU5vmHSSNX0YsptaAEZAZjKDbJSh2hrOzI1tfLZ0caPCu0J4LIhlmFlGtmXICLFfK77s+7rxOQnt2Tgx49QehxiWcH4zTR8MH/uQv82BJIgrJVa5GJGHZe+a4S27rBZXdmqxv6tPPluBaadZNBiiiFimMkZ+J8MIVGU+PTdh2dwk2AS/lUrXwb1h/WymuCX7zCbX+9nJPhSrkGKsv+ATzpJil9/brstfW3slFCNW0AKowYMsD9YUu3Ch/bvLwUjMBgI4eRQcINqcRN3QJLREOLoRp4qSSxmkEAYmg3lWtHnrUaOaaKRCOMU1omShvAtMsvp/S8m3DvgxWo6itMj54g9LgcNgnuYnz5CnggEUPcshGmwlsbXVqP38SQ0O7VjfdCu4YjmvdFrNbMeuCv79WctgDTpYr1hXp7uzwcWMOEL9UwhYHEqz6Ex1+HPTL2eIH0EEhACw5fvwPeKmBlilbRHqNMMbjr8paGQbAD9yTPRxrjVAxQE7ctPISgkxCPYd7qMv6kMQ7DxAQUHES3uSW4w6iiGqOifIPzKPxhsrHLouw5LsHFSP2H/eMH/lNXTOzRE4QelxOKkAGkG3Dve0boBxdKSaz9BcpGHkMneL7hziv2xvARQkrV2MkTgyrBbE0MKZDSym6SnbAGa337m5CxRw4bs5TE+h/jplTZ82HTKXYBaQ2tBvBTr0v7/tnFGHtU8I6IXgznM0mo6MFJ3PonEvgVK2gUMMTxPxavgiKJiJQoMrlQUG0bkJOwUWj7cAu4E0AlSybmGhV1Q5daNURglogCJvLstBWfomDgHfhnqvmDNkiwja6CDVaoTVKNDcGCbyGNwANZ+XnbctK9e9t3oaQePUHo8Sj3CgE8Abx6F/m+BAy251aimPV1w3Iqeb/Z1eQUq3MXvFHY2OHiN2rdAOtir2C325johDZwVGJEw01wlUc2W07YeBB096d/pIyck9LXPIQn3IKLSFjcJrV8niBrEtBIPH9HvF5TeyWyPx5hN2kNvGx2EDP8pYEMEOZlFXZ5N+Gyd5U23ss0CxAUPidhJjJ4drjHQtjaqY2T6eO1BEmdbttsFUQbN8s8KA0j8Pr9OPr7lxh60FsgPXqC0OPRowiPx7H3j0ivXiAlQJkOC6vRnq9qdzNrXFOaC1tc7QOfduqLapnildjWkMg3e9GRV1DH0ripXFMOQ8gTkw1uK4xG6x8AR2gckG7a4b5vvNCExaieOE8UzkdyUMYax4dw6zOXyn9vF3kNaKDmvptTxscUpbAV4HmWCYWpQs+NdiJn0IEZPPm5D60HRM0M54gEhKGkePIhwygT3rQjgKadRSU7u9kuvcnhi0ELlOHbcMIkXIpRpuORB3AxIv/RCaVXXGJjjdu1xHr0BKFHj21xR6n7HsbJ166gP0riAlAmXGu/EZYpdjgS2aonB0sfKiQR2qzK6t/JmXyvL/PBK6dWbWhm5Tld5mqspOoko5euqej+TnkEwwbC6CGQRuUR4P/9Mdz8KZXEeZ5X6ou2SBc35BcvmZaYhAzZDp1EvwVtKTwbwWVPbzgzZ9IcBvHttE3UgDR9U95yYit5zLnUYhDqcG0mVgFOaY4g0E2ivOflxFd7BQbsKZqB0fPGgeQucecNuOe+X5qIrZdSVR5dTnr0BKFHj9PHnQVFeCI+8rGRevUw80FkcTpSnCl0l0cruLNCEcxtmO0jr0k2ejYz2eEsMUAs2RJsZ6O58ASYABV6rhWoV6W2gUxlJUcqL8SrdzjcfiGqLAYZpwvFfK+iSKeGg1+8A/7VU9Aa5MLGFaV2sDVwAapZlo8nhoxiprTYfPucn82ga2GbMGfTMwS35BnaSFTQSCUTLnQ0dR7KJ4roUrye4nso6i0A81ZF+du4FBe7yr/ylnz4x+4ChmcB4x6fXJjfjNsyvh5XWPTssMdjrmY/iBuvvoHDOxZKn7ymxrIF115/0dCZsNpAAA+TCWWzqLs9Y6Upf5zjysYzsDaA/Sqq74UxNriNdPwAsqSloTs2wjqsjg1sEY2wZeVEMqf815bjkV/QeRa9aRD2C5AoTKjIbftOYnzLDvj0FTCSSMbMD8qEnM0nSk7r58w+qSYXUzVeuK30xpNV60V0iaoTJJ50qpmOKO0pBhJjuEZmOz7siKbWwPRSYRzTFEJVjy+gBQjXmrxx4YKiLjg+pc5Y7yr/hatx7O26tESRusJjj44g9DjjajbdhHsfXDG9LJHknE1W/57jwuyM8Kqv762IYAc8QwoQvBH859oAHrwv3fIVGOyma5WbbMNiUIOcO//laCbNOJfJorRIacColwifsnMhE7Tz7eBYiXQnU/7H+5E+bY28IqvCEQIWNJOyns4TiRlp1BKHFkEwZCEOYWS4l4IY/JRS491Am2iZxiBja0uqEzFsRm497fOZlQAgRUEvgW4wzo35WCPdiqYfbekKAOUFhmEEf6AkB5faWGNPDnr0BKGjN2d80JMEcz7yppPI71gASxSsoLLLvap3+Zzg+Dz7+ArWvq1WQl3GNzx5FLced5OsVa2sfx2klevxSMiNkQ/ascsww19H30QaxlE+RlohrxZMn7ObPvr3yzkZzuM5vyD2zlVSWXjadUn6+hFZxGSYoShOES2YTcyCLWcjIEKVG+CWyZ6SVTSHijgJmuRy85phaETNrKJZjZIYCLNw10/NmhsMKkw2NdNOS7AiUamZs5xtqdObD0jDWvnoKL60ns++1PXoCUKPKyVTr1voLqXnZ2P2Wbmv6sbnRDPOzO+Eja6xOBfBQ8MVYzsKabWgkcWK9W7oZTcpBJ2p4PPvmkEVbNobqZIjxYnMHhMKkiOgJH6rLoB4UkwS2NhLndv1gIBO4cEv31H65DWwzpP9EJIQVSan8lml1K7frwkTtWIX0bTIhlYK3K/gyFEdMhqnR7RjizVppBBGWWfsBhWuSUUiQnJAGjl2cqSuzQHNVBjrXE4Zj426DaGH1UxmUsoJTJm4/WocOlzPZy80evQEoccVc2NX9v5+HPu5XeVfXCItQIxU68uwrcJTgKndFHLW9tRcMbe1bCLVbB5x7KzK3ClKJglgjgqOQQwp1z42Wo2EiHhQSLXg9G0yjdB6AT7tRDrwlRdDPOlcbj5VFEm4+cZEfO2aypypEHkKOLdCFgL9pM2jkOAyT2HjrwlF9vZ9NVWK6M0mhdWNuluJbAQipKxF4Atd8H60cUTAeBSmnllwEUNHWrVQBz80RyLGJdJyDf3qr+Wn/WA9n73Q6NEThB5X4o1NANod+Io87VRJUVgAvvgGLhjI1mJXmps9mWCtQ8PSBkehOZFS2DGdfFhB+UYG2nd6VNuoqNUAICrsY3Pqv+4PBIU0Ko8L8esfxs2fgAsknnSekAoS0C6Hb14i3ZY1GTK1loQI4tit2FDk6s2VEY1/MslbtZwS+55bUqHPpVTWok7/wRn+mLQW2JATq0JmGJ2c6DA2OxuNONrWRgSugpHTpK/ZJLFpBNZS+ubPxy+vcQGnTnr06AlCjz2JIrxmPPrmXeiXd8QBwNgIE0Rr5qhTELcJR3KbOq0UgYqujZgz5ZRNIKdxFqRm1SYaAyBnlqmpdbXBtySCz9AkkGDJxoS5ZyIvgScsONxxPjeEKK98rpOEQqQbT+HWT0/Ac9fCmsQACMlmEaayuhGRCtsjQzbgvD7PFowfUjMNk06WoQFBfmJ6BnM041RMBjeJkM0YozbyB8sKCkcBeUIsWoJiUP/k9kSEsvHdgCqMS6RhBfzYDu75tbvK+dxjyXyXT+7RE4QeF3bhuRPIa40vzQQGVUphqzMotvp/rVtSO1OPqcg34xtJmnMTIkuOYZzOKk9tLTDL2wX7Z2FDDroR/TfJBMa2CFP7GYY18jpB/+DEcNOzCOS7ziNh8bwKJxHftgCvApUNEzCipvf7m6/AvkPZCGL1TwjfIVovJjp9VXO6YHV6bLzAKJ5G9ADbTMf9ONvR2vB56nOpGXaElow5t/YSms9YXmJYI98HDS8SwGfvXeSgIxo9eoLQ48KiCNfig2/eVf4PA9NiUiT2fm3VHUDVwY/iCPVVbOOxqUIq9LWFTSOn+ho5vlclvZmYkhpLgEZNT9FRsJ2dbx2cYAJKiC6PtmtNjeYBHFIebheQnn0JLcQVPTiJm//GAHzhCnklYAEEvuCGLnH5p/w7lmLrIUhc1+Sq8g+nlhGj9EFVYnRzJgNoqKBgEF05N6xBw99lHpyBvMjcqH02QolU8FEIBkwzagwbXGr6VQbyAkwr5e88gPe/D3tL84A9OejRE4Qee2AlSt+yAh5M4FBNceeOfWSUZQ7z5XM/QnrboHDOGmvg+ZKnMEO5FRwuEwkIwkzzDSqSJZXrqF7Z6GYTFNmG4ipewrSeCIvPOjXc+jfO9djj+UINZDnXM5ZgelGyfzP4Y8yw/VhMmwFWK0jlfQJFlgIgIUdDgyok4N+fvwCdueASWVP2xzDF4uMT3sqoQkstc7VOTWzR3TAkCU1yUzQ42E5lNPLNeSktTlLvvh/6FxeQmPhYEYMZo7JHj54g9LgwJUoWMOzHkT/IwA8uwJTJPNfXT4zccpfMpeHLdA0Fd0Lg5qYTK1rjHjQGRj4pEefmo0OgNtn2nKn8TqONG/tWISLMNgsb08OQ9cLfncSTztnY4zaDpnN1/xPIJ3DsS3fAz14p72JCFAKh1E88BSVVIeWNQrVu4GqQoqhGxMb2MIypEmCyxI3RkKk1WjIexPw7jcZgYls8e34Xkg6GSQa2gkjOQVFIDgFXVkScmGCWnncQxx/C3iYmqqMIPXqC0OOiLD4T13z9mhXyx5Im9TiSwdRADTqgQFqUZqoIc5mEKDTsO3jr5Bif04zfFa/GuVxisB/OEnJW6/EQJRUYSYx0mmW1up5ee1gjrxbiMz853f+Pz/XY4zwxONuNSADvACR8wg0D8x15+vQp1wlQKgpXoJW9akWq6q7Mck5Z/LkYzQ/i5tp8z3XuRCW9qJu6f6H2zE1jTzSmG0V22foS8oyy2o3XlgLkyNBWVyLFTxg+fbl2BY07TIuT1H+4Gkf/o/YeMbFHj54g9NgbKAKAdADH3ztK37sAkiaFAVTif0WkoSkoGhER874vVR/sHIbT7YcKlWbZGSp7PrQpZiBr+EH1ZmggcSES3Vp0XdbprhtMcvMnjlQepNsfwJNuwoSu7FVYN90J5JPY/bod8ZNHaU2m5PLUcfLPhaaa8QGx7X/UhMnSA86YfnQbcMgZBuKGWKJm0lDu2JAdaYpaCfZ2tOfaaGMdfq2IQVRYRG1LxOsoIBtS1W9GFQArHYxhV/mBlYZvbvKVHj16gtCjx0ZkAXwAq1fvQvcO4AAhIxD+WsU7wG0OiA0l5rBpYzaqbpvNfFyhXM5F6C8YO6WgoijXVTDwobx2ag1/Gp0c2USe5yUFqlb1tSRSBtZLpFt2uPy62l3Zc3BP6ZU/jINPGYCvXE/SAamVRObG5zc3wyiUFL01gh6S8UaMo6BG5WCeN6kZn2ytlMXNjNQJsGxIg56xqCgvKEg/zyzGFa/G+s5s6JZojtQmIfJSKa2J77oeh//wEvRb6NGjJwg9LiiKIADpSfjQ0RX4L4dJRqZt/SNU+VGrttkaNBNT3rK92aLPtsibCRyRPmlQZXpkhlE0ASWrMkOLgY2QUjVpihbWnCygwy5SjntYI48JeK5w8E/hAoknPZa4u3y8RHzzEnz8SI1AA+g0fluWARAgk8jGdanqGNvonylTmslhVC5s5JXM36kRz6Q3clQSFhm/NBnhdfqKZGrNUTkzkFusm8TQ6lD4bMl4DVNaUzGvyJGor52mqYXFLvVHp3TyVXuQmNijR08Q+n68d1GEDL1+hXwoTeNyudVIbMbZyz7sCIGYgjmwT0FEkZ66YU3NChNeiOR537gT/bdBaojzpKM+jVt4DlHzX2pMiDTXWpxIFeOC6dpTxJ17jbQmYHgOMJ7CTU9P4D9eUWtocmusjpc2kjirrgFPjkqzyPUOFaAEmxrwBG5+zm0KtRAU6SYetkHLfKAUqAZqD6l6KBQIQrPxxzqimqHGesPaJqf5dphmt1iYkx2m7PJ5j8d996MrJvboCUKPPRZ7ckGqKMJ1OPqhFfidCyTaxuxVXzOWBglJaihhzcfkTJrXB/ObkcbWNYABbNB8fs63uRlRMu4FMoTCoXJOjj52+I3LZP04BDKxWCuvBw5/ZxcH/zz3EIpwd83kMLxkCV6VAbEZEnGlSLr8pe2Pim6dDHhAy1u02cD5KAe3ERyjbwb8PLZVv9tAMyZyLp/M5lpxVKAx8VKQa5pkmdv0hzZh02ptiokAx4W42AV+fh+O3NWJiT16gtCjx2NHEdLHkL9vBb1rqbQAJodlud1f3fhVIOBJ64Ay+WTTPard7LIrKzTCqzwv26wiyBqw2fbqC2dN/3mdq8hPCwlHC5dX4bxIqIwSDjRV6akgX4hDZrrz9j1yn1X04ORwyxcvmf7PXWCVlFIwXYZZH1o17lbPbPyafThFjYFz4HkEd2Qwnjla8S+41UJsPriBk0srT19pNvdFoTH0nAFs5fPQjbvMpaO9DJ1jEbkp9WpToTBO75FGYHet/Ly9nKj36HEOi74ePc79RjRp+9/ypTvAv11Ba7Fuki3ly1X1gtRx1L81spxqrRvq1kBRm49Eblm7pRaAYaVJqH1G4lx1SXVDwpaC1t82jvVNP88LcTEq/60ljvz0xaw4vW6+bd8p5rcskT5thFYSBjamS2o9mRwZKnwNP2cuWOFTA+BMTLv2gBgTtSCSVTdxBemKKiohJ6KqVUR2A7BIKkULQTReEXTdDSqFDxZMoLjFE8yzz3GJYXkC+r6r9IGv6OhBj44g9OhxZlnnKCD9Do78xC70G0ukxSSiF8zy4KY4bDaQGQxsWga+KzgpMfScGSvO2W4yE+vxTSXbHqAg45tnOj01DSHD/j95ATrxXwiMfjrlH0Imb9c5Fk86k3udQD6Z8GX7kD5trXElaaijhqzakIqYvdpWQLFkjt0ipyfmIHkQXDOiDxK8Ug9wg32XcbJx7qBohlyV8Bigo0Zwqfmuw+9AJKSS6AmZGRkZcwYLIxGVzrBI4LCL/KGHlV9cNST6nd6jIwg9epwFinASN33hEsNPj8DYUACtZHPgoNlUnKU2qwxBNqZAQdnOJBRNbcd2neoYGNEGhp9NffXkvWeTVqAnHq2qnzfvtxoD2Ical0jLXeHL9uHQD1yMyrPwH/QAbn7iPvI3E3iroFHgUGWSAyBQTqNYpwdMsYL+wck4DeAEvimHc/ss+SZrY4dqN1+Ya2b0ayBaQ6h5ic9o0TW9guJXQAN+/MIpyUFFOapcA31ypWk8WdurfIcPE//86nzouzt60KMjCD16nAMUYR+O/8yK+oUlMYAaZ4w1mNjipohR8E+MJMTAmAtPkXKrsW+95eDIOMk9GucAwSRo2vBy+7pwF8OYHOgRJiFmTAaQk01QYn7+h/D46y4SikACOsDh/78DPnmE1rkkB74QMBgYRnVB2nhqVCdUQACmU5laUh+aCcfmu2mkr6KpVgP+EMXqQQ0Z1PQRFIiTUDbUwL0UZJTGgAiRU0Iwdynwd/Vcb3r8uASXJ5B/89350Pf2scYePUHo0eMcbkx50ItHaYSQTDwPhLLX4GDLTqDPwFU8gT6GtwXfVaj8AtPQZxbQ+u3Mkwl7Sh1/C+LGdKtgELEo3QDjmtFACcpII7ReIH3S9dz3dedagvlRogdZOPgUIT93d+oRDLW690OdEiffrNkkB1UjIsXziWjn1Nhc2nmsioepchNsqsUFmYA4ReBHLldRVFTT1Nx6iDOL58bCQTYOmcufIppJjTry2OYnJdHI4ggqS8/7TGCFPtbYoycIPXqcOxThqvWxX1kTP7bkMAga6ypv5EMG6f/guNiY+sHdIJsNkA4ZR1vpOZKgWUnLIKebmErvOcm1dM1zWCWTmdwGFPeu1q/AK2pZxlOg9LRGzgS/7iRu+ZO4wGOPBLRLPm+p9AQRY8XXGfQA6oabWG2aps9nj0HQiYhOiXPiZ5Cnnk0+bknEpufFdoNdA+UaUZHdnl7S5hkja1KNrHYgrTIaQ9nEZrbWEo0fq1kPafogGRqXHBYr4D9cg6M/f1dvLfToCUKPHue8iiW0esmI/EBiGkCqdXFs/QE5d93DTGwnlHrEZtLAOg/fqDi29IC68TG0GQL4X10GFLsdcXJycqeKfYcGOLDqOKQN44B0bSJeSEB3X4A2gwox8RRu+X8l8B+tqRHCsO2zBBlhqkojRwXDdjYhVNqBkBhbFHQzJh9R1RZPwQY32vIhGAyd6POoqp4RMxfqagBFTz0i4jOfiW3aW3IL6QwoAWkNPEDl5wngszty0KMnCD16nNPqNQNI+/GhP1gLP7wAkur4QFm1ue1ZpUrMZbyRbhbUYMjmqhjSAIegWZQUJ2g8bv0VZlZ20SZLQhLn+ohVAMmrU862JvrmOnH6s712ea20Qh4H8Nm7uPWznzOhK8MF+Q7IOxZI+wXkxDRJCzcJFA3Otya/OGEMxTdLDUHTnJ2jSJJNQjSEDXO8nL6rVKWN53utZATCqnNQsQwiQkl1qkXWyoibftXGgGx4wVGjYDPuRNOKRqj+vqIreQEOu1q/Zj+O/C+UZKvf0T16gtCjxzkuZqflfPgXK+hjnIyc5GZNoSVgVWEgtLElJbaVbLvRVGQgvq6gMDqpxnJ4yjeSj8uDblAYNf01g6tr33pGrptyGfdvCKgCJeSEtCPi23Q6sYZzhx4MBPIJPPmvDuAXrZRXAgcfXWQgEsraOqJnSiztEtVvaq45EKpwmdhRIDvS6AZztKHFEuzB7ZFpLoEUBlUcG2i9wSUbZ7CNX9Yy8rHH1uBTmuEZGsDFCnrvKZx8dScm9ugJQo8rsLi/sCjCARx6zxr6geVEec9A1BYKowrk6TY9rx5t4w0+CvH1oitx1FtAmxzUrSRMStKMoJJrAsw8JGZs/40RyOD8EJwJyWHFvF4Cf/kUDv4fRYL5fKEIEj5vkZjvIDBUa2pVOIRoOBunuxqEVqa4FTrapGbWZC4mBqSD/VHa2H0tGqzGfRURJh/UpIzYmBohaSlFSfoYvjfKrwOT36TLZrtC5IStJCSuqTu730KPniD0uCKr+gv8fnmaMlx+xwr6YAIGkzuK1speUnr1p5m9U7PJMyABdYPJ7Yx8YNS33gyeJdjoYjJdgMZHwMh5dY5fBlYbeTIS5Xzj0pZ8jEhMLxSwPB/fQ0UPRrzny3bAz1lDK5JD9DnIpgeQorCTSUXHtgFNQMlFhJqLqBllcLtk7/wUWUlFt04GO+8wQTHnmoQ3pDMTYY4MqpOrMu2CBnFo3UPDNeBpSvsBNC6QFrvIv3AgH/k3hcfRiYk9eoLQo8d5RBEEIF2NDxzJxHcPYJpEBl2XHw3wq2C1PJ9r25ypj8lA7a8zuipBLWRQnCBVZxdtu6gQuUoSwLZ+bKYseJpEi+32GYUTpLTWuF6Cn7Gbbnv2uUYRfKzxpk8E8ZIRyJCS7eQmSuDncfo4xfoiTGf4uXD3DP84czfEpv9g59RJhWqpI8Yy9CSiUUOsWEL8DuydYvI34z00/hsNACSyGV6V23vaQSiRXHM8sSt8becc9OgJQo8eFxhF+Ghev2ENHB3IQVKum0IcT2OYbddsOt4dmtRwEILPjicdZIOXkFRjGVz+4s6F0WTAd6XJgwBuFYzGlFLcKrbD+APGJCMDovI3CZ+wH+dYPImA1hyePzDdmKm1SU/G8QXbtJ2TMbNCpstGc6Pdr7moUdi6S8IhMnBEwrip7Pt11MWNm4wjuRWxmBgDdOOucC1wDoxZrhkSHrr1syctlgjlhdKwK77+Whz6nYrE9Nu2R08QevS4QCjCzfjgcRHfmdzMV5jGyuTOQK2pT/1fswkwGTu9LVY500NsMhQyEgzhSUUExunGAOSGDzUNkLBNVa3zM0O/vqo3wmlyaZTWS6VPX6X1c8+VeFIda9xdPPkzCf7dUXlNTTLLjFlUHUMkkScBKjq5LyI5PoNQN3YEIGU6MWnDttkzAgaySASBnBZo31PMsGp213hryFS2GT0bGkYI0LJGaaOsE1KV3XacrccEiFyIie9baXipgHRH5x306AlCjx4fd+M5l4TGLIDLvHrDCviDgRymn7V1vRXbybUSIMaxetvsNLf6M4JbeUhCQKAj/h3A6SCDUDdP37S4RXAnnB/K9rPppXIArTdFmAtPP62hDOF5wi1PxrkRTyIApHX+0wN5dSaUozZyHfVTyZTq500TIXPTNjlu3vKefki+XAbZxafCIEQs4NG0iazl4RoU8+HSViQZDWehVWZolC43rl6F5GX6jGo6WfX9BiSeIl5wA+65DwDuvDTRA2Jz2KdHj54g9Divlf85RRGIex8cxe9ImhQFqj6+5v8rO01KQUs/lvRxKQxJw3ZVn3ZCn1OT3eCHOlUXxXYcT/e/SmpGGO3YgxiQTzm4NkMhxzGXbCdD4xJ44op40Tk6x1kA78X6J0bp95bigmT2LUNFLbHuttUWi20l31A3snMFK4kxtH+8oi90RhORbJO36MgV0YhpoCVyDcJ0hSE5VfDZkz5uoX+4XbhfAp5DMrh7BInpYqi1g7Q4Bf3XV+VDP3bXpd1a2BwM6dHjbCqOHj0uwiqWfg9Y/Eke/MUF+LkraCVhCOMMNl4Q3fzm9WXlxJldb5yBb2rQlquA0AffUEuOhLjqaEjICH3NdML2e6r20+PmpfhO7iyoRORF5l8iDv+GzlKQpzoNrnHwywYuvn+FvAKQYiLUAPRBf+K0KoPaAirUpEoIo48K7o6Bq2HfjUtQx29RZi8dxhtD1d9kqeUEKbQpLEkxXoELIrGMysR8IlqBsX6jTONuxl+8Gofeqi6K1KNHRxB6XNx4OrALpRdkaC2V2bo4qx771mLLS4hbYmXT182KNKfIGTG+EdoJOsiFJ4CW4yDnPeQg6CdsOY6mNKUpAfp8vdrHuWpwXmBYrojbz1HGPwpIA4YfHZF/eyAXRCGCWkJEm+QwDYomVZJttHUmhIRSKhLZcrJIVpMxNDt2Dokay/dSJxMqa1N1PLFYN84UJNB4ZiEkAggES7Vuj1LlGtRvRK15o/EuCYF5iTSslP91SQ4uJnpA9BZBj54g9LjSEaAy3peWOPyLAn52h2kycvKZfJc/sMWd7WYQCuK5QJLx2qnQha7GUEK7XwvBMhAGjdcdXNlJhpIRENVQ+eVVd6x841RE3EOdBzispHUi/6pw218/R2OPiTh0YhRekyRm4wM4riIijCtW221gaz/G5zlJYIa8RKxGaJ0ug7tmfIWoZMho6eQGT4zJWzggNb4dfjKpLai6msNvrj7mKf8bgGGF/EGJLznf6paPDgCaXVA9evQEocdZLChnk1TwIicc07aR8qvXyCOA5Cg0Te5/4tfJCIIN4T1A3Ns25VZEN9o3yzX/ScRRver2iFDhBh1Cq7kZGYvFETIhOZfCNkPvwxuHgvTpQ0iDkNbUi4RP2cHZjz2OAtIODvy7lfRbC3AJaFSYVZzmD5JPXxjU4uV6s+kSRJaNGNZJiGp2lQXEjI62uJTNO8PaRVVjwr8FIRbt9SxnzqZRAqLUTFwoJneF15AQlBJnJNMyJkFKA4aUiVdejcOHsPdaCx1F6NEThB4XJanYVi1d0KqlwOHDYjz+yxn66X3gwMlxsG0VbNIEGv66b7NRNtjBbSO6yTd1H4xroAR/X7AdzaseD2E88jTl6ga3wbZlxe5/kyQMK2i9AD5nxP1ferZjj54GveeUgFdWKB/KxvIjELUnpOyHZTLIahOxWNIzEEJb7kJr3VxRioq72BQHDdQxG+eAE0AbJ4A+3qLIl5hPRsxaQM04Y4VCJpuupbhYQ+/8cNa/2mN+Cx1F6NEz1B49KqnuIdz0WTtIvyxiqSpnRDZa/7Xp4OI5sioxztVV2eP5Dh3b5S2NMTyA29dqRf+CSWpJ1R0w6im1HX01SoOm40BuA8PzAAyCfn/Q6rOAex+G1/Nncl7Lzvkpi11+9FeX4p9bMa8BpHgiAiWQPh3AgGFE6ejNPcvIl/LHanZO7RXalwrYzMyRqZIdyY2FStIWn42IDgSxq3BpWPsidLAWSNzF+IUHcOzn6nV4Ca/jPZno0RGEHpdXkkhgvAsYrsbxtwr40SXSMJW6iMTDonfDWX0aPAQYLJvjvDy98uWmBKBveqEq1fxxCu5DNXExc6CJChe8DmM7wuSXKt3R7IXZoBkEMKylcUD602NaPvfcoQjv2k3Sy2emmJYcaAt6xACdMIpTmSKhnx7/s5WyqgqFVSWR9HHKivRwi35F/V4VlRabhCR8t5CLHoW5U5Pnrl2p2D2Z3nvcQRrWxI+X5OBS91voyUGPjiD0OK/XwEVbZAq8q1O45U8syLcJuibDS23ORgpN0AhspXxj7S6ZPLLP4rfPjz+MzoGb1HhI1KTkzziH7xub7aGxtTEnWZqHg2ZqUMHWaMo07h2QngEcOlJ+ezZjjwSQ1rz1vy+Az9lVXoMTimBjhYQLBRgw40UpQ8pgUwDtBwjnnH5+5i2b0GgIU4v1CNr3sDHQ+KVx+4IV3pDxn/VlFaEYVa3F3V2Nf+4aHH/X2Z7jHj06gtDjco2LLqpSq+X9OPIHI/RDCyTvB888AGpVOZWFOm2Ga/r8G0ZPRpNrtPg2kwz/u8IOKVMjjLqIvhVXmFuMck+tNLDCOCBbN2WM5Dgw3ZSZv5mnaXo81nucwEjhNc35NA9qTwiomPAI0f2R8bzOiJ+NGFIEduKZLGJYU9LGCNCYWBOi4iKFeQrGIEQ1+7Ibgirb3MG1H6frJi+Zhqz02mtx/Pd6ctCjR0cQeuz9LCVNf9z0iSsOv5WA68ZpdyI3OtRee5pWwZxzENuylT8gH2k0Rj19mqHu0skmDxS0/Wu1HeR1QkLh6n+uqsg5bBHH8hrHwSDNSJtAPDnk4ZnAPe8+m00sgCXLEbf+eoI+Y0WtMblpBk5GReV9AoSBK8E4c7CFB7Ax+qgW2WGjlxD4GWRsTCDkShvL05wNsfFJN9onAsWJPjJNW+SBHEbpDx/S4pk34P0fw1nwPHr06AhCjx4XEEUgjr9XwA8OSJMddN3ii4B+VpxOgJAYjZXgggbBDbA8phb9VPV5UslMfFafJrQzE1uYMexS4EPUDyARqh4HdczukXLxoPwXDBcpIQ/iNWuun3+2KIJLW2N3wPgabgBHaly2Gawd48bdICGzd6ijjnV8EQFRqBMkiqhCNGMCAr2j8VmYdLAVlQ9iIhHbSY6CuFR0y2Wo0y0EKOqFj8P7P4pWQ6tHjx49QeixV+OO0j5+WOPr1hg/siASiWyufhMr0MSUjUyYEOD9Slj0vrgCidH60VJbATeyvq6NILqnQFM1x81SzrqfSHmy9kUrkGQyiiEhqVQ9hffFsIJWifzSFW79m3Uc9CxObRbAI+BP7FLvXogDwWx+izHHCvbJDSJATxXi7w3LKaiM6ImBkREZRw6dPOojBt7+kaKjRpxxVaN9wODrwNbke3YxWIowLsXFWvjPL8tH/v0lPrXQo0dPEHpcWVHc8/g4HH/vivoXCUwya8RN0aF2p3ZSm9sOeI/cnRrZsO8ZhXe0ydhkqV9NdrjQ4a2sD+gC48jjjPGvBnL3X9cfqdEVKP8JA6hXCE+49o6zEE8qe+xwK44+TPG70zSBobk5s2dQMt2HMF+4+apT7hF+ojgG6hV9cyC1qvfvcWoRTW9M0lQT3CRralHME7R2TKF5K5NgoMsxpJE8uRLvKNdZRw569OgJQo9LLCSAu/nEv9yF3pvIhYoddKNhYCV7u2kRxa2w1uokUkrGxM9wR0POfImrlTEjHk6ASFYR5yzE4cWoImyOjZpgDzXsSlo2Enh8DL+dPlnWRKzLGNbAaoHh6WPa9w/vPMuxR0woBJfY/yO70HsHpQWLxYSiN1aY5NBpN9GWNZoC8mKwfiMpXcSZslstIDoyNizOwD+oXBGqUU+cCzNZXpMrAgIbfyxfTl5gGNbSD16ND7xdl7ZbY48ePUHocWVG7ZnfgPvvy8J3DhDNQlnactG2I3Sx+vfy3TeiumE5dN7sdQ5WJJulh83KNZtOUEecsQRoaQ5tzmFz5NF9HeqBsanoJ3xinA72a4RPuAGlVXA2KALxx/dTeNVQPl2xuFYUcZroGkXgOmvWjomf0aWuOT+RCJwCk5cO6orVj8HHLRk3/GIBTjUzFKFlZAlJaFkwdEqs7QORaTFC99yv4cXqokI9evQEocclHVlA+ijGf71C/t0lMJDKm5z29t/tOCFiXe59coaRPtG9gLmlirYqtkLum3oMG1o/hnQE90nOBi3JIKtEG/NT9TdwaD9laD0gPW2V1v+kJk9niSKkJcYfWjH//gJcAMq11T/lTSy5C7FVU9ofGM66Ez6NeFlRCHKeNjSJRHS8LC9HuRWHTSPU72/KCXJFbwrWM/lxci7YTFDFQ3wk7rgJ7z+GbuXco0dPEHpc8igCD+L4Q2um70jmJqiAUOfGW6Ah+29xL5wnErUX0RLytLEJMuoFMCIW04+TSTIUH8ZYFjciB87Bn0SJKjdQIdtwKaFQtacRyAS+Wrj5xnOAIpA4/hDEf5GYCqnf2zHW+4/dAs6RDTZJlBCOKognmHOz2hHFxs/YpkaypwJy2euaeLAxbGLxj4hIUCubWEZQ8xJp2JXe8of5ujddBoqJPXr0BKHHhdyLT1uSX+wDGwWkP87X/9td6NeWSAuAeYv6IGYew22tGsp8WX3se7IjBZXK39ahCmz5KjYYpYjnVtHCLDEIffOgBuyDFuZnNPsqbGqAzMjjQvyENYcXnwPxpGKzzR9eYf07g7AAkIMBc1VWRGPEpDbNYeQZwGcFGjRHDKDCaSmRfq7in1RLGg3mUZtIUUWDHP3JRcp5BNZZ+pan4127/Xbv0aMnCD0efWKg2X665+LpeNduTrx9JHOCSx1rXrEGz0cp1Ou1oizTAXJtAkUZIOcatBMSdTNsNQ/aEUblbFW3CQZlNfpHOWfknAsbHybwhIAsVA3jpuePDIJppbxOwpft4uBfLFjFcIZffKnBD52Q9MrENr1yAIQOpdTEQNzwbSJaZcW5F0YithtgBTEpRlXLisZos6GU6IJXDCiPtrw8gHGBNGTw3xzA4V/qxMQePXqC0OPRxWNNBi4KulA2wnRgPPJfR+nnF8Igadx+WNHVL5guhS0kNiGMrzjXcUaZq9TsVZO8kp1vS3NdAG0v8mvVPdEf3DCZYQITQdinVs3TPkwlcgnyhbeb6uRZoQg8jsWP70LvHsDBRalahKU9M8EQqwodBc2H+p1UUmbbVmAQu+aGLbYIU6HcsMye5SqKZl3N9WL/zgkY1tDxtdZ3dGJijx49Qehx5kjChX7uY36fUellIzGSTAgbaa1inWPoNsUuHEDj2UNSdF6c5xcMNgBVkFFZp8FaFNwGo5tgcBBUsJ+2DdO5/JPCcXGJzGId/6vqijRXQ6QVtBrAv/wC3PJFNXk6CxQhPQWHTpD6nhRVqGtSwPlcARo7C8WEiD7F4EKMbOSvWfUphC2ajGUMUrLPbqTEeTpbxKUQkJiYzE3PlwamJOrbr8LRe9CJiT167OlFvsflec1ckKqskMvyKRz8yR3wb+1SayKlwpYvAwmteXGcIoiDcjmO5GnbXeCjc07IQ80aVF9bQe7HxJe80G6Aeyk6IDKK/DUbrU87ULFCDqhHXgDLDP3WoOWfB96/yzM026q50/247XFXYfydBB4cOQlV1aQrKBPS2jXR+8IOurhhF/JiRAs04zOYwmJUZ5Sfc7GML1QVZLeFLGrWM8fOmnwUAStSeQEuVsI7lsKfBw6dwqXjt9CRjh4dQehxySUC3AsL2Ai8Yg2tk9kk0VrVNlaH0EsPpku1yZAwUyfa+EQBPrDHTcmBcxHKhl2tDAKfwPby0JcP9gZh/L+F2VuPAW1JV0RCBUVIn7HC+isI5LvOEkW4AYc+khO/d5iObPTD8HFNmoiU/8yHR2RsDpNV5oxIyEj0jD4NjkAEayxV60a5/WXhPLp8NgJ/Ycr8nHeSwTyK30IcOnF391vo0aMjCD0uWqVzQZKGiiKc5MF/uw/pS9fQSsCi9XdsbX8rmVCl+GdC4etnf/zcKdI1DFSZ+LWjMY3cBUkgTdP6xKbD4fx0+TTDlHHIcgU6ru9YgURvnSjyAsCcgATo2KBTfw748FGcodtjRREewM1P3E/+ZhJvHYEMKjXW2iiWiOEc+aGHyYdyJhg+L0r/IqPxc24QE5ewhOEnYCREyjsJ1SK7JAmmb4EEAeOSw3IlvWlHH/j7dwHDc/pYY48eHUHocUHjgk8/3F22irXWLx+pk5y2e8l8GHyTrx4AbDdlV/2z/v5sp4wWzPDnWiNg3kMnGuqd1+aRhV8FkBQ3UUtQbDogpgCIio9yT4mSKI3QOIC3rLnvG86mOq7qitfh2L0Q/uXAlFASDZsrkDg7SU4BCUQBky1oVKHkuY9kfgrk9hqFZQzVdCBmyYERH3PwdPBzowSmUfm+UXyRAD67Iwc9evQEocfljxg9BxjvAoZrcO87s/DDAzgAHOkTis1m5DOKm5+8Jgom38ygmZDhMr318dGFsG5YQvFhlLXKGQwIjGwntaRGtcTIDTVG24Hhm5/mrAikNZEJ/H9P4LanwT0tzyTy5NHAN66Q70ngMiGNpg/FVuRB9HNnglIqhgfKZXOvro9ts0ThhDofAdvVk4IUMxBkIuTumjFDFXIegGFNvOYA7vljdGJijx49Qehx5cSzS+PgQeWXraEPJWiocjwmYBTmBm06AD5p0DLj27aAIQsFGjAX6DKTWDdvcy1sZiHYCAiXhEMbHEIfq4iv45kGfBaAnFXY9gwyS+OAdP2C49ecjXhS2UQH4siHk/DaBROjsHTDhiAaVUPaEtKqHfp45uzcgo03k9MfY/ch2l2aATWCP3Y7ITEhSHmBtFhB/+vh/NBrS7LUk4MePXqC0ONKQSHKZpYej2PvF/W6wVgFoTeOqLo3gw0QzJiYzKXRuv0qaskBDq+IgJW0ZbeLo3opCAPZ5J0yJNHIeGqNhohciYCKUtFB3dFa8RFyCFoCaS2NBP+h8ORPrcqTZ4oi3A6kAYsf2EW+ZyAX0wabDA5pCJpxM6/FPn0TZ4qOjsWdMihPTFCPXCyqTj6oIC5R2ppOYsSsJcTwHgnkWnrR43Hf/ejExB49eoLQ4zGH9shrnE1kATyZ9foR+QMDMMCMhOEaxsH/x8iHMUkoG5XMj6nq+Xtrwst4tk5GaKH3tk0QRvrIZqeaz4eqwQ0iduA5UVYj4hyhdWYiD0jXZq5feDbJG4F8B5CIe+4j+boEJnN7nllBOz8xkBZrUkaECQPNzKr8fAWZaaRIuiiOjDMSSLCObIysapIyLpUWK+mnX4Ej/777LfTocRlUgz16nEWGMhAYT+LWr91HvHoFrSEO1RchhU3Y5wDcmHHahXP4rd8OjCiDPl425Js23XmogcpN07FkKQZDMKLghKMFW25Jq6rZZAjl/fMAICf9zeV49M313JzBOS1vfP31a17zjgR+QoYqKmEO1jAjSjNsajsDEIk0l6KcVCqKXkI8erLOhUyvbfOfBj5EMmiblIDS9E56cBQ+az+O/IE696BHj44g9LiiIwvgw9j3AyvingQOonLwD7LkoLYbGGABm59naxQQ+HFGIAw7HNruuVrfAkX3SEa/Jt+Bubkrt0qLbCUUEMyfInZTVQfLv5K4QOZL/gBP2wcEAcnHVikIQCLu/6iY/1ViKsMVhYAYkwAVM6Tg0TR1DSacptFoZmz/tK0DU5qspMMcTZurRKaLWzAoUZVn5QFpAPhdJTnofgs9evQEoceVHHUzezz++P4MfddQtvQonNNMHYT/oW53mtIMzQV3FLQPUhQuar0WIvm+HlB2EmHojzcyz1v0gzca67PEYkNugk02Awy71GqB9MxPwsN/r/I0zibxWma+ca3x8AAOkjlLCKQ4zWv6Ni53s2TVRGQ83wyYQ0zFYtOhfFTOP1thidooZfNKeVBarKA/XGjfqzsxsUePniD06NFsZg/mk9+/i/E9C2EAMEq50edH8DMIJblYzYjJmTZB0D2w7YwuB1BuG+PZMaAG8ApXAYHghh5yJfOlUCRz0/+pJCl10t84FCULyA5zcIQk6nnCUx539ijCkQ+TekOaCAFZwSsB2T0TxBkUQjVKiYltclXQHDNhjGOPSIXtSDXJkzY8sbL9fkDiWnwB8cedmNijR08QevRoN7Mn4iMfy8rfnuiNfE2N7dYUqLLm6Xq+cQyvHVFUaLrD1ftshCAMM1bT6I3dyQmREhrjJRvCVCs+BMRRweZl3N4Jc8kAAlIalVcLpaetsfrqc4EinMqn3rhC/vCkN2HqA37+ghelCT0VUgFlrRIr+Gu3gmQ48zTLKpOmnLd9OPuOpn+OS3Cxgv7LAXzg7jPlXfTo0aMnCD0u3yQhC+B+XPsjp5B/e0EOEMcK60toK//g1BiwgWDB5AI/cZJBEnJ2s6XG/Qmhb35ababozBg2PMETDUtNWttqohVSKp+JUOQrEiTSmhoJfNUJPOmTcIZujwR0N5CuxoePUHpDHCVtDiL4NMSxRJpKcv20YQpEDIiJgp+0IoCj6OPgZ8xGHUUgjcDDuxq/5UzNqnr06NEThB6XdxRI/D2noPxiIFFB+LdWq+1kgVkfVYvC4rEQWAq1AlbcyeXPryoI5usc2HpofJpMwGlKMBzNsOORJp+hUFe7/XOezf/TOvq1X+9AA9M4kfYev8DizrOB26sg1S6G714jHx/EAVCOqpBGGKxy0MFoSihzkq10RDGM0ExDIUAzYpBshosqSUFPCnmBNIzA91yDI7/diYk9evQEocclW+Sf98gC0q/jgz91EvltO+QAYuQGi4Bh2NEbAmoaDb4NxQmGymOwrU0tAiHTPgheC1EbwVwIgejh0E41yrbYFBGH0NNHdIUMnwsufzysqXUiv3QXB/88zxxFyADS1fjAEUhvWExMiByPIXIFCJ9EoFlWFrGp4CmhbdfEXBZb7TkPLAYK1CAOI/KRHa1eoW6P3KNHTxB6XNIV/vnOQASAnw+sR6UXjTAjRNt4Kqve0YLqGOjIAOvmFHwUpuzDpyFY0QV6O6Ih2tVRRkYrZyNHNIOQZhEtf6W6yTY0vZQaPoTbLBsAUZKWiRQoQIlpCaRvOtvvTgAXGF+/Zj6cyAXB3OZ+wU8BkzqlHVSkJYTUixURoFwSQmxUJh2akNEOaqMiIaXM4U7i+AfRNQ969OgJQo8eHydJGAWka3Do51bKP7XIHCCNdeOusrwskr6gkAnkrA2kANnHGBu+QEUA6KOTDUJRmxtSUB0qNkIKyYzYkBbFWhuXR7CVPWjkmRnGJ1mUHDi5QYbhyGGlvE7U39zFzZ93lijCQHzwuIjXDEhhjHBqAiiYSrmnooyToYqqmNx0bdG0yVQzIEK6zXW11kgUgHGptFhDv7rMz3zjHlRM5Dl6TI8ePUHo0eN8RMbw0jW1IkQbQ6ySxiZEOBWw8+lHmyqQI9cM/X80DgytcLI/f9rEs08gIrgSFxJkHYP08UHDKUJrwpIDVtKlMw4CH4DNVECxnhw4LMD0Ip3dPT5OugjLN64wvieBSxphMTsPA7M2iPUFgiaFUTiqmiQhke5N4aiNiitkPfmVnjgS65X4rcTde21i4dFu/L0d0qMnCD16XIQVOgtIV+PQWzP0kwsNg4jRS9VS9bNM0jcGQFXSJ1ki4EKLbKSXo5ph4ztQEwE5H2GyezZ2QlVQqtujjykytDjgSoKpEU2KZk+0Xj9rBZ6m10gJgDjsKq+WSF+wi1v//lmgCIUE+v6PgvhXA4P6NGn8gqh2UDZ5nyY1+gD9hDV6l9MpC9qUxj0I5lfjEmnI0Juuwgd+dQ8TEzeMq7ckEB1F6HEpras9epzV9aMtf78oUefhH8LNn7kEf11U0oTCx4tdNqWoyZWRcw3kOs+PuHFNO9mEQtAV/k57KhBaA5u3m5RLQR0ElsLYo/+cvlHOtAgDktEqMmcBZB6AIVPvW+ThGcA9Hw2b/mM5pwSAB3DwCfuZfisBt2VpBJGiq2NVUAQYMpGZ35O3UWbYDRXZCpVzkQGQyglMmbzvwTw+43E4dg+sGbSn11J9nPulR4+OIPS4rEMfZ0G80Cv0eBcwXI1jb99l/skdMGHazApHwMtdiWUTZiNKVNsMZEgMZvtZohrCfW0XVN2FQMR3FGFusRS3f835/UH/QNX7ID6u2CnDxjEZ2xMFyUgj8nohPnWV1l9Z0YAzRRGuw9EPJeF7BpGZ4YDLKKmZUQVbawnINo1Rxx4DkKA4VeLSygWCYHV4GpRSznzF43Hs/dibxMTTJQdzSYyeHPToCEKPHhcxY0kE8oO48dN3MLwFwBKzmYOJI1CqXRo40FhEo4zpifP13Q2VGKbzTQEgbA3T80N6ITUjj/GlGximjAuqjlHObI49iVDFNQyxmI4p1U1bFJiB+0bpzx7AkUNngyIAT3rSGot3ALw5U6XAD/t7VUSgG2WZqFIhNU4+mlMWZdbRdfqhSaNASHkA00j8/oe1/nM34/gJeOtiLyFnHw856NGjIwg9elzsZJRAvgsYrsG971wDP7ZESiDGKMozNdan5ECYeSiBsYpt1vyWiCgTNLKJhZpkVLnhuQkjASHbRt4YIgdBJ28u5HDiNGtkyypyH8KYkfwEZmi9Az5hyfwNZ4siEB88nqDvW0yna7RzFFyoGUyw5jX0BHpEQmOZWBBchymgLUxUIrmW7jyI4w/h4vktzAUydZqkoCcHPXqC0KPHJYAkcA2+Yk08RHAw5iFqpSvM6/GqeuhCSXX6nhsb3sRDSFY5MyYGQJADmLkNyaWHSRdUqhLECDxFk4mu3hIGcxjsoSb7atQfUTfgYYRGYPjyU8ubPrWOhJ7BKc0CeBLD966gY0lcRHDBkivbSjf3ysrpTHVMEjF5YJOkCRgXSotd4M0HcOTuizzWOJPSxBxW6slBj54g9OhxlovsBYnnAOPdU9/891fADy4wJNVyXDYkUKyeZZt5nopun8MPltGYkQarwXPc/IzSqDyREAuh0criHKYdSHd7rCZIYJlcoOsi2HHS2hOIYko0wwhrezClCV3IGRSYpbwAr+JqcftZlNDCNCVyGBhfPVBlwy6STyWByY3wshMPfSyTrjPRJEOwUVQSSgDXwIld4esvIufgkdoHPSHocdlH5yD0uFyzkQRAH8VNn3AVh3ck8Lpc9v/JeiG7TLFkUj+OEBjbr1g7lyfGQlJslALrTyydiOMJjK9RqmcVk+cyaEEjNsg3S/n4IMMEhe+vU01elRknNSNu3NiJk3zRmMfP38HRXz0TB0SHYJ5yw4rrt1H8JBFrSEmmHM0wmEAwVZGpkvRMyQzriKfKZAhNIUEQOO5gWJ5Efs0BHfq6i+TW+GgmDvpUQo+OIPTocQlmvhlAehyOv28NfM9i2qoyNXNMBDa207IhuwaQGCmOLrzM5kXgegqIykj2dxamfyTvqU5hqo5OhAEBuKxz1FiO4o+ydkUlBoZPU/UVpjQiT22B9MIz9TBwLsI99yVOXIQcei8MkxYqstYqQAuByRcyKEdVBIRFNSGXvGiAhhXGwyutX67Ka9ybBVRPDnr0BKFHj0sUhcoCOCq/eoXx8AAsapfeCX1103X4HnLInHWjQ6jmg0VxFQYqBpF125CC2mGwFZh5NITEI7QJbFwyCgfRxzLjsERNBBQSAppCYzampaBhhbxOCX9ljVu+oIgnDWd6Tk/k/IMrjvdM53TawKvdlEwnmUEh0Yy03XSqJlxTX6QKJOUBKY3kHdfh2L1TQnJRNuJuI92jJwj9FPQ4BwvpXs1cygz/sXuz9OpBZSLf3AWndoAYvBTq5pVNjaAYO8HVFM3dsfbWOUkAuMFAM9lAEim5bgFQCYoFOyiQgII6IorHgu1U04F6kpGsFwIoe2IDP77G22H6WR7EROIFJTk4UxRhuBbHPwjxuxdgypwaHDUFMO8Lxl3WSB7WmqlchVR/QuQlhuUp6K3786Ef2oN+Cz169AShR4/LKLIA7sOpN66Z3zuIwzQ/WJV4qDjFFrQO6TqKdfLAwIJZk0IMWgcVGPChhSiTHLQTLCspb8fiy+DHIR95JEM25opIZoksr+HdAtE1F8r7DytgNSA9azfd+vfOAkWYPBowfP+K+Q8Xmjwa4rhjRWcaNckqVNWcP7NkAovfwq7yNxBYdZSsR4+eIPS4PIN7YWH1vvl994/EdyXr+aMw7qedTMFwKdGNnIha/auRRjZXZ3pbgCAZBQ4angBsQsEY+4AnCpaOULXFMAdqhGz7qcqbKhozaDYRICHnQIOY3oUZUJJu/xAef90drTnCYzynhz4i4pUL1rPgCpSkqgiV4UzuwV2HNpwNIeRxgTTsEj98HY7+97PxW1A703pZo2Q9evTMuMelfn3NZ8hP99jzshDXzeJ9+ITrb0mrdw7Ck9dQnlgDRbUwMOuL2p+3ExDFjuj99fm8v3y6wMSDg3thGEmAdRUQphqCc2R9bVbzSR+vMNdEQVB2HkMKqtEu8VwGN5NnAgLGJbhcSV+zg8PfdXYTDQcPrMi3DOCnrqfXSPUY3bUx0CJJbOYNzEmgkO5fKf3ZA3jfXvVb6NGjIwg9epyH5PPjbf46jwciAOmpeP9H19BrhqnQVyNiVH0YJWTV/n/pjsvn+JlDRR+EiVpDplmuYxt6EDyKUsv2lMYr2VoZMs8FWXKhOl1BbzXIewvuNOnqQ8F9URylLOLrhVuegNKGOTMU4ejDSfq+BFYepQEa3iipnz1yKmTjpYI0SSrrVVfhfXvVb6FHj54g9OhxmSJOWQA/lvP37Wa9e5E5iMVSsdbwVTWpMvsYwWrfZW3rC7zDnJ1vYFoHlWToAwxgcSFKxVl6UmmkyTfD/BSi/8L0Q4ZEQQGtqGOZYCq2z3FMQJbMgEaiTJlY7yA9eRf8qjOVYK7ndAB+dK3xAylroQmyQCSCVpJEGBB1OSrlcUcYdpHfdV/e/a6iX5H7td6jR08Qelw6iYGBxI/yOdpjH0AA0kEcf2hM+eWpjCHQ+AA0icXaR3dnRjW+CgbjN66NCOz8oMLIRo+xNN81iSoqnCrzYajHYwOZ1rlgcFGsQAIFF4K2EcfJAGlOAlF7/MOInBPxlQ/j4FPKZp/O5JwSRz+kpO8fJuUjN3uMRxAQliJ74MkDyFMaX3gQxx+6++L5LfTo0aNnyT3O0XWix/i8xrDwYnyIMK6wOIWDv7wDfvYKWoEcqnQhU9mKrfSHIQL1R6IaYEFxrDH03Cs3X0HZKNF0DGxcwbl61fFQjZMT2TpIRufJemScJAstNaGV+LNTzUYwetwBlyvkN+7oyJefIRchTX/ceNOai99M4s0ici6DmFmOupgmA33wcR/SYhf5Z/fpyBdqb/EOuFeT3R49OoLQY6+FziC5bKyDLvZiS6PJYRcDX5rJgA3Q2gUFJTf2v+Togn/wqacepgnCUGQgFgSnyIbuOKcqBKcia2zYWEQhR1pyYCW4yy5ngxkaJwQ3UCKY2LxtAtIaGgn8o13c+sxi5DQ8xnOaAQzEvccofm8CU65zCfW0ki2GUT7KAHAEH9pdpG/qm3CPHj1B6HF5JAdnmiTshcgChp8cj/zsCvmX94GLrOi6NM0uVgMiMxSyv0e8IPpE+9yi6Rn5vGF4HEsFXVsBKgOMxYWg2jqzoSoSkQdpRs+it0DK84Ook8k+B/QjZmvTISovwAWYn38W39M4cRFWb1gjH0ngIsIgKi2czKqySAjIC6RhhfF7r10d+t2zGWs8z9d8T1x69AShR48zL8wfU8JwsQ9WvwTwOcA4Jrx8JLJZBLhNQJ0ihLcaNOuOT5MOBp3LK3VTS2wEmPyJbLh77h7JmfySb1VVQIlletD0EqMaU3i4zKlSQXip9XSwvW9YS+sE/s1dHPyLZyKe5FyEe48ppe8emAgxM7hcyBItAlAexGENHRu1euVF9ls4k8S4R4+eIPTosWXBnP8X97RLYkF9FjDeBQzfMR598wj8lx2mBaExNv6nDa0w8k3gSMGmeUITfDqgJhkNH89aC0VmSVFQqDIk3bchWCHHs40ZSuEdBrSEQNcotBSFrW6hQ/6qPQyI1AAMifjWs9gYswCeyuvvXyMfTuDCBjSm7KH0TqYPMjClXeKV1+DeY7h4fgs9evR4lNVfjx5XUqYzEBgfxsG/sCT/G4AUtu4C15vfkKkMMUwqVJElVBQhbMUVSGgQfpmk8ER0rHt+EA8qKYibQpXHeo8Dm5RIN4kCGY2o2k9csYyJrpCRir1iATTyAmRO/KLleOjnzpCwOBAYd9OTn78Ev+0kxvU0eFk1oqb3WU7ExHd+WPrcW3D0JDzf6dGjR0cQevS46JnxKCBdhaO/mqH/uEAaYK6EQREREaL3St7kjCxbUNAdKNt4wNcZJJxb0J8bcpOGRJReB4trUSqOhzJXyDKUOWsbuO6CttYCiVVpsXWVADAoj68UbrwGZyDBXFGEhzNfv1L+w4U4UMgMqEmazC/WSvj6W3H0YfSxxh49eoLQo8dejbX0HWtpTSEpWATU8Ubf50tv37SU6BQA25QrLyHHOX+AyfkMwZJZlbg42UH6CykYH6XgHImwuRcIYTqOmjwQraHUTJkhiCyhPL4kJmmEdpdInzZi+L8LYfCMdBFuwD33gePrFnRGRvno4wIcRujHD4xHfuFMUIrzkyt2JLVHj54g9OjR7gxZQLoax942Mv/EApw2rEAiMGJfdU4MHASGHUZBdWlOziiMRxaaQVEZtHkFVPXFatG8QfBQ65LYvLssxTAJ53lEcyg0nISWTEkhjUAWh6+5/wwlmOtzTmT+6Ai9P6W0SGAuDIthlB48qfHFuricFc7+1GN8Xo8ePUHo0eNKiZWGl6yphygNTYld/2h4fsFwqKotVi+FKtFsG3utrKednCo4e00RwpSB+SfAkxFrQ9R/yw/JPKUx7cCRy2jbf3WRLNj+9JTY3nDfBpEpA+NCfMrVCc89Ewnm+pzrceTDgL4/SczKGczjAkMawTdch2PvwsX1W9BZogg8zZ89evQEoUePywxFGK7Fod8doR9aMCWkaUSvqdtNmJlGQPA0go0IEm1kkvUNGI2L6ibtpkb+OtW3wF6LjAdgz6/aAv7c0hEJ2xUDVyLmOQ0YYYZOrByLNFJZwD97ADc9CWcgwewowvr71siHCSySuFgBhz6q3VftEb8FngFCoEdIEnr06AlCjx6XYUzDisrfsQY+lEAjLHJznNO2BdbZPZ9pQJw6VGwiSI1AUnRpbGyiZ+WszDoZThusyojhSWz2sJi9wA2e6nEjaDWwfS9IzNK4EA/ux/D1fGz+Gw2KcC0+eHwEX79ASpNb43jnTdNY48UkJs5kHR8RWdiWAHDLc3UOjqdHj54g9OixF1EEAOkAjr8vI79+EJPa3bgh/KkQDjjfM4I/Qmzz1ybBNDOZSqsArrBYEgsWPoAq2XBuEJXglMJmd2Ld/ImUWAmL1a4adHJiQvCWqCRFeaujoBtpDWSQzz2JW/63s0ERTmW9YQXcdxJ8y+/loz+0h9waT7fZP9Imzi053Fknp/0O7NEThB499nZkAbxP4+tXGI8mchHFibcy6hrmoLcVknxYsTo4+kSjix1NdkZtEpAjIbH8XbniDcmSiWjexOYIBKlIMM9aFbREoYxgRh/q5CqSgChpXAjXJupbzqTar8jD9Tjy4TX5slMpveAzgVX43UVDix7F3x/tJv5okosePS7l4qlHjx5ltR8IjCfTwW/Zp/TyXWrNCU2ItMSaHLhoQShGXVepTD5AraPilECU2QPZ/lwkiOHou7+OaR8ochJiDRwFlARVSaYq1mSkxFwEi2gtCmEu8Tx5ReQJI1EiVoP0OcCRd+IM3BblLAvtgbUu2FCc0Tqps3ydHj06gtCjxyWMIqST+eE3rJjfMwgDIBNPaqryjU62b7UKUkiCExITU1FijHOHdTChNb50zQUGBIBhQsGYio2TQ6RJTv4QPqVQHSgRqRPl8RWjmD5iSXOoPID719Q3nwkXIaAFZyK6dD6Qg4azeYbFUzdx6tEThB49rrSom+ANuP++FfJrB3AaH7T2wSRsJBcqYLtvtIhzq0sQgAaTYW5HGTfq7shhnE8oVKJjUEMko5+yu0YS3ExoKCjQKNo5DPt3WiGPBL9kd3FmdtCzc7sHQKJHlRzME4DeSujRE4QePXpM6PoH88l/s2L+oyU5JCg3AslxT7e93RWPp60VNslgOgMhW7BkA77hx+3UUwZZsqFZq4KJSKSoideoMLnAR6h3k71CkzdQUpPwFN5kHpD2pZHfLjxjuUfQgHOZLJxFPtmjR08QevS40lCE9FTc/9EMvDYBzHJjJc42CIUxRZo/gqJIkhEEp0QgF1igSjKWBGAuYiB3Y6wCB5zva5LECW2YiIxxcw8tjzpyWVoWmab0PNlE1HmGIrok1QFNAuSwhlYD+KwRR/8/ZyLBfBkmB+fqNXr02OvrYY8ePWYrPwHgPjzuumux7y0D+CfXxBpiitpEKokDK7Y/63L7hAGdMxAeH/MMFtWE6SULMZFu59y4QtgEQ2k0iC0EYc9xu2dGvgFtWGG2ClRTaqqhF0J5wDBk5N9biJ8FHDoZkqkePXp0BKFHjysLRXg87rt/lXin7fnNfupaApZVkNaCIFkIifTWgmkeqK1D61giWrvmmgh43iGfjojTDFXXwFgUZUqhyjOYBHSZtJh6CUVqQYiWTeXpnI7fkIy0Rh4XSE/fTfiSM5Fg7tGjR0cQevS4nFAEAuCKB//rUnzWCloBGMrYYdEbcqEjs2COIoYTGqBWtFk2zciSFZRBCJuTVKjoI1NA7ZTdRmcCCOOOhi4EJ0h7UPWKRvB9go1mVkhCdfoBygtwGIl3LHXgc4H37HYUoUePjiD06HGloggkMI4J3z4SeSruadMJkdIXN9mqiWT7fe0/VC5Dqf7F8BoBOZACbiA2kwrN0UUviMA2NEKjgvEzHeGAIyJhclPYHHYojY3JXyqN1HoJfsZJnPq7HUXo0aMnCD16XMlJwigg/dR49L+O0K8swEWGsrMRiRy0DxQ9D8r/Z9t8kycLZRtO5qaIupkT0OS+aCmKrFVQSvrCS1DpA7hGgycDakygWmRk4jYEyEMgZSwFmUeEKTIH22lmKC+ob3kAn/Skcn46CtmjR08QevS4MvOE5wDjKqVXZVIpiArZzo2qaQBDAPynUu0bqLb1FeEHmUdzbCRMLouByshWy5HWiGArtRyHFysnoowy1NwkgUhVgMnaHDBUwxQbA9GhCCwxTySGJwnjE1rspEePHj1B6NHjCkQRrh4P/+ya+sUFuKCQI+9Qj2QMWGSSJ0MkBoJhRBvKO1U9hZmvY93YjUZoFkMywSRuQgVzq4jpuZJbRStyHdjABfOmhiRkKC+AYYReeh3e/+4iTZ37VdKjR08QevS4YvMEAnmV9YqRylOhPk0CMEOmaohonVytn2srgKySypTAFEYjDT0ouENJJExuuWzQU/5QFJgqORI2ouAZhYEJ5JaWguUiTACTzEyqMh5YZioYfabIvA9puQu8/YM5vX6PuTL26NHj/BRIPXr0+HghIBHQKR78mR3wr08TDRxqdc3SQxADll/gfK/IpxGHVHZn5WxMyDptcNp3R3CHDvbQPnrphk72EwKTyNN0gJXDMGU8c28HXxBMNyEwHwmI5Hgq5S+4an30f1Rjq35l9OjREYQePXoAWg/pjjV0ikKKvgXuichCNZi3HWhKhtOWnYvlM9x3wVoACm2L2liIus6Fn8DgIF30Dhi0GWKLQYrSjvZDWJ8hKEKCNC5C+b88MA0r6GU9OejRoycIPXr0aLZ35LuA4er14beshB9bMA2CxkpWbLQPilpSApGVkZUB5NlkQRBYCuOKprQUU4y5g2Qz+WAQhI9NhjHJ6TWTiychTkjU98iOUoSEBxQykBfgYi39yq/nIy/trYUePa6oda9Hjx6PCj6YNkc9gJv/1AGmtwk4kGWmyjCjZxYeAUTNpg82XBvrz1S4ADaVoPZRAlIiVEt7taTIIt5k9s+23bNkDKTzGDwTcEFI+zmjNoMKUHHyhPg51+LQ75RWS08QevToCEKPHj0iigAgXYdj7x6hH1mCiUQmg/+zAQNeiytuynM4v+oXVOhBbrRUWwt1fDGryBZU1CAlm4pQ3dyntMRe0wyZcpl4sJyEDauydaWuxzapJ+4qv6wkB31qoUePjiD06NHjkVCE+3HjJ12N4TcJXpOn6pytwREm8QDGEcJZH4IhSaCrJpiqojZv1rzlpjW5Zks8WJWYEfMBhzjQEBAbaoKNZSLvkItT0Fv26arPA96zBpC7tHKPHh1B6NGjxyOgCDfg3j/K5PcP5CAoN1V51TGOzwt+SjHbqKOHdXrA4P4oYSB3YED0VAhaB2b37Bs8goJSRTPaeUgGmWYCSqbBoERwDZ04KX0l8Z5TFd/oV0CPHj1B6NGjxyMACQL4gE69ZgUdT8JgSsnmoiikiYRgkslxQ2ewaIj7bqOEaHdpaxcdn0Gm4MMYDZmyjV+G9MOmKb0ponaoYYq8EIe18PU34Ohv9tZCjx49QejRo8djQBGeiI8cXit914JDIssGqlqt0zv5EPLMcMlgfarZ1isSEPMGRWOm1rbR2hFKUbqZRZqZXvereQJQtA5oI5SWOIxLcHkK+HcHcORfCVj0kcYePa7Yta5Hjx6PGUIou+39eMr113D9dkpPHYkRQmqtFaf7TMHwgFtvvTDREDyjXQBJZgvNkCoolv9qRyFZ338mklSNHBrvh3K0SeRI3DuKz7gKh46UR3f0oEePjiD06NHjUWbWAsAbcM99WfmViZO6kCrRsO7ZKEZHkZ+oaOns1sx0OmNIG5pNvXnElDhkTOrPhVOgKp5kEEVoRwT0wNwn42LAvEgpZeIbr8ahw+gjjT169AShR48eZxRZQDqGxQ+voN8diAFQNm6giR5Jrngoc4vGbOP2TsKM0ag50jB7DdESBHOGNLmEMueITW5DJSiW4xwX4HIX+vdX5cP/pqsl9ujRoycIPXqcJYrwFBw6kahXpuCMYD2IyiNg8VAMSAAxt3wu+3/2KYM45TAPBdbhRHhskwB/r+oFIWMcVAHHkj/kQVqsoA+s8vBVwS+yR48ePUHo0aPHWaAIHPI1d63B314yLURl7ymE6p3u0VCdGhtgAJgmFjjJH0+ExdCGCJlBVUVkqslB9H6gJRAkNQkqhbQmqB6INsug3YR/eg3efwy9tdCjR4+eIPTocU5QhES851RWfiWt/J5kkYvksmkiAlUueZYYGBdBPoFARwJImh6C8QoYrJwq2uBSiXOrqDn+UHkK45LD4qTyv7pmPPwzvbXQo0ePniD06HHukoRRAP8Qj/vxXea3L8UFiKxigzRt7jSVQzZyRe7CyGq6pGoD3boy5oAU1AkFzkWZ0lxpiTFnCEkFACgvxMUp5D9aYecF3YipR48ePUHo0eM85AlPx7t212l8SYarH9oAQ0EBnG7AgPa3tb6JJykKIQCctQrcHtoNmoyXECyoCUkls6DM/cFyhXXmVz8O7/9oPNwePXr06AlCjx7nBkXIAtIrxw/+9Ar6pSXSAuQE1auxYVBlBtadOI5GllyiQQ5sxLHRT66eC/RdXZVP0Jg2u+hSnhCNiQuB9QLDYhf64Wtw+D/31kKPHj22rGs9evQ4F1E32Qdwy18+QP58njwakksZ1NnD6R+Nr1KUW0awaTDeQuEnpDKtUE2d4DW/qPB8hudL5tWQCEB5EIcRPHRKO595Df74Q+heCz169OgIQo8e5y3bHgWka3HkF0bpJ5fAAtBom7bcD0E+aGhWzXBzx4I1sIANE/uApFRcnCcUgJp+IOTgBiUWAeXSc6jERpJBpYnYTfmfXYs//qAhGz169OjRE4QePc57vHitfIpCYhEfUJVRrBtyFU6qUwh0xWR/nGyTl0s3l0xClYpgzIJKaZD3KZAlk2GavBaG5Qp6wzXjkZ/uRkw9evToCUKPHhcGRcgC0j4ceYfIuxdMg6afOTnRJJgBJpc/BoCUiMSZZ0MlN4qNdHJr51yBCdd5ntAFE3AmgLxQWq6gP9infd/SpxZ69OjRE4QePS5wTPj/4tvXyCcSkChKoiUGNVVgqf8Fn3IAAl+h4gAkGt9Hs40OyYQcmiAIJga3yEl9QUQ+lfI/J/74fvSphR49evQEoUePC4siAEj78IHfy+APD0xDRs5sSQbzv9vQQqQrKgxGuk9DkGbONTGoiouwf8wMHscBw2KF/C+vHY++uU8t9OjR41GsZT169DgPCEICoBO45bYl8dsEbsg+m2jZAIvPQuUPAC6hqLi9NyOPEyqQqhaC+SvQ7J0boSQoL5EWa+h3lzr5ucCHH0KfWujRo0dHEHr0uHgowlU48oEMfveAFPr9tVXAKKgIieU/IaokWNOgaB7UpxivwYWRSpdC5gxJQAMTMrhaD/mfEh9+4O7eWujRo0dHEHr0uKgoAgHgQdx04z4O/3MAblyXGYOamavhHEzPcSkkFaNoOXjAqolgdksAU0UkGOWUykuPO0jLk8CrDugD39hbCz0usf2pJ7IdQejR47Jc3QQgXYvjH1xTr05MKUGZKI6NitW+kEtK4IsiTSzZWwhqXjzMOqBwFhisGPIOuFxB//NjOnlnn1rocenl2D16gtCjx+UbWQAfzqe+Z1f5fQlcAMoTMlDaDGGzTz67aI2DkAG0/yj9iSnRKCmEih0UgYFiJk6tBn3FTbj3wSav6NGjR4+eIPTocfFRhCfiIx/LwivTpHVs9MK6ybOgAzLJgmLZEASUtmQK9rMJeGDhKWYIGgekIUvffvX68Fu6IFKPHj16gtCjx95EEdIxLH/wFMZ3LsAFhGzyiYDLLEuNcRMaIqPMwRHRwnkGChAYl+ByrfyW/6XrX9ZbCz169DjDAqdHjx7nOyo58CEc/JIDTD8xQmuJqbVcPN2Ti/WCWESW4kBkMG4u75QEAenUSeS/cA2OvEOTRVNPEHr06NERhB499mAmPgpIb8XRn9pF/o0F0qIgC2V0gaAPPiKqJiMhjC0y+jlMYELZ+jn5PeSBaVgnfHtJDnproUePHj1B6NFjr+cJnw+skfQdqjt6mVPIOVfuQNA6CPbQlcxYfRxKK2LSRpjShyzlHaXFiPyWD2a8SsCAnhz06NGjJwg9elwaKMKvj8d+8hTG31hCC0KjKycXLQSzaLYGRDVpZPVuYhiTrP5PCeIaOnVqyP/8KTh0Al0t8Qq6tHr06AlCjx6XBYowpvTiceojcNrwPRsASYXhR0MNpn+x2Ra895AXSMNIvPjq9bG399bCFRU9CezRE4QePS4XFOGa8fDP7kL/ZUkuoDyas9KW5Z5ESB6w+Utg3BGXu8D/096bx1l2VfXi37X2Pneo6up0EjIRCDJEhaDoj/x8io/3EhVQCAhIUAQf4McZhAgEBNHuRgggk6DMivqeiiaIQOAngtoRFZ+Y8EAjD4MQEsnQSafT6aq6wzl7rfX7Y+9z7qnq6u4abnVVOvubnK6qO5xh77XXXvP6q4/pY96YXQsZGRlT4lcZGRknWN1zBMhhnP3fesTXkJk2FZajNBDrJbclhWglsMa5YPFXA8zFT8wvGn3XKbjlKzlrISMjI1sQMjLuxVaEnbj9MwJ81BM7I5MYMGB0LNGizmwwajo8qQO5QLQnCQfZtZCRkZEFhIyMe/0C9LSngozIwCmzwZZaD5JzgSjmN6S3Y5cGkw6oGAN/e72e/a5cECkjI2PKykxGRsZWoHY1jOicD3RBz6+ACjF+gJYuUUMjMkTXgsWSBwYDjUvD9+7ArV/IroWMjIxsQcjIOElkBANoXNAbAuwwAY6ILGU0TiIWbSIcEFHyLph6sAvEu5NwkF0LGRkZWUDIyDgZkDZ0PqW89YbA/F4PsJnpUiMDLHoTzFJQIsxMC1BRAp/u6zfeVlsi8ohmZGRkASEj4+SBGkAi/q0V0X4HckTRElDXRkCKOqglBmcgAe4x8y9KgkHOg8/IyMgCQkbGSWZFMAC8AzfdrrB3MojNzGqjgSbZYFJ+2cSxc0PnXtPDTV/OroWMjIwsIGRknORWhHLG3i2QWwozZ62qSRbbNsIIddbCX10bHvKOLBxkZGRkASEj4z5gRdi5cNuB0vG7AGKYqaEphgQ1mDdwILpjVPR+7mL8bUC7AnNGRkZGFhAyMk5eK8KBGXpPYPuqI/g6voBj6QNzIK7gXrpr/B9fzdaDjIyMjIyM+whSDwUsFA94vtH9raRzxmM6J4zp7LHh/jaiB/xJ/TnLNUwyMjKyBSEj4z5lReA7K/fBEeHzDugAVrFRURFumjd6SRIMchvnjIyMjIyM+6IV4VDxwB8VPtcqnD0IOCeM3LlPar+fkZGRkZGRcd8SEMgA995HP7pY5Pv/tdE5Nk8PeF8WDjIyMjIyMrKQ4ADgHnfuk8Z09r/fuuNhZ9T1l/PoZGRkZGRk3MdxIx7Uu7H7oG9KQkMWDjIyMjIyMjImyMJBRkZGRkZGxhLszplGGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRtFDtDdQuQAqIyMjIyMjIyMjIyMjIx7BbL1ICMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyNjlTAzyqOQkZGRkZGRkQWTjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyTCHWWQs5WiKCVBude/1BEtlEC2YxzT5OAT/Q93htoY6vnZqvG+97w3Kt9ns1cuycae/bsOeJ+9u7dqyczPZzo+1zpevW479mzBwDsZOILGfcx5p6RcbLTW14PJ368t2LMzYzz6G+uEn+i4ZdN8Nz8/HyPiGhxMd3YLECDAQ2JaAczAyBmZoxA6MFqxK+b9ft9WwQMi4vx67OzAEDD4ZDS+wogSnSLoCEPmSKWE5f1+30bDofLrRw2HA6pRpJEqaqqynvvd+7cOdy5c+eBdRK4m5+fP3Vubg4LCws8HA7daDTi+rohBLn5ITffdTFdHLZKgr/hhht2drvdHXFsiPr9yXg45xwRDc8555wD07wPM+sv7N+/cxEARxpAPf6tOaLW89dzQ+PxmLrdrqqqmlnUnmZm4gcHA9RzWH9/OBxCVbU+b3299H3r9/uWPkcAICIqIvqA00/vvfEd77hlvRradsM93/jG6Yfm57uj0Yh6qmb9vvVP7xvRLPFoxDRmHvGY/HB4kIgWtvNmRUS2f//+s0Wk20MPADDCCN1uV23RVHuqzMzdbream5u7Y71rd+H2hdOHbuiY2dUvYwD0TuvpYDBoPjszM2MAsLi4CDOz2dlZIyIejUa+3+8j8ad67fB4TGw2NNWeqC7ozMyM0WBAoFkatMg58YqGZiP9x3UwGh2ybrc7E0K4/bzzzju4lme79tpri4c84hH3Hx06NKjXy3js3MwMMB6PHTNzv9+HiIRerydEtB8Adu/ezSdqPZgZE5Hecsst9wudTgeDATADzGAGg8EA/X7f+v2+7tixQw8fPqwisuNrX/varRdeeGG13mtef/31nfPOO28nADp48KD33vuyLLmqnGOO+8l4fPj2Rz7ykQv3YlZg9RraMumkntyyLD/gnHuSmVUAXHNHBiKADODEzqm+aTMDERmBTE3jpmQwULPAms0jvmdmsPiSgUDN+8slJWv9G981wNILzb5iRgYIERVmdtvi4uLzdu3adV26P10LcR88ePDbduzY8f8xM5mBAXPpWZE2qXIwGDzptNNO++KVV5p75jNJTiCVOCKSxcXFN/V6vZ80s5EZPCbjoQD6VVVd3e/3f8LMHADdiKBQX3M8Hv+Ed+6tajYGULTGv7W519ewek6I4uswmMXZbt2HpU80M7tk/jXRVVsr0RY11DRoHJ+7GI9GV8zs2PH2e7tJsabFhbvueWIx2/19AEpEBEoLhRiAcRoLL1X1xf1fOPDEB37PA8fb7dlr+hkNRi8pusUrVdUAuNb6tsT9BICXUn6qN9v7aD0GaxFAzOw8CbIPhLmaL7ToLfKpSLi2hMNQIwxwOmi5gJD4lEW6hDGTtTR0WkaThGa2mosHAKea2b8Oh8Mf37lz51dWsy7TNei6665zj3jEI15eFMVlzDQwNQ8ijo9kHA8CgEBEHEL48Otf//oX7tmzR5K8vqlCwr595i++mMJ4PH6ec+4NiV/SCkqTAggAZk3kvTfedNPe888/v1wrj6rp6u677/6+2ZnZP2THYmZFoi0yNQZBmblbVdXl/X7/Pfv27fMXX3xsxW4r1vp1113nrr76arngggvomc/8NwP22u7du+mCCy4gADjjjDNoS+87maMcAIQQrq41ZVU1FTXVeIiImaqpTV5rjvSf1H9L/Hz8XVqfFTO1dN74uujkfUvH5JrxPBIk/hRpzh3Sa1VViZlZVVV33XPPPY9Zj6mr/vyhQwe+qxyXzXVUlz7/cDiS228/8N01kZ5IM149R4uLi+9rz5E04xGCmVkoyw+3728j97hv3z6ftPWfMzMTkSAyGY9kFDCp/05HnLPQzFkzx2Zm8SvNd5fTUoP0mTY9tY8qBBURNTMbLAwuP5lM2WbGZkbDhYU/NzMry1JsOdSsqoKYmc0fuPuyNo1sl2cAgHvuuecxVVUNzay1zq2hobKsgpnZYDC4ciNr18weEqowMDOTEHmVJb4ULzi5ZrO+W7R8xOvL6K15X3XFo6Hxej2mz4cQyrReP3fw4MEHrZZO67WbaIGjhWLwK/Xar6pKQ5jwxpoPB4mkUo5Gf3z99dd3zIx2797Nm713DIfDF9Trt76fmneHEMej5tXj8fhtNY2vZ83W17zrrrueGEKwqqqkPTeiaiFEuhqNRi9L3/Fb5Xo52thda9cWg8HgvePR6J+Hi4t/N1wcfmY0Gn6mqqq/H1fVZ8dV9Y9VVV07Go1+58orr3Rb4cLxS6U8SJKcKxFxScgmiqo7NCoymBgAlij3ICNYrembAsk80NgHjAASW2IJAMGiYSGdPAn18VzWaJoaNQBtJH+CqSkxFaGqDg9Ho6eccsopnzUzD2Bdmn1ReBg0qBKYGNFSqFAFzAzMJN573WLfUK3dhLRQok3GTAAwmKemLVx00UUAAOdcre0FM23UA0WjKxmZNfRgUZUFJcuLqVFNCwZb7o5B+hii8YlABjgiiBmI2spZpCkzUxCcGXh+fv7ndu7a+d62xeSkcDwS2e033fTSotv9XufcqaoaHz6SJAxWu73Qme29bP+NN/4JgP1r0b43k/kBwM0339zv9Xpv9973JISSmB0YMCUwCMambMRVWR44dPvtl2/kmqPRCEXhy1CFHhGJiBGosVVGGxaitdMiUTbESpT4VqSyhkqpxewMBjKCQuPriYdRixUkPtZYLwwI3vueiPzlTTfd9KMPfehD76m139WMX9vOkb73usFgMOx2u282taAm0Z0HgplSNCgYRE2KbvdZ559/fv/rX//6s/bu3TuaNl2ke2QiktFodHm32/0NEQkAzDlHogpTjZbF5IL2he+UZfmabre7u37GDVq8NIQgzrlgao49Q0UJxCDikCxCR7U6bfES5wvpwmpxcfETnW73Z0wM5FbeUrz3j37CE57wJSJ662roZ6o32R4os4lLgGpXclwdRBwp0YzIDGQKIgNR+ptqd0H6STXlMqL/IbL6aLqP2wole18t1cVzmMXzkxHMiCIJERMTERMm96XO+w6A+cXDhy/duXPnP9TCwfonvyCiGGdhMFJVUjVi5olf3R9zMW+6FptiNcjUyEzJzNg5R8xxbKA69evXYQdpYVFaXQwzgkZ3ghKREpFFczjBQJbmE3GSYWSU/ArpUxTPGT0Q8b30u5imKAbAkQMROPp2zZzjDtT04N0HfyoJB56I5GSJViYiNTN39oMe9LVQVW9gZm+WVo7GeTA1IoBNVTq93rmnnHHWq9PzbwcNiYlIzz77zJ/tdDoXhipUBnhVJSiIWUmhBAWcc06q6lX3f8hDbkrMT9e4SREA9Ho9q1mDxa16wpesdnchvWY1XVKSXBOfi7RsNeWl8xuMyGpqjDRrsCbOpvmv5p3EBoN673tVWX70y1/+8jOOJhy0+cUxNFzbs2ePmZmfmZl562g0egEz+1asAwPcvl8vQcadTuep55577gfNrEg0NRUNtOHXRFKW5e4kHFSmSgQ4FWUHMDNRGk3yhe+Mx+PdSTiYjqXLOVDkexy3hnoeNLmIQZMhwnazLqqZ+dnZ2Y8NBoO3kiNIkKGIVKJSqWqlqlUIoQohhH6vt/fgwYPfRkRyIi0Jyy8UAAgMYoBCoUQciCgAFAAEin6uAMLkNaIAogBDMLNo46J2nED8x6hxAZrBBDAhStcEAmCBgACDABQIEJCJwcTiZyRtBJXzrmMqtx4+fPjJu+53v08lH1SzSaxxoyYAKFBM4ussxh6oGiQI1ZpGvyjseJrfpk5YTfDNemj5PqNyOX3i0aMsrijmRSuPQRDnXizOZfwbEBDECAJDiPMcaQXRNxuMEEAIZhZ/RjoMZCQwEzWVZDGpvPeFqt5x6K5DP3zmmWd+IAkHAScf1Mz4tv373xVC+CfnXGFimsZ6EvzBzKGqgu8WPz1/9/z3nWgGspLJn4hkOBw+zHHxShUVizETICKoNctDmLnQoH/a37Hj/Um4X4+G2xiuiEiXRMVM4pSi9QAQ1LyESEDpZ6StxF8QuM3TwIkf1YdNfjeIWfxJIAFIiCgYzHzhO1VVve8jH/3oMx/5yEcu1ONyNH6xXKNu/yQi27t3rxJR2Ldvn5+dnX33uBw/r1YYzKJNqa3lGawIIZRFUTxVRD5444039mrBc0rCgVZV9dqiKPaoahkVQyK12ooCGEgZBOe9H4/Hv9Lr9V5TWz3r59rIvXS9J0YUDdSMRISYOTFAO4I+ThSPXq1bLFlluSzLXxeRrxJTlxzBsUvKEBwAZ2ZWdDo7+v3+u66//vrOiXSnLtGHVdFzDo4d9YncMeSI4yOEEA3LNjEs1/qNc85vmHuK3hCGw6efdtpp/5aEg7DhjboAO+dIVaP5UKMjpXF1mFFRHMGYjmoinDIhLg2KSiZOI4KKNG8mS8K0xUhq2fmjYSg5nlJAEnvvNsn/vZT2ROSG0Wj0jDPvf+a/bsSddG9wMZgZPfjBDx6Vi4svVqJrABTRndTeHY1AMO99p7+j9w47cOAxABa2woxa0/2NN97YK4rid9jxmaGsAhFxCkkECJAAJSavqjcPRoMXW23/3wCGw6F1Ox2bJMW0FmlS9L13xXT0qOOjquRVnU7n9XWg7fEsI+25Wi4ktHHxxReHJBT/z/F4PPbe/wFMOwYIgdhoEnEJwIcQSu/9jzzw3HN3Hj58+NlEdGdtyViJRo5FNy2+plU1fof3/hdVpTSDM4DIkiuGCUpQAhhEKpCf7vV6v9MSAjc019dcc02aZM/OO6hGk7ZF/hDNk5NNbdsIBi0BurbmKAA+9dRTD1VV9XLn3J9BEcAgUal9uADMlWVZ9Xq9//rQhz7014jo1Sk+bNMVI9/oiABEqt82k4845xYAYUAKCAoQOSRTTjwUUAZYCeDopI+arXfOQVWe571/VAhBYth1redCnfMuhPA5IvqzdL5SVStmDjXhaMx6smWbI6mqMXOpql5EPtWfm/taIrowtd2IJl7FpWwrOjtKWxvDPNZiWw/BTsbFsOTbLWf95lF3OjlP9BUicjC7K4Twp8w8ADBKWTCmyd3BYAEjqCoY3CFHhapS0qhEVYmjWZo1XoIZYAW4RQsBQBVC+P25ubmvn8SWgyNcDUT0T4OFhd/rz87+fFVvuBOqBBGxiFTO+wuqHTsu6xDVmtqJFp44mZ0vc879dwmhAk88q0mRh8Hg2JGUcvnc3Nz+aQh6/RhVYBODpU1Cn8xAjkhVPwTgawDEzIaAjgGullkuYiaDghTKSeBmVW2yHJiZiahIrwsR1edQM5sl1f/b6Xb/MG0CtgkxIWJmHSL609FoNCq8/xNm6qlYIIAtmhTqrA0vIYxdUTxuhvmTg8HgaUR0cz3mq9VE2xtbVVXv8d7/TJBQEsihZaxBvfCZHQhjM/sfnvxV06THOjbKe3C8sKZAEkBVlwoI2wh1Zt1tt912JhHdkf6WtMY/LCJXMfOlIYQKFNeNJcs7EzuRELz3rzh8+PCnd+7c+bcnOh5haqgq+cMUQFVWVSVVqCRUlVRVVaaMg7dOacBdK9qXNnIeACjL8rF1tH6oglRlKWVZSllVoSqrUJXVuCzLC5dfeyVCWH5fyz+7lvtN3/XpHt9vZhaqUIaykqoqpSrLZmzLcfmx493fGq7rASCU5c+neStDFecyVJW0IrS/uEUmupMedST717/+9XPKcXmziGg1rkJVVhqqIA2ChPTXwUOHDj2k/t6JnhMbjR4eQrgnhBCq6D6VFHUfaaasqkgzcmV77W1kbADABoPzJMhddUZPFelTqsh3QsoG+Z6TgUZbvKUDANVo9EMicthMraqqqqqa55Y0DiGEMIoZHuH64XD4kHp9L+dVK/GMeo7MrCeVfDCt+VFZVaHh7yFICJWUZVmlDIaF0Wh0SZuPTINXt+9nNBo9Od1LVT9rWZZSlpO9JoTwkvY9bLVb4a7B4IFVVX2xXFx8dP0su3fvZjOjxcXFc0MIt5qIRFZbSVU2h1ZVXDtVqP7PbV+4bfZEZNLx8odIF/XHOq699trCzFY6umbmjwikN9QuKksX5XSu7lHOs5pjM6LWefnmPSni0JiobK2ujLa1YD3uh5XMj7V7IcVGNPfFhOmb0ZZac+oQVmslmcPM+mleOkeZL3+cYzWfdWupb3GyuBoA0Dd90zfdFsrx5TFYl9oJRGBmsANR9OufOjMzsxUBi7FwlfdvcM7tjJoNNTVECAQ1M3LMqrrfleOXbdS1QER21VVXxWfs9xHzCJL1IJr2G5+8qqIoCm9m7oYbbuiugh6PRqP+OHTq1hpsuU6aAIDKzIqi1/sLEfkhVb3Le+/NTFqh5o21WEXG7NwFnU7n48Ph8KHJAueOtxkTkezfv3+Hqn6IPf+YBBmbmU+B7K3PkhRF4YnogKo+pdfrfbxt6avjDqZn6nfSpq90jZZHFNiMoO2NrI8dzr3Fe//t1Om8Z7/t3wEAe/bsMQBudnb2FgvhFywVO4nu3Cak34jAIlJ557/jjEec/jIikmuuuWZTU5t5uUkzBQGmwMR2cM7kePSjH52CzY44hIgCFFW9cRzhOI+7etU6f1jnocfblDdmTbcUhNdUaEKdyX884WClDX2KfrAlHujanNY8LDud8vUAqC2h8xSIVIsIaS6r1nwKAEmFWkL7tWMc4XifPZkyFdY8AWZuZm7uT8tx+WFXOB8D7CKdxwxIBgAOIYgriueUZfnYExWwWG8iIYRnOeeeIqIVgz3HOllxjyYDEUV/UQivopmZm5NLYkMb6aWXXmptwZVbi4TaG2RctyURyfnnn78aejwaja5I0zXPTDR6Is2+Icawdf5BRJ8iqncWhS9gEKqzh6LWDgO8io6Z+eGdTudqM3swEYXrrrvOH8VK0QgH9zv99A8x85NEwhhkHpMiezHOzCDeu0JVb62q6klFUfzNprsBXV1MzxK/nqTNT8pcbb2xsR7HwWDw3E6nc6mIDrz3F+4qd7060Qond48ver2PiMgHvC98DNKP2xCoTg+DU1Uhx6+w0i5MMSmb9pCbcmKNm8UK+xqli3K5yaa3Fc36q91867ToOmsTxIhOcl6T1l8Hmh0r6GjNYxt3gyW1J62+TwCqskRincp8KpraB3U5uWWi8UoCmyXJeD2aEZZrHPflhitt65OOhy8PIdyVcm+11pRFpEn2Z6Bg4reb2Y5pCMurMJ3qwsLCOUR4I1QVMAomSUGoS2WQeO8LEfmo63Z/b9r+02EKoNWmHkedfl8LCicfTbSOysx8p9P5rITwBFX9ive+iNlAaYfhpnZDISIlMz9cVf9iNBp9ayp3vFwTrQMZTz/zfmd+mJ17ggQpzVDEmqjWLoQTXBQO/q2qqu/vdDqf27dv3+bHCEWab3E7agRFmsRqb6mPvl4fd9555/07ne7rY8l4LUQkOOdeZGbf1hISzMx45P0rReQbHAvQKBGBnIvCrotmY2bXF5bfO3To0KmbucZ5DUR4BLM+BgOvWsLCEbqvQsNqrjVNwWENmloKfI3iAadgwFiM5IgCJmve9KbxOLXUPAnJmlS2ZkzVxWDJhC0TEc/AyyOfowalxxubY9HTSjSFjPbYCQDu79r11RDCqx0zI1q0gJQgpGm2QgiV8+47Q1m+Os0Lb+6tkXW73d9gdg+UKKFyrdUlOdaIyKnq/rIsX5yYuk2TRvvLbbm2VEpuxSxupsl/K+kjmJnvdrv/h5kvFpHPee86Bgsxes9ibZk4CD4JCd/ii+Ivy7L8nrSZ+5ZwEBYWFs5W1U+A8bgQQgmCT7GAda06AAjOuY6q/gMzP67X633ZzNxmlgeusxicc20taUnxqibtW9W2fmrIdu3a9Trn+BxTk1jkzcw51xfVt7fiIxQAzxHdAeDlzEwcA0NhIjBVaFAYiJOA8ciZmZk3b+Ya5ykvClsutS0pbm5LmN1xF9ixNpJNWsBLE8hQmyiTSZ0InU5na8jsmmuWP1VifJzKFiYfnGtcDFMXFNJg2pGJxViVcJC3+Y0LCWbmer3e+0Xkr52L/uYYgVInuBmBiEMQYedeNF5Y+M7NcjXUVoBqNHqq9/45IYRggDNT1N0IEt+OrgWzX56ZmbkpbUCbF0fScm0a0X2JPuoUyFsGA3eJqv69974DQ6jjleoMBwBOQiiZ6Dxm/ovRaPSklI3RIaIwGAzO68/2P8nM/0VCGMPg25X0Un3d4L3vqOpn5ufnn0JEt52IyPqLLrrI2ly63VyDUiXW7WAxmqSTVpd4758rIsFgLsWNOVUtHfPFVVW9MI2ZQ3I1eO8/GEL4E3YupfBPrGFJAHIiEoqieP5otPjkmjdsGwHhmCdtBbXppDVT256wrXJTl29u1NLJrRaVm5IcW4R6UbScrKk25YlYDMcUOqjFj/M2vvk0GksJy8tVZMDE0eOaBNgUIBKT753ru07njUk4mGod+jqFz8zux96/OWpqdYowT9aQmTrnvIh80jn3B4lphk0ZFyBGpCVXIKGllcCAavWNA+/FliwxM7dzJ93JzE9S0b9x3ndgFqjF5RItOBUpAezsdrtXVVX1dCIam9m3dTudTzH4UUFkbKibwqX4o3iWWjj46/n5+afu2rXr4IkQDtrVM9Pfk7oRTaRbXbB9S4UDAmDz8/NnSaB3qCrqtO86sNPUnIoKEf2amT0srYsmQLEsy5dKCLcQkYdNioC1mgcmS0rnjWa2s/7ethcQ2gMxyUmNm2z6ADayoazFHL2WBV6kKom1TMBoWhLW9iuqqsonSc3VEcsn4qivB01zRk3dmSUCwmobwayN5UhjtDiiRWctI6Ta7K23jtal84hGNMc57jsq4OpoX83Mdbvdz4eqeic7djFwlpqg4KhBmUsBi48TkWe2/JzTYn5MRKohvIade6iKBsC4Jsq6A7xnJgXucc69ZKUsoGmyndRattYpranZWvcEKApbDZ22Yz6WdW1sH01dhO3UBKg1Fo6IDrPjp4vKp733HQNC04dikuHhYo8V6xPR74UQXqSqH2HnviVUoUQyf9fB2kuEA5GPM/NTd+3adfcW5eSrGbSZ6VbKmZktNbWeeDARaa/Xe73z7sGqGpoidpO4CYtVDlANh8OqRUOKmNVwqwMui2U3SGuNta4nQkQUQgje+4eHEF5NRDrtrIbN8U3GoiKYaOMAWgHFunnMc3p+7ORDNYtlPJHqr6vqQl3uuY5YPkFHSUQCTkWhrCn8jqUxg8dP61nruEhLRqI6hawVIW6T0qmSMmGWH9bWPFvzo6s4slVi5Q2Ah+PxG0IIX/OFd0YNo0xrjWtuowS8zg4dOi19j6bE/EJVVY8H00+HKoRWo5TUWC1V/mZ2JvIaIvq/m5T+Ry3CntibibBsYQCxhLKltXsErS0XoJe5Npd/Xlr0vh0tDbWQcM+huw89Q4GPe+87BEgtpVmKJyCARSTAbIdz7u0EPEREKhB8U+IurnWjieXgT9m5S4noqGWkNxu+cZoslfDaFM7MJ3xemjbno+pp3vvnqmgZS2JbbQJsep0755iIrqhdb63tUczMU1F8KFThD9lxkVobIDUpqmtec5AQmPlF1XB4UcpqcFMc400QnbznxvzT2nBbn9jwpC3bdKYmJdZdqqxlmmx8bmZcOPc/QhjfADgDUCJG8Dc0KiJwzpGIMAB2DiwCcs6JAOpSqVERobpLokQN3WLQzdLMUOegIoADvMTYjm+zqKW1kuFbThxd+v1Vlk495nw453hyY0a15aLl3Jg1swdhMBDMzLS1rQDAD4dD9Pv9/0Sq4W5mZ41GoxkA3Ov1eDweu6oi1+k0mp2Mx6ZmYyEif/PNN//HIx/5yBIZDe2bGe/atevg4uLiy5n5Kqp7CKLVmTBqGOK9f0iYnd1dEL14oxXtGtfCPfecrsy/RUQeJCFKBG3NzTRlLez7whe+8Fut0rKbgsFggG6na3WqGyLdNyZoAjkEnJVMsb00BopJQPUMgAO1lSY+6+K58eV4/plI23WNfB6Px87MBL2ehYWFwdzc3P5tKiQcvvbaa5/+6Ec/+m3e+xdIkNJgLsr1ZKap8RSRhRBCYoOtbr6NLV9SQOK7nXO/kCxFW9Y9NIQAKgpYq5MsLdtr6iDFa46I4do04YAB6OLi4rne0ztUY0O9OlExpoVGAcDF9fEp59w7j7Iuzczc/Pz8S2Z59tHs+OEiEkDETSRYbDpm5KhLRfH+hYWFx2KKXV03p7qUKoO5ZT2glpwH8JT5RNskuCFJvqoI3reYXMxkSB0ZokDq/S8fZzNd8jNt8vHnCp9b/vvK52x93wxBNNY5x6RQ0iTtl9e60dDRBIVJzfMmMHxJvhgBLCGoAY9Q1c9ZtyuNO8IQQHBENO50Oq8A8J9EpCGEHxORt3aKjgPMiQTnnWdfECP5ygFIr6eBaKYvlVxxwQUXXLEd2hhvMyGhLtH6Z6PR8I+73d6zQwiVkbnYFa3OxInaIRP9QjkorySif1ivObjlWghVVf2GZ/5mCaFqbSaJKsyYmERk3oXwwgsvvLCqLUebNR4zMzOmQayuDdHwHuZ43wYVkg9AsJiWkgGoDFZS9H1e4Zz7kxTo11HVd6viSdG/Rtzr9Sz1aImJPAB75w2EAiJ3u273uWZ2Ry0EbwVNHEVRqhs0CRG9sKqqsff+JSJSmsFPokljvYTGQZ7atSf+bWam3rlOCOHNRVFcbmaMPRNhai33uDz9e92F5Lxf4nOnVrzbkmjzE740SauqepNz7gEiMkkhTWm/BjNmZhU5HFx4kSd/NK1fAbidO3feWZblz5LRp5nZxdSlST1pgrGIVr5wD+t2u28homfbvukUEtwUAUEn0QZL3QyTuXLbkelWABXJmmZNcxlqxGiDIYQQYkdZO4KCl0fqtaK4j3CE1Vq/Nar4Eh/fEVYNWCNsEROa3u8xJCy2lsMqPTgrMZKVFmRd87x9+ys8Y90b5kwigqmaASWz66rK3Wb280VRfCxJ/K90zr1O1UhVFC0nhakhBrqbEZEVReFDCK/rzfRek+MQjjWVRsPh8FUS5PGe+fSgGj0+FjvfKoxM1Yqi8FbgTddff/1FWFaDfw0bt0vCwdO898+PUdlwk3yFum8yKTMXUslrqdf70onyTxst6aSybA2qMfFZHAUGqGojmIvIi51zf5Q2rl0i8r+cc5eISnKZNGxgkmRsJs57LyLzZvYznU7n77axEKtx/zRPRC8VEXbOXSbJdAkzskl0fOOescn6Ruqiurcoij11FVvauzGBb72l51fwMVmT9U1L+RSfwEJJTcGwcXim8+5ZyRrjYpf7mkYNsLQ+RF7Xo96/H6cqsKR23X9XVdV7mflFIYSKQK7ZV4jABJfiEX48hPBx8vTBaaw73twFOyG6GKxYx2jQpggIU9FQ6hyZJcVVrG22YsQJ5ZUOiw2fmGIoNce5A6d9nFOINycZimHx8837oPh3+5yWzgswxViImiECVKctNaxR1jMmx1mgdIQ43mqIkgr1BBMJAA29912YfsnMfrAWDkTkLc65KySECmbjumJnbLdLkgpVSlJguKqqy4uieLVNrAoZR9K7AnAzMzM3j8vxntjKkyzGiBi0rrRJxBJrI3zP+eef/9zlAYurCbKrTaeHDx8+g4jeGushWdxLUmezVItD2LlCRP63K9zbNtu10HIx0CS90SbuzVa5ZZiF1BxiTEQmIosi8uPe+3ck4eDBIYS/dM5dIkHGphZMLCg0iGpQ0QCzYMDYee9V9aBq+eSiKP4qbb7b2cJVu729c+6XRORXWy6YiSZSW34n42ZEBBF5pXNuT8rZt/Vs6u0CdquxBq9S8NFGv6IjrAc4Ubwj3a/Oz8+fRZ7epKqTDFtON0gMAon3aX0495tm5vbs2XO8GBYxMx6NRleo6s3M7K0ONmtS7QxMhNg5kd5xzz33fDMzbzi9mTdpsOpfJtqztTzWvJ0ZPtVyAlkjQFNLY64LmJIlA4BFhb6J0DYkw32MRUmFSC3FBU1iH5d8vg77Ri0B2OQ7qK8Raysb1daDGDsZh9aWD/70hCtdVs88tdxsej2nTYhAUOfdjIj8DTv3+E6n87mUr/sOZn5JCDKKZSqNk7JHBCJHjggkMRAHVRiPn9PpdN7cKiCSAxWPzTzc5z73ufeVZfnXzjsPM6UYsUctexVpbI35a2Z2+lEMW8fkFUSk/X5/r3Pum1Q0WGrjTEsz4BiqI1W9LOXVn7BUZlsmwNY9Q9D0L4nuK18UXQB3quqTvPcfBIDRaPStInI1O/4uCWEYratxDKPIRXWKvXrnelC9YTQaPb7Tmfnb1G5+u3fVq/fOmucfrDf/enxqAcvq7DPmhmur6uGjbYzLq9ce7TNrESJWSTO2orm1lW2lq+jFMMXAXev1er/OzOepiCRXVC2ywkyNQKyqQxF5ARGVQNOL4Vh1fwwAzc3N7a+q6pdiVsPERFaXQTGATVSc4/vNzs6+tWbP205AoONMJ29fAaGdMJjkGJqY+QGwI8eOnXfsnPPOeR9/OOec985775xzjpkdMTtmip+s30s/V/rdee98OpkvfDya9+M5iKJpqfY71FkFusEMkWMtknq+WovWEuNtfJREpM4XnRDCB2699dZLiOgWM+ur6u8w8y+q6iJzOofCzFTNzMzUhCR47zpmdmdVVT/SnZn5YKsFcBYOViHYXXzxxaGqqpeJyICYKXWJTXK5AZExiff+AaEsfy2lRPGxmP0y02koy8FjmfmnRCQQRy9i2haaIqnOOScib+h0Ov90IrXq1DWI2xaDdrOmpC2L976rqteHEJ7Q6XT+Nn3uu733HzfYt5ra4WgJrHMB68QyUyKSFMH/qcFo9H2zs7PXJeEgTHGj2Uw4IipDCJelwDhKrsu6gka7ml2dSQc1RVEU7wwhXNaqYUHHshAsH4vl1VKnbQluuz5piS66+darJmuhGj2ZmX9SRUO0CtPEXRPHVdmxE5HXdrvdz6f1Iatc42pmvtfrfTiE8F7nXAFLQim1hGODE5HKOfek8Xj87I0WUNqUGITW/DSRm5gYxaFBN6OqG21UUwkhcJGiYhu9q7YexMWjEuQQiAKlbIR2J/SWeaudv29pkmITF4LFmrhNeSGauBqaHmwwM2kiUSj1lI9xD6eZ2Swtqa2sTSlFosZ9M8WNlZdoB9SSmMxMYcbJH7unKIq9iUGcIiLvd85dKiGUBsxEJm7NODmimMvDzovIv4jIs3u93vUt4SBXYFzd5lgHLH6hGo/f5Dqd3UGCNMlpadI4lWhl715gVXU1RdN446c8ik+YANgtt9wyw9x5KxEVplohpTWaNXbdutfC37uieH0ybZ4wrbrf75OINOlRMdUmCrEEmKmpL3xHVf+MmX+62+3ebWZeRJ4tIbyHneuJSglgNroGWwu7zgVkRgjhrV/84hd/OQVeNsLBNPnQJgoHVRIO3hYqCcnsyLV9PqUrNNFQZHWeAyyV9n2biJwL4BUta4Su1RqwCnfWaseQm6DH9ry3RAZNfLAVT7XitdY7b7t372YAOhgMHlhQ8S4ArKYaWZ01bRgRhdNCRP65KIq3tLMWVnPddI+1y+DlqvoY59y3BQkhuacbvqxqTKTqvX/zcGj/SERfW298zKb3yLalEvxEJ52iUDCtRem9X3b+xlKZYuh4QVWfVnj/1eFw6MxMZwAMEy/pm1n6nWv+ErVkk9Zhc3NzBgDz8/OYm5vDwsIC79ixI67SxUUaENHMjMri4uQcFMvnVTMzM6/z3v+shBBQWxPa6aQbCABdYRxpBedL2zYtTNQBUSkiL/Tev6fxUYo8G2YPE5HPgKhPqRU4UowGjDjxn56I/MtwOPzJubm5Oza9A9zJCzUzvuOOO9582mmnPcN5d4EEEUzq76cyFmbMzgnJbx08ePC7AczX816vpRVMp6EM5S855y6UKowNVkzCEmPwODGRigxE5MXe+3KzsxaOokQm4ow6ZOrqZ0SohYN3MfML4z5iDsD3ENGvALjdVIVBPo5F4xClmBFBSkROQvjtotN5Qyrg5ZcLBxvlZRvVpI+S+l3zo6osy19Mm3yFJo0e1pLyapdnfPaUyZDGASJSOudepkHPY8/PBTA+lpCw0v2vNsZgNTw9hECF90tTHFsm/eON8TFoftXYs2dPnbXwRnb8gBAkBhCmTBqogphjK1PVUlVf6L0fr2d91OnNRHS4LMsXwOGv0yDZpMK0pQpmKt77s4tC3nnllVdesq0sCLRUe6VYv9/ajo2pCAjLF8TR/l6tAFFMJLo6yMmWPJMZF0VxGxHdslW7QFVVC415wGyJNl/L0Ot1JRxjrHSiSDWxzeK86wC4EyE8h4riUy1fLMG533fAezHJG/dYGtBJALCwsOB37NhxYG5uTjaxDO99wtVgZnzWWWctjEajVznnPpqypZvOeynPgEWk9N5/6+zs7CuI6FXHqI3ARBTG4/GjHLmXi2oFilkL1hb6zdSx96p6RTKdHjd6ehM07bprGWhi1TAQKOXuv5GZX9miPQHweWa+sEWj8b2FBUIS2AeDAZmZzc7OCjl3R8tcu6psodU84ya7JjgV3HuJc+4toQrBKNY9aEr+xuFS55wHCKICqEkcvaa+L5mpq4KNC++fKaJd5/hHEetILIkN3Mi8rmXD9t4vCbhatungeJbUtoVjPXPQ9CKpqqc75541SWlMe0eUQAAz9TGo9YqNdrpsWQv/TkTe5px7eQhSAebQ6h0EkAshVN77H3zqU5/6c0T0zvVkNWxOFgOZLv1z2RypTi2L4WhmrOWS6moIoAIkdVNueeOsqVgIIi7Lsrd79242M7/KUsGrKie8isObGflUrrO1GlMQYysydJVC1apV01RspCE9M3HedVT1GwCe1BIO6qJRSkSD9LMiohERLRDRYSI6REQHieguIrorFZfR2kiSt/qNuxp6vd7HQggfcs55RFcVWt1FYlaDat1u9hG19eEo64udc29m5p0mUrt429qa+KLwIvLFAwcOvGm1WQvTti4Mh0Nbdl1hIsdELCKXOed+OfE7a5l2F1s0eRcR3UlEd9Dc3H4iup2Ibpudnb11x44dtxHRHfv27asj+HW1G88JFgZWciuEEMIrnHNvCSIVJRMeJt1pyczEOecV9CWIPA+GeeedA0zrSOnIAxkE+BDC2Dn+YQ3hd4hZ0SpkuN5meit1dF0+biuMXSoIGcNIa/ZHtmJ/GjtaO/n13Hfda8HMTmfi30ghVQC1IsuT8JyEg2uZ+QozcxdddNFG+ZyamePbb9+rsWtnAUCpjphp4nOJVVScc68bj8ePWk/Ttk1qEcm6onzffODEJaeuhgCuuuqqRkSwumBI66Ztqchge/fuVbSzENZ5tMsJr6IVshFNJC/XRB5jUiMh7uI6jfFqzxovncLgCt8Rka+HEH6IiP7ZzLp1xPqyBURHEYSWCEhIxSvzFj8tmdlocXHx5SGEAykmxZZ9gk1VnXOzUsneNPbLGbAjIpGyfJ5z7gdCVZUgcjYpr10rn1DRUFXVS84666yFLZjL2O6531cAmgrRiHOuA6J7VPWZ3vu3m1kHyxId1tAPhM2ML7roomMKBqsRflba+DapvX20HJTlS51zbwgiFcwInAQ8mgRuFt4XKnIjA5eS939gZj9hSkMictBW7XazOle9kBBK9v45FsK7kmBve/bsobXwmSk8t7V/aXwmS8pss63lumsQ4JIlX1/Djh9qZiViLBkao24tuKgGGY9fQkSjaQjHzX5w7rmDkeqLAIwiEdXlCBvbN5mZMvMpKSi1u1YhdVObNaFNWEd4IbYjinbMYdO9se6FA9CKDOJ47ain1ba6Pba63J1Qc2xdGoiyQkQ6rfmeaoGOmjrs/+iq6ge63e71ySc2PgqjWy4MHbUHQ97XpyYQKwA+9dRTb1QNr0q13tWW746AlxACOfoRM7uk1W625gsyHA4fDOYrVFWQLFdLilIY1HnvVfR9/X7/b7aoYU+bqRiAKmUq3MDMFxVF8aHUiKg8Cp2tVbCfmtVzrXxkDedOIUtyhSuKN0sIFVkqpwyqOy9RyuooAHyNo7D/JTPrFkXxUdVwqXNuwI69TRhgbKccf/chSAnmnzeR37/uuuv83r17dT159+u1qoQl3291ZGj1idmMLIaWa+FxDP4ZEakM8DwpxwCAYGrqnHOq+pbOzMzfTXN91E3bZjudfxKR17pY9SsFRwKTOnrmRELpnPveEMIVNX/YWhdD2lBoaUxiYwXXKXaVW20E6LHev/TSS1sfpSZ7r+W3bbbfTqejxzv3NBb6Kh6+DoNcxrXUjnV/67knjc231DvfDyG8n5kfR/3+V5M/tmNmzwPQOZZAlLfuE+9q6HR6v1tV1aedcwWBpI7im5TMiLxMRN65sLBwdpI7GxnAOfd25/1ZpiqIzC32YYpsUInJi8iNw/Fwd10oZmvkgubBAzsuVPV/83j8eCL6YhIOhlVVfX9ZlhfW1pJpWynXQutrjepf60abguZ+m5lfmar5sYG4bvZJMKQgtkJVvwzgB6nX+/cUeFmaWVEUxScCwjMAzDvnvMG0Sa2uZQwyH0KowPzc7/iO77zKzHbUG9dax+94tRKWjW2s7tgSBZLlKFK3GdAoUrruQM/juRYI9NtG5k3roM5YkRJEUDMtCu9V5HPs/d5NKhimyQX4RlXd570vTKNbqLZixDknLyLBe/+S0Wj0tLWkPm6OgFAXMZuU2mvZXdBM3olwH6yH2Vhy1y6p652eYTweb4tNgJu+H7Q0RnETtmJm7iDW9P/Voih+BsDIzOj222/viciHVeSlRLQ9BiajoYTErC8XkUE076BddC5KvmbBOXdev9t9Q12ZkYhCNRr9QlEUTw4hVHXBKkPdTNlS9hZRCOFlO3fuPJBMrlsqCJrZ6VVVXc3MT6CZmZuS62tYVdUzvPdXE9HZ0+R720n4tUmzY5aqer/3/gVBpKSmipk15d7MIEVRFKr6lbIsLyGir7RTi5HK+xZUfFLGcomZ3eWc82TWBGg1pvQYDFc6xz8sIh87dOjQqWv1da8jWJCAmMVgS8setCfHNmmDa1wLzrtvFpGKmOpKMc3oOGao6lBUX0hEQ2yC6621/4XBYHCZqs6zY0I9jlb3LYvuQ4Wad/4dZnYWVtnZdXMqKWoz4WjruNu9ikgIYVIWutX/gFotZLvd7pbzglqIaTqw2pJmCTRF7aR+8rGIvNp7/9rEdGV+fv70M04/4yPOuR8y4K72tdZSOS1j06wIama+2+1+0cR+kx37pio36sh1gpk5Va3Y++eUpf13IirN7BGuKF6nqrEkM3NcE2Z1m29xzhUSwu/2er0Pb5VrYXnMBKCvLYriqcx8OKXLjkMIL2XmP1bRrvd+YT1WgfVomlshHKRmaO9n738qhFAibvpUl7i0SbGoQlW/WpbzT+xHS2BbOKjXfTCzojPT+QyL/DAR3e2882a1Sj7RoGLgYlU65y7esWPH1WZ2aqI/Xs98Hot/tMfde2/toli0kmFpiu2er7zyysa1AOBntc5asFa1YGv8/l5V39LpdP55tQWRNrDO3dzc3L+Y2a8zs4PG9pFJfazNLKyiwXn3gBDC69I4HteKwJt1043lYNI+xbaww9YxUQcpmvdaV72yloDTNNqA0Xg8nuYGvH4Bof6nLi3aNGFbajraYMqRJFPzB7z3rzOzDhGNB4PBeTMzM3/hCvcDIqIw+MQMuNU7gdaRqbGhI4sFR0DMjP2hg6+XIF9y7L0RFI3wG6XM1KjeMctrzWxGRN7Ezp2iqtrU85hIpspEXoJ8w4/Hr6pNrlsoHNRa5y3ed16LWFKaAUhKA3sz1MRgWlWVtTXtdNBVV13FrdeWbFJHo6v10GfKfqJVCDtrGQeueW5VVe/23j8/hFAC8NTiukSAaSMcfIOZn9Lv7/qPFYSD9vqvzKygTucfQgg/IqKHY2YMFNQurERgsJcgpXPue6H46IEDB3aux92wFh4Y6gKaqUvi0g9YLTWuVsA8Lr1deumlZmY7ALwVgFOzI7czQ93m/F8OHjz4xhPUi0RTj423i8g1vvDeCDJpwhu3NAJxCCEw809WVXVJ6lx6zPnZrEJJS/30R+bmb0+fdFUZVrIQ1JaQKblGNip/LTFmLR94nb7Ql4IQu0Q0np+f//Zut3slM3+LBFl03s2qCHKg4ba0IsTCKmedtbC4uPiqfr/3kdgZxFLxtbjtC8hZCALge6qq+gQT/VcV0bqNc9NwLVX1ZGYqrfwVHwtbuW2Snqo1jZrZHIDfZeZLRWSUCiNwURSjJDBXW6Xs792794gNagN5+ExEunv3bpaqeid7/3MhhJJQV1Nt2jUDZlIUvlCVG6oqPK0Xu2weVTio7y8JCZ6I9g2Hw2d0Op0/897NhRCi9twKDwTBp2JKjz1116l/tH///mcR0cLxaGT5869WqfGxxk4slqfGk8rGTeMwiE6tczCnwM9f8d4/sgqhpGb/nLQ8oYn15bKzzjpr4USsjzR+RkTlaDR6ARF9lojmNFa5nVS/bQnzRPQ2M/ssgLuPFcu3OQICt/YuM0zku+0pF1x66aXW4jJLTVSNph5jL1OdhK3jgqq+dUuTvo623La2ZJGve+DNjK655hpHROOqqn6Qmf8XM99PQhgDqNNmThuNRt/c7XYXo2CPdm40LS4uAgBmZ2eP1iE7YhFYxGKL7idVKVNjKBsMBjWB14WWVKSnxbCsHnjBA+/OAZFHWoESk/roeDz+WKfTeYqqVgDcpHLGRBsviuKiEIIu6fI3qSguzrkiVOFPu53u/9xGwkHNwMeLi4v3V9U/YebHisjYAE9Gxo5YRB5qZjcB6NVLZzgc1imS1KJHTYcNBgMmIur3+4ZYUhczMzMYDAY8gxlgBjYYDNrWDJ0FDJgFZkGDwYDT54mIeDweHz711FMPLd8I15GH79Lczqnq7zPz06PlwHwdKTJp6mZ19tHnRqPx02dnZ285nnCwjIZCEhI+XZblJQCu9N6fFUKoyMhZ0/gjuhuSkHDJ6aef/gkz+zEiuu14FVLXuW5dCgigiaBCS5Unbva4dVeqbGUtPBHA5RLrSbh2GfPEj9V5V6jqG4ui2Hci10drnX/JzH4JwAcsZlc4YImrn1UleF88LITwzqIonnWMQmmbIyDUqXhNcF/dYcBWsi9sDz4KAEVRtFKZJiWil84D8bRM+OuEWyK5NKVlm9YM06pz3uDiiy8OIYSfI6LfJKCrIiWICoAgIagB3+yc/6cQwohAgYhUTZmZycy43+9bKtUaZXtTmogAkxLc1AN61p1Ybczq1td15LB1Oh1D7A1NADA3NydEbCpycHFx8fEAbtvG9fC3CgYAi4uLr3bO/QARda1OmQYBdXUNAoWqEorzFjuBJAHfYOadd6py82g8etEWZi0cVbtbXFz8L71e7w+Z+WGqUhJQWGwGbCKmBLxLggyMzKdurSiKAhKaAlCcYo8UMWrfut0umRmFEMDE2u12TUTQ6XQ4IBAFQq/bg5pSarUuAVCCEAK40+mwiFC321Ui6hdF8XsAfmm9tfFblgM5dOjQaSLy5865/5Y0el/vVsnaAwKC874jIp91zj1ldnb2rvWUM28JCZ8Zj8eP895/2Hv/sHhdcu0tiMyiu8G7/6aKvx6NRs9IG9e0NsworUKcr40lqeV441JZplBtQEFqei0w0/sQ3ahLQ9NSIyYX3TfXMvOeE9Xm/ChCwu+JyGOdc8+XECoDnLX2MwO5VE31x8qyvIaI3nu0udmcZk1HC06ZjOj29BdXFdDpNBJo3Q4vBQLDVLksS95aTp/GtgkYw2RDjRICHU0oWOvGWRNNCOFZzrl3hxAEZoGYvXMOqgo1ikIJ865JyEb0SoIsVtW22OeaWj3WjJqGOm3zdRJ6aMVa6jRpEAWX5CQzi010CKcMhoMOEOujI3eBbI+bprn81+Fw8d293sxLGxPxRBirK+g0Jsla7LRJS0gXgvzq3PZyLTARycLCwjndbvcjzHy2iMQAvUltUQKTmdlOx3xKTWd1N1yDNvn9k87HNGGorX4yjVbOjInOClCssBsr6cUePa1OmrGpGTMzFKdvkLe6FCR85szMzJ8z82OChBIEj2Rat2biUHef/MzCrbc+bdd55x3cYDlzMbOCiP7VzJ6oqh/33n9zLSQscXxO3A0P995/cn5+/hIi+pdp0o2DoybJsRZ3UyONVsQbTfZxW0+1RyIiLcvyN5nduSGEilrWt6T8GhMgIlVZli+dmZkZbUEvkpYR3AjAKyTI9xPzAyyavRnt2DozFhFhx1eMRqO/SZksRwitm7PZJb+PtbodAa2243rkpG0L+SDdc9M83ghMXDOJpGHQlgoIS7pDtBlWM/ZNlcppjGvdC/6BUV6i2MbUDBoESTuDksFURERFRUSkEpGQ/g8iGkREJKhI0CBBQ3xf4vuafkpofSedTVVFVCT+iK+bmajF92BWqYiaWcN09uzZk6WCFfcW46985auvq6rqy975InXiRG1MWFYwA62kB/HO+6qq/vKKK674w2SS3FLrwXLm672fA3CKVEHNzFmrbk6ddJ162IiqiqoJEh2Z1o3UVETiUdOXRuISNYtEKPX3689GSlap31axSKhBTYKpBlMLsFiGXDcwbC3h4Kx+v/8JZn5MFIbgJ1Id6jTzunvgNXffffeTW8KBbGTMWzEJX6mq6hIVudl7X1hqPdz0honCl1fR0jn3wH6//7HhcPjQjbYfbu8XMhaztsXArDGGgY7oxbDmlPimjfNo9PSiKJ4uQRqhul1zKgp/zpvZb87MzHwmfU+3cF0wEd0plbyKmVuCCjUVgSkWPhPH7rTCF++oa2QcIX1vosneON2YJ2exZUzdglO3m3Y3cVnR0rQYi0VFqHGWFMX2EGhaAarteW1XRp0iSizx0baKkkzqPCcFqy6jUptdQGaUxKzUuNpiEdK6m0lqKERJiaVJyTer07eb8wBEzEwEIuccNVXh1JiW+YMylloRAPC3f/u3312W5UuCBo3rM5WDpWXuNIueB1MzZmYJ4Z577rnnsrrM+HZz4ZiZJPcWt8XjuvxuDM6M9NlkFqAp59A2b9aCd4p+I4IZwSLBoqFrqw2LS/+LgXMcA2fqNWOUvPRktj6e28QczNuZ/f7M1c65C2MckPkmbNksJY5RSMLB3y4sLDz9fve73+HaLTElWgpm5nu93leCDJ+sqrd57woDBJOVXk+BDyFUzrkHFUXxicFg8KCNCgkt+7emPjEp679per9UXT2KULkKQcQOHDiw03v/BtVo2qSmo8kkbC2N9RcPHjz4mq1wLRzN1dCd6f6RVNVHnXNFjEWulzYhpS47ERmz4x8cjYY/tdK8bFIlRQrN2gRBTNKCaiZuu3bs09TLwECkBlOLDnNNNklFVW0to08BVEQkBBIY1ffcPqY7ndG3GkDRx2owAerrx9cQmU/UxAAxQMgQiCgQIRghwCwA6X2DAFGLA0hiWo7FcwEBRMGAYKYCQzqnCWC15UBUtbkeABmNRtmCcHwTsd+xY8dfVGX1Xud9AUIJIiFKc0gkRCRGaS4IFTO7cVn+2hlnnPHlrdSOjmNFMEu0RYk2jRLdmEl8L1oKAAgRhWg5QKQvW0aTqT07zIQMQi36M1ii13QYJRqdrAEYhNJ4GiBEHBraXofWTERyxx13nKN9/Zhj/n9DCAOAyJQCNN57ul5wzhUicvWhQ4eesmvXrrs3Eu9wLCFh3759vtud+5fhcPhDqvqN1DSoqselHnMCmQQZMPO3dLvdjw0ODs5bT+OgFcZFYQhxXhAACnG+Nc0VhJmr5UrgWlwLp5xyyuXOufPNZJxM4JHvxbURiMhUdaiqP7tFvUiOZTGkSuQyEbmFHXsAFRGECAGqNd2biJZFUew5cODAudOYl2NKuQAwHAx/U1UthFBWVaUhBAkRQzOz4XD42vR5vx1cDPWALCwsPKqqKrHl0PijHI/DwsLC/1M/62paJ097bEej0W/bCoiWd7OyLD/evr92Lvda6wXUFfTKsnyxbXOU4zIcPHjwQdMe95PQz8Bmxnffffeucjy8YTVjG0L4czOj1M1wuz1PdGcOhw9OVR+3N52W5R+3ec4q54tsPH5UFaqvr+YaVVl9MHVXxSbVITiCR4zH4wtEwldXR09ye1mW37We+iV1Z1sAWFxcfPIqaPcFqx2HFr90AFBV1RNXOae/1h6L7bTWAWA4HP6g1BvEscfqL8ysV9NcNNJM2bQBAMPR8G3O6wcrgAoUZGYIIcB7Uy2psBFurjWa7SBt1dL17Ozsf1RVdXEIwYcQnIiwc7AQoqPLey+j0eg/zIz27NljR9NU20S/zsCYla0bEb8VQvgkAIgIR2XdqZmJjxb7W5eb1tZjYlt2jmtV9Q8A9MxsJlkwxqoarO6U0mRSxE4WMc7QmkZNqOv814Vqoi3YgdmntwSAqooyk6gCzMyqWgDGtqR3ZWoGEAvigIicalhg5vksAhyf1s2MTz311EMLCwsvJA7PM7MAoFg2vs5gBYFoMBhcvmvXLjOz7VjrwgBgvqoW+t7/fgihAEMZTCpax8UyAM/M7UJeUFVK9mByzHVEhoBYYpMfJQUKjh6ydjtptrpKYavlcPKHN+NERqysICMFUMXr86fX+nz/+Z//2TvrrLOe5kCfr6rq75MbpZmn1LETqtp3RF/2hb+8VaRos+dMUkzCv41GoycWBb1KRHakSoIupVtGi7xjMLQCuGNmTwVwPYDhWi941VVX1QP9n6Gq/iiVFi4SDXNyu5aIKZdfXo0FocWzCYDdcsstMyGE7zOzTyQeV1hTmInNICH5mL5WFMUbEl3JdlzrRPTJsix/XlS/n+KeW6immNnkPkd0I3dGo9EjduzY8fn0PFnTWqdkdsxNfz1FP6Z9f8frRZ/TADMNnww0MEUBfNuO/5pdBCnjCusIzFvv+CNlk6xDw11P8ODU53wFSwZvoxofG7YkrJZ+2nMydQvCssFuD/jywdcTtaBXuxBbBOJaEucRAtSePXtW1RN+k02qxxLs7GiEvYEWsnVZ2pW+TytodHQcjY+W/d5OGlr+/dV037MTTVcngSXBjjKvK6WIbttxre8rrV8+Cq0cjW6P9kzL6a9Ng+tJoV1O82sOlmtbPlZ5vVVvvBsRFlvp09K6RzsGf1hCV1OYc3ecuW4sPKt5jva9HYfv3SvWx2SKV+1q0vZY0Am8wy3TXteR/0/LiHDNm+1maWjH89lt9thu1L+/0aqOxzgvkGsfbMp83luErmnHnhzNCtd+faVrTpM3bOSZtqFWPnU6W+01Nmu8760KyWr3tfuEi2Eam/V2M8luB3fBVi6m7C7JWC/zuze5JY4ngKxXgTnR/G0zFZvjKA62Gfe7Xeln2vOYYxAyMjIyTjKB6N5k9ZnWvU5b8Ls3j2sWEDIyMjIyjtjIskUtY1rgPAQZGRnbbaPLtSzWoe1lwSAjIyMjIyOjLUxlgSojIyMjIyPjCAEhj0Ien4yMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIxj4/8HDuvp38rLdvsAAAAASUVORK5CYII=";

const fb = (id: number | string) => `https://crests.football-data.org/${id}.png`;

type Team = { n: string; s: string; c: string; u?: string; ud?: string; w?: string; flag?: string };

type League = { n: string; s: string; c: string; u?: string; w?: string; flag?: string };
const L: Record<string, League> = {
  pl: { n: "Premier League", s: "PL", c: "#3d195b", u: fb("PL"), w: "Premier_League" },
  la: { n: "LaLiga", s: "LL", c: "#e5182a", u: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/laligaaaa.png", w: "La_Liga" },
  sa: { n: "Serie A", s: "SA", c: "#0a6cff", u: fb("SA"), w: "Serie_A" },
  bl: { n: "Bundesliga", s: "BL", c: "#d20515", u: fb("BL1"), w: "Bundesliga" },
  l1: { n: "Ligue 1", s: "L1", c: "#0b1d4d", u: fb("FL1"), w: "Ligue_1" },
  ucl: { n: "Champions League", s: "UCL", c: "#0a2a6b", u: fb("CL"), w: "UEFA_Champions_League" },
  sl: { n: "Turkish Super League", s: "SL", c: "#e5182a", w: "Süper_Lig" },
  nba: { n: "NBA", s: "NBA", c: "#c8102e", u: "https://cdn.nba.com/logos/leagues/logo-nba.svg", w: "National_Basketball_Association" },
  el: { n: "EuroLeague", s: "EL", c: "#f26b21", w: "EuroLeague" },
  f1: { n: "Formula 1", s: "F1", c: "#e10600", w: "Formula_One" },
  atp: { n: "ATP Tour", s: "ATP", c: "#0b2a6b", w: "ATP_Tour" },
  wta: { n: "WTA", s: "WTA", c: "#8a2be2", w: "Women's_Tennis_Association" },
  motogp: { n: "MotoGP", s: "GP", c: "#111111", w: "Grand_Prix_motorcycle_racing" },
  nfl: { n: "NFL", s: "NFL", c: "#013369", w: "National_Football_League" },
  mlb: { n: "MLB", s: "MLB", c: "#041e42", w: "Major_League_Baseball" },
  nhl: { n: "NHL", s: "NHL", c: "#111111", w: "National_Hockey_League" },
  wnba: { n: "WNBA", s: "WNBA", c: "#e4572e", w: "Women's_National_Basketball_Association" },
  ufc: { n: "UFC", s: "UFC", c: "#d20a0a", w: "Ultimate_Fighting_Championship" },
  mls: { n: "MLS", s: "MLS", c: "#0a2a6b", w: "Major_League_Soccer" },
  nascar: { n: "NASCAR", s: "NAS", c: "#d4a800", w: "NASCAR" },
  pga: { n: "PGA Tour", s: "PGA", c: "#0a2a6b", w: "PGA_Tour" },
  football: { n: "Football", s: "FB", c: "#0f5a3f", flag: "⚽" },
  cricket: { n: "Cricket", s: "CRI", c: "#0a7a3a", flag: "🏏" },
  volleyball: { n: "Volleyball", s: "VOL", c: "#f26b21", flag: "🏐" },
  rugby: { n: "Rugby", s: "RUG", c: "#7a003c", flag: "🏉" },
  boxing: { n: "Boxing", s: "BOX", c: "#c8102e", flag: "🥊" },
  athletics: { n: "Athletics", s: "ATH", c: "#0b2a6b", flag: "🏃" },
  badminton: { n: "Badminton", s: "BAD", c: "#0a7a3a", flag: "🏸" },
  tabletennis: { n: "Table Tennis", s: "TT", c: "#c8102e", flag: "🏓" },
  swimming: { n: "Swimming", s: "SWI", c: "#1c7ed6", flag: "🏊" },
  esports: { n: "E-Sports", s: "ESP", c: "#6d28d9", flag: "🎮" },
};

const wikiCache: Record<string, Promise<string | null>> = {};
function wikiLogo(title: string): Promise<string | null> {
  if (!wikiCache[title]) {
    wikiCache[title] = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j && j.thumbnail && j.thumbnail.source ? (j.thumbnail.source as string) : null))
      .catch(() => null);
  }
  return wikiCache[title];
}

function Logo({ item, size = 20 }: { item: Team | League; size?: number }) {
  const direct = item.u && item.u !== "ONUR" ? item.u : undefined;
  const [src, setSrc] = useState<string | undefined>(direct);
  const [triedWiki, setTriedWiki] = useState(false);
  const [bad, setBad] = useState(false);
  const flag = (item as Team).flag;

  useEffect(() => {
    if (direct || !item.w || flag) return;
    let off = false;
    setTriedWiki(true);
    wikiLogo(item.w).then((u) => {
      if (off) return;
      if (u) setSrc(u);
      else setBad(true);
    });
    return () => {
      off = true;
    };
  }, [direct, item.w, flag]);

  const fail = () => {
    if (!triedWiki && item.w) {
      setTriedWiki(true);
      wikiLogo(item.w).then((u) => (u ? setSrc(u) : setBad(true)));
    } else setBad(true);
  };

  if (flag)
    return (
      <span className="sp-badge" style={{ width: size, height: size, fontSize: size * 0.8, background: "#f1f2f4" }}>
        {flag}
      </span>
    );
  if (!src || bad)
    return (
      <span
        className="sp-badge"
        style={{ width: size, height: size, background: item.c, fontSize: Math.max(7, size * 0.3) }}
      >
        {item.s.slice(0, 3)}
      </span>
    );
  /* siyah logolar: koyu zeminde (üst menü, karanlık mod) ESPN'in beyaz sürümü gösterilir */
  const ud = (item as Team).ud;
  if (ud && src === direct)
    return (
      <>
        <img className="sp-logo lgl" src={src} alt={item.n} width={size} height={size} style={{ width: size, height: size }} onError={fail} />
        <img className="sp-logo lgd" src={ud} alt={item.n} width={size} height={size} style={{ width: size, height: size }} />
      </>
    );
  return (
    <img
      className="sp-logo"
      src={src}
      alt={item.n}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      onError={fail}
      loading="lazy"
    />
  );
}

/* =========================================================
   PHOTOS
   Every slot has a built-in illustrated background, so nothing
   is ever empty. To use a real photo, pass `src="ONUR"`
   (files in /public/images/). It is drawn on top of the artwork.
   ========================================================= */
type Kind = "football" | "basketball" | "tennis" | "f1" | "arena";
const PAL: Record<Kind, string[][]> = {
  football: [["#0f5a3f", "#04140f"], ["#14506b", "#050e12"], ["#2a5a2e", "#06100b"]],
  basketball: [["#9a3a0f", "#150703"], ["#7a2424", "#120606"], ["#8a4a0c", "#140a02"]],
  tennis: [["#24704f", "#06120d"], ["#2f5f8f", "#070d14"]],
  f1: [["#a30f1c", "#0e0204"], ["#2e323b", "#050608"]],
  arena: [["#35395a", "#07080d"], ["#4a2a47", "#0a050a"]],
};

function Art({ kind, seed = 0 }: { kind: Kind; seed?: number }) {
  const id = useId().replace(/:/g, "");
  const p = PAL[kind][seed % PAL[kind].length];
  const dx = (seed % 4) * 38;
  const ln = { stroke: "#fff", strokeOpacity: 0.2, strokeWidth: 3, fill: "none" } as const;
  return (
    <svg className="sp-art" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id + "b"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p[0]} />
          <stop offset="1" stopColor={p[1]} />
        </linearGradient>
        <radialGradient id={id + "l"} cx=".72" cy=".2" r=".65">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#${id}b)`} />
      <rect width="800" height="500" fill={`url(#${id}l)`} />
      <g transform={`translate(${dx - 60} 0)`}>
        {/* light beams */}
        <polygon points="560,0 610,0 760,500 420,500" fill="#fff" opacity=".05" />
        <polygon points="300,0 340,0 470,500 150,500" fill="#fff" opacity=".04" />

        {kind === "football" && (
          <g>
            <path d="M-100 500 L260 250 H900 V500Z" fill="#fff" opacity=".05" />
            <circle cx="520" cy="360" r="120" {...ln} />
            <line x1="520" y1="250" x2="520" y2="500" {...ln} />
            <rect x="330" y="250" width="380" height="240" {...ln} />
            <circle cx="520" cy="360" r="6" fill="#fff" fillOpacity=".35" />
            <circle cx="640" cy="170" r="34" fill="#fff" fillOpacity=".92" />
            <polygon points="640,150 658,163 651,184 629,184 622,163" fill="#111" fillOpacity=".85" />
          </g>
        )}
        {kind === "basketball" && (
          <g>
            <path d="M260 500 A260 260 0 0 1 780 500" {...ln} />
            <rect x="420" y="330" width="200" height="170" {...ln} />
            <rect x="470" y="110" width="100" height="70" rx="4" {...ln} strokeOpacity=".35" />
            <ellipse cx="520" cy="205" rx="34" ry="9" fill="none" stroke="#ff7a1a" strokeWidth="5" />
            <circle cx="640" cy="290" r="44" fill="#ee6c1a" />
            <path d="M596 290h88M640 246v88M610 258c20 20 20 54 0 74M670 258c-20 20-20 54 0 74" stroke="#5a2306" strokeWidth="3" fill="none" />
          </g>
        )}
        {kind === "tennis" && (
          <g>
            <path d="M120 500 L300 230 H760 L900 500Z" fill="#fff" opacity=".05" />
            <path d="M210 500 L340 230 M780 500 L690 230 M300 360 H820 M520 230 V500" {...ln} />
            <line x1="250" y1="300" x2="760" y2="300" stroke="#fff" strokeOpacity=".4" strokeWidth="4" />
            <circle cx="650" cy="150" r="30" fill="#d6f24a" />
            <path d="M624 138c14 8 14 30 0 38M676 138c-14 8-14 30 0 38" stroke="#fff" strokeWidth="3" fill="none" strokeOpacity=".8" />
          </g>
        )}
        {kind === "f1" && (
          <g>
            <path d="M-40 430 C160 260 320 480 470 330 S700 200 860 270" stroke="#fff" strokeOpacity=".14" strokeWidth="64" fill="none" strokeLinecap="round" />
            <path d="M-40 430 C160 260 320 480 470 330 S700 200 860 270" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeDasharray="18 16" fill="none" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={80 + i * 40} y1={90 + i * 34} x2={330 + i * 40} y2={90 + i * 34} stroke="#fff" strokeOpacity=".16" strokeWidth="3" />
            ))}
            <g transform="translate(430 230)">
              <polygon points="0,40 150,26 188,34 230,30 236,50 150,64 20,64" fill="#fff" fillOpacity=".92" />
              <polygon points="214,18 246,18 246,60 232,60" fill="#e10600" />
              <circle cx="46" cy="66" r="20" fill="#111" />
              <circle cx="176" cy="66" r="20" fill="#111" />
              <ellipse cx="108" cy="30" rx="22" ry="12" fill="#111" fillOpacity=".8" />
            </g>
          </g>
        )}
        {kind === "arena" && (
          <g>
            <polygon points="140,0 190,0 330,300 40,300" fill="#fff" opacity=".07" />
            <polygon points="690,0 740,0 840,300 560,300" fill="#fff" opacity=".07" />
            <path d="M0 360 Q400 280 800 360 V500 H0Z" fill="#000" opacity=".35" />
            {Array.from({ length: 34 }).map((_, i) => (
              <circle key={i} cx={i * 25 + (i % 2) * 8} cy={380 + ((i * 37) % 70)} r={9 + (i % 3) * 2} fill="#000" opacity=".5" />
            ))}
            <path d="M520 130h120v40c0 40-30 66-60 66s-60-26-60-66z" fill="#f4c542" opacity=".9" />
            <rect x="560" y="236" width="40" height="22" fill="#f4c542" opacity=".9" />
            <rect x="540" y="258" width="80" height="14" rx="3" fill="#f4c542" opacity=".9" />
          </g>
        )}
      </g>
    </svg>
  );
}

/* "wiki:Sayfa_Adi" adresleri Wikipedia/Wikimedia'dan otomatik foto ceker. Logo/svg gelenler elenir. */
const wikiPhotoCache: Record<string, Promise<string[]>> = {};
function wikiPhoto(title: string): Promise<string[]> {
  if (!wikiPhotoCache[title]) {
    wikiPhotoCache[title] = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return [];
        const th = j.thumbnail && j.thumbnail.source ? (j.thumbnail.source as string) : null;
        const og = j.originalimage && j.originalimage.source ? (j.originalimage.source as string) : null;
        const ow = j.originalimage && j.originalimage.width ? (j.originalimage.width as number) : 0;
        if (!th && !og) return [];
        if (/\.svg(\.png)?$/i.test(og || th || "") || /logo/i.test(og || th || "")) return [];
        const out: string[] = [];
        if (th && /\/\d+px-/.test(th) && ow > 960) out.push(th.replace(/\/\d+px-/, "/960px-"));
        else if (og && ow && ow <= 1600) out.push(og);
        if (th) out.push(th);
        return out;
      })
      .catch(() => []);
  }
  return wikiPhotoCache[title];
}

/* "cm:Isim" adresleri Wikimedia Commons'tan YATAY (landscape) sporcu fotolari ceker. Once kategoriye, bulamazsa aramaya bakar. */
const cmCache: Record<string, Promise<string[]>> = {};
const CM_BAD = /logo|flag|map|signature|autograph|stamp|banner|poster|cartoon|caricature|wax|statue|card|coat|crest|badge|icon|screenshot|stadium/i;
type CmInfo = { thumburl?: string; thumbwidth?: number; thumbheight?: number; width?: number; height?: number; mime?: string };
function cmQuery(extra: string): Promise<string[]> {
  const url =
    "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=960" +
    extra;
  return fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const pages = j && j.query && j.query.pages ? (Object.values(j.query.pages) as { title?: string; imageinfo?: CmInfo[] }[]) : [];
      const list = pages
        .map((p) => ({ title: p.title || "", ii: p.imageinfo && p.imageinfo[0] }))
        .filter((x) => x.ii && x.ii.mime === "image/jpeg" && x.ii.thumburl && !CM_BAD.test(x.title))
        .map((x) => ({ u: x.ii!.thumburl as string, w: x.ii!.width || 0, h: x.ii!.height || 1 }))
        .filter((x) => x.w >= 1000 && x.w / x.h >= 1.4 && x.w / x.h <= 2.3)
        .sort((a, b) => b.w - a.w);
      return list.map((x) => x.u).slice(0, 4);
    })
    .catch(() => [] as string[]);
}
function commonsPhotos(name: string): Promise<string[]> {
  if (!cmCache[name]) {
    const enc = encodeURIComponent(name);
    cmCache[name] = cmQuery(`&generator=categorymembers&gcmtype=file&gcmlimit=80&gcmtitle=${encodeURIComponent("Category:" + name)}`).then((r) =>
      r.length ? r : cmQuery(`&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=${encodeURIComponent("filetype:bitmap " + name)}`)
    );
    void enc;
  }
  return cmCache[name];
}

function Photo({ src, kind, seed = 0, alts, top }: { src?: string; kind: Kind; seed?: number; alts?: string[]; top?: boolean }) {
  const all = [src, ...(alts || [])].filter((u): u is string => Boolean(u) && u !== "ONUR");
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setIdx(0);
  }, [src]);
  const cur = all[idx];
  return (
    <div className="sp-photo">
      <Art kind={kind} seed={seed} />
      {cur && <img className={"sp-img" + (top ? " wk" : "")} src={cur} alt="" onError={() => setIdx((i) => i + 1)} loading="lazy" />}
    </div>
  );
}

function HeroPhoto({ src, kind, seed = 0 }: { src?: string; kind: Kind; seed?: number }) {
  const [ok, setOk] = useState(Boolean(src) && src !== "ONUR");
  const has = Boolean(src) && ok;
  return (
    <div className="sp-hp">
      {has ? (
        <div className="sp-hstage">
          <div className="sp-hmir l"><img src={src} alt="" aria-hidden="true" /></div>
          <div className="sp-hmain"><img src={src} alt="" onError={() => setOk(false)} /></div>
          <div className="sp-hmir r"><img src={src} alt="" aria-hidden="true" /></div>
        </div>
      ) : (
        <div className="sp-photo"><Art kind={kind} seed={seed} /></div>
      )}
      <div className="sp-hshade" />
    </div>
  );
}

const cl = (p: string) => `https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/${p}`;
const TIMES = ["2 hours ago", "3 hours ago", "5 hours ago", "7 hours ago", "9 hours ago"];

type Sport = { k: string; name: string; kind: Kind; chips: string[]; imgs: string[]; alt?: string[]; items: [string, string][] };

/* Bloktaki 5 gorsel: wiki: ile baslayanlar Wikipedia'dan gelir, ayni blokta ayni foto tekrar etmez */
const isRemote = (s: string) => s.startsWith("wiki:") || s.startsWith("cm:");
const resolveImg = (s: string): Promise<string[]> =>
  s.startsWith("cm:") ? commonsPhotos(s.slice(3)) : wikiPhoto(s.startsWith("wiki:") ? s.slice(5) : s);
const imgKey = (u: string) => u.replace(/\/\d+px-/, "/");

function useInView(ref: { current: HTMLElement | null }): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

function useBlockImages(sp: Sport, enabled: boolean): string[][] {
  const [res, setRes] = useState<string[][]>(() => sp.imgs.map((s) => (isRemote(s) || s === "ONUR" ? [] : [s])));
  useEffect(() => {
    if (!enabled) return;
    let off = false;
    const pool = sp.alt || [];
    Promise.all([
      ...sp.imgs.map((s) => (isRemote(s) ? resolveImg(s) : Promise.resolve([] as string[]))),
      ...pool.map((x) => resolveImg(x)),
    ]).then((all) => {
      if (off) return;
      const own = all.slice(0, sp.imgs.length);
      const extra = all.slice(sp.imgs.length).filter((a) => a.length);
      const used = new Set<string>(sp.imgs.filter((s) => !isRemote(s) && s !== "ONUR").map(imgKey));
      const out = sp.imgs.map((s, i) => {
        if (!isRemote(s)) return s === "ONUR" ? [] : [s];
        for (const c of [own[i], ...extra]) {
          const u = c && c.find((x) => !used.has(imgKey(x)));
          if (u) {
            used.add(imgKey(u));
            return [u, ...c.filter((x) => x !== u)];
          }
        }
        return [] as string[];
      });
      setRes(out);
    });
    return () => {
      off = true;
    };
  }, [sp, enabled]);
  return res;
}

function SportBlock({ sp, bi }: { sp: Sport; bi: number }) {
  const secRef = useRef<HTMLElement>(null);
  const seen = useInView(secRef);
  const imgs = useBlockImages(sp, seen);
  const bigRight = bi % 2 === 1;
  const [bl, bt] = sp.items[0];
  const pic = (i: number, seed: number) => {
    const l = imgs[i] || [];
    return <Photo src={l[0]} alts={l.slice(1)} top={isRemote(sp.imgs[i])} kind={sp.kind} seed={seed} />;
  };
  const big = (
    <a key="big" className="sp-bigt" href="#">
      <div className="im">{pic(0, bi)}</div>
      <div className="tx">
        <small className="sp-lbl">{bl}</small>
        <h3>{bt}</h3>
        <span>🕑 {TIMES[0]}</span>
      </div>
    </a>
  );
  const grid = (
    <div key="grid" className="sp-mg">
      {sp.items.slice(1).map(([lbl, t], i) => (
        <a key={i} className="sp-mt" href="#">
          <div className="im">{pic(i + 1, bi + i + 1)}</div>
          <small>{lbl}</small>
          <h4>{t}</h4>
          <span>{TIMES[i + 1]}</span>
        </a>
      ))}
    </div>
  );
  return (
    <section className="sp-blk" ref={secRef}>
      <div className="sp-bh">
        <h2>{sp.name}</h2>
        <a href="#">See all →</a>
      </div>
      <div className="sp-chips">
        {sp.chips.map((c) => (
          <a key={c} href="#">{c}</a>
        ))}
      </div>
      <div className="sp-bg">{bigRight ? [grid, big] : [big, grid]}</div>
    </section>
  );
}

const FOOT_SPORTS = ["Football / Soccer", "American Football", "Basketball", "Baseball", "Field Hockey / Ice Hockey", "Cricket", "Tennis", "Boxing", "Formula 1 / Motor Racing", "Volleyball", "Table Tennis", "Rugby", "Golf", "Athletics (Track and Field)", "Badminton", "Swimming", "Gymnastics", "Cycling", "Wrestling", "Mixed Martial Arts (MMA)", "Skiing", "Surfing", "Handball", "Equestrian / Horse Riding", "Skateboarding", "Bowling", "Judo", "Archery", "Weightlifting", "Snooker / Billiard"];
const FOOT_LEAGUES = ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1", "Turkish Super League", "Primeira Liga", "Eredivisie", "Champions League", "Europa League", "Conference League", "NBA"];
const FOOT_LEAGUE_HREF: Record<string, string> = {"Premier League":"/premier-league","LaLiga":"/laliga","Serie A":"/seria","Bundesliga":"/bundesliga","Ligue 1":"/ligue1","Champions League":"/championsleague","NBA":"/nba","Turkish Super League":"/turkish-super-league","Primeira Liga":"/primeira-liga","Eredivisie":"/eredivisie","Europa League":"/europa-league","Conference League":"/conference-league"};
const FOOT_CO: [string, string][] = [["About Us", "https://thevexia.com/about"], ["Editorial Standards", "https://thevexia.com/editorial-standards"], ["Contact Us", "https://thevexia.com/contact"], ["Privacy Policy", "https://thevexia.com/privacy-policy"], ["Terms of Service", "https://thevexia.com/terms-of-service"]];
const FONT_IMPORT = "@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&display=swap');";
const FOOT_LOGOS = ["pl", "la", "sa", "bl", "l1", "ucl", "sl", "nba", "wnba", "nfl", "mlb", "nhl", "atp", "wta", "f1", "motogp", "mls", "ufc", "rugby", "pga"];

type ClTeam = Team & { feat?: boolean; conf?: "E" | "W" };
/* ---------- DİĞER TÜM TAKIMLAR (Süper Lig dışı) ----------
   Ana sayfadaki her takım /team/<anahtar> adresinde açılsın diye burada tanımlıdır.
   Menü, puan tablosu ve program yalnızca Süper Lig takımlarını (NT) kullanır; bu takımlar sadece kendi sayfalarında görünür. */
const nba = (id: number) => `https://cdn.nba.com/logos/nba/${id}/primary/L/logo.svg`;
const OT: Record<string, ClTeam> = {
  arsenal: { n: "Arsenal", s: "ARS", c: "#e5182a", u: fb(57), w: "Arsenal_F.C." },
  mancity: { n: "Man City", s: "MCI", c: "#6cabdd", u: fb(65), w: "Manchester_City_F.C." },
  liverpool: { n: "Liverpool", s: "LIV", c: "#c8102e", u: fb(64), w: "Liverpool_F.C." },
  villa: { n: "Aston Villa", s: "AVL", c: "#7a003c", u: fb(58), w: "Aston_Villa_F.C." },
  spurs: { n: "Tottenham", s: "TOT", c: "#132257", u: fb(73), w: "Tottenham_Hotspur_F.C." },
  realmadrid: { n: "Real Madrid", s: "RMA", c: "#555a66", u: fb(86), w: "Real_Madrid_CF" },
  barcelona: { n: "Barcelona", s: "BAR", c: "#a50044", u: fb(81), w: "FC_Barcelona" },
  girona: { n: "Girona", s: "GIR", c: "#d11a2a", u: fb(298), w: "Girona_FC" },
  atletico: { n: "Atlético Madrid", s: "ATM", c: "#c8102e", u: fb(78), w: "Atlético_Madrid" },
  athletic: { n: "Athletic Club", s: "ATH", c: "#c8102e", u: fb(77), w: "Athletic_Bilbao" },
  inter: { n: "Inter", s: "INT", c: "#0a2a6b", u: fb(108), w: "Inter_Milan" },
  milan: { n: "Milan", s: "MIL", c: "#c8102e", u: fb(98), w: "AC_Milan" },
  juventus: { n: "Juventus", s: "JUV", c: "#222222", u: fb(109), w: "Juventus_FC" },
  napoli: { n: "Napoli", s: "NAP", c: "#1c7ed6", u: fb(113), w: "S.S.C._Napoli" },
  atalanta: { n: "Atalanta", s: "ATA", c: "#1c5fa8", u: fb(102), w: "Atalanta_B.C." },
  leverkusen: { n: "Leverkusen", s: "B04", c: "#e32219", u: fb(3), w: "Bayer_04_Leverkusen" },
  bayern: { n: "Bayern", s: "FCB", c: "#dc052d", u: fb(5), w: "FC_Bayern_Munich" },
  stuttgart: { n: "Stuttgart", s: "VFB", c: "#c8102e", u: fb(10), w: "VfB_Stuttgart" },
  dortmund: { n: "Dortmund", s: "BVB", c: "#b59f00", u: fb(4), w: "Borussia_Dortmund" },
  leipzig: { n: "Leipzig", s: "RBL", c: "#cc1e4a", u: fb(721), w: "RB_Leipzig" },
  psg: { n: "PSG", s: "PSG", c: "#004170", u: fb(524), w: "Paris_Saint-Germain_F.C." },
  monaco: { n: "Monaco", s: "ASM", c: "#e32219", u: fb(548), w: "AS_Monaco_FC" },
  marseille: { n: "Marseille", s: "OM", c: "#2faee0", u: fb(516), w: "Olympique_de_Marseille" },
  lille: { n: "Lille", s: "LOSC", c: "#c8102e", u: fb(521), w: "Lille_OSC" },
  lyon: { n: "Lyon", s: "OL", c: "#1c3f94", u: fb(523), w: "Olympique_Lyonnais" },
  lakers: { n: "Lakers", s: "LAL", c: "#552583", u: nba(1610612747), w: "Los_Angeles_Lakers" },
  celtics: { n: "Celtics", s: "BOS", c: "#007a33", u: nba(1610612738), w: "Boston_Celtics" },
  warriors: { n: "Warriors", s: "GSW", c: "#1d428a", u: nba(1610612744), w: "Golden_State_Warriors" },
  nuggets: { n: "Nuggets", s: "DEN", c: "#0e2240", u: nba(1610612743), w: "Denver_Nuggets" },
  bucks: { n: "Bucks", s: "MIL", c: "#00471b", u: nba(1610612749), w: "Milwaukee_Bucks" },
  heat: { n: "Heat", s: "MIA", c: "#98002e", u: nba(1610612748), w: "Miami_Heat" },
  knicks: { n: "Knicks", s: "NYK", c: "#006bb6", u: nba(1610612752), w: "New_York_Knicks" },
  suns: { n: "Suns", s: "PHX", c: "#e56020", u: nba(1610612756), w: "Phoenix_Suns" },
  thunder: { n: "Thunder", s: "OKC", c: "#007ac1", u: nba(1610612760), w: "Oklahoma_City_Thunder" },
  mavs: { n: "Mavericks", s: "DAL", c: "#00538c", u: nba(1610612742), w: "Dallas_Mavericks" },
  sixers: { n: "76ers", s: "PHI", c: "#006bb6", u: nba(1610612755), w: "Philadelphia_76ers" },
  cavs: { n: "Cavaliers", s: "CLE", c: "#860038", u: nba(1610612739), w: "Cleveland_Cavaliers" },
  efes: { n: "Anadolu Efes", s: "EFS", c: "#0b2a6b", w: "Anadolu_Efes_S.K." },
  rmbasket: { n: "Real Madrid", s: "RMA", c: "#555a66", u: fb(86), w: "Real_Madrid_Baloncesto" },
  fenerbasket: { n: "Fenerbahçe Beko", s: "FB", c: "#0a2a6b", w: "Fenerbahçe_Basketball" },
  olympiacos: { n: "Olympiacos", s: "OLY", c: "#d4002a", w: "Olympiacos_B.C." },
  barcabasket: { n: "Barcelona", s: "BAR", c: "#a50044", u: fb(81), w: "FC_Barcelona_Bàsquet" },
  panathinaikos: { n: "Panathinaikos", s: "PAO", c: "#0a7a3a", w: "Panathinaikos_B.C." },
  monacobasket: { n: "Monaco", s: "ASM", c: "#e32219", u: fb(548), w: "AS_Monaco_Basket" },
  partizan: { n: "Partizan", s: "PAR", c: "#222222", w: "KK_Partizan" },
  zalgiris: { n: "Žalgiris", s: "ZAL", c: "#0a7a3a", w: "BC_Žalgiris" },
  baskonia: { n: "Baskonia", s: "BKN", c: "#0a2a6b", w: "Saski_Baskonia" },
  chelsea: { n: "Chelsea", s: "CHE", c: "#034694", u: fb(61), w: "Chelsea_F.C." },
  manutd: { n: "Man United", s: "MUN", c: "#da291c", u: fb(66), w: "Manchester_United_F.C." },
  newcastle: { n: "Newcastle", s: "NEW", c: "#222222", u: fb(67), w: "Newcastle_United_F.C." },
  sevilla: { n: "Sevilla", s: "SEV", c: "#c8102e", u: fb(559), w: "Sevilla_FC" },
  villarreal: { n: "Villarreal", s: "VIL", c: "#f2c600", u: fb(94), w: "Villarreal_CF" },
  roma: { n: "Roma", s: "ROM", c: "#8e1f2f", u: fb(100), w: "AS_Roma" },
  lazio: { n: "Lazio", s: "LAZ", c: "#87c4ec", u: fb(110), w: "S.S._Lazio" },
  frankfurt: { n: "Frankfurt", s: "SGE", c: "#222222", u: fb(19), w: "Eintracht_Frankfurt" },
  chiefs: { n: "Chiefs", s: "KC", c: "#e31837", w: "Kansas_City_Chiefs" },
  bills: { n: "Bills", s: "BUF", c: "#00338d", w: "Buffalo_Bills" },
  eagles: { n: "Eagles", s: "PHI", c: "#004c54", w: "Philadelphia_Eagles" },
  cowboys: { n: "Cowboys", s: "DAL", c: "#003594", w: "Dallas_Cowboys" },
  ravens: { n: "Ravens", s: "BAL", c: "#241773", w: "Baltimore_Ravens" },
  niners: { n: "49ers", s: "SF", c: "#aa0000", w: "San_Francisco_49ers" },
  packers: { n: "Packers", s: "GB", c: "#203731", w: "Green_Bay_Packers" },
  lions: { n: "Lions", s: "DET", c: "#0076b6", w: "Detroit_Lions" },
  dodgers: { n: "Dodgers", s: "LAD", c: "#005a9c", w: "Los_Angeles_Dodgers" },
  yankees: { n: "Yankees", s: "NYY", c: "#0c2340", w: "New_York_Yankees" },
  braves: { n: "Braves", s: "ATL", c: "#ce1141", w: "Atlanta_Braves" },
  astros: { n: "Astros", s: "HOU", c: "#eb6e1f", w: "Houston_Astros" },
  mets: { n: "Mets", s: "NYM", c: "#002d72", w: "New_York_Mets" },
  redsox: { n: "Red Sox", s: "BOS", c: "#bd3039", w: "Boston_Red_Sox" },
  rangers: { n: "Rangers", s: "NYR", c: "#0038a8", w: "New_York_Rangers" },
  bruins: { n: "Bruins", s: "BOS", c: "#fcb514", w: "Boston_Bruins" },
  oilers: { n: "Oilers", s: "EDM", c: "#041e42", w: "Edmonton_Oilers" },
  panthers: { n: "Panthers", s: "FLA", c: "#c8102e", w: "Florida_Panthers" },
  avalanche: { n: "Avalanche", s: "COL", c: "#6f263d", w: "Colorado_Avalanche" },
  leafs: { n: "Maple Leafs", s: "TOR", c: "#00205b", w: "Toronto_Maple_Leafs" },
  liberty: { n: "Liberty", s: "NYL", c: "#6ecebb", w: "New_York_Liberty" },
  aces: { n: "Aces", s: "LVA", c: "#a7a8aa", w: "Las_Vegas_Aces" },
  lynx: { n: "Lynx", s: "MIN", c: "#266092", w: "Minnesota_Lynx" },
  fever: { n: "Fever", s: "IND", c: "#e03a3e", w: "Indiana_Fever" },
  storm: { n: "Storm", s: "SEA", c: "#2c5235", w: "Seattle_Storm" },
  sky: { n: "Sky", s: "CHI", c: "#5b9bd5", w: "Chicago_Sky" },
  intermiami: { n: "Inter Miami", s: "MIA", c: "#f7b5cd", w: "Inter_Miami_CF" },
  lafc: { n: "LAFC", s: "LAF", c: "#111111", w: "Los_Angeles_FC" },
  seattle: { n: "Seattle Sounders", s: "SEA", c: "#5d9732", w: "Seattle_Sounders_FC" },
  galaxy: { n: "LA Galaxy", s: "LAG", c: "#00245d", w: "LA_Galaxy" },
  atlutd: { n: "Atlanta United", s: "ATL", c: "#80000a", w: "Atlanta_United_FC" },
  // NBA (sportsnba sayfasındaki tüm takımlar; San Antonio Spurs "sanantonio" slug'ıyla)
  hawks: { n: "Hawks", s: "ATL", c: "#e03a3e", u: nba(1610612737), w: "Atlanta_Hawks" },
  nets: { n: "Nets", s: "BKN", c: "#111111", u: nba(1610612751), w: "Brooklyn_Nets" },
  hornets: { n: "Hornets", s: "CHA", c: "#1d1160", u: nba(1610612766), w: "Charlotte_Hornets" },
  bulls: { n: "Bulls", s: "CHI", c: "#ce1141", u: nba(1610612741), w: "Chicago_Bulls" },
  pistons: { n: "Pistons", s: "DET", c: "#c8102e", u: nba(1610612765), w: "Detroit_Pistons" },
  pacers: { n: "Pacers", s: "IND", c: "#002d62", u: nba(1610612754), w: "Indiana_Pacers" },
  magic: { n: "Magic", s: "ORL", c: "#0077c0", u: nba(1610612753), w: "Orlando_Magic" },
  raptors: { n: "Raptors", s: "TOR", c: "#ce1141", u: nba(1610612761), w: "Toronto_Raptors" },
  wizards: { n: "Wizards", s: "WAS", c: "#002b5c", u: nba(1610612764), w: "Washington_Wizards" },
  rockets: { n: "Rockets", s: "HOU", c: "#ce1141", u: nba(1610612745), w: "Houston_Rockets" },
  clippers: { n: "Clippers", s: "LAC", c: "#c8102e", u: nba(1610612746), w: "Los_Angeles_Clippers" },
  grizzlies: { n: "Grizzlies", s: "MEM", c: "#5d76a9", u: nba(1610612763), w: "Memphis_Grizzlies" },
  wolves: { n: "Timberwolves", s: "MIN", c: "#0c2340", u: nba(1610612750), w: "Minnesota_Timberwolves" },
  pelicans: { n: "Pelicans", s: "NOP", c: "#0c2340", u: nba(1610612740), w: "New_Orleans_Pelicans" },
  blazers: { n: "Trail Blazers", s: "POR", c: "#e03a3e", u: nba(1610612757), w: "Portland_Trail_Blazers" },
  kings: { n: "Kings", s: "SAC", c: "#5a2d81", u: nba(1610612758), w: "Sacramento_Kings" },
  sanantonio: { n: "Spurs", s: "SAS", c: "#6b7280", u: nba(1610612759), w: "San_Antonio_Spurs" },
  jazz: { n: "Jazz", s: "UTA", c: "#002b5c", u: nba(1610612762), w: "Utah_Jazz" },
};

/* =========================================================
   TAKIM → LİG EŞLEMESİ (BU DOSYANIN YENİ KISMI)
   Aşağıdaki D_xx blokları, lig sayfalarının (premier-league.tsx, laliga.tsx, seria.tsx, bundesliha.tsx,
   ligue1.tsx, sportschampionsleague.txt, sportsnba.txt) VERİ bölümlerinin aynısıdır; Süper Lig verisi
   bu dosyadaki eski bölümdür. Bir takıma tıklanınca takımın ligi bulunur (TEAM_LOC) ve menü, puan durumu,
   istatistik, program, skorlar ve canlı bant o ligin verisinden gelir (LEAGUES).
   Yeni lig eklemek için: 1) bir D_xx bloğu ekle, 2) LEAGUES içine bir kayıt ekle, 3) LEAGUE_ORDER'a yaz.
   ========================================================= */
type StatItem = [string, string, string, string, string];
type G4 = [string, string, string, string];
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
type TRow = { k: string; w: number; d: number; l: number; gf: number; ga: number; mp: number; pts: number; gd: number; pos: number };
type NRow = [string, number, number, string, string, string, string];
type LiveItem = { h: string; a: string; s: string; m: string };
type FbData = {
  NT: Record<string, ClTeam>; FEATURED: string[]; SHORT_N: Record<string, string>; STAND: TRow[];
  PLAYER_STATS: StatItem[]; TEAM_STATS: StatItem[]; SCHED: G4[][]; ARENA: Record<string, [string, string]>; LIVE: LiveItem[];
  gamesFor: (i: number) => GameCard[]; oddsOf: (g: GameCard) => [string, string]; recOf: (k: string) => string;
  wikiOf: (n: string) => string; playerLink: (n: string, team?: string) => string;
};
type NbaData = {
  NT: Record<string, ClTeam>; EAST: NRow[]; WEST: NRow[]; EAST_KEYS: string[]; WEST_KEYS: string[]; SHORT_N: Record<string, string>;
  PLAYER_STATS: StatItem[]; TEAM_STATS: StatItem[]; SCHED: G4[][]; ARENA: Record<string, [string, string]>; LIVE: LiveItem[];
  gamesFor: (i: number) => GameCard[]; oddsOf: (g: GameCard) => [string, string]; recOf: (k: string) => string;
  wikiOf: (n: string) => string; playerLink: (n: string, team?: string) => string;
  pct: (w: number, l: number) => string; gbOf: (lead: NRow, r: NRow) => string;
};
type LeagueCfg = {
  id: string; name: string; liveName: string;
  vibe: "football" | "generic"; art: Kind;
  NT: Record<string, ClTeam>; navKeys: string[];
  table: "football" | "nba" | "none"; rows?: TRow[]; featured: string[];
  zones?: [number, number, number]; legend?: [string, string][]; allLabel?: string; title?: string;
  east?: NRow[]; west?: NRow[]; pct?: (w: number, l: number) => string; gb?: (lead: NRow, r: NRow) => string;
  groups: { t: string; keys: string[] }[];
  player: StatItem[]; teamStats: StatItem[];
  /* program: [saat, SOLDAKİ takım, SAĞDAKİ takım, TV]  (futbolda ev sahibi solda, NBA'de deplasman solda) */
  sched: G4[][]; away: boolean; sep: string;
  games: (i: number) => GameCard[]; odds: (g: GameCard) => [string, string]; rec: (k: string) => string;
  fin: [string, string];
  arena: Record<string, [string, string]>; liveGames: LiveItem[]; shortN: Record<string, string>;
  wikiOf: (n: string) => string; playerLink: (n: string, team?: string) => string;
  hasData: boolean;
};

const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
const NAV_VISIBLE = 6;
const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

const D_SL: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  galatasaray: ct("Galatasaray", "GAL", "#a90432", 610, "Galatasaray"),
  amedspor: ct("Amedspor", "AMD", "#c8102e", null, "Amed_S.K."),
  trabzonspor: ct("Trabzonspor", "TRA", "#7b1e3a", 998, "Trabzonspor"),
  besiktas: ct("Beşiktaş", "BJK", "#111111", 549, "Beşiktaş"),
  fenerbahce: ct("Fenerbahçe", "FEN", "#002d72", 611, "Fenerbahçe"),
  basaksehir: ct("Başakşehir", "IBF", "#f58220", null, "İstanbul_Başakşehir_F.K."),
  samsunspor: ct("Samsunspor", "SAM", "#d3122a", null, "Samsunspor"),
  goztepe: ct("Göztepe", "GOZ", "#f2c800", null, "Göztepe_S.K."),
  konyaspor: ct("Konyaspor", "KON", "#0a8f3c", null, "Konyaspor"),
  rizespor: ct("Çaykur Rizespor", "RIZ", "#0a8f3c", null, "Çaykur_Rizespor"),
  kocaelispor: ct("Kocaelispor", "KOC", "#0a8f3c", null, "Kocaelispor"),
  alanyaspor: ct("Alanyaspor", "ALA", "#f58220", null, "Alanyaspor"),
  eyupspor: ct("Eyüpspor", "EYU", "#6a1b9a", null, "Eyüpspor"),
  kasimpasa: ct("Kasımpaşa", "KAS", "#0a3a8c", null, "Kasımpaşa_S.K."),
  gaziantep: ct("Gaziantep FK", "GFK", "#d3122a", null, "Gaziantep_F.K."),
  genclerbirligi: ct("Gençlerbirliği", "GEN", "#d3122a", null, "Gençlerbirliği_S.K."),
  erzurumspor: ct("Erzurumspor", "ERZ", "#00a0c6", null, "Erzurumspor_FK"),
  corum: ct("Çorum FK", "COR", "#111111", null, "Çorum_FK"),
};

/* üst menüdeki 8 takım */
const FEATURED = ["galatasaray", "amedspor", "trabzonspor", "besiktas", "fenerbahce", "basaksehir", "samsunspor", "goztepe"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Çaykur Rizespor": "Rizespor", "Gençlerbirliği": "Gençler.",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["galatasaray", 8, 1, 1, 22, 8], ["amedspor", 7, 1, 2, 22, 8], ["trabzonspor", 8, 1, 1, 21, 9], ["besiktas", 8, 2, 0, 22, 8],
  ["fenerbahce", 5, 1, 4, 20, 10], ["basaksehir", 7, 2, 1, 19, 10], ["samsunspor", 6, 2, 2, 20, 10], ["goztepe", 6, 2, 2, 19, 11],
  ["konyaspor", 6, 2, 2, 17, 13], ["rizespor", 3, 2, 5, 17, 13], ["kocaelispor", 3, 2, 5, 14, 15], ["alanyaspor", 5, 2, 3, 15, 15],
  ["eyupspor", 2, 3, 5, 16, 14], ["kasimpasa", 4, 3, 3, 13, 16], ["gaziantep", 1, 3, 6, 12, 18], ["genclerbirligi", 3, 1, 6, 14, 15],
  ["erzurumspor", 1, 1, 8, 12, 18], ["corum", 2, 1, 7, 10, 20],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Victor Osimhen", "galatasaray", "9", "GOALS"], ["Assists", "Mauro Icardi", "galatasaray", "8", "AST"],
  ["Goals + Assists", "Barış Alper Yılmaz", "galatasaray", "12", "G+A"], ["Shots on Target", "Gabriel Sara", "galatasaray", "17", "SOT"],
  ["Chances Created", "Youssef En-Nesyri", "fenerbahce", "23", "KEY PASS"], ["Dribbles", "Marco Asensio", "fenerbahce", "18", "DRIB"],
  ["Tackles", "Sofyan Amrabat", "fenerbahce", "27", "TKL"], ["Passes", "Kerem Aktürkoğlu", "fenerbahce", "503", "PASSES"],
  ["Saves", "Uğurcan Çakır", "trabzonspor", "41", "SAVES"], ["Clean Sheets", "Mert Günok", "besiktas", "5", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "galatasaray", "21", "GOALS"], ["Fewest Conceded", "", "amedspor", "8", "GA"],
  ["Possession", "", "trabzonspor", "57", "POSS%"], ["Shots", "", "besiktas", "115", "SHOTS"],
  ["Pass Accuracy", "", "fenerbahce", "88", "PASS%"], ["Clean Sheets", "", "basaksehir", "7", "CS"],
  ["Corners", "", "samsunspor", "54", "CORNERS"], ["Tackles", "", "goztepe", "207", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["16:00", "galatasaray", "rizespor", "beIN SPORTS"], ["19:00", "konyaspor", "kocaelispor", "TRT Spor"], ["20:00", "alanyaspor", "goztepe", "S Sport"],
   ["21:45", "samsunspor", "eyupspor", "Tivibu"], ["16:00", "kasimpasa", "basaksehir", "beIN SPORTS"], ["19:00", "fenerbahce", "gaziantep", "TRT Spor"]],
  [["19:00", "konyaspor", "galatasaray", "TRT Spor"], ["20:00", "rizespor", "goztepe", "S Sport"], ["21:45", "samsunspor", "kocaelispor", "Tivibu"]],
  [["20:00", "galatasaray", "goztepe", "S Sport"], ["21:45", "samsunspor", "konyaspor", "Tivibu"], ["16:00", "rizespor", "basaksehir", "beIN SPORTS"]],
  [["21:45", "samsunspor", "galatasaray", "Tivibu"], ["16:00", "goztepe", "basaksehir", "beIN SPORTS"], ["19:00", "fenerbahce", "konyaspor", "TRT Spor"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["kocaelispor", 1, "galatasaray", 0], ["alanyaspor", 3, "rizespor", 0], ["konyaspor", 0, "eyupspor", 0], ["kasimpasa", 3, "goztepe", 2],
  ["samsunspor", 1, "gaziantep", 0], ["genclerbirligi", 2, "basaksehir", 2], ["fenerbahce", 0, "erzurumspor", 1], ["corum", 0, "besiktas", 1],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  galatasaray: ["RAMS Park", "Istanbul, TR"], amedspor: ["Diyarbakır Stadium", "Diyarbakır, TR"],
  trabzonspor: ["Papara Park", "Trabzon, TR"], besiktas: ["Beşiktaş Park", "Istanbul, TR"],
  fenerbahce: ["Şükrü Saracoğlu", "Istanbul, TR"], basaksehir: ["Fatih Terim Stadium", "Istanbul, TR"],
  samsunspor: ["Samsun Yeni 19 Mayıs", "Samsun, TR"], goztepe: ["Gürsel Aksel Stadium", "İzmir, TR"],
  konyaspor: ["Konya Büyükşehir Stadium", "Konya, TR"], rizespor: ["Çaykur Didi Stadium", "Rize, TR"],
  kocaelispor: ["Kocaeli Stadium", "Kocaeli, TR"], alanyaspor: ["Alanya Oba Stadium", "Alanya, TR"],
  eyupspor: ["Eyüp Stadium", "Istanbul, TR"], kasimpasa: ["Recep Tayyip Erdoğan Stadium", "Istanbul, TR"],
  gaziantep: ["Gaziantep Stadium", "Gaziantep, TR"], genclerbirligi: ["Eryaman Stadium", "Ankara, TR"],
  erzurumspor: ["Kazım Karabekir Stadium", "Erzurum, TR"], corum: ["Çorum Şehir Stadium", "Çorum, TR"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "galatasaray", a: "rizespor", s: "1 - 2", m: "34'" },
  { h: "konyaspor", a: "kocaelispor", s: "0 - 0", m: "58'" },
  { h: "alanyaspor", a: "goztepe", s: "2 - 1", m: "21'" },
];


/* oyuncu fotoğrafı için Wikipedia sayfa adı (yoksa isimden üretilir) ve oyuncu sayfası adresi */
const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/super-lig/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_PL: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  arsenal: ct("Arsenal", "ARS", "#ef0107", 57, "Arsenal"),
  mancity: ct("Manchester City", "MCI", "#6cabdd", 65, "Manchester_City"),
  liverpool: ct("Liverpool", "LIV", "#c8102e", 64, "Liverpool"),
  chelsea: ct("Chelsea", "CHE", "#034694", 61, "Chelsea"),
  manutd: ct("Manchester United", "MUN", "#da291c", 66, "Manchester_United"),
  astonvilla: ct("Aston Villa", "AVL", "#670e36", 58, "Aston_Villa"),
  tottenham: ct("Tottenham Hotspur", "TOT", "#132257", 73, "Tottenham_Hotspur"),
  newcastle: ct("Newcastle United", "NEW", "#241f20", 67, "Newcastle_United"),
  brighton: ct("Brighton", "BHA", "#0057b8", 397, "Brighton"),
  brentford: ct("Brentford", "BRE", "#e30613", 402, "Brentford"),
  bournemouth: ct("Bournemouth", "BOU", "#da291c", 1044, "Bournemouth"),
  leeds: ct("Leeds United", "LEE", "#1d428a", 341, "Leeds_United"),
  everton: ct("Everton", "EVE", "#003399", 62, "Everton"),
  fulham: ct("Fulham", "FUL", "#111111", 63, "Fulham"),
  crystalpalace: ct("Crystal Palace", "CRY", "#1b458f", 354, "Crystal_Palace"),
  coventry: ct("Coventry City", "COV", "#59b8e6", null, "Coventry_City_F.C."),
  hull: ct("Hull City", "HUL", "#f5a12d", null, "Hull_City_A.F.C."),
  ipswich: ct("Ipswich Town", "IPS", "#3a64a3", 349, "Ipswich_Town"),
  forest: ct("Nottingham Forest", "NFO", "#dd0000", 351, "Nottingham_Forest"),
  sunderland: ct("Sunderland", "SUN", "#eb172b", 71, "Sunderland"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["arsenal", "mancity", "liverpool", "chelsea", "manutd", "astonvilla", "tottenham", "newcastle"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Manchester City": "Man City", "Manchester United": "Man United", "Tottenham Hotspur": "Tottenham", "Newcastle United": "Newcastle", "Nottingham Forest": "Forest", "Crystal Palace": "Palace",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["arsenal", 8, 2, 0, 22, 8], ["mancity", 7, 1, 2, 23, 7], ["liverpool", 7, 2, 1, 19, 11], ["chelsea", 8, 2, 0, 19, 11],
  ["manutd", 6, 3, 1, 21, 9], ["astonvilla", 7, 1, 2, 18, 12], ["tottenham", 6, 1, 3, 18, 12], ["newcastle", 5, 3, 2, 17, 13],
  ["brighton", 4, 1, 5, 19, 11], ["brentford", 6, 2, 2, 17, 13], ["bournemouth", 3, 2, 5, 17, 13], ["leeds", 3, 1, 6, 15, 14],
  ["everton", 3, 1, 6, 15, 15], ["fulham", 2, 2, 6, 15, 14], ["crystalpalace", 4, 3, 3, 15, 15], ["coventry", 2, 3, 5, 15, 14],
  ["hull", 3, 1, 6, 15, 15], ["ipswich", 2, 3, 5, 11, 18], ["forest", 3, 2, 5, 14, 16], ["sunderland", 0, 3, 7, 13, 16],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Erling Haaland", "mancity", "8", "GOALS"], ["Assists", "Bukayo Saka", "arsenal", "7", "AST"],
  ["Goals + Assists", "Mohamed Salah", "liverpool", "11", "G+A"], ["Shots on Target", "Cole Palmer", "chelsea", "18", "SOT"],
  ["Chances Created", "Bruno Fernandes", "manutd", "14", "KEY PASS"], ["Dribbles", "Declan Rice", "arsenal", "31", "DRIB"],
  ["Tackles", "Martin Ødegaard", "arsenal", "27", "TKL"], ["Passes", "Rodri", "mancity", "611", "PASSES"],
  ["Saves", "David Raya", "arsenal", "32", "SAVES"], ["Clean Sheets", "Alisson Becker", "liverpool", "4", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "arsenal", "22", "GOALS"], ["Fewest Conceded", "", "mancity", "5", "GA"],
  ["Possession", "", "liverpool", "66", "POSS%"], ["Shots", "", "chelsea", "120", "SHOTS"],
  ["Pass Accuracy", "", "manutd", "88", "PASS%"], ["Clean Sheets", "", "astonvilla", "4", "CS"],
  ["Corners", "", "tottenham", "50", "CORNERS"], ["Tackles", "", "newcastle", "207", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["12:30", "arsenal", "coventry", "Sky Sports"], ["15:00", "crystalpalace", "hull", "TNT Sports"], ["17:30", "ipswich", "fulham", "Peacock"],
   ["20:00", "everton", "forest", "USA Network"], ["12:30", "sunderland", "leeds", "Sky Sports"], ["15:00", "bournemouth", "mancity", "TNT Sports"]],
  [["15:00", "crystalpalace", "arsenal", "TNT Sports"], ["17:30", "coventry", "fulham", "Peacock"], ["20:00", "everton", "hull", "USA Network"]],
  [["17:30", "arsenal", "fulham", "Peacock"], ["20:00", "everton", "crystalpalace", "USA Network"], ["12:30", "coventry", "leeds", "Sky Sports"]],
  [["20:00", "everton", "arsenal", "USA Network"], ["12:30", "fulham", "leeds", "Sky Sports"], ["15:00", "bournemouth", "crystalpalace", "TNT Sports"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["hull", 3, "arsenal", 2], ["ipswich", 2, "coventry", 1], ["crystalpalace", 2, "forest", 1], ["sunderland", 2, "fulham", 0],
  ["everton", 1, "mancity", 2], ["liverpool", 0, "leeds", 1], ["bournemouth", 0, "chelsea", 0], ["manutd", 2, "brentford", 1],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  arsenal: ["Emirates Stadium", "London, UK"], mancity: ["Etihad Stadium", "Manchester, UK"],
  liverpool: ["Anfield", "Liverpool, UK"], chelsea: ["Stamford Bridge", "London, UK"],
  manutd: ["Old Trafford", "Manchester, UK"], astonvilla: ["Villa Park", "Birmingham, UK"],
  tottenham: ["Tottenham Hotspur Stadium", "London, UK"], newcastle: ["St James' Park", "Newcastle, UK"],
  brighton: ["Amex Stadium", "Brighton, UK"], brentford: ["Gtech Community Stadium", "London, UK"],
  bournemouth: ["Vitality Stadium", "Bournemouth, UK"], leeds: ["Elland Road", "Leeds, UK"],
  everton: ["Hill Dickinson Stadium", "Liverpool, UK"], fulham: ["Craven Cottage", "London, UK"],
  crystalpalace: ["Selhurst Park", "London, UK"], coventry: ["Coventry Building Society Arena", "Coventry, UK"],
  hull: ["MKM Stadium", "Hull, UK"], ipswich: ["Portman Road", "Ipswich, UK"],
  forest: ["City Ground", "Nottingham, UK"], sunderland: ["Stadium of Light", "Sunderland, UK"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "arsenal", a: "coventry", s: "0 - 0", m: "34'" },
  { h: "crystalpalace", a: "hull", s: "2 - 2", m: "58'" },
  { h: "ipswich", a: "fulham", s: "2 - 1", m: "21'" },
];


const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/premier-league/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_LA: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  realmadrid: ct("Real Madrid", "RMA", "#febe10", 86, "Real_Madrid"),
  barcelona: ct("Barcelona", "BAR", "#a50044", 81, "Barcelona"),
  atletico: ct("Atlético Madrid", "ATM", "#cb3524", 78, "Atlético_Madrid"),
  villarreal: ct("Villarreal", "VIL", "#f7d400", 94, "Villarreal"),
  betis: ct("Real Betis", "BET", "#0bb363", 90, "Real_Betis"),
  athletic: ct("Athletic Club", "ATH", "#c8102e", 77, "Athletic_Club"),
  realsociedad: ct("Real Sociedad", "RSO", "#0067b1", 92, "Real_Sociedad"),
  celta: ct("Celta Vigo", "CEL", "#8ac3ee", 558, "Celta_Vigo"),
  rayo: ct("Rayo Vallecano", "RAY", "#e53027", 87, "Rayo_Vallecano"),
  osasuna: ct("Osasuna", "OSA", "#d91a21", 79, "Osasuna"),
  valencia: ct("Valencia", "VAL", "#f58220", 95, "Valencia"),
  sevilla: ct("Sevilla", "SEV", "#d4021d", 559, "Sevilla"),
  getafe: ct("Getafe", "GET", "#005999", 82, "Getafe"),
  espanyol: ct("Espanyol", "ESP", "#007fc8", 80, "Espanyol"),
  alaves: ct("Alavés", "ALA", "#0761af", 263, "Alavés"),
  elche: ct("Elche", "ELC", "#00833e", 285, "Elche"),
  levante: ct("Levante", "LEV", "#b4052e", 88, "Levante"),
  racing: ct("Racing Santander", "RAC", "#00a650", null, "Racing_de_Santander"),
  deportivo: ct("Deportivo La Coruña", "DEP", "#0a3d91", null, "Deportivo_de_La_Coruña"),
  malaga: ct("Málaga", "MAL", "#2a6ebb", null, "Málaga_CF"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["realmadrid", "barcelona", "atletico", "villarreal", "betis", "athletic", "realsociedad", "celta"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Atlético Madrid": "Atlético", "Rayo Vallecano": "Rayo", "Racing Santander": "Racing", "Deportivo La Coruña": "Deportivo", "Real Sociedad": "R. Sociedad",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["realmadrid", 8, 2, 1, 25, 8], ["barcelona", 8, 1, 2, 25, 8], ["atletico", 8, 2, 1, 24, 8], ["villarreal", 8, 2, 1, 22, 11],
  ["betis", 8, 1, 2, 23, 10], ["athletic", 8, 1, 2, 23, 10], ["realsociedad", 7, 3, 1, 22, 11], ["celta", 5, 1, 5, 18, 14],
  ["rayo", 7, 2, 2, 18, 15], ["osasuna", 5, 1, 5, 18, 14], ["valencia", 5, 1, 5, 19, 14], ["sevilla", 3, 2, 6, 17, 16],
  ["getafe", 4, 1, 6, 15, 17], ["espanyol", 4, 2, 5, 16, 17], ["alaves", 2, 2, 7, 16, 16], ["elche", 2, 2, 7, 14, 19],
  ["levante", 1, 1, 9, 13, 20], ["racing", 2, 2, 7, 15, 17], ["deportivo", 3, 2, 6, 15, 18], ["malaga", 0, 1, 10, 11, 21],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Kylian Mbappé", "realmadrid", "8", "GOALS"], ["Assists", "Raphinha", "barcelona", "7", "AST"],
  ["Goals + Assists", "Lamine Yamal", "barcelona", "13", "G+A"], ["Shots on Target", "Vinícius Júnior", "realmadrid", "18", "SOT"],
  ["Chances Created", "Jude Bellingham", "realmadrid", "16", "KEY PASS"], ["Dribbles", "Pedri", "barcelona", "29", "DRIB"],
  ["Tackles", "Robert Lewandowski", "barcelona", "28", "TKL"], ["Passes", "Antoine Griezmann", "atletico", "553", "PASSES"],
  ["Saves", "Thibaut Courtois", "realmadrid", "35", "SAVES"], ["Clean Sheets", "Joan García", "barcelona", "4", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "realmadrid", "24", "GOALS"], ["Fewest Conceded", "", "barcelona", "5", "GA"],
  ["Possession", "", "atletico", "62", "POSS%"], ["Shots", "", "villarreal", "140", "SHOTS"],
  ["Pass Accuracy", "", "betis", "86", "PASS%"], ["Clean Sheets", "", "athletic", "4", "CS"],
  ["Corners", "", "realsociedad", "59", "CORNERS"], ["Tackles", "", "celta", "157", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["14:00", "alaves", "realmadrid", "ESPN+"], ["16:15", "elche", "espanyol", "Movistar+"], ["18:30", "getafe", "levante", "DAZN"],
   ["21:00", "racing", "sevilla", "beIN Sports"], ["14:00", "valencia", "deportivo", "ESPN+"], ["16:15", "malaga", "osasuna", "Movistar+"]],
  [["16:15", "realmadrid", "espanyol", "Movistar+"], ["18:30", "getafe", "alaves", "DAZN"], ["21:00", "elche", "sevilla", "beIN Sports"]],
  [["18:30", "getafe", "realmadrid", "DAZN"], ["21:00", "espanyol", "sevilla", "beIN Sports"], ["14:00", "valencia", "alaves", "ESPN+"]],
  [["21:00", "realmadrid", "sevilla", "beIN Sports"], ["14:00", "valencia", "getafe", "ESPN+"], ["16:15", "espanyol", "osasuna", "Movistar+"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["realmadrid", 1, "elche", 1], ["alaves", 3, "levante", 2], ["racing", 3, "espanyol", 0], ["getafe", 3, "deportivo", 1],
  ["malaga", 2, "sevilla", 2], ["valencia", 1, "barcelona", 2], ["atletico", 2, "osasuna", 0], ["rayo", 0, "villarreal", 0],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  realmadrid: ["Santiago Bernabéu", "Madrid, ES"], barcelona: ["Spotify Camp Nou", "Barcelona, ES"],
  atletico: ["Riyadh Air Metropolitano", "Madrid, ES"], villarreal: ["Estadio de la Cerámica", "Villarreal, ES"],
  betis: ["Estadio La Cartuja", "Seville, ES"], athletic: ["San Mamés", "Bilbao, ES"],
  realsociedad: ["Reale Arena", "San Sebastián, ES"], celta: ["Balaídos", "Vigo, ES"],
  rayo: ["Estadio de Vallecas", "Madrid, ES"], osasuna: ["El Sadar", "Pamplona, ES"],
  valencia: ["Mestalla", "Valencia, ES"], sevilla: ["Ramón Sánchez-Pizjuán", "Seville, ES"],
  getafe: ["Coliseum", "Getafe, ES"], espanyol: ["RCDE Stadium", "Cornellà, ES"],
  alaves: ["Mendizorrotza", "Vitoria-Gasteiz, ES"], elche: ["Martínez Valero", "Elche, ES"],
  levante: ["Ciutat de València", "Valencia, ES"], racing: ["El Sardinero", "Santander, ES"],
  deportivo: ["Riazor", "A Coruña, ES"], malaga: ["La Rosaleda", "Málaga, ES"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "alaves", a: "realmadrid", s: "2 - 2", m: "34'" },
  { h: "elche", a: "espanyol", s: "0 - 2", m: "58'" },
  { h: "getafe", a: "levante", s: "0 - 2", m: "21'" },
];


const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/laliga/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_SA: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  inter: ct("Inter", "INT", "#0a3a8c", 108, "Inter"),
  napoli: ct("Napoli", "NAP", "#12a0d7", 113, "Napoli"),
  roma: ct("Roma", "ROM", "#8e1f2f", 100, "Roma"),
  como: ct("Como", "COM", "#1b4f9c", 7397, "Como"),
  milan: ct("AC Milan", "MIL", "#fb090b", 98, "AC_Milan"),
  juventus: ct("Juventus", "JUV", "#111111", 109, "Juventus"),
  atalanta: ct("Atalanta", "ATA", "#1e71b8", 102, "Atalanta"),
  lazio: ct("Lazio", "LAZ", "#87d8f7", 110, "Lazio"),
  bologna: ct("Bologna", "BOL", "#1a2f48", 103, "Bologna"),
  fiorentina: ct("Fiorentina", "FIO", "#482e92", 99, "Fiorentina"),
  torino: ct("Torino", "TOR", "#8a1e41", 586, "Torino"),
  udinese: ct("Udinese", "UDI", "#111111", 115, "Udinese"),
  genoa: ct("Genoa", "GEN", "#a6192e", 107, "Genoa"),
  parma: ct("Parma", "PAR", "#f7d400", 112, "Parma"),
  cagliari: ct("Cagliari", "CAG", "#a6192e", 104, "Cagliari"),
  sassuolo: ct("Sassuolo", "SAS", "#00a651", 471, "Sassuolo"),
  lecce: ct("Lecce", "LEC", "#f4d000", 5890, "Lecce"),
  monza: ct("Monza", "MON", "#d3122a", 5911, "Monza"),
  venezia: ct("Venezia", "VEN", "#f58220", 454, "Venezia"),
  frosinone: ct("Frosinone", "FRO", "#f2d300", null, "Frosinone_Calcio"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["inter", "napoli", "roma", "como", "milan", "juventus", "atalanta", "lazio"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["inter", 8, 2, 1, 24, 9], ["napoli", 7, 1, 3, 25, 8], ["roma", 8, 2, 1, 24, 8], ["como", 7, 2, 2, 24, 9],
  ["milan", 7, 3, 1, 22, 11], ["juventus", 8, 1, 2, 21, 12], ["atalanta", 7, 3, 1, 20, 13], ["lazio", 7, 2, 2, 19, 13],
  ["bologna", 7, 1, 3, 18, 15], ["fiorentina", 5, 3, 3, 17, 15], ["torino", 6, 2, 3, 20, 13], ["udinese", 5, 1, 5, 18, 15],
  ["genoa", 5, 3, 3, 16, 16], ["parma", 4, 3, 4, 18, 15], ["cagliari", 3, 3, 5, 15, 17], ["sassuolo", 2, 3, 6, 14, 19],
  ["lecce", 3, 3, 5, 15, 18], ["monza", 1, 2, 8, 12, 20], ["venezia", 3, 2, 6, 12, 21], ["frosinone", 1, 1, 9, 11, 21],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Lautaro Martínez", "inter", "6", "GOALS"], ["Assists", "Marcus Thuram", "inter", "8", "AST"],
  ["Goals + Assists", "Nico Paz", "como", "9", "G+A"], ["Shots on Target", "Rafael Leão", "milan", "12", "SOT"],
  ["Chances Created", "Kenan Yıldız", "juventus", "16", "KEY PASS"], ["Dribbles", "Scott McTominay", "napoli", "25", "DRIB"],
  ["Tackles", "Hakan Çalhanoğlu", "inter", "18", "TKL"], ["Passes", "Nicolò Barella", "inter", "572", "PASSES"],
  ["Saves", "Yann Sommer", "inter", "31", "SAVES"], ["Clean Sheets", "Alex Meret", "napoli", "6", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "inter", "24", "GOALS"], ["Fewest Conceded", "", "napoli", "9", "GA"],
  ["Possession", "", "roma", "60", "POSS%"], ["Shots", "", "como", "145", "SHOTS"],
  ["Pass Accuracy", "", "milan", "87", "PASS%"], ["Clean Sheets", "", "juventus", "6", "CS"],
  ["Corners", "", "atalanta", "69", "CORNERS"], ["Tackles", "", "lazio", "200", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["12:30", "inter", "parma", "Paramount+"], ["15:00", "genoa", "cagliari", "CBS"], ["18:00", "sassuolo", "udinese", "DAZN"],
   ["20:45", "torino", "lecce", "Sky Sport"], ["12:30", "monza", "fiorentina", "Paramount+"], ["15:00", "bologna", "venezia", "CBS"]],
  [["15:00", "genoa", "inter", "CBS"], ["18:00", "parma", "udinese", "DAZN"], ["20:45", "torino", "cagliari", "Sky Sport"]],
  [["18:00", "inter", "udinese", "DAZN"], ["20:45", "torino", "genoa", "Sky Sport"], ["12:30", "parma", "fiorentina", "Paramount+"]],
  [["20:45", "torino", "inter", "Sky Sport"], ["12:30", "udinese", "fiorentina", "Paramount+"], ["15:00", "bologna", "genoa", "CBS"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["cagliari", 0, "inter", 2], ["sassuolo", 0, "parma", 2], ["genoa", 2, "lecce", 2], ["monza", 1, "udinese", 0],
  ["torino", 2, "venezia", 0], ["frosinone", 0, "fiorentina", 1], ["bologna", 3, "napoli", 0], ["roma", 0, "lazio", 1],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  inter: ["San Siro", "Milan, IT"], napoli: ["Stadio Maradona", "Naples, IT"],
  roma: ["Stadio Olimpico", "Rome, IT"], como: ["Stadio Sinigaglia", "Como, IT"],
  milan: ["San Siro", "Milan, IT"], juventus: ["Allianz Stadium", "Turin, IT"],
  atalanta: ["New Balance Arena", "Bergamo, IT"], lazio: ["Stadio Olimpico", "Rome, IT"],
  bologna: ["Stadio Dall'Ara", "Bologna, IT"], fiorentina: ["Stadio Artemio Franchi", "Florence, IT"],
  torino: ["Stadio Olimpico Grande Torino", "Turin, IT"], udinese: ["Bluenergy Stadium", "Udine, IT"],
  genoa: ["Stadio Luigi Ferraris", "Genoa, IT"], parma: ["Stadio Ennio Tardini", "Parma, IT"],
  cagliari: ["Unipol Domus", "Cagliari, IT"], sassuolo: ["MAPEI Stadium", "Reggio Emilia, IT"],
  lecce: ["Stadio Via del Mare", "Lecce, IT"], monza: ["U-Power Stadium", "Monza, IT"],
  venezia: ["Stadio Penzo", "Venice, IT"], frosinone: ["Stadio Benito Stirpe", "Frosinone, IT"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "inter", a: "parma", s: "0 - 2", m: "34'" },
  { h: "genoa", a: "cagliari", s: "0 - 1", m: "58'" },
  { h: "sassuolo", a: "udinese", s: "0 - 0", m: "21'" },
];


const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/serie-a/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_BL: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  bayern: ct("Bayern Munich", "BAY", "#dc052d", 5, "Bayern_Munich"),
  dortmund: ct("Borussia Dortmund", "BVB", "#fde100", 4, "Borussia_Dortmund"),
  leverkusen: ct("Bayer Leverkusen", "B04", "#e32221", 3, "Bayer_Leverkusen"),
  leipzig: ct("RB Leipzig", "RBL", "#dd0741", 721, "RB_Leipzig"),
  stuttgart: ct("VfB Stuttgart", "STU", "#e32219", 10, "VfB_Stuttgart"),
  frankfurt: ct("Eintracht Frankfurt", "SGE", "#e1000f", 19, "Eintracht_Frankfurt"),
  freiburg: ct("SC Freiburg", "SCF", "#d2122e", 17, "SC_Freiburg"),
  hoffenheim: ct("Hoffenheim", "TSG", "#1961ac", 2, "Hoffenheim"),
  werder: ct("Werder Bremen", "SVW", "#1d9053", 12, "Werder_Bremen"),
  mainz: ct("Mainz 05", "M05", "#c3141e", 15, "Mainz_05"),
  union: ct("Union Berlin", "FCU", "#eb1923", 28, "Union_Berlin"),
  augsburg: ct("FC Augsburg", "FCA", "#ba3733", 16, "FC_Augsburg"),
  koln: ct("1. FC Köln", "KOE", "#ed1c24", 1, "1._FC_Köln"),
  hamburg: ct("Hamburger SV", "HSV", "#0a3a8c", 7, "Hamburger_SV"),
  gladbach: ct("Gladbach", "BMG", "#2a8a3e", 18, "Borussia_Mönchengladbach"),
  schalke: ct("Schalke 04", "S04", "#004d9d", null, "FC_Schalke_04"),
  paderborn: ct("SC Paderborn", "SCP", "#1d4fa3", null, "SC_Paderborn_07"),
  elversberg: ct("SV Elversberg", "ELV", "#111111", null, "SV_Elversberg"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["bayern", "dortmund", "leverkusen", "leipzig", "stuttgart", "frankfurt", "freiburg", "hoffenheim"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Borussia Dortmund": "Dortmund", "Bayern Munich": "Bayern", "Bayer Leverkusen": "Leverkusen", "Eintracht Frankfurt": "Frankfurt", "Werder Bremen": "Werder",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["bayern", 7, 2, 0, 18, 9], ["dortmund", 7, 2, 0, 18, 9], ["leverkusen", 6, 1, 2, 20, 7], ["leipzig", 6, 1, 2, 20, 7],
  ["stuttgart", 7, 1, 1, 19, 8], ["frankfurt", 6, 2, 1, 19, 8], ["freiburg", 6, 1, 2, 15, 12], ["hoffenheim", 4, 2, 3, 16, 10],
  ["werder", 5, 2, 2, 15, 12], ["mainz", 5, 3, 1, 14, 13], ["union", 3, 3, 3, 13, 14], ["augsburg", 3, 3, 3, 13, 14],
  ["koln", 2, 2, 5, 12, 15], ["hamburg", 1, 1, 7, 12, 15], ["gladbach", 2, 3, 4, 13, 14], ["schalke", 2, 3, 4, 11, 16],
  ["paderborn", 1, 1, 7, 12, 14], ["elversberg", 0, 1, 8, 11, 16],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Harry Kane", "bayern", "8", "GOALS"], ["Assists", "Michael Olise", "bayern", "5", "AST"],
  ["Goals + Assists", "Jamal Musiala", "bayern", "12", "G+A"], ["Shots on Target", "Serhou Guirassy", "dortmund", "17", "SOT"],
  ["Chances Created", "Joshua Kimmich", "bayern", "23", "KEY PASS"], ["Dribbles", "Julian Brandt", "dortmund", "18", "DRIB"],
  ["Tackles", "Deniz Undav", "stuttgart", "32", "TKL"], ["Passes", "Patrik Schick", "leverkusen", "550", "PASSES"],
  ["Saves", "Manuel Neuer", "bayern", "36", "SAVES"], ["Clean Sheets", "Gregor Kobel", "dortmund", "5", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "bayern", "28", "GOALS"], ["Fewest Conceded", "", "dortmund", "9", "GA"],
  ["Possession", "", "leverkusen", "61", "POSS%"], ["Shots", "", "leipzig", "113", "SHOTS"],
  ["Pass Accuracy", "", "stuttgart", "90", "PASS%"], ["Clean Sheets", "", "frankfurt", "7", "CS"],
  ["Corners", "", "freiburg", "65", "CORNERS"], ["Tackles", "", "hoffenheim", "164", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["15:30", "bayern", "augsburg", "ESPN+"], ["17:30", "union", "koln", "Sky Sport"], ["18:30", "hamburg", "mainz", "DAZN"],
   ["20:30", "werder", "gladbach", "Bundesliga+"], ["15:30", "schalke", "hoffenheim", "ESPN+"], ["17:30", "freiburg", "paderborn", "Sky Sport"]],
  [["17:30", "union", "bayern", "Sky Sport"], ["18:30", "augsburg", "mainz", "DAZN"], ["20:30", "werder", "koln", "Bundesliga+"]],
  [["18:30", "bayern", "mainz", "DAZN"], ["20:30", "werder", "union", "Bundesliga+"], ["15:30", "augsburg", "hoffenheim", "ESPN+"]],
  [["20:30", "werder", "bayern", "Bundesliga+"], ["15:30", "mainz", "hoffenheim", "ESPN+"], ["17:30", "freiburg", "union", "Sky Sport"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["koln", 1, "bayern", 0], ["hamburg", 3, "augsburg", 0], ["union", 0, "gladbach", 0], ["schalke", 0, "mainz", 2],
  ["werder", 3, "paderborn", 2], ["elversberg", 1, "hoffenheim", 0], ["freiburg", 2, "dortmund", 2], ["leverkusen", 2, "frankfurt", 0],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  bayern: ["Allianz Arena", "Munich, DE"], dortmund: ["Signal Iduna Park", "Dortmund, DE"],
  leverkusen: ["BayArena", "Leverkusen, DE"], leipzig: ["Red Bull Arena", "Leipzig, DE"],
  stuttgart: ["MHPArena", "Stuttgart, DE"], frankfurt: ["Deutsche Bank Park", "Frankfurt, DE"],
  freiburg: ["Europa-Park Stadion", "Freiburg, DE"], hoffenheim: ["PreZero Arena", "Sinsheim, DE"],
  werder: ["Weserstadion", "Bremen, DE"], mainz: ["Mewa Arena", "Mainz, DE"],
  union: ["Alte Försterei", "Berlin, DE"], augsburg: ["WWK Arena", "Augsburg, DE"],
  koln: ["RheinEnergieStadion", "Cologne, DE"], hamburg: ["Volksparkstadion", "Hamburg, DE"],
  gladbach: ["Borussia-Park", "Mönchengladbach, DE"], schalke: ["Veltins-Arena", "Gelsenkirchen, DE"],
  paderborn: ["Home Deluxe Arena", "Paderborn, DE"], elversberg: ["Ursapharm-Arena", "Spiesen-Elversberg, DE"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "bayern", a: "augsburg", s: "1 - 2", m: "34'" },
  { h: "union", a: "koln", s: "0 - 0", m: "58'" },
  { h: "hamburg", a: "mainz", s: "2 - 2", m: "21'" },
];


const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/bundesliga/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_L1: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  psg: ct("Paris Saint-Germain", "PSG", "#004170", 524, "Paris_Saint-Germain"),
  lens: ct("Lens", "LEN", "#e8b400", 546, "Lens"),
  lille: ct("Lille", "LIL", "#e01e13", 521, "Lille"),
  lyon: ct("Lyon", "OL", "#1d3f8f", 523, "Lyon"),
  marseille: ct("Marseille", "OM", "#2faee0", 516, "Marseille"),
  monaco: ct("Monaco", "ASM", "#e51b24", 548, "Monaco"),
  rennes: ct("Rennes", "REN", "#c8102e", 529, "Rennes"),
  nice: ct("Nice", "NIC", "#111111", 522, "Nice"),
  strasbourg: ct("Strasbourg", "STR", "#0a77c9", 576, "Strasbourg"),
  toulouse: ct("Toulouse", "TFC", "#5a2a82", 511, "Toulouse"),
  brest: ct("Brest", "BRE", "#e2001a", 512, "Brest"),
  lorient: ct("Lorient", "LOR", "#f58220", 336, "Lorient"),
  auxerre: ct("Auxerre", "AUX", "#0a4ea1", 519, "Auxerre"),
  lehavre: ct("Le Havre", "HAC", "#4aa3df", 533, "Le_Havre"),
  angers: ct("Angers", "ANG", "#111111", 532, "Angers"),
  parisfc: ct("Paris FC", "PFC", "#2b5fa8", null, "Paris_FC"),
  troyes: ct("Troyes", "TRO", "#1b4f9c", null, "ES_Troyes_AC"),
  lemans: ct("Le Mans", "LMN", "#d3122a", null, "Le_Mans_FC"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["psg", "lens", "lille", "lyon", "marseille", "monaco", "rennes", "nice"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Paris Saint-Germain": "PSG",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["psg", 7, 3, 0, 22, 8], ["lens", 6, 2, 2, 21, 9], ["lille", 6, 2, 2, 21, 9], ["lyon", 6, 3, 1, 19, 11],
  ["marseille", 7, 1, 2, 20, 10], ["monaco", 6, 2, 2, 20, 9], ["rennes", 6, 2, 2, 20, 10], ["nice", 6, 2, 2, 16, 14],
  ["strasbourg", 5, 1, 4, 18, 12], ["toulouse", 4, 3, 3, 17, 13], ["brest", 3, 1, 6, 14, 15], ["lorient", 3, 2, 5, 17, 13],
  ["auxerre", 3, 3, 4, 13, 17], ["lehavre", 2, 2, 6, 12, 17], ["angers", 3, 2, 5, 14, 16], ["parisfc", 3, 1, 6, 11, 18],
  ["troyes", 3, 1, 6, 14, 16], ["lemans", 2, 1, 7, 10, 20],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Ousmane Dembélé", "psg", "6", "GOALS"], ["Assists", "Désiré Doué", "psg", "5", "AST"],
  ["Goals + Assists", "Bradley Barcola", "psg", "9", "G+A"], ["Shots on Target", "Vitinha", "psg", "14", "SOT"],
  ["Chances Created", "Achraf Hakimi", "psg", "14", "KEY PASS"], ["Dribbles", "João Neves", "psg", "21", "DRIB"],
  ["Tackles", "Mason Greenwood", "marseille", "21", "TKL"], ["Passes", "Alexandre Lacazette", "lyon", "658", "PASSES"],
  ["Saves", "Matvey Safonov", "psg", "31", "SAVES"], ["Clean Sheets", "Brice Samba", "lens", "4", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "psg", "22", "GOALS"], ["Fewest Conceded", "", "lens", "5", "GA"],
  ["Possession", "", "lille", "58", "POSS%"], ["Shots", "", "lyon", "125", "SHOTS"],
  ["Pass Accuracy", "", "marseille", "89", "PASS%"], ["Clean Sheets", "", "monaco", "4", "CS"],
  ["Corners", "", "rennes", "53", "CORNERS"], ["Tackles", "", "nice", "190", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["15:00", "psg", "lehavre", "beIN SPORTS"], ["17:00", "auxerre", "angers", "Ligue 1+"], ["19:00", "parisfc", "lorient", "Canal+"],
   ["21:00", "brest", "troyes", "DAZN"], ["15:00", "lemans", "toulouse", "beIN SPORTS"], ["17:00", "strasbourg", "lens", "Ligue 1+"]],
  [["17:00", "auxerre", "psg", "Ligue 1+"], ["19:00", "lehavre", "lorient", "Canal+"], ["21:00", "brest", "angers", "DAZN"]],
  [["19:00", "psg", "lorient", "Canal+"], ["21:00", "brest", "auxerre", "DAZN"], ["15:00", "lehavre", "toulouse", "beIN SPORTS"]],
  [["21:00", "brest", "psg", "DAZN"], ["15:00", "lorient", "toulouse", "beIN SPORTS"], ["17:00", "strasbourg", "auxerre", "Ligue 1+"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["angers", 1, "psg", 0], ["parisfc", 2, "lehavre", 1], ["auxerre", 3, "troyes", 1], ["lemans", 3, "lorient", 2],
  ["brest", 3, "lens", 0], ["lille", 2, "toulouse", 1], ["strasbourg", 3, "lyon", 2], ["marseille", 2, "nice", 0],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  psg: ["Parc des Princes", "Paris, FR"], lens: ["Stade Bollaert-Delelis", "Lens, FR"],
  lille: ["Decathlon Arena", "Villeneuve-d'Ascq, FR"], lyon: ["Groupama Stadium", "Décines, FR"],
  marseille: ["Orange Vélodrome", "Marseille, FR"], monaco: ["Stade Louis II", "Monaco, MC"],
  rennes: ["Roazhon Park", "Rennes, FR"], nice: ["Allianz Riviera", "Nice, FR"],
  strasbourg: ["Stade de la Meinau", "Strasbourg, FR"], toulouse: ["Stadium de Toulouse", "Toulouse, FR"],
  brest: ["Stade Francis-Le Blé", "Brest, FR"], lorient: ["Stade du Moustoir", "Lorient, FR"],
  auxerre: ["Stade de l'Abbé-Deschamps", "Auxerre, FR"], lehavre: ["Stade Océane", "Le Havre, FR"],
  angers: ["Stade Raymond Kopa", "Angers, FR"], parisfc: ["Stade Charléty", "Paris, FR"],
  troyes: ["Stade de l'Aube", "Troyes, FR"], lemans: ["MMArena", "Le Mans, FR"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "psg", a: "lehavre", s: "2 - 0", m: "34'" },
  { h: "auxerre", a: "angers", s: "2 - 2", m: "58'" },
  { h: "parisfc", a: "lorient", s: "2 - 2", m: "21'" },
];


const PLAYER_WIKI: Record<string, string> = { "Vitinha": "Vitinha_(footballer,_born_2000)", "Rafa Silva": "Rafa_Silva_(footballer,_born_1993)", "Rodri": "Rodri_(footballer,_born_1996)", "João Neves": "João_Neves_(footballer,_born_2004)", "Gabriel Sara": "Gabriel_Sara", "Dani Olmo": "Dani_Olmo", "Gavi": "Gavi_(footballer)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/ligue-1/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_UCL: FbData = (() => {
type ClTeam = Team & { feat?: boolean };
const ct = (n: string, s: string, c: string, id: number | string | null, w: string): ClTeam => ({ n, s, c, u: id ? fb(id) : undefined, w });
const NT: Record<string, ClTeam> = {
  psg: ct("PSG", "PSG", "#004170", 524, "Paris_Saint-Germain_F.C."),
  realmadrid: ct("Real Madrid", "RMA", "#febe10", 86, "Real_Madrid_CF"),
  bayern: ct("Bayern Munich", "BAY", "#dc052d", 5, "FC_Bayern_Munich"),
  barcelona: ct("Barcelona", "BAR", "#a50044", 81, "FC_Barcelona"),
  liverpool: ct("Liverpool", "LIV", "#c8102e", 64, "Liverpool_F.C."),
  mancity: ct("Manchester City", "MCI", "#6cabdd", 65, "Manchester_City_F.C."),
  inter: ct("Inter", "INT", "#0a3a8c", 108, "Inter_Milan"),
  arsenal: ct("Arsenal", "ARS", "#ef0107", 57, "Arsenal_F.C."),
  atletico: ct("Atlético Madrid", "ATM", "#cb3524", 78, "Atlético_Madrid"),
  dortmund: ct("Borussia Dortmund", "BVB", "#fde100", 4, "Borussia_Dortmund"),
  napoli: ct("Napoli", "NAP", "#12a0d7", 113, "S.S.C._Napoli"),
  astonvilla: ct("Aston Villa", "AVL", "#670e36", 58, "Aston_Villa_F.C."),
  sporting: ct("Sporting CP", "SCP", "#008057", 498, "Sporting_CP"),
  galatasaray: ct("Galatasaray", "GAL", "#a90432", 610, "Galatasaray_S.K._(football)"),
  porto: ct("Porto", "POR", "#003e7e", 503, "FC_Porto"),
  psv: ct("PSV Eindhoven", "PSV", "#e2001a", 674, "PSV_Eindhoven"),
  leipzig: ct("RB Leipzig", "RBL", "#dd0741", 721, "RB_Leipzig"),
  fenerbahce: ct("Fenerbahçe", "FEN", "#002d72", 611, "Fenerbahçe_S.K._(football)"),
  brugge: ct("Club Brugge", "BRU", "#0b5ea8", 851, "Club_Brugge_KV"),
  villarreal: ct("Villarreal", "VIL", "#f7d400", 94, "Villarreal_CF"),
  betis: ct("Real Betis", "BET", "#0bb363", 90, "Real_Betis"),
  roma: ct("Roma", "ROM", "#8e1f2f", 100, "AS_Roma"),
  manutd: ct("Manchester United", "MUN", "#da291c", 66, "Manchester_United_F.C."),
  como: ct("Como", "COM", "#1b4f9c", 7397, "Como_1907"),
  lens: ct("Lens", "LEN", "#e8b400", 546, "RC_Lens"),
  lille: ct("Lille", "LIL", "#e01e13", 521, "Lille_OSC"),
  feyenoord: ct("Feyenoord", "FEY", "#e2001a", 675, "Feyenoord"),
  shakhtar: ct("Shakhtar Donetsk", "SHA", "#f58220", 1887, "FC_Shakhtar_Donetsk"),
  stuttgart: ct("Stuttgart", "STU", "#e32219", 10, "VfB_Stuttgart"),
  slavia: ct("Slavia Praha", "SLA", "#c8102e", null, "SK_Slavia_Prague"),
  bodo: ct("Bodø/Glimt", "BOD", "#f7d400", null, "FK_Bodø/Glimt"),
  aek: ct("AEK Athens", "AEK", "#f2c800", null, "AEK_Athens_F.C."),
  lask: ct("LASK", "LAS", "#111111", null, "LASK"),
  slovan: ct("Slovan Bratislava", "SLO", "#0a5cb8", null, "ŠK_Slovan_Bratislava"),
  viking: ct("Viking", "VIK", "#003a8f", null, "Viking_FK"),
  sabah: ct("Sabah", "SAB", "#0a8f3c", null, "Sabah_FC_(Azerbaijan)"),
};
/* üst menüdeki 8 takım */
const FEATURED = ["psg", "realmadrid", "bayern", "barcelona", "liverpool", "mancity", "inter", "arsenal"];
/* Üst menüde görünen takımlar (sayıyı azaltmak/artırmak için buradaki listeyi düzenle) */
/* Menüde 36 takımın hepsi: NT listesindeki sırayla (ilk NAV_VISIBLE tanesi açılışta görünür) */
const NAV_TEAMS = Object.keys(NT);
/* Masaüstü menüde ilk açılışta kaç takım görünsün (kalanlar sağ okla kayar) */
const NAV_VISIBLE = 6;
const TEAM_KEYS = Object.keys(NT);
const OTHER_KEYS = TEAM_KEYS.filter((k) => !FEATURED.includes(k));
const SHORT_N: Record<string, string> = {
  "Manchester City": "Man City", "Manchester United": "Man United", "Bayern Munich": "Bayern", "Borussia Dortmund": "Dortmund",
  "Atlético Madrid": "Atlético", "Slovan Bratislava": "Slovan", "Shakhtar Donetsk": "Shakhtar", "PSV Eindhoven": "PSV",
};

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings (league phase, 36 takım): [takım, G, B, M, AG, YG] — MP/PTS/GD/sıralama otomatik hesaplanır --- */
type SRow = [string, number, number, number, number, number];
const LEAGUE_RAW: SRow[] = [
  ["psg", 4, 0, 0, 12, 3], ["realmadrid", 4, 0, 0, 11, 4], ["bayern", 3, 1, 0, 12, 4], ["arsenal", 3, 1, 0, 9, 2],
  ["mancity", 3, 0, 1, 10, 4], ["liverpool", 3, 0, 1, 8, 5], ["inter", 3, 0, 1, 9, 5], ["barcelona", 2, 2, 0, 10, 5],
  ["atletico", 2, 1, 1, 8, 5], ["dortmund", 2, 1, 1, 9, 6], ["napoli", 2, 1, 1, 6, 4], ["astonvilla", 2, 1, 1, 7, 5],
  ["sporting", 2, 1, 1, 7, 5], ["galatasaray", 2, 0, 2, 6, 5], ["porto", 2, 0, 2, 6, 6], ["psv", 1, 3, 0, 6, 3],
  ["leipzig", 2, 0, 2, 7, 8], ["fenerbahce", 2, 0, 2, 5, 7], ["brugge", 1, 2, 1, 6, 6], ["villarreal", 1, 2, 1, 5, 5],
  ["betis", 1, 2, 1, 5, 5], ["roma", 1, 1, 2, 6, 8], ["manutd", 1, 1, 2, 5, 8], ["como", 1, 1, 2, 7, 9],
  ["lens", 1, 1, 2, 5, 7], ["lille", 1, 1, 2, 4, 6], ["feyenoord", 1, 1, 2, 4, 7], ["shakhtar", 1, 0, 3, 4, 8],
  ["stuttgart", 1, 0, 3, 3, 7], ["slavia", 0, 2, 2, 3, 7], ["bodo", 0, 2, 2, 3, 8], ["aek", 0, 1, 3, 2, 7],
  ["lask", 0, 1, 3, 3, 9], ["slovan", 0, 1, 3, 2, 9], ["viking", 0, 0, 4, 2, 10], ["sabah", 0, 0, 4, 1, 12],
];
const STAND = LEAGUE_RAW.map((r) => ({ k: r[0], w: r[1], d: r[2], l: r[3], gf: r[4], ga: r[5], mp: r[1] + r[2] + r[3], pts: r[1] * 3 + r[2], gd: r[4] - r[5] }))
  .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
  .map((x, i) => ({ ...x, pos: i + 1 }));

/* --- Stats: [kategori, isim, takım, değer, birim] --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Goals", "Harry Kane", "bayern", "8", "GOALS"], ["Assists", "Ousmane Dembélé", "psg", "5", "AST"],
  ["Goals + Assists", "Kylian Mbappé", "realmadrid", "10", "G+A"], ["Shots on Target", "Erling Haaland", "mancity", "13", "SOT"],
  ["Chances Created", "Lamine Yamal", "barcelona", "14", "KEY PASS"], ["Dribbles", "Vinícius Júnior", "realmadrid", "19", "DRIB"],
  ["Tackles", "Declan Rice", "arsenal", "17", "TKL"], ["Passes", "Vitinha", "psg", "412", "PASSES"],
  ["Saves", "Gianluigi Donnarumma", "mancity", "18", "SAVES"], ["Clean Sheets", "David Raya", "arsenal", "3", "CS"],
];
const TEAM_STATS: StatItem[] = [
  ["Goals Scored", "", "psg", "12", "GOALS"], ["Fewest Conceded", "", "arsenal", "2", "GA"],
  ["Possession", "", "barcelona", "66.4", "POSS%"], ["Shots", "", "mancity", "74", "SHOTS"],
  ["Pass Accuracy", "", "bayern", "91.2", "PASS%"], ["Clean Sheets", "", "arsenal", "3", "CS"],
  ["Corners", "", "liverpool", "31", "CORNERS"], ["Tackles", "", "inter", "88", "TKL"],
];

/* --- Maç programı: [saat, ev sahibi, deplasman, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler (saatler CET). Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["18:45", "slavia", "arsenal", "TNT Sports"], ["18:45", "fenerbahce", "liverpool", "Paramount+"], ["18:45", "aek", "realmadrid", "CBS"],
   ["21:00", "leipzig", "mancity", "Paramount+"], ["21:00", "dortmund", "betis", "TNT Sports"], ["21:00", "porto", "napoli", "Paramount+"]],
  [["18:45", "galatasaray", "astonvilla", "TNT Sports"], ["21:00", "arsenal", "dortmund", "CBS"], ["21:00", "mancity", "napoli", "Paramount+"]],
  [["18:45", "lask", "liverpool", "Paramount+"], ["21:00", "roma", "realmadrid", "CBS"], ["21:00", "bayern", "sporting", "TNT Sports"]],
  [["18:45", "villarreal", "psg", "CBS"], ["21:00", "inter", "feyenoord", "Paramount+"], ["21:00", "barcelona", "astonvilla", "TNT Sports"]],
];
/* dün oynanan maçlar: [ev sahibi, skor, deplasman, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["arsenal", 3, "slavia", 0], ["realmadrid", 4, "aek", 1], ["mancity", 4, "leipzig", 1], ["liverpool", 2, "fenerbahce", 1],
  ["inter", 2, "shakhtar", 0], ["barcelona", 3, "astonvilla", 1], ["psg", 2, "villarreal", 0], ["bayern", 2, "atletico", 1],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın stadyumu */
const ARENA: Record<string, [string, string]> = {
  psg: ["Parc des Princes", "Paris, FR"], realmadrid: ["Santiago Bernabéu", "Madrid, ES"], bayern: ["Allianz Arena", "Munich, DE"],
  barcelona: ["Spotify Camp Nou", "Barcelona, ES"], liverpool: ["Anfield", "Liverpool, UK"], mancity: ["Etihad Stadium", "Manchester, UK"],
  inter: ["San Siro", "Milan, IT"], arsenal: ["Emirates Stadium", "London, UK"], atletico: ["Riyadh Air Metropolitano", "Madrid, ES"],
  dortmund: ["Signal Iduna Park", "Dortmund, DE"], napoli: ["Stadio Maradona", "Naples, IT"], astonvilla: ["Villa Park", "Birmingham, UK"],
  sporting: ["Estádio José Alvalade", "Lisbon, PT"], galatasaray: ["RAMS Park", "Istanbul, TR"], porto: ["Estádio do Dragão", "Porto, PT"],
  psv: ["Philips Stadion", "Eindhoven, NL"], leipzig: ["Red Bull Arena", "Leipzig, DE"], fenerbahce: ["Şükrü Saracoğlu", "Istanbul, TR"],
  brugge: ["Jan Breydel Stadium", "Bruges, BE"], villarreal: ["Estadio de la Cerámica", "Villarreal, ES"], betis: ["Benito Villamarín", "Seville, ES"],
  roma: ["Stadio Olimpico", "Rome, IT"], manutd: ["Old Trafford", "Manchester, UK"], como: ["Stadio Sinigaglia", "Como, IT"],
  lens: ["Stade Bollaert-Delelis", "Lens, FR"], lille: ["Decathlon Arena", "Villeneuve-d'Ascq, FR"], feyenoord: ["De Kuip", "Rotterdam, NL"],
  shakhtar: ["Neutral Venue", "TBC"], stuttgart: ["MHPArena", "Stuttgart, DE"], slavia: ["Fortuna Arena", "Prague, CZ"],
  bodo: ["Aspmyra Stadion", "Bodø, NO"], aek: ["OPAP Arena", "Athens, GR"], lask: ["Raiffeisen Arena", "Linz, AT"],
  slovan: ["Tehelné pole", "Bratislava, SK"], viking: ["SR-Bank Arena", "Stavanger, NO"], sabah: ["Baku Venue", "Baku, AZ"],
};
/* "18:45" -> "6:45PM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. h = ev sahibi, a = deplasman */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "slavia", a: "arsenal", s: "0 - 1", m: "34'" },
  { h: "fenerbahce", a: "liverpool", s: "1 - 1", m: "58'" },
  { h: "aek", a: "realmadrid", s: "0 - 2", m: "21'" },
  { h: "leipzig", a: "mancity", s: "1 - 2", m: "67'" },
];


const PLAYER_WIKI: Record<string, string> = { Vitinha: "Vitinha_(footballer,_born_2000)" };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/champions-league/players/${slugOf(name)}`;

/* --- Scores: gün şeridi + maç kartları (h = ev sahibi, a = deplasman) --- */
type GameCard = { st: "final" | "live" | "sched"; h: string; a: string; hs?: number; as?: number; note: string; tv?: string; ot?: boolean };
const ptsOf = (k: string) => {
  const r = STAND.find((x) => x.k === k);
  return r ? r.pts : 0;
};
const recOf = (k: string) => `${ptsOf(k)} PTS`;
/* Bahis satırı (ör. "ARS 1.45 / O/U 2.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.h + g.a;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = ptsOf(g.h) >= ptsOf(g.a) ? g.h : g.a;
  const price = (1.2 + (x % 130) / 100).toFixed(2);
  return [`${NT[fav].s} ${price}`, `O/U ${x % 2 ? "2.5" : "3.5"}`];
};
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, h: r[0], hs: r[1], a: r[2], as: r[3], ot: Boolean(r[4]), note: "FT" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[1] && m.a === g[2]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, h: g[1], a: g[2], hs, as, note: lv.m };
    }
    return { st: "sched" as const, h: g[1], a: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, FEATURED, SHORT_N, STAND, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink };
})();

const D_NBA: NbaData = (() => {
type NbaTeam = Team & { conf: "E" | "W" };
const nt = (n: string, s: string, c: string, id: number, w: string, conf: "E" | "W"): NbaTeam => ({ n, s, c, u: nba(id), w, conf });
const NT: Record<string, NbaTeam> = {
  hawks: nt("Hawks", "ATL", "#e03a3e", 1610612737, "Atlanta_Hawks", "E"),
  celtics: nt("Celtics", "BOS", "#007a33", 1610612738, "Boston_Celtics", "E"),
  nets: nt("Nets", "BKN", "#111111", 1610612751, "Brooklyn_Nets", "E"),
  hornets: nt("Hornets", "CHA", "#1d1160", 1610612766, "Charlotte_Hornets", "E"),
  bulls: nt("Bulls", "CHI", "#ce1141", 1610612741, "Chicago_Bulls", "E"),
  cavs: nt("Cavaliers", "CLE", "#860038", 1610612739, "Cleveland_Cavaliers", "E"),
  pistons: nt("Pistons", "DET", "#c8102e", 1610612765, "Detroit_Pistons", "E"),
  pacers: nt("Pacers", "IND", "#002d62", 1610612754, "Indiana_Pacers", "E"),
  heat: nt("Heat", "MIA", "#98002e", 1610612748, "Miami_Heat", "E"),
  bucks: nt("Bucks", "MIL", "#00471b", 1610612749, "Milwaukee_Bucks", "E"),
  knicks: nt("Knicks", "NYK", "#006bb6", 1610612752, "New_York_Knicks", "E"),
  magic: nt("Magic", "ORL", "#0077c0", 1610612753, "Orlando_Magic", "E"),
  sixers: nt("76ers", "PHI", "#006bb6", 1610612755, "Philadelphia_76ers", "E"),
  raptors: nt("Raptors", "TOR", "#ce1141", 1610612761, "Toronto_Raptors", "E"),
  wizards: nt("Wizards", "WAS", "#002b5c", 1610612764, "Washington_Wizards", "E"),
  mavs: nt("Mavericks", "DAL", "#00538c", 1610612742, "Dallas_Mavericks", "W"),
  nuggets: nt("Nuggets", "DEN", "#0e2240", 1610612743, "Denver_Nuggets", "W"),
  warriors: nt("Warriors", "GSW", "#1d428a", 1610612744, "Golden_State_Warriors", "W"),
  rockets: nt("Rockets", "HOU", "#ce1141", 1610612745, "Houston_Rockets", "W"),
  clippers: nt("Clippers", "LAC", "#c8102e", 1610612746, "Los_Angeles_Clippers", "W"),
  lakers: nt("Lakers", "LAL", "#552583", 1610612747, "Los_Angeles_Lakers", "W"),
  grizzlies: nt("Grizzlies", "MEM", "#5d76a9", 1610612763, "Memphis_Grizzlies", "W"),
  wolves: nt("Timberwolves", "MIN", "#0c2340", 1610612750, "Minnesota_Timberwolves", "W"),
  pelicans: nt("Pelicans", "NOP", "#0c2340", 1610612740, "New_Orleans_Pelicans", "W"),
  thunder: nt("Thunder", "OKC", "#007ac1", 1610612760, "Oklahoma_City_Thunder", "W"),
  suns: nt("Suns", "PHX", "#e56020", 1610612756, "Phoenix_Suns", "W"),
  blazers: nt("Trail Blazers", "POR", "#e03a3e", 1610612757, "Portland_Trail_Blazers", "W"),
  kings: nt("Kings", "SAC", "#5a2d81", 1610612758, "Sacramento_Kings", "W"),
  spurs: nt("Spurs", "SAS", "#6b7280", 1610612759, "San_Antonio_Spurs", "W"),
  jazz: nt("Jazz", "UTA", "#002b5c", 1610612762, "Utah_Jazz", "W"),
};
const TEAM_KEYS = Object.keys(NT);
const EAST_KEYS = TEAM_KEYS.filter((k) => NT[k].conf === "E");
const WEST_KEYS = TEAM_KEYS.filter((k) => NT[k].conf === "W");

const TABS = ["STANDINGS", "STATS", "SCHEDULE", "SCORES", "TEAMS"] as const;
type Tab = (typeof TABS)[number];

/* --- Standings: [takım, W, L, HOME, AWAY, L10, STRK] (Doğu 13 satır ekran görüntüsünden, kalanlar örnek) --- */
type SRow = [string, number, number, string, string, string, string];
const EAST: SRow[] = [
  ["sixers", 8, 1, "4-1", "4-0", "8-1", "W5"], ["pistons", 6, 2, "2-1", "4-1", "6-2", "L1"], ["celtics", 6, 2, "5-0", "1-2", "6-2", "W1"],
  ["hawks", 5, 4, "1-2", "4-2", "5-4", "W2"], ["raptors", 4, 4, "2-1", "2-3", "4-4", "L1"], ["cavs", 4, 4, "3-1", "1-3", "4-4", "L2"],
  ["wizards", 4, 4, "2-2", "2-2", "4-4", "L1"], ["knicks", 4, 4, "3-2", "1-2", "4-4", "W2"], ["heat", 3, 5, "1-3", "2-2", "3-5", "W1"],
  ["hornets", 3, 6, "2-3", "1-3", "3-6", "L5"], ["pacers", 3, 6, "0-4", "3-2", "3-6", "W1"], ["magic", 2, 5, "0-4", "2-1", "2-5", "L2"],
  ["nets", 2, 6, "1-3", "1-3", "2-6", "W1"], ["bucks", 2, 6, "1-2", "1-4", "2-6", "L3"], ["bulls", 1, 7, "0-3", "1-4", "1-7", "L4"],
];
const westRow = (k: string, w: number, l: number, st: string): SRow => {
  const hw = Math.ceil(w / 2), hl = Math.floor(l / 2);
  return [k, w, l, `${hw}-${hl}`, `${w - hw}-${l - hl}`, `${w}-${l}`, st];
};
const WEST: SRow[] = [
  westRow("thunder", 8, 1, "W6"), westRow("nuggets", 7, 2, "W3"), westRow("rockets", 6, 3, "L1"), westRow("lakers", 6, 3, "W2"), westRow("spurs", 6, 3, "W1"),
  westRow("wolves", 5, 4, "L2"), westRow("warriors", 5, 4, "W1"), westRow("mavs", 5, 4, "L1"), westRow("clippers", 4, 5, "W2"), westRow("suns", 4, 5, "L3"),
  westRow("grizzlies", 4, 5, "W1"), westRow("kings", 3, 6, "L2"), westRow("blazers", 3, 6, "W1"), westRow("pelicans", 2, 7, "L4"), westRow("jazz", 1, 8, "L6"),
];
const pct = (w: number, l: number) => (w / (w + l)).toFixed(3).replace(/^0/, "");
const gbOf = (lead: SRow, r: SRow) => {
  const d = (lead[1] - r[1] + (r[2] - lead[2])) / 2;
  return d === 0 ? "-" : d.toFixed(1);
};

/* --- Stats: [kategori, isim, takım, değer, birim] (ekran görüntüsündeki veriler) --- */
type StatItem = [string, string, string, string, string];
const PLAYER_STATS: StatItem[] = [
  ["Scoring", "Luka Doncic", "lakers", "38.5", "PPG"], ["Rebounding", "Domantas Sabonis", "kings", "14.9", "RPG"],
  ["Shooting", "Walker Kessler", "lakers", "71.8", "FG%"], ["Assists", "Trae Young", "wizards", "9.5", "APG"],
  ["Defense", "Dyson Daniels", "hawks", "24", "STL"], ["Defense", "Victor Wembanyama", "spurs", "36", "BLK"],
  ["Misc", "Karl-Anthony Towns", "knicks", "8", "DBL DBL"], ["Advanced", "Dalton Knecht", "knicks", "0.0", "OFF RTG"],
  ["Advanced", "Darius Acuff Jr.", "kings", "37.3", "MPG"], ["Advanced", "Dalton Knecht", "knicks", "0.0", "DEF RTG"],
];
const TEAM_STATS: StatItem[] = [
  ["Scoring", "", "blazers", "121.9", "PPG"], ["Rebounding", "", "grizzlies", "49.5", "RPG"],
  ["Shooting", "", "lakers", "51.2", "FG%"], ["Assists", "", "hawks", "31.0", "APG"],
  ["Defense", "", "pelicans", "99", "STL"], ["Defense", "", "lakers", "64", "BLK"],
  ["Misc", "", "heat", "13", "DBL DBL"], ["Advanced", "", "sixers", "-", "NET RTG"],
];

/* --- Maç programı: [saat, deplasman, ev sahibi, TV] — 0: bugün, 1: yarın, 2-3: sonraki günler. Boş gün = maç yok --- */
type G = [string, string, string, string];
const SCHED: G[][] = [
  [["01:00", "celtics", "knicks", "ESPN"], ["02:30", "lakers", "nuggets", "TNT"], ["03:00", "heat", "bucks", "NBA TV"], ["04:00", "warriors", "suns", "Prime Video"], ["04:30", "thunder", "spurs", "ESPN"]],
  [["01:00", "sixers", "pistons", "NBC"], ["02:00", "mavs", "rockets", "ESPN"], ["03:30", "hawks", "raptors", "NBA TV"], ["04:30", "kings", "clippers", "TNT"]],
  [["02:00", "cavs", "wizards", "NBA TV"], ["04:00", "wolves", "jazz", "ESPN"]],
  [["01:30", "pacers", "magic", "Prime Video"], ["03:00", "nets", "bulls", "NBA TV"], ["04:30", "blazers", "grizzlies", "NBA TV"]],
];
/* dün oynanan maçlar: [deplasman, skor, ev sahibi, skor] */
const RESULTS: [string, number, string, number, boolean?][] = [
  ["knicks", 104, "celtics", 112], ["nuggets", 118, "lakers", 109], ["bucks", 99, "heat", 101], ["spurs", 121, "thunder", 117],
  ["jazz", 113, "pelicans", 120, true], ["pacers", 107, "grizzlies", 103], ["hornets", 104, "nets", 114],
];
/* Schedule tablosundaki "Location" sütunu: ev sahibi takımın salonu */
const ARENA: Record<string, [string, string]> = {
  hawks: ["State Farm Arena", "Atlanta, GA"], celtics: ["TD Garden", "Boston, MA"], nets: ["Barclays Center", "Brooklyn, NY"],
  hornets: ["Spectrum Center", "Charlotte, NC"], bulls: ["United Center", "Chicago, IL"], cavs: ["Rocket Arena", "Cleveland, OH"],
  pistons: ["Little Caesars Arena", "Detroit, MI"], pacers: ["Gainbridge Fieldhouse", "Indianapolis, IN"], heat: ["Kaseya Center", "Miami, FL"],
  bucks: ["Fiserv Forum", "Milwaukee, WI"], knicks: ["Madison Square Garden", "New York, NY"], magic: ["Kia Center", "Orlando, FL"],
  sixers: ["Xfinity Mobile Arena", "Philadelphia, PA"], raptors: ["Scotiabank Arena", "Toronto, ON"], wizards: ["Capital One Arena", "Washington, DC"],
  mavs: ["American Airlines Center", "Dallas, TX"], nuggets: ["Ball Arena", "Denver, CO"], warriors: ["Chase Center", "San Francisco, CA"],
  rockets: ["Toyota Center", "Houston, TX"], clippers: ["Intuit Dome", "Inglewood, CA"], lakers: ["Crypto.com Arena", "Los Angeles, CA"],
  grizzlies: ["FedExForum", "Memphis, TN"], wolves: ["Target Center", "Minneapolis, MN"], pelicans: ["Smoothie King Center", "New Orleans, LA"],
  thunder: ["Paycom Center", "Oklahoma City, OK"], suns: ["Mortgage Matchup Center", "Phoenix, AZ"], blazers: ["Moda Center", "Portland, OR"],
  kings: ["Golden 1 Center", "Sacramento, CA"], spurs: ["Frost Bank Center", "San Antonio, TX"], jazz: ["Delta Center", "Salt Lake City, UT"],
};
/* "01:00" -> "1:00AM" */
const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")}${h >= 12 ? "PM" : "AM"}`;
};
/* canlı maçlar (alt bant). Liste boşsa bant otomatik kapanır. */
const LIVE: { h: string; a: string; s: string; m: string }[] = [
  { h: "knicks", a: "celtics", s: "58 - 61", m: "Q2 03:12" },
  { h: "nuggets", a: "lakers", s: "71 - 69", m: "Q3 06:40" },
  { h: "bucks", a: "heat", s: "40 - 44", m: "Q2 09:05" },
  { h: "suns", a: "warriors", s: "22 - 25", m: "Q1 02:48" },
];


const PLAYER_WIKI: Record<string, string> = { "Luka Doncic": "Luka_Dončić", "Darius Acuff Jr.": "Darius_Acuff_Jr." };
const wikiOf = (name: string) => PLAYER_WIKI[name] || name.replace(/ /g, "_");
const slugOf = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const playerLink = (name: string) => `/sports/nba/players/${slugOf(name)}`;

/* --- Scores (Fox Sports düzeni): gün şeridi + maç kartları --- */
type GameCard = { st: "final" | "live" | "sched"; a: string; h: string; as?: number; hs?: number; note: string; tv?: string; ot?: boolean };
const recOf = (k: string) => {
  const r = [...EAST, ...WEST].find((x) => x[0] === k);
  return r ? `${r[1]}-${r[2]}` : "";
};
const winPct = (k: string) => {
  const r = [...EAST, ...WEST].find((x) => x[0] === k);
  return r ? r[1] / (r[1] + r[2]) : 0.5;
};
/* Bahis satırı (ör. "ATL -1.5 / UNDER 229.5"): ÖRNEK veri, kendi odds API'nize bağlayın */
const oddsOf = (g: GameCard): [string, string] => {
  let x = 0;
  const key = g.a + g.h;
  for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
  const fav = winPct(g.a) > winPct(g.h) ? g.a : g.h;
  const spread = (((x % 23) + 2) / 2).toFixed(1);
  const total = (214 + (x % 31) + 0.5).toFixed(1);
  return [`${NT[fav].s} -${spread}`, `${x % 2 ? "OVER" : "UNDER"} ${total}`];
};
const SHORT_N: Record<string, string> = { "Trail Blazers": "Blazers", Timberwolves: "Wolves" };
const gamesFor = (idx: number): GameCard[] => {
  if (idx < 3) {
    const n = idx % RESULTS.length;
    return RESULTS.slice(n).concat(RESULTS.slice(0, n)).map((r) => ({ st: "final" as const, a: r[0], as: r[1], h: r[2], hs: r[3], ot: Boolean(r[4]), note: "FINAL" }));
  }
  return (SCHED[idx - 3] || []).map((g) => {
    const lv = idx === 3 ? LIVE.find((m) => m.h === g[2] && m.a === g[1]) : undefined;
    if (lv) {
      const [hs, as] = lv.s.split(" - ").map(Number);
      return { st: "live" as const, a: g[1], h: g[2], as, hs, note: lv.m };
    }
    return { st: "sched" as const, a: g[1], h: g[2], note: g[0], tv: g[3] };
  });
};

  return { NT, EAST, WEST, EAST_KEYS, WEST_KEYS, SHORT_N, PLAYER_STATS, TEAM_STATS, SCHED, ARENA, LIVE, gamesFor, oddsOf, recOf, wikiOf, playerLink, pct, gbOf };
})();

/* --- Görseller: "cm:Isim" = Wikimedia Commons'tan yatay oyuncu fotoğrafı (aynı blokta tekrar etmez) --- */
const SL_SP: Sport = {
  k: "slider", name: "", kind: "football", chips: [], items: [],
  imgs: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz", "cm:Gabriel Sara", "cm:Lucas Torreira"],
  alt: ["cm:Davinson Sánchez", "cm:Leroy Sané", "cm:Noa Lang"],
};
const SLIDES_CL = [
  { tag: "GALATASARAY", title: "Victor Osimhen Strikes Again as Galatasaray Keep the Pressure on at the Top", desc: "A decisive finish keeps Galatasaray right in the title race." },
  { tag: "GALATASARAY", title: "Mauro Icardi Lights Up RAMS Park as Galatasaray Turn the Screw", desc: "A packed home crowd watches another dominant display." },
  { tag: "GALATASARAY", title: "Barış Alper Yılmaz Leads Galatasaray Past a Stubborn Defense in a Heavyweight Clash", desc: "The star finishes the night among the league's top performers." },
  { tag: "GALATASARAY", title: "Gabriel Sara and Galatasaray Stay in the Hunt as the Pressure Builds", desc: "Quick combinations and a lethal front line keep the momentum going." },
  { tag: "GALATASARAY", title: "Lucas Torreira Keeps Scoring as Galatasaray Climb the Table", desc: "A creative display produces chance after chance in a dominant win." },
];
const NW_SP: Sport = {
  k: "news", name: "", kind: "football", chips: [], items: [],
  imgs: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz", "cm:Gabriel Sara", "cm:Lucas Torreira", "cm:Davinson Sánchez", "cm:Leroy Sané", "cm:Noa Lang", "cm:Yunus Akgün", "cm:Mario Lemina", "cm:Wilfried Singo", "cm:Ismail Jakobs", "cm:Abdülkerim Bardakcı", "cm:Eren Elmalı", "cm:Roland Sallai", "cm:Günay Güvenç"],
  alt: ["cm:Yunus Akgün", "cm:Mario Lemina", "cm:Wilfried Singo", "cm:Ismail Jakobs", "cm:Okan Buruk"],
};
/* slider altındaki haber havuzu: sağ panel uzadıkça daha fazlası otomatik gösterilir (4'erli satırlar, en fazla 16) */
const NEWS_CL: [string, string][] = [
  ["Match Report", "Victor Osimhen Sets the Tempo as Galatasaray Control the Match at RAMS Park"],
  ["Press Conference", "Okan Buruk Praises Mauro Icardi After a Composed Galatasaray Performance"],
  ["Tactics", "How Barış Alper Yılmaz Fits Into Galatasaray's Attacking Structure"],
  ["Standings", "Gabriel Sara Leads the Way as Galatasaray Hold Their Place at the Top"],
  ["Preview", "Galatasaray Preview: What to Expect From the Next League Fixture"],
  ["Training", "Training Ground: Davinson Sánchez Works on Set Pieces Ahead of the Weekend"],
  ["Match Report", "Leroy Sané Delivers Another Decisive Moment for Galatasaray"],
  ["Derby", "Derby Week: Galatasaray Prepare for a Big Test in Istanbul"],
  ["Analysis", "Yunus Akgün Among Galatasaray's Standout Performers This Month"],
  ["Fan Voices", "Fans Applaud Mario Lemina After a Memorable Night at RAMS Park"],
  ["Stats", "By the Numbers: Wilfried Singo's Contribution to Galatasaray's Season"],
  ["Match Report", "Ismail Jakobs Anchors the Back Line in a Commanding Galatasaray Win"],
  ["Analysis", "Galatasaray's Midfield Engine: Abdülkerim Bardakcı Covers Every Blade of Grass"],
  ["Preview", "Eren Elmalı Looks Sharp as Galatasaray Prepare for the Next Round"],
  ["Season", "Galatasaray Season So Far: Key Moments, Numbers and Standouts"],
  ["Match Report", "Günay Güvenç Brings the Energy as Galatasaray Turn the Screw"],
];
const SH_SP: Sport = {
  k: "shorts", name: "", kind: "football", chips: [], items: [],
  imgs: ["cm:Yunus Akgün", "cm:Mario Lemina", "cm:Wilfried Singo", "cm:Ismail Jakobs", "cm:Abdülkerim Bardakcı", "cm:Eren Elmalı", "cm:Roland Sallai", "cm:Günay Güvenç"],
  alt: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz", "cm:Gabriel Sara"],
};
const SHORTS_CL: [string, string, string, string][] = [
  ["GOALS", "Galatasaray's Best Strikes of the Month", "Top goals of the week.", "0:34"],
  ["FREE KICKS", "Dead-Ball Magic From the Galatasaray Squad", "Set-piece specialists.", "0:29"],
  ["SAVES", "Point-Blank Stops That Kept Galatasaray Level", "Goalkeeper at his best.", "0:31"],
  ["SKILLS", "Barış Alper Yılmaz's Step-Overs Leave Defenders Stranded", "Skill of the week.", "0:27"],
  ["ASSISTS", "Gabriel Sara Splits the Defense Wide Open", "Perfect final balls.", "0:36"],
  ["DEFENDING", "Last-Ditch Tackles From Galatasaray's Back Line", "Defending at its best.", "0:32"],
  ["COUNTERS", "Lightning Counter-Attacks From Galatasaray", "End-to-end action.", "0:40"],
  ["RISING STARS", "Young Talents Breaking Through at Galatasaray", "The next generation.", "0:44"],
];
/* manşet altındaki boşluğu dolduran DİKEY görsel kartları (sağ panel kısa/uzun oldukça otomatik girer) */
const PT_SP: Sport = {
  k: "portrait", name: "", kind: "football", chips: [], items: [],
  imgs: ["cm:Gabriel Sara", "cm:Lucas Torreira", "cm:Davinson Sánchez", "cm:Leroy Sané"],
  alt: ["cm:Noa Lang", "cm:Yunus Akgün", "cm:Mario Lemina"],
};
const PORT_CL: [string, string, string][] = [
  ["SPOTLIGHT", "Victor Osimhen Is Leading the Line With Real Authority", "0:34"],
  ["RISING", "Yunus Akgün Is Finding His Rhythm This Season", "0:29"],
  ["FEATURE", "Mario Lemina Covers Every Blade of Grass for Galatasaray", "0:41"],
  ["PROFILE", "Gabriel Sara Is Becoming the Heartbeat of Galatasaray's Midfield", "0:37"],
];
const VD_SP: Sport = {
  k: "videos", name: "", kind: "football", chips: [], items: [],
  imgs: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz", "cm:Gabriel Sara", "cm:Lucas Torreira", "cm:Davinson Sánchez", "cm:Leroy Sané", "cm:Noa Lang", "cm:Yunus Akgün", "cm:Mario Lemina", "cm:Wilfried Singo", "cm:Ismail Jakobs"],
  alt: ["cm:Abdülkerim Bardakcı", "cm:Eren Elmalı", "cm:Roland Sallai"],
};
const VIDEOS_CL: [string, string, string][] = [
  ["RECAP", "Galatasaray vs Fenerbahçe in 5 Minutes", "5:12"],
  ["TOP 10", "Top 10 Galatasaray Goals of the Season", "3:47"],
  ["INSIDE", "Inside the Galatasaray Dressing Room After the Big Win", "6:05"],
  ["PRESSER", "Okan Buruk Breaks Down the Tactics", "4:20"],
  ["HIGHLIGHTS", "Victor Osimhen: Every Touch From the Night", "2:58"],
  ["MIXTAPE", "Barış Alper Yılmaz Skills and Assists Compilation", "3:21"],
  ["DEFENSE", "Last-Ditch Tackles by Galatasaray", "2:35"],
  ["GOALS", "Long-Range Screamers From Galatasaray", "2:49"],
  ["RECAP", "Galatasaray vs Beşiktaş: Full Match Recap", "4:41"],
  ["TOP 10", "Top 10 Galatasaray Saves of the Season", "3:12"],
  ["INSIDE", "Inside Galatasaray Training: How the Squad Prepares", "5:30"],
  ["PRESSER", "Postgame Reactions From the Galatasaray Stars", "3:55"],
];
/* --- 5'li haber blokları (ana sayfadaki SportBlock ile aynı) --- */
const CL_BLOCKS: Sport[] = [
  {
    k: "clb1", name: "Latest Galatasaray News", kind: "football", chips: ["Results", "Previews", "Injuries", "Transfers", "Awards"],
    imgs: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz", "cm:Gabriel Sara", "cm:Lucas Torreira"],
    alt: ["cm:Davinson Sánchez", "cm:Leroy Sané", "cm:Noa Lang"],
    items: [
      ["Match Report", "Victor Osimhen Sets the Tempo as Galatasaray Control the Match at RAMS Park"],
      ["Press Conference", "Okan Buruk Praises Mauro Icardi After a Composed Galatasaray Performance"],
      ["Match Report", "Barış Alper Yılmaz Delivers Another Decisive Moment for Galatasaray"],
      ["Standings", "Gabriel Sara Leads the Way as Galatasaray Hold Their Place at the Top"],
      ["Match Report", "Lucas Torreira Brings the Energy as Galatasaray Turn the Screw"],
    ],
  },
  {
    k: "clb2", name: "Galatasaray Match Analysis", kind: "football", chips: ["Tactics", "Stats", "Previews", "Analysis", "Opinion"],
    imgs: ["cm:Yunus Akgün", "cm:Mario Lemina", "cm:Wilfried Singo", "cm:Ismail Jakobs", "cm:Abdülkerim Bardakcı"],
    alt: ["cm:Eren Elmalı", "cm:Roland Sallai", "cm:Günay Güvenç"],
    items: [
      ["Tactics", "How Yunus Akgün Fits Into Galatasaray's Attacking Structure"],
      ["Analysis", "Mario Lemina Among Galatasaray's Standout Performers This Month"],
      ["Stats", "By the Numbers: Wilfried Singo's Contribution to Galatasaray's Season"],
      ["Match Report", "Ismail Jakobs Anchors the Back Line in a Commanding Galatasaray Win"],
      ["Analysis", "Galatasaray's Midfield Engine: Abdülkerim Bardakcı Covers Every Blade of Grass"],
    ],
  },
  {
    k: "clb3", name: "Around Galatasaray", kind: "football", chips: ["Squad", "Table", "Fixtures", "Derby", "Fans"],
    imgs: ["cm:Eren Elmalı", "cm:Roland Sallai", "cm:Günay Güvenç", "cm:Davinson Sánchez", "cm:Leroy Sané"],
    alt: ["cm:Victor Osimhen", "cm:Mauro Icardi", "cm:Barış Alper Yılmaz"],
    items: [
      ["Preview", "Eren Elmalı Looks Sharp as Galatasaray Prepare for the Next Round"],
      ["Derby", "Derby Week: Galatasaray Prepare for a Big Test in Istanbul"],
      ["Preview", "Galatasaray Preview: What to Expect From the Next League Fixture"],
      ["Fan Voices", "Fans Applaud Davinson Sánchez After a Memorable Night at RAMS Park"],
      ["Season", "Galatasaray Season So Far: Key Moments, Numbers and Standouts"],
    ],
  },
];


/* ---------- lig kayıtları ---------- */
const mkFb = (
  o: { id: string; name: string; zones: [number, number, number]; legend: [string, string][]; allLabel: string; title: string },
  d: FbData
): LeagueCfg => {
  const keys = Object.keys(d.NT);
  return {
    id: o.id, name: o.name, liveName: o.name.toUpperCase(), vibe: "football", art: "football",
    NT: d.NT, navKeys: keys, table: "football", rows: d.STAND, featured: d.FEATURED,
    zones: o.zones, legend: o.legend, allLabel: o.allLabel, title: o.title,
    groups: [{ t: "Featured Clubs", keys: d.FEATURED }, { t: "Other Clubs", keys: keys.filter((k) => !d.FEATURED.includes(k)) }],
    player: d.PLAYER_STATS, teamStats: d.TEAM_STATS,
    sched: d.SCHED, away: false, sep: "vs",
    games: d.gamesFor, odds: d.oddsOf, rec: d.recOf, fin: ["FT", "FT / AET"],
    arena: d.ARENA, liveGames: d.LIVE, shortN: d.SHORT_N, wikiOf: d.wikiOf, playerLink: d.playerLink, hasData: true,
  };
};
const mkNba = (d: NbaData): LeagueCfg => ({
  id: "nba", name: "NBA", liveName: "NBA", vibe: "generic", art: "basketball",
  NT: d.NT, navKeys: Object.keys(d.NT), table: "nba", featured: [],
  east: d.EAST, west: d.WEST, pct: d.pct, gb: d.gbOf,
  groups: [{ t: "Eastern Conference", keys: d.EAST_KEYS }, { t: "Western Conference", keys: d.WEST_KEYS }],
  player: d.PLAYER_STATS, teamStats: d.TEAM_STATS,
  sched: d.SCHED, away: true, sep: "@",
  games: d.gamesFor, odds: d.oddsOf, rec: d.recOf, fin: ["FINAL", "FINAL / OT"],
  arena: d.ARENA, liveGames: d.LIVE, shortN: d.SHORT_N, wikiOf: d.wikiOf, playerLink: d.playerLink, hasData: true,
});
const EMPTY_FB = (): FbData => ({
  NT: {}, FEATURED: [], SHORT_N: {}, STAND: [], PLAYER_STATS: [], TEAM_STATS: [], SCHED: [[], [], [], []], ARENA: {}, LIVE: [],
  gamesFor: () => [], oddsOf: () => ["", ""], recOf: () => "", wikiOf: (n: string) => n.replace(/ /g, "_"), playerLink: () => "#",
} as unknown as FbData);
/* Puan durumu verisi henüz olmayan ligler: menü + takım listesi çalışır, tablolar "veri yok" mesajı gösterir */
const mkLight = (id: string, name: string, art: Kind, vibe: "football" | "generic", keys: string[]): LeagueCfg => ({
  id, name, liveName: name.toUpperCase(), vibe, art,
  NT: keys.reduce((m, k) => { m[k] = OT[k]; return m; }, {} as Record<string, ClTeam>), navKeys: keys, table: "none", featured: [],
  groups: [{ t: `${name} Teams`, keys }],
  player: [], teamStats: [], sched: [[], [], [], []], away: false, sep: "vs",
  games: () => [], odds: () => ["", ""], rec: () => "", fin: ["FINAL", "FINAL / OT"],
  arena: {}, liveGames: [], shortN: {}, wikiOf: (n) => n.replace(/ /g, "_"), playerLink: () => "#", hasData: false,
});
const REL = (a: string): [string, string][] => [["#0a8f3c", "Top 4 · Champions League"], ["#1d6bff", "5–6 · Europa / Conference League"], ["#e5182a", a]];

const LEAGUES: Record<string, LeagueCfg> = {
  sl: mkFb({ id: "sl", name: "Turkish Super League", zones: [2, 5, 15], allLabel: "Full Table", title: "Turkish Super League · 18 Clubs",
    legend: [["#0a8f3c", "1–2 · Champions League"], ["#1d6bff", "3–5 · Europa / Conference League"], ["#e5182a", "16–18 · Relegation"]] }, D_SL),
  pl: mkFb({ id: "pl", name: "Premier League", zones: [4, 6, 17], allLabel: "Full Table", title: "Premier League · 20 Clubs", legend: REL("18–20 · Relegation") }, D_PL),
  la: mkFb({ id: "la", name: "LaLiga", zones: [4, 6, 17], allLabel: "Full Table", title: "LaLiga · 20 Clubs", legend: REL("18–20 · Relegation") }, D_LA),
  sa: mkFb({ id: "sa", name: "Serie A", zones: [4, 6, 17], allLabel: "Full Table", title: "Serie A · 20 Clubs", legend: REL("18–20 · Relegation") }, D_SA),
  bl: mkFb({ id: "bl", name: "Bundesliga", zones: [4, 6, 16], allLabel: "Full Table", title: "Bundesliga · 18 Clubs", legend: REL("17–18 · Relegation") }, D_BL),
  l1: mkFb({ id: "l1", name: "Ligue 1", zones: [4, 6, 16], allLabel: "Full Table", title: "Ligue 1 · 18 Clubs", legend: REL("17–18 · Relegation") }, D_L1),
  ucl: mkFb({ id: "ucl", name: "Champions League", zones: [8, 24, 24], allLabel: "League Phase", title: "League Phase · 36 Clubs",
    legend: [["#0a8f3c", "Top 8 · Round of 16"], ["#1d6bff", "9–24 · Knockout Playoff"], ["#c9cdd4", "25–36 · Eliminated"]] }, D_UCL),
  nba: mkNba(D_NBA),
  /* canlı veriyle (ESPN) dolan ligler: sabit tasarım verisi yok */
  po: mkFb({ id: "po", name: "Primeira Liga", zones: [2, 4, 16], allLabel: "Full Table", title: "Primeira Liga · 18 Clubs",
    legend: [["#0a8f3c", "1–2 · Champions League"], ["#1d6bff", "3–4 · Europa / Conference League"], ["#e5182a", "17–18 · Relegation"]] }, EMPTY_FB()),
  ne: mkFb({ id: "ne", name: "Eredivisie", zones: [2, 4, 16], allLabel: "Full Table", title: "Eredivisie · 18 Clubs",
    legend: [["#0a8f3c", "1–2 · Champions League"], ["#1d6bff", "3–4 · Europa / Conference League"], ["#e5182a", "17–18 · Relegation"]] }, EMPTY_FB()),
  uel: mkFb({ id: "uel", name: "Europa League", zones: [8, 24, 24], allLabel: "League Phase", title: "League Phase · 36 Clubs",
    legend: [["#0a8f3c", "Top 8 · Round of 16"], ["#1d6bff", "9–24 · Knockout Playoff"], ["#c9cdd4", "25–36 · Eliminated"]] }, EMPTY_FB()),
  uecl: mkFb({ id: "uecl", name: "Conference League", zones: [8, 24, 24], allLabel: "League Phase", title: "League Phase · 36 Clubs",
    legend: [["#0a8f3c", "Top 8 · Round of 16"], ["#1d6bff", "9–24 · Knockout Playoff"], ["#c9cdd4", "25–36 · Eliminated"]] }, EMPTY_FB()),
  euroleague: mkLight("euroleague", "EuroLeague", "basketball", "generic", ["efes", "rmbasket", "fenerbasket", "olympiacos", "barcabasket", "panathinaikos", "monacobasket", "partizan", "zalgiris", "baskonia"]),
  nfl: mkLight("nfl", "NFL", "arena", "generic", ["chiefs", "bills", "eagles", "cowboys", "ravens", "niners", "packers", "lions"]),
  mlb: mkLight("mlb", "MLB", "arena", "generic", ["dodgers", "yankees", "braves", "astros", "mets", "redsox"]),
  nhl: mkLight("nhl", "NHL", "arena", "generic", ["rangers", "bruins", "oilers", "panthers", "avalanche", "leafs"]),
  wnba: mkLight("wnba", "WNBA", "basketball", "generic", ["liberty", "aces", "lynx", "fever", "storm", "sky"]),
  mls: mkLight("mls", "MLS", "football", "football", ["intermiami", "lafc", "seattle", "galaxy", "atlutd"]),
};
/* öncelik: ulusal ligler > Champions League'e özel takımlar > veri olmayan ligler */
const LEAGUE_ORDER = ["sl", "pl", "la", "sa", "bl", "l1", "po", "ne", "nba", "ucl", "uel", "uecl", "euroleague", "nfl", "mlb", "nhl", "wnba", "mls"];

/* slug → { lig, ligin içindeki anahtar }.  Real Madrid → LaLiga, Liverpool → Premier League, Celtics → NBA ... */
type Loc = { lg: string; key: string };
const TEAM_LOC: Record<string, Loc> = {};
const LINK: Record<string, Record<string, string>> = {};
const slugFor = (lg: string, key: string) => (lg === "nba" && key === "spurs" ? "sanantonio" : key); /* "spurs" = Tottenham (eski adres), San Antonio = "sanantonio" */
LEAGUE_ORDER.forEach((lg) => {
  LINK[lg] = {};
  Object.keys(LEAGUES[lg].NT).forEach((key) => {
    const slug = slugFor(lg, key);
    LINK[lg][key] = slug;
    if (!TEAM_LOC[slug]) TEAM_LOC[slug] = { lg, key };
  });
});
/* eski/alternatif adresler */
TEAM_LOC["villa"] = { lg: "pl", key: "astonvilla" };
TEAM_LOC["spurs"] = { lg: "pl", key: "tottenham" };
if (!TEAM_LOC["girona"]) TEAM_LOC["girona"] = { lg: "la", key: "girona" }; /* LaLiga tablosunda yok: menü LaLiga, tabloda işaret yok */


/* kadro grupları: futbol (kaleci, defans, orta saha, forvet), NBA (guard, forward, center) */
const SQUAD_GROUPS = (nba: boolean): [string, (p: string) => boolean][] =>
  nba
    ? [["Guards", (p) => /^(G|PG|SG|Guard)/i.test(p)], ["Forwards", (p) => /^(F|SF|PF|Forward)/i.test(p)], ["Centers", (p) => /^(C|Center)/i.test(p)], ["Others", (p) => !/^(G|PG|SG|F|SF|PF|C|Guard|Forward|Center)/i.test(p)]]
    : [["Goalkeepers", (p) => /^(G|GK|Goal)/i.test(p)], ["Defenders", (p) => /^(D|CB|LB|RB|Def)/i.test(p)], ["Midfielders", (p) => /^(M|CM|DM|AM|Mid)/i.test(p)], ["Forwards", (p) => /^(F|ST|CF|LW|RW|For|Att)/i.test(p)],
       ["Others", (p) => !/^(G|GK|Goal|D|CB|LB|RB|Def|M|CM|DM|AM|Mid|F|ST|CF|LW|RW|For|Att)/i.test(p)]];

/* =========================================================
   CANLI VERİ (ESPN): sunucu sayfası (page.tsx) ligin güncel takımlarını, puan durumunu ve maçlarını gönderir.
   Sabit tasarım verisi (yukarıdaki D_xx blokları) yedek olarak kalır; canlı veri gelirse onun yerine geçer.
   ========================================================= */
const compact = (s: string) => slugOf(s).replace(/-/g, "");
/* ESPN adı → bu dosyadaki takım anahtarı (adlar birebir tutmayanlar) */
const KEY_ALIAS: Record<string, string> = {
  amedsfk: "amedspor", erzurumbb: "erzurumspor", istanbulbasaksehir: "basaksehir", caykurrizespor: "rizespor",
  gaziantepfk: "gaziantep", corumfk: "corum",
  ny: "knicks", nyk: "knicks", gs: "warriors", gsw: "warriors", no: "pelicans", nop: "pelicans", sa: "sanantonio", sas: "sanantonio",
  utah: "jazz", uta: "jazz", wsh: "wizards", was: "wizards", bkn: "nets", phi: "sixers", cle: "cavs", min: "wolves", dal: "mavs", por: "blazers",
};
function keyFor(NT: Record<string, ClTeam>, t: { name: string; abbr: string; slug: string }, nba: boolean): string {
  if (nba) {
    const ab = t.abbr.toLowerCase();
    const viaAlias = KEY_ALIAS[ab];
    if (viaAlias && NT[viaAlias === "sanantonio" ? "spurs" : viaAlias]) return viaAlias === "sanantonio" ? "spurs" : viaAlias;
    const hit = Object.keys(NT).find((k) => NT[k].s.toLowerCase() === ab);
    if (hit) return hit;
  }
  const c = compact(t.name);
  if (KEY_ALIAS[c] && NT[KEY_ALIAS[c]]) return KEY_ALIAS[c];
  if (NT[c]) return c;
  const hit = Object.keys(NT).find((k) => {
    const n = compact(NT[k].n);
    return n === c || c.includes(k) || k.includes(c) || (n.length > 4 && (c.includes(n) || n.includes(c)));
  });
  return hit || t.slug.replace(/-/g, "");
}
const hhmm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
/* ESPN yayıncı vermezse ligin yayın kuruluşu */
const TV_DEFAULT: Record<string, string> = { sl: "beIN SPORTS" };
function withLive(base: LeagueCfg, live: LiveLeague): LeagueCfg {
  const nba = base.table === "nba";
  const NT: Record<string, ClTeam> = {};
  const byId: Record<string, string> = {};
  for (const t of live.teams) {
    const k = keyFor(base.NT, t, nba);
    byId[t.id] = k;
    const old = base.NT[k];
    NT[k] = { ...(old || {}), n: old?.n || t.name, s: t.abbr, c: old?.c || t.color, u: t.logo, ud: t.logoDark, w: old?.w || t.name.replace(/ /g, "_"), ...(nba ? { conf: t.conf } : {}) } as ClTeam;
  }
  const K = (id: string) => byId[id];
  const rows: TRow[] | undefined = !nba && live.stand.length
    ? live.stand.filter((r) => K(r.id)).map((r, i) => ({ k: K(r.id), w: r.w, d: r.d, l: r.l, gf: r.gf, ga: r.ga, mp: r.mp || r.w + r.d + r.l, pts: r.pts, gd: r.gf - r.ga, pos: r.pos || i + 1 }))
    : base.rows;
  const nrow = (r: { id: string; w: number; l: number; home?: string; road?: string; l10?: string; streak?: string }): NRow =>
    [K(r.id), r.w, r.l, r.home || "", r.road || "", r.l10 || "", r.streak || ""];
  const east = nba && live.east?.length ? live.east.filter((r) => K(r.id)).map(nrow) : base.east;
  const west = nba && live.west?.length ? live.west.filter((r) => K(r.id)).map(nrow) : base.west;
  /* maçlar: days[0..2] geçmiş, [3] bugün, [4..6] sonraki günler */
  const games = live.days.map((d) => d.filter((g) => K(g.home) && K(g.away)));
  const gameCard = (g: (typeof games)[number][number]): GameCard => ({
    st: g.state === "post" ? "final" : g.state === "in" ? "live" : "sched",
    h: K(g.home), a: K(g.away), hs: g.hs, as: g.as,
    note: g.state === "in" ? (g.clock || g.detail) : g.state === "post" ? "FT" : hhmm(g.date),
    tv: g.tv, ot: /OT|AET|Pen/i.test(g.detail),
  });
  const venue: Record<string, string> = {};
  games.flat().forEach((g) => { if (g.venue) venue[g.id] = g.venue; });
  const arena: Record<string, [string, string]> = { ...base.arena };
  games.flat().forEach((g) => { if (g.venue) arena[K(g.home)] = [g.venue, g.city || ""]; });
  /* tasarımdaki program biçimi: [saat, SOLDAKİ, SAĞDAKİ, TV] (NBA'de deplasman solda) */
  /* program: önümüzdeki 14 günde maç olan ilk 4 gün (bugün maç yoksa hafta sonu vb.) */
  const nextDays = (live.next || []).map((d) => ({ date: d.date, games: d.games.filter((g) => K(g.home) && K(g.away)) })).filter((d) => d.games.length);
  const sched: G4[][] = nextDays.length
    ? nextDays.map((d) => d.games.map((g) => [hhmm(g.date), nba ? K(g.away) : K(g.home), nba ? K(g.home) : K(g.away), g.tv || TV_DEFAULT[live.lg] || "TBA"] as G4))
    : [3, 4, 5, 6].map((i) => (games[i] || []).map((g) => [hhmm(g.date), nba ? K(g.away) : K(g.home), nba ? K(g.home) : K(g.away), g.tv || TV_DEFAULT[live.lg] || "TBA"] as G4));
  nextDays.forEach((d) => d.games.forEach((g) => { if (g.venue) arena[K(g.home)] = [g.venue, g.city || ""]; }));
  const liveGames: LiveItem[] = (games[3] || []).filter((g) => g.state === "in").map((g) => ({ h: K(g.home), a: K(g.away), s: `${g.hs ?? 0} - ${g.as ?? 0}`, m: g.clock || g.detail }));
  const pts: Record<string, number> = {};
  (rows || []).forEach((r) => (pts[r.k] = r.pts));
  const recs: Record<string, string> = {};
  [...(east || []), ...(west || [])].forEach((r) => (recs[r[0]] = `${r[1]}-${r[2]}`));
  /* takım istatistikleri puan tablosundan (gol, yenilen gol, galibiyet ...) */
  const teamStats: StatItem[] = rows && rows.length
    ? (() => {
        const best = (f: (r: TRow) => number, low = false) => [...rows].sort((a, b) => (low ? f(a) - f(b) : f(b) - f(a)))[0];
        const g = best((r) => r.gf), c = best((r) => r.ga, true), w = best((r) => r.w), d = best((r) => r.gd), dr = best((r) => r.d), p = best((r) => r.pts);
        return [
          ["Goals Scored", "", g.k, String(g.gf), "GOALS"], ["Fewest Conceded", "", c.k, String(c.ga), "GA"], ["Most Wins", "", w.k, String(w.w), "W"],
          ["Goal Difference", "", d.k, (d.gd > 0 ? "+" : "") + d.gd, "GD"], ["Most Draws", "", dr.k, String(dr.d), "D"], ["Points", "", p.k, String(p.pts), "PTS"],
        ] as StatItem[];
      })()
    : base.teamStats;
  /* başlıktaki takım şeridi puan durumuna göre sıralı (NBA: iki konferans birlikte, galibiyet yüzdesine göre) */
  const pct = (r: NRow) => Number(r[1]) / Math.max(1, Number(r[1]) + Number(r[2]));
  const ranked = rows && rows.length
    ? [...rows].sort((a, b) => a.pos - b.pos).map((r) => r.k)
    : [...(east || []), ...(west || [])].sort((a, b) => pct(b) - pct(a)).map((r) => r[0]);
  const keys = [...new Set([...ranked.filter((k) => NT[k]), ...Object.keys(NT)])];
  return {
    ...base,
    NT, navKeys: keys, rows, east, west,
    featured: base.featured.filter((k) => NT[k]),
    groups: nba
      ? [{ t: "Eastern Conference", keys: keys.filter((k) => NT[k].conf === "E") }, { t: "Western Conference", keys: keys.filter((k) => NT[k].conf !== "E") }]
      : [{ t: base.groups[0]?.t || "Clubs", keys: base.featured.filter((k) => NT[k]) }, { t: "Other Clubs", keys: keys.filter((k) => !base.featured.includes(k)) }].filter((g) => g.keys.length),
    teamStats, player: base.player.filter((p) => NT[p[2]]),
    /* oyuncu adı → oyuncu sayfası (sunucu, takım kadrosundan ESPN numarasını bulup doğru adrese yönlendirir) */
    playerLink: (n: string, team?: string) => {
      const id = team ? Object.keys(byId).find((x) => byId[x] === team) : undefined;
      return id ? `/player/${slugOf(n)}?team=${id}&lg=${live.lg}` : base.playerLink(n);
    },
    sched, arena, liveGames,
    games: (i: number) => (games[i] || []).map(gameCard),
    /* bahis oranı yerine gerçek bilgi: stat + yayıncı */
    odds: (g: GameCard) => {
      const m = games.flat().find((x) => K(x.home) === g.h && K(x.away) === g.a);
      return [m?.venue || "", m?.tv || ""];
    },
    rec: (k: string) => (nba ? recs[k] || "" : pts[k] !== undefined ? `${pts[k]} PTS` : ""),
    hasData: true,
    idKey: byId,
    sdays: nextDays.map((d) => d.date),
  } as LeagueCfg;
}


/* =========================================================
   TAKIMA ÖZEL İÇERİK (haber, shorts, video, görsel)
   - Galatasaray'a ait içerik (yukarıdaki SLIDES_CL / NEWS_CL ... ) TEAM_CONTENT.galatasaray içindedir.
   - Diğer takımlar için ligin türüne göre (futbol / genel) takım adıyla içerik üretilir; görsel alanları boş
     bırakılır ("ONUR" = kendi görselinizi koyacağınız yer). Özel içerik için TEAM_CONTENT'e kayıt ekleyin.
   ========================================================= */
type TeamContent = {
  slides: { tag: string; title: string; desc: string }[]; news: [string, string][]; shorts: [string, string, string, string][];
  port: [string, string, string][]; videos: [string, string, string][];
  sl: Sport; nw: Sport; sh: Sport; pt: Sport; vd: Sport;
};
const TEAM_CONTENT: Record<string, TeamContent> = {
  galatasaray: { slides: SLIDES_CL, news: NEWS_CL, shorts: SHORTS_CL, port: PORT_CL, videos: VIDEOS_CL, sl: SL_SP, nw: NW_SP, sh: SH_SP, pt: PT_SP, vd: VD_SP },
};
const blankSport = (k: string, n: number, kind: Kind): Sport => ({ k, name: "", kind, chips: [], items: [], imgs: Array(n).fill("ONUR"), alt: [] });
const genCache: Record<string, TeamContent> = {};
function contentFor(key: string, T: ClTeam, lg: LeagueCfg): TeamContent {
  if (TEAM_CONTENT[key]) return TEAM_CONTENT[key];
  const ck = key + "|" + lg.id;
  if (genCache[ck]) return genCache[ck];
  const n = T.n;
  const N = n.toUpperCase();
  const fbl = lg.vibe === "football";
  const slides = fbl
    ? [
        { tag: N, title: `${n} Look to Build Momentum in the Race at the Top`, desc: `Everything you need to know about ${n} ahead of the next league fixture.` },
        { tag: N, title: `${n} Prepare for the Next League Fixture`, desc: "Team news, expected line-ups and what to watch for." },
        { tag: N, title: `Inside ${n}: Training Ground Update Ahead of the Weekend`, desc: "The squad gets ready for another important league date." },
        { tag: N, title: `${n} Season So Far: Key Moments, Numbers and Standouts`, desc: "A look back at the highs and lows of the campaign." },
        { tag: N, title: `Tactics Board: How ${n} Want to Control the Next Match`, desc: "The game plan, the key matchups and the areas to exploit." },
      ]
    : [
        { tag: N, title: `${n} Look to Build Momentum as the Season Heats Up`, desc: `Everything you need to know about ${n} ahead of the next game.` },
        { tag: N, title: `${n} Prepare for the Next Game`, desc: "Team news, expected lineups and what to watch for." },
        { tag: N, title: `Inside ${n}: Practice Report Ahead of the Weekend`, desc: "The squad gets ready for another important date on the schedule." },
        { tag: N, title: `${n} Season So Far: Key Moments, Numbers and Standouts`, desc: "A look back at the highs and lows of the campaign." },
        { tag: N, title: `Game Plan: How ${n} Want to Control the Next Matchup`, desc: "The strategy, the key matchups and the areas to exploit." },
      ];
  const news: [string, string][] = fbl
    ? [
        ["Match Report", `${n} Settle Into Their Rhythm in a Controlled League Display`],
        ["Press Conference", `${n} Boss Reflects on the Week and Looks Ahead`],
        ["Tactics", `How ${n} Shape Their Game Plan Week to Week`],
        ["Standings", `Where ${n} Stand in the League Table After the Latest Round`],
        ["Preview", `${n} Preview: What to Expect From the Next League Fixture`],
        ["Training", `Training Ground: ${n} Prepare for the Weekend`],
        ["Match Report", `${n} Dig Deep for a Hard-Fought Result`],
        ["Big Fixture", `Big Fixture Week: ${n} Prepare for a Major Test`],
        ["Analysis", `${n}'s Standout Performers This Month`],
        ["Fan Voices", `Supporters Have Their Say on ${n}'s Season So Far`],
        ["Stats", `By the Numbers: ${n}'s League Campaign`],
        ["Match Report", `${n} Hold Firm at the Back in a Disciplined Display`],
        ["Analysis", `Inside ${n}'s Midfield: Where the Games Are Won`],
        ["Preview", `${n} Look Sharp as They Prepare for the Next Round`],
        ["Season", `${n} Season So Far: Key Moments, Numbers and Standouts`],
        ["Transfers", `Latest ${n} Transfer Talk and Squad Updates`],
      ]
    : [
        ["Game Recap", `${n} Settle Into Their Rhythm in a Controlled Display`],
        ["Press Conference", `${n} Coach Reflects on the Week and Looks Ahead`],
        ["Strategy", `How ${n} Shape Their Game Plan Week to Week`],
        ["Standings", `Where ${n} Stand in the Table After the Latest Games`],
        ["Preview", `${n} Preview: What to Expect From the Next Game`],
        ["Practice", `Practice Report: ${n} Prepare for the Weekend`],
        ["Game Recap", `${n} Dig Deep for a Hard-Fought Win`],
        ["Big Matchup", `Big Matchup Week: ${n} Prepare for a Major Test`],
        ["Analysis", `${n}'s Standout Performers This Month`],
        ["Fan Voices", `Supporters Have Their Say on ${n}'s Season So Far`],
        ["Stats", `By the Numbers: ${n}'s Season`],
        ["Game Recap", `${n} Hold Firm on Defense in a Disciplined Display`],
        ["Analysis", `Inside ${n}'s Rotation: Where the Games Are Won`],
        ["Preview", `${n} Look Sharp as They Prepare for the Next Stretch`],
        ["Season", `${n} Season So Far: Key Moments, Numbers and Standouts`],
        ["Trades", `Latest ${n} Trade Talk and Roster Updates`],
      ];
  const shorts: [string, string, string, string][] = fbl
    ? [
        ["GOALS", `${n}'s Best Strikes of the Month`, "Top goals of the week.", "0:34"],
        ["FREE KICKS", `Dead-Ball Moments From the ${n} Squad`, "Set-piece specialists.", "0:29"],
        ["SAVES", `Point-Blank Stops That Kept ${n} Level`, "Goalkeeper at his best.", "0:31"],
        ["SKILLS", `Skill of the Week at ${n}`, "Footwork and flair.", "0:27"],
        ["ASSISTS", `Perfect Final Balls From ${n}`, "Creative play at its best.", "0:36"],
        ["DEFENDING", `Last-Ditch Tackles From ${n}'s Back Line`, "Defending at its best.", "0:32"],
        ["COUNTERS", `Lightning Counter-Attacks From ${n}`, "End-to-end action.", "0:40"],
        ["RISING STARS", `Young Talents Breaking Through at ${n}`, "The next generation.", "0:44"],
      ]
    : [
        ["PLAYS", `${n}'s Best Plays of the Month`, "Top plays of the week.", "0:34"],
        ["CLUTCH", `Late-Game Moments From the ${n} Roster`, "Ice in their veins.", "0:29"],
        ["DEFENSE", `Game-Changing Stops That Kept ${n} in It`, "Defense at its best.", "0:31"],
        ["SKILLS", `Skill of the Week at ${n}`, "Footwork and flair.", "0:27"],
        ["ASSISTS", `Perfect Passes From ${n}`, "Creative play at its best.", "0:36"],
        ["HUSTLE", `Hustle Plays From ${n}'s Bench`, "Energy that swings games.", "0:32"],
        ["FAST BREAK", `Lightning Transition Plays From ${n}`, "End-to-end action.", "0:40"],
        ["RISING STARS", `Young Talents Breaking Through at ${n}`, "The next generation.", "0:44"],
      ];
  const port: [string, string, string][] = fbl
    ? [
        ["SPOTLIGHT", `${n} Are Playing With Real Authority`, "0:34"],
        ["RISING", `The Young Players Making Their Mark at ${n}`, "0:29"],
        ["FEATURE", `The Engine Room: How ${n} Win the Midfield Battle`, "0:41"],
        ["PROFILE", `The Heartbeat of ${n}'s Season`, "0:37"],
      ]
    : [
        ["SPOTLIGHT", `${n} Are Playing With Real Authority`, "0:34"],
        ["RISING", `The Young Players Making Their Mark at ${n}`, "0:29"],
        ["FEATURE", `The Engine Room: How ${n} Win the Key Battles`, "0:41"],
        ["PROFILE", `The Heartbeat of ${n}'s Season`, "0:37"],
      ];
  const videos: [string, string, string][] = fbl
    ? [
        ["RECAP", `${n}: Latest Match in 5 Minutes`, "5:12"],
        ["TOP 10", `Top 10 ${n} Goals of the Season`, "3:47"],
        ["INSIDE", `Inside the ${n} Dressing Room After the Big Win`, "6:05"],
        ["PRESSER", `${n} Boss Breaks Down the Tactics`, "4:20"],
        ["HIGHLIGHTS", `${n} Highlights: Every Key Moment`, "2:58"],
        ["MIXTAPE", `${n} Skills and Assists Compilation`, "3:21"],
        ["DEFENSE", `Last-Ditch Tackles by ${n}`, "2:35"],
        ["GOALS", `Long-Range Screamers From ${n}`, "2:49"],
        ["RECAP", `${n}: Full Match Recap`, "4:41"],
        ["TOP 10", `Top 10 ${n} Saves of the Season`, "3:12"],
        ["INSIDE", `Inside ${n} Training: How the Squad Prepares`, "5:30"],
        ["PRESSER", `Postgame Reactions From the ${n} Stars`, "3:55"],
      ]
    : [
        ["RECAP", `${n}: Latest Game in 5 Minutes`, "5:12"],
        ["TOP 10", `Top 10 ${n} Plays of the Season`, "3:47"],
        ["INSIDE", `Inside the ${n} Locker Room After the Big Win`, "6:05"],
        ["PRESSER", `${n} Coach Breaks Down the Strategy`, "4:20"],
        ["HIGHLIGHTS", `${n} Highlights: Every Key Moment`, "2:58"],
        ["MIXTAPE", `${n} Skills and Assists Compilation`, "3:21"],
        ["DEFENSE", `Top Defensive Plays by ${n}`, "2:35"],
        ["CLUTCH", `Late-Game Heroics From ${n}`, "2:49"],
        ["RECAP", `${n}: Full Game Recap`, "4:41"],
        ["TOP 10", `Top 10 ${n} Highlights of the Season`, "3:12"],
        ["INSIDE", `Inside ${n} Practice: How the Squad Prepares`, "5:30"],
        ["PRESSER", `Postgame Reactions From the ${n} Stars`, "3:55"],
      ];
  const kind = lg.art;
  return (genCache[ck] = {
    slides, news, shorts, port, videos,
    sl: blankSport("slider", slides.length, kind), nw: blankSport("news", news.length, kind), sh: blankSport("shorts", shorts.length, kind),
    pt: blankSport("portrait", port.length, kind), vd: blankSport("videos", videos.length, kind),
  });
}

/* Alt bölümdeki 3 haber bloğu: Galatasaray'a özel blok burada (CL_BLOCKS), diğer takımlar için takım adıyla üretilir. */
const TEAM_BLOCKS: Record<string, Sport[]> = {
  galatasaray: CL_BLOCKS,
};
const blocksCache: Record<string, Sport[]> = {};
function blocksFor(key: string, T: ClTeam, lg: LeagueCfg): Sport[] {
  if (TEAM_BLOCKS[key]) return TEAM_BLOCKS[key];
  const ck = key + "|" + lg.id;
  if (blocksCache[ck]) return blocksCache[ck];
  const n = T.n;
  const fbl = lg.vibe === "football";
  const mk = (id: string, name: string, chips: string[], items: [string, string][]): Sport => ({
    k: `${id}-${key}`, name, kind: lg.art, chips, items, imgs: Array(5).fill("ONUR"), alt: [],
  });
  return (blocksCache[ck] = fbl
    ? [
        mk("clb1", `Latest ${n} News`, ["Results", "Previews", "Injuries", "Transfers", "Awards"], [
          ["Match Report", `${n} Settle Into Their Rhythm in a Controlled League Display`],
          ["Press Conference", `${n} Boss Reflects on the Week and Looks Ahead`],
          ["Match Report", `${n} Dig Deep for a Hard-Fought Result`],
          ["Standings", `Where ${n} Stand in the League Table After the Latest Round`],
          ["Match Report", `${n} Hold Firm at the Back in a Disciplined Display`],
        ]),
        mk("clb2", `${n} Match Analysis`, ["Tactics", "Stats", "Previews", "Analysis", "Opinion"], [
          ["Tactics", `How ${n} Shape Their Game Plan Week to Week`],
          ["Analysis", `${n}'s Standout Performers This Month`],
          ["Stats", `By the Numbers: ${n}'s League Campaign`],
          ["Analysis", `Inside ${n}'s Midfield: Where the Games Are Won`],
          ["Tactics", `Tactics Board: How ${n} Want to Control the Next Match`],
        ]),
        mk("clb3", `Around ${n}`, ["Squad", "Table", "Fixtures", "Derby", "Fans"], [
          ["Preview", `${n} Preview: What to Expect From the Next League Fixture`],
          ["Training", `Training Ground: ${n} Prepare for the Weekend`],
          ["Big Fixture", `Big Fixture Week: ${n} Prepare for a Major Test`],
          ["Fan Voices", `Supporters Have Their Say on ${n}'s Season So Far`],
          ["Season", `${n} Season So Far: Key Moments, Numbers and Standouts`],
        ]),
      ]
    : [
        mk("clb1", `Latest ${n} News`, ["Results", "Previews", "Injuries", "Trades", "Awards"], [
          ["Game Recap", `${n} Settle Into Their Rhythm in a Controlled Display`],
          ["Press Conference", `${n} Coach Reflects on the Week and Looks Ahead`],
          ["Game Recap", `${n} Dig Deep for a Hard-Fought Win`],
          ["Standings", `Where ${n} Stand in the Table After the Latest Games`],
          ["Game Recap", `${n} Hold Firm on Defense in a Disciplined Display`],
        ]),
        mk("clb2", `${n} Game Analysis`, ["Strategy", "Stats", "Previews", "Analysis", "Opinion"], [
          ["Strategy", `How ${n} Shape Their Game Plan Week to Week`],
          ["Analysis", `${n}'s Standout Performers This Month`],
          ["Stats", `By the Numbers: ${n}'s Season`],
          ["Analysis", `Inside ${n}'s Rotation: Where the Games Are Won`],
          ["Strategy", `Game Plan: How ${n} Want to Control the Next Matchup`],
        ]),
        mk("clb3", `Around ${n}`, ["Roster", "Standings", "Schedule", "Rivalry", "Fans"], [
          ["Preview", `${n} Preview: What to Expect From the Next Game`],
          ["Practice", `Practice Report: ${n} Prepare for the Weekend`],
          ["Big Matchup", `Big Matchup Week: ${n} Prepare for a Major Test`],
          ["Fan Voices", `Supporters Have Their Say on ${n}'s Season So Far`],
          ["Season", `${n} Season So Far: Key Moments, Numbers and Standouts`],
        ]),
      ]);
}

/* =========================================================
   PAGE – takım sayfası (takımın ligine göre menü / puan durumu / istatistik)
   ========================================================= */
function Face({ title, team }: { title: string; team: ClTeam }) {
  const [src, setSrc] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    let off = false;
    wikiPhoto(title).then((u) => {
      if (off) return;
      if (u.length) setSrc(u[u.length - 1]);
      else setBad(true);
    });
    return () => {
      off = true;
    };
  }, [title]);
  if (!src || bad) return <Logo item={team} size={50} />;
  return <img className="nb-face" src={src} alt="" onError={() => setBad(true)} loading="lazy" />;
}

const TV_ICON = (
  <svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5" /><path d="M8 2.5l4 4 4-4" /></svg>
);
let LOC = "en-US";
const dayLabel = (off: number) => {
  const d = new Date();
  d.setDate(d.getDate() + off);
  return d.toLocaleDateString(LOC, { weekday: "short", month: "short", day: "numeric" });
};

export default function TeamPage({ liveData, extra: extraIn, loc: serverLoc, liveShorts, league, euro }: { euro?: EuroTable | null; league?: { lg: string; name: string; logo?: string; logoLight?: string; news: News[]; leaders: Leader[] }; liveShorts?: Short[]; liveData?: LiveLeague | null; extra?: TeamExtra | null; loc?: { lg: string; key?: string } | null }) {
  const { lang, t: T } = useLang();
  LOC = lang === "tr" ? "tr-TR" : "en-US";
  /* ADRES: vexiasports.com/team/<slug> → slug'a göre takım (dosya: app/team/[slug]/page.tsx) */
  const params = useParams() as { slug?: string | string[] } | null;
  const rawSlug = Array.isArray(params?.slug) ? params!.slug[0] : params?.slug ?? "";
  let decoded = rawSlug;
  try { decoded = decodeURIComponent(rawSlug); } catch (e) {}
  const slug = slugOf(decoded);
  /* lig sayfası modu (/premier-league vb.): takım yerine lig; tablo işaretlenmez, haberler ligin */
  const extra: TeamExtra | null | undefined = league
    ? { roster: [], news: league.news, results: [], fixtures: [], cols: [], lines: [], tstats: [] }
    : extraIn;
  const staticLoc = league ? null : Object.prototype.hasOwnProperty.call(TEAM_LOC, slug) ? TEAM_LOC[slug] : null;
  const loc = league ? { lg: league.lg, key: "__league__" } : staticLoc || (serverLoc && serverLoc.key ? { lg: serverLoc.lg, key: serverLoc.key } : null);
  if (!loc || !LEAGUES[loc.lg]) notFound();
  const TEAM = slug;
  /* LG = takımın ligi. Canlı veri varsa (ESPN) güncel takımlar, puan durumu ve maçlar onunla gelir. */
  const LG = liveData && liveData.lg === loc.lg ? withLive(LEAGUES[loc.lg], liveData) : LEAGUES[loc.lg];
  const ME = loc.key; /* ligin içindeki anahtar (puan tablosunda işaretlenen satır) */
  const TM: ClTeam = league
    ? ({ n: league.name, s: league.name.slice(0, 3).toUpperCase(), c: "#0b0d12", u: league.logoLight || league.logo, ud: league.logo } as ClTeam)
    : LG.NT[ME] || OT[slug] || LEAGUES[loc.lg].NT[ME];
  if (!TM) notFound();
  const NT = LG.NT;
  const SCHED = LG.sched;
  const LIVE = LG.liveGames;
  const SHORT_N = LG.shortN;
  const arenaOf = (g: string[]): [string, string] => LG.arena[g[LG.away ? 2 : 1]] || ["TBD", ""];
  const C = contentFor(TEAM, TM, LG);
  useEffect(() => {
    document.title = `${TM.n} | Vexia Sports`;
  }, [TM.n]);

  const [sOpen, setSOpen] = useState(false);
  const [mOpen, setMOpen] = useState(false);
  /* dark mode (tercih tarayicida saklanir, ana sayfayla ayni anahtar) */
  const [dark, setDark] = useState(false);
  useEffect(() => {
    try {
      if (window.localStorage.getItem("sp-theme") === "dark") setDark(true);
    } catch (e) {}
  }, []);
  const toggleDark = () =>
    setDark((d) => {
      try {
        window.localStorage.setItem("sp-theme", d ? "light" : "dark");
      } catch (e) {}
      return !d;
    });
  /* tarih etiketleri (istemcide hesaplanır) */
  const SDAYS = (LG as LeagueCfg & { sdays?: string[] }).sdays;
  const [days, setDays] = useState<string[]>(["Today", "Tomorrow", "", ""]);
  useEffect(() => {
    if (SDAYS && SDAYS.length) {
      const t0 = new Date(); t0.setHours(0, 0, 0, 0);
      setDays(SDAYS.map((iso) => {
        const d = new Date(iso + "T12:00:00");
        const diff = Math.round((+new Date(iso + "T00:00:00") - +t0) / 86400000);
        return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : d.toLocaleDateString(LOC, { weekday: "short", month: "short", day: "numeric" });
      }));
    } else setDays([0, 1, 2, 3].map(dayLabel));
  }, [SDAYS?.join(",")]);
  /* scores: gün şeridi (-3 ... +3) */
  const [scDay, setScDay] = useState(3);
  const [scDays, setScDays] = useState<{ p: string; h: string }[]>(() => [-3, -2, -1, 0, 1, 2, 3].map(() => ({ p: "", h: "" })));
  useEffect(() => {
    setScDays(
      [-3, -2, -1, 0, 1, 2, 3].map((off) => {
        const d = new Date();
        d.setDate(d.getDate() + off);
        const t = d.toLocaleDateString(LOC, { weekday: "short", month: "short", day: "numeric" });
        return { p: off === -1 ? "Yesterday" : off === 0 ? "Today" : off === 1 ? "Tomorrow" : t, h: t };
      })
    );
  }, []);
  const scGames = LG.games(scDay);

  /* sekmeler / panel */
  const [tab, setTab] = useState<Tab>("STANDINGS");
  const [view, setView] = useState<"all" | "feat">("all");
  const [conf, setConf] = useState<"E" | "W">(TM.conf === "W" ? "W" : "E");
  /* takım değişince (ör. menüden başka takıma geçince) sekmeyi / konferansı sıfırla */
  useEffect(() => {
    setConf(TM.conf === "W" ? "W" : "E");
    setView("all");
    setTab("STANDINGS");
  }, [TEAM]);

  /* today's matches: bugün / yarın */
  const [tmDay, setTmDay] = useState(0);
  const tmRows = SCHED[tmDay] || [];
  const tmRef = useRef<HTMLDivElement>(null);
  const [tmEdge, setTmEdge] = useState({ l: false, r: true });
  const syncTm = () => {
    const el = tmRef.current;
    if (!el) return;
    setTmEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slideTm = (dir: number) => {
    const el = tmRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  useEffect(() => {
    const el = tmRef.current;
    if (el) el.scrollLeft = 0;
    syncTm();
  }, [tmDay]);
  useEffect(() => {
    window.addEventListener("resize", syncTm);
    return () => window.removeEventListener("resize", syncTm);
  }, []);

  /* üst menü (takımlar) */
  const navRef = useRef<HTMLDivElement>(null);
  const [nEdge, setNEdge] = useState({ l: false, r: true });
  const syncNav = () => {
    const el = navRef.current;
    if (!el) return;
    setNEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slideNav = (dir: number) => {
    const el = navRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };
  /* Masaüstünde menü genişliğini ilk NAV_VISIBLE takımı tam gösterecek şekilde ölçer; kalanlar ok ile gelir */
  const [navW, setNavW] = useState<number | null>(null);
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const calc = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      if (!window.matchMedia("(min-width:901px)").matches || kids.length <= NAV_VISIBLE) {
        setNavW(null);
      } else {
        const a = kids[0], b = kids[NAV_VISIBLE - 1];
        setNavW(b.offsetLeft + b.offsetWidth - a.offsetLeft);
      }
      syncNav();
    };
    calc();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(calc) : null;
    Array.from(el.children).forEach((c) => ro && ro.observe(c));
    window.addEventListener("resize", calc);
    return () => {
      ro && ro.disconnect();
      window.removeEventListener("resize", calc);
    };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = navRef.current;
      const on = el && (el.querySelector("a.on") as HTMLElement | null);
      if (el && on) el.scrollLeft = Math.max(0, on.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft - 8);
      syncNav();
    }, 120);
    return () => clearTimeout(t);
  }, [TEAM, navW]);
  useEffect(() => {
    syncNav();
    window.addEventListener("resize", syncNav);
    return () => window.removeEventListener("resize", syncNav);
  }, []);

  /* manşet slider */
  const [slide, setSlide] = useState(0);
  /* gerçek haberler (ESPN): varsa manşet ve haber kutuları bunlarla dolar */
  const RN = (extra?.news || []).filter((n) => n.img);
  // yalnızca gerçek haberler (örnek içerik hiç gösterilmez); haberi yoksa manşet alanı gizlenir
  const real = true;
  const noNews = RN.length === 0;
  const RS = RN.slice(0, 5);
  const RG = [...RN.slice(5), ...(extra?.news || []).filter((n) => !n.img)];
  const nS = Math.max(1, RS.length);
  useEffect(() => {
    const t = setTimeout(() => setSlide((s) => (s + 1) % nS), 6500);
    return () => clearTimeout(t);
  }, [slide, nS]);
  const touchStart = useRef<number | null>(null);

  /* görseller */
  const slImgs = useBlockImages(C.sl, true);
  const nwImgs = useBlockImages(C.nw, true);
  const ptImgs = useBlockImages(C.pt, true);
  const vdImgs = useBlockImages(C.vd, false);
  const shSecRef = useRef<HTMLDivElement>(null);
  const shSeen = useInView(shSecRef);
  const shImgs = useBlockImages(C.sh, shSeen);
  const pic = (arr: string[][], i: number, sp: Sport, seed: number) => {
    const l = arr[i] || [];
    return <Photo src={l[0]} alts={l.slice(1)} top={isRemote(sp.imgs[i])} kind={LG.art} seed={seed} />;
  };

  /* shorts */
  const shortsRef = useRef<HTMLDivElement>(null);
  const [sEdge, setSEdge] = useState({ l: false, r: true });
  const syncShorts = () => {
    const el = shortsRef.current;
    if (!el) return;
    setSEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slideShorts = (dir: number) => {
    const el = shortsRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };
  useEffect(() => {
    syncShorts();
    window.addEventListener("resize", syncShorts);
    return () => window.removeEventListener("resize", syncShorts);
  }, []);

  /* canlı bant: canlı maç yoksa görünmez */
  const live = LIVE.length > 0;

  const teamLink = (k: string) => `/team/${(LINK[LG.id] && LINK[LG.id][k]) || slugOf(LG.NT[k]?.n || k)}`;

  /* videolar (dikey kartlar, oklarla kayar) */
  const vidRef = useRef<HTMLDivElement>(null);
  const [vEdge, setVEdge] = useState({ l: false, r: true });
  const syncVid = () => {
    const el = vidRef.current;
    if (!el) return;
    setVEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slideVid = (dir: number) => {
    const el = vidRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  /* slider altı haber alanı: sağ panelin yüksekliğine göre satır sayısı */
  const panelRef = useRef<HTMLDivElement>(null);
  const newsRef = useRef<HTMLDivElement>(null);
  const [newsFit, setNewsFit] = useState<{ rows: number; cols: number; h: number | null; pH: number; pCols: number; big: boolean; rowH: number; bigH: number }>({ rows: 1, cols: 4, h: null, pH: 0, pCols: 4, big: false, rowH: 0, bigH: 0 });
  /* Boşluk çözümü: sağ panelin yüksekliği ölçülür. Kalan alan, "normal haber satırları + dikey görsel şeridi"
     kombinasyonuyla boşluk kalmayacak şekilde doldurulur. Uygun kombinasyon yoksa satırlar esner. */
  /* Sol alan: manşetin altında 2 sıra x 3 sütun = 6 yatay haber kutusu (Football ana sayfasındaki gibi) */
  /* manşet altında 6'lı kutu sabit; sağ panel daha uzunsa kalan boşluğa 2 dikey haber kutusu */
  /* Sağ panel uzadığında grid satırı manşeti aşağı itmesin: sol haber alanına panel boyunda en az yükseklik verilir;
     6'lı kutunun altında kalan yer 2 dikey haber kutusuyla dolar. */
  const hasTm = SCHED.some((d) => d.length > 0);
  const [fillMin, setFillMin] = useState(0);
  const [xRows, setXRows] = useState(0);
  const fitNews = () => {
    const p = panelRef.current, n = newsRef.current;
    const sl = n?.parentElement?.querySelector(".nb-slider") as HTMLElement | null;
    let ph = 0, need = 0, xr = 0;
    if (p && n && sl && window.innerWidth > 1100) {
      const grid = n.querySelector(".nb-news") as HTMLElement | null;
      need = Math.max(0, Math.round(p.getBoundingClientRect().bottom - sl.getBoundingClientRect().bottom - 18));
      const tmd = n.querySelector(".nb-tmd") as HTMLElement | null;
      const left = need - (grid ? grid.getBoundingClientRect().height : 0) - 14 - (tmd ? tmd.getBoundingClientRect().height + 14 : 0);
      const rowH = ((n.clientWidth - 28) / 3) * 0.625 + 84;
      if (left >= 340) {
        ph = 1; /* dikey kutular kalan yeri tamamen kaplar (esnek yükseklik) */
        if (left > 640) xr = Math.min(4, Math.floor((left - 400) / (rowH + 14)));
      } else if (left >= 60) {
        xr = 1; /* az yer kaldıysa dikey yerine 1 sıra normal (küçük başlıklı) haber kutusu */
      }
    }
    setFillMin((o) => (Math.abs(o - need) < 2 ? o : need));
    setXRows((o) => (o === xr ? o : xr));
    setNewsFit((o) => (o.rows === 2 && o.cols === 3 && o.h === null && !o.big && o.pH === ph ? o : { rows: 2, cols: 3, h: null, pH: ph, pCols: 2, big: false, rowH: 0, bigH: 0 }));
  };
  useEffect(() => {
    fitNews();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fitNews) : null;
    if (ro && panelRef.current) ro.observe(panelRef.current);
    if (ro && newsRef.current) ro.observe(newsRef.current);
    window.addEventListener("resize", fitNews);
    const t = setTimeout(fitNews, 500);
    return () => {
      ro && ro.disconnect();
      clearTimeout(t);
      window.removeEventListener("resize", fitNews);
    };
  }, []);
  const pickTab = (t: Tab) => setTab(t);

  /* standings */
  const srows: TRow[] = LG.rows ? (view === "all" ? LG.rows : LG.rows.filter((r) => LG.featured.includes(r.k) || r.k === ME)) : [];

  /* takıma özel veriler (ESPN): oyuncu istatistikleri, fikstür, sonuçlar */
  const XL = extra?.lines || [];
  const PSLUG: Record<string, string> = {};
  (extra?.roster || []).forEach((p) => (PSLUG[p.name] = p.slug));
  const isNbaT = LG.table === "nba";
  const leadDefs: [string, string, string][] = isNbaT
    ? [["Points", "pts", "PPG"], ["Rebounds", "reb", "RPG"], ["Assists", "ast", "APG"], ["Steals", "stl", "SPG"], ["Blocks", "blk", "BPG"], ["Field Goal %", "fg", "FG%"]]
    : [["Goals", "g", "GOALS"], ["Assists", "a", "AST"], ["Shots on Target", "sot", "SOT"], ["Appearances", "app", "APP"], ["Saves", "sv", "SAVES"], ["Yellow Cards", "yc", "YC"]];
  /* her istatistikte 1. büyük; 2. ve 3. küçük (REST) */
  const REST: Record<string, { name: string; href: string; v: string }[]> = {};
  const myLeaders: StatItem[] = leadDefs
    .map(([lbl, k, u]) => {
      const sorted = [...XL].sort((a, b) => (Number(b.v[k]) || 0) - (Number(a.v[k]) || 0)).filter((r) => Number(r.v[k]) > 0);
      const top = sorted[0];
      if (!top) return null;
      REST[lbl + "|" + top.name] = sorted.slice(1, 3).map((r) => ({ name: r.name, href: `/player/${r.slug}`, v: r.v[k] }));
      return [lbl, top.name, ME, top.v[k], u] as StatItem;
    })
    .filter(Boolean) as StatItem[];
  /* lig modu: ligin istatistik liderleri (ESPN) → istatistik kartları */
  const idKey = (LG as LeagueCfg & { idKey?: Record<string, string> }).idKey || {};
  const lgLeaders: StatItem[] = (league?.leaders || [])
    .filter((l) => idKey[l.teamId] && NT[idKey[l.teamId]])
    .map((l) => { PSLUG[l.name] = l.slug; REST[l.label + "|" + l.name] = l.rest.map((r) => ({ name: r.name, href: `/player/${r.slug}`, v: r.value })); return [l.label, l.name, idKey[l.teamId], l.value, l.unit] as StatItem; });
  const myRow = (LG.rows || []).find((r) => r.k === ME);
  const myNRow = [...(LG.east || []), ...(LG.west || [])].find((r) => r[0] === ME);
  const myTiles: { l: string; v: string }[] = [
    ...(myRow
      ? [
          { l: "Position", v: String(myRow.pos) }, { l: "Points", v: String(myRow.pts) }, { l: "Played", v: String(myRow.mp) },
          { l: "Won", v: String(myRow.w) }, { l: "Drawn", v: String(myRow.d) }, { l: "Lost", v: String(myRow.l) },
          { l: "Goals For", v: String(myRow.gf) }, { l: "Goals Against", v: String(myRow.ga) }, { l: "Goal Difference", v: (myRow.gd > 0 ? "+" : "") + myRow.gd },
        ]
      : myNRow
        ? [{ l: "Record", v: `${myNRow[1]}-${myNRow[2]}` }, { l: "Home", v: String(myNRow[3] || "–") }, { l: "Away", v: String(myNRow[4] || "–") }, { l: "Last 10", v: String(myNRow[5] || "–") }, { l: "Streak", v: String(myNRow[6] || "–") }]
        : []),
    ...(extra?.tstats || []),
  ];
  const gDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
  };
  const gTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  const oppLink = (o: { slug: string }) => `/team/${o.slug}`;

  /* paneller */
  const statBlock = (title: string, items: StatItem[], isTeam: boolean) => (
    <>
      <div className="nb-sub" style={{ marginTop: isTeam ? 22 : 0 }}>{title}</div>
      <div className="nb-sg">
        {items.map((s, i) => {
          const href = isTeam ? teamLink(s[2]) : PSLUG[s[1]] ? `/player/${PSLUG[s[1]]}` : LG.playerLink(s[1], s[2]);
          return (
            <div key={i} className="nb-si">
              <div className="lb">{T(s[0])} ›</div>
              {/* sıralı liste: 1. (fotoğraf + ad + takım) ve 2., 3.; değer sağda */}
              <ol className="nb-rk">
                <li className="r1">
                  <i>1.</i>
                  <a className="nb-ring" href={href} aria-label={isTeam ? NT[s[2]].n : s[1]}>
                    {isTeam ? <Logo item={NT[s[2]]} size={30} /> : <Face title={LG.wikiOf(s[1])} team={NT[s[2]]} />}
                  </a>
                  <span className="who">
                    <a href={href}>{isTeam ? NT[s[2]].n : s[1]}</a>
                    {!isTeam && <a className="tm" href={teamLink(s[2])}><Logo item={NT[s[2]]} size={14} /><span>{NT[s[2]].n}</span></a>}
                  </span>
                  <b>{s[3]}<small>{s[4]}</small></b>
                </li>
                {!isTeam && (REST[s[0] + "|" + s[1]] || []).map((r, j) => (
                  <li key={r.name}>
                    <i>{j + 2}.</i>
                    <span className="who"><a href={r.href}>{r.name}</a></span>
                    <b>{r.v}</b>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </>
  );

  return (
    <div className={"sp" + (dark ? " dk" : "")} style={live ? { paddingBottom: 56 } : undefined}>
      <style dangerouslySetInnerHTML={{ __html: FONT_IMPORT + CSS }} />

      {/* HEADER – lacivert/camgöbeği/mor ışıklı menü: Champions League | VEXIA SPORTS, takımlar, ikonlar */}
      <header className="sp-header">
        <div className="sp-hb">
          <div className="sp-mi">
            <svg viewBox="0 0 24 24" onClick={() => setMOpen(true)} style={{ cursor: "pointer" }} role="button" aria-label="Open menu"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
            <svg className="sp-msr" viewBox="0 0 24 24" onClick={() => setSOpen(true)} style={{ cursor: "pointer" }} role="button" aria-label="Search"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </div>
          <a className="sp-brand" href="/" aria-label={`${TM.n} – Vexia Sports`}>
            <img className="sp-bvex" src={DARK_LOGO} alt="Vexia Sports" />
            <img className="sp-bvex sp-bvexl" src="/logo-wordmark.png" alt="" />
            <span className="sp-bvl" />
            <span className={"sp-clchip" + (league ? " lgc" + (league.lg === "nba" ? " lgn" : "") : "")}><Logo item={TM} size={56} /></span>
          </a>
          <div className="sp-tools">
            <span className="sp-mlf"><LangFlag dark={dark} /></span>
            <svg className="sp-tsr" viewBox="0 0 24 24" onClick={() => setSOpen(true)} style={{ cursor: "pointer" }} role="button" aria-label="Search"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <button className="sp-theme" onClick={toggleDark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark} title={dark ? "Light mode" : "Dark mode"}>
              {dark ? (
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              ) : (
                <svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
              )}
            </button>
          </div>
        </div>
        <nav className={"sp-navw" + (league ? " lgnav" : "")}>
          <button className="sp-narr" style={{ visibility: nEdge.l ? "visible" : "hidden" }} onClick={() => slideNav(-1)} aria-label="Scroll teams left">
            <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <div className="sp-nav" ref={navRef} onScroll={syncNav} style={navW ? { flex: "0 1 auto", width: navW } : undefined}>
            {LG.navKeys.map((k) => (
              <a key={k} href={teamLink(k)} className={k === ME ? "on" : ""}>
                <Logo item={NT[k]} size={20} />
                {NT[k].n}
              </a>
            ))}
          </div>
          <button className="sp-narr" style={{ visibility: nEdge.r ? "visible" : "hidden" }} onClick={() => slideNav(1)} aria-label="Scroll teams right">
            <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </nav>
      </header>

      <main className="sp-wrap">
        <div className="nb-main">
          {/* telefonda: maç programı manşetin hemen altında */}
          <div className="nb-tmm nb-today"><TodayBox /></div>
          {false && hasTm && <div className="nb-tmm">
          <div className="sp-tmbox">
            <div className="sp-tmh">
              <div className="sp-tmt">
                <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 14.5h2V18" /></svg>
                {T(days[0] === "Today" && tmDay === 0 ? "Today\u2019s Matches" : "Upcoming Matches")}
              </div>
              <div className="sp-pills">
                {SCHED.slice(0, 3).map((day, d) => (day.length ? (
                  <button key={d} className={d === tmDay ? "on" : ""} onClick={() => setTmDay(d)}>
                    {T(days[d] || (d === 0 ? "Today" : "Tomorrow"))}
                  </button>
                ) : null))}
              </div>
            </div>
            {tmRows.length === 0 ? (
              <div className="nb-tmempty">No {LG.name} matches scheduled for this day.</div>
            ) : (
              <div className="sp-tmrow">
                <div className="sp-tmpad">
                  <button className="sp-tmarr" style={{ visibility: tmEdge.l ? "visible" : "hidden" }} onClick={() => slideTm(-1)} aria-label="Previous matches">
                    <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
                  </button>
                </div>
                <div className="sp-tmtrack" ref={(el) => { if (el && el.offsetParent !== null) tmRef.current = el; }} onScroll={syncTm}>
                  {tmRows.map((m, i) => (
                    <a key={tmDay + "-" + i} className="sp-tmcard" href={teamLink(m[1])}>
                      <div className="side"><Logo item={NT[m[1]]} size={34} /><span>{NT[m[1]].n}</span></div>
                      <div className="time"><span className="tv" title={m[3]}>{TV_ICON}<span>{m[3]}</span></span><b>{m[0]}</b></div>
                      <div className="side"><Logo item={NT[m[2]]} size={34} /><span>{NT[m[2]].n}</span></div>
                    </a>
                  ))}
                </div>
                <div className="sp-tmpad">
                  <button className="sp-tmarr" style={{ visibility: tmEdge.r ? "visible" : "hidden" }} onClick={() => slideTm(1)} aria-label="Next matches">
                    <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
          </div>}
          {/* manşet slider (790 x 430) */}
          <div
            className="nb-slider"
            style={noNews ? { display: "none" } : undefined}
            onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              const s = touchStart.current;
              touchStart.current = null;
              if (s === null) return;
              const dx = e.changedTouches[0].clientX - s;
              if (Math.abs(dx) > 45) setSlide((slide + (dx < 0 ? 1 : nS - 1)) % nS);
            }}
          >
            {real && RS.map((s, i) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener" className={"nb-sl" + (i === slide ? " on" : "")}>
                <img className="nb-rimg" src={s.img} alt="" loading={i ? "lazy" : "eager"} referrerPolicy="no-referrer" style={(s.img || "").match(/#fy=(\d+)/) ? { objectPosition: `center ${Math.max(0, Number((s.img || "").match(/#fy=(\d+)/)![1]) - 8)}%` } : undefined} />
                <div className="cap">
                  <div className="sp-tag">{TM.n}</div>
                  <h3>{s.title}</h3>
                  {s.desc && <p>{s.desc}</p>}
                </div>
              </a>
            ))}
            {!real && C.slides.map((s, i) => (
              <div key={i} className={"nb-sl" + (i === slide ? " on" : "")}>
                {pic(slImgs, i, C.sl, i)}
                <div className="cap">
                  <div className="sp-tag">{s.tag}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
            <button className="nb-arr l" onClick={() => setSlide((slide - 1 + nS) % nS)} aria-label="Previous slide">
              <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button className="nb-arr r" onClick={() => setSlide((slide + 1) % nS)} aria-label="Next slide">
              <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <div className="sp-fdots">
              {Array.from({ length: nS }).map((_, i) => (
                <button key={i} className={i === slide ? "on" : ""} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
              ))}
            </div>
          </div>

          {/* slider altı alan: normal haber satırları / 2 büyük kutu + DİKEY (shorts tarzı) kartlar – boşluk kalmaz */}
          <div className="nb-fill" ref={newsRef} style={fillMin ? { minHeight: fillMin } : undefined}>
            {/* masaüstü: maç programı manşetin altında, haberlerin üstünde */}
            <div className="nb-tmd nb-today"><TodayBox /></div>
            {false && hasTm && <div className="nb-tmd">
          <div className="sp-tmbox">
            <div className="sp-tmh">
              <div className="sp-tmt">
                <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 14.5h2V18" /></svg>
                {T(days[0] === "Today" && tmDay === 0 ? "Today\u2019s Matches" : "Upcoming Matches")}
              </div>
              <div className="sp-pills">
                {SCHED.slice(0, 3).map((day, d) => (day.length ? (
                  <button key={d} className={d === tmDay ? "on" : ""} onClick={() => setTmDay(d)}>
                    {T(days[d] || (d === 0 ? "Today" : "Tomorrow"))}
                  </button>
                ) : null))}
              </div>
            </div>
            {tmRows.length === 0 ? (
              <div className="nb-tmempty">No {LG.name} matches scheduled for this day.</div>
            ) : (
              <div className="sp-tmrow">
                <div className="sp-tmpad">
                  <button className="sp-tmarr" style={{ visibility: tmEdge.l ? "visible" : "hidden" }} onClick={() => slideTm(-1)} aria-label="Previous matches">
                    <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
                  </button>
                </div>
                <div className="sp-tmtrack" ref={(el) => { if (el && el.offsetParent !== null) tmRef.current = el; }} onScroll={syncTm}>
                  {tmRows.map((m, i) => (
                    <a key={tmDay + "-" + i} className="sp-tmcard" href={teamLink(m[1])}>
                      <div className="side"><Logo item={NT[m[1]]} size={34} /><span>{NT[m[1]].n}</span></div>
                      <div className="time"><span className="tv" title={m[3]}>{TV_ICON}<span>{m[3]}</span></span><b>{m[0]}</b></div>
                      <div className="side"><Logo item={NT[m[2]]} size={34} /><span>{NT[m[2]].n}</span></div>
                    </a>
                  ))}
                </div>
                <div className="sp-tmpad">
                  <button className="sp-tmarr" style={{ visibility: tmEdge.r ? "visible" : "hidden" }} onClick={() => slideTm(1)} aria-label="Next matches">
                    <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
            </div>}
            {newsFit.big && (
              <div className="nb-bigs" style={newsFit.bigH > 0 ? { flex: "none", height: newsFit.bigH } : newsFit.pH > 0 ? { flex: "none", height: 414 } : undefined}>
                {real && RG.slice(0, 2).map((n) => (
                  <a key={n.url} className="nb-bg" href={n.url} target="_blank" rel="noopener">
                    {n.img ? <img className="nb-rimg" src={n.img} alt="" loading="lazy" /> : null}
                    <div className="cap">
                      <small>{TM.n}</small>
                      <h3>{n.title}</h3>
                    </div>
                  </a>
                ))}
                {(real ? [] : C.news.slice(0, 2)).map((n, i) => (
                  <a key={i} className="nb-bg" href="#">
                    {pic(nwImgs, i, C.nw, i + 2)}
                    <div className="cap">
                      <small>{n[0]}</small>
                      <h3>{n[1]}</h3>
                    </div>
                  </a>
                ))}
              </div>
            )}
            {(() => {
              const off = newsFit.big ? 2 : 0;
              const sr = newsFit.big ? (newsFit.rowH > 0 ? 1 : newsFit.pH > 0 ? newsFit.rows - 2 : 1) : newsFit.rows;
              if (sr <= 0) return null;
              const st = newsFit.rowH > 0
                ? { flex: "none", height: newsFit.rowH, gridTemplateRows: "minmax(0, 1fr)" }
                : newsFit.h
                ? newsFit.big || newsFit.pH > 0
                  ? { flex: "none", height: sr * 200 + (sr - 1) * 14, gridTemplateRows: `repeat(${sr}, minmax(0, 1fr))` }
                  : { flex: 1, minHeight: 0, gridTemplateRows: `repeat(${sr}, minmax(0, 1fr))` }
                : undefined;
              return (
                <div className="nb-news" style={st as CSSProperties | undefined}>
                  {real && RG.slice(off, off + sr * newsFit.cols).map((n) => (
                    <a key={n.url} className="nb-nc" href={n.url} target="_blank" rel="noopener">
                      <div className="im">{n.img ? <img className="nb-rimg" src={n.img} alt="" loading="lazy" /> : <span className="nb-noimg">{TM.n}</span>}</div>
                      <div className="tx">
                        <small>{TM.n}</small>
                        <h4>{n.title}</h4>
                      </div>
                    </a>
                  ))}
                  {(real ? [] : C.news).slice(off, off + sr * newsFit.cols).map((n, i) => {
                    const k = i + off;
                    return (
                      <a key={k} className="nb-nc" href="#">
                        <div className="im">{pic(nwImgs, k, C.nw, k + 2)}</div>
                        <div className="tx">
                          <small>{n[0]}</small>
                          <h4>{n[1]}</h4>
                        </div>
                      </a>
                    );
                  })}
                </div>
              );
            })()}
            {real && xRows > 0 && (
              <div className="nb-news nb-xr">
                {[...RG.slice(6), ...RN.slice(1)].filter((n, i, a) => a.findIndex((x) => x.url === n.url) === i).slice(0, xRows * 3).map((n) => (
                  <a key={"x" + n.url} className="nb-nc" href={n.url} target="_blank" rel="noopener nofollow">
                    <div className="im">{n.img ? <img className="nb-rimg" src={n.img} alt="" loading="lazy" /> : <span className="nb-noimg">{TM.n}</span>}</div>
                    <div className="tx"><small>{TM.n}</small><h4>{n.title}</h4></div>
                  </a>
                ))}
              </div>
            )}
            {newsFit.pH > 0 && (
              <div className="nb-port" style={{ gridTemplateColumns: `repeat(${newsFit.pCols}, minmax(0, 1fr))` }}>
                {real && [...RG.slice(6), ...RN.slice(1)].filter((n, i, a) => n.img && a.findIndex((x) => x.url === n.url) === i).slice(xRows * 3, xRows * 3 + 2).map((n) => (
                  <a key={"p" + n.url} className="sp-sh" href={n.url} target="_blank" rel="noopener nofollow">
                    {n.img ? <img className="nb-rimg" src={n.img} alt="" loading="lazy" /> : <span className="nb-noimg">{TM.n}</span>}
                    <div className="cap"><small>{TM.n}</small><h4>{n.title}</h4></div>
                  </a>
                ))}
                {!real && C.port.slice(0, newsFit.pCols).map((n, i) => (
                  <a key={i} className="sp-sh" href="#">
                    {pic(ptImgs, i, C.pt, i + 7)}
                    <span className="dur">{n[2]}</span>
                    <span className="play"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" /></svg></span>
                    <div className="cap"><small>{n[0]}</small><h4>{n[1]}</h4></div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* sağ panel: seçilen butona göre açılır / kapanır */}
          <div className="nb-panel" ref={panelRef}>
            <div className="nbp-tabs" role="tablist">
              {TABS.map((t) => (
                <button key={t} role="tab" aria-selected={t === tab} className={t === tab ? "on" : ""} onClick={() => pickTab(t)}>
                  {T(t)}
                </button>
              ))}
            </div>
            {!LG.hasData && tab !== "TEAMS" && (
              <div className="nb-empty">
                {LG.name} {tab.toLowerCase()} will appear here once the {LG.name} data feed is connected. You can still browse every {LG.name} team from the menu above.
              </div>
            )}
            {LG.hasData && tab === "STANDINGS" && LG.table === "football" && (
              <>
                {euro && (
                  <div className="nb-seg">
                    <button className={view !== ("euro" as typeof view) ? "on" : ""} onClick={() => setView("all")}>{LG.allLabel}</button>
                    <button className={view === ("euro" as typeof view) ? "on" : ""} onClick={() => setView("euro" as typeof view)}>{euro.name}</button>
                  </div>
                )}
                {euro && view === ("euro" as typeof view) ? (
                  <div className="nb-scroll">
                    <div className="nb-tbl">
                      <div className="nb-tr h"><span /><span>{euro.name} · League Phase</span><span>MP</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>PTS</span></div>
                      {euro.rows.map((r) => (
                        <div key={r.id} style={r.name === TM.n || r.slug === slug ? ({ "--me": TM.c } as CSSProperties) : undefined} className={(r.name === TM.n || r.slug === slug ? "me " : "") + "nb-tr " + (r.pos <= 8 ? "z1" : r.pos <= 24 ? "z2" : "")}>
                          <span>{r.pos}</span>
                          <div className="tm"><img className="sp-logo" src={r.logo} alt="" width={26} height={26} style={{ width: 26, height: 26 }} /><a href={`/team/${r.slug}`}>{r.name}</a></div>
                          <span>{r.mp}</span><span>{r.w}</span><span>{r.d}</span><span>{r.l}</span>
                          <span className={r.gd > 0 ? "w" : r.gd < 0 ? "l" : ""}>{r.gd > 0 ? "+" : ""}{r.gd}</span>
                          <b>{r.pts}</b>
                        </div>
                      ))}
                    </div>
                    <div className="nb-lgd"><span><i style={{ background: "#0a8f3c" }} />Top 8 · Round of 16</span><span><i style={{ background: "#1d6bff" }} />9–24 · Knockout play-off</span></div>
                  </div>
                ) : (<>
                <div className="nb-scroll">
                  <div className="nb-tbl">
                    <div className="nb-tr h"><span /><span>{view === "all" ? LG.title : "Featured Clubs"}</span><span>MP</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>PTS</span></div>
                    {srows.map((r) => {
                      const Z = LG.zones || [0, 0, 99];
                      return (
                        <div key={r.k} style={r.k === ME ? ({ "--me": TM.c } as CSSProperties) : undefined} className={(r.k === ME ? "me " : "") + "nb-tr " + (r.pos <= Z[0] ? "z1" : r.pos <= Z[1] ? "z2" : r.pos > Z[2] ? "z3" : "z0") + (view === "all" && (r.pos === Z[0] || r.pos === Z[1] || r.pos === Z[2]) ? " cut" : "")}>
                          <span>{r.pos}</span>
                          <div className="tm"><Logo item={NT[r.k]} size={26} /><a href={teamLink(r.k)}>{SHORT_N[NT[r.k].n] || NT[r.k].n}</a></div>
                          <span>{r.mp}</span>
                          <span>{r.w}</span>
                          <span>{r.d}</span>
                          <span>{r.l}</span>
                          <span className={r.gd > 0 ? "w" : r.gd < 0 ? "l" : ""}>{r.gd > 0 ? "+" : ""}{r.gd}</span>
                          <b>{r.pts}</b>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="nb-lgd">
                  {(LG.legend || []).map((x) => (<span key={x[1]}><i style={{ background: x[0] }} />{x[1]}</span>))}
                </div>
                </>)}
              </>
            )}
            {LG.hasData && tab === "STANDINGS" && LG.table === "nba" && (() => {
              const nrows = (conf === "E" ? LG.east : LG.west) || [];
              const lead = nrows[0];
              return (
                <>
                  <div className="nb-seg">
                    <button className={conf === "E" ? "on" : ""} onClick={() => setConf("E")}>Eastern</button>
                    <button className={conf === "W" ? "on" : ""} onClick={() => setConf("W")}>Western</button>
                  </div>
                  <div className="nb-scroll">
                    <div className="nb-tbl bk">
                      <div className="nb-tr h"><span /><span>{conf === "E" ? "Eastern Conference" : "Western Conference"}</span><span>W-L</span><span>PCT</span><span>GB</span><span>Home</span><span>Away</span><span>L10</span><span>Strk</span></div>
                      {nrows.map((r, i) => (
                        <div key={r[0]} style={r[0] === ME ? ({ "--me": TM.c } as CSSProperties) : undefined} className={(r[0] === ME ? "me " : "") + "nb-tr" + (i === 9 ? " cut" : "")}>
                          <span>{i + 1}</span>
                          <div className="tm"><Logo item={NT[r[0]]} size={26} /><a href={teamLink(r[0])}>{SHORT_N[NT[r[0]].n] || NT[r[0]].n}</a></div>
                          <b>{r[1]}-{r[2]}</b>
                          <span>{LG.pct ? LG.pct(r[1], r[2]) : ""}</span>
                          <span>{LG.gb ? LG.gb(lead, r) : ""}</span>
                          <span>{r[3]}</span>
                          <span>{r[4]}</span>
                          <span>{r[5]}</span>
                          <span className={r[6][0] === "W" ? "w" : "l"}>{r[6]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              );
            })()}

            {tab === "STATS" && extra && XL.length > 0 ? (
              <>
                {myLeaders.length > 0 && statBlock(`${TM.n} Leaders`, myLeaders, false)}
                {XL.length > 0 && (
                  <>
                    <div className="nb-sub" style={{ marginTop: myLeaders.length ? 22 : 0 }}>Squad Stats</div>
                    <div className="nb-pt">
                      <table>
                        <thead><tr><th>Player</th>{extra.cols.map((c) => <th key={c.k} title={c.t}>{c.l}</th>)}</tr></thead>
                        <tbody>
                          {XL.map((r) => (
                            <tr key={r.id}>
                              <td><a href={`/player/${r.slug}`}>{r.name}</a>{r.pos && <small>{r.pos}</small>}</td>
                              {extra.cols.map((c) => <td key={c.k}>{r.v[c.k] || "–"}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            ) : tab === "STATS" && lgLeaders.length > 0 ? (
              <>
                {statBlock("Player Stats", lgLeaders, false)}
                {statBlock("Team Stats", LG.teamStats, true)}
              </>
            ) : LG.hasData && tab === "STATS" ? (
              <>
                {statBlock("Player Stats", LG.player, false)}
                {statBlock("Team Stats", LG.teamStats, true)}
              </>
            ) : null}

            {tab === "SCHEDULE" && extra && extra.fixtures.length > 0 && (
              <div className="nb-tg2">
                {extra.fixtures.map((g) => (
                  <div key={g.id} className="nb-fx">
                    <div className="dt"><b>{gDate(g.date)}</b><small>{gTime(g.date)}</small></div>
                    <a className="op" href={oppLink(g.opp)}>
                      <i>{g.home ? "vs" : "@"}</i>
                      {g.opp.logo ? <img src={g.opp.logo} alt="" /> : <span className="ph" />}
                      <b>{g.opp.name}</b>
                    </a>
                    <div className="mt">{g.comp && <span>{g.comp.replace(/^UEFA /, "")}</span>}{g.venue && <small>{g.venue}</small>}{g.tv && <small>{g.tv}</small>}</div>
                  </div>
                ))}
              </div>
            )}
            {tab === "SCHEDULE" && extra && extra.fixtures.length === 0 && extra.results.length > 0 && <div className="nb-empty">No upcoming {TM.n} games announced yet.</div>}
            {LG.hasData && tab === "SCHEDULE" && !(extra && (extra.fixtures.length > 0 || extra.results.length > 0)) && (
              <>
                {SCHED.map((day, di) => (
                  <div key={di} className="nb-sd">
                    <div className="nb-day">{T(days[di] || (di === 0 ? "Today" : di === 1 ? "Tomorrow" : "Upcoming"))}</div>
                    {day.length === 0 ? (
                      <div className="nb-empty">No games scheduled.</div>
                    ) : (
                      <div className="nb-stb">
                        <div className="nb-str h"><span>Matchup</span><span>Status</span><span>Location</span></div>
                        {day.map((g, i) => (
                          <div key={i} className="nb-str">
                            <a className="mu" href="#">
                              <Logo item={NT[g[1]]} size={24} /><b>{NT[g[1]].s}</b><i>{LG.sep}</i><Logo item={NT[g[2]]} size={24} /><b>{NT[g[2]].s}</b>
                            </a>
                            <div className="stt">{t12(g[0])}<small>{g[3]}</small></div>
                            <div className="loc">{arenaOf(g)[0]}<small>{arenaOf(g)[1]}</small></div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}

            {tab === "SCORES" && extra && extra.results.length > 0 && (
              <div className="nb-tg2">
                {extra.results.map((g) => (
                  <div key={g.id} className="nb-fx rs">
                    <div className="dt"><b>{gDate(g.date)}</b><small>{g.comp}</small></div>
                    <a className="op" href={oppLink(g.opp)}>
                      <i>{g.home ? "vs" : "@"}</i>
                      {g.opp.logo ? <img src={g.opp.logo} alt="" /> : <span className="ph" />}
                      <b>{g.opp.name}</b>
                    </a>
                    <div className="sc">
                      {g.state === "in" ? <span className="lv">LIVE</span> : g.res && <span className={"r " + g.res}>{g.res}</span>}
                      <b>{g.us ?? "-"} – {g.them ?? "-"}</b>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {LG.hasData && tab === "SCORES" && !(extra && extra.results.length > 0) && (
              <>
                <div className="nb-ds">
                  <button type="button" className="cal" aria-label="Choose date">
                    <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                    <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                  </button>
                  {scDays.map((d, i) => (
                    <button key={i} type="button" className={i === scDay ? "on" : ""} onClick={() => setScDay(i)}>{d.p}</button>
                  ))}
                </div>
                <div className="nb-dh">{scDays[scDay].h}</div>
                {scGames.length === 0 ? (
                  <div className="nb-empty">No {LG.name} matches on this day.</div>
                ) : (
                  <div className="nb-sc">
                    {scGames.map((g, i) => {
                      const fin = g.st === "final";
                      const od = LG.odds(g);
                      return (
                        <div key={scDay + "-" + i} className="nb-gc">
                          <div className="mn">
                            <div className="tl">
                              {(LG.away ? [g.a, g.h] : [g.h, g.a]).map((k, j) => {
                                const homeSide = LG.away ? j === 1 : j === 0;
                                const sc = homeSide ? g.hs : g.as;
                                const ot = homeSide ? g.as : g.hs;
                                const lose = fin && sc !== undefined && ot !== undefined && sc < ot;
                                return (
                                  <div key={k} className={"tr" + (lose ? " lose" : "")}>
                                    <a className="tm" href={teamLink(k)}>
                                      <Logo item={NT[k]} size={26} />
                                      <span className="n">{SHORT_N[NT[k].n] || NT[k].n}<sup>{LG.rec(k)}</sup></span>
                                    </a>
                                    <b>{sc !== undefined ? sc : ""}</b>
                                  </div>
                                );
                              })}
                            </div>
                            <a className={"st" + (g.st === "live" ? " live" : "")} href="#">
                              {fin ? (g.ot ? LG.fin[1] : LG.fin[0]) : g.st === "live" ? g.note : <>{t12(g.note)}{g.tv && <small>{g.tv}</small>}</>}
                            </a>
                          </div>
                          <div className="od"><span>{od[0]}</span><span>{od[1]}</span></div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {tab === "TEAMS" && (
              <>
                {LG.groups.map((g, gi) => (
                  <div key={g.t}>
                    <div className="nb-sub" style={gi === 0 ? { marginTop: 0 } : undefined}>{g.t}</div>
                    <div className="nb-tg">
                      {g.keys.map((k) => (<a key={k} href={teamLink(k)} className={k === ME ? "on" : ""}><Logo item={NT[k]} size={34} /><span>{SHORT_N[NT[k].n] || NT[k].n}</span></a>))}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* KADRO – mevkilere göre (ESPN) + piyasa değerleri */}
        {extra && extra.roster.length > 0 && (
          <>
            <div className="sp-divider" />
            <div className="sq-hd">
              <h2 className="sp-sec">{lang === "tr" ? `${TM.n} Kadrosu` : `${TM.n} Squad`}<span className="sq-n">{lang === "tr" ? `${extra.roster.length} oyuncu` : `${extra.roster.length} players`}</span></h2>
              {(extra.teamValue || extra.payroll) ? (
                <div className="sq-val">
                  <small>{extra.teamValue ? "Squad market value" : "Team payroll"}</small>
                  <b>{extra.teamValue ? money(extra.teamValue) : money(extra.payroll, "$")}</b>
                </div>
              ) : null}
            </div>
            {SQUAD_GROUPS(isNbaT).map(([title, test]) => {
              const ps = extra.roster.filter((p) => test(p.posAbbr || p.pos || ""));
              if (!ps.length) return null;
              return (
                <div key={title} className="sq-g">
                  <h4>{title}<span>{ps.length}</span></h4>
                  <div className="sp-squad">
                    {ps.map((p) => (
                      <a key={p.id} href={`/player/${p.slug}`} className="sp-pl">
                        <span className="ph">{p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span className="no">{p.jersey || p.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>}</span>
                        <span className="tx">
                          <b>{p.name}</b>
                          <small>{[p.jersey ? `#${p.jersey}` : "", p.pos || "", p.nat || ""].filter(Boolean).join(" · ")}</small>
                        </span>
                        {(p.value || p.salary) ? <em className="mv">{p.value ? money(p.value) : money(p.salary, "$")}{!p.value && <i>/yr</i>}</em> : !isNbaT ? <em className="mv">{money(500000)}</em> : null}
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* SHORTS – canlı, en fazla 50 (YouTube) */}
        <div className="sp-divider" />
        <ShortsRail items={liveShorts || []} title="Shorts" />

        {/* 5'Lİ WIDGETLAR (3 adet = 15 haber) */}
        <div className="sp-blks">
          {/* yalnızca gerçek haberler (örnek içerik yok): slider ve kutularda gösterilmeyenler 5'erli bloklar halinde */}
          {(() => {
            const left = RG.slice(8).filter((n) => n.img);
            const chunks: (typeof left)[] = [];
            for (let i = 0; i + 1 < left.length && chunks.length < 3; i += 5) chunks.push(left.slice(i, i + 5));
            return chunks.map((ch, bi) => {
              const [f, ...r] = ch;
              const big = (
                <a key="big" className="sp-bigt" href={f.url} target="_blank" rel="noopener">
                  <div className="im"><img src={f.img} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div>
                  <div className="tx"><small className="sp-lbl">{TM.n}</small><h3>{f.title}</h3></div>
                </a>
              );
              const grid = r.length ? (
                <div key="grid" className="sp-mg">
                  {r.map((n) => (
                    <a key={n.url} className="sp-mt" href={n.url} target="_blank" rel="noopener">
                      <div className="im"><img src={n.img} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div>
                      <small>{TM.n}</small>
                      <h4>{n.title}</h4>
                    </a>
                  ))}
                </div>
              ) : null;
              return (
                <section key={bi} className="sp-blk">
                  <div className="sp-bh"><h2>{bi === 0 ? T(`Latest ${TM.n} News`) : T("More News")}</h2></div>
                  <div className="sp-bg">{bi % 2 ? [grid, big] : [big, grid]}</div>
                </section>
              );
            });
          })()}
          {false && blocksFor(TEAM, TM, LG).map((sp, bi) => (
            <SportBlock key={sp.k} sp={sp} bi={bi} />
          ))}
        </div>
      </main>

      {/* FOOTER (sportsmainpage ile ayni) */}
      <footer className="sp-foot">
        <div className="sp-wrap">
          <div className="sp-ft">
            <div className="sp-fabout">
              <img className="sp-flogo" src={FOOT_LOGO} alt="The Vexia" />
              <p>Live scores, standings, breaking stories and shorts from the world of sport, all in one place and updated around the clock.</p>
              <div className="sp-soc">
                <a href="#" aria-label="X"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" /></svg></a>
                <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg></a>
                <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5l5 2.5-5 2.5z" /></svg></a>
                <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M15 4h-2.5A3.5 3.5 0 0 0 9 7.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V8a1 1 0 0 1 1-1H15z" /></svg></a>
              </div>
            </div>
            <div className="sp-fsp">
              <h5>Sports</h5>
              <ul className="sp-f2">{FOOT_SPORTS.map((x) => <li key={x}><a href={nameHref(x)}>{x}</a></li>)}</ul>
            </div>
            <div>
              <h5>Leagues</h5>
              <ul>{FOOT_LEAGUES.map((x) => <li key={x}><a href={FOOT_LEAGUE_HREF[x]}>{x}</a></li>)}</ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul>{FOOT_CO.map(([x, h]) => <li key={x}><a href={h}>{x}</a></li>)}</ul>
            </div>
          </div>
          <div className="sp-fbar"><span>© 2026 The Vexia Sports. All rights reserved.</span><span><a href="https://thevexia.com/privacy-policy">Privacy</a> · <a href="https://thevexia.com/terms-of-service">Terms</a> · <a href="https://thevexia.com/cookie-preferences">Cookies</a></span></div>
        </div>
      </footer>

      <SearchOverlay open={sOpen} onClose={() => setSOpen(false)} />
      <MenuPanel open={mOpen} onClose={() => setMOpen(false)} groups={defaultMenu([{ title: LG.name + " Teams", items: LG.navKeys.map((k) => ({ name: NT[k].n, href: teamLink(k), on: k === ME })) }])} />
      {/* CANLI SKOR BANDI – canlı Champions League maçı yoksa hiç görünmez */}
      {live && (
        <div className="sp-live">
          <div className="lb">LIVE · {LG.liveName}</div>
          <div className="sp-mq">
            <div className={"sp-track" + (LIVE.length <= 4 ? " st" : "")}>
              {(LIVE.length <= 4 ? LIVE : [...LIVE, ...LIVE]).map((m, i) => (
                <div key={i} className="sp-lm">
                  <Logo item={NT[m.h]} size={22} />{NT[m.h].n}
                  <b>{m.s}</b>
                  {NT[m.a].n}<Logo item={NT[m.a]} size={22} />
                  <s>{m.m}</s>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
