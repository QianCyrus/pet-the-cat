(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))t(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&t(i)}).observe(document,{childList:!0,subtree:!0});function o(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function t(a){if(a.ep)return;a.ep=!0;const r=o(a);fetch(a.href,r)}})();class Ke{ctx=null;masterGain=null;enabled=!1;purrGain=null;purrSubOsc=null;purrPulseOsc=null;purrBreathLfo=null;purrFormant1=null;purrNoiseGain=null;furGain=null;furFilter=null;furFilter2=null;noiseBuffer=null;get isEnabled(){return this.enabled}ensureContext(){if(this.ctx)return this.ctx;const e=window.AudioContext||window.webkitAudioContext;this.ctx=new e({latencyHint:"interactive"});const o=this.ctx.createGain();o.gain.value=1e-4,o.connect(this.ctx.destination),this.masterGain=o;const t=this.ctx.sampleRate,a=t*3,r=this.ctx.createBuffer(1,a,t),i=r.getChannelData(0);let h=0,s=0,n=0,c=0,l=0,v=0,f=0;for(let m=0;m<a;m++){const p=Math.random()*2-1;h=.99886*h+p*.0555179,s=.99332*s+p*.0750759,n=.969*n+p*.153852,c=.8665*c+p*.3104856,l=.55*l+p*.5329522,v=-.7616*v-p*.016898,i[m]=(h+s+n+c+l+v+f+p*.5362)*.06,f=p*.115926}return this.noiseBuffer=r,this.setupPurrGraph(this.ctx,o),this.setupFurBrushGraph(this.ctx,o),this.ctx}setupPurrGraph(e,o){const t=e.createGain();t.gain.value=1e-4,this.purrGain=t;const a=e.createBiquadFilter();a.type="bandpass",a.frequency.value=115,a.Q.value=1.8,this.purrFormant1=a;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=340,r.Q.value=.9;const i=e.createOscillator();i.type="sawtooth",i.frequency.value=26.2,this.purrPulseOsc=i;const h=e.createOscillator();h.type="sine",h.frequency.value=52.4;const s=e.createGain();s.gain.value=.35,this.purrSubOsc=h;const n=e.createGain();n.gain.value=.65;const c=e.createOscillator();c.type="sine",c.frequency.value=.36;const l=e.createGain();l.gain.value=.34,c.connect(l),l.connect(n.gain),this.purrBreathLfo=c;const v=e.createGain();v.gain.value=1.9,c.connect(v),v.connect(i.frequency);const f=e.createBufferSource();f.buffer=this.noiseBuffer,f.loop=!0;const m=e.createBiquadFilter();m.type="bandpass",m.frequency.value=240,m.Q.value=1.6;const p=e.createGain();p.gain.value=.35;const S=e.createOscillator();S.type="sine",S.frequency.value=26.2;const P=e.createGain();P.gain.value=.3,S.connect(P),P.connect(p.gain);const A=e.createGain();A.gain.value=.45,this.purrNoiseGain=A,f.connect(m),m.connect(p),p.connect(A),i.connect(a),h.connect(s),s.connect(a),a.connect(r),A.connect(r),r.connect(n),n.connect(t),t.connect(o),i.start(),h.start(),c.start(),S.start(),f.start()}setupFurBrushGraph(e,o){const t=e.createBufferSource();t.buffer=this.noiseBuffer,t.loop=!0;const a=e.createBiquadFilter();a.type="bandpass",a.frequency.value=950,a.Q.value=.85,this.furFilter=a;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=2800,this.furFilter2=r;const i=e.createGain();i.gain.value=1e-4,this.furGain=i,t.connect(a),a.connect(r),r.connect(i),i.connect(o),t.start()}async enable(){const e=this.ensureContext();e.state==="suspended"&&await e.resume();try{const o=e.createBuffer(1,1,22050),t=e.createBufferSource();t.buffer=o,t.connect(e.destination),t.start(0)}catch{}return this.enabled=!0,this.masterGain&&this.masterGain.gain.setTargetAtTime(.85,e.currentTime,.08),!0}disable(){this.enabled=!1,this.ctx&&this.masterGain&&this.masterGain.gain.setTargetAtTime(1e-4,this.ctx.currentTime,.06)}async toggle(){return this.enabled?(this.disable(),!1):this.enable()}update(e,o){if(!this.enabled||!this.ctx||!this.purrGain||!this.furGain)return;const t=this.ctx.currentTime,a=Math.max(0,Math.min(1,e.purrLevel)),r=a>.08?.05+a*a*.44:1e-4;if(this.purrGain.gain.setTargetAtTime(r,t,.14),this.purrPulseOsc&&this.purrSubOsc&&this.purrFormant1){const c=25+a*3+e.chinEcstasy*1.4;this.purrPulseOsc.frequency.setTargetAtTime(c,t,.2),this.purrSubOsc.frequency.setTargetAtTime(c*2,t,.2),this.purrFormant1.frequency.setTargetAtTime(102+a*42+e.flipProgress*18,t,.16)}this.purrBreathLfo&&this.purrBreathLfo.frequency.setTargetAtTime(.39-a*.08,t,.25),this.purrNoiseGain&&this.purrNoiseGain.gain.setTargetAtTime(.32+e.chinEcstasy*.35,t,.12);const i=e.activeZone!=="none"&&e.contactPressure>.1,h=Math.min(1.5,e.contactSpeed*.95+o*.85),s=i?Math.min(1,h*e.contactPressure):0,n=s>.03?Math.min(.42,.04+s*.34):1e-4;if(this.furGain.gain.setTargetAtTime(n,t,.035),this.furFilter&&this.furFilter2){const c=this.getZoneFreqBias(e.activeZone),l=(680+s*1150+o*620)*c;this.furFilter.frequency.setTargetAtTime(l,t,.04),this.furFilter2.frequency.setTargetAtTime(1900+s*1800,t,.04)}}getZoneFreqBias(e){return e==="belly"||e==="belly_sensitive"?.78:e==="chin"||e==="ears"?1.18:1}trigger(e){if(!(!this.enabled||!this.ctx||!this.masterGain))switch(e.type){case"flip_to_belly":this.playFlipWhoosh(!0),this.playTrill(310,560,.26,.22);break;case"flip_to_back":this.playFlipWhoosh(!1),this.playTrill(360,440,.19,.16);break;case"wake_trill":this.playTrill(290,590,.25,.22);break;case"chin_scritch":case"bliss_chirp":this.playTrill(410,650,.2,.17);break;case"flip_cancel":this.playSoftChirp(420,490,.09);break;case"rump_pat":this.playBongoPat(e.intensity),Math.random()<.25&&this.playTrill(340,520,.16,.13);break;case"bongo_combo":this.playTrill(390,710,.24,.21);break;case"tail_flick":this.playSoftChirp(520,430,.08);break;case"nose_boop":this.playNoseBoop();break;case"belly_trap":this.playPlayfulMrrrow();break;case"paw_grab":e.intensity>.85?this.playSoftChirp(440,560,.13):this.playTrill(340,490,.17,.15);break;case"paw_yank":this.playPlayfulMrrrow();break;case"tail_pull":this.playSoftChirp(480,390,.12);break;case"tail_release":e.intensity>.55&&this.playSoftChirp(380,520,.11);break}}playTrill(e,o,t,a){const r=this.ctx,i=r.currentTime,h=r.createOscillator();h.type="triangle",h.frequency.setValueAtTime(e,i),h.frequency.exponentialRampToValueAtTime(o,i+t*.78),h.frequency.exponentialRampToValueAtTime(o*.92,i+t);const s=r.createOscillator();s.type="sine",s.frequency.value=29;const n=r.createGain();n.gain.value=34,s.connect(n),n.connect(h.frequency);const c=r.createBiquadFilter();c.type="bandpass",c.frequency.setValueAtTime(920,i),c.frequency.linearRampToValueAtTime(1380,i+t),c.Q.value=2.4;const l=r.createGain();l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(a,i+.032),l.gain.exponentialRampToValueAtTime(1e-4,i+t),h.connect(c),c.connect(l),l.connect(this.masterGain),h.start(i),s.start(i),h.stop(i+t+.02),s.stop(i+t+.02)}playBongoPat(e){const o=this.ctx,t=o.currentTime,a=.22+.24*Math.min(1,e),r=o.createOscillator();r.type="sine",r.frequency.setValueAtTime(118+Math.random()*16,t),r.frequency.exponentialRampToValueAtTime(54,t+.095);const i=o.createGain();if(i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(a,t+.007),i.gain.exponentialRampToValueAtTime(1e-4,t+.115),r.connect(i),i.connect(this.masterGain),r.start(t),r.stop(t+.13),this.noiseBuffer){const h=o.createBufferSource();h.buffer=this.noiseBuffer;const s=o.createBiquadFilter();s.type="bandpass",s.frequency.value=520,s.Q.value=1.2;const n=o.createGain();n.gain.setValueAtTime(a*.45,t),n.gain.exponentialRampToValueAtTime(1e-4,t+.055),h.connect(s),s.connect(n),n.connect(this.masterGain),h.start(t,Math.random()*1.5,.07)}}playNoseBoop(){const e=this.ctx,o=e.currentTime,t=e.createOscillator();t.type="sine",t.frequency.setValueAtTime(640,o),t.frequency.exponentialRampToValueAtTime(910,o+.045),t.frequency.exponentialRampToValueAtTime(720,o+.095);const a=e.createGain();a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.18,o+.012),a.gain.exponentialRampToValueAtTime(1e-4,o+.105),t.connect(a),a.connect(this.masterGain),t.start(o),t.stop(o+.12)}playPlayfulMrrrow(){const e=this.ctx,o=e.currentTime,t=.34,a=e.createOscillator();a.type="sawtooth",a.frequency.setValueAtTime(380,o),a.frequency.exponentialRampToValueAtTime(670,o+.13),a.frequency.exponentialRampToValueAtTime(350,o+t);const r=e.createOscillator();r.frequency.value=24;const i=e.createGain();i.gain.value=22,r.connect(i),i.connect(a.frequency);const h=e.createBiquadFilter();h.type="bandpass",h.frequency.setValueAtTime(1050,o),h.frequency.exponentialRampToValueAtTime(1650,o+.14),h.frequency.exponentialRampToValueAtTime(780,o+t),h.Q.value=3.2;const s=e.createGain();s.gain.setValueAtTime(1e-4,o),s.gain.linearRampToValueAtTime(.24,o+.04),s.gain.exponentialRampToValueAtTime(1e-4,o+t),a.connect(h),h.connect(s),s.connect(this.masterGain),a.start(o),r.start(o),a.stop(o+t+.03),r.stop(o+t+.03)}playSoftChirp(e,o,t){const a=this.ctx,r=a.currentTime,i=a.createOscillator();i.type="triangle",i.frequency.setValueAtTime(e,r),i.frequency.exponentialRampToValueAtTime(o,r+t);const h=a.createGain();h.gain.setValueAtTime(1e-4,r),h.gain.linearRampToValueAtTime(.14,r+.015),h.gain.exponentialRampToValueAtTime(1e-4,r+t),i.connect(h),h.connect(this.masterGain),i.start(r),i.stop(r+t+.02)}playFlipWhoosh(e){const o=this.ctx;if(!this.noiseBuffer)return;const t=o.currentTime,a=o.createBufferSource();a.buffer=this.noiseBuffer;const r=o.createBiquadFilter();r.type="bandpass",r.frequency.setValueAtTime(e?340:640,t),r.frequency.exponentialRampToValueAtTime(e?760:320,t+.24),r.Q.value=.9;const i=o.createGain();i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(.26,t+.08),i.gain.exponentialRampToValueAtTime(1e-4,t+.34),a.connect(r),r.connect(i),i.connect(this.masterGain),a.start(t,Math.random(),.38)}}function Ze(d,e,o){const t=Math.max(0,Math.min(1,(o-d)/(e-d)));return t*t*(3-2*t)}const Xe=[[.386,.442],[.376,.618],[.668,.388],[.678,.686]],Ne=[[.325,.605],[.335,.405],[.585,.365],[.605,.645]];function we(d,e,o,t,a,r,i,h){const s=Ze(.55,1.12,o),n=1.16+(1-1.16)*s,c=.53+(.5-.53)*s,l=Math.max(.72,i)*n,v=Math.max(.72,i)*(1+(h-1)*.45)*n;let f=(d-.5)/l,m=(e-.5)/v;return m*=t/o,{u:f+c,v:m+.5}}class je{lastPatMs=0;lastChinChirpMs=0;prevVy=0;findHitPaw(e,o,t,a,r,i,h){if(i!=="studio_photo")return-1;const{u:s,v:n}=we(e,o,h,16/9,"studio_photo",t==="belly",a,r);if(t==="belly"){for(let c=0;c<4;c++){const[l,v]=Xe[c],f=c<2?.048:.052,m=c<2?.058:.065;if(Math.hypot((s-l)/f,(n-v)/m)<1)return c}return-1}else{const[c,l]=Ne[0];return Math.hypot((s-c)/.055,(n-l)/.072)<1?0:-1}}classifyZone(e,o,t,a,r,i="studio_photo",h=1.6){if(i==="studio_photo"){const{u:s,v:n}=we(e,o,h,1.7777777777777777,"studio_photo",t==="belly",a,r);if(this.findHitPaw(e,o,t,a,r,i,h)>=0)return"paws";if(t==="back"){if(Math.hypot((s-.175)/.04,(n-.51)/.055)<1)return"nose";if(Math.hypot((s-.265)/.055,(n-.365)/.065)<1||Math.hypot((s-.275)/.055,(n-.575)/.065)<1)return"ears";if(Math.hypot((s-.26)/.105,(n-.49)/.155)<1)return"head";const c=.505+Math.sin(Math.max(0,s-.7)*9.5)*.045;return s>.69&&s<.95&&Math.abs(n-c)<.125?"tail":Math.hypot((s-.51)/.24,(n-.52)/.23)<1?s>.56?"rump":"back":"none"}else{if(Math.hypot((s-.245)/.036,(n-.525)/.05)<1)return"nose";if(Math.hypot((s-.305)/.062,(n-.51)/.115)<1)return"chin";if(Math.hypot((s-.195)/.06,(n-.37)/.075)<1||Math.hypot((s-.155)/.06,(n-.53)/.075)<1)return"ears";if(Math.hypot((s-.235)/.1,(n-.49)/.15)<1)return"head";const c=.515+Math.sin(Math.max(0,s-.71)*9.5)*.045;return s>.7&&s<.95&&Math.abs(n-c)<.13?"tail":Math.hypot((s-.575)/.105,(n-.52)/.16)<1?"belly_sensitive":Math.hypot((s-.48)/.205,(n-.515)/.21)<1?"belly":"none"}}return"belly"}evaluate(e,o,t,a,r,i,h){const s=[];let n="none",c=-1;for(const l of e){if(!l.active)continue;const v=this.classifyZone(l.x,l.y,o,t,a,r,i);n==="none"&&v!=="none"&&(n=v),v==="paws"&&c<0&&(c=this.findHitPaw(l.x,l.y,o,t,a,r,i)),o==="back"&&v==="rump"&&l.pressure>.35&&Math.abs(l.vy)>.85&&l.vy*this.prevVy<-.14&&h-this.lastPatMs>180&&(this.lastPatMs=h,s.push({type:"rump_pat",x:l.x,y:l.y,intensity:Math.min(1,.52+Math.abs(l.vy)*.35),timestamp:h})),this.prevVy=l.vy,(v==="chin"||v==="ears")&&l.pressure>.32&&(l.gesture==="scritch"||l.scritchEnergy>.38||l.speed>.24)&&h-this.lastChinChirpMs>2300&&(this.lastChinChirpMs=h,s.push({type:"chin_scritch",x:l.x,y:l.y,intensity:Math.max(.65,l.scritchEnergy),timestamp:h}))}return{events:s,primaryZone:n,hitPawIndex:c}}}function H(d,e,o){return Math.max(e,Math.min(o,d))}function j(d,e,o){return d+(e-d)*o}class $e{pose="back";flipProgress=0;flipVelocity=0;bliss=.22;purrLevel=.12;tickleTension=0;bellyTrapTime=0;kneadAmount=0;chinEcstasy=0;rumpLift=0;rumpLiftVel=0;noseSquish=0;headTilt=0;headLift=0;eyeOpen=.92;pupilDilation=.34;gazeX=.5;gazeY=.5;earFlat=0;earTwitchL=0;earTwitchR=0;tailStretchX=0;tailStretchY=0;tailStretchVx=0;tailStretchVy=0;tailGrabbed=!1;tailGrabAnchorU=.8;tailGrabAnchorV=.51;pawOffsets=[0,0,0,0,0,0,0,0];pawVels=new Float32Array(8);grabbedPawIndex=-1;pawGrabStartU=0;pawGrabStartV=0;hindFootAnnoyance=0;pawYankCooldown=0;bongoCombo=0;lastBongoSec=99;blinkPulse=0;blinkElapsed=0;frontPawHoldSec=0;tailFlickCooldown=0;liveRollPreview=0;wasTouching=!1;touchStartZone="none";breathPhase=0;activeZone="none";contactPressure=0;contactSpeed=0;sizeScale=1;chonkScale=1.04;lastTriggerLabel="";lastTriggerAge=99;idleSeconds=5;blinkTimer=2.6;blinkDuration=0;twitchTimer=1.8;blissChirpCooldown=0;flip(e){const o=e??(this.pose==="back"?"belly":"back");return this.pose=o,this.flipVelocity+=o==="belly"?2.6:-2.6,this.tickleTension=0,this.bellyTrapTime=0,this.rumpLift=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1,this.hindFootAnnoyance=0,this.bliss=H(this.bliss+.12,0,1),{type:o==="belly"?"flip_to_belly":"flip_to_back",x:.5,y:.5,intensity:1,timestamp:performance.now()}}step(e,o,t,a,r,i,h,s=0){const n=H(e,.001,.05),c=[...t];this.lastTriggerAge+=n,this.blissChirpCooldown=Math.max(0,this.blissChirpCooldown-n),this.pawYankCooldown=Math.max(0,this.pawYankCooldown-n),this.tailFlickCooldown=Math.max(0,this.tailFlickCooldown-n),this.lastBongoSec+=n,this.lastBongoSec>1.15&&this.bongoCombo>0&&(this.bongoCombo=Math.max(0,this.bongoCombo-n*2.5)),this.liveRollPreview=j(this.liveRollPreview,s,1-Math.exp(-n*24));for(const u of t)if(u.type==="flip_to_belly"&&this.pose!=="belly")this.pose="belly",this.flipVelocity+=2.8,this.tickleTension=0,this.bellyTrapTime=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1,this.bliss=H(this.bliss+.14,0,1);else if(u.type==="flip_to_back"&&this.pose!=="back")this.pose="back",this.flipVelocity-=2.8,this.tickleTension=0,this.bellyTrapTime=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1;else if(u.type==="flip_cancel")this.flipVelocity+=(this.pose==="back"?-1.4:1.4)*u.intensity,this.earTwitchL=.75;else if(u.type==="rump_pat"){this.bongoCombo=Math.min(6,Math.floor(this.bongoCombo)+1),this.lastBongoSec=0;const T=1+this.bongoCombo*.14;this.rumpLiftVel+=4.6*u.intensity*T,this.bliss=H(this.bliss+.08,0,1),this.earTwitchR=1,this.tailStretchVy+=(Math.random()>.5?1:-1)*(.45+this.bongoCombo*.18),(Math.floor(this.bongoCombo)===3||Math.floor(this.bongoCombo)===6)&&c.push({type:"bongo_combo",x:u.x,y:u.y,intensity:1,timestamp:h})}else u.type==="nose_boop"?(this.noseSquish=1,this.blinkDuration=.25,this.earTwitchL=.9,this.earTwitchR=.9):u.type==="chin_scritch"&&(this.chinEcstasy=H(this.chinEcstasy+.35,0,1),this.bliss=H(this.bliss+.14,0,1));const l=this.pose==="belly"?1:0,v=9.2,m=v*v*(l-this.flipProgress)-2*.66*v*this.flipVelocity;this.flipVelocity+=m*n,this.flipProgress=H(this.flipProgress+this.flipVelocity*n,-.06,1.06);let p=0,S=0,P=0,A=null,M=!1,y=!1;const R=this.pose==="belly"?Xe:Ne;o.some(u=>u.active&&u.pressure>.12)?this.wasTouching||(this.wasTouching=!0,this.touchStartZone=a):(this.wasTouching=!1,this.touchStartZone="none");for(const u of o){if(!u.active)continue;if(u.pressure>.12){const C=we(u.x,u.y,i,1.7777777777777777,"studio_photo",this.pose==="belly",this.sizeScale,this.chonkScale),X=this.touchStartZone==="paws"||u.speed<.26;if(this.pawYankCooldown<=0&&!this.tailGrabbed){if(this.grabbedPawIndex<0&&a==="paws"&&r>=0&&u.pressure>.4&&X)this.grabbedPawIndex=r,this.pawGrabStartU=C.u,this.pawGrabStartV=C.v,this.hindFootAnnoyance=0,y=!0,c.push({type:"paw_grab",x:u.x,y:u.y,intensity:r>=2?1:.7,timestamp:h});else if(this.grabbedPawIndex>=0){const _=this.grabbedPawIndex,[Y,ee]=R[_];if(Math.hypot(C.u-Y,C.v-ee)<.26){y=!0;const Z=H((C.u-this.pawGrabStartU)*.85,-.1,.1),b=H((C.v-this.pawGrabStartV)*.85,-.12,.12),N=_*2;if(this.pawOffsets[N]=j(this.pawOffsets[N],Z,1-Math.exp(-n*24)),this.pawOffsets[N+1]=j(this.pawOffsets[N+1],b,1-Math.exp(-n*24)),this.pawVels[N]=0,this.pawVels[N+1]=0,_<2)this.frontPawHoldSec+=n,this.bliss=H(this.bliss+n*.22,0,1),this.earTwitchL=Math.max(this.earTwitchL,.35*u.speed),this.frontPawHoldSec>.55&&(this.pawOffsets[N]+=(.014-this.pawOffsets[N])*n*3,this.chinEcstasy=H(this.chinEcstasy+n*.45,0,.72));else{const W=Math.hypot(Z,b);if(this.hindFootAnnoyance+=n*(.68+W*9.5+u.speed*.45),this.earFlat=j(this.earFlat,H(this.hindFootAnnoyance*.75,0,.85),.2),this.hindFootAnnoyance>=1){const J=_===2?1:-1;this.pawVels[N]=-1.65,this.pawVels[N+1]=J*.95,this.grabbedPawIndex=-1,y=!1,this.hindFootAnnoyance=0,this.pawYankCooldown=.85,this.bellyTrapTime=Math.max(this.bellyTrapTime,.75),this.earTwitchL=1,this.earTwitchR=1,c.push({type:"paw_yank",x:u.x,y:u.y,intensity:1,timestamp:h})}}}}}if(this.grabbedPawIndex<0&&!this.tailGrabbed&&a==="tail"&&C.u>.82&&u.speed>.75&&this.tailFlickCooldown<=0)this.tailFlickCooldown=.75,this.tailStretchVy+=(u.vy>=0?-1:1)*1.95,this.earTwitchR=.9,c.push({type:"tail_flick",x:u.x,y:u.y,intensity:.85,timestamp:h});else if(this.grabbedPawIndex<0&&(a==="tail"||this.tailGrabbed)&&u.pressure>.35){if(!this.tailGrabbed&&C.u>.68)this.tailGrabbed=!0,this.tailGrabAnchorU=H(C.u,.71,.92),this.tailGrabAnchorV=C.v,M=!0,c.push({type:"tail_pull",x:u.x,y:u.y,intensity:.9,timestamp:h});else if(this.tailGrabbed&&C.u>.6&&Math.abs(C.v-.51)<.36){M=!0;const _=H((C.u-this.tailGrabAnchorU)*1.15,-.06,.22),Y=H((C.v-this.tailGrabAnchorV)*1.05,-.24,.24);this.tailStretchX=j(this.tailStretchX,_,1-Math.exp(-n*22)),this.tailStretchY=j(this.tailStretchY,Y,1-Math.exp(-n*22)),this.tailStretchVx=0,this.tailStretchVy=0,this.earTwitchR=Math.max(this.earTwitchR,Math.min(.8,Math.hypot(_,Y)*3))}}a!=="none"&&(u.pressure>p&&(p=u.pressure,A=u),S=Math.max(S,u.speed),P=Math.max(P,u.scritchEnergy))}const T=(y||M)&&u.pressure>.2,D=T?16:12;u.gripAmount=j(u.gripAmount,T?1:0,1-Math.exp(-n*D))}y||(this.grabbedPawIndex=-1,this.frontPawHoldSec=0,this.hindFootAnnoyance=Math.max(0,this.hindFootAnnoyance-n*1.5));const U=11.5;for(let u=0;u<4;u++){if(u===this.grabbedPawIndex)continue;const T=u*2;this.pawVels[T]+=(-165*this.pawOffsets[T]-U*this.pawVels[T])*n,this.pawVels[T+1]+=(-165*this.pawOffsets[T+1]-U*this.pawVels[T+1])*n,this.pawOffsets[T]+=this.pawVels[T]*n,this.pawOffsets[T+1]+=this.pawVels[T+1]*n}this.tailGrabbed&&!M&&c.push({type:"tail_release",x:.82,y:.52,intensity:H(Math.hypot(this.tailStretchX,this.tailStretchY)*4.5,.3,1),timestamp:h}),this.tailGrabbed=M,this.tailGrabbed||(this.tailStretchVx+=(-148*this.tailStretchX-10.2*this.tailStretchVx)*n,this.tailStretchVy+=(-148*this.tailStretchY-10.2*this.tailStretchVy)*n,this.tailStretchX+=this.tailStretchVx*n,this.tailStretchY+=this.tailStretchVy*n);const w=A!==null&&(a!=="none"||y||M);if(this.activeZone=M?"tail":y?"paws":w?a:"none",this.contactPressure=j(this.contactPressure,p,1-Math.exp(-n*18)),this.contactSpeed=j(this.contactSpeed,S,1-Math.exp(-n*14)),w&&this.idleSeconds>3.6&&p>.35&&(c.push({type:"wake_trill",x:A.x,y:A.y,intensity:.85,timestamp:h}),this.earTwitchL=.8),this.idleSeconds=w?0:this.idleSeconds+n,w&&!M&&this.grabbedPawIndex<2){if((a==="chin"||a==="ears"||a==="head"||a==="belly"||a==="back")&&this.bellyTrapTime<=0){const T=H(.45+S*.75+P*.8,.3,1.8),D=a==="chin"?1.55:a==="belly"?1.35:a==="ears"?1.3:1,C=this.bliss;this.bliss=H(this.bliss+n*.22*T*D,0,1),C<.88&&this.bliss>=.88&&this.blissChirpCooldown<=0&&(this.blissChirpCooldown=6.5,c.push({type:"bliss_chirp",x:A.x,y:A.y,intensity:1,timestamp:h}))}if(a==="chin"||a==="ears"?(this.chinEcstasy=H(this.chinEcstasy+n*(.75+P*1.1),0,1),this.bellyTrapTime>0&&(this.bellyTrapTime=Math.max(0,this.bellyTrapTime-n*2.5),this.tickleTension=Math.max(0,this.tickleTension-n*1.6))):this.chinEcstasy=Math.max(0,this.chinEcstasy-n*.65),this.pose==="belly"&&!y&&(a==="belly"||a==="belly_sensitive")){const T=a==="belly_sensitive";if(S>(T?.92:1.35)||T&&P>.58){const C=(T?.95:.55)*(.7+S*.55);this.tickleTension=H(this.tickleTension+n*C,0,1.15),this.tickleTension>=1&&this.bellyTrapTime<=.1?(this.bellyTrapTime=2.4,c.push({type:"belly_trap",x:A.x,y:A.y,intensity:1,timestamp:h})):this.bellyTrapTime>0&&(this.bellyTrapTime=Math.min(2.6,this.bellyTrapTime+n*.4))}else this.tickleTension=Math.max(0,this.tickleTension-n*.38),this.bellyTrapTime<=0&&(this.kneadAmount=H(this.kneadAmount+n*.65,0,1))}}else this.bliss=Math.max(.14,this.bliss-n*.045),this.chinEcstasy=Math.max(0,this.chinEcstasy-n*.75),this.tickleTension=Math.max(0,this.tickleTension-n*.55);this.bellyTrapTime>0&&(this.bellyTrapTime=Math.max(0,this.bellyTrapTime-n),this.bellyTrapTime===0&&(this.tickleTension=.12,c.push({type:"belly_calm",x:.5,y:.5,intensity:.6,timestamp:h})));const x=this.bellyTrapTime>0||y?0:this.pose==="belly"?H((this.bliss-.35)*1.45+this.chinEcstasy*.85,0,1):0;this.kneadAmount=j(this.kneadAmount,x,1-Math.exp(-n*2.8));const F=this.bellyTrapTime>0?.12:H(this.bliss*.65+(w?.25:0)+this.chinEcstasy*.35+this.kneadAmount*.18,.05,1);this.purrLevel=j(this.purrLevel,F,1-Math.exp(-n*3.5));const g=8.4;this.rumpLiftVel+=(-72*this.rumpLift-g*this.rumpLiftVel)*n,this.rumpLift=H(this.rumpLift+this.rumpLiftVel*n,0,1.25),this.noseSquish=Math.max(0,this.noseSquish-n*3.6);const B=A??o.find(u=>u.active)??null;B&&(this.gazeX=j(this.gazeX,B.x,1-Math.exp(-n*11)),this.gazeY=j(this.gazeY,B.y,1-Math.exp(-n*11)));const O=w&&(a==="head"||a==="chin"||a==="ears")?H((A.y-.5)*3.1,-.78,.78):Math.sin(this.breathPhase*.35)*.05;this.headTilt=j(this.headTilt,O,1-Math.exp(-n*8.5));const G=this.chinEcstasy*1.15+(w&&a==="chin"?.55*p:0)+(w&&a==="head"?-.42*p:0);this.headLift=j(this.headLift,G,1-Math.exp(-n*8));const L=this.bellyTrapTime>0?.9:w&&(a==="head"||a==="ears")?.65*p:this.bliss*.25;if(this.earFlat=j(this.earFlat,L,1-Math.exp(-n*9)),this.twitchTimer-=n,this.twitchTimer<=0&&(this.twitchTimer=2.4+Math.random()*4.2,Math.random()<.5?this.earTwitchL=.7:this.earTwitchR=.7),this.earTwitchL=Math.max(0,this.earTwitchL-n*5.2),this.earTwitchR=Math.max(0,this.earTwitchR-n*5.2),this.blinkTimer-=n,this.blinkTimer<=0&&(this.blinkTimer=this.bliss>.5?2.2+Math.random()*2.6:2.8+Math.random()*3.6,this.blinkDuration=this.bliss>.5?.46:.24,this.blinkElapsed=0),this.blinkDuration>0){this.blinkElapsed+=n;const u=H(this.blinkElapsed/this.blinkDuration,0,1);this.blinkPulse=Math.sin(u*Math.PI),this.blinkElapsed>=this.blinkDuration&&(this.blinkDuration=0,this.blinkPulse=0)}else this.blinkPulse=0;const V=this.bellyTrapTime>0?1:H(1-this.chinEcstasy*.95-Math.max(0,this.bliss-.52)*1.45,.04,1);this.eyeOpen=j(this.eyeOpen,this.blinkDuration>0?.02:V,1-Math.exp(-n*14)),this.pupilDilation=j(this.pupilDilation,this.bellyTrapTime>0?.86:H(.32+this.tickleTension*.35+(w?.14:0),.26,.88),1-Math.exp(-n*10));const I=this.bellyTrapTime>0?.72:j(.38,.29,this.bliss);return this.breathPhase+=n*I*Math.PI*2,c}snapshot(){const e=this.pose==="back"?1:-1,o=H(this.flipProgress+e*this.liveRollPreview,-.06,1.06);return{pose:this.pose,flipProgress:o,flipVelocity:this.flipVelocity,bliss:this.bliss,purrLevel:this.purrLevel,tickleTension:this.tickleTension,bellyTrapTime:this.bellyTrapTime,kneadAmount:this.kneadAmount,chinEcstasy:this.chinEcstasy,rumpLift:this.rumpLift,noseSquish:this.noseSquish,headTilt:this.headTilt,headLift:this.headLift,eyeOpen:this.eyeOpen,pupilDilation:this.pupilDilation,gazeX:this.gazeX,gazeY:this.gazeY,earFlat:this.earFlat,earTwitchL:this.earTwitchL,earTwitchR:this.earTwitchR,tailStretchX:this.tailStretchX,tailStretchY:this.tailStretchY,tailGrabbed:this.tailGrabbed,pawOffsets:[...this.pawOffsets],grabbedPawIndex:this.grabbedPawIndex,breathPhase:this.breathPhase,activeZone:this.activeZone,contactPressure:this.contactPressure,contactSpeed:this.contactSpeed,bongoCombo:this.bongoCombo,blinkPulse:this.blinkPulse,sizeScale:this.sizeScale,chonkScale:this.chonkScale,lastTriggerLabel:this.lastTriggerLabel,lastTriggerAge:this.lastTriggerAge}}}function $(d,e,o){return Math.max(e,Math.min(o,d))}function q(d,e,o){const t=$((o-d)/(e-d),0,1);return t*t*(3-2*t)}function Se(d,e,o,t=!1){if(t)if(o==="belly"){const a=d-.52,r=e-.4,i=Math.hypot(a,r)+1e-4,h=q(.42,.14,Math.hypot((d-.44)/.85,(e-.5)/1.05));return{gx:a/i,gy:r/i,pile:h*.9}}else{const a=d-.6,r=e-.37,i=Math.hypot(a,r)+1e-4,h=q(.5,.16,Math.hypot(d-.64,e-.36));return{gx:a/i,gy:r/i,pile:h*.78}}if(o==="back"){const a=q(.35,.14,Math.hypot((d-.5)/.72,(e-.51)/.6)),r=q(.2,.08,Math.hypot((d-.26)/.78,(e-.48)/.82)),i=q(.11,.03,Math.abs(e-.51-Math.sin(Math.max(0,d-.7)*10)*.055))*q(.66,.73,d)*q(.96,.88,d),h=q(.065,.02,Math.hypot(d-.265,e-.365)),s=q(.065,.02,Math.hypot(d-.275,e-.575)),n=q(.045,.015,Math.hypot(d-.175,e-.51)),c=Math.max(a,r*.82,i*.72),l=$(c*(1-.65*Math.max(h,s))*(1-.8*n),0,1);let v=1,f=(e-.51)*.95;d<.34?(v=d-.165,f=(e-.5)*1.15):d>.7&&(v=.92,f=Math.cos((d-.7)*10)*.45+(d>.86?.55:0));const m=Math.hypot(v,f)+1e-5;return{gx:v/m,gy:f/m,pile:l}}else{const a=q(.37,.12,Math.hypot((d-.49)/.74,(e-.515)/.66)),r=q(.2,.08,Math.hypot((d-.235)/.74,(e-.49)/.8)),i=q(.12,.03,Math.abs(e-.52-Math.sin(Math.max(0,d-.71)*9.5)*.055))*q(.68,.74,d)*q(.96,.88,d),h=q(.036,.015,Math.hypot(d-.232,e-.458)),s=q(.036,.015,Math.hypot(d-.206,e-.542)),n=q(.034,.012,Math.hypot(d-.246,e-.524)),c=Math.max(h,s,n),l=q(.22,.04,Math.hypot((d-.49)/.85,(e-.52)/.62)),v=Math.max(a*(.85+.25*l),r*.72,i*.78),f=$(v*(1-.96*c),0,1);let m=.65,p=Math.sign(e-.515||1)*(.55+Math.abs(e-.515)*2.2);d<.31?(m=d-.23,p=e-.5):d>.71&&(m=.92,p=Math.cos((d-.71)*9.5)*.45+(d>.86?.55:0));const S=Math.hypot(m,p)+1e-5;return{gx:m/S,gy:p/S,pile:f}}}function Qe(d,e,o=!1){const a=Math.min(1,960/Math.max(d.naturalWidth,1)),r=Math.max(64,Math.round(d.naturalWidth*a)),i=Math.max(64,Math.round(d.naturalHeight*a)),h=document.createElement("canvas");h.width=r,h.height=i;const s=h.getContext("2d",{willReadFrequently:!0});s.drawImage(d,0,0,r,i);const n=s.getImageData(0,0,r,i).data,c=(x,F)=>{const g=($(F,0,i-1)*r+$(x,0,r-1))*4;return[n[g],n[g+1],n[g+2]]},l=c(Math.round(r*.04),Math.round(i*.06)),v=c(Math.round(r*.96),Math.round(i*.06)),f=c(Math.round(r*.04),Math.round(i*.94)),m=c(Math.round(r*.96),Math.round(i*.94)),p=(l[0]+v[0]+f[0]+m[0])*.25,S=(l[1]+v[1]+f[1]+m[1])*.25,P=(l[2]+v[2]+f[2]+m[2])*.25,A=new Float32Array(r*i);for(let x=0;x<r*i;x++){const F=x*4;A[x]=(2*n[F]+5*n[F+1]+n[F+2])*.125}const M=new Uint8Array(r*i*4);for(let x=2;x<i-2;x++){const F=x/i;for(let g=2;g<r-2;g++){const B=g/r,O=x*r+g,G=O*4,{gx:L,gy:V,pile:I}=Se(B,F,e,o);let u=I;if(!o&&I>.01){const re=n[G]-p,ae=n[G+1]-S,he=n[G+2]-P,fe=Math.hypot(re,ae,he),le=q(14,34,fe),E=q(.45,.78,I);u=I*Math.max(le,E)}if(u<.01){M[G]=128,M[G+1]=128,M[G+2]=128,M[G+3]=0;continue}const T=Math.round(L*2),D=Math.round(V*2),C=Math.round(-V*2),X=Math.round(L*2),_=(re,ae)=>A[$(ae,0,i-1)*r+$(re,0,r-1)],Y=A[O],ee=(2*Y+_(g+T,x+D)+_(g-T,x-D))*.25,ie=(2*_(g-C,x-X)+_(g-C-T,x-X-D)+_(g-C+T,x-X+D))*.25,Z=(2*_(g+C,x+X)+_(g+C-T,x+X-D)+_(g+C+T,x+X+D))*.25,b=Y-.5*(_(g-Math.round(-V),x-Math.round(L))+_(g+Math.round(-V),x+Math.round(L))),N=5.5+.052*ee,W=$((ee-.5*(ie+Z)+b*.65)/N,-1,1),J=$((ie-Z)/(2*N),-1,1),te=.58+.42*W,K=.46*J,oe=$(te*L-K*V,-1,1),ne=$(te*V+K*L,-1,1);M[G]=Math.round(128+127*W),M[G+1]=Math.round(128+127*oe),M[G+2]=Math.round(128+127*ne),M[G+3]=Math.round(255*$(u,0,1))}}const y=[],R=e==="belly"?3e3:2500;let k=e==="belly"?918273:372819;const U=()=>(k=k*1664525+1013904223>>>0,k/4294967296);let w=0;for(;y.length<R&&w<R*8;){w++;const x=.14+U()*.8,F=.22+U()*.58,g=$(Math.floor(x*r),2,r-3),O=($(Math.floor(F*i),2,i-3)*r+g)*4,G=M[O+3]/255;if(G<.28||U()>G*1.15)continue;const{gx:L,gy:V}=Se(x,F,e,o),I=n[O]/255,u=n[O+1]/255,T=n[O+2]/255,D=$(I*1.14+.08,0,1),C=$(u*1.12+.06,0,1),X=$(T*1.08+.04,0,1),Y=e==="belly"&&x>.3&&x<.68&&Math.abs(F-.52)<.18?.022+U()*.018:.015+U()*.013;y.push({u:x,v:F,gx:L,gy:V,r:I,g:u,b:T,ur:D,ug:C,ub:X,length:Y,pile:G,phase:U()*Math.PI*2})}return{width:r,height:i,fibrePixels:M,guardHairs:y}}function z(d,e,o){return Math.max(e,Math.min(o,d))}function Be(d,e,o){const t=z((o-d)/(e-d),0,1);return t*t*(3-2*t)}class Je{cols=84;rows=52;count;grainX;grainY;pile;recovery;bend;height;vel;sleek;partX;partY;press;skinDx=0;skinDy=0;skinAmount=0;skinU=.48;skinV=.51;skinNx=1;skinNy=0;skinSeated=!1;furTexData;skinTexData;lastPose=null;lastIsReal=!1;constructor(){this.count=this.cols*this.rows,this.grainX=new Float32Array(this.count),this.grainY=new Float32Array(this.count),this.pile=new Float32Array(this.count),this.recovery=new Float32Array(this.count),this.bend=new Float32Array(this.count),this.height=new Float32Array(this.count),this.vel=new Float32Array(this.count),this.sleek=new Float32Array(this.count),this.partX=new Float32Array(this.count),this.partY=new Float32Array(this.count),this.press=new Float32Array(this.count),this.furTexData=new Uint8Array(this.count*4),this.skinTexData=new Uint8Array(this.count*4),this.configurePose("belly",!1),this.clear()}configurePose(e,o){if(this.lastPose===e&&this.lastIsReal===o)return;this.lastPose=e,this.lastIsReal=o;const t=e==="belly";for(let a=0;a<this.rows;a++){const r=(a+.5)/this.rows;for(let i=0;i<this.cols;i++){const h=(i+.5)/this.cols,s=a*this.cols+i,n=Se(h,r,e,o);this.grainX[s]=n.gx,this.grainY[s]=n.gy,this.pile[s]=n.pile;const c=.5*Math.sin(53*h+17*r)+.5*Math.sin(35*r-21*h),l=t?.24:.36;this.recovery[s]=l*(1+.26*c)}}}clear(){this.bend.fill(0),this.height.fill(0),this.vel.fill(0),this.sleek.fill(0),this.partX.fill(0),this.partY.fill(0),this.press.fill(0),this.skinDx=0,this.skinDy=0,this.skinAmount=0,this.skinSeated=!1,this.packTextures()}step(e,o,t,a,r=1){this.configurePose(o,t);const i=z(e,.002,.045),h=9/16,s=o==="belly";let n=null;for(const g of a)g.isPalm&&g.pressure>.08&&(!n||g.pressure>n.pressure)&&(n=g);!n&&a.length>0&&a[0].pressure>.08&&(n=a[0]);const c=n?.115:.095,l=Math.exp(-i/c);if(this.skinDx*=l,this.skinDy*=l,n){const g=c*(1-l)*n.pressure;this.skinDx+=g*z(n.vx,-1.1,1.1),this.skinDy+=g*z(n.vy*h,-1.1,1.1);const B=this.skinSeated?-Math.expm1(-i/.032):1;this.skinU+=(n.u-this.skinU)*B,this.skinV+=(n.v-this.skinV)*B,this.skinSeated=!0}else this.skinSeated=!1;const v=Math.hypot(this.skinDx,this.skinDy);if(v<2e-4)this.skinAmount=0;else{this.skinNx=this.skinDx/v,this.skinNy=this.skinDy/v;const g=Math.min(v,.042);this.skinDx=this.skinNx*g,this.skinDy=this.skinNy*g,this.skinAmount=g/.042}const f=s?34:44,m=.69,p=i*f,S=Math.sqrt(1-m*m),P=Math.exp(-m*p),A=P*Math.cos(p*S),M=P*Math.sin(p*S)/S,y=-Math.expm1(-i/.028),R=Math.exp(-i*13);let k=2,U=-1,w=2,x=-1;const F=a.length>0;if(F)for(const g of a){const B=g.radius*2.1;g.u-B<k&&(k=g.u-B),g.u+B>U&&(U=g.u+B),g.v-B/h<w&&(w=g.v-B/h),g.v+B/h>x&&(x=g.v+B/h)}for(let g=0;g<this.rows;g++){const B=(g+.5)/this.rows,O=F&&B>=w&&B<=x;for(let G=0;G<this.cols;G++){const L=g*this.cols+G,V=this.pile[L];if(V<.02){this.press[L]*=R;continue}const I=(G+.5)/this.cols,u=this.grainX[L],T=this.grainY[L],D=this.bend[L],C=Math.exp(-i*this.recovery[L]*(1+2.8*z(1-2.6*D,0,1))/Math.max(.65,r));let X=D*C,_=this.sleek[L]*Math.exp(-i*.52),Y=this.partX[L]*C,ee=this.partY[L]*C,ie=this.press[L]*R,Z=0,b=0;if(O&&I>=k&&I<=U)for(let te=0;te<a.length;te++){const K=a[te];if(K.pressure<.05)continue;const oe=I-K.u,ne=(B-K.v)*h,re=oe*oe+ne*ne,ae=K.radius,he=ae*ae;if(re>he*4)continue;const fe=Math.exp(-re/(he*.65)),le=K.pressure*fe;Z=Math.max(Z,le*(K.isPalm?.72:1)),ie=Math.max(ie,le*(K.isPalm?.78:1));const E=K.vx,ke=K.vy*h,ue=Math.hypot(E,ke),Oe=ue*i;if(ue>.025||K.scritch>.15){const de=ue>.025?E/ue:-u,me=ue>.025?ke/ue:-T,Ee=de*u+me*T,Ye=me*u-de*T,pe=z(-1.15*Ee+(s?.62:.28)*Math.abs(Ye)+K.scritch*.65,0,1.35),Te=z(Ee,0,1),Pe=(Oe+K.scritch*i*.28)*le,ve=-Math.expm1(-Pe*(s?48:38));if(pe>.06){const We=z(pe*V*(.95+.35*r),0,1);X+=(We-X)*ve,_*=1-ve*.85}else Te>.15&&(X*=1-ve*Te*.82,_+=(Te*V-_)*ve*1.15);const ge=Math.sqrt(re)+1e-4,ze=oe/ge,qe=ne/ge,Ae=K.isPalm?.25:.85,Me=Math.exp(-Math.pow((ge/ae-.68)/.55,2)),Ce=-Math.expm1(-Pe*26);Y+=(de*.55+ze*Ae*Me-Y)*Ce*(.45+.55*pe),ee+=(me*.55+qe*Ae*Me-ee)*Ce*(.45+.55*pe);const Re=-(oe*de+ne*me)/ae;Re>.15&&Re<1.35&&pe>.12&&(b=Math.max(b,pe*le*.85*V))}}const N=X*(1-.88*Z);let W=this.height[L],J=this.vel[L];if(Z>.08&&W>N)W+=(N-W)*y,J=0;else{const te=W-N,K=N+te*A+(J+m*te*f)*(M/f),oe=J*A-(te*f+m*J)*M;W=z(K,0,1.15),J=oe}b>W&&(W+=(b-W)*.45,J+=(b-W)*8),this.bend[L]=z(X,0,1),this.height[L]=z(W,0,1),this.vel[L]=z(J,-12,12),this.sleek[L]=z(_,0,1),this.partX[L]=z(Y,-1,1),this.partY[L]=z(ee,-1,1),this.press[L]=z(ie,0,1)}}this.packTextures()}packTextures(){const o=this.skinAmount>.005;for(let t=0;t<this.rows;t++){const a=(t+.5)/this.rows;for(let r=0;r<this.cols;r++){const i=(r+.5)/this.cols,h=t*this.cols+r,s=h*4,n=z(.25+.75*this.height[h]-.24*this.sleek[h],0,1);this.furTexData[s]=Math.round(n*255),this.furTexData[s+1]=Math.round((this.partX[h]*.5+.5)*255),this.furTexData[s+2]=Math.round((this.partY[h]*.5+.5)*255),this.furTexData[s+3]=Math.round(this.press[h]*255);let c=0,l=0,v=0;if(o&&this.pile[h]>.1){const f=i-this.skinU,m=(a-this.skinV)*.5625;if(Math.abs(f)<.24&&Math.abs(m)<.24){const p=f*this.skinNx+m*this.skinNy,P=(-f*this.skinNy+m*this.skinNx)/.068;if(Math.abs(P)<2.4&&p>-.16&&p<.16){const A=Be(.18,.3,i)*(1-Be(.68,.78,i))*this.pile[h],M=this.skinAmount*A,y=Math.exp(-P*P),R=.042-.014*Math.min(P*P,2),k=(p-R)/.019,U=Math.exp(-k*k),w=Math.exp(-Math.pow((p+.015)/(p<-.015?.082:.052),2)),x=M*y*(.024*w-.004*U);c=this.skinNx*x,l=this.skinNy*x/.5625;const F=-.57*this.skinNx-.82*this.skinNy;v=M*y*(F*.32*k*U-.045*U)}}}this.skinTexData[s]=Math.round(z(c*16+.5,0,1)*255),this.skinTexData[s+1]=Math.round(z(l*16+.5,0,1)*255),this.skinTexData[s+2]=Math.round(z(v*1.6+.5,0,1)*255),this.skinTexData[s+3]=Math.round(this.sleek[h]*255)}}}sampleAt(e,o){const t=z(e*this.cols-.5,0,this.cols-1.001),a=z(o*this.rows-.5,0,this.rows-1.001),r=Math.floor(t),i=Math.floor(a),h=t-r,s=a-i,n=i*this.cols+r,c=n+1,l=n+this.cols,v=l+1,f=p=>(p[n]*(1-h)+p[c]*h)*(1-s)+(p[l]*(1-h)+p[v]*h)*s,m=n*4;return{height:f(this.height)-f(this.sleek)*.25,partX:f(this.partX),partY:f(this.partY),press:f(this.press),skinX:(this.skinTexData[m]/255-.5)/16,skinY:(this.skinTexData[m+1]/255-.5)/16}}}const et=`#version 300 es
precision highp float;

// Per-vertex attributes: (stageX, stageY, r, g, b, alpha, tAlongHair)
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aSide; // -1..+1 across hair width for silky anti-aliasing

out vec4 vColor;
out float vSide;

void main() {
  vColor = aColor;
  vSide = aSide;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0);
}
`,tt=`#version 300 es
precision highp float;

in vec4 vColor;
in float vSide;
out vec4 fragColor;

void main() {
  // Smooth sub-pixel Gaussian cross-section so each individual cat hair looks silky, never jagged!
  float edge = 1.0 - abs(vSide);
  float aa = smoothstep(0.0, 0.55, edge);
  float a = vColor.a * aa;
  if (a < 0.01) discard;
  fragColor = vec4(vColor.rgb, a);
}
`;function Ue(d,e,o){const t=d.createShader(e);if(d.shaderSource(t,o),d.compileShader(t),!d.getShaderParameter(t,d.COMPILE_STATUS))throw new Error(`GuardHair shader error: ${d.getShaderInfoLog(t)}`);return t}const it=1800,ce=7,ye=6;class at{constructor(e){this.gl=e;const o=e.createProgram(),t=Ue(e,e.VERTEX_SHADER,et),a=Ue(e,e.FRAGMENT_SHADER,tt);if(e.attachShader(o,t),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(t),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`GuardHair link error: ${e.getProgramInfoLog(o)}`);this.prog=o,this.vao=e.createVertexArray(),this.vbo=e.createBuffer(),e.bindVertexArray(this.vao),e.bindBuffer(e.ARRAY_BUFFER,this.vbo),e.bufferData(e.ARRAY_BUFFER,this.underBuf.byteLength,e.STREAM_DRAW);const r=ce*4;e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,r,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,r,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,1,e.FLOAT,!1,r,24),e.bindVertexArray(null)}prog;vao;vbo;underBuf=new Float32Array(it*ye*ce);overBuf=new Float32Array(700*ye*ce);underVertCount=0;overVertCount=0;prepare(e,o,t,a,r,i,h){let s=0,n=0;const c=this.underBuf.length-ye*ce,l=this.overBuf.length-ye*ce;if(i>.55||e.length===0){this.underVertCount=0,this.overVertCount=0;return}const v=1-Math.min(1,i*1.9),f=h?.72:1;for(let m=0;m<e.length;m++){const p=e[m],S=o.sampleAt(p.u,p.v),P=Math.max(0,S.height),A=Math.hypot(S.partX,S.partY);if(P*1.15+A*.42<.055)continue;const y=p.u+S.skinX,R=p.v+S.skinY,k=t(y,R);if(k.x<-.05||k.x>1.05||k.y<-.05||k.y>1.05)continue;const U=Math.sin(r*9+p.phase)*.08*P,w=-p.gx*(.45+.95*P)+S.partX*1.15-p.gy*U,x=-p.gy*(.45+.95*P)+S.partY*1.15+p.gx*U,F=Math.hypot(w,x)+1e-4,g=w/F,B=x/F,O=p.length*(.28+.68*P+.22*A),G=k.x+g*O/Math.max(a*.66,.58),L=k.y+B*O,V=-B*.00115/Math.max(a*.72,.62),I=g*.00115,u=.16,T=1.06+.18*P,D=Math.min(1,p.r*.92*f),C=Math.min(1,p.g*.9*f),X=Math.min(1,p.b*.88*f),_=Math.min(1,(p.r*.55+p.ur*.45)*T*f),Y=Math.min(1,(p.g*.55+p.ug*.45)*T*f),ee=Math.min(1,(p.b*.55+p.ub*.45)*T*f),ie=Math.min(.46,(.08+P*.42+A*.14)*p.pile)*v,Z=(b,N,W)=>{const J=ie*.55*W,te=ie*.88*W,K=k.x-V,oe=k.y-I,ne=k.x+V,re=k.y+I,ae=G-V*u,he=L-I*u,fe=G+V*u,le=L+I*u;let E=N;return b[E++]=K,b[E++]=oe,b[E++]=D,b[E++]=C,b[E++]=X,b[E++]=J,b[E++]=-1,b[E++]=ne,b[E++]=re,b[E++]=D,b[E++]=C,b[E++]=X,b[E++]=J,b[E++]=1,b[E++]=ae,b[E++]=he,b[E++]=_,b[E++]=Y,b[E++]=ee,b[E++]=te,b[E++]=-1,b[E++]=ae,b[E++]=he,b[E++]=_,b[E++]=Y,b[E++]=ee,b[E++]=te,b[E++]=-1,b[E++]=ne,b[E++]=re,b[E++]=D,b[E++]=C,b[E++]=X,b[E++]=J,b[E++]=1,b[E++]=fe,b[E++]=le,b[E++]=_,b[E++]=Y,b[E++]=ee,b[E++]=te,b[E++]=1,E};s<=c&&(s=Z(this.underBuf,s,1)),S.press>.22&&S.press<.82&&P>.1&&n<=l&&(n=Z(this.overBuf,n,.72))}this.underVertCount=s/ce,this.overVertCount=n/ce}drawUnderHand(){this.drawBuffer(this.underBuf,this.underVertCount)}drawOverFingertips(){this.drawBuffer(this.overBuf,this.overVertCount)}drawBuffer(e,o){if(o<=0)return;const t=this.gl;t.useProgram(this.prog),t.bindVertexArray(this.vao),t.bindBuffer(t.ARRAY_BUFFER,this.vbo),t.bufferData(t.ARRAY_BUFFER,e.subarray(0,o*ce),t.STREAM_DRAW),t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.drawArrays(t.TRIANGLES,0,o),t.disable(t.BLEND),t.bindVertexArray(null)}}const xe=24,be=36,st=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aUv; // [0..1] in 2:3 tall sprite space

uniform vec2 uCenter;         // contact point in stage coords [0..1]
uniform vec2 uSize;           // 2:3 quad (width, height) in stage coords
uniform float uAngle;         // hand/wrist yaw in radians
uniform float uForearmAngle;  // damped forearm yaw toward elbow/shoulder
uniform float uRollCos;       // 3D palm-flip foreshortening
uniform float uIsPalmUp;      // 1 = palm-up flip pose
uniform float uPressure;      // 0 = hovering, 1 = pressing into fur
uniform float uGrip;          // 0 = petting, 1 = closed cupped paw/tail grip
uniform float uSpread;        // finger fan spread
uniform float uFingerCurl[5]; // per-finger flex/scritch curl
uniform vec2 uSlip;           // fur-friction fingertip lag
uniform float uContourWrap;   // cat upper-edge contour wrap
uniform float uShadowPass;    // 1 = cast shadow pass
uniform float uAspect;

out vec2 vUv;
out vec2 vStagePos;
out float vFlexShade;
out float vIsFingerPad;
out float vArmElevation;

vec2 rotVec(vec2 v, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

void main() {
  vUv = aUv;

  // In 2:3 tall texture, fingers occupy y in [0.09 .. 0.39], wrist hinge sits at y = 0.56, sweater sleeve is [0.60 .. 1.0]
  float upperHand = smoothstep(0.39, 0.09, aUv.y);
  float avgCurl = (uFingerCurl[1] + uFingerCurl[2] + uFingerCurl[3]) * 0.333 + uContourWrap * 0.28;
  float flexCompress = avgCurl * 0.08 * (1.0 - uGrip) * upperHand;
  float spreadScale = 1.0 + (uSpread - 0.46) * 0.13 * (1.0 - uGrip) * upperHand;

  vec2 p = aUv;
  p.y = mix(p.y, 0.38 + (p.y - 0.38) * (1.0 - flexCompress), upperHand);
  p.x = 0.48 + (p.x - 0.48) * spreadScale;

  // Anchors mapped to 2:3 texture space (2/3 of 1:1 Y)
  vec2 petAnchor = uIsPalmUp < 0.5 ? vec2(0.44, 0.20) : vec2(0.48, 0.24);
  vec2 gripAnchor = vec2(0.41, 0.26);
  vec2 anchor = mix(petAnchor, gripAnchor, uGrip);

  float depthScale = mix(1.045, 0.965, uPressure);

  // Anatomical wrist hinge center in 2:3 UV space
  vec2 wristUv = uIsPalmUp < 0.5 ? vec2(0.58, 0.56) : vec2(0.51, 0.56);

  // Transform hand portion (above wrist) around contact anchor by uAngle
  vec2 handLocal = (p - anchor) * vec2(uRollCos, 1.0) * depthScale;
  vec2 handPhys = vec2(handLocal.x * uSize.x * uAspect, handLocal.y * uSize.y);
  vec2 handRot = rotVec(handPhys, uAngle);
  vec2 posHand = uCenter + vec2(handRot.x / uAspect, handRot.y);

  // Transform wrist hinge point to stage physical coords so forearm pivots around it with ZERO kink & ZERO width pinch!
  vec2 wristLocal = (wristUv - anchor) * vec2(uRollCos, 1.0) * depthScale;
  vec2 wristPhys = rotVec(vec2(wristLocal.x * uSize.x * uAspect, wristLocal.y * uSize.y), uAngle);

  // Below wrist hinge (aUv.y > 0.52), smoothly bend bone orientation from uAngle -> uForearmAngle!
  float armT = smoothstep(0.50, 0.72, aUv.y);
  float sleeveEndT = smoothstep(0.62, 1.0, aUv.y);

  vec2 fromWristUv = (p - wristUv) * depthScale;
  // If reaching very high up on a tall portrait phone screen, gently lengthen ONLY along the longitudinal sleeve axis
  // (ribbed knit stretches naturally along its ribs without thinning across!)
  float estBottomY = uCenter.y + (wristPhys.y + 0.44 * uSize.y * cos(uForearmAngle));
  float extraReach = max(0.0, 1.04 - estBottomY);
  fromWristUv.y += sleeveEndT * extraReach / max(uSize.y, 0.2);

  vec2 armDeltaPhys = rotVec(vec2(fromWristUv.x * uSize.x * uAspect, fromWristUv.y * uSize.y), uForearmAngle);
  vec2 posArm = uCenter + vec2((wristPhys.x + armDeltaPhys.x) / uAspect, wristPhys.y + armDeltaPhys.y);

  vec2 finalStage = mix(posHand, posArm, armT);

  // Biomechanical fur-friction slip lag on distal fingers
  float fingerPadMask = smoothstep(0.34, 0.10, aUv.y);
  finalStage += uSlip * fingerPadMask * (1.0 - uGrip * 0.6);

  // Forearm rises gently in 3D from wrist (0) toward elbow (1), casting a progressively further & softer 3D shadow!
  float armElev = smoothstep(0.48, 1.0, aUv.y);
  if (uShadowPass > 0.5) {
    float hoverH = (1.0 - uPressure * 0.84) + armElev * 0.85;
    finalStage.x += (0.004 + 0.020 * hoverH) / uAspect;
    finalStage.y += 0.006 + 0.028 * hoverH;
  }

  vStagePos = finalStage;
  vFlexShade = clamp((avgCurl * 0.15 + uContourWrap * 0.15) * upperHand, 0.0, 0.28);
  vIsFingerPad = fingerPadMask;
  vArmElevation = armElev;

  gl_Position = vec4(finalStage.x * 2.0 - 1.0, 1.0 - finalStage.y * 2.0, 0.0, 1.0);
}
`,ot=`#version 300 es
precision highp float;

in vec2 vUv;
in vec2 vStagePos;
in float vFlexShade;
in float vIsFingerPad;
in float vArmElevation;

uniform sampler2D uTexPet;
uniform sampler2D uTexPress;
uniform sampler2D uTexGrip;
uniform sampler2D uTexFlip;
uniform sampler2D uFibreMap;
uniform sampler2D uCatTex;

uniform float uHasPress;
uniform float uHasGrip;
uniform float uIsPalmUp;
uniform float uPressBlend;
uniform float uGrip;
uniform float uPressure;
uniform float uShadowPass;
uniform float uAspect;
uniform float uTexAspect;
uniform float uSizeScale;
uniform float uChonkScale;
uniform float uMobileZoom;
uniform float uCenterU;

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 stageToCatUv(vec2 st) {
  float sc = max(0.72, uSizeScale) * uMobileZoom;
  float sy = max(0.72, uSizeScale) * (1.0 + (uChonkScale - 1.0) * 0.45) * uMobileZoom;
  return vec2((st.x - 0.5) / sc + uCenterU, ((st.y - 0.5) / sy) * (uTexAspect / uAspect) + 0.5);
}

vec4 blendStraight(vec4 a, vec4 b, float t) {
  float outA = mix(a.a, b.a, t);
  if (outA < 1e-4) return vec4(0.0);
  vec3 pm = mix(a.rgb * a.a, b.rgb * b.a, t);
  return vec4(pm / outA, outA);
}

vec4 sampleHandLod0(sampler2D tex, vec2 uv) {
  if (uv.y < 0.004 || uv.y > 0.999 || uv.x < 0.004 || uv.x > 0.996) return vec4(0.0);
  return textureLod(tex, uv, 0.0);
}

vec4 sampleBlendedHand(vec2 uv) {
  float borderMask = smoothstep(0.005, 0.03, uv.x) * smoothstep(0.995, 0.97, uv.x) * smoothstep(0.005, 0.03, uv.y);
  if (uIsPalmUp > 0.5) {
    return sampleHandLod0(uTexFlip, uv) * borderMask;
  }

  // Bidirectional fingertip UV correspondence (pet y_min=0.094, press y_min=0.163, grip y_min=0.186, knuckle pivot=0.37)
  // Aligns fingertips 1-to-1 across EVERY intermediate blend value + premultiplied-safe RGB mixing (zero grey ghosting!)
  float fingerZone = smoothstep(0.38, 0.08, uv.y);
  float p = (uHasPress > 0.5) ? smoothstep(0.03, 0.97, uPressBlend) : 0.0;
  float g = (uHasGrip > 0.5) ? smoothstep(0.03, 0.97, uGrip) : 0.0;

  // Target fingertip span from pivot y=0.37: pet=0.276, press=0.207, grip=0.184
  float baseSpan = mix(0.276, 0.207, p);
  float targetSpan = mix(baseSpan, 0.184, g);

  vec2 uvPet = uv;
  uvPet.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.276 / targetSpan), fingerZone);
  vec4 cBase = sampleHandLod0(uTexPet, uvPet);

  if (p > 0.01) {
    vec2 uvPress = uv;
    uvPress.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.207 / targetSpan), fingerZone);
    vec4 cPress = sampleHandLod0(uTexPress, uvPress);
    cBase = blendStraight(cBase, cPress, p);
  }
  if (g > 0.01) {
    vec2 uvGrip = uv;
    uvGrip.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.184 / targetSpan), fingerZone);
    vec4 cGrip = sampleHandLod0(uTexGrip, uvGrip);
    cBase = blendStraight(cBase, cGrip, g);
  }
  return cBase * borderMask;
}

void main() {
  vec2 catUv = clamp(stageToCatUv(vStagePos), vec2(0.002), vec2(0.998));
  vec4 catFibre = texture(uFibreMap, catUv);
  float catPile = catFibre.a;

  if (uShadowPass > 0.5) {
    // 3D Elevation + Cat-Dome Shadow: tight & crisp under fingertips on cat, progressively softer along rising sweater arm!
    float contactTightness = uPressure * (0.35 + 0.65 * catPile) * (1.0 - vArmElevation * 0.75);
    float blur = mix(0.026, 0.005, contactTightness);
    float a = 0.0;
    a += sampleBlendedHand(vUv).a * 0.24;
    a += sampleBlendedHand(vUv + vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv - vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0,  blur * 0.67)).a * 0.11;
    a += sampleBlendedHand(vUv - vec2( 0.0,  blur * 0.67)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( blur,  blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur,  blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2( blur, -blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur, -blur * 0.67) * 0.72).a * 0.08;

    float strengthOnCat = mix(0.18, 0.40, uPressure) * (1.0 - vArmElevation * 0.42);
    float strengthOnCloth = mix(0.11, 0.18, uPressure) * (1.0 - vArmElevation * 0.25);
    float shadowAlpha = a * mix(strengthOnCloth, strengthOnCat, catPile);
    if (shadowAlpha < 0.004) discard;

    vec3 shadowCol = mix(vec3(0.24, 0.18, 0.14), vec3(0.15, 0.09, 0.05), catPile);
    fragColor = vec4(shadowCol, shadowAlpha);
    return;
  }

  vec4 tex = sampleBlendedHand(vUv);
  if (tex.a < 0.015) discard;

  vec3 col = tex.rgb;
  float alpha = tex.a;

  col *= (1.0 - vFlexShade * 0.52);

  // Fur-to-skin optical contact immersion (subsurface fur bounce + outer fingertip cushion fur wisps)
  vec3 furUnder = texture(uCatTex, catUv).rgb;
  float contactSink = uPressure * catPile * vIsFingerPad;
  float rimFactor = smoothstep(0.98, 0.35, alpha);
  col = mix(col, col * (0.64 + 0.46 * furUnder), contactSink * (0.16 + 0.30 * rimFactor));
  col *= (1.0 - contactSink * rimFactor * 0.13);

  if (contactSink > 0.18 && alpha < 0.92) {
    vec2 lockDir = normalize((catFibre.gb * 2.0 - 1.0) + vec2(1e-4));
    vec2 perp = vec2(-lockDir.y, lockDir.x);
    vec2 furCoord = vec2(
      dot(vStagePos * vec2(uAspect, 1.0), lockDir) * 95.0,
      dot(vStagePos * vec2(uAspect, 1.0), perp) * 420.0
    );
    float wisps = vnoise(furCoord) * 0.65 + vnoise(furCoord * 2.1 + 7.3) * 0.35;
    float tuftMask = smoothstep(0.36, 0.82, wisps) * contactSink * smoothstep(0.92, 0.15, alpha);
    col = mix(col, furUnder * 1.04, tuftMask * 0.68);
    alpha *= (1.0 - tuftMask * 0.48);
  }

  fragColor = vec4(col, alpha);
}
`;function Fe(d,e,o){const t=d.createShader(e);if(d.shaderSource(t,o),d.compileShader(t),!d.getShaderParameter(t,d.COMPILE_STATUS))throw new Error(`Hand shader error: ${d.getShaderInfoLog(t)}`);return t}class rt{constructor(e){this.gl=e;const o=e.createProgram(),t=Fe(e,e.VERTEX_SHADER,st),a=Fe(e,e.FRAGMENT_SHADER,ot);if(e.attachShader(o,t),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(t),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`Hand link error: ${e.getProgramInfoLog(o)}`);this.prog=o;for(const c of["uTexPet","uTexPress","uTexGrip","uTexFlip","uFibreMap","uCatTex","uHasPress","uHasGrip","uCenter","uSize","uAngle","uForearmAngle","uRollCos","uIsPalmUp","uPressure","uPressBlend","uGrip","uSpread","uFingerCurl","uSlip","uContourWrap","uShadowPass","uAspect","uTexAspect","uSizeScale","uChonkScale","uMobileZoom","uCenterU"])this.u[c]=e.getUniformLocation(o,c);const r=[];for(let c=0;c<=be;c++)for(let l=0;l<=xe;l++)r.push(l/xe,c/be);const i=[],h=xe+1;for(let c=0;c<be;c++)for(let l=0;l<xe;l++){const v=c*h+l,f=v+1,m=v+h,p=m+1;i.push(v,f,m,m,f,p)}this.indexCount=i.length,this.vao=e.createVertexArray(),e.bindVertexArray(this.vao);const s=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,new Float32Array(r),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const n=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),e.STATIC_DRAW),e.bindVertexArray(null),this.texPet=this.loadHandTexture("./hands/hand-pet.png",()=>{this.petReady=!0}),this.texPress=this.loadHandTexture("./hands/hand-press.png",()=>{this.pressReady=!0}),this.texGrip=this.loadHandTexture("./hands/hand-grip.png",()=>{this.gripReady=!0}),this.texFlip=this.loadHandTexture("./hands/hand-flip.png",()=>{this.flipReady=!0})}prog;vao;indexCount;texPet;texPress;texGrip;texFlip;petReady=!1;pressReady=!1;gripReady=!1;flipReady=!1;u={};loadHandTexture(e,o){const t=this.gl,a=t.createTexture();t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Image;return r.decoding="async",r.onload=()=>{t.bindTexture(t.TEXTURE_2D,a),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),o()},r.src=e,a}renderHands(e,o,t,a,r,i,h,s,n,c,l=0,v=0){if(!this.petReady)return;const f=this.gl;f.useProgram(this.prog),f.bindVertexArray(this.vao),f.enable(f.BLEND),f.blendFunc(f.SRC_ALPHA,f.ONE_MINUS_SRC_ALPHA);const m=(p,S,P)=>{f.activeTexture(f.TEXTURE0+p),f.bindTexture(f.TEXTURE_2D,S),f.uniform1i(P,p)};m(0,this.texPet,this.u.uTexPet),m(1,this.texPress,this.u.uTexPress),m(2,this.texGrip,this.u.uTexGrip),m(3,this.texFlip,this.u.uTexFlip),m(4,a,this.u.uFibreMap),m(5,t,this.u.uCatTex),f.uniform1f(this.u.uHasPress,this.pressReady?1:0),f.uniform1f(this.u.uHasGrip,this.gripReady?1:0),f.uniform1f(this.u.uAspect,o),f.uniform1f(this.u.uTexAspect,r),f.uniform1f(this.u.uSizeScale,i),f.uniform1f(this.u.uChonkScale,h),f.uniform1f(this.u.uMobileZoom,s),f.uniform1f(this.u.uCenterU,n);for(const p of e){if(!p.active)continue;const S=p.palmFacing,P=S<0&&this.flipReady,A=Math.max(.24,Math.min(1,Math.abs(S)*1.12)),M=o<1?.43:.58,y=M/Math.max(o,.55),R=M*1.5,k=p.wristAngle*.36+(p.x-.58)*.22,U=p.pressure*Math.max(0,Math.min(1,(.48-p.y)*4.5)),w=.5+.5*Math.sin(c*22),x=p.scritchEnergy>.32?Math.min(1,(p.scritchEnergy-.32)*1.6*(.45+.55*w)):0,F=p.pressure>.35&&p.speed<.32?1:0,g=.55+.45*Math.sin(v),B=F*Math.max(0,l-.32)*g*95e-5,O=Math.sin(c*164)*B,G=Math.cos(c*164*1.03)*B;f.uniform2f(this.u.uCenter,p.x+O,p.y+G),f.uniform2f(this.u.uSize,y,R),f.uniform1f(this.u.uAngle,p.wristAngle),f.uniform1f(this.u.uForearmAngle,k),f.uniform1f(this.u.uRollCos,A),f.uniform1f(this.u.uIsPalmUp,P?1:0),f.uniform1f(this.u.uPressure,p.pressure),f.uniform1f(this.u.uPressBlend,x),f.uniform1f(this.u.uGrip,p.gripAmount),f.uniform1f(this.u.uSpread,p.fingerSpread),f.uniform1fv(this.u.uFingerCurl,p.fingerCurls),f.uniform2f(this.u.uSlip,p.slipX,p.slipY),f.uniform1f(this.u.uContourWrap,U),f.uniform1f(this.u.uShadowPass,1),f.drawElements(f.TRIANGLES,this.indexCount,f.UNSIGNED_SHORT,0),f.uniform1f(this.u.uShadowPass,0),f.drawElements(f.TRIANGLES,this.indexCount,f.UNSIGNED_SHORT,0)}f.disable(f.BLEND),f.bindVertexArray(null)}}const Le=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`,nt=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexBack;
uniform sampler2D uTexBelly;
uniform sampler2D uTexBellyBliss;
uniform sampler2D uTexBellyTrap;
uniform sampler2D uFibreBack;
uniform sampler2D uFibreBelly;
uniform sampler2D uFurState;   // 84x52 physical fur grid: R=height(0.25=rest), G=partX, B=partY, A=press
uniform sampler2D uSkinState;  // 84x52 BareSkin loose-hide grid: R=slideX, G=slideY, B=foldLight, A=sleek

uniform float uHasBlissTex;
uniform float uHasTrapTex;
uniform float uHasFibreBack;
uniform float uHasFibreBelly;

uniform vec2 uResolution;
uniform float uAspect;
uniform vec2 uBackTexAspect;
uniform float uPhotoMode; // 0 = studio_photo, 1 = real_photo
uniform float uTime;
uniform float uDarkTheme;

uniform float uFlip;
uniform float uBliss;
uniform float uPurr;
uniform float uBellyTrap;
uniform float uKnead;
uniform float uChinEcstasy;
uniform float uRumpLift;
uniform float uNoseSquish;
uniform float uHeadTilt;
uniform float uHeadLift;
uniform float uEarFlat;
uniform vec2 uEarTwitch;
uniform vec2 uTailStretch;
uniform vec4 uPawFront; // (dx0, dy0, dx1, dy1) for front paws
uniform vec4 uPawHind;  // (dx2, dy2, dx3, dy3) for hind paws
uniform float uBreathPhase;
uniform float uBlinkPulse;
uniform vec2 uGazePhoto; // hand/gaze target in photo UV space
uniform float uSizeScale;
uniform float uChonkScale;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 rotAround(vec2 p, vec2 c, float ang) {
  vec2 d = p - c;
  float cs = cos(ang), sn = sin(ang);
  return c + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);
}

vec2 mapStageToPhoto(vec2 st, float texAspect, float photoMode, float isBellySide) {
  float sc = max(0.72, uSizeScale);
  float sy = sc * (1.0 + (uChonkScale - 1.0) * 0.45);
  // Generous cozy close-up zoom on mobile portrait screens so the cat feels big & huggable!
  float mobileZoom = mix(1.16, 1.0, smoothstep(0.55, 1.12, uAspect));
  float centerU = mix(0.53, 0.50, smoothstep(0.55, 1.12, uAspect));
  vec2 c = vec2((st.x - 0.5) / (sc * mobileZoom), (st.y - 0.5) / (sy * mobileZoom));

  if (photoMode < 0.5) {
    c.y *= (texAspect / uAspect);
    return c + vec2(centerU, 0.5);
  } else {
    vec2 focus = isBellySide > 0.5 ? vec2(0.45, 0.48) : vec2(0.62, 0.44);
    if (uAspect >= texAspect) {
      c.y *= (texAspect / uAspect);
    } else {
      c.x *= (uAspect / texAspect);
    }
    return c + focus;
  }
}

vec3 sampleStudioExtended(sampler2D tex, vec2 uv) {
  // Wide invisible vertical feather inside pure empty linen margins [0..0.16] & [0.84..1.0] (cat lives in [0.24..0.76])
  float fy = smoothstep(-0.01, 0.16, uv.y) * smoothstep(1.01, 0.84, uv.y);
  float fx = smoothstep(-0.01, 0.05, uv.x) * smoothstep(1.01, 0.95, uv.x);
  float feather = fx * fy;

  vec3 imgCol = texture(tex, clamp(uv, vec2(0.003), vec2(0.997))).rgb;
  if (feather > 0.996) return imgCol;

  // 6-point quadratic edge-matched linen lighting (100% seamless infinite cloth on tall iPhone screens!)
  vec3 tL = texture(tex, vec2(0.06, 0.04)).rgb;
  vec3 tM = texture(tex, vec2(0.50, 0.04)).rgb;
  vec3 tR = texture(tex, vec2(0.94, 0.04)).rgb;
  vec3 bL = texture(tex, vec2(0.06, 0.96)).rgb;
  vec3 bM = texture(tex, vec2(0.50, 0.96)).rgb;
  vec3 bR = texture(tex, vec2(0.94, 0.96)).rgb;

  vec2 g = clamp(uv, vec2(0.0), vec2(1.0));
  float ix = g.x;
  vec3 topRow = (1.0 - ix) * (1.0 - ix) * tL + 2.0 * (1.0 - ix) * ix * tM + ix * ix * tR;
  vec3 botRow = (1.0 - ix) * (1.0 - ix) * bL + 2.0 * (1.0 - ix) * ix * bM + ix * ix * bR;
  vec3 baseLinen = mix(topRow, botRow, g.y);

  // Subtle isotropic woven linen texture matching studio cloth
  float wx = sin(uv.x * 780.0) * 0.5 + 0.5;
  float wy = sin(uv.y * 780.0) * 0.5 + 0.5;
  float micro = (vnoise(uv * 118.0) - 0.5) * 0.018 + (wx * 0.5 + wy * 0.5 - 0.5) * 0.0065;
  float macro = (vnoise(uv * vec2(5.5, 4.5)) - 0.5) * 0.022;
  return mix(baseLinen + vec3(micro + macro), imgCol, feather);
}

vec2 warpAnatomicalBack(vec2 uv) {
  vec2 p = uv;
  // Breathing + subtle purr micro-vibration
  float breath = sin(uBreathPhase) * (0.015 + 0.010 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0010;
  vec2 dTorso = p - vec2(0.51, 0.52);
  p -= dTorso * breath * exp(-dot(dTorso / vec2(0.24, 0.20), dTorso / vec2(0.24, 0.20)));

  // Rump bongo-pat elevator butt + subtle rump pull when tail is tugged!
  vec2 dRump = p - vec2(0.61, 0.50);
  float wRump = exp(-dot(dRump / vec2(0.16, 0.18), dRump / vec2(0.16, 0.18)));
  p.y += (uRumpLift * 0.055 - uTailStretch.y * 0.12) * wRump;
  p.x -= uTailStretch.x * 0.16 * wRump;
  p -= dRump * (uRumpLift * 0.08 * wRump);

  // Grab-able tucked front white loaf paw at (0.325, 0.605)!
  float wLoafPaw = exp(-dot((p - vec2(0.325, 0.605)) / vec2(0.075, 0.085), (p - vec2(0.325, 0.605)) / vec2(0.075, 0.085)));
  p -= uPawFront.xy * wLoafPaw;

  // Head tilt & ear twitches
  vec2 headC = vec2(0.25, 0.48);
  float wHead = exp(-dot((p - headC) / vec2(0.14, 0.18), (p - headC) / vec2(0.14, 0.18)));
  p = mix(p, rotAround(p, headC, -uHeadTilt * 0.16), wHead);
  p.x -= uHeadLift * 0.011 * wHead;

  float wEarL = exp(-dot((p - vec2(0.265, 0.365)) / vec2(0.06, 0.07), (p - vec2(0.265, 0.365)) / vec2(0.06, 0.07)));
  float wEarR = exp(-dot((p - vec2(0.275, 0.575)) / vec2(0.06, 0.07), (p - vec2(0.275, 0.575)) / vec2(0.06, 0.07)));
  p += vec2(-(uEarFlat * 0.022 + uEarTwitch.x * 0.022), uEarFlat * 0.015) * wEarL;
  p += vec2(-(uEarFlat * 0.022 + uEarTwitch.y * 0.022), -uEarFlat * 0.015) * wEarR;

  // Tail swish + elastic pinch-pull stretch!
  float tailT = smoothstep(0.69, 0.93, p.x);
  float wTail = tailT * exp(-pow((p.y - 0.51) / 0.19, 2.0));
  float swish = sin(uTime * mix(1.65, 0.92, uBliss) - tailT * 2.1) * (0.026 + 0.032 * uRumpLift);
  p.x -= uTailStretch.x * 0.55 * wTail;
  p.y -= (swish + uTailStretch.y * 0.58 - uRumpLift * 0.04) * wTail;
  return p;
}

vec2 warpAnatomicalBelly(vec2 uv) {
  vec2 p = uv;
  float breath = sin(uBreathPhase) * (0.019 + 0.011 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0012;
  vec2 dBelly = p - vec2(0.49, 0.52);
  p -= dBelly * breath * exp(-dot(dBelly / vec2(0.23, 0.22), dBelly / vec2(0.23, 0.22)));

  vec2 headC = vec2(0.235, 0.49);
  float wHead = exp(-dot((p - headC) / vec2(0.145, 0.185), (p - headC) / vec2(0.145, 0.185)));
  p = mix(p, rotAround(p, headC, -uHeadTilt * 0.20), wHead);
  p.x -= (uChinEcstasy * 0.015 + uHeadLift * 0.012) * wHead;

  // Living Real-Photo Eye Gaze Tracking: subtly shift iris/pupils toward your hand!
  if (uBellyTrap < 0.05) {
    vec2 eye1 = vec2(0.232, 0.458);
    vec2 eye2 = vec2(0.206, 0.542);
    float wE1 = smoothstep(0.022, 0.005, length(p - eye1));
    float wE2 = smoothstep(0.022, 0.005, length(p - eye2));
    float wIris = max(wE1, wE2);
    if (wIris > 0.005) {
      vec2 gazeDir = clamp((uGazePhoto - vec2(0.23, 0.50)) * 0.022, vec2(-0.0046), vec2(0.0046));
      p -= gazeDir * wIris;
    }
  }

  // Boopable pink nose squish
  vec2 dNose = p - vec2(0.246, 0.524);
  p += dNose * (uNoseSquish * 0.24 * exp(-dot(dNose / 0.048, dNose / 0.048)));

  // Kneading ("踩奶") & Bunny-Kick ("抱手踹脚") limb warps!
  float trapAmt = smoothstep(0.0, 0.35, uBellyTrap);
  float kneadL = sin(uTime * 4.5) * uKnead * 0.019;
  float kneadR = sin(uTime * 4.5 + 3.14159) * uKnead * 0.019;
  float kickL = sin(uTime * 22.0) * trapAmt * 0.045;
  float kickR = sin(uTime * 22.0 + 3.14159) * trapAmt * 0.045;

  float wFL = exp(-dot((p - vec2(0.386, 0.442)) / vec2(0.088, 0.105), (p - vec2(0.386, 0.442)) / vec2(0.088, 0.105)));
  float wFR = exp(-dot((p - vec2(0.376, 0.618)) / vec2(0.088, 0.105), (p - vec2(0.376, 0.618)) / vec2(0.088, 0.105)));
  p += (vec2(kneadL * 0.6 - trapAmt * 0.020,  kneadL - trapAmt * 0.036) - uPawFront.xy) * wFL;
  p += (vec2(kneadR * 0.6 - trapAmt * 0.020, -kneadR + trapAmt * 0.036) - uPawFront.zw) * wFR;

  float wHL = exp(-dot((p - vec2(0.668, 0.388)) / vec2(0.098, 0.115), (p - vec2(0.668, 0.388)) / vec2(0.098, 0.115)));
  float wHR = exp(-dot((p - vec2(0.678, 0.686)) / vec2(0.098, 0.115), (p - vec2(0.678, 0.686)) / vec2(0.098, 0.115)));
  p += (vec2(kickL, -abs(kickL) * 0.55) - uPawHind.xy) * wHL;
  p += (vec2(kickR,  abs(kickR) * 0.55) - uPawHind.zw) * wHR;

  // Subtle hip follow-through when pulling tail or hind feet!
  vec2 dHip = p - vec2(0.63, 0.52);
  float wHip = exp(-dot(dHip / vec2(0.15, 0.18), dHip / vec2(0.15, 0.18)));
  p -= (uTailStretch * 0.16 + (uPawHind.xy + uPawHind.zw) * 0.18) * wHip;

  float tailT = smoothstep(0.71, 0.94, p.x);
  float wTail = tailT * exp(-pow((p.y - 0.52) / 0.20, 2.0));
  float swish = sin(uTime * (trapAmt > 0.1 ? 6.4 : 1.15) - tailT * 2.0) * (0.026 + 0.034 * trapAmt);
  p.x -= uTailStretch.x * 0.52 * wTail;
  p.y -= (swish + uTailStretch.y * 0.55) * wTail;
  return p;
}

vec2 warpRealPhoto(vec2 uv, float isBelly) {
  vec2 p = uv;
  if (isBelly > 0.5) {
    float breath = sin(uBreathPhase) * (0.021 + 0.011 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0013;
    vec2 dB = p - vec2(0.38, 0.63);
    p -= dB * breath * exp(-dot(dB / vec2(0.16, 0.22), dB / vec2(0.16, 0.22)));
    vec2 hC = vec2(0.52, 0.40);
    float wH = exp(-dot((p - hC) / vec2(0.14, 0.17), (p - hC) / vec2(0.14, 0.17)));
    p = mix(p, rotAround(p, hC, uHeadTilt * 0.18), wH);
    vec2 dN = p - vec2(0.515, 0.370);
    p += dN * (uNoseSquish * 0.25 * exp(-dot(dN / 0.055, dN / 0.055)));
    float trapAmt = smoothstep(0.0, 0.35, uBellyTrap);
    float k1 = sin(uTime * 4.6) * uKnead * 0.022 + sin(uTime * 22.0) * trapAmt * 0.048;
    float k2 = sin(uTime * 4.6 + 3.14) * uKnead * 0.022 + sin(uTime * 22.0 + 3.14) * trapAmt * 0.048;
    p += vec2(k1, k1 * 0.45) * exp(-dot((p - vec2(0.28, 0.28)) / vec2(0.10, 0.09), (p - vec2(0.28, 0.28)) / vec2(0.10, 0.09)));
    p += vec2(k2, -k2 * 0.45) * exp(-dot((p - vec2(0.25, 0.42)) / vec2(0.10, 0.09), (p - vec2(0.25, 0.42)) / vec2(0.10, 0.09)));
  } else {
    float breath = sin(uBreathPhase) * 0.015;
    vec2 hC = vec2(0.65, 0.35);
    float wH = exp(-dot((p - hC) / vec2(0.28, 0.28), (p - hC) / vec2(0.28, 0.28)));
    p -= (p - hC) * breath * wH;
    p = mix(p, rotAround(p, hC, uHeadTilt * 0.15), wH);
    vec2 dN = p - vec2(0.595, 0.375);
    p += dN * (uNoseSquish * 0.26 * exp(-dot(dN / 0.072, dN / 0.072)));
  }
  return p;
}

/**
 * Evaluates true photorealistic fur optics for a given photo side:
 *  - Shifts INDIVIDUAL real photographic hair locks along their extracted lock vector!
 *  - Separates parting crevices between fingertips, exposing warm fluffy undercoat roots!
 *  - Applies real cat-coat nap-reversal velvet shading (sleek glossy with-grain vs bright fluffy ruffled against-grain)!
 *  - Applies BareSkin elastic hide-rolling wave & ridge lighting!
 */
vec3 shadeRealFur(
  sampler2D tex,
  sampler2D fibreTex,
  float hasFibre,
  vec2 uvBase,
  float isStudio,
  float isBelly,
  out float outPile
) {
  vec2 uvClamp = clamp(uvBase, vec2(0.002), vec2(0.998));

  // Sample real image-extracted Hair-Lock & Fibre Map!
  vec4 fibre = hasFibre > 0.5 ? texture(fibreTex, uvClamp) : vec4(0.5, 0.5, 0.5, 0.8);
  float crest = fibre.r * 2.0 - 1.0;        // +1 bright lock ridge, -1 deep furrow between hairs
  vec2 lockVec = fibre.gb * 2.0 - 1.0;      // real tuft travel & splay vector
  float pile = fibre.a;                     // 0 on beige linen cloth, 0.4..1.0 on real cat fur!
  outPile = pile;

  // Sample 84x52 physical fur-pile & loose-skin wave simulation!
  vec4 fur = texture(uFurState, uvClamp);
  vec4 skin = texture(uSkinState, uvClamp);

  float lift = max(0.0, (fur.r - 0.25) / 0.75);  // underdamped spring-lifted pile [0..1]
  float sleek = max(0.0, (0.25 - fur.r) / 0.25); // with-grain sleek combed alignment [0..1]
  vec2 partVec = fur.gb * 2.0 - 1.0;             // per-fingertip lateral parting splay
  float press = fur.a;                           // plush fingertip depression

  vec2 skinSlide = (skin.rg - 0.5) / 16.0;
  float skinFoldLight = (skin.b - 0.5) / 1.6;

  // 1. TRUE 3-LAYER REAL-PHOTO SHELL PARALLAX FUR PARTING (zero Liquify blur, zero fake lines!)
  // Layer 0: Deep roots & warm fluffy undercoat exposed inside parted gaps
  // Layer 1: Mid-shaft hair clumps parting sideways around each fingertip
  // Layer 2: Lifted photographic hair-lock crests shifting over shadowed roots beneath!
  float bellyFluff = isBelly > 0.5 ? 1.38 : 1.08;
  vec2 lockOffset = lockVec * vec2(0.025, 0.042) * lift * pile * bellyFluff;
  vec2 partOffset = partVec * vec2(0.017, 0.028) * (0.28 + 0.72 * lift) * pile * bellyFluff;
  vec2 baseUv = uvBase - skinSlide * pile;

  vec2 rootUv = baseUv - partOffset * 0.20;
  vec2 midUv  = baseUv - partOffset * 0.62 + lockOffset * 0.52;
  vec2 tipUv  = baseUv - partOffset * 1.05 + lockOffset * 1.05;

  vec3 rootCol = isStudio > 0.5
    ? sampleStudioExtended(tex, rootUv)
    : texture(tex, clamp(rootUv, vec2(0.002), vec2(0.998))).rgb;

  vec3 midCol = isStudio > 0.5
    ? sampleStudioExtended(tex, midUv)
    : texture(tex, clamp(midUv, vec2(0.002), vec2(0.998))).rgb;

  vec3 tipCol = isStudio > 0.5
    ? sampleStudioExtended(tex, tipUv)
    : texture(tex, clamp(tipUv, vec2(0.002), vec2(0.998))).rgb;

  // Sample photographic hair-lock crests at mid & tip layers so ONLY real hair locks lift over roots!
  float midCrest = hasFibre > 0.5 ? (texture(fibreTex, clamp(midUv, vec2(0.002), vec2(0.998))).r * 2.0 - 1.0) : crest;
  float tipCrest = hasFibre > 0.5 ? (texture(fibreTex, clamp(tipUv, vec2(0.002), vec2(0.998))).r * 2.0 - 1.0) : crest;

  // Blend pixel-locked blissful/playful expressions + autonomous living slow-blinks!
  if (isStudio > 0.5 && isBelly > 0.5) {
    if (uHasBlissTex > 0.5) {
      float blissBlend = smoothstep(0.42, 0.84, uBliss) * (1.0 - smoothstep(0.0, 0.28, uBellyTrap));
      blissBlend = max(blissBlend, uChinEcstasy * 0.92);
      // Local eye-region mask for autonomous natural slow blinks even when resting!
      float eyeSocket1 = smoothstep(0.048, 0.018, length(uvBase - vec2(0.232, 0.458)));
      float eyeSocket2 = smoothstep(0.048, 0.018, length(uvBase - vec2(0.206, 0.542)));
      float localBlink = uBlinkPulse * max(eyeSocket1, eyeSocket2) * (1.0 - smoothstep(0.0, 0.25, uBellyTrap));
      float totalClosed = max(blissBlend, localBlink);
      if (totalClosed > 0.01) {
        vec3 bCol = sampleStudioExtended(uTexBellyBliss, midUv);
        rootCol = mix(rootCol, bCol, totalClosed);
        midCol = mix(midCol, bCol, totalClosed);
        tipCol = mix(tipCol, bCol, totalClosed);
      }
    }
    if (uHasTrapTex > 0.5 && uBellyTrap > 0.02) {
      float tAmt = smoothstep(0.0, 0.30, uBellyTrap);
      vec3 tCol = sampleStudioExtended(uTexBellyTrap, midUv);
      rootCol = mix(rootCol, tCol, tAmt);
      midCol = mix(midCol, tCol, tAmt);
      tipCol = mix(tipCol, tCol, tAmt);
    }
  }

  if (pile < 0.01) return midCol;

  float activity = clamp(lift * 1.15 + length(partVec) * 0.52, 0.0, 1.0) * pile;

  // Deep parted furrow shadow + warm plush undercoat base
  // On bright white belly fur (luma > 0.62), subsurface light scatters warm cream-champagne & rosy skin warmth (never cool ash-grey!)
  float valley = smoothstep(0.18, -0.78, crest);
  float baseLuma = dot(rootCol, vec3(0.299, 0.587, 0.114));
  float whiteFurMask = smoothstep(0.62, 0.88, baseLuma);
  vec3 undercoat = min(vec3(1.0), rootCol * 1.12 + vec3(0.04, 0.032, 0.024));
  vec3 bellySkinWarmth = mix(undercoat, vec3(0.97, 0.88, 0.84), isBelly * whiteFurMask * smoothstep(0.22, 0.85, lift) * 0.42);
  vec3 valleyShade = mix(
    vec3(1.0 - activity * (0.15 + 0.26 * valley)),
    vec3(1.0) - activity * (0.09 + 0.21 * valley) * vec3(0.62, 0.84, 1.06),
    whiteFurMask
  );
  vec3 deepBase = mix(rootCol, bellySkinWarmth, activity * 0.44) * valleyShade;

  // Composite Layer 1 (mid locks) over deep roots using photographic strand mask
  float midCover = mix(1.0, smoothstep(-0.48, 0.32, midCrest), activity * 0.88);
  vec3 col = mix(deepBase, midCol * (1.0 + activity * 0.05), midCover);

  // Composite Layer 2 (sunlit lifted hair tips!) over Layer 1 — real 3D fluffy separation!
  float tipCover = smoothstep(-0.08, 0.68, tipCrest) * activity * 0.84;
  vec3 sunlitTip = tipCol * (1.06 + 0.14 * lift) + vec3(0.045, 0.040, 0.032) * lift;
  col = mix(col, sunlitTip, tipCover);

  // 2. TRUE CAT-FUR NAP-REVERSAL VELVET OPTICS (顺毛丝滑光泽 vs 逆毛蓬松提亮!)
  float againstNapBright = lift * pile * (0.065 + 0.085 * max(tipCrest, 0.0));
  col += (col * 0.45 + vec3(0.09, 0.082, 0.072)) * againstNapBright;

  // With-grain sleek petting flattens hairs into a rich, smooth satin sheen!
  float withNapSleek = sleek * pile;
  col *= (1.0 - withNapSleek * 0.06 * (1.0 - max(crest, 0.0) * 0.85));
  col += vec3(0.075, 0.068, 0.058) * withNapSleek * smoothstep(0.08, 0.85, crest);

  // 3. BARESKIN LOOSE-HIDE ROLLING RIDGE LIGHTING!
  col *= (1.0 + skinFoldLight * pile * 0.72);

  // 4. PLUSH FUR CUSHION INDENTATION & SOFT PILLOW BULGE AROUND FINGERS!
  // Sample spatial pressure gradient so fur directly under fingers depresses & shades deeper,
  // while the surrounding 5mm fur rim puffs UP and catches top-left daylight!
  float pR = texture(uFurState, clamp(uvClamp + vec2(0.012, 0.0), 0.0, 1.0)).a;
  float pL = texture(uFurState, clamp(uvClamp - vec2(0.012, 0.0), 0.0, 1.0)).a;
  float pD = texture(uFurState, clamp(uvClamp + vec2(0.0, 0.018), 0.0, 1.0)).a;
  float pU = texture(uFurState, clamp(uvClamp - vec2(0.0, 0.018), 0.0, 1.0)).a;
  vec2 pGrad = vec2(pR - pL, pD - pU);
  // Top-left light hits the puffed-up fur cushion slope facing (-0.6, -0.8)!
  float cushionSlope = max(-0.22, dot(pGrad, vec2(0.62, 0.78)));
  float cushionRing = clamp((0.25 * (pR + pL + pD + pU) - press * 0.85) * 2.4, 0.0, 1.0);
  vec3 pressTint = mix(vec3(0.16), vec3(0.08, 0.12, 0.16), whiteFurMask);
  col *= (vec3(1.0) - press * pile * pressTint + vec3(cushionSlope * pile * 0.34));
  col += (col * 0.35 + vec3(0.06, 0.055, 0.048)) * cushionRing * pile * 0.45;

  return col;
}

void main() {
  vec2 st = vec2(vUv.x, 1.0 - vUv.y);

  // 3D-Feel Flip Roll transform!
  float flipC = clamp(uFlip, 0.0, 1.0);
  float rollPeak = sin(flipC * 3.14159265);
  float bellyMix = smoothstep(0.42, 0.58, flipC);

  vec2 stRoll = st;
  float squashY = mix(1.0, max(0.32, abs(cos(flipC * 3.14159265))), 0.62);
  stRoll.y = 0.5 + (stRoll.y - 0.5) / squashY + rollPeak * 0.032;

  vec2 uvBackRaw = mapStageToPhoto(stRoll, uBackTexAspect.x, uPhotoMode, 0.0);
  vec2 uvBellyRaw = mapStageToPhoto(stRoll, uBackTexAspect.y, uPhotoMode, 1.0);

  vec2 uvBack = uPhotoMode < 0.5 ? warpAnatomicalBack(uvBackRaw) : warpRealPhoto(uvBackRaw, 0.0);
  vec2 uvBelly = uPhotoMode < 0.5 ? warpAnatomicalBelly(uvBellyRaw) : warpRealPhoto(uvBellyRaw, 1.0);

  float isStudio = uPhotoMode < 0.5 ? 1.0 : 0.0;
  float pileBack = 0.0;
  float pileBelly = 0.0;

  vec3 col = vec3(0.0);
  float catPile = 0.0;
  if (bellyMix < 0.005) {
    col = shadeRealFur(uTexBack, uFibreBack, uHasFibreBack, uvBack, isStudio, 0.0, pileBack);
    catPile = pileBack;
  } else if (bellyMix > 0.995) {
    col = shadeRealFur(uTexBelly, uFibreBelly, uHasFibreBelly, uvBelly, isStudio, 1.0, pileBelly);
    catPile = pileBelly;
  } else {
    vec3 cB = shadeRealFur(uTexBack, uFibreBack, uHasFibreBack, uvBack, isStudio, 0.0, pileBack);
    vec3 cF = shadeRealFur(uTexBelly, uFibreBelly, uHasFibreBelly, uvBelly, isStudio, 1.0, pileBelly);
    col = mix(cB, cF, bellyMix);
    catPile = mix(pileBack, pileBelly, bellyMix);
  }

  // Rolling turn shadow during Back <-> Belly flip
  col *= (1.0 - rollPeak * 0.16 * catPile);

  // Gentle rosy cheek warmth at peak bliss / chin scritch
  float blushAmt = clamp((uBliss - 0.52) * 0.75 + uChinEcstasy * 0.75, 0.0, 0.75);
  if (blushAmt > 0.02) {
    vec2 bCenter = uPhotoMode < 0.5
      ? vec2(0.265, 0.50)
      : (bellyMix > 0.5 ? vec2(0.49, 0.42) : vec2(0.62, 0.45));
    vec2 bUv = mix(uvBack, uvBelly, bellyMix);
    float bMask = smoothstep(0.095, 0.02, length((bUv - bCenter) * vec2(1.1, 0.9)));
    float showBlush = uPhotoMode < 0.5 ? bellyMix : 1.0;
    col = mix(col, col * vec3(1.06, 0.88, 0.88) + vec3(0.06, 0.01, 0.015), bMask * blushAmt * showBlush * 0.48);
  }

  // Cozy night-mode moonlight grading
  if (uDarkTheme > 0.01) {
    vec3 nightCloth = col * vec3(0.46, 0.51, 0.63) + vec3(0.015, 0.022, 0.042);
    vec3 nightCat = col * vec3(0.78, 0.76, 0.80);
    col = mix(col, mix(nightCloth, nightCat, catPile * 0.78), uDarkTheme);
  }

  float vig = smoothstep(1.24, 0.30, length((st - vec2(0.5)) * vec2(1.05, 1.0)));
  col *= mix(0.90, 1.01, vig);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`,lt=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uFurState;
uniform sampler2D uSkinState;
uniform vec2 uResolution;
uniform float uAspect;
uniform float uTime;
uniform float uDarkTheme;

uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;
uniform vec3 uColorBelly;
uniform vec3 uColorAccent;
uniform vec3 uColorPink;
uniform vec3 uEyeColor;
uniform float uPatternType;
uniform float uFluff;
uniform float uSheen;

uniform float uFlip;
uniform float uBliss;
uniform float uPurr;
uniform float uBellyTrap;
uniform float uKnead;
uniform float uChinEcstasy;
uniform float uRumpLift;
uniform float uNoseSquish;
uniform float uHeadTilt;
uniform float uHeadLift;
uniform float uEyeOpen;
uniform float uPupilDilation;
uniform vec2 uGaze;
uniform float uEarFlat;
uniform vec2 uEarTwitch;
uniform vec2 uTailStretch;
uniform vec4 uPawFront; // (dx0, dy0, dx1, dy1) for front paws
uniform vec4 uPawHind;  // (dx2, dy2, dx3, dy3) for hind paws
uniform float uBreathPhase;
uniform float uBlinkPulse;
uniform vec2 uGazePhoto; // hand/gaze target in photo UV space
uniform float uSizeScale;
uniform float uChonkScale;
uniform vec2 uHandPos;
uniform float uHandActive;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5; mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = m * p * 2.02 + vec2(13.7, 29.1); a *= 0.5; }
  return v;
}
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float sdSegment(vec2 p, vec2 a, vec2 b, out float t) { vec2 pa = p - a, ba = b - a; t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0); return length(pa - ba * t); }
float sdCapsule(vec2 p, vec2 a, vec2 b, float r1, float r2) { float t; return sdSegment(p, a, b, t) - mix(r1, r2, t); }
float sdEllipseApprox(vec2 p, vec2 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-5); }
vec2 rot2(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float sdCatEar(vec2 p, float w, float h, float r) {
  p.x = abs(p.x); vec2 a = vec2(w, 0.0), b = vec2(0.0, h); float t; float d = sdSegment(p, a, b, t);
  float inside = ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0.0 && p.y >= 0.0) ? -1.0 : 1.0;
  if (p.y < 0.0) d = min(d, length(vec2(max(p.x - w, 0.0), p.y)));
  return inside * d - r;
}
float furStrands(vec2 p, vec2 dir, float scale, float fluff) {
  vec2 t = normalize(dir + vec2(1e-5, 0.0)), n = vec2(-t.y, t.x);
  vec2 fp = vec2(dot(p, t) * (scale * 0.22), dot(p, n) * (scale * 2.15));
  float s = vnoise(fp) * 0.52 + vnoise(fp * 2.15 + vec2(7.3, 19.4)) * 0.33 + vnoise(fp * 4.4 + vec2(31.2, 5.8)) * 0.15;
  float cl = vnoise(vec2(dot(p, t) * (scale * 0.14), dot(p, n) * (scale * 0.65)));
  return mix(s, s * 0.65 + cl * 0.35, fluff * 0.65);
}

struct CatAnatomy { float dTotal, dTorso, dHead, dEars, dInnerEar, dTail, dPaws, dToeBeans, tailT; vec2 tailTan, headLocal, torsoLocal; vec2 pawCenters[4]; };

CatAnatomy evalCat(vec2 pRaw, float flipC, float rollPeak, float fitScale) {
  CatAnatomy a;
  float breath = sin(uBreathPhase) * (0.012 + 0.008 * uBliss);
  vec2 p = pRaw / fitScale;
  p.y += rollPeak * 0.032;
  p.y /= (1.0 - 0.14 * rollPeak);
  p.x /= (1.0 + 0.06 * rollPeak);

  float chonk = uChonkScale;
  vec2 tp = p - vec2(0.03, 0.0);
  a.torsoLocal = tp;
  float dChest = sdEllipseApprox(tp - vec2(-0.07, 0.0), vec2(0.24 * (1.0 + breath * 0.7), (0.168 + 0.016 * flipC) * chonk * (1.0 + breath * 1.15)));
  float rumpScale = 1.0 + uRumpLift * 0.14 * (1.0 - flipC);
  float dRump = sdEllipseApprox(tp - vec2(0.145, -uRumpLift * 0.042 * (1.0 - flipC)), vec2(0.20 * rumpScale, (0.175 + 0.014 * flipC) * chonk * rumpScale));
  a.dTorso = smin(dChest, dRump, 0.14);

  vec2 headCenter = vec2(-0.345 + uHeadLift * 0.012, -0.004 + uHeadTilt * 0.026);
  vec2 hp = rot2(p - headCenter, uHeadTilt * 0.36);
  a.headLocal = hp;
  a.dHead = smin(sdEllipseApprox(hp, vec2(0.148, 0.156)), min(length(hp - vec2(0.012, -0.072)) - 0.098, length(hp - vec2(0.012, 0.072)) - 0.098), 0.055);
  a.dHead = smin(a.dHead, sdEllipseApprox(hp - vec2(mix(-0.078, 0.042, flipC), 0.0), vec2(0.076, 0.070)), 0.045);

  float earSplay = mix(0.24, 0.44, flipC) + uEarFlat * 0.42;
  float earScale = 1.0 - uEarFlat * 0.12;
  float earX = mix(0.012, -0.048, flipC) + uEarFlat * 0.022;
  vec2 eL = rot2(hp - vec2(earX, -0.104), -(1.72 - earSplay - uEarTwitch.x * 0.24));
  vec2 eR = rot2(hp - vec2(earX,  0.104),  (1.72 - earSplay - uEarTwitch.y * 0.24));
  a.dEars = min(sdCatEar(vec2(eL.x, -eL.y), 0.058 * earScale, 0.122 * earScale, 0.018), sdCatEar(vec2(eR.x, eR.y), 0.058 * earScale, 0.122 * earScale, 0.018));
  a.dInnerEar = min(sdCatEar(vec2(eL.x, -eL.y - 0.016), 0.032 * earScale, 0.078 * earScale, 0.010), sdCatEar(vec2(eR.x, eR.y - 0.016), 0.032 * earScale, 0.078 * earScale, 0.010));

  float swish = sin(uTime * (uBellyTrap > 0.05 ? 6.2 : 1.2)) * (uBellyTrap > 0.05 ? 0.12 : 0.068 + 0.045 * uRumpLift);
  vec2 t0 = vec2(0.32, -uRumpLift * 0.035 * (1.0 - flipC));
  vec2 t1 = t0 + vec2(0.16 + uTailStretch.x * 0.55, swish * 0.65 + uTailStretch.y * 0.55);
  vec2 t2 = t1 + vec2(0.18 + uTailStretch.x * 0.75, swish * 0.95 + uTailStretch.y * 0.75);
  float ts0, ts1;
  float dt0 = sdSegment(p, t0, t1, ts0) - mix(0.050, 0.042, ts0);
  float dt1 = sdSegment(p, t1, t2, ts1) - mix(0.042, 0.031, ts1);
  a.dTail = smin(dt0, dt1, 0.03);
  a.tailT = dt0 < dt1 ? ts0 * 0.5 : 0.5 + ts1 * 0.5;
  a.tailTan = normalize(dt0 < dt1 ? (t1 - t0) : (t2 - t1));

  float pawVis = smoothstep(0.18, 0.85, flipC);
  float trapAmt = smoothstep(0.0, 0.45, uBellyTrap) * pawVis;
  float kneadL = sin(uTime * 4.4) * 0.5 + 0.5, kneadR = sin(uTime * 4.4 + 3.14159) * 0.5 + 0.5;
  float kickL = sin(uTime * 21.0) * trapAmt, kickR = sin(uTime * 21.0 + 3.14159) * trapAmt;
  vec2 flTip = mix(vec2(-0.15, -0.105 * chonk), vec2(-0.115 - kneadL * 0.032 * uKnead, -0.185 * chonk + kneadL * 0.036 * uKnead), pawVis);
  vec2 frTip = mix(vec2(-0.15,  0.105 * chonk), vec2(-0.115 - kneadR * 0.032 * uKnead,  0.185 * chonk - kneadR * 0.036 * uKnead), pawVis);
  vec2 hlTip = mix(vec2(0.18, -0.115 * chonk), vec2(0.255 - kickL * 0.068, -0.205 * chonk + abs(kickL) * 0.042), pawVis);
  vec2 hrTip = mix(vec2(0.18,  0.115 * chonk), vec2(0.255 - kickR * 0.068,  0.205 * chonk - abs(kickR) * 0.042), pawVis);
  a.pawCenters[0] = flTip; a.pawCenters[1] = frTip; a.pawCenters[2] = hlTip; a.pawCenters[3] = hrTip;
  float pawR = mix(0.036, 0.056, pawVis);
  a.dPaws = min(min(sdCapsule(p, vec2(-0.16, -0.145 * chonk), flTip, 0.052, pawR), sdCapsule(p, vec2(-0.16, 0.145 * chonk), frTip, 0.052, pawR)),
                min(sdCapsule(p, vec2(0.21, -0.155 * chonk), hlTip, 0.062, pawR * 1.06), sdCapsule(p, vec2(0.21, 0.155 * chonk), hrTip, 0.062, pawR * 1.06)));
  float dBeans = 1e5;
  if (pawVis > 0.15) {
    for (int i = 0; i < 4; i++) {
      vec2 q = p - a.pawCenters[i];
      float mainPad = sdEllipseApprox(q - vec2(0.008, 0.0), vec2(0.019, 0.022));
      float b1 = length(q - vec2(-0.018, -0.022)) - 0.0095, b2 = length(q - vec2(-0.025, -0.007)) - 0.010;
      float b3 = length(q - vec2(-0.025,  0.007)) - 0.010, b4 = length(q - vec2(-0.018,  0.022)) - 0.0095;
      dBeans = min(dBeans, min(mainPad, min(min(b1, b2), min(b3, b4))));
    }
  }
  a.dToeBeans = dBeans;
  a.dTotal = smin(smin(smin(a.dTorso, a.dHead, 0.065), a.dEars, 0.022), smin(a.dTail, a.dPaws, 0.036), 0.032);
  return a;
}

vec3 evalCoatColor(vec2 p, CatAnatomy a, float flipC) {
  float bellyZone = smoothstep(0.24, 0.82, flipC) * smoothstep(0.21 * uChonkScale, 0.03, abs(p.y)) * smoothstep(-0.28, -0.10, p.x) * smoothstep(0.32, 0.14, p.x);
  vec3 col = uColorPrimary;
  int pat = int(uPatternType + 0.5);
  if (pat == 0) {
    float warp = (fbm(p * 6.5) - 0.5) * 0.075;
    float stripes = smoothstep(0.18, 0.72, sin((p.x + warp * 1.45 - abs(p.y) * 0.35) * 36.0));
    col = mix(uColorPrimary, uColorSecondary, stripes * 0.78 * (1.0 - bellyZone * 0.72));
    col = mix(col, uColorBelly, bellyZone * 0.85);
  } else if (pat == 1) {
    col = mix(uColorPrimary + (fbm(p * 5.0) - 0.5) * 0.06, uColorBelly, bellyZone * 0.55);
  } else if (pat == 2) {
    col = mix(uColorPrimary, uColorAccent, smoothstep(0.50, 0.58, fbm(p * 3.8 + vec2(1.4, 2.8))) * (1.0 - bellyZone * 0.88));
    col = mix(col, uColorSecondary, smoothstep(0.54, 0.62, fbm(p * 4.1 + vec2(9.2, 4.7))) * (1.0 - bellyZone * 0.92));
    col = mix(col, uColorBelly, bellyZone * 0.92);
  } else if (pat == 3) {
    col = mix(uColorPrimary, uColorBelly, max(bellyZone * 0.95, smoothstep(0.02, -0.015, a.dPaws) * 0.9));
  } else {
    float darkPt = max(max(smoothstep(0.14, 0.04, length(a.headLocal)), smoothstep(0.045, -0.015, a.dEars)), smoothstep(0.05, -0.015, a.dTail - a.dTorso) * smoothstep(0.08, 0.55, a.tailT));
    col = mix(mix(uColorPrimary, uColorSecondary, darkPt), uColorBelly, bellyZone * 0.82);
  }
  return mix(col, mix(uColorPink, uColorBelly, 0.25), smoothstep(0.008, -0.012, a.dInnerEar) * mix(0.28, 0.92, flipC));
}

void main() {
  vec2 st = vec2(vUv.x, 1.0 - vUv.y);
  float fitScale = min(1.0, uAspect / 1.38);
  vec2 p = (st - vec2(0.49, 0.52)) * vec2(uAspect, 1.0) / uSizeScale;
  float flipC = clamp(uFlip, 0.0, 1.0);
  float rollPeak = sin(flipC * 3.14159265);

  vec4 fur = texture(uFurState, st);
  vec4 skin = texture(uSkinState, st);
  float lift = max(0.0, (fur.r - 0.25) / 0.75);
  float sleek = max(0.0, (0.25 - fur.r) / 0.25);
  vec2 partVec = fur.gb * 2.0 - 1.0;
  float press = fur.a;
  vec2 skinSlide = (skin.rg - 0.5) / 16.0;

  CatAnatomy cat = evalCat(p - skinSlide * 0.5, flipC, rollPeak, fitScale);
  vec3 bg = mix(vec3(0.875, 0.812, 0.722), vec3(0.115, 0.145, 0.205), uDarkTheme) + (fbm(st * vec2(4.5, 3.2)) - 0.5) * 0.04;
  float shadow = smoothstep(0.095, -0.035, evalCat(p + vec2(-0.022, -0.030), flipC, rollPeak, fitScale).dTotal);
  bg *= (1.0 - shadow * 0.26);

  vec2 pCat = p / fitScale;
  vec2 hairDir = normalize(mix(vec2(1.0, pCat.y * 0.8), partVec + vec2(0.2, 0.0), clamp(length(partVec) * 1.3, 0.0, 0.9)));
  float strand = furStrands(pCat - partVec * 0.04, hairDir, 46.0, uFluff);
  float dFurry = cat.dTotal + (strand - 0.5) * (0.012 + 0.016 * uFluff);
  float bodyAlpha = smoothstep(0.004, -0.004, dFurry);
  if (bodyAlpha < 0.002) { fragColor = vec4(bg, 1.0); return; }

  vec3 coat = evalCoatColor(pCat, cat, flipC);
  float depthIn = clamp(-cat.dTotal / 0.16, 0.0, 1.0);
  float diff = 0.52 + 0.48 * depthIn;
  vec3 lit = coat * diff * (1.0 + (strand - 0.5) * (0.18 + 0.35 * lift));
  lit += (lit * 0.45 + vec3(0.10)) * lift * smoothstep(0.35, 0.85, strand);
  lit *= (1.0 - lift * smoothstep(0.45, 0.12, strand) * 0.28 - press * 0.15 + sleek * 0.06);

  // Toe beans + expressive face in belly view
  float pawVis = smoothstep(0.24, 0.84, flipC);
  lit = mix(lit, uColorPink * diff, smoothstep(0.003, -0.002, cat.dToeBeans) * pawVis * 0.92);
  float faceVis = smoothstep(0.34, 0.82, flipC);
  if (faceVis > 0.01) {
    vec2 hp = cat.headLocal;
    for (int side = -1; side <= 1; side += 2) {
      vec2 ep = rot2(hp - vec2(-0.024, float(side) * 0.056), -float(side) * 0.14);
      if (uEyeOpen > 0.22) {
        float dEye = sdEllipseApprox(ep, vec2(mix(0.005, 0.028, uEyeOpen), 0.030));
        float mEye = smoothstep(0.002, -0.003, dEye);
        if (mEye > 0.01) {
          vec3 eCol = mix(uEyeColor * 1.1, vec3(0.03), smoothstep(0.002, -0.002, sdEllipseApprox(ep, vec2(0.021, mix(0.006, 0.021, uPupilDilation)))));
          eCol = mix(eCol, vec3(1.0), smoothstep(0.006, 0.002, length(ep - vec2(-0.008, -0.008))));
          lit = mix(lit, eCol, mEye * faceVis);
        }
      } else {
        float dArc = abs(ep.x + ep.y * ep.y * 14.0 - 0.006) + max(0.0, abs(ep.y) - 0.028) * 1.6;
        lit = mix(lit, vec3(0.14, 0.10, 0.09), smoothstep(0.005, 0.0015, dArc) * faceVis * 0.88);
      }
    }
    vec2 np = hp - vec2(0.024, 0.0);
    lit = mix(lit, uColorPink, smoothstep(0.003, -0.002, sdEllipseApprox(np, vec2(0.015, 0.021))) * faceVis);
  }

  fragColor = vec4(clamp(mix(bg, lit, bodyAlpha), 0.0, 1.0), 1.0);
}
`;function _e(d,e,o){const t=d.createShader(e);if(!t)throw new Error("Unable to allocate WebGL2 shader");if(d.shaderSource(t,o),d.compileShader(t),!d.getShaderParameter(t,d.COMPILE_STATUS)){const a=d.getShaderInfoLog(t)||"Unknown shader compile error";throw d.deleteShader(t),new Error(`Shader compile error:
${a}`)}return t}function De(d,e,o){const t=_e(d,d.VERTEX_SHADER,e),a=_e(d,d.FRAGMENT_SHADER,o),r=d.createProgram();if(!r)throw new Error("Unable to allocate WebGL2 program");if(d.attachShader(r,t),d.attachShader(r,a),d.linkProgram(r),d.deleteShader(t),d.deleteShader(a),!d.getProgramParameter(r,d.LINK_STATUS)){const i=d.getProgramInfoLog(r)||"Unknown link error";throw d.deleteProgram(r),new Error(`Program link error:
${i}`)}return r}class ct{constructor(e){this.canvas=e;const o=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!o)throw new Error("WebGL2 is required for the fur simulation renderer.");this.gl=o,this.vao=o.createVertexArray(),this.photoProg=De(o,Le,nt),this.procProg=De(o,Le,lt),this.cacheUniforms(),this.furStateTex=this.createGridTexture(this.furGrid.cols,this.furGrid.rows,this.furGrid.furTexData),this.skinStateTex=this.createGridTexture(this.furGrid.cols,this.furGrid.rows,this.furGrid.skinTexData),this.guardHairPass=new at(o),this.handRenderer=new rt(o),this.studioBack=this.loadCoatAsset("./cats/demo-back.jpg",16/9,"back",!1,!0),this.studioBelly=this.loadCoatAsset("./cats/demo-belly.jpg",16/9,"belly",!1,!0),this.studioBellyBliss=this.loadCoatAsset("./cats/demo-belly-bliss.jpg",16/9,"belly",!1,!1),this.studioBellyTrap=this.loadCoatAsset("./cats/demo-belly-trap.jpg",16/9,"belly",!1,!1),this.realBelly=this.loadCoatAsset("./cats/real-belly.jpg",1170/731,"belly",!0,!0),this.realFace=this.loadCoatAsset("./cats/real-face.jpg",801/900,"back",!0,!0)}gl;vao;photoProg;procProg;photoU={};procU={};furGrid=new Je;furStateTex;skinStateTex;guardHairPass;handRenderer;studioBack;studioBelly;studioBellyBliss;studioBellyTrap;realBelly;realFace;createGridTexture(e,o,t){const a=this.gl,r=a.createTexture();return a.bindTexture(a.TEXTURE_2D,r),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,e,o,0,a.RGBA,a.UNSIGNED_BYTE,t),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),r}loadCoatAsset(e,o,t,a,r){const i=this.gl,h=i.createTexture();i.bindTexture(i.TEXTURE_2D,h),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array([225,213,195,255])),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);const s=i.createTexture();i.bindTexture(i.TEXTURE_2D,s),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array([128,128,128,200])),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);const n={tex:h,fibreTex:s,aspect:o,ready:!1,fibreReady:!1,analysed:null},c=new Image;return c.decoding="async",c.onload=()=>{c.naturalWidth<16||(i.bindTexture(i.TEXTURE_2D,h),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,c),i.generateMipmap(i.TEXTURE_2D),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),n.aspect=c.naturalWidth/Math.max(c.naturalHeight,1),n.ready=!0,r&&setTimeout(()=>{const l=Qe(c,t,a);i.bindTexture(i.TEXTURE_2D,s),i.pixelStorei(i.UNPACK_ALIGNMENT,1),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,l.width,l.height,0,i.RGBA,i.UNSIGNED_BYTE,l.fibrePixels),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),n.analysed=l,n.fibreReady=!0},0))},c.src=e,n}cacheUniforms(){const e=this.gl;for(const o of["uTexBack","uTexBelly","uTexBellyBliss","uTexBellyTrap","uFibreBack","uFibreBelly","uFurState","uSkinState","uHasBlissTex","uHasTrapTex","uHasFibreBack","uHasFibreBelly","uResolution","uAspect","uBackTexAspect","uPhotoMode","uTime","uDarkTheme","uFlip","uBliss","uPurr","uBellyTrap","uKnead","uChinEcstasy","uRumpLift","uNoseSquish","uHeadTilt","uHeadLift","uEarFlat","uEarTwitch","uTailStretch","uPawFront","uPawHind","uBreathPhase","uBlinkPulse","uGazePhoto","uSizeScale","uChonkScale"])this.photoU[o]=e.getUniformLocation(this.photoProg,o);for(const o of["uFurState","uSkinState","uResolution","uAspect","uTime","uDarkTheme","uColorPrimary","uColorSecondary","uColorBelly","uColorAccent","uColorPink","uEyeColor","uPatternType","uFluff","uSheen","uFlip","uBliss","uPurr","uBellyTrap","uKnead","uChinEcstasy","uRumpLift","uNoseSquish","uHeadTilt","uHeadLift","uEyeOpen","uPupilDilation","uGaze","uEarFlat","uEarTwitch","uTailStretch","uBreathPhase","uSizeScale","uChonkScale","uHandPos","uHandActive"])this.procU[o]=e.getUniformLocation(this.procProg,o)}clearFurField(){this.furGrid.clear()}resize(e,o,t=Math.min(window.devicePixelRatio||1,2)){const a=Math.max(2,Math.round(e*t)),r=Math.max(2,Math.round(o*t));(this.canvas.width!==a||this.canvas.height!==r)&&(this.canvas.width=a,this.canvas.height=r)}mobileZoomAndCenter(e){const o=Math.max(0,Math.min(1,(e-.55)/.5700000000000001)),t=o*o*(3-2*o);return{zoom:1.16+(1-1.16)*t,centerU:.53+(.5-.53)*t}}stageToPhoto(e,o,t,a,r,i,h,s){const n=Math.max(.72,h),c=n*(1+(s-1)*.45),{zoom:l,centerU:v}=this.mobileZoomAndCenter(t);let f=(e-.5)/(n*l),m=(o-.5)/(c*l);if(r){const p=i?.45:.62,S=i?.48:.44;return t>=a?m*=a/t:f*=t/a,{u:f+p,v:m+S}}else return m*=a/t,{u:f+v,v:m+.5}}photoToStage(e,o,t,a,r,i,h,s){const n=Math.max(.72,h),c=n*(1+(s-1)*.45),{zoom:l,centerU:v}=this.mobileZoomAndCenter(t);if(r){const f=i?.45:.62,m=i?.48:.44;return t>=a?{x:(e-f)*(n*l)+.5,y:(o-m)*(t/a)*(c*l)+.5}:{x:(e-f)*(a/t)*(n*l)+.5,y:(o-m)*(c*l)+.5}}else return{x:(e-v)*(n*l)+.5,y:(o-.5)*(t/a)*(c*l)+.5}}buildPhotoPads(e,o,t,a,r,i,h,s,n){const c=[],l=(y,R)=>s?{u:y,v:R}:this.stageToPhoto(y,R,o,t,a,r,i,h),v=Math.max(.72,i),{zoom:f}=this.mobileZoomAndCenter(o),m=s?1:t/o/(v*f),p=s?1:1/(v*f),S=o<1?.43:.58,P=S/Math.max(o,.55),A=S*1.5,M=[[-.14,.068],[-.11,-.068],[-.03,-.102],[.06,-.088],[.17,-.034]];for(const y of e){if(!y.active||y.pressure<.05)continue;const R=Math.cos(y.wristAngle),k=Math.sin(y.wristAngle),U=l(y.x,y.y);if(c.push({u:U.u,v:U.v,vx:y.vx*p,vy:y.vy*m,radius:.072,pressure:y.pressure*.85,scritch:y.scritchEnergy,isPalm:!0}),y.source==="webcam")for(const w of y.fingertips){if(w.pressure<.08)continue;const x=l(w.x,w.y);c.push({u:x.u,v:x.v,vx:w.vx*p,vy:w.vy*m,radius:.032,pressure:w.pressure,scritch:y.scritchEnergy,isPalm:!1})}else if(n){const w=(y.fingerSpread-.45)*.065;for(let x=0;x<5;x++){const F=y.gesture==="point"?x===1?1:0:y.gesture==="pinch"?x<=1?1:.2:1;if(F<.1)continue;let g=M[x][0]+(x-2)*w,B=M[x][1]+y.fingerCurls[x]*.065;g*=.95*P,B*=.95*A;const O=R*(g*o)-k*B,G=k*(g*o)+R*B,L=y.x+O/o,V=y.y+G,I=l(L,V);c.push({u:I.u,v:I.v,vx:y.vx*p,vy:y.vy*m,radius:.028,pressure:y.pressure*F,scritch:y.scritchEnergy,isPalm:!1})}}else{const w=[[0,0],[-.024,-.012],[.024,-.012]];for(let x=0;x<w.length;x++){const F=y.x+w[x][0],g=y.y+w[x][1],B=l(F,g);c.push({u:B.u,v:B.v,vx:y.vx*p,vy:y.vy*m,radius:x===0?.036:.026,pressure:y.pressure*(x===0?1:.82),scritch:y.scritchEnergy,isPalm:!1})}}}return c}render(e,o,t,a,r,i,h=!0){const s=this.gl,n=this.canvas.width,c=this.canvas.height,l=n/Math.max(c,1),v=t.flipProgress>.5,f=a.renderMode==="real_photo",m=a.renderMode==="studio_photo"&&this.studioBack.ready||a.renderMode==="real_photo"&&this.realBelly.ready,p=f?v?this.realBelly:this.realFace:v?this.studioBelly:this.studioBack,S=p.aspect,P=this.buildPhotoPads(r,l,S,f,v,t.sizeScale,t.chonkScale,!m,h);if(this.furGrid.step(e,v?"belly":"back",f,P,.75+a.fluff*.65),s.bindTexture(s.TEXTURE_2D,this.furStateTex),s.texSubImage2D(s.TEXTURE_2D,0,0,0,this.furGrid.cols,this.furGrid.rows,s.RGBA,s.UNSIGNED_BYTE,this.furGrid.furTexData),s.bindTexture(s.TEXTURE_2D,this.skinStateTex),s.texSubImage2D(s.TEXTURE_2D,0,0,0,this.furGrid.cols,this.furGrid.rows,s.RGBA,s.UNSIGNED_BYTE,this.furGrid.skinTexData),s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,n,c),s.bindVertexArray(this.vao),m){const R=f?this.realFace:this.studioBack,k=f?this.realBelly:this.studioBelly;s.useProgram(this.photoProg);const U=(F,g,B)=>{s.activeTexture(s.TEXTURE0+F),s.bindTexture(s.TEXTURE_2D,g),s.uniform1i(B,F)};U(0,R.tex,this.photoU.uTexBack),U(1,k.tex,this.photoU.uTexBelly),U(2,this.studioBellyBliss.tex,this.photoU.uTexBellyBliss),U(3,this.studioBellyTrap.tex,this.photoU.uTexBellyTrap),U(4,R.fibreTex,this.photoU.uFibreBack),U(5,k.fibreTex,this.photoU.uFibreBelly),U(6,this.furStateTex,this.photoU.uFurState),U(7,this.skinStateTex,this.photoU.uSkinState),s.uniform1f(this.photoU.uHasBlissTex,!f&&this.studioBellyBliss.ready?1:0),s.uniform1f(this.photoU.uHasTrapTex,!f&&this.studioBellyTrap.ready?1:0),s.uniform1f(this.photoU.uHasFibreBack,R.fibreReady?1:0),s.uniform1f(this.photoU.uHasFibreBelly,k.fibreReady?1:0),s.uniform2f(this.photoU.uResolution,n,c),s.uniform1f(this.photoU.uAspect,l),s.uniform2f(this.photoU.uBackTexAspect,R.aspect,k.aspect),s.uniform1f(this.photoU.uPhotoMode,f?1:0),s.uniform1f(this.photoU.uTime,o),s.uniform1f(this.photoU.uDarkTheme,i?1:0),s.uniform1f(this.photoU.uFlip,t.flipProgress),s.uniform1f(this.photoU.uBliss,t.bliss),s.uniform1f(this.photoU.uPurr,t.purrLevel),s.uniform1f(this.photoU.uBellyTrap,t.bellyTrapTime),s.uniform1f(this.photoU.uKnead,t.kneadAmount),s.uniform1f(this.photoU.uChinEcstasy,t.chinEcstasy),s.uniform1f(this.photoU.uRumpLift,t.rumpLift),s.uniform1f(this.photoU.uNoseSquish,t.noseSquish),s.uniform1f(this.photoU.uHeadTilt,t.headTilt),s.uniform1f(this.photoU.uHeadLift,t.headLift),s.uniform1f(this.photoU.uEarFlat,t.earFlat),s.uniform2f(this.photoU.uEarTwitch,t.earTwitchL,t.earTwitchR),s.uniform2f(this.photoU.uTailStretch,t.tailStretchX,t.tailStretchY);const w=t.pawOffsets;s.uniform4f(this.photoU.uPawFront,w[0],w[1],w[2],w[3]),s.uniform4f(this.photoU.uPawHind,w[4],w[5],w[6],w[7]),s.uniform1f(this.photoU.uBreathPhase,t.breathPhase),s.uniform1f(this.photoU.uBlinkPulse,t.blinkPulse);const x=this.stageToPhoto(t.gazeX,t.gazeY,l,k.aspect,f,!0,t.sizeScale,t.chonkScale);s.uniform2f(this.photoU.uGazePhoto,x.u,x.v),s.uniform1f(this.photoU.uSizeScale,t.sizeScale),s.uniform1f(this.photoU.uChonkScale,t.chonkScale),s.drawArrays(s.TRIANGLES,0,3)}else{const R=r.find(k=>k.active);s.useProgram(this.procProg),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,this.furStateTex),s.uniform1i(this.procU.uFurState,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,this.skinStateTex),s.uniform1i(this.procU.uSkinState,1),s.uniform2f(this.procU.uResolution,n,c),s.uniform1f(this.procU.uAspect,l),s.uniform1f(this.procU.uTime,o),s.uniform1f(this.procU.uDarkTheme,i?1:0),s.uniform3fv(this.procU.uColorPrimary,a.primary),s.uniform3fv(this.procU.uColorSecondary,a.secondary),s.uniform3fv(this.procU.uColorBelly,a.belly),s.uniform3fv(this.procU.uColorAccent,a.accent),s.uniform3fv(this.procU.uColorPink,a.pink),s.uniform3fv(this.procU.uEyeColor,a.eyeColor),s.uniform1f(this.procU.uPatternType,a.patternType),s.uniform1f(this.procU.uFluff,a.fluff),s.uniform1f(this.procU.uSheen,a.sheen),s.uniform1f(this.procU.uFlip,t.flipProgress),s.uniform1f(this.procU.uBliss,t.bliss),s.uniform1f(this.procU.uPurr,t.purrLevel),s.uniform1f(this.procU.uBellyTrap,t.bellyTrapTime),s.uniform1f(this.procU.uKnead,t.kneadAmount),s.uniform1f(this.procU.uChinEcstasy,t.chinEcstasy),s.uniform1f(this.procU.uRumpLift,t.rumpLift),s.uniform1f(this.procU.uNoseSquish,t.noseSquish),s.uniform1f(this.procU.uHeadTilt,t.headTilt),s.uniform1f(this.procU.uHeadLift,t.headLift),s.uniform1f(this.procU.uEyeOpen,t.eyeOpen),s.uniform1f(this.procU.uPupilDilation,t.pupilDilation),s.uniform2f(this.procU.uGaze,t.gazeX,t.gazeY),s.uniform1f(this.procU.uEarFlat,t.earFlat),s.uniform2f(this.procU.uEarTwitch,t.earTwitchL,t.earTwitchR),s.uniform2f(this.procU.uTailStretch,t.tailStretchX,t.tailStretchY),s.uniform1f(this.procU.uBreathPhase,t.breathPhase),s.uniform1f(this.procU.uSizeScale,t.sizeScale),s.uniform1f(this.procU.uChonkScale,t.chonkScale),s.uniform2f(this.procU.uHandPos,R?R.x:.5,R?R.y:.5),s.uniform1f(this.procU.uHandActive,R?1:0),s.drawArrays(s.TRIANGLES,0,3)}s.bindVertexArray(null);const A=Math.sin(Math.max(0,Math.min(1,t.flipProgress))*Math.PI);m&&p.analysed&&(this.guardHairPass.prepare(p.analysed.guardHairs,this.furGrid,(R,k)=>this.photoToStage(R,k,l,S,f,v,t.sizeScale,t.chonkScale),l,o,A,i),this.guardHairPass.drawUnderHand());const{zoom:M,centerU:y}=this.mobileZoomAndCenter(l);h&&this.handRenderer.renderHands(r,l,p.tex,p.fibreTex,S,t.sizeScale,t.chonkScale,M,y,o,t.purrLevel,t.breathPhase)}}const Ge=[{id:"demo",name:"橘白主子",labelEn:"Demo Cat (Studio)",swatchCss:"radial-gradient(circle at 35% 35%, #f7e6cf, #e39a54 68%, #b7682c)",swatchImg:"./cats/avatar.jpg",renderMode:"studio_photo",primary:[.88,.57,.29],secondary:[.66,.34,.14],belly:[.98,.96,.92],accent:[.94,.72,.44],pink:[.94,.63,.62],eyeColor:[.58,.64,.34],patternType:0,fluff:.65,sheen:.72},{id:"real",name:"原图实拍",labelEn:"Original Photo",swatchCss:"radial-gradient(circle at 35% 35%, #fff5e8, #d89b6a 70%, #6e4f3b)",swatchImg:"./cats/real-belly.jpg",renderMode:"real_photo",primary:[.88,.57,.29],secondary:[.66,.34,.14],belly:[.98,.96,.92],accent:[.94,.72,.44],pink:[.94,.63,.62],eyeColor:[.58,.64,.34],patternType:0,fluff:.62,sheen:.65},{id:"mugi",name:"橘猫",labelEn:"Orange Tabby",swatchCss:"radial-gradient(circle at 35% 35%, #f4be7e, #d9823b 62%, #b25c22)",renderMode:"procedural",primary:[.87,.56,.28],secondary:[.64,.31,.12],belly:[.97,.89,.77],accent:[.93,.7,.42],pink:[.93,.62,.6],eyeColor:[.76,.56,.16],patternType:0,fluff:.55,sheen:.62},{id:"kuro",name:"黑猫",labelEn:"Black Cat",swatchCss:"radial-gradient(circle at 32% 30%, #4a454a, #211f24 62%, #111014)",renderMode:"procedural",primary:[.15,.145,.165],secondary:[.085,.082,.095],belly:[.22,.205,.23],accent:[.28,.25,.27],pink:[.42,.31,.34],eyeColor:[.78,.68,.22],patternType:1,fluff:.48,sheen:.88},{id:"hana",name:"三花",labelEn:"Calico",swatchCss:"conic-gradient(from 40deg, #f8f2e8 0 42%, #dd7e36 42% 72%, #332722 72% 100%)",renderMode:"procedural",primary:[.95,.92,.87],secondary:[.22,.17,.15],belly:[.98,.96,.92],accent:[.85,.47,.19],pink:[.94,.64,.65],eyeColor:[.56,.66,.28],patternType:2,fluff:.56,sheen:.58},{id:"hachi",name:"奶牛猫",labelEn:"Tuxedo",swatchCss:"linear-gradient(145deg, #222126 0 54%, #f5f1ea 54% 100%)",renderMode:"procedural",primary:[.16,.155,.175],secondary:[.09,.09,.11],belly:[.96,.94,.9],accent:[.95,.93,.89],pink:[.93,.63,.66],eyeColor:[.44,.72,.38],patternType:3,fluff:.5,sheen:.76},{id:"saba",name:"银渐层",labelEn:"Silver Tabby",swatchCss:"radial-gradient(circle at 35% 35%, #d5d8dc, #8d939c 62%, #50555d)",renderMode:"procedural",primary:[.68,.7,.73],secondary:[.3,.32,.36],belly:[.92,.92,.93],accent:[.8,.81,.84],pink:[.84,.58,.6],eyeColor:[.46,.74,.56],patternType:0,fluff:.64,sheen:.66},{id:"ragdoll",name:"布偶",labelEn:"Ragdoll",swatchCss:"radial-gradient(circle at 38% 36%, #fbf6ee 0 46%, #a68d79 75%, #5b473b)",renderMode:"procedural",primary:[.95,.92,.87],secondary:[.36,.27,.22],belly:[.99,.97,.94],accent:[.64,.52,.43],pink:[.94,.66,.68],eyeColor:[.28,.58,.9],patternType:4,fluff:.95,sheen:.72},{id:"shiro",name:"白猫",labelEn:"White Cat",swatchCss:"radial-gradient(circle at 35% 30%, #ffffff, #efeae2 68%, #d9cfc3)",renderMode:"procedural",primary:[.96,.945,.92],secondary:[.88,.85,.81],belly:[.99,.985,.97],accent:[.93,.9,.87],pink:[.96,.69,.71],eyeColor:[.35,.66,.88],patternType:1,fluff:.74,sheen:.6},{id:"siam",name:"暹罗",labelEn:"Siamese",swatchCss:"radial-gradient(circle at 35% 35%, #f0e1cb 0 45%, #8a6c56 72%, #3d2c23)",renderMode:"procedural",primary:[.91,.84,.74],secondary:[.25,.18,.14],belly:[.95,.9,.82],accent:[.54,.41,.32],pink:[.64,.44,.43],eyeColor:[.24,.62,.94],patternType:4,fluff:.34,sheen:.84}];function ht(d){return Ge.find(e=>e.id===d)??Ge[0]}class He{constructor(e=1.8,o=.085,t=2.2){this.minCutoff=e,this.beta=o,this.dCutoff=t}xPrev=0;dxPrev=0;initialized=!1;reset(e){e!==void 0?(this.xPrev=e,this.dxPrev=0,this.initialized=!0):(this.initialized=!1,this.dxPrev=0)}alpha(e,o){return 1/(1+1/(2*Math.PI*Math.max(e,1e-4))/Math.max(o,1e-4))}filter(e,o){if(!this.initialized)return this.xPrev=e,this.dxPrev=0,this.initialized=!0,{value:e,velocity:0};const t=Math.max(.002,Math.min(o,.12)),a=(e-this.xPrev)/t,r=this.alpha(this.dCutoff,t),i=r*a+(1-r)*this.dxPrev,h=this.minCutoff+this.beta*Math.abs(i),s=this.alpha(h,t),n=s*e+(1-s)*this.xPrev;return this.xPrev=n,this.dxPrev=i,{value:n,velocity:i}}get value(){return this.xPrev}get velocity(){return this.dxPrev}}class Ve{fx;fy;constructor(e=1.8,o=.085,t=2.2){this.fx=new He(e,o,t),this.fy=new He(e,o,t)}reset(e,o){this.fx.reset(e),this.fy.reset(o)}filter(e,o,t,a=0,r=.055){const i=this.fx.filter(e,t),h=this.fy.filter(o,t);let s=i.value,n=h.value;if(a>0){const c=Math.max(-r,Math.min(r,i.velocity*a)),l=Math.max(-r,Math.min(r,h.velocity*a));s=Math.max(-.08,Math.min(1.08,i.value+c)),n=Math.max(-.08,Math.min(1.08,h.value+l))}return{x:s,y:n,rawX:i.value,rawY:h.value,vx:i.velocity,vy:h.velocity}}}function Q(d,e,o){return Math.max(e,Math.min(o,d))}function Ie(d){return{id:d,active:!1,source:"pointer",handedness:"Right",x:.5,y:.5,rawX:.5,rawY:.5,vx:0,vy:0,speed:0,pressure:0,depthScale:.5,palmFacing:1,flipCue:0,openness:.92,pinchStrength:0,scritchEnergy:0,fingerCurls:[.08,.08,.08,.1,.12],fingerSpread:.58,wristAngle:-.08,gripAmount:0,slipX:0,slipY:0,gesture:"open",landmarks:[],fingertips:[0,1,2,3,4].map(()=>({x:.5,y:.5,vx:0,vy:0,pressure:0})),lastSeenMs:0}}class ut{slots=new Map;hoverSlot=null;lastFlipMs=0;lastTouchType="mouse";retractHand=null;retractTimer=0;flipHandTimer=0;liveRollPreview=0;wheelAccumY=0;wheelLastMs=0;queuedEvents=[];get rollPreview(){return this.liveRollPreview}get isTouchMode(){return this.lastTouchType==="touch"}applyTouchLift(e,o,t){if(t!=="touch")return{x:e,y:o};const a=.012*Q((o-.12)/.35,.15,1);return{x:e,y:Q(o-a,.04,.96)}}getOrCreateSlot(e,o,t,a,r){let i=this.slots.get(e);return i||(i={pointerId:e,pointerType:o,filter:new Ve(5.5,.25,5),hand:Ie(e),pressed:!1,over:!0,startX:t,startY:a,startMs:r,startZone:"none",moved:!1,swipedFlip:!1,prevVx:0,prevVy:0,wiggleEnergy:0,slipX:0,slipY:0,lastMs:r,shiftKey:!1,rightClick:!1},i.filter.reset(t,a),this.slots.set(e,i)),i}onPointerDown(e,o,t,a,r,i,h){const s=performance.now();if(this.lastTouchType=o==="touch"?"touch":"mouse",this.retractTimer=0,this.retractHand=null,!this.slots.has(e)&&this.slots.size>=2)return;const{x:n,y:c}=this.applyTouchLift(t,a,o),l=this.getOrCreateSlot(e,o,n,c,s);l.pointerType=o,l.pressed=!0,l.over=!0,l.startX=t,l.startY=a,l.startMs=s,l.startZone=i(n,c),l.moved=!1,l.swipedFlip=!1,l.shiftKey=!!h?.shiftKey,l.rightClick=!!h?.rightClick,l.filter.reset(n,c),this.hoverSlot&&o==="mouse"&&(l.hand.wristAngle=this.hoverSlot.hand.wristAngle),this.updateSlotKinematics(l,n,c,s),r==="back"&&l.startZone==="rump"?this.queuedEvents.push({type:"rump_pat",x:n,y:c,intensity:.88,timestamp:s}):l.startZone==="nose"&&this.queuedEvents.push({type:"nose_boop",x:n,y:c,intensity:1,timestamp:s})}onPointerMove(e,o,t,a,r,i,h){const s=performance.now();this.lastTouchType=o==="touch"?"touch":"mouse";const{x:n,y:c}=this.applyTouchLift(t,a,o);if(r){const l=this.slots.get(e);if(!l)return;l.shiftKey=!!h?.shiftKey,l.rightClick=!!h?.rightClick,this.updateSlotKinematics(l,n,c,s);const v=t-l.startX,f=a-l.startY;Math.hypot(v,f)>.025&&(l.moved=!0);const p=l.startZone==="tail"||l.startZone==="paws"||l.hand.gripAmount>.35,S=s-l.startMs,P=!l.swipedFlip&&!p&&s-this.lastFlipMs>680,A=Math.abs(f)>Math.abs(v)*1.38;if(P&&A&&Math.abs(f)>.022){const R=(Math.abs(f)-.022)*2.35;this.liveRollPreview=Q(R,0,.44)}else A||(this.liveRollPreview*=.75);const M=Math.abs(f)>(o==="touch"?.14:.165),y=S<440&&Math.abs(l.hand.vy)>.54||Math.abs(f)>.24;P&&A&&M&&y&&(l.swipedFlip=!0,this.liveRollPreview=0,this.lastFlipMs=s,this.flipHandTimer=.58,l.hand.pressure=0,this.queuedEvents.push({type:i==="back"?"flip_to_belly":"flip_to_back",x:n,y:c,intensity:Q(Math.abs(l.hand.vy)*.75,.9,1.4),timestamp:s}))}else o==="mouse"&&(this.hoverSlot||(this.hoverSlot={pointerId:-1,pointerType:"mouse",filter:new Ve(6,.22,5),hand:Ie(-1),pressed:!1,over:!0,startX:n,startY:c,startMs:s,startZone:"none",moved:!1,swipedFlip:!1,prevVx:0,prevVy:0,wiggleEnergy:0,slipX:0,slipY:0,lastMs:s,shiftKey:!1,rightClick:!1},this.hoverSlot.filter.reset(n,c)),this.hoverSlot.over=!0,this.hoverSlot.pressed=!1,this.updateSlotKinematics(this.hoverSlot,n,c,s))}onPointerUp(e,o,t,a,r){const{x:i,y:h}=this.applyTouchLift(t,a,o),s=this.slots.get(e);s&&(!s.swipedFlip&&this.liveRollPreview>.08&&r&&(this.liveRollPreview>=.34&&performance.now()-this.lastFlipMs>680?(this.lastFlipMs=performance.now(),this.flipHandTimer=.55,this.queuedEvents.push({type:r==="back"?"flip_to_belly":"flip_to_back",x:i,y:h,intensity:.95,timestamp:this.lastFlipMs})):this.queuedEvents.push({type:"flip_cancel",x:i,y:h,intensity:this.liveRollPreview,timestamp:performance.now()})),this.liveRollPreview=0,o==="mouse"?(this.hoverSlot||(this.hoverSlot={...s,pointerId:-1,hand:{...s.hand,id:-1}}),this.hoverSlot.filter.reset(i,h),this.hoverSlot.hand.x=i,this.hoverSlot.hand.y=h,this.hoverSlot.hand.gripAmount=s.hand.gripAmount,this.hoverSlot.hand.wristAngle=s.hand.wristAngle,this.hoverSlot.pressed=!1,this.hoverSlot.over=!0):this.slots.size===1&&(this.retractHand={...s.hand,pressure:0,vx:0,vy:0,speed:0},this.retractTimer=.28),this.slots.delete(e))}onPointerLeave(){this.hoverSlot&&(this.hoverSlot.over=!1,this.hoverSlot.hand.active=!1)}onTrackpadWheel(e,o){const t=performance.now();t-this.wheelLastMs>200&&(this.wheelAccumY=0),this.wheelLastMs=t,this.wheelAccumY+=e,Math.abs(this.wheelAccumY)>78&&t-this.lastFlipMs>780&&(this.lastFlipMs=t,this.wheelAccumY=0,this.flipHandTimer=.58,this.queuedEvents.push({type:o==="back"?"flip_to_belly":"flip_to_back",x:.5,y:.5,intensity:1,timestamp:t}))}triggerFlipVisual(){this.flipHandTimer=.58}updateSlotKinematics(e,o,t,a){const r=Q((a-e.lastMs)/1e3,.002,.08);e.lastMs=a;const i=e.filter.filter(o,t,r,.003,.015),h=Math.hypot(i.vx,i.vy),s=i.vx*e.prevVx+i.vy*e.prevVy<-.018;e.prevVx=i.vx,e.prevVy=i.vy,e.wiggleEnergy=Q(e.wiggleEnergy*Math.exp(-r*4.2)+(s&&e.pressed?.36:0),0,1);const n=e.pressed&&!e.swipedFlip?Q(.76+Math.min(h*.16,.24),.74,1):0,c=e.pressed?Q(-i.vx*.042,-.052,.052)*n:0,l=e.pressed?Q(-i.vy*.042,-.052,.052)*n:0,v=1-Math.exp(-r*18);e.slipX+=(c-e.slipX)*v,e.slipY+=(l-e.slipY)*v;let f="open";e.shiftKey||e.rightClick||e.hand.gripAmount>.45?f="pinch":e.wiggleEnergy>.45&&e.pressed&&(f="scritch");const m=e.hand;m.active=!0,m.x=i.x,m.y=i.y,m.rawX=i.rawX,m.rawY=i.rawY,m.vx=i.vx,m.vy=i.vy,m.speed=h,m.pressure=n,m.depthScale=e.pressed?.85:.3,m.scritchEnergy=e.wiggleEnergy,m.slipX=e.slipX,m.slipY=e.slipY;const p=(i.x-.56)*.52,S=Q(i.vx*.14-i.vy*.06,-.24,.24)*(e.pressed?1:.35),P=m.gripAmount*(i.x>.65?.22:-.06),A=Q(p+S+P,-.58,.52);m.wristAngle+=(A-m.wristAngle)*(1-Math.exp(-r*15));const M=e.pressed?.32+e.wiggleEnergy*.36:.06,y=Math.sin(a*.032)*e.wiggleEnergy*.22,R=Math.sin(a*.032+1.6)*e.wiggleEnergy*.22,k=Math.sin(a*.032+3.1)*e.wiggleEnergy*.22;m.fingerCurls=[Q(M*.65,0,1),Q(M+y,0,1),Q(M+R,0,1),Q(M+k,0,1),Q(M*1.08-y*.6,0,1)],m.fingerSpread=e.pressed?.4-m.gripAmount*.28:.58,m.gesture=f;const w=[[-.042,.016],[-.02,-.024],[0,-.032],[.02,-.024],[.038,-.008]].map(([x,F])=>({x:i.x+x,y:i.y+F,vx:i.vx,vy:i.vy,pressure:n}));m.fingertips=w,m.lastSeenMs=a}consumeEvents(){if(this.queuedEvents.length===0)return[];const e=this.queuedEvents;return this.queuedEvents=[],e}getActiveHands(e,o){this.flipHandTimer>0&&(this.flipHandTimer=Math.max(0,this.flipHandTimer-o));const t=[],r=1-(this.flipHandTimer>0?Math.sin(this.flipHandTimer/.58*Math.PI):0)*1.85;for(const i of this.slots.values())e-i.lastMs>36&&(i.hand.vx*=.72,i.hand.vy*=.72,i.hand.speed=Math.hypot(i.hand.vx,i.hand.vy),i.slipX*=.82,i.slipY*=.82,i.hand.slipX=i.slipX,i.hand.slipY=i.slipY),i.hand.palmFacing=r,t.push(i.hand);if(t.length===0&&this.retractTimer>0&&this.retractHand){this.retractTimer=Math.max(0,this.retractTimer-o);const i=1-this.retractTimer/.28,h=this.retractHand;h.y+=o*(.85+i*1.4),h.x+=o*.25,h.gripAmount*=Math.exp(-o*16),h.pressure=0,h.palmFacing=r,this.retractTimer>.01?t.push(h):this.retractHand=null}if(t.length===0&&this.hoverSlot&&this.hoverSlot.over){const i=this.hoverSlot;e-i.lastMs>36&&(i.hand.vx*=.72,i.hand.vy*=.72,i.hand.speed=Math.hypot(i.hand.vx,i.hand.vy)),i.hand.gripAmount*=Math.exp(-o*12),i.hand.slipX*=Math.exp(-o*14),i.hand.slipY*=Math.exp(-o*14),i.hand.palmFacing=r,t.push(i.hand)}return t}}class pt{constructor(e){this.canvas=e;const o=e.getContext("2d",{alpha:!0});if(!o)throw new Error("2D context unavailable");this.ctx=o}ctx;particles=[];purrWaveTimer=0;resize(e,o,t=Math.min(window.devicePixelRatio||1,2)){const a=Math.max(2,Math.round(e*t)),r=Math.max(2,Math.round(o*t));(this.canvas.width!==a||this.canvas.height!==r)&&(this.canvas.width=a,this.canvas.height=r)}emitTrigger(e){switch(e.type){case"rump_pat":{this.particles.push({x:e.x,y:e.y,vx:0,vy:0,life:0,maxLife:.36,size:.068,kind:"ring",color:"rgba(222, 138, 82, 0.72)",rotation:0});break}case"nose_boop":{this.particles.push({x:e.x,y:e.y,vx:0,vy:0,life:0,maxLife:.42,size:.052,kind:"ring",color:"rgba(242, 132, 130, 0.75)",rotation:0}),this.spawnBurst(e.x,e.y-.02,3,"heart","rgba(242, 132, 130, 0.85)");break}case"chin_scritch":case"bliss_chirp":{this.spawnBurst(e.x,e.y-.03,3,"heart","rgba(242, 140, 134, 0.82)");break}case"belly_trap":{this.spawnBurst(e.x,e.y,6,"spark","rgba(232, 114, 78, 0.82)");break}}}spawnBurst(e,o,t,a,r){for(let i=0;i<t;i++){const h=Math.PI*2*i/t+(Math.random()-.5)*.5,s=.06+Math.random()*.09;this.particles.push({x:e,y:o,vx:Math.cos(h)*s,vy:Math.sin(h)*s-.05,life:0,maxLife:.65+Math.random()*.3,size:a==="heart"?6+Math.random()*4:3.5+Math.random()*3,kind:a,color:r,rotation:(Math.random()-.5)*.5})}}render(e,o,t,a){const r=this.ctx,i=this.canvas.width,h=this.canvas.height,s=Math.min(window.devicePixelRatio||1,2);if(r.clearRect(0,0,i,h),this.purrWaveTimer+=e,t.activeZone!=="none"&&t.contactPressure>.25&&t.purrLevel>.72&&t.bellyTrapTime<=0&&this.purrWaveTimer>.72){this.purrWaveTimer=0;const n=o.find(c=>c.active);n&&this.particles.push({x:n.x+(Math.random()-.5)*.08,y:n.y-.05,vx:(Math.random()-.5)*.02,vy:-.075-Math.random()*.03,life:0,maxLife:1,size:6.5+t.purrLevel*3.5,kind:"heart",color:"rgba(240, 144, 134, 0.75)",rotation:(Math.random()-.5)*.35})}for(const n of o)if(n.active&&n.source==="webcam"&&n.flipCue>.38){const c=n.x*i,l=n.y*h;r.save(),r.strokeStyle=a?"rgba(255, 212, 165, 0.72)":"rgba(176, 98, 48, 0.58)",r.lineWidth=2.4*s,r.lineCap="round",r.beginPath(),r.arc(c,l,48*s,-Math.PI*.5,-Math.PI*.5+Math.PI*2*n.flipCue),r.stroke(),r.restore()}for(let n=this.particles.length-1;n>=0;n--){const c=this.particles[n];if(c.life+=e,c.life>=c.maxLife){this.particles.splice(n,1);continue}const l=c.life/c.maxLife,v=1-l*l;c.x+=c.vx*e,c.y+=c.vy*e,c.vx*=Math.exp(-e*2.4),c.vy*=Math.exp(-e*1.8);const f=c.x*i,m=c.y*h;if(r.save(),r.globalAlpha=v,c.kind==="ring"){const p=c.size*Math.min(i,h)*(.35+l*1.1);r.strokeStyle=c.color,r.lineWidth=(2.4*(1-l)+.6)*s,r.beginPath(),r.arc(f,m,p,0,Math.PI*2),r.stroke()}else if(c.kind==="spark"){const p=c.size*s*(1-l*.5);r.translate(f,m),r.rotate(c.rotation+l*2),r.fillStyle=c.color,r.beginPath(),r.moveTo(0,-p),r.lineTo(p*.35,-p*.35),r.lineTo(p,0),r.lineTo(p*.35,p*.35),r.lineTo(0,p),r.lineTo(-p*.35,p*.35),r.lineTo(-p,0),r.lineTo(-p*.35,-p*.35),r.closePath(),r.fill()}else if(c.kind==="heart"){const p=c.size*s*(.75+.4*Math.sin(l*Math.PI));r.translate(f,m),r.rotate(c.rotation),r.fillStyle=c.color,r.beginPath(),r.moveTo(0,p*.35),r.bezierCurveTo(-p,-p*.35,-p*.55,-p*1.1,0,-p*.4),r.bezierCurveTo(p*.55,-p*1.1,p,-p*.35,0,p*.35),r.fill()}r.restore()}}}function se(d){if(typeof navigator<"u"&&typeof navigator.vibrate=="function")try{navigator.vibrate(d)}catch{}}function ft(){const d=document.getElementById("stage"),e=document.getElementById("scene"),o=document.getElementById("overlay"),t=document.getElementById("sound-btn"),a=document.getElementById("guide-btn"),r=document.getElementById("guide-sheet"),i=document.getElementById("guide-close"),h=document.getElementById("trigger-toast"),s=document.getElementById("whisper"),n=new ct(e),c=new pt(o),l=new $e,v=new ut,f=new je,m=new Ke,p=ht("demo");l.pose="back",l.flipProgress=0;let S=!1,P=!1,A=null,M=l.pose,y=window.innerWidth,R=window.innerHeight;function k(u,T=1700){h.textContent=u,h.classList.add("show"),A!==null&&window.clearTimeout(A),A=window.setTimeout(()=>{h.classList.remove("show"),A=null},T)}function U(){S||(S=!0,s.classList.add("hidden"))}async function w(){if(!(P&&m.isEnabled)){P=!0;try{const u=await m.enable();t.setAttribute("aria-checked",String(u))}catch{}}}for(const u of["touchstart","touchend","click"])window.addEventListener(u,()=>{w()},{once:!0,passive:!0});function x(u){c.emitTrigger(u),m.trigger(u),u.type==="flip_to_belly"?(se([16,26,20]),k("翻肚皮啦~")):u.type==="flip_to_back"?(se([16,24,16]),k("翻回趴趴啦~")):u.type==="rump_pat"?se(14):u.type==="bongo_combo"?(se([16,22,18]),k("拍爽啦！屁股翘上天 ↑")):u.type==="nose_boop"?(se([10,22,10]),k("Boop! 🐽")):u.type==="belly_trap"?(se([20,32,20,32,24]),k("抱手踹脚! 🐾")):u.type==="paw_grab"?(se(12),k(u.intensity>.85?"抓住小后脚啦~ 拽久了会缩脚哦":"握住小前爪啦 🐾")):u.type==="paw_yank"?(se([24,30,18]),k("喵！把后脚抽回去啦 🐾")):u.type==="tail_pull"?(se(12),k("抓住小尾巴啦~")):u.type==="tail_flick"?se(10):u.type==="wake_trill"&&k("Brrrp~")}function F(u,T){const D=d.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(u-D.left)/Math.max(D.width,1))),y:Math.max(0,Math.min(1,(T-D.top)/Math.max(D.height,1)))}}const g=(u,T)=>f.classifyZone(u,T,l.pose,l.sizeScale,l.chonkScale,p.renderMode,y/Math.max(R,1));d.addEventListener("pointerdown",u=>{if(u.target.closest(".corner-tools, .guide-sheet"))return;U(),w(),u.pointerType==="touch"?d.dataset.touch="true":d.dataset.touch="false";try{d.setPointerCapture(u.pointerId)}catch{}const T=F(u.clientX,u.clientY);v.onPointerDown(u.pointerId,u.pointerType,T.x,T.y,l.pose,g,{rightClick:u.button===2,shiftKey:u.shiftKey})}),d.addEventListener("pointermove",u=>{if(u.target.closest(".corner-tools, .guide-sheet"))return;const T=u.pointerType==="touch";d.dataset.touch=T?"true":"false";const D=typeof u.getCoalescedEvents=="function"?u.getCoalescedEvents():[u],C=D.length>0?D:[u],X=u.buttons>0||T;for(const _ of C){const Y=F(_.clientX,_.clientY);v.onPointerMove(u.pointerId,u.pointerType,Y.x,Y.y,X,l.pose,{rightClick:(_.buttons&2)!==0,shiftKey:_.shiftKey})}});const B=u=>{const T=F(u.clientX,u.clientY);v.onPointerUp(u.pointerId,u.pointerType,T.x,T.y,l.pose)};d.addEventListener("pointerup",B),d.addEventListener("pointercancel",B),d.addEventListener("pointerleave",u=>{u.buttons===0&&u.pointerType==="mouse"&&v.onPointerLeave()}),d.addEventListener("contextmenu",u=>u.preventDefault()),d.addEventListener("touchmove",u=>{u.target.closest(".guide-sheet")||u.preventDefault()},{passive:!1}),d.addEventListener("wheel",u=>{r.hidden&&(u.preventDefault(),U(),w(),v.onTrackpadWheel(u.deltaY,l.pose))},{passive:!1}),window.addEventListener("keydown",u=>{if(u.key==="f"||u.key==="F"||u.code==="Space"){u.preventDefault(),U(),w(),v.triggerFlipVisual();const T=l.flip();x(T)}else u.key==="m"||u.key==="M"?t.click():u.key==="Escape"&&!r.hidden&&(r.hidden=!0,a.setAttribute("aria-expanded","false"))}),t.addEventListener("click",async()=>{P=!0;const u=await m.toggle();t.setAttribute("aria-checked",String(u)),k(u?"呼噜声已开启":"已静音",1200)}),a.addEventListener("click",()=>{const u=!r.hidden;r.hidden=u,a.setAttribute("aria-expanded",String(!u))}),i.addEventListener("click",()=>{r.hidden=!0,a.setAttribute("aria-expanded","false")}),r.addEventListener("click",u=>{u.target===r&&(r.hidden=!0,a.setAttribute("aria-expanded","false"))});const O=()=>{const u=d.getBoundingClientRect();y=Math.max(100,u.width),R=Math.max(100,u.height);const T=Math.min(window.devicePixelRatio||1,2);n.resize(y,R,T),c.resize(y,R,T)};new ResizeObserver(O).observe(d),window.addEventListener("resize",O),O();let L=performance.now(),V=0;function I(u){const T=Math.min(.05,Math.max(.001,(u-L)/1e3));L=u;const D=y/Math.max(R,1),C=v.getActiveHands(u,T),X=v.consumeEvents(),{events:_,primaryZone:Y,hitPawIndex:ee}=f.evaluate(C,l.pose,l.sizeScale,l.chonkScale,p.renderMode,D,u),ie=l.step(T,C,[...X,..._],Y,ee,D,u,v.rollPreview);for(const N of ie)x(N);l.pose!==M&&(M=l.pose,n.clearFurField());const Z=l.snapshot(),b=C.reduce((N,W)=>Math.max(N,W.scritchEnergy),0);V+=T,Z.contactPressure>.4&&Z.purrLevel>.65&&V>1.35&&(V=0,se(8)),m.update(Z,b),n.render(T,u/1e3,Z,p,C,!1,!0),c.render(T,C,Z,!1),requestAnimationFrame(I)}requestAnimationFrame(I)}ft();
