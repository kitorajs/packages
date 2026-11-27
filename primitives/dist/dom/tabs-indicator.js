import { activeTabBox } from "../core/tabs.js";
//#region src/dom/tabs-indicator.ts
/** An element's CSS width and height, falling back to its layout size when the two disagree (zoom, transforms). */
function cssDimensions(element) {
	const css = getComputedStyle(element);
	let width = Number.parseFloat(css.width) || 0;
	let height = Number.parseFloat(css.height) || 0;
	const isHtml = element instanceof HTMLElement;
	const offsetWidth = isHtml ? element.offsetWidth : width;
	const offsetHeight = isHtml ? element.offsetHeight : height;
	if (Math.round(width) !== offsetWidth || Math.round(height) !== offsetHeight) {
		width = offsetWidth;
		height = offsetHeight;
	}
	return {
		width,
		height
	};
}
/** Where `tab` sits inside `list`, in the list's own pixels (what `--active-tab-left` and its siblings hold). */
function measureActiveTab(tab, list) {
	const tabRect = tab.getBoundingClientRect();
	const listRect = list.getBoundingClientRect();
	return activeTabBox({
		tab: {
			left: tabRect.left,
			top: tabRect.top,
			width: tabRect.width,
			height: tabRect.height
		},
		list: {
			left: listRect.left,
			top: listRect.top,
			width: listRect.width,
			height: listRect.height
		},
		tabSize: cssDimensions(tab),
		listSize: cssDimensions(list),
		listScroll: {
			left: list.scrollLeft,
			top: list.scrollTop,
			clientLeft: list.clientLeft,
			clientTop: list.clientTop,
			width: list.scrollWidth,
			height: list.scrollHeight
		},
		tabOffset: {
			left: tab.offsetLeft,
			top: tab.offsetTop
		}
	});
}
/**
* An inline script that sets the six `--active-tab-*` variables on a server-rendered indicator before React
* hydrates, so it does not jump on load (it measures the same way as {@link measureActiveTab}). The text is Base UI
* 1.4.1's own script (MIT), kept as is: it must run with no code of ours around it.
*/
const TABS_INDICATOR_PREHYDRATION_SCRIPT = "!function(){const t=document.currentScript.previousElementSibling;if(!t)return;const e=t.closest('[role=\"tablist\"]');if(!e)return;const i=e.querySelector(\"[data-active]\");if(!i)return;if(0===i.offsetWidth||0===e.offsetWidth)return;let o=0,n=0,h=0,l=0,r=0,f=0;function s(t){const e=getComputedStyle(t);let i=parseFloat(e.width)||0,o=parseFloat(e.height)||0;return(Math.round(i)!==t.offsetWidth||Math.round(o)!==t.offsetHeight)&&(i=t.offsetWidth,o=t.offsetHeight),{width:i,height:o}}if(null!=i&&null!=e){const{width:t,height:c}=s(i),{width:u,height:d}=s(e),a=i.getBoundingClientRect(),g=e.getBoundingClientRect(),p=u>0?g.width/u:1,b=d>0?g.height/d:1;if(Math.abs(p)>Number.EPSILON&&Math.abs(b)>Number.EPSILON){const t=a.left-g.left,i=a.top-g.top;o=t/p+e.scrollLeft-e.clientLeft,h=i/b+e.scrollTop-e.clientTop}else o=i.offsetLeft,h=i.offsetTop;r=t,f=c,n=e.scrollWidth-o-r,l=e.scrollHeight-h-f}function c(e,i){t.style.setProperty(`--active-tab-${e}`,`${i}px`)}c(\"left\",o),c(\"right\",n),c(\"top\",h),c(\"bottom\",l),c(\"width\",r),c(\"height\",f),r>0&&f>0&&t.removeAttribute(\"hidden\")}();";
//#endregion
export { TABS_INDICATOR_PREHYDRATION_SCRIPT, cssDimensions, measureActiveTab };
