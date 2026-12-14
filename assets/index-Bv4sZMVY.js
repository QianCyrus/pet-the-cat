(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))t(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&t(i)}).observe(document,{childList:!0,subtree:!0});function o(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function t(s){if(s.ep)return;s.ep=!0;const r=o(s);fetch(s.href,r)}})();class We{ctx=null;masterGain=null;enabled=!1;purrGain=null;purrSubOsc=null;purrPulseOsc=null;purrBreathLfo=null;purrFormant1=null;purrNoiseGain=null;furGain=null;furFilter=null;furFilter2=null;noiseBuffer=null;get isEnabled(){return this.enabled}ensureContext(){if(this.ctx)return this.ctx;const e=window.AudioContext||window.webkitAudioContext;this.ctx=new e({latencyHint:"interactive"});const o=this.ctx.createGain();o.gain.value=1e-4,o.connect(this.ctx.destination),this.masterGain=o;const t=this.ctx.sampleRate,s=t*3,r=this.ctx.createBuffer(1,s,t),i=r.getChannelData(0);let c=0,a=0,l=0,h=0,n=0,v=0,m=0;for(let d=0;d<s;d++){const f=Math.random()*2-1;c=.99886*c+f*.0555179,a=.99332*a+f*.0750759,l=.969*l+f*.153852,h=.8665*h+f*.3104856,n=.55*n+f*.5329522,v=-.7616*v-f*.016898,i[d]=(c+a+l+h+n+v+m+f*.5362)*.06,m=f*.115926}return this.noiseBuffer=r,this.setupPurrGraph(this.ctx,o),this.setupFurBrushGraph(this.ctx,o),this.ctx}setupPurrGraph(e,o){const t=e.createGain();t.gain.value=1e-4,this.purrGain=t;const s=e.createBiquadFilter();s.type="bandpass",s.frequency.value=115,s.Q.value=1.8,this.purrFormant1=s;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=340,r.Q.value=.9;const i=e.createOscillator();i.type="sawtooth",i.frequency.value=26.2,this.purrPulseOsc=i;const c=e.createOscillator();c.type="sine",c.frequency.value=52.4;const a=e.createGain();a.gain.value=.35,this.purrSubOsc=c;const l=e.createGain();l.gain.value=.65;const h=e.createOscillator();h.type="sine",h.frequency.value=.36;const n=e.createGain();n.gain.value=.34,h.connect(n),n.connect(l.gain),this.purrBreathLfo=h;const v=e.createGain();v.gain.value=1.9,h.connect(v),v.connect(i.frequency);const m=e.createBufferSource();m.buffer=this.noiseBuffer,m.loop=!0;const d=e.createBiquadFilter();d.type="bandpass",d.frequency.value=240,d.Q.value=1.6;const f=e.createGain();f.gain.value=.35;const E=e.createOscillator();E.type="sine",E.frequency.value=26.2;const S=e.createGain();S.gain.value=.3,E.connect(S),S.connect(f.gain);const R=e.createGain();R.gain.value=.45,this.purrNoiseGain=R,m.connect(d),d.connect(f),f.connect(R),i.connect(s),c.connect(a),a.connect(s),s.connect(r),R.connect(r),r.connect(l),l.connect(t),t.connect(o),i.start(),c.start(),h.start(),E.start(),m.start()}setupFurBrushGraph(e,o){const t=e.createBufferSource();t.buffer=this.noiseBuffer,t.loop=!0;const s=e.createBiquadFilter();s.type="bandpass",s.frequency.value=950,s.Q.value=.85,this.furFilter=s;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=2800,this.furFilter2=r;const i=e.createGain();i.gain.value=1e-4,this.furGain=i,t.connect(s),s.connect(r),r.connect(i),i.connect(o),t.start()}async enable(){const e=this.ensureContext();e.state==="suspended"&&await e.resume();try{const o=e.createBuffer(1,1,22050),t=e.createBufferSource();t.buffer=o,t.connect(e.destination),t.start(0)}catch{}return this.enabled=!0,this.masterGain&&this.masterGain.gain.setTargetAtTime(.85,e.currentTime,.08),!0}disable(){this.enabled=!1,this.ctx&&this.masterGain&&this.masterGain.gain.setTargetAtTime(1e-4,this.ctx.currentTime,.06)}async toggle(){return this.enabled?(this.disable(),!1):this.enable()}update(e,o){if(!this.enabled||!this.ctx||!this.purrGain||!this.furGain)return;const t=this.ctx.currentTime,s=Math.max(0,Math.min(1,e.purrLevel)),r=s>.08?.05+s*s*.44:1e-4;if(this.purrGain.gain.setTargetAtTime(r,t,.14),this.purrPulseOsc&&this.purrSubOsc&&this.purrFormant1){const h=25+s*3+e.chinEcstasy*1.4;this.purrPulseOsc.frequency.setTargetAtTime(h,t,.2),this.purrSubOsc.frequency.setTargetAtTime(h*2,t,.2),this.purrFormant1.frequency.setTargetAtTime(102+s*42+e.flipProgress*18,t,.16)}this.purrBreathLfo&&this.purrBreathLfo.frequency.setTargetAtTime(.39-s*.08,t,.25),this.purrNoiseGain&&this.purrNoiseGain.gain.setTargetAtTime(.32+e.chinEcstasy*.35,t,.12);const i=e.activeZone!=="none"&&e.contactPressure>.1,c=Math.min(1.5,e.contactSpeed*.95+o*.85),a=i?Math.min(1,c*e.contactPressure):0,l=a>.03?Math.min(.42,.04+a*.34):1e-4;if(this.furGain.gain.setTargetAtTime(l,t,.035),this.furFilter&&this.furFilter2){const h=this.getZoneFreqBias(e.activeZone),n=(680+a*1150+o*620)*h;this.furFilter.frequency.setTargetAtTime(n,t,.04),this.furFilter2.frequency.setTargetAtTime(1900+a*1800,t,.04)}}getZoneFreqBias(e){return e==="belly"||e==="belly_sensitive"?.78:e==="chin"||e==="ears"?1.18:1}trigger(e){if(!(!this.enabled||!this.ctx||!this.masterGain))switch(e.type){case"flip_to_belly":this.playFlipWhoosh(!0),this.playTrill(310,560,.26,.22);break;case"flip_to_back":this.playFlipWhoosh(!1),this.playTrill(360,440,.19,.16);break;case"wake_trill":this.playTrill(290,590,.25,.22);break;case"chin_scritch":case"bliss_chirp":this.playTrill(410,650,.2,.17);break;case"rump_pat":this.playBongoPat(e.intensity),Math.random()<.32&&this.playTrill(340,520,.16,.13);break;case"nose_boop":this.playNoseBoop();break;case"belly_trap":this.playPlayfulMrrrow();break;case"paw_grab":e.intensity>.85?this.playSoftChirp(440,560,.13):this.playTrill(340,490,.17,.15);break;case"paw_yank":this.playPlayfulMrrrow();break;case"tail_pull":this.playSoftChirp(480,390,.12);break;case"tail_release":e.intensity>.55&&this.playSoftChirp(380,520,.11);break}}playTrill(e,o,t,s){const r=this.ctx,i=r.currentTime,c=r.createOscillator();c.type="triangle",c.frequency.setValueAtTime(e,i),c.frequency.exponentialRampToValueAtTime(o,i+t*.78),c.frequency.exponentialRampToValueAtTime(o*.92,i+t);const a=r.createOscillator();a.type="sine",a.frequency.value=29;const l=r.createGain();l.gain.value=34,a.connect(l),l.connect(c.frequency);const h=r.createBiquadFilter();h.type="bandpass",h.frequency.setValueAtTime(920,i),h.frequency.linearRampToValueAtTime(1380,i+t),h.Q.value=2.4;const n=r.createGain();n.gain.setValueAtTime(1e-4,i),n.gain.linearRampToValueAtTime(s,i+.032),n.gain.exponentialRampToValueAtTime(1e-4,i+t),c.connect(h),h.connect(n),n.connect(this.masterGain),c.start(i),a.start(i),c.stop(i+t+.02),a.stop(i+t+.02)}playBongoPat(e){const o=this.ctx,t=o.currentTime,s=.22+.24*Math.min(1,e),r=o.createOscillator();r.type="sine",r.frequency.setValueAtTime(118+Math.random()*16,t),r.frequency.exponentialRampToValueAtTime(54,t+.095);const i=o.createGain();if(i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(s,t+.007),i.gain.exponentialRampToValueAtTime(1e-4,t+.115),r.connect(i),i.connect(this.masterGain),r.start(t),r.stop(t+.13),this.noiseBuffer){const c=o.createBufferSource();c.buffer=this.noiseBuffer;const a=o.createBiquadFilter();a.type="bandpass",a.frequency.value=520,a.Q.value=1.2;const l=o.createGain();l.gain.setValueAtTime(s*.45,t),l.gain.exponentialRampToValueAtTime(1e-4,t+.055),c.connect(a),a.connect(l),l.connect(this.masterGain),c.start(t,Math.random()*1.5,.07)}}playNoseBoop(){const e=this.ctx,o=e.currentTime,t=e.createOscillator();t.type="sine",t.frequency.setValueAtTime(640,o),t.frequency.exponentialRampToValueAtTime(910,o+.045),t.frequency.exponentialRampToValueAtTime(720,o+.095);const s=e.createGain();s.gain.setValueAtTime(1e-4,o),s.gain.linearRampToValueAtTime(.18,o+.012),s.gain.exponentialRampToValueAtTime(1e-4,o+.105),t.connect(s),s.connect(this.masterGain),t.start(o),t.stop(o+.12)}playPlayfulMrrrow(){const e=this.ctx,o=e.currentTime,t=.34,s=e.createOscillator();s.type="sawtooth",s.frequency.setValueAtTime(380,o),s.frequency.exponentialRampToValueAtTime(670,o+.13),s.frequency.exponentialRampToValueAtTime(350,o+t);const r=e.createOscillator();r.frequency.value=24;const i=e.createGain();i.gain.value=22,r.connect(i),i.connect(s.frequency);const c=e.createBiquadFilter();c.type="bandpass",c.frequency.setValueAtTime(1050,o),c.frequency.exponentialRampToValueAtTime(1650,o+.14),c.frequency.exponentialRampToValueAtTime(780,o+t),c.Q.value=3.2;const a=e.createGain();a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.24,o+.04),a.gain.exponentialRampToValueAtTime(1e-4,o+t),s.connect(c),c.connect(a),a.connect(this.masterGain),s.start(o),r.start(o),s.stop(o+t+.03),r.stop(o+t+.03)}playSoftChirp(e,o,t){const s=this.ctx,r=s.currentTime,i=s.createOscillator();i.type="triangle",i.frequency.setValueAtTime(e,r),i.frequency.exponentialRampToValueAtTime(o,r+t);const c=s.createGain();c.gain.setValueAtTime(1e-4,r),c.gain.linearRampToValueAtTime(.14,r+.015),c.gain.exponentialRampToValueAtTime(1e-4,r+t),i.connect(c),c.connect(this.masterGain),i.start(r),i.stop(r+t+.02)}playFlipWhoosh(e){const o=this.ctx;if(!this.noiseBuffer)return;const t=o.currentTime,s=o.createBufferSource();s.buffer=this.noiseBuffer;const r=o.createBiquadFilter();r.type="bandpass",r.frequency.setValueAtTime(e?340:640,t),r.frequency.exponentialRampToValueAtTime(e?760:320,t+.24),r.Q.value=.9;const i=o.createGain();i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(.26,t+.08),i.gain.exponentialRampToValueAtTime(1e-4,t+.34),s.connect(r),r.connect(i),i.connect(this.masterGain),s.start(t,Math.random(),.38)}}function Ke(u,e,o){const t=Math.max(0,Math.min(1,(o-u)/(e-u)));return t*t*(3-2*t)}const Ve=[[.386,.442],[.376,.618],[.668,.388],[.678,.686]],Ne=[[.325,.605],[.335,.405],[.585,.365],[.605,.645]];function be(u,e,o,t,s,r,i,c){const a=Ke(.55,1.12,o),l=1.16+(1-1.16)*a,h=.53+(.5-.53)*a,n=Math.max(.72,i)*l,v=Math.max(.72,i)*(1+(c-1)*.45)*l;let m=(u-.5)/n,d=(e-.5)/v;return d*=t/o,{u:m+h,v:d+.5}}class Ze{lastPatMs=0;lastChinChirpMs=0;prevVy=0;findHitPaw(e,o,t,s,r,i,c){if(i!=="studio_photo")return-1;const{u:a,v:l}=be(e,o,c,16/9,"studio_photo",t==="belly",s,r);if(t==="belly"){for(let h=0;h<4;h++){const[n,v]=Ve[h],m=h<2?.056:.06,d=h<2?.075:.082;if(Math.hypot((a-n)/m,(l-v)/d)<1)return h}return-1}else{const[h,n]=Ne[0];return Math.hypot((a-h)/.055,(l-n)/.072)<1?0:-1}}classifyZone(e,o,t,s,r,i="studio_photo",c=1.6){if(i==="studio_photo"){const{u:a,v:l}=be(e,o,c,1.7777777777777777,"studio_photo",t==="belly",s,r);if(this.findHitPaw(e,o,t,s,r,i,c)>=0)return"paws";if(t==="back"){if(Math.hypot((a-.175)/.04,(l-.51)/.055)<1)return"nose";if(Math.hypot((a-.265)/.055,(l-.365)/.065)<1||Math.hypot((a-.275)/.055,(l-.575)/.065)<1)return"ears";if(Math.hypot((a-.26)/.105,(l-.49)/.155)<1)return"head";const h=.505+Math.sin(Math.max(0,a-.7)*9.5)*.045;return a>.69&&a<.95&&Math.abs(l-h)<.125?"tail":Math.hypot((a-.51)/.24,(l-.52)/.23)<1?a>.56?"rump":"back":"none"}else{if(Math.hypot((a-.245)/.036,(l-.525)/.05)<1)return"nose";if(Math.hypot((a-.305)/.062,(l-.51)/.115)<1)return"chin";if(Math.hypot((a-.195)/.06,(l-.37)/.075)<1||Math.hypot((a-.155)/.06,(l-.53)/.075)<1)return"ears";if(Math.hypot((a-.235)/.1,(l-.49)/.15)<1)return"head";const h=.515+Math.sin(Math.max(0,a-.71)*9.5)*.045;return a>.7&&a<.95&&Math.abs(l-h)<.13?"tail":Math.hypot((a-.575)/.105,(l-.52)/.16)<1?"belly_sensitive":Math.hypot((a-.48)/.205,(l-.515)/.21)<1?"belly":"none"}}return"belly"}evaluate(e,o,t,s,r,i,c){const a=[];let l="none",h=-1;for(const n of e){if(!n.active)continue;const v=this.classifyZone(n.x,n.y,o,t,s,r,i);l==="none"&&v!=="none"&&(l=v),v==="paws"&&h<0&&(h=this.findHitPaw(n.x,n.y,o,t,s,r,i)),o==="back"&&v==="rump"&&n.pressure>.35&&Math.abs(n.vy)>.85&&n.vy*this.prevVy<-.14&&c-this.lastPatMs>180&&(this.lastPatMs=c,a.push({type:"rump_pat",x:n.x,y:n.y,intensity:Math.min(1,.52+Math.abs(n.vy)*.35),timestamp:c})),this.prevVy=n.vy,(v==="chin"||v==="ears")&&n.pressure>.32&&(n.gesture==="scritch"||n.scritchEnergy>.38||n.speed>.24)&&c-this.lastChinChirpMs>2300&&(this.lastChinChirpMs=c,a.push({type:"chin_scritch",x:n.x,y:n.y,intensity:Math.max(.65,n.scritchEnergy),timestamp:c}))}return{events:a,primaryZone:l,hitPawIndex:h}}}function V(u,e,o){return Math.max(e,Math.min(o,u))}function W(u,e,o){return u+(e-u)*o}class je{pose="back";flipProgress=0;flipVelocity=0;bliss=.22;purrLevel=.12;tickleTension=0;bellyTrapTime=0;kneadAmount=0;chinEcstasy=0;rumpLift=0;rumpLiftVel=0;noseSquish=0;headTilt=0;headLift=0;eyeOpen=.92;pupilDilation=.34;gazeX=.5;gazeY=.5;earFlat=0;earTwitchL=0;earTwitchR=0;tailStretchX=0;tailStretchY=0;tailStretchVx=0;tailStretchVy=0;tailGrabbed=!1;tailGrabAnchorU=.8;tailGrabAnchorV=.51;pawOffsets=[0,0,0,0,0,0,0,0];pawVels=new Float32Array(8);grabbedPawIndex=-1;pawGrabStartU=0;pawGrabStartV=0;hindFootAnnoyance=0;pawYankCooldown=0;breathPhase=0;activeZone="none";contactPressure=0;contactSpeed=0;sizeScale=1;chonkScale=1.04;lastTriggerLabel="";lastTriggerAge=99;idleSeconds=5;blinkTimer=2.6;blinkDuration=0;twitchTimer=1.8;blissChirpCooldown=0;flip(e){const o=e??(this.pose==="back"?"belly":"back");return this.pose=o,this.flipVelocity+=o==="belly"?2.6:-2.6,this.tickleTension=0,this.bellyTrapTime=0,this.rumpLift=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1,this.hindFootAnnoyance=0,this.bliss=V(this.bliss+.12,0,1),{type:o==="belly"?"flip_to_belly":"flip_to_back",x:.5,y:.5,intensity:1,timestamp:performance.now()}}step(e,o,t,s,r,i,c){const a=V(e,.001,.05),l=[...t];this.lastTriggerAge+=a,this.blissChirpCooldown=Math.max(0,this.blissChirpCooldown-a),this.pawYankCooldown=Math.max(0,this.pawYankCooldown-a);for(const T of t)T.type==="flip_to_belly"&&this.pose!=="belly"?(this.pose="belly",this.flipVelocity+=2.8,this.tickleTension=0,this.bellyTrapTime=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1,this.bliss=V(this.bliss+.14,0,1)):T.type==="flip_to_back"&&this.pose!=="back"?(this.pose="back",this.flipVelocity-=2.8,this.tickleTension=0,this.bellyTrapTime=0,this.tailGrabbed=!1,this.grabbedPawIndex=-1):T.type==="rump_pat"?(this.rumpLiftVel+=4.8*T.intensity,this.bliss=V(this.bliss+.08,0,1),this.earTwitchR=1):T.type==="nose_boop"?(this.noseSquish=1,this.blinkDuration=.25,this.earTwitchL=.9,this.earTwitchR=.9):T.type==="chin_scritch"&&(this.chinEcstasy=V(this.chinEcstasy+.35,0,1),this.bliss=V(this.bliss+.14,0,1));const h=this.pose==="belly"?1:0,n=9.2,m=n*n*(h-this.flipProgress)-2*.66*n*this.flipVelocity;this.flipVelocity+=m*a,this.flipProgress=V(this.flipProgress+this.flipVelocity*a,-.06,1.06);let d=0,f=0,E=0,S=null,R=!1,y=!1;const L=this.pose==="belly"?Ve:Ne;for(const T of o){if(!T.active)continue;if(T.pressure>.12){const P=be(T.x,T.y,i,1.7777777777777777,"studio_photo",this.pose==="belly",this.sizeScale,this.chonkScale);if(this.pawYankCooldown<=0&&!this.tailGrabbed){if(this.grabbedPawIndex<0&&s==="paws"&&r>=0&&T.pressure>.4)this.grabbedPawIndex=r,this.pawGrabStartU=P.u,this.pawGrabStartV=P.v,this.hindFootAnnoyance=0,y=!0,l.push({type:"paw_grab",x:T.x,y:T.y,intensity:r>=2?1:.7,timestamp:c});else if(this.grabbedPawIndex>=0){const _=this.grabbedPawIndex,[N,H]=L[_];if(Math.hypot(P.u-N,P.v-H)<.26){y=!0;const K=V((P.u-this.pawGrabStartU)*.85,-.1,.1),$=V((P.v-this.pawGrabStartV)*.85,-.12,.12),X=_*2;if(this.pawOffsets[X]=W(this.pawOffsets[X],K,1-Math.exp(-a*24)),this.pawOffsets[X+1]=W(this.pawOffsets[X+1],$,1-Math.exp(-a*24)),this.pawVels[X]=0,this.pawVels[X+1]=0,_<2)this.bliss=V(this.bliss+a*.18,0,1),this.earTwitchL=Math.max(this.earTwitchL,.35*T.speed);else{const J=Math.hypot(K,$);if(this.hindFootAnnoyance+=a*(.68+J*9.5+T.speed*.45),this.earFlat=W(this.earFlat,V(this.hindFootAnnoyance*.75,0,.85),.2),this.hindFootAnnoyance>=1){const b=_===2?1:-1;this.pawVels[X]=-1.65,this.pawVels[X+1]=b*.95,this.grabbedPawIndex=-1,y=!1,this.hindFootAnnoyance=0,this.pawYankCooldown=.85,this.bellyTrapTime=Math.max(this.bellyTrapTime,.75),this.earTwitchL=1,this.earTwitchR=1,l.push({type:"paw_yank",x:T.x,y:T.y,intensity:1,timestamp:c})}}}}}if(this.grabbedPawIndex<0&&(s==="tail"||this.tailGrabbed)&&T.pressure>.35){if(!this.tailGrabbed&&P.u>.68)this.tailGrabbed=!0,this.tailGrabAnchorU=V(P.u,.71,.92),this.tailGrabAnchorV=P.v,R=!0,l.push({type:"tail_pull",x:T.x,y:T.y,intensity:.9,timestamp:c});else if(this.tailGrabbed&&P.u>.6&&Math.abs(P.v-.51)<.36){R=!0;const _=V((P.u-this.tailGrabAnchorU)*1.15,-.06,.22),N=V((P.v-this.tailGrabAnchorV)*1.05,-.24,.24);this.tailStretchX=W(this.tailStretchX,_,1-Math.exp(-a*22)),this.tailStretchY=W(this.tailStretchY,N,1-Math.exp(-a*22)),this.tailStretchVx=0,this.tailStretchVy=0,this.earTwitchR=Math.max(this.earTwitchR,Math.min(.8,Math.hypot(_,N)*3))}}s!=="none"&&(T.pressure>d&&(d=T.pressure,S=T),f=Math.max(f,T.speed),E=Math.max(E,T.scritchEnergy))}const p=(y||R)&&T.pressure>.2,C=p?16:12;T.gripAmount=W(T.gripAmount,p?1:0,1-Math.exp(-a*C))}y||(this.grabbedPawIndex=-1,this.hindFootAnnoyance=Math.max(0,this.hindFootAnnoyance-a*1.5));const B=11.5;for(let T=0;T<4;T++){if(T===this.grabbedPawIndex)continue;const p=T*2;this.pawVels[p]+=(-165*this.pawOffsets[p]-B*this.pawVels[p])*a,this.pawVels[p+1]+=(-165*this.pawOffsets[p+1]-B*this.pawVels[p+1])*a,this.pawOffsets[p]+=this.pawVels[p]*a,this.pawOffsets[p+1]+=this.pawVels[p+1]*a}this.tailGrabbed&&!R&&l.push({type:"tail_release",x:.82,y:.52,intensity:V(Math.hypot(this.tailStretchX,this.tailStretchY)*4.5,.3,1),timestamp:c}),this.tailGrabbed=R,this.tailGrabbed||(this.tailStretchVx+=(-148*this.tailStretchX-10.2*this.tailStretchVx)*a,this.tailStretchVy+=(-148*this.tailStretchY-10.2*this.tailStretchVy)*a,this.tailStretchX+=this.tailStretchVx*a,this.tailStretchY+=this.tailStretchVy*a);const g=S!==null&&(s!=="none"||y||R);if(this.activeZone=R?"tail":y?"paws":g?s:"none",this.contactPressure=W(this.contactPressure,d,1-Math.exp(-a*18)),this.contactSpeed=W(this.contactSpeed,f,1-Math.exp(-a*14)),g&&this.idleSeconds>3.6&&d>.35&&(l.push({type:"wake_trill",x:S.x,y:S.y,intensity:.85,timestamp:c}),this.earTwitchL=.8),this.idleSeconds=g?0:this.idleSeconds+a,g&&!R&&this.grabbedPawIndex<2){if((s==="chin"||s==="ears"||s==="head"||s==="belly"||s==="back")&&this.bellyTrapTime<=0){const p=V(.45+f*.75+E*.8,.3,1.8),C=s==="chin"?1.55:s==="belly"?1.35:s==="ears"?1.3:1,P=this.bliss;this.bliss=V(this.bliss+a*.22*p*C,0,1),P<.88&&this.bliss>=.88&&this.blissChirpCooldown<=0&&(this.blissChirpCooldown=6.5,l.push({type:"bliss_chirp",x:S.x,y:S.y,intensity:1,timestamp:c}))}if(s==="chin"||s==="ears"?(this.chinEcstasy=V(this.chinEcstasy+a*(.75+E*1.1),0,1),this.bellyTrapTime>0&&(this.bellyTrapTime=Math.max(0,this.bellyTrapTime-a*2.5),this.tickleTension=Math.max(0,this.tickleTension-a*1.6))):this.chinEcstasy=Math.max(0,this.chinEcstasy-a*.65),this.pose==="belly"&&!y&&(s==="belly"||s==="belly_sensitive")){const p=s==="belly_sensitive";if(f>(p?.92:1.35)||p&&E>.58){const P=(p?.95:.55)*(.7+f*.55);this.tickleTension=V(this.tickleTension+a*P,0,1.15),this.tickleTension>=1&&this.bellyTrapTime<=.1?(this.bellyTrapTime=2.4,l.push({type:"belly_trap",x:S.x,y:S.y,intensity:1,timestamp:c})):this.bellyTrapTime>0&&(this.bellyTrapTime=Math.min(2.6,this.bellyTrapTime+a*.4))}else this.tickleTension=Math.max(0,this.tickleTension-a*.38),this.bellyTrapTime<=0&&(this.kneadAmount=V(this.kneadAmount+a*.65,0,1))}}else this.bliss=Math.max(.14,this.bliss-a*.045),this.chinEcstasy=Math.max(0,this.chinEcstasy-a*.75),this.tickleTension=Math.max(0,this.tickleTension-a*.55);this.bellyTrapTime>0&&(this.bellyTrapTime=Math.max(0,this.bellyTrapTime-a),this.bellyTrapTime===0&&(this.tickleTension=.12,l.push({type:"belly_calm",x:.5,y:.5,intensity:.6,timestamp:c})));const A=this.bellyTrapTime>0||y?0:this.pose==="belly"?V((this.bliss-.35)*1.45+this.chinEcstasy*.85,0,1):0;this.kneadAmount=W(this.kneadAmount,A,1-Math.exp(-a*2.8));const k=this.bellyTrapTime>0?.12:V(this.bliss*.65+(g?.25:0)+this.chinEcstasy*.35+this.kneadAmount*.18,.05,1);this.purrLevel=W(this.purrLevel,k,1-Math.exp(-a*3.5));const w=8.4;this.rumpLiftVel+=(-72*this.rumpLift-w*this.rumpLiftVel)*a,this.rumpLift=V(this.rumpLift+this.rumpLiftVel*a,0,1.25),this.noseSquish=Math.max(0,this.noseSquish-a*3.6);const U=S??o.find(T=>T.active)??null;U&&(this.gazeX=W(this.gazeX,U.x,1-Math.exp(-a*11)),this.gazeY=W(this.gazeY,U.y,1-Math.exp(-a*11)));const x=g&&(s==="head"||s==="chin"||s==="ears")?V((S.y-.51)*2.4,-.55,.55):Math.sin(this.breathPhase*.35)*.05;this.headTilt=W(this.headTilt,x,1-Math.exp(-a*7.5));const D=this.chinEcstasy*.85+(g&&s==="head"?-.35*d:0);this.headLift=W(this.headLift,D,1-Math.exp(-a*7));const q=this.bellyTrapTime>0?.9:g&&(s==="head"||s==="ears")?.65*d:this.bliss*.25;this.earFlat=W(this.earFlat,q,1-Math.exp(-a*9)),this.twitchTimer-=a,this.twitchTimer<=0&&(this.twitchTimer=2.4+Math.random()*4.2,Math.random()<.5?this.earTwitchL=.7:this.earTwitchR=.7),this.earTwitchL=Math.max(0,this.earTwitchL-a*5.2),this.earTwitchR=Math.max(0,this.earTwitchR-a*5.2),this.blinkTimer-=a,this.blinkTimer<=0&&(this.blinkTimer=2.5+Math.random()*3.8,this.blinkDuration=this.bliss>.55?.42:.16),this.blinkDuration>0&&(this.blinkDuration=Math.max(0,this.blinkDuration-a));const G=this.bellyTrapTime>0?1:V(1-this.chinEcstasy*.95-Math.max(0,this.bliss-.52)*1.45,.04,1);this.eyeOpen=W(this.eyeOpen,this.blinkDuration>0?.02:G,1-Math.exp(-a*14)),this.pupilDilation=W(this.pupilDilation,this.bellyTrapTime>0?.86:V(.32+this.tickleTension*.35+(g?.14:0),.26,.88),1-Math.exp(-a*10));const F=this.bellyTrapTime>0?.72:W(.38,.29,this.bliss);return this.breathPhase+=a*F*Math.PI*2,l}snapshot(){return{pose:this.pose,flipProgress:this.flipProgress,flipVelocity:this.flipVelocity,bliss:this.bliss,purrLevel:this.purrLevel,tickleTension:this.tickleTension,bellyTrapTime:this.bellyTrapTime,kneadAmount:this.kneadAmount,chinEcstasy:this.chinEcstasy,rumpLift:this.rumpLift,noseSquish:this.noseSquish,headTilt:this.headTilt,headLift:this.headLift,eyeOpen:this.eyeOpen,pupilDilation:this.pupilDilation,gazeX:this.gazeX,gazeY:this.gazeY,earFlat:this.earFlat,earTwitchL:this.earTwitchL,earTwitchR:this.earTwitchR,tailStretchX:this.tailStretchX,tailStretchY:this.tailStretchY,tailGrabbed:this.tailGrabbed,pawOffsets:[...this.pawOffsets],grabbedPawIndex:this.grabbedPawIndex,breathPhase:this.breathPhase,activeZone:this.activeZone,contactPressure:this.contactPressure,contactSpeed:this.contactSpeed,sizeScale:this.sizeScale,chonkScale:this.chonkScale,lastTriggerLabel:this.lastTriggerLabel,lastTriggerAge:this.lastTriggerAge}}}function Z(u,e,o){return Math.max(e,Math.min(o,u))}function Y(u,e,o){const t=Z((o-u)/(e-u),0,1);return t*t*(3-2*t)}function we(u,e,o,t=!1){if(t)if(o==="belly"){const s=u-.52,r=e-.4,i=Math.hypot(s,r)+1e-4,c=Y(.42,.14,Math.hypot((u-.44)/.85,(e-.5)/1.05));return{gx:s/i,gy:r/i,pile:c*.9}}else{const s=u-.6,r=e-.37,i=Math.hypot(s,r)+1e-4,c=Y(.5,.16,Math.hypot(u-.64,e-.36));return{gx:s/i,gy:r/i,pile:c*.78}}if(o==="back"){const s=Y(.35,.14,Math.hypot((u-.5)/.72,(e-.51)/.6)),r=Y(.2,.08,Math.hypot((u-.26)/.78,(e-.48)/.82)),i=Y(.11,.03,Math.abs(e-.51-Math.sin(Math.max(0,u-.7)*10)*.055))*Y(.66,.73,u)*Y(.96,.88,u),c=Y(.065,.02,Math.hypot(u-.265,e-.365)),a=Y(.065,.02,Math.hypot(u-.275,e-.575)),l=Y(.045,.015,Math.hypot(u-.175,e-.51)),h=Math.max(s,r*.82,i*.72),n=Z(h*(1-.65*Math.max(c,a))*(1-.8*l),0,1);let v=1,m=(e-.51)*.95;u<.34?(v=u-.165,m=(e-.5)*1.15):u>.7&&(v=.92,m=Math.cos((u-.7)*10)*.45+(u>.86?.55:0));const d=Math.hypot(v,m)+1e-5;return{gx:v/d,gy:m/d,pile:n}}else{const s=Y(.37,.12,Math.hypot((u-.49)/.74,(e-.515)/.66)),r=Y(.2,.08,Math.hypot((u-.235)/.74,(e-.49)/.8)),i=Y(.12,.03,Math.abs(e-.52-Math.sin(Math.max(0,u-.71)*9.5)*.055))*Y(.68,.74,u)*Y(.96,.88,u),c=Y(.036,.015,Math.hypot(u-.232,e-.458)),a=Y(.036,.015,Math.hypot(u-.206,e-.542)),l=Y(.034,.012,Math.hypot(u-.246,e-.524)),h=Math.max(c,a,l),n=Y(.22,.04,Math.hypot((u-.49)/.85,(e-.52)/.62)),v=Math.max(s*(.85+.25*n),r*.72,i*.78),m=Z(v*(1-.96*h),0,1);let d=.65,f=Math.sign(e-.515||1)*(.55+Math.abs(e-.515)*2.2);u<.31?(d=u-.23,f=e-.5):u>.71&&(d=.92,f=Math.cos((u-.71)*9.5)*.45+(u>.86?.55:0));const E=Math.hypot(d,f)+1e-5;return{gx:d/E,gy:f/E,pile:m}}}function $e(u,e,o=!1){const s=Math.min(1,960/Math.max(u.naturalWidth,1)),r=Math.max(64,Math.round(u.naturalWidth*s)),i=Math.max(64,Math.round(u.naturalHeight*s)),c=document.createElement("canvas");c.width=r,c.height=i;const a=c.getContext("2d",{willReadFrequently:!0});a.drawImage(u,0,0,r,i);const l=a.getImageData(0,0,r,i).data,h=(w,U)=>{const x=(Z(U,0,i-1)*r+Z(w,0,r-1))*4;return[l[x],l[x+1],l[x+2]]},n=h(Math.round(r*.04),Math.round(i*.06)),v=h(Math.round(r*.96),Math.round(i*.06)),m=h(Math.round(r*.04),Math.round(i*.94)),d=h(Math.round(r*.96),Math.round(i*.94)),f=(n[0]+v[0]+m[0]+d[0])*.25,E=(n[1]+v[1]+m[1]+d[1])*.25,S=(n[2]+v[2]+m[2]+d[2])*.25,R=new Float32Array(r*i);for(let w=0;w<r*i;w++){const U=w*4;R[w]=(2*l[U]+5*l[U+1]+l[U+2])*.125}const y=new Uint8Array(r*i*4);for(let w=2;w<i-2;w++){const U=w/i;for(let x=2;x<r-2;x++){const D=x/r,q=w*r+x,G=q*4,{gx:F,gy:T,pile:p}=we(D,U,e,o);let C=p;if(!o&&p>.01){const re=l[G]-f,ae=l[G+1]-E,he=l[G+2]-S,de=Math.hypot(re,ae,he),ne=Y(14,34,de),M=Y(.45,.78,p);C=p*Math.max(ne,M)}if(C<.01){y[G]=128,y[G+1]=128,y[G+2]=128,y[G+3]=0;continue}const P=Math.round(F*2),_=Math.round(T*2),N=Math.round(-T*2),H=Math.round(F*2),I=(re,ae)=>R[Z(ae,0,i-1)*r+Z(re,0,r-1)],K=R[q],$=(2*K+I(x+P,w+_)+I(x-P,w-_))*.25,X=(2*I(x-N,w-H)+I(x-N-P,w-H-_)+I(x-N+P,w-H+_))*.25,J=(2*I(x+N,w+H)+I(x+N-P,w+H-_)+I(x+N+P,w+H+_))*.25,b=K-.5*(I(x-Math.round(-T),w-Math.round(F))+I(x+Math.round(-T),w+Math.round(F))),ie=5.5+.052*$,j=Z(($-.5*(X+J)+b*.65)/ie,-1,1),te=Z((X-J)/(2*ie),-1,1),ee=.58+.42*j,z=.46*te,se=Z(ee*F-z*T,-1,1),oe=Z(ee*T+z*F,-1,1);y[G]=Math.round(128+127*j),y[G+1]=Math.round(128+127*se),y[G+2]=Math.round(128+127*oe),y[G+3]=Math.round(255*Z(C,0,1))}}const L=[],B=e==="belly"?3e3:2500;let g=e==="belly"?918273:372819;const A=()=>(g=g*1664525+1013904223>>>0,g/4294967296);let k=0;for(;L.length<B&&k<B*8;){k++;const w=.14+A()*.8,U=.22+A()*.58,x=Z(Math.floor(w*r),2,r-3),q=(Z(Math.floor(U*i),2,i-3)*r+x)*4,G=y[q+3]/255;if(G<.28||A()>G*1.15)continue;const{gx:F,gy:T}=we(w,U,e,o),p=l[q]/255,C=l[q+1]/255,P=l[q+2]/255,_=Z(p*1.14+.08,0,1),N=Z(C*1.12+.06,0,1),H=Z(P*1.08+.04,0,1),K=e==="belly"&&w>.3&&w<.68&&Math.abs(U-.52)<.18?.022+A()*.018:.015+A()*.013;L.push({u:w,v:U,gx:F,gy:T,r:p,g:C,b:P,ur:_,ug:N,ub:H,length:K,pile:G,phase:A()*Math.PI*2})}return{width:r,height:i,fibrePixels:y,guardHairs:L}}function O(u,e,o){return Math.max(e,Math.min(o,u))}function Re(u,e,o){const t=O((o-u)/(e-u),0,1);return t*t*(3-2*t)}class Qe{cols=84;rows=52;count;grainX;grainY;pile;recovery;bend;height;vel;sleek;partX;partY;press;skinDx=0;skinDy=0;skinAmount=0;skinU=.48;skinV=.51;skinNx=1;skinNy=0;skinSeated=!1;furTexData;skinTexData;lastPose=null;lastIsReal=!1;constructor(){this.count=this.cols*this.rows,this.grainX=new Float32Array(this.count),this.grainY=new Float32Array(this.count),this.pile=new Float32Array(this.count),this.recovery=new Float32Array(this.count),this.bend=new Float32Array(this.count),this.height=new Float32Array(this.count),this.vel=new Float32Array(this.count),this.sleek=new Float32Array(this.count),this.partX=new Float32Array(this.count),this.partY=new Float32Array(this.count),this.press=new Float32Array(this.count),this.furTexData=new Uint8Array(this.count*4),this.skinTexData=new Uint8Array(this.count*4),this.configurePose("belly",!1),this.clear()}configurePose(e,o){if(this.lastPose===e&&this.lastIsReal===o)return;this.lastPose=e,this.lastIsReal=o;const t=e==="belly";for(let s=0;s<this.rows;s++){const r=(s+.5)/this.rows;for(let i=0;i<this.cols;i++){const c=(i+.5)/this.cols,a=s*this.cols+i,l=we(c,r,e,o);this.grainX[a]=l.gx,this.grainY[a]=l.gy,this.pile[a]=l.pile;const h=.5*Math.sin(53*c+17*r)+.5*Math.sin(35*r-21*c),n=t?.24:.36;this.recovery[a]=n*(1+.26*h)}}}clear(){this.bend.fill(0),this.height.fill(0),this.vel.fill(0),this.sleek.fill(0),this.partX.fill(0),this.partY.fill(0),this.press.fill(0),this.skinDx=0,this.skinDy=0,this.skinAmount=0,this.skinSeated=!1,this.packTextures()}step(e,o,t,s,r=1){this.configurePose(o,t);const i=O(e,.002,.045),c=9/16,a=o==="belly";let l=null;for(const x of s)x.isPalm&&x.pressure>.08&&(!l||x.pressure>l.pressure)&&(l=x);!l&&s.length>0&&s[0].pressure>.08&&(l=s[0]);const h=l?.115:.095,n=Math.exp(-i/h);if(this.skinDx*=n,this.skinDy*=n,l){const x=h*(1-n)*l.pressure;this.skinDx+=x*O(l.vx,-1.1,1.1),this.skinDy+=x*O(l.vy*c,-1.1,1.1);const D=this.skinSeated?-Math.expm1(-i/.032):1;this.skinU+=(l.u-this.skinU)*D,this.skinV+=(l.v-this.skinV)*D,this.skinSeated=!0}else this.skinSeated=!1;const v=Math.hypot(this.skinDx,this.skinDy);if(v<2e-4)this.skinAmount=0;else{this.skinNx=this.skinDx/v,this.skinNy=this.skinDy/v;const x=Math.min(v,.042);this.skinDx=this.skinNx*x,this.skinDy=this.skinNy*x,this.skinAmount=x/.042}const m=a?34:44,d=.69,f=i*m,E=Math.sqrt(1-d*d),S=Math.exp(-d*f),R=S*Math.cos(f*E),y=S*Math.sin(f*E)/E,L=-Math.expm1(-i/.028),B=Math.exp(-i*13);let g=2,A=-1,k=2,w=-1;const U=s.length>0;if(U)for(const x of s){const D=x.radius*2.1;x.u-D<g&&(g=x.u-D),x.u+D>A&&(A=x.u+D),x.v-D/c<k&&(k=x.v-D/c),x.v+D/c>w&&(w=x.v+D/c)}for(let x=0;x<this.rows;x++){const D=(x+.5)/this.rows,q=U&&D>=k&&D<=w;for(let G=0;G<this.cols;G++){const F=x*this.cols+G,T=this.pile[F];if(T<.02){this.press[F]*=B;continue}const p=(G+.5)/this.cols,C=this.grainX[F],P=this.grainY[F],_=this.bend[F],N=Math.exp(-i*this.recovery[F]*(1+2.8*O(1-2.6*_,0,1))/Math.max(.65,r));let H=_*N,I=this.sleek[F]*Math.exp(-i*.52),K=this.partX[F]*N,$=this.partY[F]*N,X=this.press[F]*B,J=0,b=0;if(q&&p>=g&&p<=A)for(let ee=0;ee<s.length;ee++){const z=s[ee];if(z.pressure<.05)continue;const se=p-z.u,oe=(D-z.v)*c,re=se*se+oe*oe,ae=z.radius,he=ae*ae;if(re>he*4)continue;const de=Math.exp(-re/(he*.65)),ne=z.pressure*de;J=Math.max(J,ne*(z.isPalm?.72:1)),X=Math.max(X,ne*(z.isPalm?.78:1));const M=z.vx,Se=z.vy*c,pe=Math.hypot(M,Se),Xe=pe*i;if(pe>.025||z.scritch>.15){const me=pe>.025?M/pe:-C,ve=pe>.025?Se/pe:-P,Ee=me*C+ve*P,Oe=ve*C-me*P,fe=O(-1.15*Ee+(a?.62:.28)*Math.abs(Oe)+z.scritch*.65,0,1.35),Te=O(Ee,0,1),ke=(Xe+z.scritch*i*.28)*ne,ye=-Math.expm1(-ke*(a?48:38));if(fe>.06){const ze=O(fe*T*(.95+.35*r),0,1);H+=(ze-H)*ye,I*=1-ye*.85}else Te>.15&&(H*=1-ye*Te*.82,I+=(Te*T-I)*ye*1.15);const ge=Math.sqrt(re)+1e-4,Ye=se/ge,qe=oe/ge,Me=z.isPalm?.25:.85,Ae=Math.exp(-Math.pow((ge/ae-.68)/.55,2)),Pe=-Math.expm1(-ke*26);K+=(me*.55+Ye*Me*Ae-K)*Pe*(.45+.55*fe),$+=(ve*.55+qe*Me*Ae-$)*Pe*(.45+.55*fe);const Ce=-(se*me+oe*ve)/ae;Ce>.15&&Ce<1.35&&fe>.12&&(b=Math.max(b,fe*ne*.85*T))}}const ie=H*(1-.88*J);let j=this.height[F],te=this.vel[F];if(J>.08&&j>ie)j+=(ie-j)*L,te=0;else{const ee=j-ie,z=ie+ee*R+(te+d*ee*m)*(y/m),se=te*R-(ee*m+d*te)*y;j=O(z,0,1.15),te=se}b>j&&(j+=(b-j)*.45,te+=(b-j)*8),this.bend[F]=O(H,0,1),this.height[F]=O(j,0,1),this.vel[F]=O(te,-12,12),this.sleek[F]=O(I,0,1),this.partX[F]=O(K,-1,1),this.partY[F]=O($,-1,1),this.press[F]=O(X,0,1)}}this.packTextures()}packTextures(){const o=this.skinAmount>.005;for(let t=0;t<this.rows;t++){const s=(t+.5)/this.rows;for(let r=0;r<this.cols;r++){const i=(r+.5)/this.cols,c=t*this.cols+r,a=c*4,l=O(.25+.75*this.height[c]-.24*this.sleek[c],0,1);this.furTexData[a]=Math.round(l*255),this.furTexData[a+1]=Math.round((this.partX[c]*.5+.5)*255),this.furTexData[a+2]=Math.round((this.partY[c]*.5+.5)*255),this.furTexData[a+3]=Math.round(this.press[c]*255);let h=0,n=0,v=0;if(o&&this.pile[c]>.1){const m=i-this.skinU,d=(s-this.skinV)*.5625;if(Math.abs(m)<.24&&Math.abs(d)<.24){const f=m*this.skinNx+d*this.skinNy,S=(-m*this.skinNy+d*this.skinNx)/.068;if(Math.abs(S)<2.4&&f>-.16&&f<.16){const R=Re(.18,.3,i)*(1-Re(.68,.78,i))*this.pile[c],y=this.skinAmount*R,L=Math.exp(-S*S),B=.042-.014*Math.min(S*S,2),g=(f-B)/.019,A=Math.exp(-g*g),k=Math.exp(-Math.pow((f+.015)/(f<-.015?.082:.052),2)),w=y*L*(.024*k-.004*A);h=this.skinNx*w,n=this.skinNy*w/.5625;const U=-.57*this.skinNx-.82*this.skinNy;v=y*L*(U*.32*g*A-.045*A)}}}this.skinTexData[a]=Math.round(O(h*16+.5,0,1)*255),this.skinTexData[a+1]=Math.round(O(n*16+.5,0,1)*255),this.skinTexData[a+2]=Math.round(O(v*1.6+.5,0,1)*255),this.skinTexData[a+3]=Math.round(this.sleek[c]*255)}}}sampleAt(e,o){const t=O(e*this.cols-.5,0,this.cols-1.001),s=O(o*this.rows-.5,0,this.rows-1.001),r=Math.floor(t),i=Math.floor(s),c=t-r,a=s-i,l=i*this.cols+r,h=l+1,n=l+this.cols,v=n+1,m=f=>(f[l]*(1-c)+f[h]*c)*(1-a)+(f[n]*(1-c)+f[v]*c)*a,d=l*4;return{height:m(this.height)-m(this.sleek)*.25,partX:m(this.partX),partY:m(this.partY),press:m(this.press),skinX:(this.skinTexData[d]/255-.5)/16,skinY:(this.skinTexData[d+1]/255-.5)/16}}}const Je=`#version 300 es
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
`,et=`#version 300 es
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
`;function Be(u,e,o){const t=u.createShader(e);if(u.shaderSource(t,o),u.compileShader(t),!u.getShaderParameter(t,u.COMPILE_STATUS))throw new Error(`GuardHair shader error: ${u.getShaderInfoLog(t)}`);return t}const tt=1800,le=7,xe=6;class it{constructor(e){this.gl=e;const o=e.createProgram(),t=Be(e,e.VERTEX_SHADER,Je),s=Be(e,e.FRAGMENT_SHADER,et);if(e.attachShader(o,t),e.attachShader(o,s),e.linkProgram(o),e.deleteShader(t),e.deleteShader(s),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`GuardHair link error: ${e.getProgramInfoLog(o)}`);this.prog=o,this.vao=e.createVertexArray(),this.vbo=e.createBuffer(),e.bindVertexArray(this.vao),e.bindBuffer(e.ARRAY_BUFFER,this.vbo),e.bufferData(e.ARRAY_BUFFER,this.underBuf.byteLength,e.STREAM_DRAW);const r=le*4;e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,r,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,r,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,1,e.FLOAT,!1,r,24),e.bindVertexArray(null)}prog;vao;vbo;underBuf=new Float32Array(tt*xe*le);overBuf=new Float32Array(700*xe*le);underVertCount=0;overVertCount=0;prepare(e,o,t,s,r,i,c){let a=0,l=0;const h=this.underBuf.length-xe*le,n=this.overBuf.length-xe*le;if(i>.55||e.length===0){this.underVertCount=0,this.overVertCount=0;return}const v=1-Math.min(1,i*1.9),m=c?.72:1;for(let d=0;d<e.length;d++){const f=e[d],E=o.sampleAt(f.u,f.v),S=Math.max(0,E.height),R=Math.hypot(E.partX,E.partY);if(S*1.15+R*.42<.055)continue;const L=f.u+E.skinX,B=f.v+E.skinY,g=t(L,B);if(g.x<-.05||g.x>1.05||g.y<-.05||g.y>1.05)continue;const A=Math.sin(r*9+f.phase)*.08*S,k=-f.gx*(.45+.95*S)+E.partX*1.15-f.gy*A,w=-f.gy*(.45+.95*S)+E.partY*1.15+f.gx*A,U=Math.hypot(k,w)+1e-4,x=k/U,D=w/U,q=f.length*(.28+.68*S+.22*R),G=g.x+x*q/Math.max(s*.66,.58),F=g.y+D*q,T=-D*.00115/Math.max(s*.72,.62),p=x*.00115,C=.16,P=1.06+.18*S,_=Math.min(1,f.r*.92*m),N=Math.min(1,f.g*.9*m),H=Math.min(1,f.b*.88*m),I=Math.min(1,(f.r*.55+f.ur*.45)*P*m),K=Math.min(1,(f.g*.55+f.ug*.45)*P*m),$=Math.min(1,(f.b*.55+f.ub*.45)*P*m),X=Math.min(.46,(.08+S*.42+R*.14)*f.pile)*v,J=(b,ie,j)=>{const te=X*.55*j,ee=X*.88*j,z=g.x-T,se=g.y-p,oe=g.x+T,re=g.y+p,ae=G-T*C,he=F-p*C,de=G+T*C,ne=F+p*C;let M=ie;return b[M++]=z,b[M++]=se,b[M++]=_,b[M++]=N,b[M++]=H,b[M++]=te,b[M++]=-1,b[M++]=oe,b[M++]=re,b[M++]=_,b[M++]=N,b[M++]=H,b[M++]=te,b[M++]=1,b[M++]=ae,b[M++]=he,b[M++]=I,b[M++]=K,b[M++]=$,b[M++]=ee,b[M++]=-1,b[M++]=ae,b[M++]=he,b[M++]=I,b[M++]=K,b[M++]=$,b[M++]=ee,b[M++]=-1,b[M++]=oe,b[M++]=re,b[M++]=_,b[M++]=N,b[M++]=H,b[M++]=te,b[M++]=1,b[M++]=de,b[M++]=ne,b[M++]=I,b[M++]=K,b[M++]=$,b[M++]=ee,b[M++]=1,M};a<=h&&(a=J(this.underBuf,a,1)),E.press>.22&&E.press<.82&&S>.1&&l<=n&&(l=J(this.overBuf,l,.72))}this.underVertCount=a/le,this.overVertCount=l/le}drawUnderHand(){this.drawBuffer(this.underBuf,this.underVertCount)}drawOverFingertips(){this.drawBuffer(this.overBuf,this.overVertCount)}drawBuffer(e,o){if(o<=0)return;const t=this.gl;t.useProgram(this.prog),t.bindVertexArray(this.vao),t.bindBuffer(t.ARRAY_BUFFER,this.vbo),t.bufferData(t.ARRAY_BUFFER,e.subarray(0,o*le),t.STREAM_DRAW),t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.drawArrays(t.TRIANGLES,0,o),t.disable(t.BLEND),t.bindVertexArray(null)}}const ue=28,at=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aUv; // [0..1] in hand sprite space

uniform vec2 uCenter;         // contact point in stage coords [0..1]
uniform vec2 uSize;           // hand quad (width, height) in stage coords
uniform float uAngle;         // wrist yaw in radians
uniform float uRollCos;       // 3D palm-flip foreshortening
uniform float uIsPalmUp;      // 1 = palm-up flip pose
uniform float uPressure;      // 0 = hovering, 1 = pressing into fur
uniform float uGrip;          // 0 = petting/pressing, 1 = closed cupped paw/tail grip!
uniform float uSpread;        // finger spread
uniform float uFingerCurl[5]; // per-finger flex/scritch curl
uniform vec2 uSlip;           // fur-friction fingertip lag in stage space
uniform float uContourWrap;   // 0..1 how close fingertips are to cat's rounded upper edge
uniform float uShadowPass;    // 1 = cast shadow pass
uniform float uAspect;

out vec2 vUv;
out vec2 vStagePos;
out float vFlexShade;
out float vIsFingerPad;

float fingerWeight(vec2 p, vec2 base, vec2 tip, float width) {
  vec2 ba = tip - base;
  float len2 = max(dot(ba, ba), 1e-4);
  float t = clamp(dot(p - base, ba) / len2, 0.0, 1.15);
  float d = length(p - (base + ba * t));
  return exp(-(d * d) / (width * width)) * smoothstep(0.02, 0.28, t);
}

void main() {
  vUv = aUv;
  // Smooth broad biomechanical finger flex, spread & contour-cupping (never pinches or folds fingertips!)
  float upperHand = smoothstep(0.58, 0.14, aUv.y);
  float avgCurl = (uFingerCurl[1] + uFingerCurl[2] + uFingerCurl[3]) * 0.333 + uContourWrap * 0.30;
  float flexCompress = avgCurl * 0.085 * (1.0 - uGrip) * upperHand;
  float spreadScale = 1.0 + (uSpread - 0.46) * 0.14 * (1.0 - uGrip) * upperHand;

  vec2 p = aUv;
  p.y = mix(p.y, 0.56 + (p.y - 0.56) * (1.0 - flexCompress), upperHand);
  p.x = 0.48 + (p.x - 0.48) * spreadScale;

  float shade = (avgCurl * 0.16 + uContourWrap * 0.16) * upperHand;
  float fingerPadMask = smoothstep(0.50, 0.16, aUv.y);

  // Pivot anchor:
  //  - When petting (uGrip=0): anchor around upper fingers/knuckles (0.44, 0.30) so fingertips touch the exact cursor!
  //  - When gripping paw/tail (uGrip=1): anchor right inside the cupped thumb-index grip loop (0.41, 0.39)!
  vec2 petAnchor = uIsPalmUp < 0.5 ? vec2(0.44, 0.30) : vec2(0.48, 0.36);
  vec2 gripAnchor = vec2(0.41, 0.39);
  vec2 anchor = mix(petAnchor, gripAnchor, uGrip);

  vec2 local = p - anchor;
  local.x *= uRollCos;

  // Subtle physical press settling (hand moves closer to cat surface & settles slightly downward)
  float depthScale = mix(1.05, 0.96, uPressure);
  local *= depthScale;

  vec2 stageOff = local * uSize;
  vec2 physOff = vec2(stageOff.x * uAspect, stageOff.y);
  float c = cos(uAngle), s = sin(uAngle);
  vec2 rotOff = vec2(c * physOff.x - s * physOff.y, s * physOff.x + c * physOff.y);
  vec2 finalStage = uCenter + vec2(rotOff.x / uAspect, rotOff.y);

  // Biomechanical fur-friction slip lag on distal fingers!
  finalStage += uSlip * fingerPadMask * (1.0 - uGrip * 0.6);

  // === FULL-SLEEVE FOREARM REACH (sleeveReach — connects wrist seamlessly off bottom screen edge!) ===
  float armT = smoothstep(0.74, 1.0, aUv.y);
  if (armT > 0.001) {
    // Natural right-arm elbow/shoulder exit point off the bottom edge of the screen
    float exitCenterX = clamp(uCenter.x + 0.18, 0.32, 0.90);
    float wristSpanX = (aUv.x - 0.64) * uSize.x * 1.08;
    vec2 cuffTarget = vec2(exitCenterX + wristSpanX, max(finalStage.y, 1.05));
    // Smooth cubic reach so forearm never kinks!
    float reachBlend = armT * armT * (3.0 - 2.0 * armT);
    finalStage = mix(finalStage, cuffTarget, reachBlend);
  }

  // Note: In shadow pass, we compute 3D height-stepped offset in fragment/vertex!
  // Base tight contact offset in vertex; extra cloth step-down blur handled cleanly in fragment!
  if (uShadowPass > 0.5) {
    float hoverH = 1.0 - uPressure * 0.82;
    finalStage.x += (0.004 + 0.022 * hoverH) / uAspect;
    finalStage.y += 0.006 + 0.030 * hoverH;
  }

  vStagePos = finalStage;
  vFlexShade = clamp(shade, 0.0, 0.30);
  vIsFingerPad = fingerPadMask;

  gl_Position = vec4(finalStage.x * 2.0 - 1.0, 1.0 - finalStage.y * 2.0, 0.0, 1.0);
}
`,st=`#version 300 es
precision highp float;

in vec2 vUv;
in vec2 vStagePos;
in float vFlexShade;
in float vIsFingerPad;

uniform sampler2D uTexPet;
uniform sampler2D uTexPress;
uniform sampler2D uTexGrip;
uniform sampler2D uTexFlip;
uniform sampler2D uFibreMap;   // Cat's fibre & pile mask (A = catPile 0..1)
uniform sampler2D uCatTex;     // Underlying cat photo for real warm fur-bounce & micro-tuft immersion!

uniform float uHasPress;
uniform float uHasGrip;
uniform float uIsPalmUp;
uniform float uPressBlend;     // 0 = relaxed open (uTexPet), 1 = arched pressing into fur (uTexPress)
uniform float uGrip;           // 0 = petting, 1 = closed cupped grip (uTexGrip)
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

vec4 sampleBlendedHand(vec2 uv) {
  if (uv.x < 0.06 || uv.x > 0.94 || uv.y < 0.06) return vec4(0.0);
  if (uIsPalmUp > 0.5) {
    return texture(uTexFlip, uv);
  }

  vec4 cPet = texture(uTexPet, uv);

  // Use uTexPress ONLY when actively scritching (uPressBlend) or passing through mid-grip,
  // keeping normal smooth petting strokes 100% razor-sharp single-exposure uTexPet!
  vec4 cBase = cPet;
  if (uPressBlend > 0.02 && uHasPress > 0.5) {
    vec4 cPress = texture(uTexPress, uv);
    cBase = mix(cPet, cPress, smoothstep(0.05, 0.95, uPressBlend));
  }

  if (uGrip > 0.01 && uHasGrip > 0.5) {
    vec4 cGrip = texture(uTexGrip, uv);
    float g = smoothstep(0.05, 0.95, uGrip);
    return mix(cBase, cGrip, g);
  }
  return cBase;
}

void main() {
  if (vUv.x < 0.06 || vUv.x > 0.94 || vUv.y < 0.06) discard;
  vec2 catUv = clamp(stageToCatUv(vStagePos), vec2(0.002), vec2(0.998));
  vec4 catFibre = texture(uFibreMap, catUv);
  float catPile = catFibre.a; // 0 = lower flat linen cloth, 0.4..1.0 = thick 3D plush cat fur!

  if (uShadowPass > 0.5) {
    // 3D height-aware shadow: tight warm contact occlusion on rounded 3D cat fur vs softer airy shadow on lower cloth!
    float blur = mix(0.024, 0.0055, uPressure * (0.30 + 0.70 * catPile));
    float a = 0.0;
    a += sampleBlendedHand(vUv).a * 0.24;
    a += sampleBlendedHand(vUv + vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2(-blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0,  blur)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0, -blur)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( blur,  blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur,  blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2( blur, -blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur, -blur) * 0.72).a * 0.08;

    float strengthOnCat = mix(0.18, 0.40, uPressure);
    float strengthOnCloth = mix(0.12, 0.20, uPressure);
    float shadowAlpha = a * mix(strengthOnCloth, strengthOnCat, catPile);
    if (shadowAlpha < 0.004) discard;

    vec3 shadowCol = mix(vec3(0.24, 0.18, 0.14), vec3(0.16, 0.10, 0.06), catPile);
    fragColor = vec4(shadowCol, shadowAlpha);
    return;
  }

  vec4 tex = sampleBlendedHand(vUv);
  if (tex.a < 0.015) discard;

  vec3 col = tex.rgb;
  float alpha = tex.a;

  // 1. Realistic knuckle/finger arch shading when pressing or curling over cat contour
  col *= (1.0 - vFlexShade * 0.55);

  // 2. TRUE FUR-TO-SKIN CONTACT IMMERSION!
  // Sample the actual cat fur color right underneath this finger pixel!
  vec3 furUnder = texture(uCatTex, catUv).rgb;
  float contactSink = uPressure * catPile * vIsFingerPad;

  // Warm subsurface fur-color bounce onto pressed fingertips (orange glow on orange fur, creamy glow on white belly!)
  float rimFactor = smoothstep(0.98, 0.35, alpha);
  col = mix(col, col * (0.62 + 0.48 * furUnder), contactSink * (0.18 + 0.32 * rimFactor));

  // Soft contact crevice shading right along the sunken finger rim
  col *= (1.0 - contactSink * rimFactor * 0.14);

  // 3. MICRO-FUR RIM TUFT OVERLAP (ONLY on the outer 3-5px fingertip cushion boundary — NEVER on back of hand!)
  if (contactSink > 0.18 && alpha < 0.92) {
    vec2 lockDir = normalize((catFibre.gb * 2.0 - 1.0) + vec2(1e-4));
    vec2 perp = vec2(-lockDir.y, lockDir.x);
    // Fine directional cat-hair wisps nibbling gently into the outer 4px rim of the sunken finger pad!
    vec2 furCoord = vec2(dot(vStagePos * vec2(uAspect, 1.0), lockDir) * 95.0, dot(vStagePos * vec2(uAspect, 1.0), perp) * 420.0);
    float wisps = vnoise(furCoord) * 0.65 + vnoise(furCoord * 2.1 + 7.3) * 0.35;
    float tuftMask = smoothstep(0.36, 0.82, wisps) * contactSink * smoothstep(0.92, 0.15, alpha);
    // Blend actual underlying cat fur color wisps softly onto the very rim of the buried fingertip!
    col = mix(col, furUnder * 1.04, tuftMask * 0.68);
    alpha *= (1.0 - tuftMask * 0.48);
  }

  fragColor = vec4(col, alpha);
}
`;function Ue(u,e,o){const t=u.createShader(e);if(u.shaderSource(t,o),u.compileShader(t),!u.getShaderParameter(t,u.COMPILE_STATUS))throw new Error(`Hand shader error: ${u.getShaderInfoLog(t)}`);return t}class rt{constructor(e){this.gl=e;const o=e.createProgram(),t=Ue(e,e.VERTEX_SHADER,at),s=Ue(e,e.FRAGMENT_SHADER,st);if(e.attachShader(o,t),e.attachShader(o,s),e.linkProgram(o),e.deleteShader(t),e.deleteShader(s),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`Hand link error: ${e.getProgramInfoLog(o)}`);this.prog=o;for(const h of["uTexPet","uTexPress","uTexGrip","uTexFlip","uFibreMap","uCatTex","uHasPress","uHasGrip","uCenter","uSize","uAngle","uRollCos","uIsPalmUp","uPressure","uPressBlend","uGrip","uSpread","uFingerCurl","uSlip","uContourWrap","uShadowPass","uAspect","uTexAspect","uSizeScale","uChonkScale","uMobileZoom","uCenterU"])this.u[h]=e.getUniformLocation(o,h);const r=[];for(let h=0;h<=ue;h++)for(let n=0;n<=ue;n++)r.push(n/ue,h/ue);const i=[],c=ue+1;for(let h=0;h<ue;h++)for(let n=0;n<ue;n++){const v=h*c+n,m=v+1,d=v+c,f=d+1;i.push(v,m,d,d,m,f)}this.indexCount=i.length,this.vao=e.createVertexArray(),e.bindVertexArray(this.vao);const a=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,a),e.bufferData(e.ARRAY_BUFFER,new Float32Array(r),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const l=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,l),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),e.STATIC_DRAW),e.bindVertexArray(null),this.texPet=this.loadHandTexture("./hands/hand-pet.png",()=>{this.petReady=!0}),this.texPress=this.loadHandTexture("./hands/hand-press.png",()=>{this.pressReady=!0}),this.texGrip=this.loadHandTexture("./hands/hand-grip.png",()=>{this.gripReady=!0}),this.texFlip=this.loadHandTexture("./hands/hand-flip.png",()=>{this.flipReady=!0})}prog;vao;indexCount;texPet;texPress;texGrip;texFlip;petReady=!1;pressReady=!1;gripReady=!1;flipReady=!1;u={};loadHandTexture(e,o){const t=this.gl,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Image;return r.decoding="async",r.onload=()=>{t.bindTexture(t.TEXTURE_2D,s),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),o()},r.src=e,s}renderHands(e,o,t,s,r,i,c,a,l,h){if(!this.petReady)return;const n=this.gl;n.useProgram(this.prog),n.bindVertexArray(this.vao),n.enable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA);const v=(m,d,f)=>{n.activeTexture(n.TEXTURE0+m),n.bindTexture(n.TEXTURE_2D,d),n.uniform1i(f,m)};v(0,this.texPet,this.u.uTexPet),v(1,this.texPress,this.u.uTexPress),v(2,this.texGrip,this.u.uTexGrip),v(3,this.texFlip,this.u.uTexFlip),v(4,s,this.u.uFibreMap),v(5,t,this.u.uCatTex),n.uniform1f(this.u.uHasPress,this.pressReady?1:0),n.uniform1f(this.u.uHasGrip,this.gripReady?1:0),n.uniform1f(this.u.uAspect,o),n.uniform1f(this.u.uTexAspect,r),n.uniform1f(this.u.uSizeScale,i),n.uniform1f(this.u.uChonkScale,c),n.uniform1f(this.u.uMobileZoom,a),n.uniform1f(this.u.uCenterU,l);for(const m of e){if(!m.active)continue;const d=m.palmFacing,f=d<0&&this.flipReady,E=Math.max(.24,Math.min(1,Math.abs(d)*1.12)),S=o<1?.44:.6,R=S/Math.max(o,.55),y=m.pressure*Math.max(0,Math.min(1,(.48-m.y)*4.5)),L=.5+.5*Math.sin(h*22),B=m.scritchEnergy>.32?Math.min(1,(m.scritchEnergy-.32)*1.6*(.45+.55*L)):0;n.uniform2f(this.u.uCenter,m.x,m.y),n.uniform2f(this.u.uSize,R,S),n.uniform1f(this.u.uAngle,m.wristAngle),n.uniform1f(this.u.uRollCos,E),n.uniform1f(this.u.uIsPalmUp,f?1:0),n.uniform1f(this.u.uPressure,m.pressure),n.uniform1f(this.u.uPressBlend,B),n.uniform1f(this.u.uGrip,m.gripAmount),n.uniform1f(this.u.uSpread,m.fingerSpread),n.uniform1fv(this.u.uFingerCurl,m.fingerCurls),n.uniform2f(this.u.uSlip,m.slipX,m.slipY),n.uniform1f(this.u.uContourWrap,y),n.uniform1f(this.u.uShadowPass,1),n.drawElements(n.TRIANGLES,this.indexCount,n.UNSIGNED_SHORT,0),n.uniform1f(this.u.uShadowPass,0),n.drawElements(n.TRIANGLES,this.indexCount,n.UNSIGNED_SHORT,0)}n.disable(n.BLEND),n.bindVertexArray(null)}}const Fe=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`,ot=`#version 300 es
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
  float wHead = exp(-dot((p - headC) / vec2(0.14, 0.18), (p - headC) / vec2(0.14, 0.18)));
  p = mix(p, rotAround(p, headC, -uHeadTilt * 0.18), wHead);
  p.x -= uChinEcstasy * 0.013 * wHead;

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

  // Blend pixel-locked blissful/playful expressions cleanly into belly view
  if (isStudio > 0.5 && isBelly > 0.5) {
    if (uHasBlissTex > 0.5) {
      float blissBlend = smoothstep(0.42, 0.84, uBliss) * (1.0 - smoothstep(0.0, 0.28, uBellyTrap));
      blissBlend = max(blissBlend, uChinEcstasy * 0.92);
      if (blissBlend > 0.01) {
        vec3 bCol = sampleStudioExtended(uTexBellyBliss, midUv);
        rootCol = mix(rootCol, bCol, blissBlend);
        midCol = mix(midCol, bCol, blissBlend);
        tipCol = mix(tipCol, bCol, blissBlend);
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
  float valley = smoothstep(0.18, -0.78, crest);
  vec3 undercoat = min(vec3(1.0), rootCol * 1.14 + vec3(0.04, 0.032, 0.024));
  vec3 deepBase = mix(rootCol, undercoat, activity * 0.38) * (1.0 - activity * (0.14 + 0.24 * valley));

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
  float cushionSlope = dot(pGrad, vec2(0.62, 0.78));
  float cushionRing = clamp((0.25 * (pR + pL + pD + pU) - press * 0.85) * 2.4, 0.0, 1.0);
  col *= (1.0 - press * pile * 0.17 + cushionSlope * pile * 0.38);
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
`,nt=`#version 300 es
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
`;function Le(u,e,o){const t=u.createShader(e);if(!t)throw new Error("Unable to allocate WebGL2 shader");if(u.shaderSource(t,o),u.compileShader(t),!u.getShaderParameter(t,u.COMPILE_STATUS)){const s=u.getShaderInfoLog(t)||"Unknown shader compile error";throw u.deleteShader(t),new Error(`Shader compile error:
${s}`)}return t}function _e(u,e,o){const t=Le(u,u.VERTEX_SHADER,e),s=Le(u,u.FRAGMENT_SHADER,o),r=u.createProgram();if(!r)throw new Error("Unable to allocate WebGL2 program");if(u.attachShader(r,t),u.attachShader(r,s),u.linkProgram(r),u.deleteShader(t),u.deleteShader(s),!u.getProgramParameter(r,u.LINK_STATUS)){const i=u.getProgramInfoLog(r)||"Unknown link error";throw u.deleteProgram(r),new Error(`Program link error:
${i}`)}return r}class lt{constructor(e){this.canvas=e;const o=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!o)throw new Error("WebGL2 is required for the fur simulation renderer.");this.gl=o,this.vao=o.createVertexArray(),this.photoProg=_e(o,Fe,ot),this.procProg=_e(o,Fe,nt),this.cacheUniforms(),this.furStateTex=this.createGridTexture(this.furGrid.cols,this.furGrid.rows,this.furGrid.furTexData),this.skinStateTex=this.createGridTexture(this.furGrid.cols,this.furGrid.rows,this.furGrid.skinTexData),this.guardHairPass=new it(o),this.handRenderer=new rt(o),this.studioBack=this.loadCoatAsset("./cats/demo-back.jpg",16/9,"back",!1,!0),this.studioBelly=this.loadCoatAsset("./cats/demo-belly.jpg",16/9,"belly",!1,!0),this.studioBellyBliss=this.loadCoatAsset("./cats/demo-belly-bliss.jpg",16/9,"belly",!1,!1),this.studioBellyTrap=this.loadCoatAsset("./cats/demo-belly-trap.jpg",16/9,"belly",!1,!1),this.realBelly=this.loadCoatAsset("./cats/real-belly.jpg",1170/731,"belly",!0,!0),this.realFace=this.loadCoatAsset("./cats/real-face.jpg",801/900,"back",!0,!0)}gl;vao;photoProg;procProg;photoU={};procU={};furGrid=new Qe;furStateTex;skinStateTex;guardHairPass;handRenderer;studioBack;studioBelly;studioBellyBliss;studioBellyTrap;realBelly;realFace;createGridTexture(e,o,t){const s=this.gl,r=s.createTexture();return s.bindTexture(s.TEXTURE_2D,r),s.pixelStorei(s.UNPACK_ALIGNMENT,1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,e,o,0,s.RGBA,s.UNSIGNED_BYTE,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),r}loadCoatAsset(e,o,t,s,r){const i=this.gl,c=i.createTexture();i.bindTexture(i.TEXTURE_2D,c),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array([225,213,195,255])),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);const a=i.createTexture();i.bindTexture(i.TEXTURE_2D,a),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array([128,128,128,200])),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);const l={tex:c,fibreTex:a,aspect:o,ready:!1,fibreReady:!1,analysed:null},h=new Image;return h.decoding="async",h.onload=()=>{h.naturalWidth<16||(i.bindTexture(i.TEXTURE_2D,c),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,h),i.generateMipmap(i.TEXTURE_2D),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),l.aspect=h.naturalWidth/Math.max(h.naturalHeight,1),l.ready=!0,r&&setTimeout(()=>{const n=$e(h,t,s);i.bindTexture(i.TEXTURE_2D,a),i.pixelStorei(i.UNPACK_ALIGNMENT,1),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,n.width,n.height,0,i.RGBA,i.UNSIGNED_BYTE,n.fibrePixels),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),l.analysed=n,l.fibreReady=!0},0))},h.src=e,l}cacheUniforms(){const e=this.gl;for(const o of["uTexBack","uTexBelly","uTexBellyBliss","uTexBellyTrap","uFibreBack","uFibreBelly","uFurState","uSkinState","uHasBlissTex","uHasTrapTex","uHasFibreBack","uHasFibreBelly","uResolution","uAspect","uBackTexAspect","uPhotoMode","uTime","uDarkTheme","uFlip","uBliss","uPurr","uBellyTrap","uKnead","uChinEcstasy","uRumpLift","uNoseSquish","uHeadTilt","uHeadLift","uEarFlat","uEarTwitch","uTailStretch","uPawFront","uPawHind","uBreathPhase","uSizeScale","uChonkScale"])this.photoU[o]=e.getUniformLocation(this.photoProg,o);for(const o of["uFurState","uSkinState","uResolution","uAspect","uTime","uDarkTheme","uColorPrimary","uColorSecondary","uColorBelly","uColorAccent","uColorPink","uEyeColor","uPatternType","uFluff","uSheen","uFlip","uBliss","uPurr","uBellyTrap","uKnead","uChinEcstasy","uRumpLift","uNoseSquish","uHeadTilt","uHeadLift","uEyeOpen","uPupilDilation","uGaze","uEarFlat","uEarTwitch","uTailStretch","uBreathPhase","uSizeScale","uChonkScale","uHandPos","uHandActive"])this.procU[o]=e.getUniformLocation(this.procProg,o)}clearFurField(){this.furGrid.clear()}resize(e,o,t=Math.min(window.devicePixelRatio||1,2)){const s=Math.max(2,Math.round(e*t)),r=Math.max(2,Math.round(o*t));(this.canvas.width!==s||this.canvas.height!==r)&&(this.canvas.width=s,this.canvas.height=r)}mobileZoomAndCenter(e){const o=Math.max(0,Math.min(1,(e-.55)/.5700000000000001)),t=o*o*(3-2*o);return{zoom:1.16+(1-1.16)*t,centerU:.53+(.5-.53)*t}}stageToPhoto(e,o,t,s,r,i,c,a){const l=Math.max(.72,c),h=l*(1+(a-1)*.45),{zoom:n,centerU:v}=this.mobileZoomAndCenter(t);let m=(e-.5)/(l*n),d=(o-.5)/(h*n);if(r){const f=i?.45:.62,E=i?.48:.44;return t>=s?d*=s/t:m*=t/s,{u:m+f,v:d+E}}else return d*=s/t,{u:m+v,v:d+.5}}photoToStage(e,o,t,s,r,i,c,a){const l=Math.max(.72,c),h=l*(1+(a-1)*.45),{zoom:n,centerU:v}=this.mobileZoomAndCenter(t);if(r){const m=i?.45:.62,d=i?.48:.44;return t>=s?{x:(e-m)*(l*n)+.5,y:(o-d)*(t/s)*(h*n)+.5}:{x:(e-m)*(s/t)*(l*n)+.5,y:(o-d)*(h*n)+.5}}else return{x:(e-v)*(l*n)+.5,y:(o-.5)*(t/s)*(h*n)+.5}}buildPhotoPads(e,o,t,s,r,i,c,a,l){const h=[],n=(y,L)=>a?{u:y,v:L}:this.stageToPhoto(y,L,o,t,s,r,i,c),v=Math.max(.72,i),{zoom:m}=this.mobileZoomAndCenter(o),d=a?1:t/o/(v*m),f=a?1:1/(v*m),E=o<1?.44:.6,S=E/Math.max(o,.55),R=[[-.14,.1],[-.11,-.1],[-.03,-.15],[.06,-.13],[.17,-.05]];for(const y of e){if(!y.active||y.pressure<.05)continue;const L=Math.cos(y.wristAngle),B=Math.sin(y.wristAngle),g=n(y.x,y.y);if(h.push({u:g.u,v:g.v,vx:y.vx*f,vy:y.vy*d,radius:.072,pressure:y.pressure*.85,scritch:y.scritchEnergy,isPalm:!0}),y.source==="webcam")for(const A of y.fingertips){if(A.pressure<.08)continue;const k=n(A.x,A.y);h.push({u:k.u,v:k.v,vx:A.vx*f,vy:A.vy*d,radius:.032,pressure:A.pressure,scritch:y.scritchEnergy,isPalm:!1})}else if(l){const A=(y.fingerSpread-.45)*.065;for(let k=0;k<5;k++){const w=y.gesture==="point"?k===1?1:0:y.gesture==="pinch"?k<=1?1:.2:1;if(w<.1)continue;let U=R[k][0]+(k-2)*A,x=R[k][1]+y.fingerCurls[k]*.065;U*=.95*S,x*=.95*E;const D=L*(U*o)-B*x,q=B*(U*o)+L*x,G=y.x+D/o,F=y.y+q,T=n(G,F);h.push({u:T.u,v:T.v,vx:y.vx*f,vy:y.vy*d,radius:.028,pressure:y.pressure*w,scritch:y.scritchEnergy,isPalm:!1})}}else{const A=[[0,0],[-.024,-.012],[.024,-.012]];for(let k=0;k<A.length;k++){const w=y.x+A[k][0],U=y.y+A[k][1],x=n(w,U);h.push({u:x.u,v:x.v,vx:y.vx*f,vy:y.vy*d,radius:k===0?.036:.026,pressure:y.pressure*(k===0?1:.82),scritch:y.scritchEnergy,isPalm:!1})}}}return h}render(e,o,t,s,r,i,c=!0){const a=this.gl,l=this.canvas.width,h=this.canvas.height,n=l/Math.max(h,1),v=t.flipProgress>.5,m=s.renderMode==="real_photo",d=s.renderMode==="studio_photo"&&this.studioBack.ready||s.renderMode==="real_photo"&&this.realBelly.ready,f=m?v?this.realBelly:this.realFace:v?this.studioBelly:this.studioBack,E=f.aspect,S=this.buildPhotoPads(r,n,E,m,v,t.sizeScale,t.chonkScale,!d,c);if(this.furGrid.step(e,v?"belly":"back",m,S,.75+s.fluff*.65),a.bindTexture(a.TEXTURE_2D,this.furStateTex),a.texSubImage2D(a.TEXTURE_2D,0,0,0,this.furGrid.cols,this.furGrid.rows,a.RGBA,a.UNSIGNED_BYTE,this.furGrid.furTexData),a.bindTexture(a.TEXTURE_2D,this.skinStateTex),a.texSubImage2D(a.TEXTURE_2D,0,0,0,this.furGrid.cols,this.furGrid.rows,a.RGBA,a.UNSIGNED_BYTE,this.furGrid.skinTexData),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,l,h),a.bindVertexArray(this.vao),d){const B=m?this.realFace:this.studioBack,g=m?this.realBelly:this.studioBelly;a.useProgram(this.photoProg);const A=(w,U,x)=>{a.activeTexture(a.TEXTURE0+w),a.bindTexture(a.TEXTURE_2D,U),a.uniform1i(x,w)};A(0,B.tex,this.photoU.uTexBack),A(1,g.tex,this.photoU.uTexBelly),A(2,this.studioBellyBliss.tex,this.photoU.uTexBellyBliss),A(3,this.studioBellyTrap.tex,this.photoU.uTexBellyTrap),A(4,B.fibreTex,this.photoU.uFibreBack),A(5,g.fibreTex,this.photoU.uFibreBelly),A(6,this.furStateTex,this.photoU.uFurState),A(7,this.skinStateTex,this.photoU.uSkinState),a.uniform1f(this.photoU.uHasBlissTex,!m&&this.studioBellyBliss.ready?1:0),a.uniform1f(this.photoU.uHasTrapTex,!m&&this.studioBellyTrap.ready?1:0),a.uniform1f(this.photoU.uHasFibreBack,B.fibreReady?1:0),a.uniform1f(this.photoU.uHasFibreBelly,g.fibreReady?1:0),a.uniform2f(this.photoU.uResolution,l,h),a.uniform1f(this.photoU.uAspect,n),a.uniform2f(this.photoU.uBackTexAspect,B.aspect,g.aspect),a.uniform1f(this.photoU.uPhotoMode,m?1:0),a.uniform1f(this.photoU.uTime,o),a.uniform1f(this.photoU.uDarkTheme,i?1:0),a.uniform1f(this.photoU.uFlip,t.flipProgress),a.uniform1f(this.photoU.uBliss,t.bliss),a.uniform1f(this.photoU.uPurr,t.purrLevel),a.uniform1f(this.photoU.uBellyTrap,t.bellyTrapTime),a.uniform1f(this.photoU.uKnead,t.kneadAmount),a.uniform1f(this.photoU.uChinEcstasy,t.chinEcstasy),a.uniform1f(this.photoU.uRumpLift,t.rumpLift),a.uniform1f(this.photoU.uNoseSquish,t.noseSquish),a.uniform1f(this.photoU.uHeadTilt,t.headTilt),a.uniform1f(this.photoU.uHeadLift,t.headLift),a.uniform1f(this.photoU.uEarFlat,t.earFlat),a.uniform2f(this.photoU.uEarTwitch,t.earTwitchL,t.earTwitchR),a.uniform2f(this.photoU.uTailStretch,t.tailStretchX,t.tailStretchY);const k=t.pawOffsets;a.uniform4f(this.photoU.uPawFront,k[0],k[1],k[2],k[3]),a.uniform4f(this.photoU.uPawHind,k[4],k[5],k[6],k[7]),a.uniform1f(this.photoU.uBreathPhase,t.breathPhase),a.uniform1f(this.photoU.uSizeScale,t.sizeScale),a.uniform1f(this.photoU.uChonkScale,t.chonkScale),a.drawArrays(a.TRIANGLES,0,3)}else{const B=r.find(g=>g.active);a.useProgram(this.procProg),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.furStateTex),a.uniform1i(this.procU.uFurState,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,this.skinStateTex),a.uniform1i(this.procU.uSkinState,1),a.uniform2f(this.procU.uResolution,l,h),a.uniform1f(this.procU.uAspect,n),a.uniform1f(this.procU.uTime,o),a.uniform1f(this.procU.uDarkTheme,i?1:0),a.uniform3fv(this.procU.uColorPrimary,s.primary),a.uniform3fv(this.procU.uColorSecondary,s.secondary),a.uniform3fv(this.procU.uColorBelly,s.belly),a.uniform3fv(this.procU.uColorAccent,s.accent),a.uniform3fv(this.procU.uColorPink,s.pink),a.uniform3fv(this.procU.uEyeColor,s.eyeColor),a.uniform1f(this.procU.uPatternType,s.patternType),a.uniform1f(this.procU.uFluff,s.fluff),a.uniform1f(this.procU.uSheen,s.sheen),a.uniform1f(this.procU.uFlip,t.flipProgress),a.uniform1f(this.procU.uBliss,t.bliss),a.uniform1f(this.procU.uPurr,t.purrLevel),a.uniform1f(this.procU.uBellyTrap,t.bellyTrapTime),a.uniform1f(this.procU.uKnead,t.kneadAmount),a.uniform1f(this.procU.uChinEcstasy,t.chinEcstasy),a.uniform1f(this.procU.uRumpLift,t.rumpLift),a.uniform1f(this.procU.uNoseSquish,t.noseSquish),a.uniform1f(this.procU.uHeadTilt,t.headTilt),a.uniform1f(this.procU.uHeadLift,t.headLift),a.uniform1f(this.procU.uEyeOpen,t.eyeOpen),a.uniform1f(this.procU.uPupilDilation,t.pupilDilation),a.uniform2f(this.procU.uGaze,t.gazeX,t.gazeY),a.uniform1f(this.procU.uEarFlat,t.earFlat),a.uniform2f(this.procU.uEarTwitch,t.earTwitchL,t.earTwitchR),a.uniform2f(this.procU.uTailStretch,t.tailStretchX,t.tailStretchY),a.uniform1f(this.procU.uBreathPhase,t.breathPhase),a.uniform1f(this.procU.uSizeScale,t.sizeScale),a.uniform1f(this.procU.uChonkScale,t.chonkScale),a.uniform2f(this.procU.uHandPos,B?B.x:.5,B?B.y:.5),a.uniform1f(this.procU.uHandActive,B?1:0),a.drawArrays(a.TRIANGLES,0,3)}a.bindVertexArray(null);const R=Math.sin(Math.max(0,Math.min(1,t.flipProgress))*Math.PI);d&&f.analysed&&(this.guardHairPass.prepare(f.analysed.guardHairs,this.furGrid,(B,g)=>this.photoToStage(B,g,n,E,m,v,t.sizeScale,t.chonkScale),n,o,R,i),this.guardHairPass.drawUnderHand());const{zoom:y,centerU:L}=this.mobileZoomAndCenter(n);c&&this.handRenderer.renderHands(r,n,f.tex,f.fibreTex,E,t.sizeScale,t.chonkScale,y,L,o)}}const De=[{id:"demo",name:"橘白主子",labelEn:"Demo Cat (Studio)",swatchCss:"radial-gradient(circle at 35% 35%, #f7e6cf, #e39a54 68%, #b7682c)",swatchImg:"./cats/avatar.jpg",renderMode:"studio_photo",primary:[.88,.57,.29],secondary:[.66,.34,.14],belly:[.98,.96,.92],accent:[.94,.72,.44],pink:[.94,.63,.62],eyeColor:[.58,.64,.34],patternType:0,fluff:.65,sheen:.72},{id:"real",name:"原图实拍",labelEn:"Original Photo",swatchCss:"radial-gradient(circle at 35% 35%, #fff5e8, #d89b6a 70%, #6e4f3b)",swatchImg:"./cats/real-belly.jpg",renderMode:"real_photo",primary:[.88,.57,.29],secondary:[.66,.34,.14],belly:[.98,.96,.92],accent:[.94,.72,.44],pink:[.94,.63,.62],eyeColor:[.58,.64,.34],patternType:0,fluff:.62,sheen:.65},{id:"mugi",name:"橘猫",labelEn:"Orange Tabby",swatchCss:"radial-gradient(circle at 35% 35%, #f4be7e, #d9823b 62%, #b25c22)",renderMode:"procedural",primary:[.87,.56,.28],secondary:[.64,.31,.12],belly:[.97,.89,.77],accent:[.93,.7,.42],pink:[.93,.62,.6],eyeColor:[.76,.56,.16],patternType:0,fluff:.55,sheen:.62},{id:"kuro",name:"黑猫",labelEn:"Black Cat",swatchCss:"radial-gradient(circle at 32% 30%, #4a454a, #211f24 62%, #111014)",renderMode:"procedural",primary:[.15,.145,.165],secondary:[.085,.082,.095],belly:[.22,.205,.23],accent:[.28,.25,.27],pink:[.42,.31,.34],eyeColor:[.78,.68,.22],patternType:1,fluff:.48,sheen:.88},{id:"hana",name:"三花",labelEn:"Calico",swatchCss:"conic-gradient(from 40deg, #f8f2e8 0 42%, #dd7e36 42% 72%, #332722 72% 100%)",renderMode:"procedural",primary:[.95,.92,.87],secondary:[.22,.17,.15],belly:[.98,.96,.92],accent:[.85,.47,.19],pink:[.94,.64,.65],eyeColor:[.56,.66,.28],patternType:2,fluff:.56,sheen:.58},{id:"hachi",name:"奶牛猫",labelEn:"Tuxedo",swatchCss:"linear-gradient(145deg, #222126 0 54%, #f5f1ea 54% 100%)",renderMode:"procedural",primary:[.16,.155,.175],secondary:[.09,.09,.11],belly:[.96,.94,.9],accent:[.95,.93,.89],pink:[.93,.63,.66],eyeColor:[.44,.72,.38],patternType:3,fluff:.5,sheen:.76},{id:"saba",name:"银渐层",labelEn:"Silver Tabby",swatchCss:"radial-gradient(circle at 35% 35%, #d5d8dc, #8d939c 62%, #50555d)",renderMode:"procedural",primary:[.68,.7,.73],secondary:[.3,.32,.36],belly:[.92,.92,.93],accent:[.8,.81,.84],pink:[.84,.58,.6],eyeColor:[.46,.74,.56],patternType:0,fluff:.64,sheen:.66},{id:"ragdoll",name:"布偶",labelEn:"Ragdoll",swatchCss:"radial-gradient(circle at 38% 36%, #fbf6ee 0 46%, #a68d79 75%, #5b473b)",renderMode:"procedural",primary:[.95,.92,.87],secondary:[.36,.27,.22],belly:[.99,.97,.94],accent:[.64,.52,.43],pink:[.94,.66,.68],eyeColor:[.28,.58,.9],patternType:4,fluff:.95,sheen:.72},{id:"shiro",name:"白猫",labelEn:"White Cat",swatchCss:"radial-gradient(circle at 35% 30%, #ffffff, #efeae2 68%, #d9cfc3)",renderMode:"procedural",primary:[.96,.945,.92],secondary:[.88,.85,.81],belly:[.99,.985,.97],accent:[.93,.9,.87],pink:[.96,.69,.71],eyeColor:[.35,.66,.88],patternType:1,fluff:.74,sheen:.6},{id:"siam",name:"暹罗",labelEn:"Siamese",swatchCss:"radial-gradient(circle at 35% 35%, #f0e1cb 0 45%, #8a6c56 72%, #3d2c23)",renderMode:"procedural",primary:[.91,.84,.74],secondary:[.25,.18,.14],belly:[.95,.9,.82],accent:[.54,.41,.32],pink:[.64,.44,.43],eyeColor:[.24,.62,.94],patternType:4,fluff:.34,sheen:.84}];function ct(u){return De.find(e=>e.id===u)??De[0]}class Ge{constructor(e=1.8,o=.085,t=2.2){this.minCutoff=e,this.beta=o,this.dCutoff=t}xPrev=0;dxPrev=0;initialized=!1;reset(e){e!==void 0?(this.xPrev=e,this.dxPrev=0,this.initialized=!0):(this.initialized=!1,this.dxPrev=0)}alpha(e,o){return 1/(1+1/(2*Math.PI*Math.max(e,1e-4))/Math.max(o,1e-4))}filter(e,o){if(!this.initialized)return this.xPrev=e,this.dxPrev=0,this.initialized=!0,{value:e,velocity:0};const t=Math.max(.002,Math.min(o,.12)),s=(e-this.xPrev)/t,r=this.alpha(this.dCutoff,t),i=r*s+(1-r)*this.dxPrev,c=this.minCutoff+this.beta*Math.abs(i),a=this.alpha(c,t),l=a*e+(1-a)*this.xPrev;return this.xPrev=l,this.dxPrev=i,{value:l,velocity:i}}get value(){return this.xPrev}get velocity(){return this.dxPrev}}class He{fx;fy;constructor(e=1.8,o=.085,t=2.2){this.fx=new Ge(e,o,t),this.fy=new Ge(e,o,t)}reset(e,o){this.fx.reset(e),this.fy.reset(o)}filter(e,o,t,s=0,r=.055){const i=this.fx.filter(e,t),c=this.fy.filter(o,t);let a=i.value,l=c.value;if(s>0){const h=Math.max(-r,Math.min(r,i.velocity*s)),n=Math.max(-r,Math.min(r,c.velocity*s));a=Math.max(-.08,Math.min(1.08,i.value+h)),l=Math.max(-.08,Math.min(1.08,c.value+n))}return{x:a,y:l,rawX:i.value,rawY:c.value,vx:i.velocity,vy:c.velocity}}}function Q(u,e,o){return Math.max(e,Math.min(o,u))}function Ie(u){return{id:u,active:!1,source:"pointer",handedness:"Right",x:.5,y:.5,rawX:.5,rawY:.5,vx:0,vy:0,speed:0,pressure:0,depthScale:.5,palmFacing:1,flipCue:0,openness:.92,pinchStrength:0,scritchEnergy:0,fingerCurls:[.08,.08,.08,.1,.12],fingerSpread:.58,wristAngle:-.08,gripAmount:0,slipX:0,slipY:0,gesture:"open",landmarks:[],fingertips:[0,1,2,3,4].map(()=>({x:.5,y:.5,vx:0,vy:0,pressure:0})),lastSeenMs:0}}class ht{slots=new Map;hoverSlot=null;lastFlipMs=0;lastTouchType="mouse";retractHand=null;retractTimer=0;flipHandTimer=0;wheelAccumY=0;wheelLastMs=0;queuedEvents=[];get isTouchMode(){return this.lastTouchType==="touch"}applyTouchLift(e,o,t){if(t!=="touch")return{x:e,y:o};const s=.048*Q((o-.12)/.35,.15,1);return{x:e,y:Q(o-s,.04,.96)}}getOrCreateSlot(e,o,t,s,r){let i=this.slots.get(e);return i||(i={pointerId:e,pointerType:o,filter:new He(5.5,.25,5),hand:Ie(e),pressed:!1,over:!0,startX:t,startY:s,startMs:r,startZone:"none",moved:!1,swipedFlip:!1,prevVx:0,prevVy:0,wiggleEnergy:0,slipX:0,slipY:0,lastMs:r,shiftKey:!1,rightClick:!1},i.filter.reset(t,s),this.slots.set(e,i)),i}onPointerDown(e,o,t,s,r,i,c){const a=performance.now();if(this.lastTouchType=o==="touch"?"touch":"mouse",this.retractTimer=0,this.retractHand=null,!this.slots.has(e)&&this.slots.size>=2)return;const{x:l,y:h}=this.applyTouchLift(t,s,o),n=this.getOrCreateSlot(e,o,l,h,a);n.pointerType=o,n.pressed=!0,n.over=!0,n.startX=t,n.startY=s,n.startMs=a,n.startZone=i(l,h),n.moved=!1,n.swipedFlip=!1,n.shiftKey=!!c?.shiftKey,n.rightClick=!!c?.rightClick,n.filter.reset(l,h),this.hoverSlot&&o==="mouse"&&(n.hand.wristAngle=this.hoverSlot.hand.wristAngle),this.updateSlotKinematics(n,l,h,a),r==="back"&&n.startZone==="rump"?this.queuedEvents.push({type:"rump_pat",x:l,y:h,intensity:.88,timestamp:a}):n.startZone==="nose"&&this.queuedEvents.push({type:"nose_boop",x:l,y:h,intensity:1,timestamp:a})}onPointerMove(e,o,t,s,r,i,c){const a=performance.now();this.lastTouchType=o==="touch"?"touch":"mouse";const{x:l,y:h}=this.applyTouchLift(t,s,o);if(r){const n=this.slots.get(e);if(!n)return;n.shiftKey=!!c?.shiftKey,n.rightClick=!!c?.rightClick,this.updateSlotKinematics(n,l,h,a);const v=t-n.startX,m=s-n.startY;Math.hypot(v,m)>.025&&(n.moved=!0);const f=n.startZone==="tail"||n.startZone==="paws"||n.hand.gripAmount>.35,E=a-n.startMs,S=!n.swipedFlip&&!f&&a-this.lastFlipMs>720,R=Math.abs(m)>Math.abs(v)*1.52,y=Math.abs(m)>(o==="touch"?.145:.175),L=E<420&&Math.abs(n.hand.vy)>.58;S&&R&&y&&L&&(n.swipedFlip=!0,this.lastFlipMs=a,this.flipHandTimer=.58,n.hand.pressure=0,this.queuedEvents.push({type:i==="back"?"flip_to_belly":"flip_to_back",x:l,y:h,intensity:Q(Math.abs(n.hand.vy)*.7,.85,1.35),timestamp:a}))}else o==="mouse"&&(this.hoverSlot||(this.hoverSlot={pointerId:-1,pointerType:"mouse",filter:new He(6,.22,5),hand:Ie(-1),pressed:!1,over:!0,startX:l,startY:h,startMs:a,startZone:"none",moved:!1,swipedFlip:!1,prevVx:0,prevVy:0,wiggleEnergy:0,slipX:0,slipY:0,lastMs:a,shiftKey:!1,rightClick:!1},this.hoverSlot.filter.reset(l,h)),this.hoverSlot.over=!0,this.hoverSlot.pressed=!1,this.updateSlotKinematics(this.hoverSlot,l,h,a))}onPointerUp(e,o,t,s){const{x:r,y:i}=this.applyTouchLift(t,s,o),c=this.slots.get(e);c&&(o==="mouse"?(this.hoverSlot||(this.hoverSlot={...c,pointerId:-1,hand:{...c.hand,id:-1}}),this.hoverSlot.filter.reset(r,i),this.hoverSlot.hand.x=r,this.hoverSlot.hand.y=i,this.hoverSlot.hand.gripAmount=c.hand.gripAmount,this.hoverSlot.hand.wristAngle=c.hand.wristAngle,this.hoverSlot.pressed=!1,this.hoverSlot.over=!0):this.slots.size===1&&(this.retractHand={...c.hand,pressure:0,vx:0,vy:0,speed:0},this.retractTimer=.28),this.slots.delete(e))}onPointerLeave(){this.hoverSlot&&(this.hoverSlot.over=!1,this.hoverSlot.hand.active=!1)}onTrackpadWheel(e,o){const t=performance.now();t-this.wheelLastMs>200&&(this.wheelAccumY=0),this.wheelLastMs=t,this.wheelAccumY+=e,Math.abs(this.wheelAccumY)>78&&t-this.lastFlipMs>780&&(this.lastFlipMs=t,this.wheelAccumY=0,this.flipHandTimer=.58,this.queuedEvents.push({type:o==="back"?"flip_to_belly":"flip_to_back",x:.5,y:.5,intensity:1,timestamp:t}))}triggerFlipVisual(){this.flipHandTimer=.58}updateSlotKinematics(e,o,t,s){const r=Q((s-e.lastMs)/1e3,.002,.08);e.lastMs=s;const i=e.filter.filter(o,t,r,.003,.015),c=Math.hypot(i.vx,i.vy),a=i.vx*e.prevVx+i.vy*e.prevVy<-.018;e.prevVx=i.vx,e.prevVy=i.vy,e.wiggleEnergy=Q(e.wiggleEnergy*Math.exp(-r*4.2)+(a&&e.pressed?.36:0),0,1);const l=e.pressed&&!e.swipedFlip?Q(.76+Math.min(c*.16,.24),.74,1):0,h=e.pressed?Q(-i.vx*.042,-.052,.052)*l:0,n=e.pressed?Q(-i.vy*.042,-.052,.052)*l:0,v=1-Math.exp(-r*18);e.slipX+=(h-e.slipX)*v,e.slipY+=(n-e.slipY)*v;let m="open";e.shiftKey||e.rightClick||e.hand.gripAmount>.45?m="pinch":e.wiggleEnergy>.45&&e.pressed&&(m="scritch");const d=e.hand;d.active=!0,d.x=i.x,d.y=i.y,d.rawX=i.rawX,d.rawY=i.rawY,d.vx=i.vx,d.vy=i.vy,d.speed=c,d.pressure=l,d.depthScale=e.pressed?.85:.3,d.scritchEnergy=e.wiggleEnergy,d.slipX=e.slipX,d.slipY=e.slipY;const f=(i.x-.56)*.52,E=Q(i.vx*.14-i.vy*.06,-.24,.24)*(e.pressed?1:.35),S=d.gripAmount*(i.x>.65?.22:-.06),R=Q(f+E+S,-.58,.52);d.wristAngle+=(R-d.wristAngle)*(1-Math.exp(-r*15));const y=e.pressed?.32+e.wiggleEnergy*.36:.06,L=Math.sin(s*.032)*e.wiggleEnergy*.22,B=Math.sin(s*.032+1.6)*e.wiggleEnergy*.22,g=Math.sin(s*.032+3.1)*e.wiggleEnergy*.22;d.fingerCurls=[Q(y*.65,0,1),Q(y+L,0,1),Q(y+B,0,1),Q(y+g,0,1),Q(y*1.08-L*.6,0,1)],d.fingerSpread=e.pressed?.4-d.gripAmount*.28:.58,d.gesture=m;const k=[[-.042,.016],[-.02,-.024],[0,-.032],[.02,-.024],[.038,-.008]].map(([w,U])=>({x:i.x+w,y:i.y+U,vx:i.vx,vy:i.vy,pressure:l}));d.fingertips=k,d.lastSeenMs=s}consumeEvents(){if(this.queuedEvents.length===0)return[];const e=this.queuedEvents;return this.queuedEvents=[],e}getActiveHands(e,o){this.flipHandTimer>0&&(this.flipHandTimer=Math.max(0,this.flipHandTimer-o));const t=[],r=1-(this.flipHandTimer>0?Math.sin(this.flipHandTimer/.58*Math.PI):0)*1.85;for(const i of this.slots.values())e-i.lastMs>36&&(i.hand.vx*=.72,i.hand.vy*=.72,i.hand.speed=Math.hypot(i.hand.vx,i.hand.vy),i.slipX*=.82,i.slipY*=.82,i.hand.slipX=i.slipX,i.hand.slipY=i.slipY),i.hand.palmFacing=r,t.push(i.hand);if(t.length===0&&this.retractTimer>0&&this.retractHand){this.retractTimer=Math.max(0,this.retractTimer-o);const i=1-this.retractTimer/.28,c=this.retractHand;c.y+=o*(.85+i*1.4),c.x+=o*.25,c.gripAmount*=Math.exp(-o*16),c.pressure=0,c.palmFacing=r,this.retractTimer>.01?t.push(c):this.retractHand=null}if(t.length===0&&this.hoverSlot&&this.hoverSlot.over){const i=this.hoverSlot;e-i.lastMs>36&&(i.hand.vx*=.72,i.hand.vy*=.72,i.hand.speed=Math.hypot(i.hand.vx,i.hand.vy)),i.hand.gripAmount*=Math.exp(-o*12),i.hand.slipX*=Math.exp(-o*14),i.hand.slipY*=Math.exp(-o*14),i.hand.palmFacing=r,t.push(i.hand)}return t}}class ut{constructor(e){this.canvas=e;const o=e.getContext("2d",{alpha:!0});if(!o)throw new Error("2D context unavailable");this.ctx=o}ctx;particles=[];purrWaveTimer=0;resize(e,o,t=Math.min(window.devicePixelRatio||1,2)){const s=Math.max(2,Math.round(e*t)),r=Math.max(2,Math.round(o*t));(this.canvas.width!==s||this.canvas.height!==r)&&(this.canvas.width=s,this.canvas.height=r)}emitTrigger(e){switch(e.type){case"rump_pat":{this.particles.push({x:e.x,y:e.y,vx:0,vy:0,life:0,maxLife:.36,size:.068,kind:"ring",color:"rgba(222, 138, 82, 0.72)",rotation:0});break}case"nose_boop":{this.particles.push({x:e.x,y:e.y,vx:0,vy:0,life:0,maxLife:.42,size:.052,kind:"ring",color:"rgba(242, 132, 130, 0.75)",rotation:0}),this.spawnBurst(e.x,e.y-.02,3,"heart","rgba(242, 132, 130, 0.85)");break}case"chin_scritch":case"bliss_chirp":{this.spawnBurst(e.x,e.y-.03,3,"heart","rgba(242, 140, 134, 0.82)");break}case"belly_trap":{this.spawnBurst(e.x,e.y,6,"spark","rgba(232, 114, 78, 0.82)");break}}}spawnBurst(e,o,t,s,r){for(let i=0;i<t;i++){const c=Math.PI*2*i/t+(Math.random()-.5)*.5,a=.06+Math.random()*.09;this.particles.push({x:e,y:o,vx:Math.cos(c)*a,vy:Math.sin(c)*a-.05,life:0,maxLife:.65+Math.random()*.3,size:s==="heart"?6+Math.random()*4:3.5+Math.random()*3,kind:s,color:r,rotation:(Math.random()-.5)*.5})}}render(e,o,t,s){const r=this.ctx,i=this.canvas.width,c=this.canvas.height,a=Math.min(window.devicePixelRatio||1,2);if(r.clearRect(0,0,i,c),this.purrWaveTimer+=e,t.activeZone!=="none"&&t.contactPressure>.25&&t.purrLevel>.72&&t.bellyTrapTime<=0&&this.purrWaveTimer>.72){this.purrWaveTimer=0;const l=o.find(h=>h.active);l&&this.particles.push({x:l.x+(Math.random()-.5)*.08,y:l.y-.05,vx:(Math.random()-.5)*.02,vy:-.075-Math.random()*.03,life:0,maxLife:1,size:6.5+t.purrLevel*3.5,kind:"heart",color:"rgba(240, 144, 134, 0.75)",rotation:(Math.random()-.5)*.35})}for(const l of o)if(l.active&&l.source==="webcam"&&l.flipCue>.38){const h=l.x*i,n=l.y*c;r.save(),r.strokeStyle=s?"rgba(255, 212, 165, 0.72)":"rgba(176, 98, 48, 0.58)",r.lineWidth=2.4*a,r.lineCap="round",r.beginPath(),r.arc(h,n,48*a,-Math.PI*.5,-Math.PI*.5+Math.PI*2*l.flipCue),r.stroke(),r.restore()}for(let l=this.particles.length-1;l>=0;l--){const h=this.particles[l];if(h.life+=e,h.life>=h.maxLife){this.particles.splice(l,1);continue}const n=h.life/h.maxLife,v=1-n*n;h.x+=h.vx*e,h.y+=h.vy*e,h.vx*=Math.exp(-e*2.4),h.vy*=Math.exp(-e*1.8);const m=h.x*i,d=h.y*c;if(r.save(),r.globalAlpha=v,h.kind==="ring"){const f=h.size*Math.min(i,c)*(.35+n*1.1);r.strokeStyle=h.color,r.lineWidth=(2.4*(1-n)+.6)*a,r.beginPath(),r.arc(m,d,f,0,Math.PI*2),r.stroke()}else if(h.kind==="spark"){const f=h.size*a*(1-n*.5);r.translate(m,d),r.rotate(h.rotation+n*2),r.fillStyle=h.color,r.beginPath(),r.moveTo(0,-f),r.lineTo(f*.35,-f*.35),r.lineTo(f,0),r.lineTo(f*.35,f*.35),r.lineTo(0,f),r.lineTo(-f*.35,f*.35),r.lineTo(-f,0),r.lineTo(-f*.35,-f*.35),r.closePath(),r.fill()}else if(h.kind==="heart"){const f=h.size*a*(.75+.4*Math.sin(n*Math.PI));r.translate(m,d),r.rotate(h.rotation),r.fillStyle=h.color,r.beginPath(),r.moveTo(0,f*.35),r.bezierCurveTo(-f,-f*.35,-f*.55,-f*1.1,0,-f*.4),r.bezierCurveTo(f*.55,-f*1.1,f,-f*.35,0,f*.35),r.fill()}r.restore()}}}function ce(u){if(typeof navigator<"u"&&typeof navigator.vibrate=="function")try{navigator.vibrate(u)}catch{}}function pt(){const u=document.getElementById("stage"),e=document.getElementById("scene"),o=document.getElementById("overlay"),t=document.getElementById("sound-btn"),s=document.getElementById("guide-btn"),r=document.getElementById("guide-sheet"),i=document.getElementById("guide-close"),c=document.getElementById("trigger-toast"),a=document.getElementById("whisper"),l=new lt(e),h=new ut(o),n=new je,v=new ht,m=new Ze,d=new We,f=ct("demo");n.pose="back",n.flipProgress=0;let E=!1,S=!1,R=null,y=n.pose,L=window.innerWidth,B=window.innerHeight;function g(p,C=1700){c.textContent=p,c.classList.add("show"),R!==null&&window.clearTimeout(R),R=window.setTimeout(()=>{c.classList.remove("show"),R=null},C)}function A(){E||(E=!0,a.classList.add("hidden"))}async function k(){if(!(S&&d.isEnabled)){S=!0;try{const p=await d.enable();t.setAttribute("aria-checked",String(p))}catch{}}}for(const p of["touchstart","touchend","click"])window.addEventListener(p,()=>{k()},{once:!0,passive:!0});function w(p){h.emitTrigger(p),d.trigger(p),p.type==="flip_to_belly"?(ce([16,26,20]),g("翻肚皮啦~")):p.type==="flip_to_back"?(ce([16,24,16]),g("翻回趴趴啦~")):p.type==="rump_pat"?ce(14):p.type==="nose_boop"?(ce([10,22,10]),g("Boop! 🐽")):p.type==="belly_trap"?(ce([20,32,20,32,24]),g("抱手踹脚! 🐾")):p.type==="paw_grab"?(ce(12),g(p.intensity>.85?"抓住小后脚啦~ 拽久了会缩脚哦":"握住小前爪啦 🐾")):p.type==="paw_yank"?(ce([24,30,18]),g("喵！把后脚抽回去啦 🐾")):p.type==="tail_pull"?(ce(12),g("抓住小尾巴啦~")):p.type==="wake_trill"&&g("Brrrp~")}function U(p,C){const P=u.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(p-P.left)/Math.max(P.width,1))),y:Math.max(0,Math.min(1,(C-P.top)/Math.max(P.height,1)))}}const x=(p,C)=>m.classifyZone(p,C,n.pose,n.sizeScale,n.chonkScale,f.renderMode,L/Math.max(B,1));u.addEventListener("pointerdown",p=>{if(p.target.closest(".corner-tools, .guide-sheet"))return;A(),k(),p.pointerType==="touch"?u.dataset.touch="true":u.dataset.touch="false";try{u.setPointerCapture(p.pointerId)}catch{}const C=U(p.clientX,p.clientY);v.onPointerDown(p.pointerId,p.pointerType,C.x,C.y,n.pose,x,{rightClick:p.button===2,shiftKey:p.shiftKey})}),u.addEventListener("pointermove",p=>{if(p.target.closest(".corner-tools, .guide-sheet"))return;const C=p.pointerType==="touch";u.dataset.touch=C?"true":"false";const P=typeof p.getCoalescedEvents=="function"?p.getCoalescedEvents():[p],_=P.length>0?P:[p],N=p.buttons>0||C;for(const H of _){const I=U(H.clientX,H.clientY);v.onPointerMove(p.pointerId,p.pointerType,I.x,I.y,N,n.pose,{rightClick:(H.buttons&2)!==0,shiftKey:H.shiftKey})}});const D=p=>{const C=U(p.clientX,p.clientY);v.onPointerUp(p.pointerId,p.pointerType,C.x,C.y)};u.addEventListener("pointerup",D),u.addEventListener("pointercancel",D),u.addEventListener("pointerleave",p=>{p.buttons===0&&p.pointerType==="mouse"&&v.onPointerLeave()}),u.addEventListener("contextmenu",p=>p.preventDefault()),u.addEventListener("touchmove",p=>{p.target.closest(".guide-sheet")||p.preventDefault()},{passive:!1}),u.addEventListener("wheel",p=>{r.hidden&&(p.preventDefault(),A(),k(),v.onTrackpadWheel(p.deltaY,n.pose))},{passive:!1}),window.addEventListener("keydown",p=>{if(p.key==="f"||p.key==="F"||p.code==="Space"){p.preventDefault(),A(),k(),v.triggerFlipVisual();const C=n.flip();w(C)}else p.key==="m"||p.key==="M"?t.click():p.key==="Escape"&&!r.hidden&&(r.hidden=!0,s.setAttribute("aria-expanded","false"))}),t.addEventListener("click",async()=>{S=!0;const p=await d.toggle();t.setAttribute("aria-checked",String(p)),g(p?"呼噜声已开启":"已静音",1200)}),s.addEventListener("click",()=>{const p=!r.hidden;r.hidden=p,s.setAttribute("aria-expanded",String(!p))}),i.addEventListener("click",()=>{r.hidden=!0,s.setAttribute("aria-expanded","false")}),r.addEventListener("click",p=>{p.target===r&&(r.hidden=!0,s.setAttribute("aria-expanded","false"))});const q=()=>{const p=u.getBoundingClientRect();L=Math.max(100,p.width),B=Math.max(100,p.height);const C=Math.min(window.devicePixelRatio||1,2);l.resize(L,B,C),h.resize(L,B,C)};new ResizeObserver(q).observe(u),window.addEventListener("resize",q),q();let F=performance.now();function T(p){const C=Math.min(.05,Math.max(.001,(p-F)/1e3));F=p;const P=L/Math.max(B,1),_=v.getActiveHands(p,C),N=v.consumeEvents(),{events:H,primaryZone:I,hitPawIndex:K}=m.evaluate(_,n.pose,n.sizeScale,n.chonkScale,f.renderMode,P,p),$=n.step(C,_,[...N,...H],I,K,P,p);for(const b of $)w(b);n.pose!==y&&(y=n.pose,l.clearFurField());const X=n.snapshot(),J=_.reduce((b,ie)=>Math.max(b,ie.scritchEnergy),0);d.update(X,J),l.render(C,p/1e3,X,f,_,!1,!0),h.render(C,_,X,!1),requestAnimationFrame(T)}requestAnimationFrame(T)}pt();
