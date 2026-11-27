import { ActiveTabBox } from "../core/tabs.js";
//#region src/dom/tabs-indicator.d.ts
/** An element's CSS width and height, falling back to its layout size when the two disagree (zoom, transforms). */
export declare function cssDimensions(element: Element): {
  width: number;
  height: number;
};
/** Where `tab` sits inside `list`, in the list's own pixels (what `--active-tab-left` and its siblings hold). */
export declare function measureActiveTab(tab: HTMLElement, list: HTMLElement): ActiveTabBox;
/**
 * An inline script that sets the six `--active-tab-*` variables on a server-rendered indicator before React
 * hydrates, so it does not jump on load (it measures the same way as {@link measureActiveTab}). The text is Base UI
 * 1.4.1's own script (MIT), kept as is: it must run with no code of ours around it.
 */
export declare const TABS_INDICATOR_PREHYDRATION_SCRIPT = "!function(){const t=document.currentScript.previousElementSibling;if(!t)return;const e=t.closest('[role=\"tablist\"]');if(!e)return;const i=e.querySelector(\"[data-active]\");if(!i)return;if(0===i.offsetWidth||0===e.offsetWidth)return;let o=0,n=0,h=0,l=0,r=0,f=0;function s(t){const e=getComputedStyle(t);let i=parseFloat(e.width)||0,o=parseFloat(e.height)||0;return(Math.round(i)!==t.offsetWidth||Math.round(o)!==t.offsetHeight)&&(i=t.offsetWidth,o=t.offsetHeight),{width:i,height:o}}if(null!=i&&null!=e){const{width:t,height:c}=s(i),{width:u,height:d}=s(e),a=i.getBoundingClientRect(),g=e.getBoundingClientRect(),p=u>0?g.width/u:1,b=d>0?g.height/d:1;if(Math.abs(p)>Number.EPSILON&&Math.abs(b)>Number.EPSILON){const t=a.left-g.left,i=a.top-g.top;o=t/p+e.scrollLeft-e.clientLeft,h=i/b+e.scrollTop-e.clientTop}else o=i.offsetLeft,h=i.offsetTop;r=t,f=c,n=e.scrollWidth-o-r,l=e.scrollHeight-h-f}function c(e,i){t.style.setProperty(`--active-tab-${e}`,`${i}px`)}c(\"left\",o),c(\"right\",n),c(\"top\",h),c(\"bottom\",l),c(\"width\",r),c(\"height\",f),r>0&&f>0&&t.removeAttribute(\"hidden\")}();";
//#endregion