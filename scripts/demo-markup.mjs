import {e} from '../property-card.js';

export function demoLink(label,className='') {
  return `<a${className?` class="${e(className)}"`:''} role="link" aria-disabled="true" data-demo-link>${label}</a>`;
}

// Strip destinations at build time so demo links also stay inert without JavaScript.
export function disableOutboundLinks(html) {
  return html.replace(/<a\b([^>]*?)\bhref\s*=\s*(["'])(.*?)\2([^>]*)>/gi,(tag,before,quote,href,after)=>{
    let target;
    try { target=new URL(href,'https://demo.invalid/'); } catch { target=null; }
    if(href.trim()&&href.trim()!=='#'&&target?.origin==='https://demo.invalid'&&target.protocol==='https:')return tag;
    const attributes=(before+after).replace(/\s+(?:target|rel|download|role|aria-disabled|data-demo-link|onclick)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi,'').trim();
    return `<a${attributes?' '+attributes:''} role="link" aria-disabled="true" data-demo-link>`;
  });
}
