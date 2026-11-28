var QueueScroll=(function(e){Object.defineProperty(e,Symbol.toStringTag,{value:`Module`});var t=globalThis,n=t.ShadowRoot&&(t.ShadyCSS===void 0||t.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,r=Symbol(),i=new WeakMap,a=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==r)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(n&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=i.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&i.set(t,e))}return e}toString(){return this.cssText}},o=e=>new a(typeof e==`string`?e:e+``,void 0,r),s=(e,...t)=>new a(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,r),c=(e,r)=>{if(n)e.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of r){let r=document.createElement(`style`),i=t.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=n.cssText,e.appendChild(r)}},l=n?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return o(t)})(e):e,{is:u,defineProperty:d,getOwnPropertyDescriptor:ee,getOwnPropertyNames:te,getOwnPropertySymbols:ne,getPrototypeOf:re}=Object,f=globalThis,p=f.trustedTypes,ie=p?p.emptyScript:``,ae=f.reactiveElementPolyfillSupport,m=(e,t)=>e,h={toAttribute(e,t){switch(t){case Boolean:e=e?ie:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},g=(e,t)=>!u(e,t),_={attribute:!0,type:String,converter:h,reflect:!1,useDefault:!1,hasChanged:g};Symbol.metadata??=Symbol(`metadata`),f.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=_){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&d(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=ee(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??_}static _$Ei(){if(this.hasOwnProperty(m(`elementProperties`)))return;let e=re(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(m(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(m(`properties`))){let e=this.properties,t=[...te(e),...ne(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(l(e))}else e!==void 0&&t.push(l(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return c(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?h:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?h:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??g)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};v.elementStyles=[],v.shadowRootOptions={mode:`open`},v[m(`elementProperties`)]=new Map,v[m(`finalized`)]=new Map,ae?.({ReactiveElement:v}),(f.reactiveElementVersions??=[]).push(`2.1.2`);var y=globalThis,oe=e=>e,b=y.trustedTypes,x=b?b.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,S=`$lit$`,C=`lit$${Math.random().toFixed(9).slice(2)}$`,w=`?`+C,se=`<${w}>`,T=document,E=()=>T.createComment(``),D=e=>e===null||typeof e!=`object`&&typeof e!=`function`,O=Array.isArray,ce=e=>O(e)||typeof e?.[Symbol.iterator]==`function`,k=`[ 	
\f\r]`,A=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,j=/-->/g,le=/>/g,M=RegExp(`>|${k}(?:([^\\s"'>=/]+)(${k}*=${k}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),ue=/'/g,N=/"/g,P=/^(?:script|style|textarea|title)$/i,F=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),I=Symbol.for(`lit-noChange`),L=Symbol.for(`lit-nothing`),R=new WeakMap,z=T.createTreeWalker(T,129);function B(e,t){if(!O(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return x===void 0?t:x.createHTML(t)}var de=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=A;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===A?c[1]===`!--`?o=j:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=M):(P.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=M):o=le:o===M?c[0]===`>`?(o=i??A,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?M:c[3]===`"`?N:ue):o===N||o===ue?o=M:o===j||o===le?o=A:(o=M,i=void 0);let d=o===M&&e[t+1].startsWith(`/>`)?` `:``;a+=o===A?n+se:l>=0?(r.push(s),n.slice(0,l)+S+n.slice(l)+C+d):n+C+(l===-2?t:d)}return[B(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},V=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=de(t,n);if(this.el=e.createElement(l,r),z.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=z.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(S)){let t=u[o++],n=i.getAttribute(e).split(C),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?pe:r[1]===`?`?me:r[1]===`@`?he:W}),i.removeAttribute(e)}else e.startsWith(C)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(P.test(i.tagName)){let e=i.textContent.split(C),t=e.length-1;if(t>0){i.textContent=b?b.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],E()),z.nextNode(),c.push({type:2,index:++a});i.append(e[t],E())}}}else if(i.nodeType===8){if(i.data===w)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(C,e+1))!==-1;)c.push({type:7,index:a}),e+=C.length-1}}a++}}static createElement(e,t){let n=T.createElement(`template`);return n.innerHTML=e,n}};function H(e,t,n=e,r){if(t===I)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=D(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=H(e,i._$AS(e,t.values),i,r)),t}var fe=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??T).importNode(t,!0);z.currentNode=r;let i=z.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new U(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new ge(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=z.nextNode(),a++)}return z.currentNode=T,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},U=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=L,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=H(this,e,t),D(e)?e===L||e==null||e===``?(this._$AH!==L&&this._$AR(),this._$AH=L):e!==this._$AH&&e!==I&&this._(e):e._$litType$===void 0?e.nodeType===void 0?ce(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==L&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=V.createElement(B(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new fe(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=R.get(e.strings);return t===void 0&&R.set(e.strings,t=new V(e)),t}k(t){O(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(E()),this.O(E()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=oe(e).nextSibling;oe(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=L,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=L}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=H(this,e,t,0),a=!D(e)||e!==this._$AH&&e!==I,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=H(this,r[n+o],t,o),s===I&&(s=this._$AH[o]),a||=!D(s)||s!==this._$AH[o],s===L?e=L:e!==L&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===L?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},pe=class extends W{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===L?void 0:e}},me=class extends W{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==L)}},he=class extends W{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=H(this,e,t,0)??L)===I)return;let n=this._$AH,r=e===L&&n!==L||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==L&&(n===L||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ge=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){H(this,e)}};(0,y.litHtmlPolyfillSupport)?.(V,U),(y.litHtmlVersions??=[]).push(`3.3.3`);var _e=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new U(t.insertBefore(E(),e),e,void 0,n??{})}return i._$AI(e),i},G=globalThis,K=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=_e(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};K._$litElement$=!0,K.finalized=!0,G.litElementHydrateSupport?.({LitElement:K}),(0,G.litElementPolyfillSupport)?.({LitElement:K}),(G.litElementVersions??=[]).push(`4.2.2`);var ve=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},ye={attribute:!0,type:String,converter:h,reflect:!1,hasChanged:g},be=(e=ye,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function q(e){return(t,n)=>typeof n==`object`?be(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function J(e){return q({...e,state:!0,attribute:!1})}function Y(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var xe=9e5,Se=864e5,Ce=50,we=15e3,Te=`query queueStats(
  $from: Long!
  $to: Long!
  $timeComparator: QueryTimeType
  $filter: TaskFilters
  $aggregations: [TaskV2Aggregation]
) {
  task(from: $from, to: $to, timeComparator: $timeComparator, filter: $filter, aggregations: $aggregations) {
    tasks {
      channelType
      lastQueue { id name }
      aggregation { name value }
    }
  }
}`,X=class extends Error{constructor(e,t){super(`HTTP ${e} from ${t}`),this.status=e}},Z={telephony:`Voice`,chat:`Chat`,email:`Email`,social:`Messaging`,messaging:`Messaging`,custom:`Custom`,custom_messaging:`Custom`,custommessaging:`Custom`};function Q(e){let t=e.toLowerCase();return Z[t]?Z[t]:e?e.charAt(0).toUpperCase()+e.slice(1):`Other`}var Ee={fromAttribute:e=>e!==null&&e!==`false`&&e!==`0`},$=class extends K{constructor(...e){super(...e),this.region=`us1`,this.channels=``,this.showSummary=!0,this.pollInterval=30,this.warnContacts=3,this.alertWaitSeconds=120,this.darkmode=!1,this.stats=[],this.now=Date.now(),this.status=`waiting-config`,this.lastUpdated=0,this.lastError=``,this.queueIds=[],this.queuesLoadedAt=0,this.configKey=``,this.busy=!1,this.seenChannels=new Set,this.onVisible=()=>{document.visibilityState===`visible`&&this.configKey&&this.tick()},this.onClick=()=>{this.configKey&&this.tick()}}static{this.styles=s`
        :host {
            display: flex;
            align-items: center;
            font-family: inherit;
        }
        .container {
            --qs-bg: #f7f7f7;
            --qs-fg: #1d1d1d;
            --qs-border: #c9c9c9;
            --qs-warn: #b35c00;
            --qs-warn-bg: #fff1dc;
            --qs-alert: #c2112b;
            --qs-alert-bg: #ffe5e9;
            --qs-muted: #6b6b6b;
        }
        .container.dark {
            --qs-bg: #262626;
            --qs-fg: #f2f2f2;
            --qs-border: #4a4a4a;
            --qs-warn: #ffb35c;
            --qs-warn-bg: #3d2a10;
            --qs-alert: #ff7a8c;
            --qs-alert-bg: #42141c;
            --qs-muted: #a8a8a8;
        }
        .container {
            width: 30vw;
            min-width: 260px;
            max-width: 560px;
            height: 32px;
            overflow: hidden;
            border: 1px solid var(--qs-border);
            border-radius: 16px;
            background: var(--qs-bg);
            color: var(--qs-fg);
            display: flex;
            align-items: center;
        }
        .message {
            padding: 0 14px;
            font-size: 13px;
            color: var(--qs-muted);
            white-space: nowrap;
        }
        .marquee {
            list-style: none;
            display: flex;
            align-items: center;
            margin: 0;
            padding: 0;
            height: 100%;
            width: max-content;
            animation: scroll linear infinite;
        }
        .marquee:hover {
            animation-play-state: paused;
        }
        .marquee li {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
            white-space: nowrap;
            font-size: 13px;
            padding: 2px 10px;
            margin: 0 6px;
            border-radius: 12px;
        }
        .marquee li.warn {
            color: var(--qs-warn);
            background: var(--qs-warn-bg);
        }
        .marquee li.alert {
            color: var(--qs-alert);
            background: var(--qs-alert-bg);
            font-weight: 600;
        }
        .name {
            font-weight: 600;
        }
        .chan {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            padding: 1px 6px;
            border-radius: 8px;
            border: 1px solid currentColor;
            opacity: 0.8;
        }
        .summary {
            font-weight: 600;
        }
        .stale {
            color: var(--qs-alert);
            font-weight: 600;
        }
        .updated {
            font-size: 11px;
            color: var(--qs-muted);
        }
        .sep {
            color: var(--qs-muted);
        }
        @keyframes scroll {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
            .marquee { animation: none; }
        }
    `}connectedCallback(){super.connectedCallback(),document.addEventListener(`visibilitychange`,this.onVisible),this.addEventListener(`click`,this.onClick),this.clockTimer=window.setInterval(()=>this.now=Date.now(),1e3),this.configKey&&this.schedulePolling()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`visibilitychange`,this.onVisible),this.removeEventListener(`click`,this.onClick),window.clearInterval(this.clockTimer),window.clearInterval(this.pollTimer),this.pollTimer=void 0,this.abort?.abort()}updated(e){if(![`orgId`,`agentId`,`teamId`,`token`,`region`,`apiBase`,`channels`,`pollInterval`].some(t=>e.has(t)))return;if(!this.orgId||!this.agentId||!this.teamId||!this.token){this.status=`waiting-config`;return}let t=[this.orgId,this.agentId,this.teamId,this.baseUrl,this.channels,this.pollInterval].join(`|`);t!==this.configKey&&(this.configKey=t,this.queueIds=[],this.queuesLoadedAt=0,this.stats=[],this.status=`loading`,this.tick(),this.schedulePolling())}schedulePolling(){window.clearInterval(this.pollTimer);let e=Math.max(10,this.pollInterval||30)*1e3;this.pollTimer=window.setInterval(()=>this.tick(),e)}get baseUrl(){return(this.apiBase||`https://api.wxcc-${this.region||`us1`}.cisco.com`).replace(/\/+$/,``)}async tick(){if(!this.busy){this.busy=!0,this.abort=new AbortController;try{let e=Date.now()-this.queuesLoadedAt>xe;if((this.queueIds.length===0||e)&&await this.loadQueues(),this.queueIds.length===0){this.stats=[],this.status=`no-queues`;return}await this.loadStats(),this.status=`ok`,this.lastUpdated=Date.now(),this.lastError=``;let t=this.stats.reduce((e,t)=>e+t.contacts,0);console.info(`[queue-scroll] poll OK ${new Date().toLocaleTimeString()} — ${t} waiting in ${this.stats.length} queue(s)`)}catch(e){let t=e;if(t.name===`AbortError`&&!this.isConnected)return;this.lastError=t.name===`TimeoutError`?`request timed out`:t.message,console.error(`[queue-scroll] poll failed:`,this.lastError,e),this.status=`error`}finally{this.busy=!1}}}headers(){return{Authorization:`Bearer ${this.token}`,Accept:`application/json`,"Content-Type":`application/json`}}signal(){let e=AbortSignal.timeout(we);return this.abort?AbortSignal.any([this.abort.signal,e]):e}async getJson(e){let t=await fetch(e,{headers:this.headers(),signal:this.signal(),cache:`no-store`});if(!t.ok)throw new X(t.status,e);return t.json()}async getAllPages(e){let t=await this.getJson(e),n=[...De(t)],r=Number(t?.meta?.totalPages??1);for(let t=1;t<Math.min(r,Ce);t++){let r=e.includes(`?`)?`&`:`?`;n.push(...De(await this.getJson(`${e}${r}page=${t}`)))}return n}async loadQueues(){let e=`${this.baseUrl}/organization/${encodeURIComponent(this.orgId)}`,t=encodeURIComponent(this.agentId),n=[`${e}/v2/contact-service-queue/by-user-id/${t}/agent-based-queues`,`${e}/v2/contact-service-queue/by-user-id/${t}/skill-based-queues`,`${e}/team/${encodeURIComponent(this.teamId)}/incoming-references`],r=await Promise.allSettled(n.map(e=>this.getAllPages(e))),i=new Set,a=0;if(r.forEach((e,t)=>{e.status===`fulfilled`?e.value.forEach(e=>e?.id&&i.add(String(e.id))):(a++,e.reason?.name!==`AbortError`&&console.warn(`[queue-scroll] queue lookup failed:`,n[t],e.reason))}),a===n.length)throw Error(`All queue lookups failed`);this.queueIds=[...i],this.queuesLoadedAt=a===0?Date.now():0}async loadStats(){let e=Date.now(),t=[{isActive:{equals:!0}},{status:{equals:`parked`}},{or:this.queueIds.map(e=>({lastQueue:{id:{equals:e}}}))}],n=JSON.stringify({query:Te,variables:{from:e-Se,to:e,timeComparator:`createdTime`,filter:{and:t},aggregations:[{field:`id`,type:`count`,name:`contacts`},{field:`createdTime`,type:`min`,name:`oldestStart`}]}}),r=`${this.baseUrl}/search`,i=await fetch(r,{method:`POST`,headers:this.headers(),body:n,signal:this.signal(),cache:`no-store`});if(!i.ok)throw new X(i.status,r);let a=await i.json();if(a?.errors?.length)throw Error(`Search API: ${a.errors.map(e=>e.message).join(`; `)}`);let o=a?.data?.task?.tasks??[],s=o.map(t=>{let n=new Map((t.aggregation??[]).map(e=>[e.name,Number(e.value)]));return{channel:String(t.channelType??``),id:t.lastQueue?.id??``,name:t.lastQueue?.name??`Unknown queue`,contacts:n.get(`contacts`)??0,oldestStart:n.get(`oldestStart`)??e}}).filter(e=>e.contacts>0&&this.channelAllowed(e.channel)).sort((e,t)=>e.oldestStart-t.oldestStart);o.forEach(e=>{let t=String(e.channelType??``);this.seenChannels.has(t)||(this.seenChannels.add(t),console.info(`[queue-scroll] channelType seen: "${t}" -> shown as "${Q(t)}"`))}),this.stats=s}channelAllowed(e){let t=this.channels.split(`,`).map(e=>e.trim().toLowerCase()).filter(Boolean);return t.length===0||t.includes(e.toLowerCase())}severity(e){return(this.now-e.oldestStart)/1e3>=this.alertWaitSeconds?`alert`:e.contacts>=this.warnContacts?`warn`:``}get containerClass(){return this.darkmode?`container dark`:`container`}renderSummary(){if(!this.showSummary)return F`<li class="summary">${this.renderFreshness()}</li>`;let e=new Map;return this.stats.forEach(t=>{let n=Q(t.channel);e.set(n,(e.get(n)??0)+t.contacts)}),F`<li class="summary">Waiting — ${[...e].map(([e,t])=>`${e} ${t}`).join(` · `)} ${this.renderFreshness()}</li>`}renderFreshness(){if(!this.lastUpdated)return L;let e=Math.max(0,Math.round((this.now-this.lastUpdated)/1e3)),t=Math.max(10,this.pollInterval||30)*2.5;return this.status===`error`||e>t?F`<span class="stale" title=${this.lastError||`No successful update recently`}>
                ⚠ not updating (last ${e}s ago)</span
            >`:F`<span class="updated">· updated ${e}s ago</span>`}renderItems(){return this.stats.map(e=>F`<li class=${this.severity(e)} title=${`${e.name} (${Q(e.channel)})`}>
                <span class="chan">${Q(e.channel)}</span>
                <span class="name">${e.name}</span>
                <span class="sep">|</span>
                <span>Waiting: ${e.contacts}</span>
                <span class="sep">|</span>
                <span>Longest: ${Oe(this.now-e.oldestStart)}</span>
            </li>`)}render(){let e=L;switch(this.status){case`waiting-config`:e=`Queue stats: waiting for sign-in…`;break;case`loading`:e=`Loading queue stats…`;break;case`no-queues`:e=`No queues assigned`;break;case`error`:this.stats.length===0&&(e=`Queue stats unavailable`);break;case`ok`:this.stats.length===0&&(e=`No contacts waiting`)}if(e!==L)return F`<div class=${this.containerClass} role="status" title="Click to refresh now">
                <span class="message">${e} ${this.status===`ok`?this.renderFreshness():L}</span>
            </div>`;let t=Math.max(12,this.stats.length*8);return F`
            <div class=${this.containerClass} role="marquee" aria-label="Queue statistics" title="Click to refresh now">
                <ul class="marquee" style="animation-duration: ${t}s">
                    ${this.renderSummary()} ${this.renderItems()}
                    ${this.renderSummary()} ${this.renderItems()}
                </ul>
            </div>
        `}};Y([q()],$.prototype,`orgId`,void 0),Y([q()],$.prototype,`agentId`,void 0),Y([q()],$.prototype,`teamId`,void 0),Y([q({attribute:!1})],$.prototype,`token`,void 0),Y([q()],$.prototype,`region`,void 0),Y([q()],$.prototype,`apiBase`,void 0),Y([q()],$.prototype,`channels`,void 0),Y([q({converter:{fromAttribute:e=>e!==`false`&&e!==`0`}})],$.prototype,`showSummary`,void 0),Y([q({type:Number})],$.prototype,`pollInterval`,void 0),Y([q({type:Number})],$.prototype,`warnContacts`,void 0),Y([q({type:Number})],$.prototype,`alertWaitSeconds`,void 0),Y([q({converter:Ee})],$.prototype,`darkmode`,void 0),Y([J()],$.prototype,`stats`,void 0),Y([J()],$.prototype,`now`,void 0),Y([J()],$.prototype,`status`,void 0),Y([J()],$.prototype,`lastUpdated`,void 0),Y([J()],$.prototype,`lastError`,void 0),$=Y([ve(`queue-scroll`)],$);function De(e){return Array.isArray(e)?e:Array.isArray(e?.data)?e.data:[]}function Oe(e){let t=Math.max(0,Math.floor(e/1e3)),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=String(r).padStart(2,`0`),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${a}:${o}`}return Object.defineProperty(e,"QueueScroll",{enumerable:!0,get:function(){return $}}),e})({});
//# sourceMappingURL=queue-scroll.js.map