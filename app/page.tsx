"use client";
/* eslint-disable @next/next/no-img-element, @typescript-eslint/no-unused-vars */
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

const CSS = String.raw`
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
.sp-fs{position:absolute;inset:0;opacity:0;transition:opacity .6s}
.sp-fs.on{opacity:1}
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
.sp-ft{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr 1.5fr;gap:40px;padding-bottom:44px}
.sp-flogo{height:76px;width:auto;max-width:none;display:block}
.sp-fabout p{margin:16px 0 20px;line-height:1.7;max-width:300px}
.sp-soc{display:flex;gap:10px}
.sp-soc a{width:36px;height:36px;border-radius:50%;border:1px solid #ffffff26;display:grid;place-items:center;transition:.2s}
.sp .sp-soc a:hover{background:#e5182a;border-color:#e5182a}
.sp-soc svg{width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sp-foot h5{display:flex;align-items:center;gap:9px;color:#fff;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}
.sp-foot h5::before{content:"";width:8px;height:12px;background:var(--red);transform:skewX(-20deg);display:block}
.sp-foot ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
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
  .sp .sp-fabout,.sp .sp-fnl{grid-column:1/-1}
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
const SITE_LOGO = "data:image/png;base64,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";

const FOOT_LOGO = "data:image/png;base64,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";

const fb = (id: number | string) => `https://crests.football-data.org/${id}.png`;
const nba = (id: number) => `https://cdn.nba.com/logos/nba/${id}/primary/L/logo.svg`;

type Team = { n: string; s: string; c: string; u?: string; w?: string; flag?: string };

const T: Record<string, Team> = {
  // Premier League
  arsenal: { n: "Arsenal", s: "ARS", c: "#e5182a", u: fb(57), w: "Arsenal_F.C." },
  mancity: { n: "Man City", s: "MCI", c: "#6cabdd", u: fb(65), w: "Manchester_City_F.C." },
  liverpool: { n: "Liverpool", s: "LIV", c: "#c8102e", u: fb(64), w: "Liverpool_F.C." },
  villa: { n: "Aston Villa", s: "AVL", c: "#7a003c", u: fb(58), w: "Aston_Villa_F.C." },
  spurs: { n: "Tottenham", s: "TOT", c: "#132257", u: fb(73), w: "Tottenham_Hotspur_F.C." },
  // LaLiga
  realmadrid: { n: "Real Madrid", s: "RMA", c: "#555a66", u: fb(86), w: "Real_Madrid_CF" },
  barcelona: { n: "Barcelona", s: "BAR", c: "#a50044", u: fb(81), w: "FC_Barcelona" },
  girona: { n: "Girona", s: "GIR", c: "#d11a2a", u: fb(298), w: "Girona_FC" },
  atletico: { n: "Atlético Madrid", s: "ATM", c: "#c8102e", u: fb(78), w: "Atlético_Madrid" },
  athletic: { n: "Athletic Club", s: "ATH", c: "#c8102e", u: fb(77), w: "Athletic_Bilbao" },
  // Serie A
  inter: { n: "Inter", s: "INT", c: "#0a2a6b", u: fb(108), w: "Inter_Milan" },
  milan: { n: "Milan", s: "MIL", c: "#c8102e", u: fb(98), w: "AC_Milan" },
  juventus: { n: "Juventus", s: "JUV", c: "#222222", u: fb(109), w: "Juventus_FC" },
  napoli: { n: "Napoli", s: "NAP", c: "#1c7ed6", u: fb(113), w: "S.S.C._Napoli" },
  atalanta: { n: "Atalanta", s: "ATA", c: "#1c5fa8", u: fb(102), w: "Atalanta_B.C." },
  // Bundesliga
  leverkusen: { n: "Leverkusen", s: "B04", c: "#e32219", u: fb(3), w: "Bayer_04_Leverkusen" },
  bayern: { n: "Bayern", s: "FCB", c: "#dc052d", u: fb(5), w: "FC_Bayern_Munich" },
  stuttgart: { n: "Stuttgart", s: "VFB", c: "#c8102e", u: fb(10), w: "VfB_Stuttgart" },
  dortmund: { n: "Dortmund", s: "BVB", c: "#b59f00", u: fb(4), w: "Borussia_Dortmund" },
  leipzig: { n: "Leipzig", s: "RBL", c: "#cc1e4a", u: fb(721), w: "RB_Leipzig" },
  // Ligue 1
  psg: { n: "PSG", s: "PSG", c: "#004170", u: fb(524), w: "Paris_Saint-Germain_F.C." },
  monaco: { n: "Monaco", s: "ASM", c: "#e32219", u: fb(548), w: "AS_Monaco_FC" },
  marseille: { n: "Marseille", s: "OM", c: "#2faee0", u: fb(516), w: "Olympique_de_Marseille" },
  lille: { n: "Lille", s: "LOSC", c: "#c8102e", u: fb(521), w: "Lille_OSC" },
  lyon: { n: "Lyon", s: "OL", c: "#1c3f94", u: fb(523), w: "Olympique_Lyonnais" },
  // Super Lig (put PNGs in /public/logos/)
  galatasaray: { n: "Galatasaray", s: "GS", c: "#e5182a", w: "Galatasaray_S.K._(football)" },
  fenerbahce: { n: "Fenerbahçe", s: "FB", c: "#0a2a6b", w: "Fenerbahçe_S.K._(football)" },
  besiktas: { n: "Beşiktaş", s: "BJK", c: "#222222", w: "Beşiktaş_J.K." },
  trabzonspor: { n: "Trabzonspor", s: "TS", c: "#7a003c", w: "Trabzonspor" },
  basaksehir: { n: "Başakşehir", s: "İBFK", c: "#f26b21", w: "İstanbul_Başakşehir_F.K." },
  // NBA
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
  // EuroLeague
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
  // More Premier League / LaLiga / Serie A / Bundesliga
  chelsea: { n: "Chelsea", s: "CHE", c: "#034694", u: fb(61), w: "Chelsea_F.C." },
  manutd: { n: "Man United", s: "MUN", c: "#da291c", u: fb(66), w: "Manchester_United_F.C." },
  newcastle: { n: "Newcastle", s: "NEW", c: "#222222", u: fb(67), w: "Newcastle_United_F.C." },
  sevilla: { n: "Sevilla", s: "SEV", c: "#c8102e", u: fb(559), w: "Sevilla_FC" },
  villarreal: { n: "Villarreal", s: "VIL", c: "#f2c600", u: fb(94), w: "Villarreal_CF" },
  roma: { n: "Roma", s: "ROM", c: "#8e1f2f", u: fb(100), w: "AS_Roma" },
  lazio: { n: "Lazio", s: "LAZ", c: "#87c4ec", u: fb(110), w: "S.S._Lazio" },
  frankfurt: { n: "Frankfurt", s: "SGE", c: "#222222", u: fb(19), w: "Eintracht_Frankfurt" },
  // NFL (logos are pulled from Wikipedia automatically)
  chiefs: { n: "Chiefs", s: "KC", c: "#e31837", w: "Kansas_City_Chiefs" },
  bills: { n: "Bills", s: "BUF", c: "#00338d", w: "Buffalo_Bills" },
  eagles: { n: "Eagles", s: "PHI", c: "#004c54", w: "Philadelphia_Eagles" },
  cowboys: { n: "Cowboys", s: "DAL", c: "#003594", w: "Dallas_Cowboys" },
  ravens: { n: "Ravens", s: "BAL", c: "#241773", w: "Baltimore_Ravens" },
  niners: { n: "49ers", s: "SF", c: "#aa0000", w: "San_Francisco_49ers" },
  packers: { n: "Packers", s: "GB", c: "#203731", w: "Green_Bay_Packers" },
  lions: { n: "Lions", s: "DET", c: "#0076b6", w: "Detroit_Lions" },
  // MLB
  dodgers: { n: "Dodgers", s: "LAD", c: "#005a9c", w: "Los_Angeles_Dodgers" },
  yankees: { n: "Yankees", s: "NYY", c: "#0c2340", w: "New_York_Yankees" },
  braves: { n: "Braves", s: "ATL", c: "#ce1141", w: "Atlanta_Braves" },
  astros: { n: "Astros", s: "HOU", c: "#eb6e1f", w: "Houston_Astros" },
  mets: { n: "Mets", s: "NYM", c: "#002d72", w: "New_York_Mets" },
  redsox: { n: "Red Sox", s: "BOS", c: "#bd3039", w: "Boston_Red_Sox" },
  // NHL
  rangers: { n: "Rangers", s: "NYR", c: "#0038a8", w: "New_York_Rangers" },
  bruins: { n: "Bruins", s: "BOS", c: "#fcb514", w: "Boston_Bruins" },
  oilers: { n: "Oilers", s: "EDM", c: "#041e42", w: "Edmonton_Oilers" },
  panthers: { n: "Panthers", s: "FLA", c: "#c8102e", w: "Florida_Panthers" },
  avalanche: { n: "Avalanche", s: "COL", c: "#6f263d", w: "Colorado_Avalanche" },
  leafs: { n: "Maple Leafs", s: "TOR", c: "#00205b", w: "Toronto_Maple_Leafs" },
  // WNBA
  liberty: { n: "Liberty", s: "NYL", c: "#6ecebb", w: "New_York_Liberty" },
  aces: { n: "Aces", s: "LVA", c: "#a7a8aa", w: "Las_Vegas_Aces" },
  lynx: { n: "Lynx", s: "MIN", c: "#266092", w: "Minnesota_Lynx" },
  fever: { n: "Fever", s: "IND", c: "#e03a3e", w: "Indiana_Fever" },
  storm: { n: "Storm", s: "SEA", c: "#2c5235", w: "Seattle_Storm" },
  sky: { n: "Sky", s: "CHI", c: "#5b9bd5", w: "Chicago_Sky" },
  // MLS
  intermiami: { n: "Inter Miami", s: "MIA", c: "#f7b5cd", w: "Inter_Miami_CF" },
  lafc: { n: "LAFC", s: "LAF", c: "#111111", w: "Los_Angeles_FC" },
  seattle: { n: "Seattle Sounders", s: "SEA", c: "#5d9732", w: "Seattle_Sounders_FC" },
  galaxy: { n: "LA Galaxy", s: "LAG", c: "#00245d", w: "LA_Galaxy" },
  atlutd: { n: "Atlanta United", s: "ATL", c: "#80000a", w: "Atlanta_United_FC" },
  // F1 / MotoGP / tennis flags
  verstappen: { n: "M. Verstappen", s: "MV", c: "#222", flag: "🇳🇱" },
  norris: { n: "L. Norris", s: "LN", c: "#222", flag: "🇬🇧" },
  piastri: { n: "O. Piastri", s: "OP", c: "#222", flag: "🇦🇺" },
  leclerc: { n: "C. Leclerc", s: "CL", c: "#222", flag: "🇲🇨" },
  hamilton: { n: "L. Hamilton", s: "LH", c: "#222", flag: "🇬🇧" },
  marquez: { n: "M. Márquez", s: "MM", c: "#222", flag: "🇪🇸" },
  bagnaia: { n: "F. Bagnaia", s: "FB", c: "#222", flag: "🇮🇹" },
  martin: { n: "J. Martín", s: "JM", c: "#222", flag: "🇪🇸" },
  acosta: { n: "P. Acosta", s: "PA", c: "#222", flag: "🇪🇸" },
  bastianini: { n: "E. Bastianini", s: "EB", c: "#222", flag: "🇮🇹" },
  pegula: { n: "J. Pegula", s: "JP", c: "#3c3b6e", flag: "🇺🇸" },
  // Tennis (flags instead of logos)
  alcaraz: { n: "C. Alcaraz", s: "CA", c: "#c60b1e", flag: "🇪🇸" },
  sinner: { n: "J. Sinner", s: "JS", c: "#008c45", flag: "🇮🇹" },
  djokovic: { n: "N. Djokovic", s: "ND", c: "#0c4076", flag: "🇷🇸" },
  medvedev: { n: "D. Medvedev", s: "DM", c: "#555", flag: "🇷🇺" },
  swiatek: { n: "I. Świątek", s: "IS", c: "#dc143c", flag: "🇵🇱" },
  sabalenka: { n: "A. Sabalenka", s: "AS", c: "#555", flag: "🇧🇾" },
  gauff: { n: "C. Gauff", s: "CG", c: "#3c3b6e", flag: "🇺🇸" },
  rybakina: { n: "E. Rybakina", s: "ER", c: "#00afca", flag: "🇰🇿" },
  zverev: { n: "A. Zverev", s: "AZ", c: "#222", flag: "🇩🇪" },
  fritz: { n: "T. Fritz", s: "TF", c: "#3c3b6e", flag: "🇺🇸" },
  ruud: { n: "C. Ruud", s: "CR", c: "#ba0c2f", flag: "🇳🇴" },
  tsitsipas: { n: "S. Tsitsipas", s: "ST", c: "#0d5eaf", flag: "🇬🇷" },
};

type League = { n: string; s: string; c: string; u?: string; w?: string; flag?: string };
const L: Record<string, League> = {
  pl: { n: "Premier League", s: "PL", c: "#3d195b", u: fb("PL"), w: "Premier_League" },
  la: { n: "LaLiga", s: "LL", c: "#e5182a", u: fb("PD"), w: "La_Liga" },
  sa: { n: "Serie A", s: "SA", c: "#0a6cff", u: fb("SA"), w: "Serie_A" },
  bl: { n: "Bundesliga", s: "BL", c: "#d20515", u: fb("BL1"), w: "Bundesliga" },
  l1: { n: "Ligue 1", s: "L1", c: "#0b1d4d", u: fb("FL1"), w: "Ligue_1" },
  ucl: { n: "Champions League", s: "UCL", c: "#0a2a6b", u: fb("CL"), w: "UEFA_Champions_League" },
  sl: { n: "Super Lig", s: "SL", c: "#e5182a", w: "Süper_Lig" },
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

/* =========================================================
   DATA (sample data – replace with your API)
   ========================================================= */
/* >>> ONUR: Manşetin sağındaki logo otomatik olarak ligin logosu gelir. İstersen logo: "ONUR" yazan yere kendi logo adresini yaz, o zaman o görünür. <<< */
const SLIDES = [
  { logo: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/laligaaaa.png", league: "LaLiga", lg: "la", title: ["Real Madrid Extend", "Their Lead at the Top"], desc: "Real Madrid kept their grip on the LaLiga title race with another convincing win in the latest round.", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_10.png" },
  { logo: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/laligaaaa.png", league: "Laliga", lg: "f1", title: ["Lamin Yamal ", "Barcelona a breather"], desc: "A late strategy call decided the race in the final laps.", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/yamal" },
  { logo: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/NBA-Logo_2.png", league: "NBA", lg: "nba", title: ["Playoff Race Heats", "Up in the East"], desc: "The final stretch of the season brings several must-win games.", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_6.png" },
  { logo: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/tennnn.png", league: "Tennis", lg: "atp", title: ["Federer", "Into the Final"], desc: "The young star delivered a commanding performance in straight sets.", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/ALCARAZ.png" },
  { logo: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/png-transparent-premier-league-logo-thumbnail_1", league: "Premier Leauge", lg: "sl", title: ["Derby Day:", "Everything You Need to Know"], desc: "Injuries, suspensions, probable line-ups and the key battles to watch.", kind: "arena" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_5.png" },
];

const LEAGUE_ROW = ["pl", "la", "sa", "bl", "l1", "ucl", "nba", "el", "f1", "atp", "wta", "motogp"];

/* ---------- TOP MENU ----------
   [logo anahtarı, menüde görünen isim] — hepsi tek satırda, ok ile kaydırılır */
const MENU: [string, string][] = [
  ["pl", "Premier League"],
  ["la", "LaLiga"],
  ["sa", "Serie A"],
  ["bl", "Bundesliga"],
  ["l1", "Ligue 1"],
  ["ucl", "Champions League"],
  ["nba", "NBA"],
];
/* Menünün devamı (kaydırınca görünen diğer branş ve ligler) */
const MORE_MENU = ["esports", "mlb", "nhl", "cricket", "volleyball", "wnba", "ufc", "rugby", "pga", "boxing", "athletics", "badminton", "tabletennis", "nascar", "mls", "swimming", "motogp"];
const NAV_ITEMS: [string, string][] = [...MENU, ...MORE_MENU.map((k): [string, string] => [k, L[k].n])];

/* Footer linkleri */
const FOOT_SPORTS = ["Football", "Basketball", "Tennis", "Formula 1", "American Football", "Baseball", "Boxing & UFC", "E-Sports"];
const FOOT_LEAGUES = ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1", "Champions League", "NBA", "EuroLeague"];
const FOOT_CO = ["About Us", "Contact", "Careers", "Advertise", "Privacy Policy", "Terms of Use"];

const FEATURED = [
  { tag: "LaLiga", title: "Madrid's Momentum Continues With Another Vital Win at the Top", desc: "Real Madrid remain on top of LaLiga as they secure another vital win in the race for the title.", time: "12 min ago", c: "24 comments", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/Screenshot_4", seed: 0 },
  { tag: "Premier League", title: "The Title Race Is Tightening: Just One Game Separates the Top Three", desc: "The gap between the top three is down to a single game.", time: "1 hour ago", c: "18 comments", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/636c05cf-guttjvwpc57ctkiezwc0n", seed: 1 },
  { tag: "NBA", title: "Player of the Night Revealed After a Record Barrage of Threes", desc: "A barrage of threes powered the win and the highlight of the night.", time: "2 hours ago", c: "31 comments", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images", seed: 0 },
  { tag: "Formula 1", title: "Qualifying Springs a Surprise as Pole Changes Hands at the Death", desc: "Pole position changed hands in the final seconds.", time: "3 hours ago", c: "9 comments", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/DPPI_00125027_1287", seed: 0 },
  { tag: "Tennis", title: "A Blockbuster Final Awaits as Two Bright Young Stars Collide", desc: "Two of the sport's brightest talents meet on the big stage.", time: "4 hours ago", c: "12 comments", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_1", seed: 0 },
];

const NEWS = [
  { tag: "NBA", title: "Playoff Race Heats Up in the East as Must-Win Games Pile Up", time: "3 hours ago", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/DPPI_00125027_1287", seed: 1 },
  { tag: "F1", title: "Verstappen Wins in Spain After a Bold Late Strategy Call", time: "5 hours ago", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/Screenshot_4", seed: 1 },
  { tag: "Tennis", title: "Alcaraz Reaches the Final With a Commanding Straight-Sets Win", time: "7 hours ago", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_1", seed: 1 },
  { tag: "Basketball", title: "Anadolu Efes Clinch a Crucial Win in a Packed Home Arena", time: "9 hours ago", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images", seed: 2 },
];

type Stand = { key: string; label: string; cols: string[]; w: number[]; bold: number; rows: (string | number)[][] };
const FB_COLS = ["P", "W", "D", "L", "GD", "Pts"];
const FB_W = [22, 22, 22, 22, 34, 32];
const STANDINGS: Record<string, Stand> = {
  "Premier League": { key: "pl", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["arsenal", 10, 8, 1, 1, "+14", 25], ["mancity", 10, 7, 2, 1, "+16", 23], ["liverpool", 10, 7, 1, 2, "+11", 22], ["villa", 10, 6, 2, 2, "+7", 20], ["spurs", 10, 5, 3, 2, "+6", 18]] },
  LaLiga: { key: "la", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["realmadrid", 10, 8, 2, 0, "+17", 26], ["barcelona", 10, 8, 1, 1, "+15", 25], ["girona", 10, 6, 2, 2, "+8", 20], ["atletico", 10, 6, 1, 3, "+7", 19], ["athletic", 10, 5, 3, 2, "+5", 18]] },
  "Serie A": { key: "sa", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["inter", 10, 8, 1, 1, "+16", 25], ["napoli", 10, 7, 2, 1, "+9", 23], ["milan", 10, 6, 3, 1, "+8", 21], ["juventus", 10, 6, 2, 2, "+7", 20], ["atalanta", 10, 5, 3, 2, "+6", 18]] },
  Bundesliga: { key: "bl", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["bayern", 9, 8, 1, 0, "+22", 25], ["leverkusen", 9, 7, 1, 1, "+14", 22], ["stuttgart", 9, 6, 1, 2, "+9", 19], ["dortmund", 9, 5, 3, 1, "+8", 18], ["leipzig", 9, 5, 2, 2, "+7", 17]] },
  "Ligue 1": { key: "l1", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["psg", 10, 8, 1, 1, "+18", 25], ["marseille", 10, 6, 2, 2, "+7", 20], ["monaco", 10, 6, 1, 3, "+6", 19], ["lille", 10, 5, 3, 2, "+4", 18], ["lyon", 10, 5, 2, 3, "+3", 17]] },
  "Champions League": { key: "ucl", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["liverpool", 4, 4, 0, 0, "+9", 12], ["barcelona", 4, 3, 1, 0, "+7", 10], ["inter", 4, 3, 0, 1, "+5", 9], ["arsenal", 4, 3, 0, 1, "+4", 9], ["bayern", 4, 2, 1, 1, "+4", 7]] },
  "Super Lig": { key: "sl", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["galatasaray", 10, 8, 1, 1, "+15", 25], ["fenerbahce", 10, 7, 2, 1, "+13", 23], ["trabzonspor", 10, 5, 3, 2, "+5", 18], ["besiktas", 10, 5, 2, 3, "+4", 17], ["basaksehir", 10, 4, 4, 2, "+3", 16]] },
  NBA: { key: "nba", label: "Team", cols: ["W", "L", "PCT", "GB"], w: [26, 26, 42, 34], bold: 2, rows: [["celtics", 9, 1, ".900", "-"], ["thunder", 8, 2, ".800", "1.0"], ["cavs", 8, 3, ".727", "1.5"], ["nuggets", 7, 3, ".700", "2.0"], ["knicks", 7, 4, ".636", "2.5"]] },
  WNBA: { key: "wnba", label: "Team", cols: ["W", "L", "PCT", "GB"], w: [26, 26, 42, 34], bold: 2, rows: [["liberty", 32, 8, ".800", "-"], ["lynx", 30, 10, ".750", "2.0"], ["aces", 27, 13, ".675", "5.0"], ["fever", 24, 16, ".600", "8.0"], ["storm", 22, 18, ".550", "10.0"]] },
  EuroLeague: { key: "el", label: "Team", cols: ["P", "W", "L", "+/-"], w: [24, 24, 24, 42], bold: 1, rows: [["efes", 10, 8, 2, "+78"], ["fenerbasket", 10, 7, 3, "+55"], ["olympiacos", 10, 7, 3, "+41"], ["rmbasket", 10, 6, 4, "+37"], ["barcabasket", 10, 6, 4, "+22"]] },
  NFL: { key: "nfl", label: "Team", cols: ["W", "L", "T", "PCT"], w: [24, 24, 24, 44], bold: 3, rows: [["chiefs", 8, 1, 0, ".889"], ["bills", 7, 2, 0, ".778"], ["ravens", 7, 2, 0, ".778"], ["eagles", 6, 3, 0, ".667"], ["niners", 6, 3, 0, ".667"]] },
  MLB: { key: "mlb", label: "Team", cols: ["W", "L", "PCT", "GB"], w: [28, 28, 44, 34], bold: 2, rows: [["dodgers", 102, 60, ".630", "-"], ["yankees", 98, 64, ".605", "4.0"], ["braves", 94, 68, ".580", "8.0"], ["astros", 90, 72, ".556", "12.0"], ["mets", 87, 75, ".537", "15.0"]] },
  NHL: { key: "nhl", label: "Team", cols: ["P", "W", "L", "OTL", "Pts"], w: [24, 24, 24, 30, 32], bold: 4, rows: [["rangers", 20, 14, 4, 2, 30], ["bruins", 20, 13, 5, 2, 28], ["oilers", 19, 12, 5, 2, 26], ["panthers", 20, 12, 7, 1, 25], ["avalanche", 19, 11, 6, 2, 24]] },
  MLS: { key: "mls", label: "Club", cols: FB_COLS, w: FB_W, bold: 5, rows: [["intermiami", 34, 22, 7, 5, "+33", 73], ["lafc", 34, 20, 8, 6, "+24", 68], ["seattle", 34, 18, 9, 7, "+14", 63], ["galaxy", 34, 17, 8, 9, "+9", 59], ["atlutd", 34, 16, 9, 9, "+8", 57]] },
  "Formula 1": { key: "f1", label: "Driver", cols: ["Team", "W", "Pts"], w: [44, 24, 38], bold: 2, rows: [["norris", "MCL", 6, 392], ["verstappen", "RBR", 5, 371], ["piastri", "MCL", 3, 340], ["leclerc", "FER", 2, 298], ["hamilton", "FER", 1, 255]] },
  MotoGP: { key: "motogp", label: "Rider", cols: ["Team", "W", "Pts"], w: [44, 24, 38], bold: 2, rows: [["marquez", "DUC", 10, 520], ["bagnaia", "DUC", 4, 410], ["martin", "APR", 3, 355], ["acosta", "KTM", 2, 320], ["bastianini", "KTM", 1, 290]] },
  "ATP Rankings": { key: "atp", label: "Player", cols: ["Pts"], w: [56], bold: 0, rows: [["alcaraz", 11340], ["sinner", 10980], ["djokovic", 8760], ["zverev", 7155], ["medvedev", 6020]] },
  "WTA Rankings": { key: "wta", label: "Player", cols: ["Pts"], w: [56], bold: 0, rows: [["swiatek", 9820], ["sabalenka", 9540], ["gauff", 7210], ["rybakina", 6180], ["pegula", 5890]] },
};
const TAB_LEAGUES = ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1", "Champions League", "Super Lig", "NBA", "WNBA", "EuroLeague", "NFL", "MLB", "NHL", "MLS", "Formula 1", "MotoGP", "ATP Rankings", "WTA Rankings"];

const SHORTS = [
  { cat: "LEGENDS", title: "Legends' Unforgettable Moments That Changed Their Sports Forever", desc: "Relive the moments that made history.", dur: "0:45", kind: "arena" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_2", seed: 0 },
  { cat: "FOOTBALL", title: "Top 5 Goals of the Week From Rockets to Long-Range Screamers", desc: "Rockets into the top corner and long-range screamers.", dur: "0:32", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_5", seed: 1 },
  { cat: "BASKETBALL", title: "Dunk Night: The Best Rim-Rattling Plays You Can't Miss", desc: "Rim-rattling slams that brought the house down.", dur: "0:28", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_4", seed: 0 },
  { cat: "FORMULA 1", title: "Daring Overtakes on Track Including a Stunning Last-Lap Move", desc: "Watch the stunning last-lap move.", dur: "0:51", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/2024-08-25_Motorsport__Formel_1__Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3973_by_Stepro__medium_crop", seed: 1 },
  // >>> ONUR: aşağıdaki 4 kart örnek. Görsel ekle ya da sil. <<<
  { cat: "TENNIS", title: "Epic Rallies From the Final: The Longest Points of the Tournament", desc: "The longest points of the tournament.", dur: "0:39", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/2024-08-25_Motorsport__Formel_1__Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3973_by_Stepro__medium_crop", seed: 0 },
  { cat: "FOOTBALL", title: "Best Saves of the Month From Goalkeepers Who Stole the Show", desc: "Goalkeepers who stole the show.", dur: "0:36", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_4", seed: 2 },
  { cat: "NBA", title: "Buzzer Beaters You Missed: Last-Second Shots That Won the Game", desc: "Last-second shots that won the game.", dur: "0:30", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_5", seed: 2 },
  { cat: "MOTOGP", title: "Wheel to Wheel at 300 km/h in the Closest Finish of the Season", desc: "The closest finish of the season.", dur: "0:44", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/images_2", seed: 1 },
];

const WORLD = [
  { tag: "NBA", title: "LeBron James Delivers a Historic Performance", time: "4 hours ago", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/bold.jpg", seed: 2 },
  { tag: "Tennis", title: "Świątek Storms Into the Semi-Finals", time: "5 hours ago", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/images_7", seed: 0 },
  { tag: "Formula 1", title: "Hamilton Opens Up in an Emotional Interview", time: "7 hours ago", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/6900de479844e7d2d0f35e40.webp", seed: 0 },
  { tag: "Football", title: "Young Star Shines in the Big Derby", time: "8 hours ago", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/images_8.jpg", seed: 2 },
  // >>> ONUR: aşağıdaki 4 yeni kart için de görsel adresi yaz ya da başlıkları değiştir. <<<
  { tag: "Football", title: "Transfer Window: The Deals Everyone Is Talking About", time: "9 hours ago", kind: "football" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/osimhen.jpg", seed: 1 },
  { tag: "NBA", title: "Rookie of the Year Race Gets Tighter", time: "10 hours ago", kind: "basketball" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/images_9", seed: 1 },
  { tag: "Tennis", title: "Rising Star Stuns the World Number One", time: "11 hours ago", kind: "tennis" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_7.png", seed: 1 },
  { tag: "MotoGP", title: "Championship Fight Goes Down to the Wire", time: "12 hours ago", kind: "f1" as Kind, src: "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_8.png", seed: 1 },
];

/* ---------- TODAY'S MATCHES ----------
   [saat, ev sahibi (T anahtarı), deplasman (T anahtarı), yayın kanalı]
   TM_VISIBLE: kutuda görünen butonlar · TM_MORE: "More" menüsündekiler */
const TM_VISIBLE = ["ucl", "pl", "la", "sa", "bl", "l1", "sl", "nba", "el", "nfl"];
const TM_MORE = ["wnba", "mls", "mlb", "nhl", "atp", "wta"];
const tmLabel = (k: string) => (k === "ucl" ? "UEFA Champions League" : L[k].n);
const TM: Record<string, [string, string, string, string][]> = {
  ucl: [["21:00", "realmadrid", "juventus", "TOD TV"], ["21:00", "liverpool", "galatasaray", "Paramount+"], ["21:00", "bayern", "arsenal", "Sky Sports"], ["22:00", "barcelona", "inter", "beIN Sports"], ["22:00", "psg", "mancity", "Canal+"], ["22:00", "atletico", "dortmund", "DAZN"]],
  pl: [["17:30", "mancity", "arsenal", "Sky Sports"], ["20:00", "liverpool", "chelsea", "TNT Sports"], ["20:00", "manutd", "villa", "Sky Sports"], ["22:30", "spurs", "newcastle", "beIN Sports"]],
  la: [["19:00", "barcelona", "atletico", "ESPN"], ["21:00", "realmadrid", "girona", "Movistar+"], ["21:00", "athletic", "sevilla", "DAZN"], ["22:30", "villarreal", "atletico", "ESPN"]],
  sa: [["18:00", "napoli", "juventus", "DAZN"], ["20:45", "inter", "milan", "Sky Sport"], ["20:45", "atalanta", "roma", "DAZN"], ["22:45", "lazio", "milan", "Sky Sport"]],
  bl: [["18:30", "bayern", "dortmund", "Sky Bundesliga"], ["18:30", "leverkusen", "leipzig", "DAZN"], ["20:30", "stuttgart", "frankfurt", "Sky Bundesliga"], ["20:30", "dortmund", "leverkusen", "DAZN"]],
  l1: [["20:00", "psg", "monaco", "Canal+"], ["21:00", "marseille", "lyon", "beIN Sports"], ["21:00", "lille", "monaco", "Ligue 1+"], ["22:00", "lyon", "psg", "Canal+"]],
  sl: [["17:00", "basaksehir", "galatasaray", "beIN Sports"], ["19:00", "besiktas", "trabzonspor", "beIN Sports"], ["20:00", "galatasaray", "fenerbahce", "beIN Sports"], ["20:00", "fenerbahce", "besiktas", "TRT Spor"]],
  nba: [["01:00", "celtics", "heat", "ESPN"], ["01:30", "knicks", "sixers", "NBA TV"], ["02:00", "bucks", "cavs", "TNT"], ["03:00", "nuggets", "thunder", "ESPN"], ["04:30", "lakers", "warriors", "ABC"], ["04:30", "suns", "mavs", "TNT"]],
  el: [["19:00", "efes", "rmbasket", "Euroleague TV"], ["20:30", "fenerbasket", "olympiacos", "S Sport Plus"], ["21:00", "barcabasket", "panathinaikos", "Movistar+"], ["21:30", "monacobasket", "partizan", "Euroleague TV"], ["22:00", "zalgiris", "baskonia", "Euroleague TV"]],
  nfl: [["19:00", "chiefs", "bills", "CBS"], ["20:25", "eagles", "cowboys", "FOX"], ["20:25", "ravens", "niners", "NBC"], ["23:20", "packers", "lions", "ESPN"]],
  wnba: [["02:00", "liberty", "aces", "ESPN"], ["03:00", "lynx", "fever", "ION"], ["04:00", "storm", "sky", "NBA TV"], ["04:30", "fever", "liberty", "ABC"]],
  mls: [["01:30", "intermiami", "lafc", "Apple TV"], ["02:30", "seattle", "galaxy", "Apple TV"], ["03:30", "atlutd", "intermiami", "FOX"], ["04:30", "lafc", "seattle", "Apple TV"]],
  mlb: [["01:10", "dodgers", "yankees", "FOX"], ["01:40", "braves", "astros", "TBS"], ["02:10", "mets", "redsox", "ESPN"], ["04:10", "dodgers", "braves", "FS1"]],
  nhl: [["02:00", "rangers", "bruins", "TNT"], ["03:00", "oilers", "panthers", "ESPN"], ["04:00", "avalanche", "leafs", "Sportsnet"], ["04:30", "bruins", "oilers", "ABC"]],
  atp: [["13:00", "alcaraz", "sinner", "Tennis Channel"], ["16:00", "djokovic", "medvedev", "Eurosport"], ["19:00", "zverev", "fritz", "Tennis Channel"], ["20:30", "ruud", "tsitsipas", "Eurosport"]],
  wta: [["14:30", "swiatek", "sabalenka", "Sky Sports"], ["17:30", "gauff", "rybakina", "ESPN"], ["19:30", "swiatek", "gauff", "Eurosport"], ["21:00", "sabalenka", "rybakina", "Tennis Channel"]],
};

/* =========================================================
   SPORTS BLOCKS (sayfanın altındaki branş bölümleri)
   Her branşta 5 haber var: 1. büyük görsel, 2-5. küçük görseller.
   Büyük görsel bir blokta sağda, sonrakinde solda (otomatik dönüşümlü).
   >>> ONUR: imgs içinde "ONUR" yazan yerlere görsel adresi yaz.
   "ONUR" kalırsa çizilmiş arka plan görünür. <<<
   ========================================================= */
const cl = (p: string) => `https://res.cloudinary.com/se9fzrfa/image/upload/f_auto,q_auto/${p}`;
const TIMES = ["2 hours ago", "3 hours ago", "5 hours ago", "7 hours ago", "9 hours ago"];

type Sport = { k: string; name: string; kind: Kind; chips: string[]; imgs: string[]; alt?: string[]; items: [string, string][] };
/* items: [kırmızı etiket (lig / turnuva), başlık] — ilk haber büyük görseldir */
const SPORTS: Sport[] = [
  {
    k: "football", name: "Football", kind: "football",
    chips: ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1", "Süper Lig", "Champions League"],
    imgs: [cl("Screenshot_4"), cl("636c05cf-guttjvwpc57ctkiezwc0n"), "cm:Lionel Messi", cl("osimhen.jpg"), cl("Screenshot_5.png")],
    alt: ["cm:Kylian Mbappé", "cm:Erling Haaland", "cm:Cristiano Ronaldo", "cm:Lamine Yamal"],
    items: [
      ["LaLiga", "Madrid's Momentum Continues as Another Vital Win Keeps Them Clear in the Race for the Title"],
      ["Premier League", "The Title Race Is Tightening With Only a Single Game Now Separating the Top Three Sides"],
      ["Serie A", "Young Star Shines in the Big Derby and Leaves Fans Talking Long After the Final Whistle"],
      ["Süper Lig", "Transfer Window: The Deals Everyone Is Talking About and the Clubs Still Chasing Targets"],
      ["Champions League", "Derby Day: Injuries, Suspensions, Probable Line-Ups and the Key Battles to Watch"],
    ],
  },
  {
    k: "nba", name: "Basketball", kind: "basketball",
    chips: ["NBA", "WNBA", "EuroLeague", "FIBA", "BSL"],
    imgs: ["https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/indir.jpg", cl("Screenshot_6.png"), cl("images"), cl("images_5"), "cm:Victor Wembanyama"],
    alt: ["cm:Stephen Curry", "cm:Nikola Jokić", "cm:Giannis Antetokounmpo", "cm:Luka Dončić"],
    items: [
      ["NBA", "LeBron James Delivers a Historic Performance as the Lakers Survive a Wild Fourth Quarter"],
      ["NBA", "Playoff Race Heats Up in the East With Several Must-Win Games Left on the Schedule"],
      ["NBA", "Player of the Night Revealed After a Barrage of Threes Powers the Win and the Highlight Reel"],
      ["NBA", "Buzzer Beaters You Might Have Missed From a Night Full of Last-Second Drama"],
      ["NBA", "Rookie of the Year Race Gets Tighter as Two First-Year Stars Keep Trading Big Games"],
    ],
  },
  {
    k: "nfl", name: "NFL", kind: "arena",
    chips: ["NFL", "College Football", "Super Bowl", "CFL", "UFL"],
    imgs: ["cm:Patrick Mahomes", "cm:Travis Kelce", "cm:Lamar Jackson", "cm:Jalen Hurts", "cm:Joe Burrow"],
    alt: ["cm:Tom Brady", "cm:Aaron Rodgers", "cm:Justin Jefferson", "cm:Saquon Barkley", "cm:Christian McCaffrey"],
    items: [
      ["NFL", "Sunday's Biggest Upsets and Surprises Shake Up the Playoff Picture Across Both Conferences"],
      ["NFL", "Quarterback Duel Headlines the Week as Two Division Leaders Meet in Prime Time"],
      ["NFL", "The Playoff Picture Takes Shape and Several Contenders Still Have Plenty to Prove"],
      ["NFL", "Rookie Receiver Breaks a Franchise Record in a Breakout Afternoon at Home"],
      ["NFL", "Defensive Player of the Year Race Heats Up After Another Dominant Sack-Filled Showing"],
    ],
  },
  {
    k: "cricket", name: "Cricket", kind: "arena",
    chips: ["IPL", "Test Cricket", "ODI", "T20 World Cup", "Big Bash", "The Hundred"],
    imgs: ["cm:Virat Kohli", "cm:Rohit Sharma", "cm:Joe Root", "cm:Ben Stokes", "cm:Babar Azam"],
    alt: ["cm:Pat Cummins", "cm:Jasprit Bumrah", "cm:Kane Williamson", "cm:MS Dhoni"],
    items: [
      ["Test Cricket", "Captain Leads the Side to a Last-Over Thriller in Front of a Packed and Roaring Crowd"],
      ["T20 World Cup", "Opening Pair Puts On a Record Stand and Sets Up a Commanding Total on a Flat Pitch"],
      ["ICC World Cup", "Spin Attack Turns the Series Around as the Hosts Collapse in a Dramatic Final Session"],
      ["IPL", "Rising Pacer Earns a First International Call-Up After a Breakout Domestic Season"],
      ["ICC World Cup", "World Cup Squad Announcements Explained: Who Is In, Who Is Out and Who Is Unlucky"],
    ],
  },
  {
    k: "esports", name: "E-Sports", kind: "arena",
    chips: ["League of Legends", "CS2", "Valorant", "Dota 2", "Rocket League", "Fortnite"],
    imgs: ["cm:League of Legends World Championship", "cm:Lee Sang-hyeok Faker", "cm:Intel Extreme Masters Katowice", "cm:s1mple Counter-Strike", "cm:The International Dota 2"],
    alt: ["cm:Gamescom esports", "cm:ZywOo", "cm:Chovy League of Legends", "cm:BLAST Premier"],
    items: [
      ["League of Legends", "Worlds Final Goes the Distance as a Dramatic Game Five Crowns a New World Champion"],
      ["League of Legends", "Veteran Mid Laner Turns Back the Clock With a Flawless Series and a Standing Ovation"],
      ["CS2", "Major Playoffs Deliver Overtime Chaos as an Underdog Squad Stuns the Tournament Favorites"],
      ["Valorant", "Champions Group Stage Recap: Who Moved On, Who Went Home and Which Teams Surprised"],
      ["Dota 2", "The International Prize Pool Climbs Again as the Best Teams Lock In Their Rosters"],
    ],
  },
  {
    k: "atp", name: "Tennis", kind: "tennis",
    chips: ["ATP", "WTA", "Australian Open", "Roland Garros", "Wimbledon", "US Open"],
    imgs: [cl("images_1"), "cm:Iga Świątek", cl("Screenshot_7.png"), cl("Screenshot_3"), "cm:Aryna Sabalenka"],
    alt: ["cm:Coco Gauff", "cm:Elena Rybakina", "cm:Novak Djokovic", "cm:Carlos Alcaraz"],
    items: [
      ["ATP Tour", "Alcaraz Reaches the Final With a Commanding Straight-Sets Performance Under the Lights"],
      ["WTA Tour", "Świątek Storms Into the Semi-Finals After Dismantling a Dangerous Opponent in Two Sets"],
      ["Grand Slam", "Rising Star Stuns the World Number One in a Result Nobody Saw Coming This Week"],
      ["ATP Finals", "A Blockbuster Final Awaits as Two of the Sport's Brightest Talents Meet on the Big Stage"],
      ["WTA Finals", "Epic Rallies From the Final: The Longest and Most Spectacular Points of the Tournament"],
    ],
  },
  {
    k: "nhl", name: "NHL", kind: "arena",
    chips: ["NHL", "KHL", "AHL", "Stanley Cup", "IIHF"],
    imgs: ["wiki:Madison_Square_Garden", "wiki:Connor_McDavid", "wiki:Alexander_Ovechkin", "wiki:Scotiabank_Arena", "wiki:Sidney_Crosby"],
    alt: ["Ice_hockey", "Wayne_Gretzky", "Wells_Fargo_Center", "Auston_Matthews"],
    items: [
      ["NHL", "Overtime Winner Steals Game Seven and Sends the Home Crowd Into Absolute Chaos"],
      ["NHL", "Goalie Stands on His Head in a Shutout and Single-Handedly Keeps His Team Alive"],
      ["NHL", "Power Play Clicks Again as Several Contenders Surge Up the Standings This Week"],
      ["NHL", "Young Defenseman Is Making Real Noise Both at the Blue Line and on the Scoresheet"],
      ["NHL", "Rivalry Night Delivers Playoff-Level Intensity With Big Hits, Fights and a Late Winner"],
    ],
  },
  {
    k: "volleyball", name: "Volleyball", kind: "arena",
    chips: ["Nations League", "Sultanlar Ligi", "Efeler Ligi", "CEV Champions League", "World Championship"],
    imgs: ["cm:Ebrar Karakurt", "cm:Melissa Vargas", "cm:Paola Egonu", "cm:Wilfredo León", "cm:Earvin Ngapeth"],
    alt: ["cm:Zehra Güneş", "cm:Eda Erdem", "cm:Tijana Bošković", "cm:Bruno Rezende"],
    items: [
      ["Nations League", "Five-Set Thriller Decides the Final After an Incredible Comeback From Two Sets Down"],
      ["Sultanlar Ligi", "Captain's Serve Turns the Match as the Hosts Run Off Seven Straight Points"],
      ["Nations League", "Standings Update: Who Is Through to the Finals and Who Must Win Next Week"],
      ["CEV Champions League", "Libero Wins Player of the Week After a Series of Remarkable Defensive Saves"],
      ["World Championship", "Rising Spiker Signs a Landmark Deal and Becomes One of the Most Expensive Transfers"],
    ],
  },
  {
    k: "f1", name: "Formula 1", kind: "f1",
    chips: ["Formula 1", "Formula 2", "Formula 3", "Formula E", "MotoGP"],
    imgs: ["cm:Max Verstappen", "cm:Lewis Hamilton", "cm:Lando Norris", "cm:Charles Leclerc", "cm:Oscar Piastri"],
    alt: ["cm:Fernando Alonso", "cm:George Russell", "cm:Carlos Sainz Jr.", "cm:Sergio Pérez"],
    items: [
      ["Formula 1", "The Excitement Peaks in F1 as the Championship Heads Into a Thrilling Final Stretch"],
      ["Formula 1", "Hamilton Opens Up in an Emotional Interview About Life, Pressure and His Next Chapter"],
      ["Formula 1", "Qualifying Springs a Surprise as Pole Position Changes Hands in the Very Final Seconds"],
      ["Formula 1", "Daring Overtakes on Track Including a Stunning Last-Lap Move That Decided the Podium"],
      ["Formula 1", "Championship Fight Goes Down to the Wire With Just a Handful of Points in It"],
    ],
  },
  {
    k: "wnba", name: "WNBA", kind: "basketball",
    chips: ["WNBA", "NCAA Women", "EuroLeague Women", "Unrivaled", "FIBA Women"],
    imgs: ["cm:Caitlin Clark", "cm:A'ja Wilson", "cm:Breanna Stewart", "cm:Sabrina Ionescu", "cm:Angel Reese"],
    alt: ["cm:Diana Taurasi", "cm:Candace Parker", "cm:Brittney Griner", "cm:Napheesa Collier"],
    items: [
      ["WNBA", "Rookie Guard Drops a Career-High and Leads Her Team to a Statement Win on the Road"],
      ["WNBA", "Finals Rematch Set for Sunday as Both Sides Look to Settle the Score Once and for All"],
      ["WNBA", "MVP Race Comes Down to Three Superstars and Every Single Game Now Carries Huge Weight"],
      ["WNBA", "Defensive Masterclass Seals the Win and Holds the League's Top Offense Under 70 Points"],
      ["WNBA", "Expansion Team Builds for the Future With a Bold Draft Night and a Surprise Signing"],
    ],
  },
  {
    k: "ufc", name: "UFC", kind: "arena",
    chips: ["UFC", "MMA", "Bellator", "PFL", "ONE Championship"],
    imgs: ["cm:Conor McGregor", "cm:Jon Jones", "cm:Khabib Nurmagomedov", "cm:Israel Adesanya", "cm:Alex Pereira"],
    alt: ["cm:Islam Makhachev", "cm:Francis Ngannou", "cm:Georges St-Pierre", "cm:Anderson Silva"],
    items: [
      ["UFC", "Title Fight Ends in a Stunning Finish Just Seconds Before the End of the Opening Round"],
      ["UFC", "Main Event Weigh-In Drama Leaves the Fight Card in Doubt Less Than a Day Before the Bell"],
      ["UFC", "Rising Contender Earns a Title Shot After Another Dominant Performance in the Octagon"],
      ["UFC", "Knockout of the Night, Replayed: The Left Hook That Shocked the Entire Arena"],
      ["UFC", "Fight Card Preview: What to Expect From a Stacked Night of Heavy-Hitting Matchups"],
    ],
  },
  {
    k: "rugby", name: "Rugby", kind: "football",
    chips: ["Six Nations", "Rugby Championship", "Premiership", "Top 14", "Super Rugby", "Rugby World Cup"],
    imgs: ["cm:Antoine Dupont", "cm:Siya Kolisi", "cm:Johnny Sexton", "cm:Maro Itoje", "cm:Ardie Savea"],
    alt: ["cm:Richie Mo'unga", "cm:Owen Farrell", "cm:Jonny Wilkinson", "cm:Beauden Barrett"],
    items: [
      ["Six Nations", "Last-Minute Try Seals an Epic Comeback and Sends the Stadium Into Pure Celebration"],
      ["Six Nations", "Six Nations Preview: The Key Battles, the Players to Watch and the Title Favorites"],
      ["Rugby Championship", "Fly-Half Rewrites the Record Books With a Perfect Afternoon Off the Kicking Tee"],
      ["Premiership Rugby", "Scrum Dominance Decides the Test as the Pack Wins Three Crucial Penalties Late On"],
      ["Top 14", "Young Winger Bursts Onto the Scene With a Hat-Trick of Tries on His First Start"],
    ],
  },
  {
    k: "pga", name: "Golf", kind: "tennis",
    chips: ["PGA Tour", "LPGA", "DP World Tour", "LIV Golf", "Majors"],
    imgs: ["cm:Tiger Woods", "cm:Rory McIlroy", "cm:Scottie Scheffler", "cm:Jon Rahm", "cm:Brooks Koepka"],
    alt: ["cm:Phil Mickelson", "cm:Bryson DeChambeau", "cm:Xander Schauffele", "cm:Jordan Spieth"],
    items: [
      ["PGA Tour", "Eagle at the Last Forces a Playoff and Sets Up a Dramatic Sunday Finish for the Title"],
      ["Masters", "Leaderboard Shake-Up on Moving Day as the Overnight Leader Stumbles on the Back Nine"],
      ["The Open", "Rookie Chases a First Major Title With a Fearless Round in Brutal Windy Conditions"],
      ["Ryder Cup", "Course Preview: What Makes This Layout So Hard and Where the Tournament Will Be Won"],
      ["PGA Tour", "Putting Masterclass Seals the Win and Takes the Champion Back to Number One"],
    ],
  },
  {
    k: "boxing", name: "Boxing", kind: "arena",
    chips: ["Boxing", "UFC", "MMA", "Kickboxing", "Muay Thai"],
    imgs: ["cm:Tyson Fury", "cm:Oleksandr Usyk", "cm:Canelo Álvarez", "cm:Anthony Joshua", "cm:Naoya Inoue"],
    alt: ["cm:Mike Tyson", "cm:Floyd Mayweather Jr.", "cm:Manny Pacquiao", "cm:Terence Crawford"],
    items: [
      ["Heavyweight", "Heavyweight Showdown Confirmed for Winter as Both Camps Agree on Terms and a Date"],
      ["WBC", "Undefeated Champion Retains the Belt With a Dominant Performance Over Twelve Rounds"],
      ["WBA", "Fight Week: Press Conference Highlights, Face-Offs and the Words That Raised the Temperature"],
      ["IBF", "Rising Prospect Scores a Spectacular Knockout and Announces Himself as a Future Star"],
      ["WBO", "Rematch Talk Heats Up After a Controversial Split Decision Left Fans Divided"],
    ],
  },
  {
    k: "athletics", name: "Athletics", kind: "arena",
    chips: ["Diamond League", "Marathon", "World Athletics", "Olympics", "Indoor"],
    imgs: ["cm:Usain Bolt", "cm:Mondo Duplantis", "cm:Eliud Kipchoge", "cm:Faith Kipyegon", "cm:Noah Lyles"],
    alt: ["cm:Sydney McLaughlin-Levrone", "cm:Jakob Ingebrigtsen", "cm:Shelly-Ann Fraser-Pryce"],
    items: [
      ["Diamond League", "Sprinter Smashes the Season's Best on a Perfect Night for Fast Times in the Stadium"],
      ["Marathon Majors", "Marathon Course Record Falls as the Leaders Run an Astonishing Negative Split"],
      ["Diamond League", "Diamond League Final: Everything You Need to Know Before the Biggest Night of the Year"],
      ["World Athletics", "High Jumper Clears a New National Record and Eyes an Even Bigger Mark Next Month"],
      ["European Athletics", "Relay Team Takes a Dramatic Gold After a Stunning Last-Leg Surge Down the Home Straight"],
    ],
  },
  {
    k: "badminton", name: "Badminton", kind: "tennis",
    chips: ["BWF World Tour", "All England", "Thomas Cup", "Uber Cup", "Olympics"],
    imgs: ["cm:Viktor Axelsen", "cm:Carolina Marín", "cm:Lin Dan", "cm:Tai Tzu-ying", "cm:Kento Momota"],
    alt: ["cm:Lee Chong Wei", "cm:P. V. Sindhu", "cm:An Se-young", "cm:Anthony Sinisuka Ginting"],
    items: [
      ["BWF World Tour", "Top Seed Survives a Three-Game Battle and Moves Into the Final After Saving Match Points"],
      ["All England Open", "Doubles Pair Dominates in Straight Games and Barely Gives Up a Single Point"],
      ["BWF World Tour", "Rising Star Reaches Her First Final With a Fearless Display Against the World Number Two"],
      ["Thomas Cup", "Smash of the Tournament Goes Viral as Fans Call It the Shot of the Year"],
      ["BWF Finals", "Draw Revealed for the Season Finale: Group Matchups, Dark Horses and Early Favorites"],
    ],
  },
  {
    k: "tabletennis", name: "Table Tennis", kind: "tennis",
    chips: ["WTT", "ITTF World Cup", "Olympics", "Champions League"],
    imgs: ["wiki:Table_tennis", "wiki:Ma_Long", "wiki:Fan_Zhendong", "wiki:Timo_Boll", "wiki:Xu_Xin_(table_tennis)"],
    alt: ["Ping_pong", "Zhang_Jike", "Ding_Ning", "Jan-Ove_Waldner"],
    items: [
      ["WTT Champions", "Lightning Rally Steals the Show as Both Players Refuse to Give an Inch at the Table"],
      ["WTT Star Contender", "Top Seeds Advance in Straight Sets and Set Up a Heavyweight Quarter-Final Clash"],
      ["WTT Finals", "Teen Prodigy Upsets a Former Champion and Becomes the Talk of the Tournament"],
      ["ITTF World Cup", "Team Event Final Goes to the Decider After Three Absolutely Breathtaking Matches"],
      ["WTT Champions", "Serve Techniques Are Changing the Game and Players Are Racing to Keep Up"],
    ],
  },
  {
    k: "nascar", name: "NASCAR", kind: "f1",
    chips: ["Cup Series", "Xfinity Series", "Truck Series", "Daytona 500", "IndyCar"],
    imgs: ["cm:Kyle Larson", "cm:Chase Elliott", "cm:Denny Hamlin", "cm:Dale Earnhardt Jr.", "cm:Jimmie Johnson"],
    alt: ["cm:Joey Logano", "cm:Kyle Busch", "cm:Richard Petty", "cm:Ryan Blaney"],
    items: [
      ["NASCAR Cup Series", "Last-Lap Pass Wins the Playoff Race and Keeps the Championship Hopes Alive"],
      ["NASCAR Cup Series", "Pit Stop Strategy Pays Off as a Two-Tire Gamble Vaults the Leader Into Victory Lane"],
      ["Daytona 500", "Rookie Takes Pole at the Superspeedway in a Qualifying Session Full of Surprises"],
      ["NASCAR Playoffs", "Championship Four Set for the Finale as the Final Spot Is Decided in a Photo Finish"],
      ["NASCAR Cup Series", "A Big Wreck Reshapes the Title Fight and Sends Two Contenders to the Garage Early"],
    ],
  },
  {
    k: "mls", name: "MLS", kind: "football",
    chips: ["MLS", "Leagues Cup", "US Open Cup", "NWSL", "USL"],
    imgs: ["cm:Luis Suárez", "cm:Sergio Busquets", "cm:Son Heung-min", "cm:Thomas Müller", "cm:Lionel Messi"],
    alt: ["cm:Zlatan Ibrahimović", "cm:David Beckham", "cm:Thierry Henry", "cm:Wayne Rooney"],
    items: [
      ["MLS", "Late Winner Lifts the Home Side and Keeps Their Unbeaten Run Alive in Front of a Sold-Out Crowd"],
      ["MLS Cup", "Playoff Race Heats Up in the West With Four Teams Separated by Just Two Points"],
      ["MLS", "Designated Player Scores a Brace and Delivers a Masterclass in the Final Third"],
      ["Leagues Cup", "Expansion Side Surprises the League and Climbs Into the Top Four Ahead of Schedule"],
      ["MLS Cup", "Cup Final Tickets: What You Need to Know About Dates, Prices and the Big Matchup"],
    ],
  },
  {
    k: "swimming", name: "Swimming", kind: "arena",
    chips: ["World Aquatics", "Olympics", "European Aquatics", "World Cup Series"],
    imgs: ["cm:Katie Ledecky", "cm:Léon Marchand", "cm:Michael Phelps", "cm:Summer McIntosh", "cm:Caeleb Dressel"],
    alt: ["cm:Adam Peaty", "cm:Sarah Sjöström", "cm:Ian Thorpe", "cm:Ryan Lochte"],
    items: [
      ["World Aquatics", "World Record Falls in the Pool as the Crowd Rises for an Unforgettable Swim"],
      ["World Aquatics", "Freestyle Final Decided by a Fingertip After an Extraordinary Race Down the Last Lap"],
      ["European Aquatics", "Relay Squad Storms to Gold After a Blistering Anchor Leg and a New Championship Record"],
      ["World Cup Series", "Teen Sensation Breaks a National Mark and Announces Herself as a Future Champion"],
      ["World Aquatics", "Training Secrets Behind a Champion: The Routine, the Recovery and the Mindset"],
    ],
  },
  {
    k: "mlb", name: "MLB", kind: "arena",
    chips: ["MLB", "World Series", "NPB", "KBO", "Minor League"],
    imgs: ["cm:Shohei Ohtani", "cm:Aaron Judge", "cm:Mookie Betts", "cm:Juan Soto", "cm:Bryce Harper"],
    alt: ["cm:Mike Trout", "cm:Freddie Freeman", "cm:Clayton Kershaw", "cm:Ronald Acuña Jr."],
    items: [
      ["MLB", "Walk-Off Homer Sends the Crowd Wild and Completes an Unforgettable Comeback in the Ninth"],
      ["MLB", "Ace Throws a Gem in Game One and Gives His Team a Huge Early Series Advantage"],
      ["MLB", "Rookie Sensation Chases History as the Home Run Race Becomes Must-Watch Baseball"],
      ["MLB", "Trade Deadline Winners and Losers: Which Contenders Made the Smartest Moves This Year"],
      ["MLB", "Bullpen Battles Define the Wild Card Race as Every Single Inning Starts to Matter"],
    ],
  },
];

const TICKER: { h: string; a: string; s: string; m: string }[] = [
  { h: "realmadrid", a: "barcelona", s: "2 - 0", m: "78'" },
  { h: "galatasaray", a: "fenerbahce", s: "1 - 0", m: "62'" },
  { h: "inter", a: "milan", s: "3 - 2", m: "81'" },
  { h: "mancity", a: "arsenal", s: "1 - 1", m: "64'" },
  { h: "bayern", a: "dortmund", s: "2 - 1", m: "55'" },
  { h: "psg", a: "monaco", s: "3 - 0", m: "70'" },
  { h: "lakers", a: "celtics", s: "98 - 94", m: "Q4" },
  { h: "warriors", a: "nuggets", s: "71 - 69", m: "Q3" },
  { h: "efes", a: "rmbasket", s: "64 - 60", m: "Q3" },
  { h: "alcaraz", a: "sinner", s: "6-4 3-2", m: "Set 2" },
];

/* Next race countdown – edit the date/name */
/* >>> ONUR: Formula 1 yatay banner görseli. Aşağıdaki ONUR yerine görsel adresini yaz. <<< */
const F1_BANNER = "https://res.cloudinary.com/se9fzrfa/image/upload/f_auto/q_auto/Screenshot_9.png";

const RACE = { name: "Las Vegas GP", date: "2026-11-22T06:00:00Z" };

/* =========================================================
   PAGE
   ========================================================= */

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

const FEAT_LG: Record<string, string> = {
  LaLiga: "la",
  "Premier League": "pl",
  NBA: "nba",
  "Formula 1": "f1",
  Tennis: "atp",
};

export default function SportsPage() {
  /* mobil mi? (sadece 768px ve alti) */
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const on = () => setIsMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* hero: masaustunde sadece SLIDES, mobilde SLIDES + FEATURED (tek slider) */
  const [slide, setSlide] = useState(0);
  const heroItems: typeof SLIDES = isMobile
    ? [
        ...SLIDES,
        ...FEATURED.map((f) => ({
          logo: "",
          league: f.tag,
          lg: FEAT_LG[f.tag] || "pl",
          title: [f.title, ""],
          desc: f.desc,
          kind: f.kind,
          src: f.src,
        })),
      ]
    : SLIDES;
  const n = heroItems.length;
  const cur = slide % n;
  useEffect(() => {
    const t = setTimeout(() => setSlide((s) => ((s % n) + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [slide, n]);

  /* featured story */
  const [feat, setFeat] = useState(0);
  /* arrows follow the LaLiga tag (first slide) - measured, so it works on every screen size */
  const heroRef = useRef<HTMLElement>(null);
  const heroTagRef = useRef<HTMLDivElement | null>(null);
  const featRef = useRef<HTMLDivElement>(null);
  const featTagRef = useRef<HTMLDivElement | null>(null);
  const [harrY, setHarrY] = useState<number | null>(null);
  const [arrY, setArrY] = useState<number | null>(null);
  useEffect(() => {
    const measure = () => {
      const h = heroRef.current, ht = heroTagRef.current;
      if (h && ht && h.offsetParent !== null) setHarrY(Math.round(ht.getBoundingClientRect().top - h.getBoundingClientRect().top - 4));
      const f = featRef.current, ft = featTagRef.current;
      if (f && ft && f.offsetParent !== null) setArrY(Math.round(ft.getBoundingClientRect().top - f.getBoundingClientRect().top - 4));
    };
    measure();
    const t = setTimeout(measure, 400);
    window.addEventListener("resize", measure);
    if (typeof document !== "undefined" && (document as any).fonts?.ready) (document as any).fonts.ready.then(measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [isMobile]);
  useEffect(() => {
    const t = setTimeout(() => setFeat((s) => (s + 1) % FEATURED.length), 7000);
    return () => clearTimeout(t);
  }, [feat]);

  /* sag-sol kaydirma (sadece dokunmatik ekran) */
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swipeProps = (onPrev: () => void, onNext: () => void) => ({
    onTouchStart: (e: { touches: ArrayLike<{ clientX: number; clientY: number }> }) => {
      const t = e.touches[0];
      touchStart.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: { changedTouches: ArrayLike<{ clientX: number; clientY: number }> }) => {
      const s = touchStart.current;
      touchStart.current = null;
      if (!s) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) onNext();
        else onPrev();
      }
    },
  });
  const swipeHero = swipeProps(
    () => setSlide((cur - 1 + n) % n),
    () => setSlide((cur + 1) % n)
  );
  const swipeFeat = swipeProps(
    () => setFeat((feat - 1 + FEATURED.length) % FEATURED.length),
    () => setFeat((feat + 1) % FEATURED.length)
  );

  /* standings */
  const [lg, setLg] = useState("Premier League");

  /* standings tab scroller */
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tEdge, setTEdge] = useState({ l: false, r: true });
  const syncTabs = () => {
    const el = tabsRef.current;
    if (!el) return;
    setTEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slideTabs = (dir: number) => {
    const el = tabsRef.current;
    if (el) el.scrollBy({ left: dir * 150, behavior: "smooth" });
  };
  useEffect(() => {
    syncTabs();
    window.addEventListener("resize", syncTabs);
    return () => window.removeEventListener("resize", syncTabs);
  }, []);

  /* shorts scroller */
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

  /* top menu scroller */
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
  useEffect(() => {
    syncNav();
    window.addEventListener("resize", syncNav);
    return () => window.removeEventListener("resize", syncNav);
  }, []);

  /* today's matches */
  const [mk, setMk] = useState("ucl");
  const tmhRef = useRef<HTMLDivElement>(null);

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
  }, [mk]);
  useEffect(() => {
    window.addEventListener("resize", syncTm);
    return () => window.removeEventListener("resize", syncTm);
  }, []);
  const pillsRef = useRef<HTMLDivElement>(null);
  const [pEdge, setPEdge] = useState({ l: false, r: true });
  const syncPills = () => {
    const el = pillsRef.current;
    if (!el) return;
    setPEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slidePills = (dir: number) => {
    const el = pillsRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };
  useEffect(() => {
    syncPills();
    window.addEventListener("resize", syncPills);
    return () => window.removeEventListener("resize", syncPills);
  }, [isMobile]);
  const tmRows = TM[mk];

    const st = STANDINGS[lg];
  const gt = `20px minmax(0,1fr) ${st.w.map((x) => x + "px").join(" ")}`;

  return (
    <div className="sp">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {/* HEADER */}
      <header className="sp-header">
        <div className="sp-wrap sp-bar">
          <a className="sp-logo-t" href="#">
            <img className="sp-logo-img" src={SITE_LOGO} alt="Vexia Sports" />
          </a>
          <nav className="sp-navw">
            <button className="sp-narr" style={{ visibility: nEdge.l ? "visible" : "hidden" }} onClick={() => slideNav(-1)} aria-label="Scroll menu left">
              <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <div className="sp-nav" ref={navRef} onScroll={syncNav}>
              {NAV_ITEMS.map(([k, label]) => (
                <a key={k} href="#">
                  <Logo item={L[k]} size={18} />
                  {label}
                </a>
              ))}
            </div>
            <button className="sp-narr" style={{ visibility: nEdge.r ? "visible" : "hidden" }} onClick={() => slideNav(1)} aria-label="Scroll menu right">
              <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </nav>
          <div className="sp-tools">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          </div>
          <div className="sp-tools sp-mi">
            <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="sp-hero" ref={heroRef} style={harrY !== null ? ({ "--harr-y": harrY + "px" } as CSSProperties) : undefined} {...swipeHero}>
        {heroItems.map((s, i) => (
          <div key={i} className={"sp-slide" + (i === cur ? " on" : "")}>
            <HeroPhoto src={s.src} kind={s.kind} seed={i} />
            <div className="sp-wrap sp-in">
              <div>
                <a className="sp-hlink" href="#">
                  <div className="sp-tag" ref={i === 0 ? heroTagRef : undefined}>{s.league}</div>
                  <h1>{s.title[0]}<br />{s.title[1]}</h1>
                  <p className="d">{s.desc}</p>
                </a>
              </div>
              <div className="sp-hlogo">
                {s.logo && s.logo !== "ONUR" ? (
                  <img src={s.logo} alt="" style={{ width: 120, height: 120, objectFit: "contain" }} />
                ) : (
                  <Logo item={L[s.lg]} size={120} />
                )}
              </div>
            </div>
          </div>
        ))}
        <button className="sp-harr l" onClick={() => setSlide((cur - 1 + n) % n)} aria-label="Previous slide">
          <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button className="sp-harr r" onClick={() => setSlide((cur + 1) % n)} aria-label="Next slide">
          <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <div className="sp-dots">
          {heroItems.map((_, i) => (
            <button key={i} className={i === cur ? "on" : ""} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      </section>

      {/* TODAY'S MATCHES */}
      <section className="sp-tmwrap">
        <div className="sp-wrap">
          <div className="sp-tmbox">
            <div className="sp-tmh" ref={tmhRef}>
              <div className="sp-tmt">
                <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 14.5h2V18" /></svg>
                Today&apos;s Matches
              </div>
              <button className="sp-parr" style={{ visibility: pEdge.l ? "visible" : "hidden" }} onClick={() => slidePills(-1)} aria-label="Previous categories">
                <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <div className="sp-pills" ref={pillsRef} onScroll={syncPills}>
                {[...TM_VISIBLE, ...TM_MORE].map((k) => (
                  <button key={k} className={k === mk ? "on" : ""} onClick={() => setMk(k)}>
                    {tmLabel(k)}
                  </button>
                ))}
              </div>
              <button className="sp-parr" style={{ visibility: pEdge.r ? "visible" : "hidden" }} onClick={() => slidePills(1)} aria-label="More categories">
                <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </div>
            <div className="sp-tmrow">
              <div className="sp-tmpad">
                <button className="sp-tmarr" style={{ visibility: tmEdge.l ? "visible" : "hidden" }} onClick={() => slideTm(-1)} aria-label="Previous matches">
                  <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
              </div>
              <div className="sp-tmtrack" ref={tmRef} onScroll={syncTm}>
                {tmRows.map((m, i) => (
                  <a key={mk + i} className="sp-tmcard" href="#">
                    <div className="side"><Logo item={T[m[1]]} size={34} /><span>{T[m[1]].n}</span></div>
                    <div className="time"><span className="tv" title={m[3]}><svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5" /><path d="M8 2.5l4 4 4-4" /></svg><span>{m[3]}</span></span><b>{m[0]}</b></div>
                    <div className="side"><Logo item={T[m[2]]} size={34} /><span>{T[m[2]].n}</span></div>
                  </a>
                ))}
              </div>
              <div className="sp-tmpad">
                <button className="sp-tmarr" style={{ visibility: tmEdge.r ? "visible" : "hidden" }} onClick={() => slideTm(1)} aria-label="Next matches">
                  <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="sp-wrap">
        {/* TOP STORIES */}
        <div className="sp-ts">
          <div className="sp-feat" ref={featRef} style={arrY !== null ? ({ "--arr-y": arrY + "px" } as CSSProperties) : undefined} {...swipeFeat}>
            {FEATURED.map((f, i) => (
              <div key={i} className={"sp-fs" + (i === feat ? " on" : "")}>
                <Photo src={f.src} kind={f.kind} seed={f.seed} />
                <div className="cap">
                  <div className="sp-tag" ref={i === 0 ? featTagRef : undefined}>{f.tag}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
            <button className="sp-arr l" onClick={() => setFeat((feat - 1 + FEATURED.length) % FEATURED.length)} aria-label="Previous story">
              <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button className="sp-arr r" onClick={() => setFeat((feat + 1) % FEATURED.length)} aria-label="Next story">
              <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <div className="sp-fdots">
              {FEATURED.map((_, i) => (
                <button key={i} className={i === feat ? "on" : ""} onClick={() => setFeat(i)} aria-label={`Story ${i + 1}`} />
              ))}
            </div>
          </div>

          <div className="sp-list">
            {NEWS.map((n, i) => (
              <a key={i} className="sp-li" href="#">
                <div className="th"><Photo src={n.src} kind={n.kind} seed={n.seed} /></div>
                <div className="tx">
                  <small>{n.tag}</small>
                  <h4>{n.title}</h4>
                </div>
              </a>
            ))}
          </div>

          <aside className="sp-st">
            <div className="sp-tabwrap">
              <button className="sp-tarr" onClick={() => slideTabs(-1)} disabled={!tEdge.l} aria-label="Previous leagues">
                <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <div className="sp-tabs" ref={tabsRef} onScroll={syncTabs}>
                {TAB_LEAGUES.map((n) => (
                  <button key={n} className={n === lg ? "on" : ""} onClick={() => setLg(n)}>
                    <Logo item={L[STANDINGS[n].key]} size={18} />
                    {n}
                  </button>
                ))}
              </div>
              <button className="sp-tarr" onClick={() => slideTabs(1)} disabled={!tEdge.r} aria-label="Next leagues">
                <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </div>
            <div className="sp-tbl"><table>
              <thead>
                <tr style={{ gridTemplateColumns: gt }}>
                  <th>#</th><th>{st.label}</th>
                  {st.cols.map((c) => <th key={c}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {st.rows.map((r, i) => {
                  const tm = T[String(r[0])];
                  return (
                    <tr key={String(r[0])} style={{ gridTemplateColumns: gt }}>
                      <td>{i + 1}</td>
                      <td><div className="club"><Logo item={tm} size={20} />{tm.n}</div></td>
                      {r.slice(1).map((v, j) => (
                        <td key={j} className={j === st.bold ? "pts" : ""}>{v}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
            <a className="sp-full" href="#">View Full Table →</a>
          </aside>
        </div>

        <div className="sp-divider" />

        {/* SHORTS */}
        <h2 className="sp-sec">Shorts <a href="#">See all →</a></h2>
        <div className="sp-shwrap">
        {sEdge.l && (
          <button className="sp-sarr l" onClick={() => slideShorts(-1)} aria-label="Previous shorts">
            <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        )}
        <div className="sp-shorts" ref={shortsRef} onScroll={syncShorts}>
          {SHORTS.map((s, i) => (
            <a key={i} className="sp-sh" href="#">
              <Photo src={s.src} kind={s.kind} seed={s.seed} />
              <span className="dur">{s.dur}</span>
              <span className="play"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" /></svg></span>
              <div className="cap"><small>{s.cat}</small><h4>{s.title}</h4><p>{s.desc}</p></div>
            </a>
          ))}
        </div>
        {sEdge.r && (
          <button className="sp-sarr r" onClick={() => slideShorts(1)} aria-label="Next shorts">
            <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        )}
        </div>

        {/* SPORTS BLOCKS */}
        <div className="sp-blks">
          {SPORTS.map((sp, bi) => (
            <SportBlock key={sp.k} sp={sp} bi={bi} />
          ))}
        </div>
      </main>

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
            <div>
              <h5>Sports</h5>
              <ul>{FOOT_SPORTS.map((x) => <li key={x}><a href="#">{x}</a></li>)}</ul>
            </div>
            <div>
              <h5>Leagues</h5>
              <ul>{FOOT_LEAGUES.map((x) => <li key={x}><a href="#">{x}</a></li>)}</ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul>{FOOT_CO.map((x) => <li key={x}><a href="#">{x}</a></li>)}</ul>
            </div>
            <div className="sp-fnl">
              <h5>Newsletter</h5>
              <p>The biggest stories and results, straight to your inbox every morning.</p>
              <form onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="Your email address" aria-label="Email address" />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </div>
          <div className="sp-fbar"><span>© 2026 SPORTS. All rights reserved.</span><span>Privacy · Terms · Cookies</span></div>
        </div>
      </footer>

      {/* LIVE SCORES TICKER */}
      <div className="sp-live">
        <div className="lb">LIVE SCORES</div>
        <div className="sp-mq">
          <div className="sp-track">
            {[...TICKER, ...TICKER].map((m, i) => (
              <div key={i} className="sp-lm">
                <Logo item={T[m.h]} size={22} />{T[m.h].n}
                <b>{m.s}</b>
                {T[m.a].n}<Logo item={T[m.a]} size={22} />
                <s>{m.m}</s>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
