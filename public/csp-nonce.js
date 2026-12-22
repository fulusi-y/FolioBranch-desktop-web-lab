/**
 * Give every dynamically created <style> element the Tauri CSP nonce.
 *
 * Some third-party libraries (Sonner, Tiptap, Markdown theme injection) create
 * style tags at runtime without exposing a nonce option. The nonce is already
 * present on the anchor style injected by Tauri; reuse it for those tags so
 * `style-src 'self'` does not need `'unsafe-inline'`.
 *
 * This only patches document.createElement; HTML parsed through innerHTML is
 * still subject to the normal CSP rules.
 */
(function () {
  try {
    var anchor = document.querySelector('style[data-csp-nonce-anchor]');
    var nonce = anchor && anchor.nonce;
    if (!nonce) return;
    var original = document.createElement;
    document.createElement = function (tagName, options) {
      var element = original.call(document, tagName, options);
      if (String(tagName).toLowerCase() === 'style') {
        element.nonce = nonce;
      }
      return element;
    };

    // Libraries such as ProseMirror/Tiptap copy NodeView styles with
    // setAttribute('style', ...). CSP blocks that path even though the same
    // declarations are allowed through CSSOM. Route script-set style
    // attributes through CSSOM so only HTML-parsed style attributes remain
    // subject to style-src-attr.
    var originalSetAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if (String(name).toLowerCase() === 'style' && this.style) {
        this.style.cssText = String(value);
        return;
      }
      return originalSetAttribute.call(this, name, value);
    };
    var originalSetAttributeNS = Element.prototype.setAttributeNS;
    Element.prototype.setAttributeNS = function (namespace, name, value) {
      if (String(name).toLowerCase() === 'style' && this.style) {
        this.style.cssText = String(value);
        return;
      }
      return originalSetAttributeNS.call(this, namespace, name, value);
    };
  } catch (e) {}
})();
